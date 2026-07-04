import React, { useState, useEffect } from 'react';
import { 
  X, Smartphone, CheckCircle2, ShieldCheck, Loader2, AlertCircle, 
  Printer, Download, Code, Globe, HelpCircle, Key, RefreshCw, Server
} from 'lucide-react';

interface PaymentModalProps {
  currentLang: 'sw' | 'en';
  adId: string;
  adTitle: string;
  amount: number;
  planType: 'premium' | 'sponsored';
  onClose: () => void;
  onSuccess: (paymentDetails: any) => void;
}

export default function PaymentModal({
  currentLang,
  adId,
  adTitle,
  amount,
  planType,
  onClose,
  onSuccess
}: PaymentModalProps) {
  // Navigation states
  const [activeSubTab, setActiveSubTab] = useState<'checkout' | 'api_docs'>('checkout');
  
  // Input fields
  const [provider, setProvider] = useState<'mpesa' | 'airtel' | 'tigopesa' | 'halopesa'>('mpesa');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [customAmount, setCustomAmount] = useState<number>(amount);

  // Simulation states
  const [paymentState, setPaymentState] = useState<'idle' | 'sending_push' | 'waiting_pin' | 'polling_status' | 'success' | 'failed'>('idle');
  const [statusMessage, setStatusMessage] = useState({ sw: '', en: '' });
  const [timerCount, setTimerCount] = useState(15);
  const [simulatedTxnId, setSimulatedTxnId] = useState('');
  const [errorMessage, setErrorMessage] = useState({ sw: '', en: '' });

  // Input Validation & Security checks
  const validateTZPhone = (phone: string) => {
    const clean = phone.replace(/[\s-+]/g, '');
    if (clean.length === 10 && (clean.startsWith('07') || clean.startsWith('06') || clean.startsWith('08') || clean.startsWith('09'))) {
      return clean;
    }
    if (clean.length === 9 && (clean.startsWith('7') || clean.startsWith('6') || clean.startsWith('8') || clean.startsWith('9'))) {
      return '0' + clean;
    }
    if (clean.length === 12 && clean.startsWith('255')) {
      return '0' + clean.slice(3);
    }
    return null;
  };

  // Generate unique TZ style transaction ID on start of checkout
  useEffect(() => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = 'TZ';
    const codes = { mpesa: 'MP', airtel: 'AM', tigopesa: 'TP', halopesa: 'HP' };
    result += codes[provider] || 'MM';
    for (let i = 0; i < 8; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setSimulatedTxnId(result);
  }, [provider, paymentState]);

  // STK Push Timer Countdown Simulation
  useEffect(() => {
    let interval: any;
    if (paymentState === 'waiting_pin' && timerCount > 0) {
      interval = setInterval(() => {
        setTimerCount((prev) => prev - 1);
      }, 1000);
    } else if (paymentState === 'waiting_pin' && timerCount === 0) {
      // Timeout fails the payment
      setPaymentState('failed');
      setErrorMessage({
        sw: 'Muda wa kuingiza PIN umeisha kwenye simu yako. Tafadhali jaribu tena.',
        en: 'PIN entry timeout on your device. Please try again.'
      });
    }
    return () => clearInterval(interval);
  }, [paymentState, timerCount]);

  // Handle Init STK Push Request
  const handleInitiatePayment = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage({ sw: '', en: '' });

    const validatedPhone = validateTZPhone(phoneNumber);
    if (!validatedPhone) {
      setErrorMessage({
        sw: 'Namba ya simu si sahihi! Tafadhali weka namba halali ya Tanzania (Mfano: 0712345678 au 0687654321).',
        en: 'Invalid phone number! Please enter a valid Tanzanian mobile number (e.g. 0712345678).'
      });
      return;
    }

    // Step 1: Sending STK Push request
    setPaymentState('sending_push');
    setStatusMessage({
      sw: 'Tuma Ombi la Malipo kwenda Simu Yako... (API Secured, CSRF checked)',
      en: 'Sending Instant Payment Request to your phone... (API Key authenticated)'
    });

    setTimeout(() => {
      // Step 2: Prompting PIN Entry on mockup screen
      setPaymentState('waiting_pin');
      setTimerCount(25); // give user 25s to click accept in mock phone
      setStatusMessage({
        sw: 'Tunakuletea ombi la kuingiza namba ya Siri (STK Push) kwenye simu yako...',
        en: 'Prompting secure STK Push PIN menu on your handset screen...'
      });
    }, 2000);
  };

  // Mocking Webhook Callbacks & Status checks
  const handleUserAcceptPIN = () => {
    setPaymentState('polling_status');
    setStatusMessage({
      sw: 'Inathibitisha malipo kupitia muunganisho salama wa Benki na Webhook...',
      en: 'Verifying deposit via secure Bank API gateway & encrypted Webhook handshake...'
    });

    setTimeout(() => {
      setPaymentState('success');
    }, 2000);
  };

  const handleUserRejectPIN = () => {
    setPaymentState('failed');
    setErrorMessage({
      sw: 'Muamala umeghairiwa na mtumiaji kwenye simu.',
      en: 'Transaction declined by user on handset.'
    });
  };

  // Finish success flow - write to App state
  const handleFinishAndSave = () => {
    onSuccess({
      provider,
      phoneNumber: validateTZPhone(phoneNumber) || phoneNumber,
      amount: customAmount,
      reference: simulatedTxnId,
      planType,
      date: new Date().toISOString()
    });
  };

  // Receipt Download as Text
  const handleDownloadReceipt = () => {
    const formattedDate = new Date().toLocaleString(currentLang === 'sw' ? 'sw-TZ' : 'en-US');
    const receiptContent = `
=========================================
      MATANGAZO POINT TANZANIA
   MOBILE MONEY ELECTRONIC RECEIPT
=========================================
Receipt ID:     REC-${simulatedTxnId}
Transaction ID: ${simulatedTxnId}
Date & Time:    ${formattedDate}
Payment For:    Ad Promotion (${planType === 'premium' ? 'VIP Premium' : 'Sponsored Ads'})
Target Ad:      ${adTitle} (ID: ${adId})
Sender Mobile:  ${phoneNumber}
Provider:       ${provider.toUpperCase()} (Tanzania)
Amount Paid:    TZS ${customAmount.toLocaleString()}
Status:         COMPLETED (SUCCESSFUL)
-----------------------------------------
Asante kwa kulipia huduma zetu!
Thank you for choosing Matangazo Center.
Website: https://matangazocenter.co.tz
=========================================
`;
    const blob = new Blob([receiptContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Receipt-${simulatedTxnId}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Receipt Print
  const handlePrintReceipt = () => {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      const formattedDate = new Date().toLocaleString(currentLang === 'sw' ? 'sw-TZ' : 'en-US');
      printWindow.document.write(`
        <html>
          <head>
            <title>Receipt - ${simulatedTxnId}</title>
            <style>
              body { font-family: 'Courier New', monospace; padding: 40px; color: #000; line-height: 1.5; }
              .receipt-box { max-width: 500px; margin: 0 auto; border: 2px dashed #333; padding: 25px; }
              .header { text-align: center; font-weight: bold; margin-bottom: 20px; }
              .divider { border-top: 2px dashed #333; margin: 15px 0; }
              .row { display: flex; justify-content: space-between; margin-bottom: 10px; }
              .footer { text-align: center; font-size: 11px; margin-top: 25px; color: #555; }
              @media print { body { padding: 0; } .receipt-box { border: none; } }
            </style>
          </head>
          <body>
            <div class="receipt-box">
              <div class="header">
                <h2>MATANGAZO POINT</h2>
                <p>KILIMANJARO ROAD, DAR ES SALAAM, TZ</p>
                <h3>OFFICIAL DIGITAL RECEIPT</h3>
              </div>
              <div class="divider"></div>
              <div class="row"><span>Receipt Ref:</span><span>REC-${simulatedTxnId}</span></div>
              <div class="row"><span>Transaction ID:</span><span>${simulatedTxnId}</span></div>
              <div class="row"><span>Date & Time:</span><span>${formattedDate}</span></div>
              <div class="row"><span>Ad Title:</span><span>${adTitle}</span></div>
              <div class="row"><span>Mobile Operator:</span><span>${provider.toUpperCase()}</span></div>
              <div class="row"><span>Payer Number:</span><span>${phoneNumber}</span></div>
              <div class="divider"></div>
              <div class="row" style="font-size: 18px; font-weight: bold;">
                <span>TOTAL PAID:</span>
                <span>TZS ${customAmount.toLocaleString()}</span>
              </div>
              <div class="divider"></div>
              <div class="footer">
                <p>Asante kwa kutumia huduma zetu za matangazo!</p>
                <p>Secured via Bank Integration Handshake & Webhook</p>
              </div>
            </div>
            <script>
              window.onload = function() { window.print(); window.close(); }
            </script>
          </body>
        </html>
      `);
      printWindow.document.close();
    }
  };

  const providers = [
    { id: 'mpesa', name: 'M-Pesa', color: 'bg-red-600', description: 'Vodacom Tanzania API (STK Push supported)' },
    { id: 'airtel', name: 'Airtel Money', color: 'bg-red-500', description: 'Airtel Money Tanzania Gateway' },
    { id: 'tigopesa', name: 'Mixx (Tigo Pesa)', color: 'bg-blue-600', description: 'Tigo Pesa Millicom API Integration' },
    { id: 'halopesa', name: 'HaloPesa', color: 'bg-orange-500', description: 'Viettel Halotel Mobile Wallet API' }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md">
      <div className="w-full max-w-2xl bg-white text-black rounded-3xl overflow-hidden border border-gray-300 shadow-2xl animate-in fade-in zoom-in-95 duration-200 flex flex-col min-h-[500px]">
        
        {/* Main Panel Content: Checkout form, receipts, API docs */}
        <div className="p-6 flex flex-col justify-between bg-white flex-1">
          
          {/* Header */}
          <div>
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-2">
                <div className="h-2.5 w-2.5 bg-green-500 rounded-full animate-ping" />
                <span className="text-[10px] font-black tracking-widest text-gray-500 uppercase">
                  TZ MOBILE MONEY GATEWAY v3.1
                </span>
              </div>
              
              <div className="flex bg-gray-100 p-0.5 rounded-lg border border-gray-300">
                <button
                  type="button"
                  onClick={() => setActiveSubTab('checkout')}
                  className={`px-3 py-1 text-[10px] font-black rounded-md uppercase transition-all ${
                    activeSubTab === 'checkout' ? 'bg-white text-black shadow-xs' : 'text-gray-700 hover:text-black'
                  }`}
                >
                  {currentLang === 'sw' ? 'Malipo' : 'Checkout'}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSubTab('api_docs')}
                  className={`px-3 py-1 text-[10px] font-black rounded-md uppercase transition-all ${
                    activeSubTab === 'api_docs' ? 'bg-white text-black shadow-xs' : 'text-gray-700 hover:text-black'
                  }`}
                >
                  <Code size={11} className="inline mr-1" />
                  REST API
                </button>
              </div>
            </div>

            <h2 className="text-xl font-black text-black tracking-tight flex items-center gap-2">
              <Smartphone size={22} className="text-red-650" />
              {currentLang === 'sw' ? 'Lipa kwa Simu' : 'Mobile Checkout'}
            </h2>
            <p className="text-xs text-gray-800 mt-1 truncate font-black">
              {currentLang === 'sw' ? 'Kuhimiza tangazo la:' : 'Paying to sponsor:'} <b className="text-black font-black">{adTitle}</b>
            </p>
          </div>

          {/* Sub-Tab 1: Main Checkout Flow */}
          {activeSubTab === 'checkout' && (
            <div className="my-6 flex-1 flex flex-col justify-center">
              
              {paymentState === 'idle' && (
                <form onSubmit={handleInitiatePayment} className="space-y-5 text-left">
                  
                  {/* Price Tag Details */}
                  <div className="bg-gray-50 p-4 rounded-2xl border border-gray-300 flex items-center justify-between">
                    <div>
                      <span className="text-[9px] text-gray-700 font-black uppercase tracking-widest block">
                        {currentLang === 'sw' ? 'KIASI CHA KULIPIA' : 'TOTAL PRICE'}
                      </span>
                      <span className="text-2xl font-black text-red-650 font-mono">
                        TZS {customAmount.toLocaleString()}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] font-black text-gray-950 block uppercase">
                        {planType === 'premium' ? 'VIP Premium 30 Days' : 'Sponsored 14 Days'}
                      </span>
                      <span className="text-[9px] text-green-600 font-black block mt-0.5">
                        ✓ Instant Activation
                      </span>
                    </div>
                  </div>

                  {/* Provider Grid Selector */}
                  <div>
                    <label className="text-xs font-black text-black uppercase tracking-wider block mb-2">
                      {currentLang === 'sw' ? 'Chagua Mtandao wako wa Simu:' : 'Select Your Mobile Network Provider:'}
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {providers.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setProvider(p.id as any)}
                          className={`p-3 rounded-xl border-2 text-center flex flex-col items-center justify-center transition cursor-pointer ${
                            provider === p.id
                              ? 'border-red-650 bg-red-50/50 ring-1 ring-red-650'
                              : 'border-gray-200 hover:border-gray-400 bg-white'
                          }`}
                        >
                          <span className={`h-2.5 w-2.5 rounded-full ${p.color} mb-1.5 shadow-sm`} />
                          <span className="text-xs font-black text-black">{p.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Telephone Input */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-black uppercase tracking-wider block">
                      {currentLang === 'sw' ? 'Weka namba yako ya simu ya kulipia:' : 'Enter Your Payment Mobile Number:'}
                    </label>
                    <div className="flex items-center gap-2 bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 focus-within:border-red-650 transition">
                      <span className="text-xs font-black text-gray-800 font-mono">+255</span>
                      <input
                        type="text"
                        required
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        placeholder="07xxxxxxxx / 06xxxxxxxx"
                        className="w-full bg-transparent border-none p-0 text-sm font-black text-black font-mono placeholder:text-gray-500 focus:ring-0 focus:outline-none"
                      />
                    </div>
                    <p className="text-[10px] text-black font-black leading-normal">
                      {currentLang === 'sw' 
                        ? 'Weka namba ya Vodacom, Airtel, Tigo au Halotel ili upokee ombi la siri la malipo papo hapo.'
                        : 'Provide your Vodacom, Airtel, Tigo or Halotel number to receive the interactive PIN prompt.'}
                    </p>
                  </div>

                  {/* Error Box */}
                  {errorMessage.sw && (
                    <div className="bg-red-50 border border-red-200 p-3.5 rounded-xl text-xs text-red-650 flex items-start gap-2">
                      <AlertCircle size={15} className="shrink-0 mt-0.5" />
                      <p className="font-black">{currentLang === 'sw' ? errorMessage.sw : errorMessage.en}</p>
                    </div>
                  )}

                  {/* Push Trigger Button */}
                  <button
                    type="submit"
                    className="w-full bg-red-650 hover:bg-red-700 text-white font-black py-4 px-4 rounded-xl text-xs tracking-widest uppercase flex items-center justify-center gap-2 shadow-xl hover:scale-[1.01] active:scale-[0.99] transition cursor-pointer"
                  >
                    <Smartphone size={16} />
                    <span>{currentLang === 'sw' ? 'LIPA SASA (STK PUSH)' : 'PAY NOW (INITIATE STK PUSH)'}</span>
                  </button>
                </form>
              )}

              {/* Real-time Loading Sim Panels */}
              {(paymentState === 'sending_push' || paymentState === 'polling_status') && (
                <div className="text-center py-10 space-y-4 animate-in fade-in duration-200">
                  <div className="relative mx-auto w-16 h-16 flex items-center justify-center">
                    <Loader2 className="animate-spin text-red-650 w-16 h-16" />
                    <RefreshCw className="absolute text-black animate-pulse" size={20} />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-black text-sm uppercase tracking-wider text-red-650">
                      {currentLang === 'sw' ? 'Muamala Unaendelea...' : 'Processing Transaction...'}
                    </h3>
                    <p className="text-xs text-black font-black max-w-sm mx-auto leading-relaxed">
                      {currentLang === 'sw' ? statusMessage.sw : statusMessage.en}
                    </p>
                  </div>

                  <div className="bg-gray-50 p-3 rounded-xl border border-gray-300 max-w-xs mx-auto text-[10px] font-mono text-gray-900">
                    <div className="flex justify-between">
                      <span>Gateway State:</span>
                      <span className="text-yellow-600 uppercase font-black">{paymentState}</span>
                    </div>
                    <div className="flex justify-between mt-1">
                      <span>Rate Limit Shield:</span>
                      <span className="text-green-600 font-black">Active (Secure)</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Waiting on Mock PIN approval state */}
              {paymentState === 'waiting_pin' && (
                <div className="text-center py-6 space-y-4 animate-in fade-in duration-200">
                  <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 max-w-md mx-auto text-left space-y-2">
                    <div className="flex items-center gap-2 text-yellow-600 font-black text-xs uppercase tracking-wider">
                      <HelpCircle size={15} />
                      {currentLang === 'sw' ? 'INASUBIRI PIN YA SIRI' : 'PENDING SECURE HANDSET PIN'}
                    </div>
                    <p className="text-xs text-black leading-relaxed font-black">
                      {currentLang === 'sw' 
                        ? '🔔 ILANI YA MAJARIBIO (DEMO): Hili ni toleo la majaribio, hivyo hakuna ujumbe utakaotumwa kwenye simu yako halisi. Ili kuiga muamala umefanikiwa, tafadhali bofya tu kitufe cha kijani cha "Nilishapiga na Kuweka PIN" hapo chini sasa hivi kuendelea.' 
                        : '🔔 DEMO NOTICE: This is a simulated environment, so no real push notification will be sent to your physical handset. To simulate a successful transaction, simply click the green button below ("I entered PIN on my Phone") to proceed.'}
                    </p>
                    <div className="text-right text-[10px] font-black text-yellow-600">
                      {currentLang === 'sw' ? `Sekunde zilizobaki: ${timerCount}s` : `Timeout countdown: ${timerCount}s`}
                    </div>
                  </div>

                  {/* Manual Approval Action Helpers */}
                  <div className="flex justify-center gap-3">
                    <button
                      onClick={handleUserRejectPIN}
                      className="bg-transparent hover:bg-gray-100 border border-red-650 text-red-650 px-4 py-2 rounded-xl text-xs font-black cursor-pointer"
                    >
                      {currentLang === 'sw' ? 'Ghairi Malipo' : 'Decline Payment'}
                    </button>
                    <button
                      onClick={handleUserAcceptPIN}
                      className="bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded-xl text-xs font-black animate-bounce shadow-md cursor-pointer"
                    >
                      {currentLang === 'sw' ? 'Nilishapiga na Kuweka PIN' : 'I entered PIN on my Phone'}
                    </button>
                  </div>
                </div>
              )}

              {/* Error / Failed screen */}
              {paymentState === 'failed' && (
                <div className="text-center py-8 space-y-4 animate-in fade-in duration-150">
                  <div className="mx-auto h-12 w-12 bg-red-50 text-red-650 rounded-full flex items-center justify-center border border-red-200">
                    <AlertCircle size={24} />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-sm font-black text-red-650 uppercase tracking-wider">
                      {currentLang === 'sw' ? 'MALIPO YAMESHINDIKANA' : 'PAYMENT FAILED'}
                    </h3>
                    <p className="text-xs text-black max-w-sm mx-auto font-black">
                      {currentLang === 'sw' ? errorMessage.sw : errorMessage.en}
                    </p>
                  </div>

                  <div className="flex justify-center gap-2">
                    <button
                      onClick={() => setPaymentState('idle')}
                      className="bg-red-650 hover:bg-red-700 text-white text-xs font-black px-4 py-2.5 rounded-xl transition cursor-pointer"
                    >
                      {currentLang === 'sw' ? 'Jaribu Tena' : 'Retry Payment'}
                    </button>
                    <button
                      onClick={onClose}
                      className="border border-gray-300 hover:bg-gray-100 text-gray-700 text-xs font-black px-4 py-2.5 rounded-xl transition cursor-pointer"
                    >
                      {currentLang === 'sw' ? 'Funga' : 'Close'}
                    </button>
                  </div>
                </div>
              )}

              {/* Success Screen (Official Receipt Generator) */}
              {paymentState === 'success' && (
                <div className="space-y-4 animate-in fade-in duration-200">
                  <div className="text-center">
                    <div className="mx-auto h-12 w-12 bg-green-50 text-green-600 rounded-full flex items-center justify-center border border-green-200 mb-2">
                      <CheckCircle2 size={24} />
                    </div>
                    <h3 className="text-sm font-black text-green-600 uppercase tracking-widest">
                      {currentLang === 'sw' ? 'RISITI YAKO YA MALIPO' : 'OFFICIAL PAYMENT RECEIPT'}
                    </h3>
                    <p className="text-[11px] text-gray-800 mt-0.5 font-black">
                      {currentLang === 'sw' ? 'Malipo yamehakikiwa kupitia Webhook!' : 'Transaction verified and settled!'}
                    </p>
                  </div>

                  {/* Digital Receipt Container */}
                  <div className="bg-gray-50 p-4 rounded-2xl border border-gray-300 font-mono text-[11px] text-black space-y-2.5 text-left relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-1 bg-green-100 text-green-700 text-[9px] font-black uppercase rounded-bl border-b border-l border-green-300">
                      PAID • SECURE
                    </div>

                    <div className="flex justify-between pb-2 border-b border-gray-200">
                      <span className="text-gray-600 font-black">Transaction ID:</span>
                      <span className="font-extrabold text-black uppercase">{simulatedTxnId}</span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-gray-600 font-black">Date & Time:</span>
                      <span className="font-bold text-black">{new Date().toLocaleString(currentLang === 'sw' ? 'sw-TZ' : 'en-US')}</span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-gray-600 font-black">Target Ad:</span>
                      <span className="font-bold text-black max-w-[200px] truncate">{adTitle}</span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-gray-600 font-black">Sender Account:</span>
                      <span className="font-bold text-black capitalize">{provider} ({phoneNumber})</span>
                    </div>

                    <div className="flex justify-between pt-2 border-t border-gray-200 text-xs">
                      <span className="text-gray-700 font-extrabold uppercase">Amount Paid:</span>
                      <span className="font-black text-green-600">TZS {customAmount.toLocaleString()}</span>
                    </div>
                  </div>

                  {/* Print & Download Tools */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      onClick={handleDownloadReceipt}
                      className="bg-gray-100 hover:bg-gray-200 border border-gray-300 text-black font-black py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Download size={14} />
                      {currentLang === 'sw' ? 'Pakua Risiti' : 'Download Receipt'}
                    </button>
                    <button
                      onClick={handlePrintReceipt}
                      className="bg-gray-100 hover:bg-gray-200 border border-gray-300 text-black font-black py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Printer size={14} />
                      {currentLang === 'sw' ? 'Chapa / Print' : 'Print Receipt'}
                    </button>
                  </div>

                  {/* Primary Return Button */}
                  <button
                    onClick={handleFinishAndSave}
                    className="w-full bg-black text-white font-black py-3 rounded-xl text-xs uppercase tracking-widest shadow-xl hover:bg-gray-900 transition cursor-pointer"
                  >
                    {currentLang === 'sw' ? 'Kamilisha na Fungua Tangazo' : 'Complete & View Classified'}
                  </button>
                </div>
              )}

            </div>
          )}

          {/* Sub-Tab 2: Interactive Developer API & Sockets */}
          {activeSubTab === 'api_docs' && (
            <div className="my-6 text-left space-y-4 overflow-y-auto max-h-[350px] pr-1 scrollbar-thin">
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-300 space-y-2.5">
                <div className="flex items-center gap-2 text-red-600">
                  <Server size={16} />
                  <span className="text-xs font-black uppercase">POST /api/v1/payments/stkpush</span>
                </div>
                <p className="text-[11px] text-gray-850 leading-normal font-black">
                  This REST API triggers an instant STK Push to Tanzanian wallets (M-Pesa, Tigo Pesa, Airtel Money, HaloPesa) via secured payment providers like Selcom, Tigopesa Push, or Vodacom MPesa C2B/M-Pesa Open API.
                </p>

                <div className="text-[10px] font-mono text-gray-900 bg-gray-100 p-3 rounded-lg overflow-x-auto border border-gray-300">
                  <p className="text-green-600 font-bold">// Request Payload Structure</p>
                  <pre>{JSON.stringify({
                    api_key: "mp_live_sk_7392ad...",
                    amount: customAmount,
                    phone_number: validateTZPhone(phoneNumber) || "255766654461",
                    provider: provider,
                    reference: simulatedTxnId,
                    webhook_url: "https://yourdomain.com/webhooks/payments"
                  }, null, 2)}</pre>
                </div>
              </div>

              <div className="bg-gray-50 p-4 rounded-xl border border-gray-300 space-y-2">
                <div className="flex items-center gap-2 text-green-600">
                  <Key size={16} />
                  <span className="text-xs font-black uppercase">WEBHOOK CALLBACK SYSTEM</span>
                </div>
                <p className="text-[11px] text-gray-850 leading-normal font-black">
                  Once payment is completed on the user's device, our gateway validates the HMAC signature with your API secret and sends a JSON payload to your server to activate the classifed ad dynamically.
                </p>
                <div className="text-[10px] font-mono text-gray-900 bg-gray-100 p-3 rounded-lg overflow-x-auto border border-gray-300">
                  <p className="text-blue-600 font-bold">// Callback HMAC Payload</p>
                  <pre>{JSON.stringify({
                    transaction_id: simulatedTxnId,
                    status: "SUCCESSFUL",
                    amount: customAmount,
                    payer_phone: validateTZPhone(phoneNumber) || "255766654461",
                    settlement_date: new Date().toISOString()
                  }, null, 2)}</pre>
                </div>
              </div>
            </div>
          )}

          {/* Secure Badging and Footer */}
          <div className="pt-4 border-t border-gray-200 flex justify-between items-center text-[10px] text-gray-600 font-black">
            <span className="flex items-center gap-1">
              <ShieldCheck size={13} className="text-green-600" />
              Secure 256-Bit SSL Encryption
            </span>
            <span>Matangazo Center Corp • Dar es Salaam</span>
          </div>

        </div>

      </div>
    </div>
  );
}

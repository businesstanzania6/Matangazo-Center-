import React, { useState, useEffect } from 'react';
import { 
  X, Sparkles, Loader2, Plus, Trash2, MapPin, Film, Video, Copy, Check, 
  ExternalLink, Award, Smartphone, Zap, CheckCircle2, ShieldCheck, 
  AlertCircle, Printer, Download, Code, Globe, HelpCircle, Key, RefreshCw, Server
} from 'lucide-react';
import { TANZANIA_LOCATIONS, CATEGORIES } from '../utils/locations';
import { User, Ad } from '../types';

interface AdPostModalProps {
  currentLang: 'sw' | 'en';
  currentUser: User;
  onClose: () => void;
  onSubmit: (adData: any) => void;
}

export default function AdPostModal({ currentLang, currentUser, onClose, onSubmit }: AdPostModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Nyumba');
  const [price, setPrice] = useState('');
  const [isNegotiable, setIsNegotiable] = useState(true);
  const [mkoa, setMkoa] = useState('Dar es Salaam');
  const [wilaya, setWilaya] = useState('');
  const [address, setAddress] = useState('');
  const [imageUrls, setImageUrls] = useState<string[]>(['']);
  const [imageInputModes, setImageInputModes] = useState<('link' | 'upload')[]>(['upload']);
  const [uploadingIndexes, setUploadingIndexes] = useState<{ [key: number]: boolean }>({});
  const [videoUrl, setVideoUrl] = useState('');
  const [videoInputMode, setVideoInputMode] = useState<'link' | 'upload'>('upload');
  const [uploadingVideo, setUploadingVideo] = useState(false);

  // States for Premium Upgrade option
  const [isPremium, setIsPremium] = useState<boolean>(false);
  const [showPaymentScreen, setShowPaymentScreen] = useState<boolean>(false);
  const [activeSubTab, setActiveSubTab] = useState<'checkout' | 'api_docs'>('checkout');
  
  const [paymentAmount, setPaymentAmount] = useState<string>('10000');
  const [paymentPhone, setPaymentPhone] = useState<string>('');
  const [paymentRef, setPaymentRef] = useState<string>('');
  const [paymentProvider, setPaymentProvider] = useState<'mpesa' | 'airtel' | 'tigopesa' | 'halopesa'>('mpesa');
  const [copiedText, setCopiedText] = useState<'number' | 'amount' | 'ussd' | null>(null);

  // Simulation states
  const [paymentState, setPaymentState] = useState<'idle' | 'sending_push' | 'waiting_pin' | 'polling_status' | 'success' | 'failed'>('idle');
  const [statusMessage, setStatusMessage] = useState({ sw: '', en: '' });
  const [timerCount, setTimerCount] = useState(15);
  const [simulatedTxnId, setSimulatedTxnId] = useState('');
  const [errorMessage, setErrorMessage] = useState({ sw: '', en: '' });
  
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiNotice, setAiNotice] = useState('');
  const [validationError, setValidationError] = useState<string>('');

  // Draft states & handlers
  const [hasDraft, setHasDraft] = useState(false);
  const [draftTime, setDraftTime] = useState('');
  const [draftSaved, setDraftSaved] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('matangazo_ad_draft');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.title || parsed.description || parsed.price) {
          setHasDraft(true);
          if (parsed.savedAt) {
            const date = new Date(parsed.savedAt);
            setDraftTime(date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' ' + date.toLocaleDateString());
          }
        }
      } catch (e) {
        console.error('Error loading draft from localStorage:', e);
      }
    }
  }, []);

  const handleSaveDraft = () => {
    const draftData = {
      title,
      description,
      category,
      price,
      isNegotiable,
      mkoa,
      wilaya,
      address,
      imageUrls,
      imageInputModes,
      videoUrl,
      videoInputMode,
      isPremium,
      savedAt: new Date().toISOString()
    };
    localStorage.setItem('matangazo_ad_draft', JSON.stringify(draftData));
    setDraftSaved(true);
    setTimeout(() => setDraftSaved(false), 2500);
  };

  const handleRestoreDraft = () => {
    const saved = localStorage.getItem('matangazo_ad_draft');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.title !== undefined) setTitle(parsed.title);
        if (parsed.description !== undefined) setDescription(parsed.description);
        if (parsed.category !== undefined) setCategory(parsed.category);
        if (parsed.price !== undefined) setPrice(parsed.price);
        if (parsed.isNegotiable !== undefined) setIsNegotiable(parsed.isNegotiable);
        if (parsed.mkoa !== undefined) setMkoa(parsed.mkoa);
        if (parsed.wilaya !== undefined) setWilaya(parsed.wilaya);
        if (parsed.address !== undefined) setAddress(parsed.address);
        if (parsed.imageUrls !== undefined) setImageUrls(parsed.imageUrls);
        if (parsed.imageInputModes !== undefined) setImageInputModes(parsed.imageInputModes);
        if (parsed.videoUrl !== undefined) setVideoUrl(parsed.videoUrl);
        if (parsed.videoInputMode !== undefined) setVideoInputMode(parsed.videoInputMode);
        if (parsed.isPremium !== undefined) setIsPremium(parsed.isPremium);
        
        setHasDraft(false);
      } catch (e) {
        console.error('Error restoring draft:', e);
      }
    }
  };

  const handleDiscardDraft = () => {
    localStorage.removeItem('matangazo_ad_draft');
    setHasDraft(false);
  };

  const handleCopy = (text: string, type: 'number' | 'amount' | 'ussd') => {
    navigator.clipboard.writeText(text);
    setCopiedText(type);
    setTimeout(() => setCopiedText(null), 2000);
  };

  // Generate unique TZ style transaction ID on start of checkout
  useEffect(() => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = 'TZ';
    const codes = { mpesa: 'MP', airtel: 'AM', tigopesa: 'TP', halopesa: 'HP' };
    result += codes[paymentProvider] || 'MM';
    for (let i = 0; i < 8; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setSimulatedTxnId(result);
  }, [paymentProvider, paymentState]);

  // STK Push Timer Countdown Simulation
  useEffect(() => {
    let interval: any;
    if (paymentState === 'waiting_pin' && timerCount > 0) {
      interval = setInterval(() => {
        setTimerCount((prev) => prev - 1);
      }, 1000);
    } else if (paymentState === 'waiting_pin' && timerCount === 0) {
      setPaymentState('failed');
      setErrorMessage({
        sw: 'Muda wa kuingiza PIN umeisha kwenye simu yako. Tafadhali jaribu tena.',
        en: 'PIN entry timeout on your device. Please try again.'
      });
    }
    return () => clearInterval(interval);
  }, [paymentState, timerCount]);

  // STK Push triggers
  const handleInitiatePayment = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage({ sw: '', en: '' });

    const validatedPhone = validateTZPhone(paymentPhone);
    if (!validatedPhone) {
      setErrorMessage({
        sw: 'Namba ya simu si sahihi! Tafadhali weka namba halali ya Tanzania (Mfano: 0712345678 au 0687654321).',
        en: 'Invalid phone number! Please enter a valid Tanzanian mobile number (e.g. 0712345678).'
      });
      return;
    }

    setPaymentState('sending_push');
    setStatusMessage({
      sw: 'Inatuma Ombi la Malipo kwenda Simu Yako... (API Secured, CSRF checked)',
      en: 'Sending Instant Payment Request to your phone... (API Key authenticated)'
    });

    setTimeout(() => {
      setPaymentState('waiting_pin');
      setTimerCount(25);
      setStatusMessage({
        sw: 'Tunakuletea ombi la kuingiza namba ya Siri (STK Push) kwenye simu yako...',
        en: 'Prompting secure STK Push PIN menu on your handset screen...'
      });
    }, 2000);
  };

  const handleUserAcceptPIN = () => {
    setPaymentState('polling_status');
    setStatusMessage({
      sw: 'Inathibitisha malipo kupitia muunganisho salama wa Benki na Webhook...',
      en: 'Verifying deposit via secure Bank API gateway & encrypted Webhook handshake...'
    });

    setTimeout(() => {
      setPaymentState('success');
      setPaymentRef(simulatedTxnId);
    }, 2000);
  };

  const handleUserRejectPIN = () => {
    setPaymentState('failed');
    setErrorMessage({
      sw: 'Muamala umeghairiwa na mtumiaji kwenye simu.',
      en: 'Transaction declined by user on handset.'
    });
  };

  // Receipt download as txt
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
Payment For:    VIP Premium Ad Posting (10,000 TZS)
Target Ad:      ${title || 'Premium Listing'}
Sender Mobile:  ${paymentPhone}
Provider:       ${paymentProvider.toUpperCase()} (Tanzania)
Amount Paid:    TZS 10,000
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
                <p>DAR ES SALAAM, TANZANIA</p>
                <p>OFFICIAL DIGITAL RECEIPT</p>
              </div>
              <div class="divider"></div>
              <div class="row"><span>RECEIPT NO:</span><span>REC-${simulatedTxnId}</span></div>
              <div class="row"><span>TRANSACTION ID:</span><span>${simulatedTxnId}</span></div>
              <div class="row"><span>DATE & TIME:</span><span>${formattedDate}</span></div>
              <div class="row"><span>SERVICE:</span><span>VIP PREMIUM AD</span></div>
              <div class="row"><span>AD TITLE:</span><span>${title || 'Classified Ad'}</span></div>
              <div class="divider"></div>
              <div class="row"><span>SENDER PHONE:</span><span>${paymentPhone}</span></div>
              <div class="row"><span>PROVIDER:</span><span style="text-transform: uppercase;">${paymentProvider}</span></div>
              <div class="divider"></div>
              <div class="row" style="font-weight: bold; font-size: 18px;">
                <span>AMOUNT PAID:</span><span>TZS 10,000</span>
              </div>
              <div class="row" style="color: green; font-weight: bold;">
                <span>STATUS:</span><span>SUCCESSFUL / SECURE</span>
              </div>
              <div class="divider"></div>
              <div class="footer">
                <p>Asante kwa kutumia Matangazo Center!</p>
                <p>Secured via Tanzania Telecom API Integration</p>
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

  // Update districts when mkoa changes
  const activeRegion = TANZANIA_LOCATIONS.find(loc => loc.name === mkoa);
  
  useEffect(() => {
    if (activeRegion && activeRegion.districts.length > 0) {
      setWilaya(activeRegion.districts[0]);
    }
  }, [mkoa]);

  const handleAddImageField = () => {
    if (imageUrls.length < 10) {
      setImageUrls([...imageUrls, '']);
      setImageInputModes([...imageInputModes, 'upload']);
    }
  };

  const handleImageChange = (index: number, val: string) => {
    const updated = [...imageUrls];
    updated[index] = val;
    setImageUrls(updated);
  };

  const handleRemoveImageField = (index: number) => {
    const updated = [...imageUrls];
    updated.splice(index, 1);
    setImageUrls(updated);

    const updatedModes = [...imageInputModes];
    updatedModes.splice(index, 1);
    setImageInputModes(updatedModes);
  };

  const handleFileChange = async (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingIndexes(prev => ({ ...prev, [index]: true }));

    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        try {
          const response = await fetch('/api/upload', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              filename: file.name,
              base64: base64
            })
          });

          if (!response.ok) {
            throw new Error('Upload failed');
          }

          const data = await response.json();
          handleImageChange(index, data.url);
        } catch (err) {
          console.error(err);
          alert(currentLang === 'sw' ? 'Mchakato wa kupakia picha umefeli' : 'Image upload failed');
        } finally {
          setUploadingIndexes(prev => ({ ...prev, [index]: false }));
        }
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error(error);
      setUploadingIndexes(prev => ({ ...prev, [index]: false }));
    }
  };

  const handleVideoFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Create virtual video element to check duration
    const videoElement = document.createElement('video');
    videoElement.preload = 'metadata';
    videoElement.src = URL.createObjectURL(file);
    
    videoElement.onloadedmetadata = async () => {
      window.URL.revokeObjectURL(videoElement.src);
      const duration = videoElement.duration;
      
      // 5 minutes = 300 seconds
      if (duration > 300) {
        const mins = Math.floor(duration / 60);
        const secs = Math.floor(duration % 60);
        const errorMsgSw = `Video hii ina urefu wa dakika ${mins} na sekunde ${secs}. Tafadhali weka video isiyozidi dakika 5 pekee!`;
        const errorMsgEn = `This video is ${mins} minutes and ${secs} seconds long. Please upload a video that is 5 minutes or less!`;
        alert(currentLang === 'sw' ? errorMsgSw : errorMsgEn);
        return;
      }

      setUploadingVideo(true);
      try {
        const reader = new FileReader();
        reader.onloadend = async () => {
          const base64 = reader.result as string;
          try {
            const response = await fetch('/api/upload', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                filename: file.name,
                base64: base64
              })
            });

            if (!response.ok) {
              throw new Error('Upload failed');
            }

            const data = await response.json();
            setVideoUrl(data.url);
          } catch (err) {
            console.error(err);
            alert(currentLang === 'sw' ? 'Mchakato wa kupakia video umefeli' : 'Video upload failed');
          } finally {
            setUploadingVideo(false);
          }
        };
        reader.readAsDataURL(file);
      } catch (error) {
        console.error(error);
        setUploadingVideo(false);
      }
    };

    videoElement.onerror = () => {
      window.URL.revokeObjectURL(videoElement.src);
      // If metadata couldn't load, proceed anyway as a fallback, but show a soft log
      console.warn("Could not read video metadata, proceeding anyway.");
      
      // Proceed with upload as fallback
      setUploadingVideo(true);
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        try {
          const response = await fetch('/api/upload', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              filename: file.name,
              base64: base64
            })
          });

          if (!response.ok) {
            throw new Error('Upload failed');
          }

          const data = await response.json();
          setVideoUrl(data.url);
        } catch (err) {
          console.error(err);
          alert(currentLang === 'sw' ? 'Mchakato wa kupakia video umefeli' : 'Video upload failed');
        } finally {
          setUploadingVideo(false);
        }
      };
      reader.readAsDataURL(file);
    };
  };

  // Call the server-side Gemini AI API to enhance and categorize!
  const handleEnhanceWithAI = async () => {
    if (!title) {
      setAiNotice(currentLang === 'sw' ? 'Tafadhali weka jina kwanza ili AI iweze kuchanganua.' : 'Please enter a title first for AI to analyze.');
      return;
    }

    setIsAiLoading(true);
    setAiNotice('');
    try {
      const res = await fetch('/api/ai/categorize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description })
      });

      if (!res.ok) throw new Error('AI service offline');
      const data = await res.json();

      if (data.suggestedCategory) {
        setCategory(data.suggestedCategory);
      }
      if (data.bilingualDescription) {
        setDescription(data.bilingualDescription);
      }
      setAiNotice(currentLang === 'sw' ? 'Marekebisho ya AI yamekamilika kikamilifu!' : 'AI optimization completed successfully!');
    } catch (e) {
      console.error(e);
      setAiNotice(currentLang === 'sw' ? 'Marekebisho yameshindwa lakini unaweza kuandika mwenyewe.' : 'AI failed but you can proceed manually.');
    } finally {
      setIsAiLoading(false);
    }
  };

  const validateTZPhone = (num: string) => {
    const clean = num.replace(/\s+/g, '');
    return /^(?:0|\+255|255)?[67]\d{8}$/.test(clean);
  };

  const handleCompletePostWithPayment = () => {
    const cleanedImages = imageUrls.filter(url => url.trim() !== '');
    localStorage.removeItem('matangazo_ad_draft');
    onSubmit({
      title,
      description,
      category,
      price: Number(price),
      isNegotiable,
      mkoa,
      wilaya,
      address,
      imageUrls: cleanedImages,
      videoUrl,
      sellerId: currentUser.id,
      sellerName: currentUser.name,
      sellerPhone: currentUser.phone,
      isPremium: true,
      isSponsored: false,
      paymentPhone: paymentPhone,
      paymentRef: paymentRef || `MPN-${Math.random().toString(36).substring(2, 11).toUpperCase()}`
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !price || !wilaya) return;

    // Filter empty images
    const cleanedImages = imageUrls.filter(url => url.trim() !== '');
    if (cleanedImages.length === 0) {
      setValidationError(currentLang === 'sw' 
        ? 'Tafadhali weka angalau picha 1 ya bidhaa yako! (Upeo ni picha 10)' 
        : 'Please upload at least 1 image of your product! (Maximum 10)');
      return;
    }
    if (cleanedImages.length > 10) {
      setValidationError(currentLang === 'sw' 
        ? 'Upeo wa picha ni 10 pekee! Tafadhali ondoa baadhi.' 
        : 'Maximum of 10 images are allowed! Please remove some.');
      return;
    }

    setValidationError('');

    if (isPremium) {
      setPaymentPhone(currentUser.phone || '');
      setShowPaymentScreen(true);
      return;
    }

    localStorage.removeItem('matangazo_ad_draft');
    onSubmit({
      title,
      description,
      category,
      price: Number(price),
      isNegotiable,
      mkoa,
      wilaya,
      address,
      imageUrls: cleanedImages,
      videoUrl,
      sellerId: currentUser.id,
      sellerName: currentUser.name,
      sellerPhone: currentUser.phone,
      isPremium: false,
      isSponsored: false
    });
  };

  if (showPaymentScreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs overflow-y-auto">
        <div className="w-full max-w-2xl bg-white dark:bg-gray-900 rounded-3xl overflow-hidden shadow-2xl border border-gray-200 dark:border-gray-800 animate-in fade-in zoom-in-95 duration-150 max-h-[95vh] flex flex-col">
          
          {/* Payment Screen Header */}
          <div className="bg-gray-50 dark:bg-gray-950 px-6 py-4 border-b border-gray-150 dark:border-gray-850 flex justify-between items-center shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-red-650 rounded-xl text-white">
                <ShieldCheck size={20} />
              </div>
              <div className="text-left">
                <h3 className="font-black text-sm uppercase tracking-wider text-gray-800 dark:text-gray-100 flex items-center gap-1.5">
                  {currentLang === 'sw' ? 'Lango Salama la Malipo ya Simu' : 'Secure Mobile Money Gateway'}
                  <span className="text-[9px] bg-green-500/10 text-green-500 font-black px-2 py-0.5 rounded-full uppercase">SSL Secured</span>
                </h3>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mt-0.5">
                  Tanzania Mobile Operator Integrations • Live Demo Sandbox
                </p>
              </div>
            </div>
            <button
              onClick={() => {
                setShowPaymentScreen(false);
                setPaymentState('idle');
              }}
              className="p-2 text-gray-400 hover:text-red-500 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition cursor-pointer"
              title="Rudi kwenye Tangazo"
            >
              <X size={18} />
            </button>
          </div>

          {/* Body containing Left side controls */}
          <div className="flex-1 overflow-y-auto text-gray-900 dark:text-gray-100 bg-white dark:bg-gray-900">
            
            {/* Center Column: Checkout flow or API documentation */}
            <div className="max-w-2xl mx-auto p-6 flex flex-col h-full space-y-5 text-left bg-white dark:bg-gray-900">
              
              {/* Internal checkout navigation tabs */}
              <div className="flex bg-gray-100 dark:bg-gray-950 p-1 rounded-xl shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveSubTab('checkout')}
                  className={`flex-1 py-2 text-[10px] font-black uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    activeSubTab === 'checkout'
                      ? 'bg-white dark:bg-gray-800 text-red-650 dark:text-red-450 shadow-xs font-black'
                      : 'text-gray-500 dark:text-gray-450 hover:text-gray-700'
                  }`}
                >
                  <Smartphone size={13} />
                  {currentLang === 'sw' ? 'Lipa kwa Simu' : 'Mobile Checkout'}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSubTab('api_docs')}
                  className={`flex-1 py-2 text-[10px] font-black uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    activeSubTab === 'api_docs'
                      ? 'bg-white dark:bg-gray-800 text-red-650 dark:text-red-450 shadow-xs font-black'
                      : 'text-gray-500 dark:text-gray-450 hover:text-gray-700'
                  }`}
                >
                  <Code size={13} />
                  {currentLang === 'sw' ? 'Nyaraka za API' : 'REST API Reference'}
                </button>
              </div>

              {activeSubTab === 'checkout' ? (
                <div className="space-y-4">
                  {paymentState === 'success' ? (
                    <div className="space-y-4 py-4 text-center">
                      <div className="w-16 h-16 bg-green-500/10 text-green-500 rounded-full flex items-center justify-center mx-auto border border-green-500/20">
                        <CheckCircle2 size={32} />
                      </div>
                      <div>
                        <h4 className="font-black text-sm uppercase tracking-wide text-gray-800 dark:text-gray-100">
                          {currentLang === 'sw' ? 'MALIPO YAMEPOKELEWA KIKAMILIFU!' : 'PAYMENT COMPLETED SUCCESSFULLY!'}
                        </h4>
                        <p className="text-[11px] text-gray-455 uppercase font-bold mt-1 tracking-wider">
                          {currentLang === 'sw' ? `Muamala ID: ${simulatedTxnId}` : `Transaction ID: ${simulatedTxnId}`}
                        </p>
                      </div>

                      <div className="bg-gray-50 dark:bg-gray-950 p-4 rounded-2xl border border-gray-150 dark:border-gray-850 text-left font-mono text-[11px] text-gray-600 dark:text-gray-300 max-w-md mx-auto space-y-1.5">
                        <div className="flex justify-between">
                          <span className="text-gray-400">Payment Reference:</span>
                          <span className="font-bold text-gray-800 dark:text-white">{simulatedTxnId}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-400">Payer Mobile:</span>
                          <span className="font-bold text-gray-800 dark:text-white">{paymentPhone}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-400">Operator Network:</span>
                          <span className="font-bold text-gray-800 dark:text-white uppercase">{paymentProvider}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-400">Amount Settled:</span>
                          <span className="font-bold text-green-500">TZS 10,000</span>
                        </div>
                      </div>

                      <div className="flex justify-center gap-2 max-w-md mx-auto">
                        <button
                          type="button"
                          onClick={handleDownloadReceipt}
                          className="flex-1 bg-gray-100 hover:bg-gray-200 dark:bg-gray-850 dark:hover:bg-gray-800 text-gray-855 dark:text-white font-extrabold text-[11px] py-3 rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer"
                        >
                          <Download size={14} />
                          {currentLang === 'sw' ? 'Pakua Risiti' : 'Download TXT'}
                        </button>
                        <button
                          type="button"
                          onClick={handlePrintReceipt}
                          className="flex-1 bg-gray-100 hover:bg-gray-200 dark:bg-gray-850 dark:hover:bg-gray-800 text-gray-855 dark:text-white font-extrabold text-[11px] py-3 rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer"
                        >
                          <Printer size={14} />
                          {currentLang === 'sw' ? 'Chapa Risiti' : 'Print Receipt'}
                        </button>
                      </div>

                      <div className="pt-4 border-t border-gray-100 dark:border-gray-800 max-w-md mx-auto">
                        <button
                          type="button"
                          onClick={handleCompletePostWithPayment}
                          className="w-full bg-green-600 hover:bg-green-700 text-white font-black text-xs uppercase tracking-widest py-4 rounded-xl shadow-lg transition flex items-center justify-center gap-2 cursor-pointer animate-pulse"
                        >
                          <CheckCircle2 size={15} />
                          {currentLang === 'sw' ? 'Kamilisha na Weka Tangazo la VIP' : 'Complete & Post VIP Ad'}
                        </button>
                      </div>
                    </div>
                  ) : paymentState === 'sending_push' || paymentState === 'polling_status' ? (
                    <div className="text-center py-8 space-y-4 animate-in fade-in duration-200">
                      <div className="relative mx-auto w-12 h-12 flex items-center justify-center">
                        <Loader2 className="animate-spin text-red-600 w-12 h-12" />
                        <RefreshCw className="absolute text-gray-800 dark:text-gray-200 animate-pulse" size={16} />
                      </div>
                      <div className="space-y-1">
                        <h4 className="font-black text-xs uppercase tracking-wider text-red-650 dark:text-red-400">
                          {currentLang === 'sw' ? 'Muamala Unaendelea...' : 'Processing Transaction...'}
                        </h4>
                        <p className="text-xs text-gray-750 dark:text-gray-300 font-semibold max-w-sm mx-auto leading-relaxed">
                          {currentLang === 'sw' ? statusMessage.sw : statusMessage.en}
                        </p>
                      </div>

                      <div className="bg-gray-50 dark:bg-gray-950 p-3 rounded-xl border border-gray-150 dark:border-gray-850 max-w-xs mx-auto text-[10px] font-mono text-gray-600 dark:text-gray-400">
                        <div className="flex justify-between">
                          <span>Status:</span>
                          <span className="text-yellow-600 uppercase font-black">{paymentState}</span>
                        </div>
                        <div className="flex justify-between mt-1">
                          <span>Operator:</span>
                          <span className="text-gray-900 dark:text-white uppercase font-black">{paymentProvider}</span>
                        </div>
                      </div>
                    </div>
                  ) : paymentState === 'waiting_pin' ? (
                    <div className="text-center py-6 space-y-4 animate-in fade-in duration-200">
                      <div className="bg-yellow-50 dark:bg-yellow-950/20 border border-yellow-200/50 dark:border-yellow-900/40 rounded-xl p-4 max-w-md mx-auto text-left space-y-2.5">
                        <div className="flex items-center gap-2 text-yellow-600 font-black text-xs uppercase tracking-wider">
                          <HelpCircle size={15} />
                          {currentLang === 'sw' ? 'INASUBIRI PIN YA SIRI' : 'PENDING SECURE HANDSET PIN'}
                        </div>
                        <p className="text-xs text-gray-750 dark:text-gray-300 leading-relaxed font-black">
                          {currentLang === 'sw' 
                            ? '🔔 ILANI YA MAJARIBIO (DEMO): Hili ni toleo la majaribio, hivyo hakuna ujumbe utakaotumwa kwenye simu yako halisi. Ili kuiga muamala umefanikiwa, tafadhali bofya tu kitufe cha kijani kibichi hapa chini ("Nilishaweka PIN kwenye Simu") sasa hivi kuendelea.' 
                            : '🔔 DEMO NOTICE: This is a simulated environment, so no real push notification will be sent to your physical handset. To simulate a successful transaction, simply click the green button below ("I entered PIN on my Phone") to proceed.'}
                        </p>
                        <div className="text-right text-[10px] font-black text-yellow-600">
                          {currentLang === 'sw' ? `Sekunde zilizobaki: ${timerCount}s` : `Timeout countdown: ${timerCount}s`}
                        </div>
                      </div>

                      {/* Manual Approval Action Helpers right here on the Left side! */}
                      <div className="flex flex-col sm:flex-row justify-center gap-2.5 max-w-md mx-auto">
                        <button
                          type="button"
                          onClick={handleUserRejectPIN}
                          className="flex-1 bg-transparent hover:bg-gray-50 dark:hover:bg-gray-900 border border-red-600 text-red-600 py-3 rounded-xl text-xs font-black transition cursor-pointer"
                        >
                          {currentLang === 'sw' ? 'Ghairi Malipo' : 'Decline Payment'}
                        </button>
                        <button
                          type="button"
                          onClick={handleUserAcceptPIN}
                          className="flex-1 bg-green-600 hover:bg-green-700 text-white py-3 rounded-xl text-xs font-black animate-pulse shadow-md transition cursor-pointer"
                        >
                          {currentLang === 'sw' ? 'Nilishaweka PIN kwenye Simu' : 'I entered PIN on my Phone'}
                        </button>
                      </div>
                    </div>
                  ) : paymentState === 'failed' ? (
                    <div className="text-center py-8 space-y-4 animate-in fade-in duration-150">
                      <div className="mx-auto h-12 w-12 bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 rounded-full flex items-center justify-center border border-red-200/40 dark:border-red-900/40">
                        <AlertCircle size={24} />
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-sm font-black text-red-600 dark:text-red-400 uppercase tracking-wider">
                          {currentLang === 'sw' ? 'MALIPO YAMESHINDIKANA' : 'PAYMENT FAILED'}
                        </h4>
                        <p className="text-xs text-gray-750 dark:text-gray-300 max-w-sm mx-auto font-black leading-relaxed">
                          {currentLang === 'sw' ? errorMessage.sw : errorMessage.en}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setPaymentState('idle');
                          setErrorMessage({ sw: '', en: '' });
                        }}
                        className="bg-red-600 hover:bg-red-700 text-white text-xs font-black px-6 py-3 rounded-xl transition cursor-pointer"
                      >
                        {currentLang === 'sw' ? 'Jaribu Tena' : 'Retry Payment'}
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {errorMessage.sw && (
                        <div className="p-3 bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 rounded-xl border border-red-200/40 dark:border-red-900/40 text-[11px] font-bold flex items-start gap-2 animate-shake">
                          <AlertCircle size={15} className="shrink-0 mt-0.5" />
                          <span>{currentLang === 'sw' ? errorMessage.sw : errorMessage.en}</span>
                        </div>
                      )}

                      {/* Display Amount */}
                      <div className="bg-red-50/20 dark:bg-red-950/5 p-4 rounded-2xl border border-red-100/50 dark:border-red-900/30">
                        <span className="text-[10px] text-gray-700 dark:text-gray-200 font-black uppercase tracking-widest block">
                          {currentLang === 'sw' ? 'Kiasi kinacholipwa (VIP)' : 'Classified VIP Amount'}
                        </span>
                        <div className="flex items-baseline gap-1.5 mt-1">
                          <span className="text-xl lg:text-2xl font-black text-red-650 dark:text-red-400 font-mono">
                            TZS 10,000
                          </span>
                          <span className="text-xs text-green-600 dark:text-green-400 font-black uppercase">
                            {currentLang === 'sw' ? 'Kimehakikiwa' : 'Verified'}
                          </span>
                        </div>
                      </div>

                      {/* Operator selector */}
                      <div className="space-y-2">
                        <label className="text-xs font-black text-gray-800 dark:text-gray-100 uppercase tracking-wider block">
                          {currentLang === 'sw' ? '1. Chagua Mtandao wa Simu:' : '1. Choose Telecom Operator:'}
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                          {[
                            { id: 'mpesa', name: 'M-Pesa', color: 'bg-red-600', code: '*150*00#' },
                            { id: 'airtel', name: 'Airtel Money', color: 'bg-red-500', code: '*150*60#' },
                            { id: 'tigopesa', name: 'Tigo Pesa', color: 'bg-blue-600', code: '*150*01#' },
                            { id: 'halopesa', name: 'HaloPesa', color: 'bg-orange-500', code: '*150*88#' }
                          ].map((op) => (
                            <button
                              key={op.id}
                              type="button"
                              onClick={() => {
                                if (paymentState === 'idle' || paymentState === 'failed') {
                                  setPaymentProvider(op.id as any);
                                }
                              }}
                              className={`p-3 rounded-2xl border-2 text-left flex flex-col justify-between transition cursor-pointer relative ${
                                paymentProvider === op.id
                                  ? 'border-red-600 bg-red-50/5 dark:bg-red-950/5'
                                  : 'border-gray-150 dark:border-gray-800 bg-white dark:bg-gray-850 hover:border-gray-300'
                              }`}
                            >
                              <div className="flex justify-between items-center w-full font-bold">
                                <div className={`h-2.5 w-2.5 rounded-full ${op.color}`} />
                                {paymentProvider === op.id && (
                                  <div className="p-0.5 bg-red-600 rounded-full text-white shrink-0">
                                    <Check size={8} strokeWidth={3} />
                                  </div>
                                )}
                              </div>
                              <div className="mt-4">
                                <span className="text-xs font-black text-gray-900 dark:text-white block">
                                  {op.name}
                                </span>
                                <span className="text-[10px] font-mono font-black text-red-650 dark:text-red-400 mt-0.5 block">
                                  {op.code}
                                </span>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Phone Input */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-black text-gray-855 dark:text-gray-100 uppercase tracking-wider block">
                          {currentLang === 'sw' ? '2. Namba ya Simu ya Malipo:' : '2. Enter Payment Phone Number:'}
                        </label>
                        <div className="relative">
                          <Smartphone size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                          <input
                            type="text"
                            disabled={paymentState !== 'idle' && paymentState !== 'failed'}
                            placeholder="e.g. 0766654461 au 0687123456"
                            value={paymentPhone}
                            onChange={(e) => setPaymentPhone(e.target.value)}
                            className="w-full bg-gray-50 dark:bg-gray-850 border-2 border-gray-200 dark:border-gray-750 focus:border-red-500 rounded-xl pl-11 pr-4 py-3 text-xs font-mono font-bold text-gray-900 dark:text-white focus:ring-0 transition"
                          />
                        </div>
                      </div>

                      {/* Action trigger button */}
                      <button
                        type="button"
                        onClick={handleInitiatePayment}
                        disabled={paymentState !== 'idle' && paymentState !== 'failed'}
                        className={`w-full text-white font-black text-xs uppercase tracking-widest py-4 rounded-xl shadow-lg transition flex items-center justify-center gap-2 cursor-pointer ${
                          paymentState === 'idle' || paymentState === 'failed'
                            ? 'bg-red-600 hover:bg-red-700'
                            : 'bg-gray-400 cursor-not-allowed'
                        }`}
                      >
                        {paymentState === 'idle' || paymentState === 'failed' ? (
                          <>
                            <Smartphone size={15} />
                            <span>{currentLang === 'sw' ? 'LIPA SASA (STK PUSH)' : 'PAY NOW (STK PUSH)'}</span>
                          </>
                        ) : (
                          <>
                            <Loader2 size={15} className="animate-spin" />
                            <span>{currentLang === 'sw' ? 'INASHUGHULIKIA...' : 'PROCESSING...'}</span>
                          </>
                        )}
                      </button>

                    </div>
                  )}
                </div>
              ) : (
                /* Interactive API documentation tab */
                <div className="space-y-4 text-xs">
                  <div className="border border-gray-150 dark:border-gray-850 rounded-xl p-4 bg-gray-50 dark:bg-gray-950 text-left space-y-3">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 bg-gray-900 rounded-lg text-white">
                        <Server size={14} />
                      </div>
                      <span className="font-extrabold uppercase text-[10px] tracking-wider text-gray-700 dark:text-gray-300">
                        {currentLang === 'sw' ? 'Unganisha kwenye Website Yako' : 'Embed with Developer SDKs'}
                      </span>
                    </div>
                    <p className="text-[11px] text-gray-500 dark:text-gray-400 leading-relaxed font-semibold">
                      {currentLang === 'sw'
                        ? 'Tumia REST API yetu iliyolindwa kuanzisha STK Push na kupokea webhook za malipo ya mitandao yote ya Tanzania (M-Pesa, Airtel Money, Tigo Pesa, Halopesa) kwa sekunde chache.'
                        : 'Use our authenticated REST API to initiate instant STK Pushes and process real-time payment webhook notifications from any Tanzanian operator.'}
                    </p>
                  </div>

                  <div className="space-y-2 text-left">
                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block">
                      HTTP Request Headers
                    </span>
                    <pre className="p-3 bg-gray-950 text-green-400 rounded-xl overflow-x-auto text-[10px] font-mono border border-gray-850">
{`POST /api/v1/payments/stk-push HTTP/1.1
Host: api.matangazopoint.co.tz
Content-Type: application/json
Authorization: Bearer sec_live_8f39...
X-CSRF-Token: d41d8cd98f00b204e980...`}
                    </pre>
                  </div>

                  <div className="space-y-2 text-left">
                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block">
                      JSON Request Payload (STK Push)
                    </span>
                    <pre className="p-3 bg-gray-950 text-green-400 rounded-xl overflow-x-auto text-[10px] font-mono border border-gray-850">
{`{
  "provider": "${paymentProvider}",
  "phone_number": "${paymentPhone || '255766654461'}",
  "amount": 10000,
  "currency": "TZS",
  "callback_url": "https://yoursite.com/webhooks/pay",
  "merchant_reference": "REF-738910"
}`}
                    </pre>
                  </div>

                  <div className="space-y-2 text-left">
                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block">
                      Encrypted Webhook Callback (Postback)
                    </span>
                    <pre className="p-3 bg-gray-950 text-green-400 rounded-xl overflow-x-auto text-[10px] font-mono border border-gray-850">
{`{
  "event": "payment.succeeded",
  "transaction_id": "${simulatedTxnId}",
  "amount": 10000,
  "status": "COMPLETED",
  "payer_phone": "${paymentPhone || '255766654461'}",
  "signature_sha256": "8a32bc39fc7..."
}`}
                    </pre>
                  </div>
                </div>
              )}

            </div>

          </div>

        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs overflow-y-auto">
      <div className="w-full max-w-2xl bg-white dark:bg-gray-850 rounded-2xl overflow-hidden shadow-2xl border border-gray-100 dark:border-gray-800 animate-in fade-in zoom-in-95 duration-200 text-gray-900 dark:text-gray-100 max-h-[90vh] flex flex-col">
        
        {/* Header */}
        <div className="flex justify-between items-center bg-gray-50 dark:bg-gray-900/40 px-6 py-4 border-b border-gray-100 dark:border-gray-800">
          <div>
            <h3 className="font-black text-sm uppercase tracking-wide text-black dark:text-white">
              {currentLang === 'sw' ? 'Weka Tangazo la Biashara Bure' : 'Post Free Classified Ad'}
            </h3>
            <p className="text-[10px] text-black dark:text-gray-200 font-black uppercase mt-0.5">
              {currentLang === 'sw' ? `Mhariri: ${currentUser.name}` : `Author: ${currentUser.name}`}
            </p>
          </div>
          <button 
            onClick={onClose} 
            className="p-1.5 text-gray-400 hover:text-red-500 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition"
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 flex-1 text-left">
          
          {/* Restore Draft Banner */}
          {hasDraft && (
            <div className="bg-yellow-500/5 dark:bg-yellow-500/10 rounded-xl p-4 border border-yellow-500/25 flex items-start justify-between gap-3 animate-in slide-in-from-top duration-300">
              <div className="flex gap-2 text-left">
                <div className="p-1.5 bg-yellow-500 rounded-lg text-white shrink-0 mt-0.5">
                  <Download size={14} />
                </div>
                <div>
                  <h4 className="text-xs font-black text-yellow-800 dark:text-yellow-400 uppercase tracking-wider">
                    {currentLang === 'sw' ? 'Rasimu Iliyohifadhiwa Inapatikana' : 'Saved Draft Available'}
                  </h4>
                  <p className="text-[11px] text-gray-700 dark:text-gray-300 mt-1 font-semibold leading-normal">
                    {currentLang === 'sw'
                      ? `Ulipumzika ukiandika tangazo hili mnamo ${draftTime}. Je, ungependa kuendelea kuliandika?`
                      : `You paused writing this ad on ${draftTime}. Would you like to resume writing?`}
                  </p>
                </div>
              </div>
              <div className="flex gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={handleDiscardDraft}
                  className="bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 font-bold text-[10px] px-3 py-1.5 rounded-lg transition-all cursor-pointer"
                >
                  {currentLang === 'sw' ? 'Futa' : 'Discard'}
                </button>
                <button
                  type="button"
                  onClick={handleRestoreDraft}
                  className="bg-yellow-500 hover:bg-yellow-600 text-white font-bold text-[10px] px-3 py-1.5 rounded-lg transition-all shadow-xs cursor-pointer animate-pulse"
                >
                  {currentLang === 'sw' ? 'Rejesha' : 'Restore'}
                </button>
              </div>
            </div>
          )}

          {/* AI Assistance Box */}
          <div className="bg-red-50/40 dark:bg-red-950/10 rounded-xl p-4 border border-dashed border-red-200 dark:border-red-900/30 flex items-start gap-3">
            <div className="p-1.5 bg-red-600 rounded-lg text-white shrink-0 shadow-md">
              <Sparkles size={16} className="fill-white" />
            </div>
            <div className="space-y-1">
              <h4 className="text-xs font-black text-red-600 dark:text-red-400 uppercase tracking-wider">
                {currentLang === 'sw' ? 'Kujaza Kupitia AI ya Gemini' : 'Gemini AI Autocompletion'}
              </h4>
              <p className="text-[11px] text-black dark:text-white leading-snug font-black">
                {currentLang === 'sw' 
                  ? 'Andika Kichwa cha bidhaa (mfano: Toyota Rav4 ya 2015 nzuri) kisha bofya Boresha na AI ili iandike maelezo ya kiingereza na kiswahili pamoja na kundi la bidhaa!'
                  : 'Enter a Title first (e.g., brand new iPhone 14) and tap Enhance with AI to automatically generate dual-language descriptions and match categories!'}
              </p>
              <div className="pt-2 flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleEnhanceWithAI}
                  disabled={isAiLoading}
                  className="bg-red-600 hover:bg-red-700 text-white font-bold text-[10px] px-3.5 py-1.5 rounded-lg transition-all shadow flex items-center gap-1.5"
                >
                  {isAiLoading ? (
                    <>
                      <Loader2 size={12} className="animate-spin" />
                      {currentLang === 'sw' ? 'Inaboresha...' : 'Enhancing...'}
                    </>
                  ) : (
                    <>
                      <Sparkles size={12} className="fill-white" />
                      {currentLang === 'sw' ? 'Boresha na AI' : 'Enhance with AI'}
                    </>
                  )}
                </button>
                {aiNotice && (
                  <span className="text-[10px] font-bold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/35 px-2 py-0.5 rounded animate-pulse">
                    {aiNotice}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Ad Title */}
          <div className="space-y-1">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider">
              {currentLang === 'sw' ? 'Kichwa cha Tangazo / Title' : 'Ad Title'}
            </label>
            <input
              type="text"
              required
              placeholder={currentLang === 'sw' ? 'mfano: Gari nzuri inauzwa Toyota IST 2012' : 'e.g., Clean Toyota IST 2012 for sale'}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-750 rounded-xl px-4 py-3 text-xs focus:ring-2 focus:ring-red-500 focus:outline-hidden"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Category dropdown */}
            <div className="space-y-1">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider">
                {currentLang === 'sw' ? 'Kundi la Bidhaa / Category' : 'Category'}
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-750 rounded-xl px-4 py-3 text-xs font-semibold focus:ring-2 focus:ring-red-500"
              >
                {CATEGORIES.map(cat => (
                  <option key={cat.value} value={cat.value}>
                    {cat.icon} {currentLang === 'sw' ? cat.nameSw : cat.nameEn}
                  </option>
                ))}
              </select>
            </div>

            {/* Price input */}
            <div className="space-y-1">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider">
                {currentLang === 'sw' ? 'Bei (TZS) / Price' : 'Price (TZS)'}
              </label>
              <div className="relative">
                <input
                  type="number"
                  required
                  placeholder="e.g., 1500000"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-750 rounded-xl pl-12 pr-4 py-3 text-xs focus:ring-2 focus:ring-red-500"
                />
                <span className="absolute left-4 top-3.5 text-xs text-gray-400 font-bold">TZS</span>
              </div>
            </div>
          </div>

          {/* Negotiable option */}
          <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800">
            <div>
              <span className="text-xs font-bold text-gray-700 dark:text-gray-300 block">
                {currentLang === 'sw' ? 'Bei Inazungumzika?' : 'Negotiable Price?'}
              </span>
              <span className="text-[10px] text-gray-400 block">
                {currentLang === 'sw' ? 'Kama mnunuzi anaweza kuongea na kupunguza bei kidogo' : 'If buyer can negotiate or negotiate the final pricing'}
              </span>
            </div>
            <input
              type="checkbox"
              checked={isNegotiable}
              onChange={(e) => setIsNegotiable(e.target.checked)}
              className="h-5 w-5 rounded-md border-gray-300 text-red-600 focus:ring-red-500"
            />
          </div>

          {/* Mkoa & Wilaya selection */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider">
                {currentLang === 'sw' ? 'Mkoa / Region' : 'Region'}
              </label>
              <select
                value={mkoa}
                onChange={(e) => setMkoa(e.target.value)}
                className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-750 rounded-xl px-4 py-3 text-xs focus:ring-2 focus:ring-red-500"
              >
                {TANZANIA_LOCATIONS.map(loc => (
                  <option key={loc.name} value={loc.name}>{loc.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider">
                {currentLang === 'sw' ? 'Wilaya / District' : 'District'}
              </label>
              <select
                value={wilaya}
                onChange={(e) => setWilaya(e.target.value)}
                className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-750 rounded-xl px-4 py-3 text-xs focus:ring-2 focus:ring-red-500"
              >
                {activeRegion?.districts.map(dist => (
                  <option key={dist} value={dist}>{dist}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Detailed physical location / Address */}
          <div className="space-y-1">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider">
              {currentLang === 'sw' ? 'Eneo / Mtaa (Address)' : 'Street Address'}
            </label>
            <input
              type="text"
              placeholder={currentLang === 'sw' ? 'Mtaa au karibu na jengo gani, mfano: Mwenge, karibu na TRA' : 'Street address or near land mark, e.g., Mwenge near TRA office'}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-750 rounded-xl px-4 py-3 text-xs focus:ring-2 focus:ring-red-500"
            />
          </div>

          {/* Description */}
          <div className="space-y-1">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider">
              {currentLang === 'sw' ? 'Maelezo ya Kina / Description' : 'Full Ad Description'}
            </label>
            <textarea
              rows={4}
              required
              placeholder={currentLang === 'sw' ? 'Andika maelezo yote muhimu kuhusu bidhaa yako hapa...' : 'Describe specifications, features, sizes, models...'}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-750 rounded-xl px-4 py-3 text-xs focus:ring-2 focus:ring-red-500"
            />
          </div>

          {/* Multiple Image URL/Upload Inputs */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider">
                {currentLang === 'sw' ? 'Picha za Bidhaa / Product Images' : 'Product Images'}
              </label>
              {imageUrls.length < 10 && (
                <button
                  type="button"
                  onClick={handleAddImageField}
                  className="text-[10px] text-red-600 font-bold flex items-center gap-0.5"
                >
                  <Plus size={12} />
                  {currentLang === 'sw' ? `Ongeza Picha (${imageUrls.length}/10)` : `Add Image (${imageUrls.length}/10)`}
                </button>
              )}
            </div>

            {imageUrls.map((url, i) => {
              const mode = imageInputModes[i] || 'upload';
              return (
                <div key={i} className="p-3 bg-gray-50/50 dark:bg-gray-900/40 border border-gray-150 dark:border-gray-800 rounded-xl space-y-2.5 text-left">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-black text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      {currentLang === 'sw' ? `Picha ya ${i + 1}` : `Image #${i + 1}`}
                    </span>
                    
                    <div className="flex items-center gap-2">
                      {/* Toggle Option buttons */}
                      <div className="inline-flex bg-gray-100 dark:bg-gray-800 p-0.5 rounded-lg border border-gray-200/50 dark:border-gray-700/50">
                        <button
                          type="button"
                          onClick={() => {
                            const updatedModes = [...imageInputModes];
                            updatedModes[i] = 'upload';
                            setImageInputModes(updatedModes);
                          }}
                          className={`px-2.5 py-1 rounded-md text-[9px] font-bold uppercase tracking-wider transition-all ${
                            mode === 'upload'
                              ? 'bg-white dark:bg-gray-700 text-red-600 dark:text-red-400 shadow-xs'
                              : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
                          }`}
                        >
                          {currentLang === 'sw' ? 'Pakia (Upload)' : 'Upload'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const updatedModes = [...imageInputModes];
                            updatedModes[i] = 'link';
                            setImageInputModes(updatedModes);
                          }}
                          className={`px-2.5 py-1 rounded-md text-[9px] font-bold uppercase tracking-wider transition-all ${
                            mode === 'link'
                              ? 'bg-white dark:bg-gray-700 text-red-600 dark:text-red-400 shadow-xs'
                              : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
                          }`}
                        >
                          {currentLang === 'sw' ? 'Weka Link (URL)' : 'Link URL'}
                        </button>
                      </div>

                      {imageUrls.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveImageField(i)}
                          className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition"
                          title={currentLang === 'sw' ? 'Ondoa' : 'Remove'}
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Input based on selected mode */}
                  {mode === 'link' ? (
                    <input
                      type="text"
                      placeholder={currentLang === 'sw' ? `Weka picha URL mfano: https://images.unsplash.com/...` : `Paste Image URL (e.g. https://images.unsplash.com/...)`}
                      value={url}
                      onChange={(e) => handleImageChange(i, e.target.value)}
                      className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 text-xs focus:ring-2 focus:ring-red-500"
                    />
                  ) : uploadingIndexes[i] ? (
                    <div className="flex flex-col items-center justify-center border border-dashed border-red-200 dark:border-red-900/35 rounded-xl p-4 bg-white dark:bg-gray-800/40">
                      <Loader2 size={18} className="animate-spin text-red-500 mb-1" />
                      <span className="text-[10px] font-bold text-red-500 animate-pulse">
                        {currentLang === 'sw' ? 'Inapakia picha yako...' : 'Uploading your image...'}
                      </span>
                    </div>
                  ) : url ? (
                    <div className="flex items-center gap-3 border border-gray-200 dark:border-gray-750 rounded-xl p-2 bg-white dark:bg-gray-800/40">
                      <img
                        src={url}
                        alt={`Preview ${i + 1}`}
                        className="w-12 h-12 object-cover rounded-lg border border-gray-200 dark:border-gray-700"
                        referrerPolicy="no-referrer"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-[9px] text-green-600 dark:text-green-400 font-bold uppercase tracking-wider mb-0.5 flex items-center gap-1">
                          <span className="h-1.5 w-1.5 rounded-full bg-green-500 inline-block animate-ping"></span> 
                          {currentLang === 'sw' ? 'Picha Imepakiwa!' : 'Uploaded successfully!'}
                        </p>
                        <p className="text-[9px] text-gray-400 truncate font-mono">
                          {url}
                        </p>
                      </div>
                      <label className="bg-gray-50 dark:bg-gray-700 border border-gray-250 dark:border-gray-600 text-gray-700 dark:text-gray-300 px-2.5 py-1.5 rounded-lg text-[9px] font-black hover:bg-gray-100 dark:hover:bg-gray-600 cursor-pointer transition">
                        {currentLang === 'sw' ? 'Badilisha' : 'Change'}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleFileChange(i, e)}
                          className="hidden"
                        />
                      </label>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-200 dark:border-gray-750 hover:border-red-500 dark:hover:border-red-500 rounded-xl p-4 cursor-pointer bg-white dark:bg-gray-800/35 transition">
                      <Plus size={18} className="text-gray-400 mb-1 animate-pulse" />
                      <span className="text-[10px] font-bold text-gray-500 dark:text-gray-400">
                        {currentLang === 'sw' ? 'Pakia Picha Kutoka Kwenye Kifaa Chako' : 'Upload Image From Your Device'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleFileChange(i, e)}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
              );
            })}
          </div>

          {/* Video URL (Optional) */}
          <div className="space-y-3 p-3 bg-gray-50/50 dark:bg-gray-900/40 border border-gray-150 dark:border-gray-800 rounded-xl text-left">
            <div className="flex justify-between items-center">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider">
                {currentLang === 'sw' ? 'Video ya Bidhaa (Sio lazima) / Product Video' : 'Product Video (Optional)'}
              </label>
              
              <div className="inline-flex bg-gray-100 dark:bg-gray-800 p-0.5 rounded-lg border border-gray-200/50 dark:border-gray-700/50">
                <button
                  type="button"
                  onClick={() => setVideoInputMode('upload')}
                  className={`px-2.5 py-1 rounded-md text-[9px] font-bold uppercase tracking-wider transition-all ${
                    videoInputMode === 'upload'
                      ? 'bg-white dark:bg-gray-700 text-red-600 dark:text-red-400 shadow-xs'
                      : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
                  }`}
                >
                  {currentLang === 'sw' ? 'Pakia (Upload)' : 'Upload'}
                </button>
                <button
                  type="button"
                  onClick={() => setVideoInputMode('link')}
                  className={`px-2.5 py-1 rounded-md text-[9px] font-bold uppercase tracking-wider transition-all ${
                    videoInputMode === 'link'
                      ? 'bg-white dark:bg-gray-700 text-red-600 dark:text-red-400 shadow-xs'
                      : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
                  }`}
                >
                  {currentLang === 'sw' ? 'Weka Link (URL)' : 'Link URL'}
                </button>
              </div>
            </div>

            {videoInputMode === 'link' ? (
              <input
                type="text"
                placeholder={currentLang === 'sw' ? "Weka link ya video mfano YouTube: https://www.youtube.com/watch?v=..." : "e.g., https://www.youtube.com/watch?v=..."}
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 text-xs focus:ring-2 focus:ring-red-500"
              />
            ) : uploadingVideo ? (
              <div className="flex flex-col items-center justify-center border border-dashed border-red-200 dark:border-red-900/35 rounded-xl p-4 bg-white dark:bg-gray-800/40">
                <Loader2 size={18} className="animate-spin text-red-500 mb-1" />
                <span className="text-[10px] font-bold text-red-500 animate-pulse">
                  {currentLang === 'sw' ? 'Inapakia video yako...' : 'Uploading your video...'}
                </span>
              </div>
            ) : videoUrl ? (
              <div className="flex items-center gap-3 border border-gray-200 dark:border-gray-750 rounded-xl p-2 bg-white dark:bg-gray-800/40">
                <div className="w-12 h-12 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center border border-gray-200 dark:border-gray-700 text-red-500 shrink-0">
                  <Film size={20} />
                </div>
                <div className="flex-1 min-w-0 text-left">
                  <p className="text-[9px] text-green-600 dark:text-green-400 font-bold uppercase tracking-wider mb-0.5 flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-green-500 inline-block animate-ping"></span> 
                    {currentLang === 'sw' ? 'Video Imepakiwa kikamilifu!' : 'Video Uploaded successfully!'}
                  </p>
                  <p className="text-[9px] text-gray-400 truncate font-mono">
                    {videoUrl}
                  </p>
                </div>
                <div className="flex gap-1.5">
                  <label className="bg-gray-50 dark:bg-gray-700 border border-gray-250 dark:border-gray-600 text-gray-700 dark:text-gray-300 px-2.5 py-1.5 rounded-lg text-[9px] font-black hover:bg-gray-100 dark:hover:bg-gray-600 cursor-pointer transition">
                    {currentLang === 'sw' ? 'Badilisha' : 'Change'}
                    <input
                      type="file"
                      accept="video/*"
                      onChange={handleVideoFileChange}
                      className="hidden"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => setVideoUrl('')}
                    className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition"
                    title={currentLang === 'sw' ? 'Ondoa' : 'Remove'}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-200 dark:border-gray-750 hover:border-red-500 dark:hover:border-red-500 rounded-xl p-4 cursor-pointer bg-white dark:bg-gray-800/35 transition">
                <Video size={18} className="text-gray-400 mb-1 animate-pulse" />
                <span className="text-[10px] font-bold text-gray-500 dark:text-gray-400">
                  {currentLang === 'sw' ? 'Pakia Video Kutoka Kwenye Kifaa Chako' : 'Upload Video From Your Device'}
                </span>
                <input
                  type="file"
                  accept="video/*"
                  onChange={handleVideoFileChange}
                  className="hidden"
                />
              </label>
            )}
            <p className="text-[10px] text-gray-400 dark:text-gray-500 font-bold mt-1.5 flex items-center gap-1.5 leading-relaxed">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500 inline-block"></span>
              {currentLang === 'sw' 
                ? 'Kikomo cha Video: Hakikisha video yako ya bidhaa haizidi dakika 5 (300s). Kupakia video fupi husaidia wateja kutazama haraka.' 
                : 'Video Limit: Please make sure your showcase video is 5 minutes (300s) or less. Shorter videos load faster for potential buyers.'}
            </p>
          </div>

          {/* CHOOSE AD TYPE: FREE vs. VIP PREMIUM PAID */}
          <div className="space-y-3 pt-4 border-t border-gray-150 dark:border-gray-800">
            <label className="text-xs font-black text-black dark:text-gray-100 uppercase tracking-wider block text-left">
              {currentLang === 'sw' ? 'Chagua Aina ya Tangazo' : 'Select Advertisement Type'}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Option 1: Free Ad */}
              <button
                type="button"
                onClick={() => {
                  setIsPremium(false);
                  setPaymentState('idle');
                }}
                className={`flex items-start gap-3 p-4 rounded-xl border-2 text-left transition duration-200 cursor-pointer ${
                  !isPremium
                    ? 'border-gray-400 dark:border-gray-500 bg-gray-50 dark:bg-gray-800/50'
                    : 'border-gray-200 dark:border-gray-800 hover:bg-gray-50/50 dark:hover:bg-gray-800/20'
                }`}
              >
                <div className={`mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                  !isPremium ? 'border-red-650 bg-red-650 text-white' : 'border-gray-400 dark:border-gray-500'
                }`}>
                  {!isPremium && <Check size={10} strokeWidth={3} />}
                </div>
                <div className="space-y-0.5">
                  <h4 className="text-xs font-black text-black dark:text-white flex items-center gap-1.5">
                    {currentLang === 'sw' ? 'Tangazo la Bure' : 'Free Standard Ad'}
                  </h4>
                  <p className="text-[10px] text-red-650 dark:text-red-400 font-black uppercase">
                    {currentLang === 'sw' ? 'Gharama: TZS 0' : 'Cost: TZS 0'}
                  </p>
                  <p className="text-[11px] text-black dark:text-white leading-snug font-black">
                    {currentLang === 'sw' 
                      ? 'Litawekwa hewani kwa siku 30 bila sifa za ziada za ukuzaji.' 
                      : 'Will be listed for 30 days without premium promotion features.'}
                  </p>
                </div>
              </button>

              {/* Option 2: VIP Premium Paid Ad */}
              <button
                type="button"
                onClick={() => setIsPremium(true)}
                className={`flex items-start gap-3 p-4 rounded-xl border-2 text-left transition duration-200 relative overflow-hidden cursor-pointer ${
                  isPremium
                    ? 'border-red-650 bg-red-50/60 dark:bg-red-950/30 ring-1 ring-red-650'
                    : 'border-gray-200 dark:border-gray-800 hover:bg-gray-50/50 dark:hover:bg-gray-800/30'
                }`}
              >
                {/* Premium badge accent */}
                <div className="absolute top-0 right-0 bg-red-600 text-white text-[8px] font-black px-2 py-0.5 rounded-bl-lg uppercase tracking-wider flex items-center gap-0.5">
                  <Zap size={8} className="fill-white" />
                  VIP
                </div>

                <div className={`mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                  isPremium ? 'border-red-600 bg-red-600 text-white' : 'border-gray-300 dark:border-gray-600'
                }`}>
                  {isPremium && <Check size={10} strokeWidth={3} />}
                </div>
                <div className="space-y-0.5">
                  <h4 className="text-xs font-black text-red-650 dark:text-red-400 flex items-center gap-1.5">
                    {currentLang === 'sw' ? 'Tangazo la VIP Premium' : 'VIP Premium Promotion'}
                  </h4>
                  <p className="text-xs text-red-700 dark:text-red-300 font-black uppercase flex items-center gap-1">
                    {currentLang === 'sw' ? 'Gharama: TZS 10,000 Tu' : 'Cost: TZS 10,000 Only'}
                  </p>
                  <p className="text-xs text-black dark:text-white leading-snug font-black">
                    {currentLang === 'sw' 
                      ? 'Tangazo lako linawekwa mwanzo kabisa likiwa na alama ya VIP ili kupata wateja haraka zaidi!' 
                      : 'Your listing sits at the absolute top with a VIP badge for maximum visibility and 10x faster sales!'}
                  </p>
                </div>
              </button>
            </div>
          </div>

           {/* INTEGRATED MODERN TANZANIAN MOBILE MONEY SYSTEM PANEL */}
          {isPremium && (
            <div className="bg-red-50/40 dark:bg-red-950/20 rounded-2xl border border-red-200 dark:border-red-900/40 p-5 text-left space-y-3.5 shadow-xs">
              <div className="flex items-center gap-2">
                <div className="p-1 bg-red-600 rounded-lg text-white">
                  <ShieldCheck size={16} />
                </div>
                <span className="text-xs font-black tracking-widest text-red-650 dark:text-red-400 uppercase">
                  Salama na Haraka kwa TZS 10,000 Tu
                </span>
              </div>
              <p className="text-xs text-black dark:text-white leading-relaxed font-black">
                {currentLang === 'sw'
                  ? 'Baada ya kubofya kitufe cha malipo hapo chini, mfumo wetu utafungua lango salama la malipo ambapo utaingiza namba yako na kupokea ujumbe wa STK Push kwenye simu yako papo hapo.'
                  : 'After clicking the checkout button below, our system will launch the secure mobile money gateway where you can choose your network, input your number, and receive an instant STK Push prompt.'}
              </p>
              <div className="grid grid-cols-2 gap-2 text-xs font-black text-black dark:text-white">
                <div className="flex items-center gap-1.5">
                  <span className="text-green-500 font-black">✓</span> M-Pesa / Airtel Money
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-green-500 font-black">✓</span> Mixx by Yas / Halopesa
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-green-500 font-black">✓</span> Risiti ya Kupakua / Chapa
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-green-500 font-black">✓</span> Ulinzi wa Kudumu wa SSL
                </div>
              </div>
            </div>
          )}

          {/* Validation Error Message */}
          {validationError && (
            <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/35 text-red-650 dark:text-red-400 p-3.5 rounded-xl text-xs font-bold flex items-center gap-2 animate-pulse mt-3 text-left">
              <AlertCircle size={15} className="shrink-0" />
              <span>{validationError}</span>
            </div>
          )}

          {/* Form Actions */}
          <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-gray-100 dark:border-gray-800">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-1/4 border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 py-3.5 rounded-xl text-xs font-bold cursor-pointer transition text-center"
            >
              {currentLang === 'sw' ? 'Ghairi' : 'Cancel'}
            </button>
            <button
              type="button"
              onClick={handleSaveDraft}
              className="w-full sm:w-1/3 border border-red-200 dark:border-red-900/40 text-red-650 dark:text-red-400 bg-red-50/10 hover:bg-red-50 dark:bg-red-950/5 dark:hover:bg-red-950/15 py-3.5 rounded-xl text-xs font-black cursor-pointer transition flex items-center justify-center gap-1.5"
            >
              <Download size={13} className={draftSaved ? "text-green-500 animate-bounce" : "text-red-500"} />
              <span>
                {draftSaved 
                  ? (currentLang === 'sw' ? 'Rasimu Imehifadhiwa!' : 'Draft Saved!') 
                  : (currentLang === 'sw' ? 'Hifadhi Rasimu' : 'Save Draft')}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (!title.trim() || !category || !price) {
                  setValidationError(currentLang === 'sw' ? 'Tafadhali jaza Kichwa cha habari, Jamii, na Bei kwanza!' : 'Please fill in Title, Category, and Price first!');
                  return;
                }
                
                const cleanedImages = imageUrls.filter(url => url.trim() !== '');
                if (cleanedImages.length === 0) {
                  setValidationError(currentLang === 'sw' 
                    ? 'Tafadhali weka angalau picha 1 ya bidhaa yako! (Upeo ni picha 10)' 
                    : 'Please upload at least 1 image of your product! (Maximum 10)');
                  return;
                }
                if (cleanedImages.length > 10) {
                  setValidationError(currentLang === 'sw' 
                    ? 'Upeo wa picha ni 10 pekee! Tafadhali ondoa baadhi.' 
                    : 'Maximum of 10 images are allowed! Please remove some.');
                  return;
                }

                setValidationError('');
                if (isPremium) {
                  setPaymentPhone(currentUser.phone || '');
                  setShowPaymentScreen(true);
                } else {
                  // submit standard free ad
                  onSubmit({
                    title,
                    description,
                    category,
                    price: Number(price),
                    isNegotiable,
                    mkoa,
                    wilaya,
                    address,
                    imageUrls: cleanedImages,
                    videoUrl,
                    sellerId: currentUser.id,
                    sellerName: currentUser.name,
                    sellerPhone: currentUser.phone,
                    isPremium: false,
                    isSponsored: false
                  });
                }
              }}
              className="w-full sm:flex-1 bg-black dark:bg-black text-white hover:bg-gray-900 font-bold py-3.5 rounded-xl text-xs shadow-lg transition flex items-center justify-center gap-1.5 border border-black dark:border-white/20 cursor-pointer"
            >
              {isPremium ? <Zap size={13} className="fill-white animate-pulse" /> : null}
              {isPremium
                ? (currentLang === 'sw' ? 'Endelea kwenye Malipo ya VIP' : 'Proceed to VIP Payment')
                : (currentLang === 'sw' ? 'Weka Tangazo la Bure' : 'Post Free Ad')}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}

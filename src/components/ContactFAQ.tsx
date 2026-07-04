import React, { useState } from 'react';
import { HelpCircle, ChevronDown, ChevronUp, Mail, Phone, MapPin, Send, CheckCircle } from 'lucide-react';

interface ContactFAQProps {
  currentLang: 'sw' | 'en';
  websiteSettings?: any;
}

export default function ContactFAQ({ currentLang, websiteSettings }: ContactFAQProps) {
  const phone = websiteSettings?.contactPhone || '+255 712 345 678';
  const supportEmail = websiteSettings?.contactEmail || 'support@matangazopoint.co.tz';
  const location = websiteSettings?.officeLocation || 'Mwenge Coca-Cola Road, Dar es Salaam';

  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  
  // Local simulated map coords marker info
  const [selectedMapPoint, setSelectedMapPoint] = useState('Mwenge Coca-Cola Road HQ');

  const faqs = [
    {
      qSw: 'Je, ni lazima nifungue akaunti ili kununua bidhaa hapa?',
      qEn: 'Do I need an account to buy or contact a seller here?',
      aSw: 'HAPANA, sio lazima kabisa! Wanunuzi wote wanaweza kuvinjari, kutafuta bidhaa, kupiga simu, kutuma ujumbe WhatsApp, au hata kuongea na muuzaji kupitia AI-Chat ya mfumo wetu BURE na papo hapo BILA kujiandikisha wala kuingia kwenye akaunti. Akaunti inahitajika tu kwa Wauzaji wanaotaka kuweka matangazo mapya na kusimamia bidhaa zao au kubadilisha bidhaa zao kuwa zimeuzwa (Mark as Sold).',
      aEn: 'NO, absolutely not! All buyers can browse, search for items, make direct phone calls, send WhatsApp messages, or chat with sellers using our interactive AI-Chat completely for FREE and instantly WITHOUT needing to register or sign in. Accounts are only required for Sellers who wish to publish, manage, update, or mark their listings as sold.'
    },
    {
      qSw: 'Je, kuweka tangazo ni bure?',
      qEn: 'Is posting an ad free?',
      aSw: 'Ndio! Kuweka tangazo la kawaida ni bure kabisa kwenye Matangazo Center. Pia tuna huduma za VIP Premium na Sponsored kwa ajili ya kuongeza mauzo kwa haraka zaidi.',
      aEn: 'Yes! Posting standard ads is completely free on Matangazo Center. We also offer VIP Premium and Sponsored services to increase your sales velocity.'
    },
    {
      qSw: 'Ninawezaje kulipia matangazo ya Premium au Sponsored?',
      qEn: 'How do I pay for Premium or Sponsored ads?',
      aSw: 'Unaweza kulipia kwa urahisi kabisa ukitumia mitandao yote ya simu nchini Tanzania: M-Pesa, Airtel Money, Tigo Pesa na HaloPesa au kupitia kadi za benki za Visa na Mastercard.',
      aEn: 'You can pay easily using all mobile money networks in Tanzania: M-Pesa, Airtel Money, Tigo Pesa, HaloPesa, or via Visa and Mastercard bank cards.'
    },
    {
      qSw: 'Jinsi gani naweza kuepuka matapeli?',
      qEn: 'How can I avoid scammers?',
      aSw: 'Tunashauri kukutana na muuzaji uso kwa uso sehemu ya wazi yenye usalama (mfano vituo vya mafuta au maduka makubwa). Usitume malipo ya awali kabla ya kuona na kuridhika na bidhaa.',
      aEn: 'We highly recommend meeting the seller face-to-face in a secure, public area (e.g., petrol stations or shopping malls). Never send advance payments before inspecting the product.'
    },
    {
      qSw: 'Nifanye nini nikiona tangazo la kitapeli?',
      qEn: 'What should I do if I spot a fraudulent listing?',
      aSw: 'Bofya kitufe cha "Ripoti Tangazo" kilichopo chini ya maelezo ya kila tangazo, jaza maelezo na timu ya msimamizi wa mfumo italikagua na kulifuta mara moja.',
      aEn: 'Click the "Report Ad" button located below the description of any ad, fill in the details, and our administrator team will inspect and delete it immediately.'
    }
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !message) return;
    setSubmitted(true);
    setName('');
    setEmail('');
    setMessage('');
    setTimeout(() => setSubmitted(false), 3000);
  };

  const toggleFaq = (idx: number) => {
    setOpenFaq(openFaq === idx ? null : idx);
  };

  // Tanzanian locations with custom coordinates representation for Map
  const mapPoints = [
    { name: 'HQ Mwenge Coca-Cola, Dar es Salaam', top: '40%', left: '30%' },
    { name: 'Kariakoo Merchant Hub, Dar', top: '55%', left: '45%' },
    { name: 'Soko Kuu Arusha, Suye Town', top: '20%', left: '25%' },
    { name: 'Rock City Mall branch, Mwanza', top: '15%', left: '60%' }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-in fade-in duration-300">
      
      {/* Title Header */}
      <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
        <div className="mx-auto h-12 w-12 bg-red-150 dark:bg-red-950/20 text-red-600 rounded-full flex items-center justify-center mb-1">
          <HelpCircle size={24} />
        </div>
        <h2 className="text-2xl lg:text-3xl font-black text-gray-900 dark:text-white">
          {currentLang === 'sw' ? 'Wasiliana Nasi & Maswali Yanayoulizwa' : 'Contact Us & FAQs'}
        </h2>
        <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
          {currentLang === 'sw' 
            ? 'Tunapatikana saa 24 kukusaidia kufanya biashara salama. Pata majibu ya haraka au wasiliana moja kwa moja na timu yetu.' 
            : 'We are available 24/7 to help you trade safely. Find instant answers or contact our local support team directly.'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
        
        {/* Contact Form */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-150 dark:border-gray-750 text-left space-y-4 shadow-xs">
          <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200 uppercase tracking-wider mb-2">
            {currentLang === 'sw' ? 'Tuma Ujumbe Moja kwa Moja' : 'Send Direct Message'}
          </h3>

          {submitted ? (
            <div className="bg-green-50 dark:bg-green-950/20 text-green-700 dark:text-green-400 p-4 rounded-xl border border-green-150 dark:border-green-900/40 text-center text-xs font-bold space-y-1">
              <CheckCircle size={24} className="mx-auto mb-1" />
              <p>{currentLang === 'sw' ? 'Ujumbe wako umepokelewa!' : 'Message received successfully!'}</p>
              <p className="text-[10px] text-gray-500">{currentLang === 'sw' ? 'Tutakujibu kupitia email yako ndani ya masaa 2.' : 'We will respond via email within 2 hours.'}</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{currentLang === 'sw' ? 'Jina Lako' : 'Full Name'}</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{currentLang === 'sw' ? 'Barua Pepe / Email' : 'Email Address'}</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{currentLang === 'sw' ? 'Ujumbe wako' : 'Your Message'}</label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 text-xs"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3.5 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-md transition"
              >
                <Send size={15} />
                {currentLang === 'sw' ? 'Tuma Sasa' : 'Send Message'}
              </button>
            </form>
          )}
        </div>

        {/* FAQs Accordion */}
        <div className="space-y-4 text-left">
          <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200 uppercase tracking-wider mb-2">
            {currentLang === 'sw' ? 'Maswali ya Kawaida' : 'Frequently Asked Questions'}
          </h3>

          <div className="space-y-2.5">
            {faqs.map((faq, idx) => (
              <div 
                key={idx} 
                className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-150 dark:border-gray-750 overflow-hidden"
              >
                <button
                  onClick={() => toggleFaq(idx)}
                  className="w-full px-5 py-4 flex justify-between items-center text-xs font-black text-gray-800 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-750 transition"
                >
                  <span>{currentLang === 'sw' ? faq.qSw : faq.qEn}</span>
                  {openFaq === idx ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>
                {openFaq === idx && (
                  <div className="px-5 pb-4 pt-1 text-xs text-gray-600 dark:text-gray-400 leading-relaxed font-medium">
                    {currentLang === 'sw' ? faq.aSw : faq.aEn}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="bg-red-50/30 dark:bg-red-950/10 rounded-2xl p-4 border border-gray-150 dark:border-gray-800 space-y-2.5 text-xs">
            <h4 className="font-bold text-red-650 dark:text-red-400 uppercase tracking-wider">{currentLang === 'sw' ? 'Ofisi Zetu Tanzania' : 'HQ Locations'}</h4>
            <div className="space-y-1.5 text-gray-500 dark:text-gray-400 font-semibold">
              <div className="flex items-center gap-2"><MapPin size={13} className="text-red-500" /> {location}</div>
              <div className="flex items-center gap-2"><Phone size={13} className="text-red-500" /> {phone}</div>
              <div className="flex items-center gap-2"><Mail size={13} className="text-red-500" /> {supportEmail}</div>
            </div>
          </div>
        </div>

      </div>

      {/* Google Maps Interactive Simulation Widget */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-150 dark:border-gray-750 text-left space-y-4 shadow-sm mb-8">
        <div>
          <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200 uppercase tracking-wider">
            📍 {currentLang === 'sw' ? 'Tafuta Ofisi Zetu Kupitia Ramani (Google Maps)' : 'Locate Our Hubs via Google Maps'}
          </h3>
          <p className="text-[11px] text-gray-400 font-semibold mt-0.5">
            {currentLang === 'sw' ? 'Bofya vituo vilivyowekwa alama ili kutambua ofisi za Matangazo Center nchini Tanzania.' : 'Click any of our active merchant nodes to pinpoint locations across Tanzania.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Map Simulation Area */}
          <div className="md:col-span-2 aspect-video bg-blue-50 dark:bg-slate-900 border border-gray-100 dark:border-gray-700 rounded-xl relative overflow-hidden shadow-inner flex items-center justify-center">
            {/* Grid Pattern background to look like Map topography */}
            <div className="absolute inset-0 bg-[radial-gradient(#ccc_1px,transparent_1px)] dark:bg-[radial-gradient(#333_1px,transparent_1px)] [background-size:16px_16px] opacity-40" />
            
            {/* Fake Map outlines */}
            <div className="absolute h-40 w-40 rounded-full border border-green-500/20 bg-green-500/5 top-12 left-10" />
            <div className="absolute h-56 w-56 rounded-full border border-blue-500/20 bg-blue-500/5 bottom-4 right-12" />
            
            {/* Map Pins */}
            {mapPoints.map((pt, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setSelectedMapPoint(pt.name)}
                style={{ top: pt.top, left: pt.left }}
                className={`absolute p-2 rounded-full shadow-lg border hover:scale-110 transition z-10 flex items-center justify-center ${
                  selectedMapPoint === pt.name 
                    ? 'bg-red-600 text-white border-white' 
                    : 'bg-white text-red-600 border-red-500 dark:bg-gray-800'
                }`}
                title={pt.name}
              >
                <MapPin size={16} className={selectedMapPoint === pt.name ? 'animate-bounce' : ''} />
              </button>
            ))}

            <div className="absolute bottom-3 left-3 bg-white/95 dark:bg-gray-900/95 px-3 py-1.5 rounded-lg border border-gray-150 dark:border-gray-800 text-[10px] font-bold text-gray-700 dark:text-gray-300 shadow-md">
              Google Maps API v3 Enabled
            </div>
          </div>

          {/* Pin info panel */}
          <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-5 flex flex-col justify-between border border-gray-100 dark:border-gray-800 text-xs">
            <div className="space-y-3">
              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">
                {currentLang === 'sw' ? 'KITUO KILICHOTEULIWA' : 'SELECTED LOCATION NODE'}
              </span>
              <h4 className="text-sm font-black text-red-650 dark:text-red-400 flex items-center gap-1">
                <MapPin size={16} />
                {selectedMapPoint}
              </h4>
              <p className="text-[11px] text-gray-500 dark:text-gray-450 leading-relaxed">
                {currentLang === 'sw' 
                  ? 'Kituo hiki kinatumika kutoa huduma za udhibitishaji wa watumiaji na kusaidia wafanyabiashara wa ndani kuweka matangazo ya bidhaa zao salama kabisa.'
                  : 'This merchant node provides physically verified identity checks and offline support center services for verified listing badges.'}
              </p>
            </div>

            <div className="pt-4 border-t border-gray-200 dark:border-gray-800 text-[10px] text-gray-400 leading-snug font-semibold">
              * Dar es Salaam HQ Mwenge Coca-Cola is open Mon-Sat 8:00 AM - 6:00 PM.
            </div>
          </div>

        </div>
      </div>

    </div>
  );
}

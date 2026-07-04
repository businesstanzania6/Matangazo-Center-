import { Mail, Phone, MapPin, ExternalLink, HelpCircle } from 'lucide-react';

interface FooterProps {
  currentLang: 'sw' | 'en';
  onNavigate: (view: string) => void;
  websiteSettings?: any;
}

export default function Footer({ currentLang, onNavigate, websiteSettings }: FooterProps) {
  const phone = websiteSettings?.contactPhone || '+255 712 345 678';
  const email = websiteSettings?.contactEmail || 'support@matangazopoint.co.tz';
  const location = websiteSettings?.officeLocation || 'Mwenge Coca-Cola Road, Dar es Salaam';

  return (
    <footer className="bg-gray-950 text-gray-300 pt-12 pb-8 border-t border-gray-900 transition-colors duration-200">
      {/* Buyer Guest Guide Banner at the top of Footer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-10">
        <div className="bg-gray-900 border border-amber-500/20 rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="p-2.5 bg-amber-500/10 text-amber-400 rounded-xl shrink-0 mt-0.5">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-shield-check"><path d="M20 13c0 5-3.5 7.5-7.66 9.7a1 1 0 0 1-.68 0C7.5 20.5 4 18 4 13V6a1 1 0 0 1 .76-.97l8-2a1 1 0 0 1 .48 0l8 2A1 1 0 0 1 20 6z"/><path d="m9 12 2 2 4-4"/></svg>
            </div>
            <div className="space-y-1 text-left">
              <h4 className="text-[10px] sm:text-xs font-black text-amber-400 uppercase tracking-widest flex items-center gap-1.5">
                {currentLang === 'sw' ? 'MWONGOZO WA MTEJA (HUNA HAJA YA AKAUNTI)' : 'BUYER GUIDE (NO ACCOUNT REQUIRED)'}
              </h4>
              <p className="text-xs text-gray-300 leading-relaxed font-bold">
                {currentLang === 'sw' ? (
                  <>
                    Je, ni lazima kujiunga ili kununua bidhaa? <span className="text-amber-400 font-extrabold">Hapana kabisa!</span> Wanunuzi wanaweza kuvinjari, kupiga simu, kutuma WhatsApp, au hata kuongea na wauzaji kupitia AI-Chat ya mfumo wetu <span className="underline decoration-wavy decoration-amber-500/50 font-black text-white">papo hapo bure kabisa bila kujiandikisha wala kuingia kwenye akaunti</span>.
                  </>
                ) : (
                  <>
                    Do you need an account to buy items? <span className="text-amber-400 font-extrabold">Absolutely not!</span> All buyers can search, direct call, WhatsApp, or chat with sellers using our interactive AI-Chat <span className="underline decoration-wavy decoration-amber-500/50 font-black text-white">instantly for free without any account</span>.
                  </>
                )}
              </p>
              <p className="text-[10px] text-gray-500 leading-normal font-semibold">
                {currentLang === 'sw' 
                  ? '💡 Akaunti ni kwa Wauzaji (Sellers) pekee wanaotaka kuweka matangazo mapya au kuyaweka kama "Yameuzwa" (Mark as Sold).' 
                  : '💡 Accounts are strictly for Sellers who need to publish listings or mark items as "Sold" (Mark as Sold).'}
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigate('contact')}
            className="px-4 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-black text-[10px] rounded-xl tracking-wider uppercase transition shadow-sm shrink-0 cursor-pointer text-center md:self-center"
          >
            {currentLang === 'sw' ? 'Soma Maswali FAQ' : 'Read FAQs & Support'}
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
        
        {/* Brand Information */}
        <div className="space-y-4">
          <div className="bg-red-600 text-white font-bold text-xl px-3 py-1.5 rounded-lg flex items-center gap-1.5 w-fit shadow">
            <span className="tracking-tight">Matangazo</span>
            <span className="bg-white text-red-600 rounded-md px-1 py-0.5 text-sm font-black">Center</span>
          </div>
          <p className="text-xs text-gray-400 leading-relaxed">
            {currentLang === 'sw'
              ? 'Soko namba moja la matangazo ya biashara nchini Tanzania. Nunua na uuze nyumba, magari, simu, viwanja, ajira na bidhaa mbalimbali kwa haraka na usalama.'
              : 'The leading classifieds marketplace in Tanzania. Buy and sell houses, cars, phones, plots, jobs, and various items quickly and safely.'}
          </p>
          <div className="flex space-x-3 text-xs text-gray-400 pt-2">
            <span>© 2026 Matangazo Center Ltd.</span>
          </div>
        </div>

        {/* Categories Quick Links */}
        <div>
          <h3 className="text-sm font-bold text-white mb-4 tracking-wider uppercase">
            {currentLang === 'sw' ? 'Mikoa Maarufu' : 'Popular Regions'}
          </h3>
          <ul className="space-y-2 text-xs text-gray-400">
            <li><a href="#" className="hover:text-red-500 transition">Dar es Salaam (Kinondoni & Ilala)</a></li>
            <li><a href="#" className="hover:text-red-500 transition">Arusha (Arusha Mjini)</a></li>
            <li><a href="#" className="hover:text-red-500 transition">Mwanza (Nyamagana)</a></li>
            <li><a href="#" className="hover:text-red-500 transition">Dodoma (Capital City)</a></li>
            <li><a href="#" className="hover:text-red-500 transition">Zanzibar & Kilimanjaro</a></li>
          </ul>
        </div>

        {/* Informative Links */}
        <div>
          <h3 className="text-sm font-bold text-white mb-4 tracking-wider uppercase">
            {currentLang === 'sw' ? 'Kuhusu Sisi' : 'Useful Links'}
          </h3>
          <ul className="space-y-2 text-xs text-gray-400">
            <li>
              <button onClick={() => onNavigate('blogs')} className="hover:text-red-500 transition text-left cursor-pointer">
                {currentLang === 'sw' ? 'Blogu na Makala' : 'Articles & Blog'}
              </button>
            </li>
            <li>
              <button onClick={() => onNavigate('contact')} className="hover:text-red-500 transition text-left cursor-pointer">
                {currentLang === 'sw' ? 'Wasiliana Nasi' : 'Contact Us'}
              </button>
            </li>
            <li>
              <button onClick={() => onNavigate('contact')} className="hover:text-red-500 transition text-left cursor-pointer">
                {currentLang === 'sw' ? 'Maswali ya Mara kwa Mara' : 'FAQs'}
              </button>
            </li>
            <li>
              <button onClick={() => onNavigate('privacy')} className="hover:text-red-500 transition text-left cursor-pointer">
                {currentLang === 'sw' ? 'Sera ya Faragha (Privacy Policy)' : 'Privacy Policy'}
              </button>
            </li>
            <li>
              <button onClick={() => onNavigate('terms')} className="hover:text-red-500 transition text-left cursor-pointer">
                {currentLang === 'sw' ? 'Vigezo na Masharti' : 'Terms & Conditions'}
              </button>
            </li>
          </ul>
        </div>

        {/* Tanzanian Contacts */}
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-white mb-4 tracking-wider uppercase">
            {currentLang === 'sw' ? 'Mawasiliano' : 'Contacts'}
          </h3>
          <div className="flex items-start gap-2.5 text-xs text-gray-400">
            <MapPin size={16} className="text-red-500 shrink-0 mt-0.5" />
            <span>{location}</span>
          </div>
          <div className="flex items-center gap-2.5 text-xs text-gray-400">
            <Phone size={16} className="text-red-500 shrink-0" />
            <span>{phone}</span>
          </div>
          <div className="flex items-center gap-2.5 text-xs text-gray-400">
            <Mail size={16} className="text-red-500 shrink-0" />
            <span>{email}</span>
          </div>
          <div className="pt-2">
            <div className="border border-gray-800 bg-gray-900 rounded-lg p-2.5 text-[10px] text-gray-400 leading-snug">
              <span className="font-bold text-red-400 flex items-center gap-1 mb-1">
                <HelpCircle size={12} />
                {currentLang === 'sw' ? 'Malipo Salama ya Simu:' : 'Secure Mobile Pay:'}
              </span>
              Lipa kwa M-Pesa, Airtel Money, Tigo Pesa au Halopesa kwa kuweka tangazo lako kuwa Premium au Sponsored.
            </div>
          </div>
        </div>

      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 pt-6 border-t border-gray-900 flex flex-col sm:flex-row justify-between items-center text-[11px] text-gray-500">
        <p>{currentLang === 'sw' ? 'Mifumo yote ya usalama imelindwa na TLS/SSL.' : 'All systems secured under TLS/SSL.'}</p>
        <p className="mt-2 sm:mt-0">
          Made in Tanzania with ❤️ for local traders.
        </p>
      </div>
    </footer>
  );
}

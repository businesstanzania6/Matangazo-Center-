import React, { useState } from 'react';
import { Shield, FileText, ArrowLeft, CheckCircle2, AlertTriangle, Scale, Lock, RefreshCw } from 'lucide-react';

interface PrivacyTermsProps {
  currentLang: 'sw' | 'en';
  defaultTab?: 'privacy' | 'terms';
  onBackToHome?: () => void;
}

export default function PrivacyTerms({ currentLang, defaultTab = 'privacy', onBackToHome }: PrivacyTermsProps) {
  const [activeTab, setActiveTab] = useState<'privacy' | 'terms'>(defaultTab);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-in fade-in duration-300">
      
      {/* Back to Home Button if provided */}
      {onBackToHome && (
        <button
          onClick={onBackToHome}
          className="flex items-center gap-1.5 text-xs font-black text-gray-500 hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400 transition mb-6 uppercase tracking-wider cursor-pointer"
        >
          <ArrowLeft size={14} />
          {currentLang === 'sw' ? 'Rudi Nyumbani' : 'Back to Home'}
        </button>
      )}

      {/* Header */}
      <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
        <div className="mx-auto h-12 w-12 bg-red-100 dark:bg-red-950/20 text-red-600 rounded-full flex items-center justify-center mb-1">
          {activeTab === 'privacy' ? <Shield size={24} /> : <FileText size={24} />}
        </div>
        <h2 className="text-2xl lg:text-3xl font-black text-gray-900 dark:text-white">
          {currentLang === 'sw' 
            ? 'Vigezo, Masharti & Sera ya Faragha' 
            : 'Terms, Conditions & Privacy Policy'}
        </h2>
        <p className="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wider">
          {currentLang === 'sw' 
            ? 'Miongozo rasmi ya kisheria na usalama ya Matangazo Center' 
            : 'Official Legal and Safety Guidelines of Matangazo Center'}
        </p>
      </div>

      {/* Tab Switcher */}
      <div className="flex p-1 bg-gray-100 dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 mb-8 max-w-md mx-auto">
        <button
          onClick={() => setActiveTab('privacy')}
          className={`flex-1 py-3 text-xs font-black uppercase tracking-wider rounded-xl transition flex items-center justify-center gap-2 cursor-pointer ${
            activeTab === 'privacy'
              ? 'bg-white dark:bg-gray-800 text-red-600 dark:text-red-400 shadow-sm border border-gray-100 dark:border-gray-700'
              : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
          }`}
        >
          <Shield size={14} />
          {currentLang === 'sw' ? 'Sera ya Faragha' : 'Privacy Policy'}
        </button>
        <button
          onClick={() => setActiveTab('terms')}
          className={`flex-1 py-3 text-xs font-black uppercase tracking-wider rounded-xl transition flex items-center justify-center gap-2 cursor-pointer ${
            activeTab === 'terms'
              ? 'bg-white dark:bg-gray-800 text-red-600 dark:text-red-400 shadow-sm border border-gray-100 dark:border-gray-700'
              : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
          }`}
        >
          <FileText size={14} />
          {currentLang === 'sw' ? 'Vigezo na Masharti' : 'Terms & Conditions'}
        </button>
      </div>

      {/* Legal Content */}
      <div className="bg-white dark:bg-gray-800 border border-gray-150 dark:border-gray-750 rounded-2xl p-6 sm:p-8 text-left space-y-6 shadow-sm">
        
        {activeTab === 'privacy' ? (
          /* PRIVACY POLICY CONTENT */
          <div className="space-y-6 animate-in fade-in duration-150">
            <div className="flex items-center gap-2 pb-3 border-b border-gray-100 dark:border-gray-700">
              <Lock className="text-red-500" size={18} />
              <h3 className="font-black text-sm uppercase tracking-wider text-gray-900 dark:text-white">
                {currentLang === 'sw' ? 'Sera ya Faragha ya Matangazo Center' : 'Matangazo Center Privacy Policy'}
              </h3>
            </div>

            <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
              {currentLang === 'sw' ? (
                <>
                  Karibu Matangazo Center. Sera hii ya faragha inaelezea jinsi tunavyokusanya, kutumia, na kulinda taarifa zako binafsi unapotumia huduma zetu. Tunazingatia kikamikifu <strong>Sheria ya Ulinzi wa Taarifa Binafsi ya Tanzania ya Mwaka 2022 (Tanzania Personal Data Protection Act, 2022)</strong> ili kuhakikisha usalama wako mtandaoni.
                </>
              ) : (
                <>
                  Welcome to Matangazo Center. This privacy policy describes how we collect, use, and protect your personal information when using our services. We strictly comply with the <strong>Tanzania Personal Data Protection Act of 2022</strong> to ensure your data security online.
                </>
              )}
            </p>

            {/* Section 1 */}
            <div className="space-y-2">
              <h4 className="text-xs font-black text-gray-950 dark:text-gray-100 uppercase tracking-wider flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-red-500" />
                {currentLang === 'sw' ? '1. Taarifa Tunazokusanya' : '1. Information We Collect'}
              </h4>
              <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed pl-3.5">
                {currentLang === 'sw' ? (
                  <>
                    Ili kuweka tangazo au kuwasiliana na wauzaji, tunakusanya taarifa zifuatazo:
                    <br />
                    • <strong>Taarifa za Usajili:</strong> Jina lako kamili, namba ya simu ya mkononi, na barua pepe (email).
                    <br />
                    • <strong>Taarifa za Mahali:</strong> Mkoa na Wilaya uliyopo kwa ajili ya kuratibu umbali na mnunuzi.
                    <br />
                    • <strong>Taarifa za Malipo ya Simu:</strong> Transaction ID unapolipa kuweka tangazo lako Premium au Sponsored (M-Pesa, Airtel Money, Tigo Pesa, HaloPesa).
                  </>
                ) : (
                  <>
                    To post listings or contact sellers, we collect the following data points:
                    <br />
                    • <strong>Registration Details:</strong> Your full name, active mobile phone number, and email address.
                    <br />
                    • <strong>Location Details:</strong> Region and District (Mkoa and Wilaya) to measure distance and optimize search.
                    <br />
                    • <strong>Mobile Payment Logs:</strong> Simulated or actual transaction details (Transaction IDs) when upgrading to Premium/Sponsored listing badges.
                  </>
                )}
              </p>
            </div>

            {/* Section 2 */}
            <div className="space-y-2">
              <h4 className="text-xs font-black text-gray-950 dark:text-gray-100 uppercase tracking-wider flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-red-500" />
                {currentLang === 'sw' ? '2. Jinsi Tunavyotumia Taarifa Zako' : '2. How We Use Your Data'}
              </h4>
              <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed pl-3.5">
                {currentLang === 'sw' ? (
                  <>
                    Taarifa zako tunazitumia kwa malengo yafuatayo:
                    <br />
                    • Kuonyesha tangazo lako na kuwawezesha wateja kukupigia au kukutumia ujumbe wa WhatsApp.
                    <br />
                    • Kupima umbali (km) kati yako na mteja anayevinjari matangazo kupitia mfumo wa ramani bila kuhifadhi GPS yako halisi kwenye seva zetu.
                    <br />
                    • Kuzuia utapeli, udanganyifu au matumizi mabaya ya soko letu.
                  </>
                ) : (
                  <>
                    We utilize your registered data for the following purposes:
                    <br />
                    • Displaying listings and enabling prospective buyers to contact you via Call or WhatsApp instantly.
                    <br />
                    • Calculating distances (km) between listings and users using local coordinates calculations without storing your continuous real-time GPS coordinates.
                    <br />
                    • Fraud prevention and ensuring the safety of local transactions.
                  </>
                )}
              </p>
            </div>

            {/* Section 3 */}
            <div className="space-y-2">
              <h4 className="text-xs font-black text-gray-950 dark:text-gray-100 uppercase tracking-wider flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-red-500" />
                {currentLang === 'sw' ? '3. Shiriki la Taarifa na Wahusika Wengine' : '3. Third-party Sharing'}
              </h4>
              <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed pl-3.5">
                {currentLang === 'sw' ? (
                  <>
                    Hatuzi au kukodisha taarifa zako binafsi kwa kampuni yoyote ya matangazo. Taarifa zako za mawasiliano (namba ya simu) zinaonyeshwa tu kwa watumiaji wengine unaporuhusu kupitia tangazo uliloweka. Tunaweza kutoa taarifa pale tu inapohitajika kisheria na mamlaka za usalama za Serikali (kama vile Polisi au TCRA) ili kuchunguza utapeli.
                  </>
                ) : (
                  <>
                    We do not sell, rent, or trade your personal information with external advertising networks. Your registered phone numbers are only made public on listings that you explicitly choose to publish. We may release account data when legally requested by law enforcement agencies in Tanzania (such as TCRA or Police Cybercrime Unit) to investigate fraudulent activities.
                  </>
                )}
              </p>
            </div>

            {/* Section 4 */}
            <div className="space-y-2">
              <h4 className="text-xs font-black text-gray-950 dark:text-gray-100 uppercase tracking-wider flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-red-500" />
                {currentLang === 'sw' ? '4. Kulinda Taarifa Binafsi' : '4. Data Protection & Encryption'}
              </h4>
              <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed pl-3.5">
                {currentLang === 'sw' ? (
                  <>
                    Matangazo Center inatumia teknolojia ya SSL/TLS (Secure Sockets Layer) kulinda mawasiliano yote kati ya kivinjari chako na mifumo yetu. Nywila (passwords) zote zimehifadhiwa kwa njia ya usimbaji salama (hashed data).
                  </>
                ) : (
                  <>
                    Matangazo Center employs SSL/TLS encryption for all traffic running between your client browser and our databases. Passwords and credentials are fully cryptographically hashed for advanced security.
                  </>
                )}
              </p>
            </div>

            {/* Advisory Info */}
            <div className="bg-red-500/5 border border-red-500/10 p-4 rounded-xl flex gap-3 text-xs text-red-700 dark:text-red-400">
              <AlertTriangle className="shrink-0 mt-0.5" size={16} />
              <div>
                <span className="font-black uppercase tracking-wider block mb-0.5">
                  {currentLang === 'sw' ? 'Ushauri kwa Mtumiaji' : 'User Advisory'}
                </span>
                <p className="leading-relaxed font-semibold">
                  {currentLang === 'sw' ? (
                    'Usitaje taarifa nyeti za siri kama vile namba ya siri ya M-Pesa (PIN), Airtel Money au Tigo Pesa kwenye maelezo yako ya tangazo. Matangazo Center haitawahi kukuomba PIN yako ya malipo.'
                  ) : (
                    'Never list sensitive private information such as mobile money payment PINs or personal IDs in listing descriptions. Matangazo Center will never ask for your mobile money transaction PIN.'
                  )}
                </p>
              </div>
            </div>

          </div>
        ) : (
          /* TERMS AND CONDITIONS CONTENT */
          <div className="space-y-6 animate-in fade-in duration-150">
            <div className="flex items-center gap-2 pb-3 border-b border-gray-100 dark:border-gray-700">
              <Scale className="text-red-500" size={18} />
              <h3 className="font-black text-sm uppercase tracking-wider text-gray-900 dark:text-white">
                {currentLang === 'sw' ? 'Vigezo na Masharti ya Matumizi' : 'Matangazo Center Terms of Service'}
              </h3>
            </div>

            <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
              {currentLang === 'sw' ? (
                <>
                  Kwa kutumia au kusajili akaunti kwenye tovuti ya Matangazo Center, unakubali kufungwa na Vigezo na Masharti yafuatayo ya kisheria. Tafadhali yasome kwa makini kabla ya kuuza au kununua bidhaa kupitia jukwaa letu.
                </>
              ) : (
                <>
                  By accessing or registering on Matangazo Center, you agree to be bound by the following legal terms of service. Please review these carefully before executing transactions on our marketplace.
                </>
              )}
            </p>

            {/* Section 1 */}
            <div className="space-y-2">
              <h4 className="text-xs font-black text-gray-950 dark:text-gray-100 uppercase tracking-wider flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-red-500" />
                {currentLang === 'sw' ? '1. Sheria Kuu ya Uwekaji Matangazo' : '1. Ad Posting Guidelines'}
              </h4>
              <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed pl-3.5">
                {currentLang === 'sw' ? (
                  <>
                    Watumiaji wanawajibika kikamilifu na maudhui na picha wanazoweka. Ni marufuku kabisa kuweka:
                    <br />
                    • Bidhaa haramu zisizoruhusiwa na sheria za Jamhuri ya Muungano wa Tanzania.
                    <br />
                    • Viwanja au mali zisizo na hati rasmi au haki ya kumiliki bila kutoa taarifa sahihi.
                    <br />
                    • Bidhaa bandia (fake/replicated goods) zilizochapishwa kama bidhaa halisi (original).
                    <br />
                    • Simu za mkononi zilizoibwa (kwa mujibu wa TCRA, kila simu inatakiwa kuwa na usajili sahihi wa IMEI).
                  </>
                ) : (
                  <>
                    Users are solely responsible for the content and photographs uploaded. The following listings are strictly prohibited:
                    <br />
                    • Illegal goods or contraband prohibited by the laws of the United Republic of Tanzania.
                    <br />
                    • Real estate plots without clear certificates of ownership or lawful authority to trade.
                    <br />
                    • Counterfeit or replicated products listed with fraudulent original descriptions.
                    <br />
                    • Stolen mobile handsets (under TCRA guidelines, all active phones must register matching genuine IMEIs).
                  </>
                )}
              </p>
            </div>

            {/* Section 2 */}
            <div className="space-y-2">
              <h4 className="text-xs font-black text-gray-950 dark:text-gray-100 uppercase tracking-wider flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-red-500" />
                {currentLang === 'sw' ? '2. Tahadhari Dhidi ya Utapeli wa Malipo ya Awali' : '2. Prevention of Pre-payment Fraud'}
              </h4>
              <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed pl-3.5">
                {currentLang === 'sw' ? (
                  <>
                    <strong>TAHADHARI KUBWA:</strong> Matangazo Center ni jukwaa linalounganisha wauzaji na wanunuzi wa ndani. Haturatibu wala kuhifadhi bidhaa.
                    <br />
                    • <strong>Kamwe usitume hela ya awali (deposit/pre-payment)</strong> kupitia M-Pesa au Airtel Money kabla ya kuonana na muuzaji, kukagua bidhaa na kujiridhisha.
                    <br />
                    • Matangazo Center haihusiki na upotevu wa fedha unaotokana na watumiaji kukiuka muongozo huu wa usalama.
                  </>
                ) : (
                  <>
                    <strong>CRITICAL WARNING:</strong> Matangazo Center is a listing directory platform. We do not operate warehouses or fulfill transactions directly.
                    <br />
                    • <strong>Never send money beforehand (advance payments)</strong> via mobile wallets before meeting the seller physically and inspecting the listing.
                    <br />
                    • Matangazo Center is not liable for monetary losses resulting from users violating these standard safety procedures.
                  </>
                )}
              </p>
            </div>

            {/* Section 3 */}
            <div className="space-y-2">
              <h4 className="text-xs font-black text-gray-950 dark:text-gray-100 uppercase tracking-wider flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-red-500" />
                {currentLang === 'sw' ? '3. Malipo ya Huduma za Premium (Soko la Ndani)' : '3. Premium & Sponsored Ad Upgrades'}
              </h4>
              <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed pl-3.5">
                {currentLang === 'sw' ? (
                  <>
                    Watumiaji wanaweza kuongeza mwonekano wa matangazo yao kwa kulipia huduma za Premium au Sponsored:
                    <br />
                    • Malipo yote ya Premium hayarudishwi (Non-refundable) mara baada ya tangazo kuidhinishwa na msimamizi.
                    <br />
                    • Matangazo yote ya kulipia lazima yazingatie sheria na yawe ya kweli, yatakaguliwa ndani ya masaa 1-4.
                  </>
                ) : (
                  <>
                    Users can upgrade listing visibility by opting for Premium or Sponsored status upgrades:
                    <br />
                    • Premium upgrades are strictly non-refundable once the ad has been approved and activated by site administrators.
                    <br />
                    • Upgraded ads must strictly abide by general listing guidelines and represent genuine items.
                  </>
                )}
              </p>
            </div>

            {/* Section 4 */}
            <div className="space-y-2">
              <h4 className="text-xs font-black text-gray-950 dark:text-gray-100 uppercase tracking-wider flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-red-500" />
                {currentLang === 'sw' ? '4. Haki ya Kufuta au Kusimamisha Akaunti' : '4. Account Suspension & Termination'}
              </h4>
              <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed pl-3.5">
                {currentLang === 'sw' ? (
                  <>
                    Matangazo Center ina haki ya kufuta au kuzuia akaunti ya mtumiaji yeyote atakayepatikana akijaribu kutapeli, kuweka picha zisizo na maadili, au kutumia lugha mbaya ya matusi.
                  </>
                ) : (
                  <>
                    Matangazo Center reserves the complete right to terminate, block, or freeze accounts of any user engaging in fraud, posting inappropriate imagery, or using abusive language on our systems.
                  </>
                )}
              </p>
            </div>

            {/* Compliance seal */}
            <div className="bg-green-500/5 border border-green-500/10 p-4 rounded-xl flex items-center gap-3 text-xs text-green-700 dark:text-green-400">
              <CheckCircle2 className="shrink-0" size={18} />
              <div className="font-bold">
                {currentLang === 'sw' ? (
                  'Imekaguliwa na inakidhi miongozo yote ya TCRA na Sheria za Biashara Mtandao Tanzania 2026.'
                ) : (
                  'Verified and compliant with TCRA guidelines and Tanzanian E-Commerce standards for 2026.'
                )}
              </div>
            </div>

          </div>
        )}

      </div>

      {/* Self-hosting Tips Box for the Developer */}
      <div className="mt-8 bg-amber-500/5 border border-amber-500/10 p-5 rounded-2xl text-left space-y-3">
        <h4 className="text-xs font-black text-amber-600 dark:text-amber-400 uppercase tracking-widest flex items-center gap-1.5">
          <RefreshCw size={14} className="animate-spin duration-5000" />
          {currentLang === 'sw' ? 'MWONGOZO MAHSUSI WA KUHOST WEBISTE HII' : 'PRO TIPS FOR DEPLOYING & HOSTING'}
        </h4>
        <div className="text-xs text-gray-600 dark:text-gray-400 space-y-2 font-medium leading-relaxed">
          <p>
            {currentLang === 'sw' ? (
              <>
                Tovuti hii imekamilika kwa kutumia <strong>Vite React + TypeScript + Tailwind CSS</strong>. Hapa kuna mambo ya kufanya ili kuifanya iwe hewani rasmi:
                <br />
                1. <strong>Domain Jina (.TZ):</strong> Nunua jina mfano <code>matangazopoint.co.tz</code> au <code>.com</code> kupitia wasajili wa Tanzania kama Extreme Web Technologies au Dudumizi ili kupata uaminifu wa kisheria.
                <br />
                2. <strong>Hosting ya Haraka na Bure:</strong> Unaweza ku-host upande wa mbele (Frontend Static Files) bure kabisa na kwa haraka sana kupitia <strong>Netlify</strong>, <strong>Vercel</strong>, au <strong>GitHub Pages</strong>.
                <br />
                3. <strong>Cheti cha Usalama (SSL):</strong> Hakikisha HTTPS ipo hewani (wasambazaji wote wa bure juu hutoa vyeti vya bure vya SSL kupitia Let's Encrypt).
                <br />
                4. <strong>Analytics ya Watazamaji:</strong> Unganisha na <strong>Google Analytics</strong> au <strong>Google Search Console</strong> ili kufuatilia idadi ya watembeleaji kutoka mikoa mbalimbali nchini Tanzania.
              </>
            ) : (
              <>
                This application is fully responsive and runs on a highly optimized <strong>React + TS + Tailwind CSS</strong> stack. For direct deployment:
                <br />
                1. <strong>Local Domain Registration:</strong> Register a local Tanzanian extension (e.g., <code>.co.tz</code>) via TCRA accredited registrars for legal credibility.
                <br />
                2. <strong>Instant Hosting Solutions:</strong> Deploy the compiled static folder (<code>dist/</code>) to global CDNs like <strong>Vercel</strong>, <strong>Netlify</strong>, or <strong>GitHub Pages</strong> for high speed and 100% free hosting.
                <br />
                3. <strong>SSL Enforcement:</strong> Free SSL encryption is automatically provided on Vercel/Netlify. Keep HTTPS enabled.
              </>
            )}
          </p>
        </div>
      </div>

    </div>
  );
}

import React, { useState } from 'react';
import { UserCheck, Heart, Sparkles, CheckCircle2, ShieldAlert, FileText, Settings, Badge, Trash2, ArrowUpCircle, Check, RefreshCw, Camera, Loader2, BadgeCheck } from 'lucide-react';
import { User, Ad, Payment, Notification } from '../types';

interface UserDashboardProps {
  currentLang: 'sw' | 'en';
  currentUser: User;
  onNavigate: (view: string) => void;
  userAds: Ad[];
  favorites: Ad[];
  payments: Payment[];
  notifications: Notification[];
  onDeleteAd: (adId: string) => void;
  onPromoteAd: (ad: Ad, planType: 'premium' | 'sponsored') => void;
  onRequestVerification: (userId: string) => void;
  onUpdateAd: (adId: string, updatedFields: Partial<Ad>) => void;
  onUpdateAvatar?: (avatarUrl: string) => void;
  onOpenVerification?: () => void;
}

export default function UserDashboard({
  currentLang,
  currentUser,
  onNavigate,
  userAds,
  favorites,
  payments,
  notifications,
  onDeleteAd,
  onPromoteAd,
  onRequestVerification,
  onUpdateAd,
  onUpdateAvatar,
  onOpenVerification
}: UserDashboardProps) {
  const [activeTab, setActiveTab] = useState<'ads' | 'favorites' | 'payments' | 'notifications'>('ads');
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [adToDelete, setAdToDelete] = useState<string | null>(null);

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingAvatar(true);
    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        try {
          const res = await fetch('/api/upload', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ filename: file.name, base64 })
          });
          if (res.ok) {
            const data = await res.json();
            if (onUpdateAvatar) {
              onUpdateAvatar(data.url);
            }
          }
        } catch (err) {
          console.error(err);
          alert(currentLang === 'sw' ? 'Imeshindwa kupakia picha' : 'Failed to upload image');
        } finally {
          setUploadingAvatar(false);
        }
      };
      reader.readAsDataURL(file);
    } catch (err) {
      console.error(err);
      setUploadingAvatar(false);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-TZ', { style: 'decimal' }).format(price);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-in fade-in duration-300">
      
      {currentUser.emailVerified === false && (
        <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/30 rounded-2xl p-4 mb-6 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm animate-in slide-in-from-top duration-350">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-amber-100 dark:bg-amber-900/40 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
              <ShieldAlert size={20} />
            </div>
            <div className="text-left">
              <h4 className="font-bold text-sm text-amber-900 dark:text-amber-300">
                {currentLang === 'sw' ? 'Barua Pepe Haijathibitishwa!' : 'Email Address Not Verified!'}
              </h4>
              <p className="text-xs text-amber-700 dark:text-amber-400 mt-0.5">
                {currentLang === 'sw' 
                  ? 'Tafadhali thibitisha barua pepe yako ili uweze kuweka matangazo na kupata uwezo kamili wa akaunti.' 
                  : 'Please verify your email address to start posting ads and access full privileges.'}
              </p>
            </div>
          </div>
          {onOpenVerification && (
            <button
              onClick={onOpenVerification}
              className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-md transition whitespace-nowrap cursor-pointer w-full sm:w-auto"
            >
              {currentLang === 'sw' ? 'Thibitisha Sasa' : 'Verify Now'}
            </button>
          )}
        </div>
      )}
      
      {/* Profile Overview Banner */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-150 dark:border-gray-750 flex flex-col md:flex-row justify-between items-center gap-6 shadow-xs mb-8">
        <div className="flex flex-col md:flex-row items-center gap-4 text-center md:text-left">
          
          {/* Interactive Avatar Picker */}
          <div className="relative group shrink-0">
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="h-16 w-16 rounded-full border-2 border-red-500 shadow-md object-cover transition duration-200 group-hover:brightness-75"
            />
            {uploadingAvatar ? (
              <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full">
                <Loader2 size={16} className="text-white animate-spin" />
              </div>
            ) : (
              <label className="absolute inset-0 flex items-center justify-center bg-black/45 rounded-full opacity-0 group-hover:opacity-100 transition duration-200 cursor-pointer">
                <Camera size={14} className="text-white" />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="hidden"
                />
              </label>
            )}
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-1.5 justify-center md:justify-start">
              <h2 className="text-xl font-black text-gray-900 dark:text-white">{currentUser.name}</h2>
              {currentUser.isVerified && (
                <span className="bg-blue-50 text-blue-600 dark:bg-blue-950/20 dark:text-blue-400 text-[10px] font-black px-2 py-0.5 rounded-full flex items-center gap-1 shadow-sm border border-blue-100 dark:border-blue-900/30">
                  <BadgeCheck size={13} className="text-white fill-blue-500 dark:fill-blue-600 shrink-0" />
                  {currentLang === 'sw' ? 'Mthibitishwa' : 'Verified'}
                </span>
              )}
            </div>
            <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">
              {currentUser.email} • {currentUser.phone}
            </p>
            <p className="text-[11px] text-gray-400">
              {currentLang === 'sw' ? `Mkoa: ${currentUser.mkoa} (${currentUser.wilaya})` : `Location: ${currentUser.mkoa} (${currentUser.wilaya})`}
            </p>
          </div>
        </div>

        {/* Verification Trigger Button */}
        {!currentUser.isVerified && (
          currentUser.verificationRequested ? (
            <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-250 dark:border-amber-900/30 text-amber-850 dark:text-amber-300 font-bold text-xs px-5 py-3 rounded-xl flex items-center gap-1.5 shadow-sm animate-pulse">
              <span className="h-2 w-2 rounded-full bg-amber-500"></span>
              {currentLang === 'sw' ? 'Ombi la Uthibitisho Linashughulikiwa na Admin' : 'Verification Pending Admin Approval'}
            </div>
          ) : (
            <button
              onClick={() => onRequestVerification(currentUser.id)}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-5 py-3 rounded-xl shadow-lg hover:shadow-blue-200/50 transition flex items-center gap-1.5 cursor-pointer"
            >
              <CheckCircle2 size={15} />
              {currentLang === 'sw' ? 'Thibitisha Akaunti Yangu (Pata Badge)' : 'Verify My Account (Get Badge)'}
            </button>
          )
        )}
      </div>

      {/* Navigation tabs */}
      <div className="flex border-b border-gray-200 dark:border-gray-800 gap-4 mb-6 overflow-x-auto pb-1">
        {[
          { id: 'ads', labelSw: 'Matangazo Yangu', labelEn: 'My Ads', count: userAds.length },
          { id: 'favorites', labelSw: 'Matangazo Yaliyohifadhiwa', labelEn: 'Saved Ads', count: favorites.length },
          { id: 'payments', labelSw: 'Miamala & Malipo', labelEn: 'Payments Logs', count: payments.length },
          { id: 'notifications', labelSw: 'Ujumbe / Taarifa', labelEn: 'Notifications', count: notifications.length }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`text-xs font-bold pb-3 border-b-2 transition shrink-0 uppercase tracking-wider px-1 flex items-center gap-1.5 ${
              activeTab === tab.id 
                ? 'border-red-600 text-red-600 dark:text-red-400 font-black' 
                : 'border-transparent text-gray-500 hover:text-red-600 dark:hover:text-red-400'
            }`}
          >
            <span>{currentLang === 'sw' ? tab.labelSw : tab.labelEn}</span>
            <span className="bg-gray-150 dark:bg-gray-800 text-gray-600 dark:text-gray-300 px-1.5 py-0.5 rounded-full text-[10px] font-black">
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* TAB CONTENT: My Ads */}
      {activeTab === 'ads' && (
        <div className="space-y-4">
          {userAds.length === 0 ? (
            <div className="bg-white dark:bg-gray-850 border border-dashed border-gray-200 dark:border-gray-800 rounded-2xl p-12 text-center text-gray-400">
              <FileText size={48} className="mx-auto mb-3" />
              <p className="text-sm font-semibold">{currentLang === 'sw' ? 'Hujaweka tangazo bado!' : "You haven't posted any ads yet!"}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {userAds.map(ad => (
                <div key={ad.id} className="bg-white dark:bg-gray-800 rounded-2xl p-4 border border-gray-150 dark:border-gray-750 flex gap-4">
                  <img
                    src={ad.imageUrls[0]}
                    alt={ad.title}
                    className="h-20 w-28 rounded-xl object-cover bg-gray-100 shrink-0"
                  />
                  <div className="space-y-1.5 flex-1 text-left min-w-0">
                    <div className="flex gap-1 flex-wrap">
                      {ad.isPremium && (
                        <span className="bg-yellow-500 text-white text-[8px] font-black px-1.5 py-0.5 rounded">VIP</span>
                      )}
                      {ad.isSponsored && (
                        <span className="bg-blue-600 text-white text-[8px] font-black px-1.5 py-0.5 rounded">SPONSOR</span>
                      )}
                      {ad.status === 'sold' && (
                        <span className="bg-emerald-600 text-white text-[8px] font-black px-1.5 py-0.5 rounded">
                          {currentLang === 'sw' ? 'LIMEUZWA' : 'SOLD'}
                        </span>
                      )}
                      <span className="bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-[8px] font-black px-1.5 py-0.5 rounded capitalize">{ad.category}</span>
                    </div>
                    <h4 className="text-xs font-black text-gray-800 dark:text-gray-200 truncate">{ad.title}</h4>
                    <p className="text-xs font-black text-red-600 dark:text-red-400">TZS {formatPrice(ad.price)}</p>
                    <p className="text-[10px] text-gray-400 font-semibold">{currentLang === 'sw' ? `Watazamaji: ${ad.views}` : `Views: ${ad.views}`}</p>
                  </div>
                  
                  <div className="flex flex-col gap-1.5 justify-center shrink-0">
                    <button
                      onClick={() => onUpdateAd(ad.id, { status: ad.status === 'sold' ? 'active' : 'sold' })}
                      className={`text-[10px] font-bold px-2.5 py-1.5 rounded-lg transition-all flex items-center justify-center gap-1 shadow-xs cursor-pointer ${
                        ad.status === 'sold'
                          ? 'bg-emerald-100 hover:bg-emerald-200 text-emerald-800 dark:bg-emerald-950/40 dark:hover:bg-emerald-950/60 dark:text-emerald-400'
                          : 'bg-gray-100 hover:bg-gray-200 text-gray-750 dark:bg-gray-700 dark:hover:bg-gray-650 dark:text-gray-250'
                      }`}
                      title={ad.status === 'sold' ? (currentLang === 'sw' ? 'Weka hai tena' : 'Mark as active') : (currentLang === 'sw' ? 'Weka kuwa limeuzwa' : 'Mark as sold')}
                    >
                      {ad.status === 'sold' ? <RefreshCw size={11} /> : <Check size={11} />}
                      <span>
                        {ad.status === 'sold'
                          ? (currentLang === 'sw' ? 'Inauzwa' : 'Mark Active')
                          : (currentLang === 'sw' ? 'Limeuzwa' : 'Mark Sold')}
                      </span>
                    </button>
                    {!ad.isPremium && !ad.isSponsored && (
                      <button
                        onClick={() => onPromoteAd(ad, 'premium')}
                        className="bg-yellow-500 hover:bg-yellow-600 text-white text-[10px] font-bold px-2.5 py-1.5 rounded-lg transition-all flex items-center gap-1 shadow-xs"
                      >
                        <ArrowUpCircle size={13} />
                        {currentLang === 'sw' ? 'Weka VIP' : 'Go VIP'}
                      </button>
                    )}
                    <button
                      onClick={() => setAdToDelete(ad.id)}
                      className="text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 p-2 rounded-xl transition cursor-pointer"
                      title="Delete Ad"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT: Favorites */}
      {activeTab === 'favorites' && (
        <div className="space-y-4">
          {favorites.length === 0 ? (
            <div className="bg-white dark:bg-gray-850 border border-dashed border-gray-200 dark:border-gray-800 rounded-2xl p-12 text-center text-gray-400">
              <Heart size={48} className="mx-auto mb-3" />
              <p className="text-sm font-semibold">{currentLang === 'sw' ? 'Hujatunza matangazo yoyote ya favorites bado!' : 'No saved ads yet!'}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {favorites.map(ad => (
                <div key={ad.id} className="bg-white dark:bg-gray-800 rounded-2xl p-4 border border-gray-150 dark:border-gray-750 flex gap-4 cursor-pointer hover:border-red-300 transition-all">
                  <img
                    src={ad.imageUrls[0]}
                    alt={ad.title}
                    className="h-20 w-28 rounded-xl object-cover bg-gray-100 shrink-0"
                  />
                  <div className="space-y-1 flex-1 text-left min-w-0">
                    <span className="bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-[8px] font-black px-1.5 py-0.5 rounded capitalize">{ad.category}</span>
                    <h4 className="text-xs font-black text-gray-800 dark:text-gray-200 truncate">{ad.title}</h4>
                    <p className="text-xs font-black text-red-600 dark:text-red-400">TZS {formatPrice(ad.price)}</p>
                    <p className="text-[10px] text-gray-400">{ad.wilaya}, {ad.mkoa}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT: Payments */}
      {activeTab === 'payments' && (
        <div className="space-y-4">
          {payments.length === 0 ? (
            <div className="bg-white dark:bg-gray-855 border border-dashed border-gray-200 dark:border-gray-800 rounded-2xl p-12 text-center text-gray-400">
              <Sparkles size={48} className="mx-auto mb-3" />
              <p className="text-sm font-semibold">{currentLang === 'sw' ? 'Hakuna kumbukumbu za malipo bado!' : 'No payments found!'}</p>
            </div>
          ) : (
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-150 dark:border-gray-750 overflow-hidden shadow-xs">
              <table className="w-full text-xs text-left">
                <thead className="bg-gray-50 dark:bg-gray-900/60 uppercase text-[10px] text-gray-400 font-bold border-b border-gray-100 dark:border-gray-800">
                  <tr>
                    <th className="px-5 py-3">Reference / ID</th>
                    <th className="px-5 py-3">Ad Title / Tangazo</th>
                    <th className="px-5 py-3">Provider / Njia</th>
                    <th className="px-5 py-3">Amount / Kiasi</th>
                    <th className="px-5 py-3">Status / Hali</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-850 font-medium">
                  {payments.map(pay => (
                    <tr key={pay.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/40">
                      <td className="px-5 py-4 font-mono text-gray-500 dark:text-gray-400">{pay.reference}</td>
                      <td className="px-5 py-4 font-bold text-gray-750 dark:text-gray-200 truncate max-w-xs">{pay.adTitle}</td>
                      <td className="px-5 py-4 capitalize text-gray-500 dark:text-gray-400">{pay.provider}</td>
                      <td className="px-5 py-4 text-green-600 font-bold">TZS {pay.amount.toLocaleString()}</td>
                      <td className="px-5 py-4">
                        <span className="bg-green-100 text-green-700 dark:bg-green-950/30 dark:text-green-400 text-[10px] font-black px-2 py-0.5 rounded-md">
                          Success
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT: Notifications */}
      {activeTab === 'notifications' && (
        <div className="space-y-4">
          {notifications.length === 0 ? (
            <div className="bg-white dark:bg-gray-855 border border-dashed border-gray-200 dark:border-gray-800 rounded-2xl p-12 text-center text-gray-400">
              <Settings size={48} className="mx-auto mb-3" />
              <p className="text-sm font-semibold">{currentLang === 'sw' ? 'Huna ujumbe au taarifa yoyote mpya!' : 'No notifications yet!'}</p>
            </div>
          ) : (
            <div className="space-y-3">
              {notifications.map(n => (
                <div key={n.id} className="p-4 bg-white dark:bg-gray-800 rounded-2xl border border-gray-150 dark:border-gray-750 text-left space-y-1">
                  <h4 className="text-xs font-black text-gray-800 dark:text-gray-200">
                    {currentLang === 'sw' ? n.titleSw : n.titleEn}
                  </h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed font-medium">
                    {currentLang === 'sw' ? n.messageSw : n.messageEn}
                  </p>
                  <span className="text-[10px] text-gray-400 block pt-1">
                    {new Date(n.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {adToDelete && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-gray-850 rounded-2xl border border-gray-150 dark:border-gray-750 p-6 max-w-sm w-full shadow-2xl space-y-4 text-center transform scale-100 transition-all duration-200">
            <div className="h-12 w-12 bg-red-100 dark:bg-red-950/40 rounded-full flex items-center justify-center mx-auto text-red-600 dark:text-red-400">
              <Trash2 size={24} />
            </div>
            <div className="space-y-2">
              <h3 className="text-base font-black text-gray-900 dark:text-white">
                {currentLang === 'sw' ? 'Futa Tangazo' : 'Delete Listing'}
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                {currentLang === 'sw' 
                  ? 'Je, una uhakika unataka kufuta kabisa tangazo hili? Kitendo hiki hakiwezi kurudishwa nyuma.' 
                  : 'Are you sure you want to permanently delete this listing? This action cannot be undone.'}
              </p>
            </div>
            <div className="flex gap-3 justify-center pt-2">
              <button
                onClick={() => setAdToDelete(null)}
                className="px-4 py-2 text-xs font-bold text-gray-700 dark:text-gray-300 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-xl transition cursor-pointer"
              >
                {currentLang === 'sw' ? 'Ghairi' : 'Cancel'}
              </button>
              <button
                onClick={() => {
                  onDeleteAd(adToDelete);
                  setAdToDelete(null);
                }}
                className="px-4 py-2 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded-xl transition shadow-md hover:shadow-lg cursor-pointer"
              >
                {currentLang === 'sw' ? 'Futa' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

import React, { useState } from 'react';
import { 
  ShieldCheck, Eye, Trash2, Check, Users, FileText, Landmark, 
  AlertTriangle, Edit3, Plus, Save, Settings, FileEdit, Globe, ArrowRight, UserCheck, X,
  Search, Filter, Download, Printer, TrendingUp, Calendar, Sparkles, HelpCircle, CheckCircle2,
  Camera, Loader2, BadgeCheck
} from 'lucide-react';
import { User, Ad, Report, Payment, BlogPost, WebsiteSettings } from '../types';
import { CATEGORIES, TANZANIA_LOCATIONS } from '../utils/locations';

interface AdminDashboardProps {
  currentLang: 'sw' | 'en';
  allAds: Ad[];
  allUsers: User[];
  allReports: Report[];
  payments: Payment[];
  onDeleteAd: (adId: string) => void;
  onResolveReport: (reportId: string) => void;
  onToggleAdPremium: (adId: string, type: 'premium' | 'sponsored') => void;
  
  // Extended Capabilities
  allBlogs?: BlogPost[];
  websiteSettings?: WebsiteSettings;
  onUpdateAd?: (adId: string, updatedFields: any) => void;
  onUpdateUserRole?: (userId: string, role: 'admin' | 'user') => void;
  onToggleUserVerification?: (userId: string, isVerified: boolean) => void;
  onCreateBlog?: (blogData: any) => void;
  onUpdateBlog?: (blogId: string, blogData: any) => void;
  onDeleteBlog?: (blogId: string) => void;
  onUpdateSettings?: (settingsData: any) => void;
  currentUser?: User;
  onUpdateAvatar?: (avatarUrl: string) => void;
}

export default function AdminDashboard({
  currentLang,
  allAds,
  allUsers,
  allReports,
  payments,
  onDeleteAd,
  onResolveReport,
  onToggleAdPremium,
  allBlogs = [],
  websiteSettings,
  onUpdateAd,
  onUpdateUserRole,
  onToggleUserVerification,
  onCreateBlog,
  onUpdateBlog,
  onDeleteBlog,
  onUpdateSettings,
  currentUser,
  onUpdateAvatar
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<'reports' | 'ads' | 'payments' | 'blogs' | 'users' | 'settings'>('reports');

  // Edit states
  const [editingAd, setEditingAd] = useState<Ad | null>(null);
  const [editingBlog, setEditingBlog] = useState<Partial<BlogPost> | null>(null);
  const [blogFormMode, setBlogFormMode] = useState<'create' | 'edit'>('create');
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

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
  
  // Settings local state
  const [settingsForm, setSettingsForm] = useState<WebsiteSettings>({
    heroTitleSw: websiteSettings?.heroTitleSw || 'Soko Lako la Kisasa la Matangazo Tanzania',
    heroTitleEn: websiteSettings?.heroTitleEn || 'Your Modern Classifieds Marketplace in Tanzania',
    heroSubtitleSw: websiteSettings?.heroSubtitleSw || 'Nunua na uuze viwanja, magari, nyumba, simu, nguo, samani na kupata ajira kwa urahisi na usalama.',
    heroSubtitleEn: websiteSettings?.heroSubtitleEn || 'Buy and sell plots, vehicles, houses, phones, apparel, furniture, and find jobs instantly.',
    contactPhone: websiteSettings?.contactPhone || '+255 712 345 678',
    contactEmail: websiteSettings?.contactEmail || 'support@matangazopoint.co.tz',
    officeLocation: websiteSettings?.officeLocation || 'Mwenge Coca-Cola Road, Dar es Salaam'
  });

  const [saveSuccess, setSaveSuccess] = useState(false);

  // Password change states
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordStatus, setPasswordStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [updatingPassword, setUpdatingPassword] = useState(false);

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    if (newPassword !== confirmPassword) {
      setPasswordStatus({
        type: 'error',
        message: currentLang === 'sw' 
          ? 'Nenosiri jipya na la kurudia hayalingani!' 
          : 'New password and confirmation do not match!'
      });
      return;
    }
    if (newPassword.length < 4) {
      setPasswordStatus({
        type: 'error',
        message: currentLang === 'sw'
          ? 'Nenosiri lazima liwe na angalau herufi 4.'
          : 'Password must be at least 4 characters.'
      });
      return;
    }

    setUpdatingPassword(true);
    setPasswordStatus(null);

    try {
      const res = await fetch(`/api/users/${currentUser.id}/password`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: newPassword })
      });

      if (res.ok) {
        setPasswordStatus({
          type: 'success',
          message: currentLang === 'sw'
            ? 'Nenosiri lako limesasishwa kikamilifu!'
            : 'Your password has been updated successfully!'
        });
        setNewPassword('');
        setConfirmPassword('');
      } else {
        const errData = await res.json();
        setPasswordStatus({
          type: 'error',
          message: errData.error || (currentLang === 'sw' ? 'Kuna hitilafu iliyotokea' : 'An error occurred')
        });
      }
    } catch (err) {
      console.error(err);
      setPasswordStatus({
        type: 'error',
        message: currentLang === 'sw' ? 'Imeshindwa kuunganisha kwenye seva.' : 'Could not connect to the server.'
      });
    } finally {
      setUpdatingPassword(false);
    }
  };

  // Payments Ledger Filtering & Details states
  const [paymentSearchQuery, setPaymentSearchQuery] = useState('');
  const [paymentDateFilter, setPaymentDateFilter] = useState('');
  const [paymentProviderFilter, setPaymentProviderFilter] = useState('');
  const [selectedReceipt, setSelectedReceipt] = useState<Payment | null>(null);

  // User Verification Filtering
  const [userFilterType, setUserFilterType] = useState<'all' | 'requests' | 'eligible'>('all');

  const getUserVerificationCriteria = (user: User) => {
    const hasPhone = !!user.phone && user.phone.trim().length >= 9;
    const hasLocation = !!user.mkoa && !!user.wilaya;
    const userAdsCount = allAds.filter(ad => ad.sellerId === user.id).length;
    const hasAds = userAdsCount > 0;
    const pendingReportsCount = allReports.filter(
      rep => rep.status === 'pending' && allAds.some(ad => ad.id === rep.adId && ad.sellerId === user.id)
    ).length;
    const hasNoReports = pendingReportsCount === 0;

    const meetsAllCriteria = hasPhone && hasLocation && hasAds && hasNoReports;

    return {
      hasPhone,
      hasLocation,
      userAdsCount,
      hasAds,
      pendingReportsCount,
      hasNoReports,
      meetsAllCriteria
    };
  };

  // Helper to resolve payer names
  const getPayerName = (userId: string) => {
    const user = allUsers.find(u => u.id === userId);
    return user ? user.name : (currentLang === 'sw' ? 'Mlipaji wa Simu' : 'Mobile Payer');
  };

  // Dynamic Revenue Stats
  const now = new Date();
  const oneDayMs = 24 * 60 * 60 * 1000;
  
  const dailyRevenue = payments
    .filter(p => {
      const pDate = new Date(p.createdAt);
      return now.getTime() - pDate.getTime() <= oneDayMs;
    })
    .reduce((sum, p) => sum + p.amount, 0);

  const weeklyRevenue = payments
    .filter(p => {
      const pDate = new Date(p.createdAt);
      return now.getTime() - pDate.getTime() <= 7 * oneDayMs;
    })
    .reduce((sum, p) => sum + p.amount, 0);

  const monthlyRevenue = payments
    .filter(p => {
      const pDate = new Date(p.createdAt);
      return now.getFullYear() === pDate.getFullYear() && now.getMonth() === pDate.getMonth();
    })
    .reduce((sum, p) => sum + p.amount, 0);

  const annualRevenue = payments
    .filter(p => {
      const pDate = new Date(p.createdAt);
      return now.getFullYear() === pDate.getFullYear();
    })
    .reduce((sum, p) => sum + p.amount, 0);

  // Filtered Payments list
  const filteredPayments = payments.filter(pay => {
    const payerName = getPayerName(pay.userId).toLowerCase();
    const phone = pay.phone.toLowerCase();
    const ref = pay.reference.toLowerCase();
    const title = pay.adTitle.toLowerCase();
    const query = paymentSearchQuery.toLowerCase();

    const matchesSearch = payerName.includes(query) || 
                          phone.includes(query) || 
                          ref.includes(query) || 
                          title.includes(query);

    const matchesDate = paymentDateFilter 
      ? new Date(pay.createdAt).toDateString() === new Date(paymentDateFilter).toDateString()
      : true;

    const matchesProvider = paymentProviderFilter
      ? pay.provider === paymentProviderFilter
      : true;

    return matchesSearch && matchesDate && matchesProvider;
  });

  // Export to CSV Function
  const exportToCSV = () => {
    const headers = ['Reference ID', 'Date & Time', 'Payer Name', 'Phone Number', 'Operator', 'Product / Ad Title', 'Amount (TZS)', 'Status'];
    const rows = filteredPayments.map(p => [
      p.reference,
      new Date(p.createdAt).toLocaleString(),
      getPayerName(p.userId).replace(/,/g, ' '),
      p.phone,
      p.provider.toUpperCase(),
      p.adTitle.replace(/,/g, ' '),
      p.amount,
      p.status || 'success'
    ]);
    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `MatangazoCenter-Ledger-Export-${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Export to PDF (Printable ledger statement)
  const exportToPDF = () => {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      const rowsHTML = filteredPayments.map(p => `
        <tr style="border-bottom: 1px solid #ddd; font-size: 11px;">
          <td style="padding: 10px; font-family: monospace; font-weight: bold;">${p.reference}</td>
          <td style="padding: 10px;">${new Date(p.createdAt).toLocaleDateString()}</td>
          <td style="padding: 10px;">${getPayerName(p.userId)}</td>
          <td style="padding: 10px; font-family: monospace;">${p.phone}</td>
          <td style="padding: 10px; text-transform: uppercase;">${p.provider}</td>
          <td style="padding: 10px; font-weight: bold;">${p.adTitle}</td>
          <td style="padding: 10px; text-align: right; color: #16a34a; font-weight: bold;">TZS ${p.amount.toLocaleString()}</td>
        </tr>
      `).join('');

      printWindow.document.write(`
        <html>
          <head>
            <title>Financial Statement - Matangazo Center</title>
            <style>
              body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; padding: 40px; color: #1e293b; }
              .header { text-align: center; margin-bottom: 40px; }
              .logo { font-size: 28px; font-weight: 900; color: #dc2626; letter-spacing: -1px; }
              .summary-grid { display: grid; grid-template-cols: 1fr 1fr; gap: 20px; background: #f8fafc; padding: 20px; border-radius: 16px; margin-bottom: 30px; border: 1px solid #f1f5f9; }
              .summary-card { padding: 10px; }
              .summary-title { font-size: 10px; color: #64748b; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; }
              .summary-value { font-size: 24px; font-weight: 900; color: #0f172a; margin-top: 4px; }
              table { width: 100%; border-collapse: collapse; margin-top: 15px; }
              th { background: #0f172a; color: white; padding: 12px 10px; text-align: left; font-size: 10px; text-transform: uppercase; font-weight: 800; }
              td { color: #334155; border-bottom: 1px solid #f1f5f9; }
              .footer { text-align: center; margin-top: 50px; font-size: 11px; color: #94a3b8; font-weight: bold; }
            </style>
          </head>
          <body>
            <div class="header">
              <div class="logo">MATANGAZO POINT</div>
              <p style="margin: 6px 0 0; font-size: 13px; color: #475569; text-transform: uppercase; font-weight: 800; letter-spacing: 1.5px;">Official Financial Ledger & Statement</p>
              <p style="margin: 4px 0 0; font-size: 11px; color: #94a3b8; font-family: monospace;">Timestamp: ${new Date().toLocaleString()}</p>
            </div>
            
            <div class="summary-grid">
              <div class="summary-card">
                <span class="summary-title">Total Records</span>
                <div class="summary-value">${filteredPayments.length} Transactions</div>
              </div>
              <div class="summary-card" style="text-align: right;">
                <span class="summary-title">Total Amount Settled</span>
                <div class="summary-value" style="color: #dc2626;">TZS ${filteredPayments.reduce((s, p) => s + p.amount, 0).toLocaleString()}</div>
              </div>
            </div>

            <table>
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Date</th>
                  <th>Payer</th>
                  <th>Phone</th>
                  <th>Operator</th>
                  <th>Classified Ad</th>
                  <th style="text-align: right;">Amount</th>
                </tr>
              </thead>
              <tbody>
                ${rowsHTML}
              </tbody>
            </table>

            <div class="footer">
              <p>End of Official Financial Report • Powered by Tanzania Mobile Money Integrations</p>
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

  // Stats
  const stats = {
    totalAds: allAds.length,
    totalUsers: allUsers.length,
    totalReports: allReports.filter(r => r.status === 'pending').length,
    revenue: payments.reduce((sum, p) => sum + p.amount, 0),
    blogsCount: allBlogs.length
  };

  const handleSettingsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onUpdateSettings) {
      onUpdateSettings(settingsForm);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    }
  };

  const handleSaveAdEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingAd && onUpdateAd) {
      onUpdateAd(editingAd.id, editingAd);
      setEditingAd(null);
    }
  };

  const handleSaveBlogEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBlog) return;

    if (blogFormMode === 'create') {
      if (onCreateBlog) {
        onCreateBlog(editingBlog);
      }
    } else {
      if (editingBlog.id && onUpdateBlog) {
        onUpdateBlog(editingBlog.id, editingBlog);
      }
    }
    setEditingBlog(null);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-in fade-in duration-300">
      
      {/* Header Admin Banner */}
      <div className="bg-red-600 text-white rounded-2xl p-6 shadow-xl mb-8 flex flex-col md:flex-row justify-between items-center gap-6 text-left">
        <div className="space-y-1">
          <h2 className="text-xl lg:text-2xl font-black flex items-center gap-2">
            <ShieldCheck size={26} />
            {currentLang === 'sw' ? 'Msimamizi wa Mfumo (Admin Control)' : 'Platform Admin Control Center'}
          </h2>
          <p className="text-xs text-red-100 font-semibold uppercase tracking-wider">
            {currentLang === 'sw' ? 'Matangazo Center Moderation and Website Content Editor' : 'Matangazo Center Moderation and Website Content Editor'}
          </p>
          {currentUser && (
            <p className="text-xs text-red-100/80 font-medium">
              {currentLang === 'sw' ? `Msimamizi aliyeingia: ${currentUser.name} (${currentUser.email})` : `Logged Admin: ${currentUser.name} (${currentUser.email})`}
            </p>
          )}
        </div>

        {/* Admin profile picture with update functionality */}
        {currentUser && (
          <div className="relative group shrink-0">
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="h-16 w-16 rounded-full border-2 border-white/40 shadow-md object-cover transition duration-200 group-hover:brightness-75"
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
        )}
      </div>

      {/* Metrics Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        {[
          { label: currentLang === 'sw' ? 'Matangazo Yote' : 'Total Ads', val: stats.totalAds, icon: <FileText size={18} />, color: 'text-red-600 bg-red-50 dark:bg-red-950/20' },
          { label: currentLang === 'sw' ? 'Watumiaji' : 'Registered Users', val: stats.totalUsers, icon: <Users size={18} />, color: 'text-blue-600 bg-blue-50 dark:bg-blue-950/20' },
          { label: currentLang === 'sw' ? 'Mapato' : 'Revenue', val: `TZS ${stats.revenue.toLocaleString()}`, icon: <Landmark size={18} />, color: 'text-green-650 bg-green-50 dark:bg-green-950/20' },
          { label: currentLang === 'sw' ? 'Ripoti' : 'Fraud Reports', val: stats.totalReports, icon: <AlertTriangle size={18} />, color: 'text-yellow-650 bg-yellow-50 dark:bg-yellow-950/20' },
          { label: currentLang === 'sw' ? 'Makala / Blogs' : 'Blog Posts', val: stats.blogsCount, icon: <FileEdit size={18} />, color: 'text-purple-600 bg-purple-50 dark:bg-purple-950/20' }
        ].map((stat, idx) => (
          <div key={idx} className="bg-white dark:bg-gray-800 rounded-2xl p-4 border border-gray-150 dark:border-gray-750 flex items-center gap-3.5 shadow-xs">
            <div className={`p-2.5 rounded-xl shrink-0 ${stat.color}`}>{stat.icon}</div>
            <div className="text-left">
              <span className="text-[10px] text-gray-400 font-bold uppercase block tracking-wider">{stat.label}</span>
              <span className="text-sm lg:text-base font-black text-gray-850 dark:text-white mt-0.5 block">{stat.val}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Navigation Tabs List */}
      <div className="flex flex-wrap border-b border-gray-200 dark:border-gray-850 gap-2 mb-6">
        {[
          { id: 'reports', labelSw: `Ripoti za Udanganyifu (${stats.totalReports})`, labelEn: `Fraud Reports (${stats.totalReports})` },
          { id: 'ads', labelSw: 'Marekebisho ya Matangazo', labelEn: 'Ad Listings' },
          { id: 'blogs', labelSw: 'Habari & Blogu', labelEn: 'Blog Management' },
          { id: 'users', labelSw: 'Watumiaji', labelEn: 'User Roles' },
          { id: 'payments', labelSw: 'Ledger ya Fedha', labelEn: 'Financial Ledger' },
          { id: 'settings', labelSw: 'Mipangilio ya Tovuti', labelEn: 'Website Settings' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`text-xs font-bold pb-3 border-b-2 transition uppercase tracking-wider px-3 whitespace-nowrap ${
              activeTab === tab.id 
                ? 'border-red-600 text-red-600 dark:text-red-400 font-black' 
                : 'border-transparent text-gray-500 hover:text-red-600 dark:hover:text-red-400'
            }`}
          >
            {currentLang === 'sw' ? tab.labelSw : tab.labelEn}
          </button>
        ))}
      </div>

      {/* Reports Tab Content */}
      {activeTab === 'reports' && (
        <div className="space-y-4">
          {allReports.length === 0 ? (
            <div className="bg-white dark:bg-gray-850 border border-dashed border-gray-200 dark:border-gray-800 rounded-2xl p-12 text-center text-gray-400">
              <ShieldCheck size={48} className="mx-auto mb-3 text-green-500" />
              <p className="text-sm font-semibold">{currentLang === 'sw' ? 'Hakuna ripoti mpya za kufanyia kazi!' : 'No pending fraud reports!'}</p>
            </div>
          ) : (
            <div className="space-y-4 text-left">
              {allReports.map(rep => (
                <div 
                  key={rep.id} 
                  className={`p-5 rounded-2xl border bg-white dark:bg-gray-800 space-y-3 shadow-xs ${
                    rep.status === 'pending' ? 'border-red-200 dark:border-red-900/30' : 'border-gray-200 dark:border-gray-850 opacity-65'
                  }`}
                >
                  <div className="flex justify-between items-center flex-wrap gap-2">
                    <span className="bg-red-50 dark:bg-red-950/40 text-red-650 dark:text-red-400 text-[10px] font-black px-2.5 py-1 rounded-md uppercase tracking-wider">
                      Fraud Warning • {rep.adId}
                    </span>
                    <span className="text-[10px] text-gray-400">
                      Report Date: {new Date(rep.createdAt).toLocaleString()}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-sm font-extrabold text-gray-800 dark:text-gray-100">
                      Ad Target: <span className="text-red-600 dark:text-red-400">{rep.adTitle}</span>
                    </h4>
                    <p className="text-xs text-gray-500 dark:text-gray-400 font-mono mt-1 whitespace-pre-line leading-relaxed bg-gray-50 dark:bg-gray-900 p-3 rounded-lg border border-gray-100 dark:border-gray-800">
                      {rep.reason}
                    </p>
                  </div>

                  <div className="flex justify-between items-center text-xs text-gray-400 flex-wrap gap-2 pt-2">
                    <span>Reporter: <b className="text-gray-750 dark:text-gray-300">{rep.reporterName}</b> ({rep.reporterPhone})</span>
                    
                    {rep.status === 'pending' && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => onResolveReport(rep.id)}
                          className="bg-green-600 hover:bg-green-700 text-white font-bold text-[10px] px-3 py-1.5 rounded-lg flex items-center gap-1 shadow-xs transition"
                        >
                          <Check size={12} />
                          {currentLang === 'sw' ? 'Tatua Ripoti' : 'Resolve'}
                        </button>
                        <button
                          onClick={() => onDeleteAd(rep.adId)}
                          className="bg-red-600 hover:bg-red-750 text-white font-bold text-[10px] px-3 py-1.5 rounded-lg flex items-center gap-1 shadow-xs transition"
                        >
                          <Trash2 size={12} />
                          {currentLang === 'sw' ? 'Futa Tangazo' : 'Delete Ad'}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Ads Tab Content (with edit/delete ad features) */}
      {activeTab === 'ads' && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-150 dark:border-gray-750 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left min-w-[700px]">
              <thead className="bg-gray-50 dark:bg-gray-900/60 uppercase text-[10px] text-gray-400 font-bold border-b border-gray-100 dark:border-gray-800">
                <tr>
                  <th className="px-5 py-3">ID</th>
                  <th className="px-5 py-3">Title / Tangazo</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3">Seller / Muuzaji</th>
                  <th className="px-5 py-3">Price / Bei</th>
                  <th className="px-5 py-3">Promotions / VIP</th>
                  <th className="px-5 py-3 text-right">Actions / Mod</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-850 font-medium">
                {allAds.map(ad => (
                  <tr key={ad.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/40">
                    <td className="px-5 py-4 font-mono text-gray-400">{ad.id}</td>
                    <td className="px-5 py-4 font-bold text-gray-850 dark:text-gray-200 max-w-xs truncate">{ad.title}</td>
                    <td className="px-5 py-4 text-gray-500 capitalize">{ad.category}</td>
                    <td className="px-5 py-4 text-gray-400">{ad.sellerName}</td>
                    <td className="px-5 py-4 text-red-600 font-bold">TZS {ad.price.toLocaleString()}</td>
                    <td className="px-5 py-4 space-x-2">
                      <button
                        onClick={() => onToggleAdPremium(ad.id, 'premium')}
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-sm transition cursor-pointer ${
                          ad.isPremium ? 'bg-yellow-500 text-white' : 'bg-gray-150 dark:bg-gray-700 text-gray-500'
                        }`}
                      >
                        VIP
                      </button>
                      <button
                        onClick={() => onToggleAdPremium(ad.id, 'sponsored')}
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-sm transition cursor-pointer ${
                          ad.isSponsored ? 'bg-blue-600 text-white' : 'bg-gray-150 dark:bg-gray-700 text-gray-500'
                        }`}
                      >
                        Sponsor
                      </button>
                    </td>
                    <td className="px-5 py-4 text-right space-x-3 whitespace-nowrap">
                      <button
                        onClick={() => setEditingAd(ad)}
                        className="text-blue-600 hover:text-blue-800 transition inline-block cursor-pointer"
                        title={currentLang === 'sw' ? 'Hariri Tangazo' : 'Edit Ad'}
                      >
                        <Edit3 size={15} />
                      </button>
                      <button
                        onClick={() => onDeleteAd(ad.id)}
                        className="text-red-600 hover:text-red-800 transition inline-block cursor-pointer"
                        title={currentLang === 'sw' ? 'Futa Tangazo' : 'Delete Ad'}
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Blogs Tab Content */}
      {activeTab === 'blogs' && (
        <div className="space-y-4 text-left">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200 uppercase tracking-wider">
              {currentLang === 'sw' ? 'Usimamizi wa Makala & Blogu' : 'Blog Posts Moderation'}
            </h3>
            <button
              onClick={() => {
                setBlogFormMode('create');
                setEditingBlog({
                  titleEn: '', titleSw: '', excerptEn: '', excerptSw: '', contentEn: '', contentSw: '',
                  imageUrl: '', author: 'Admin'
                });
              }}
              className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-3 py-2 rounded-lg flex items-center gap-1 shadow transition cursor-pointer"
            >
              <Plus size={14} />
              {currentLang === 'sw' ? 'Andika Makala Mpya' : 'Add Blog Post'}
            </button>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-150 dark:border-gray-750 overflow-hidden shadow-xs">
            <table className="w-full text-xs text-left">
              <thead className="bg-gray-50 dark:bg-gray-900/60 uppercase text-[10px] text-gray-400 font-bold border-b border-gray-100 dark:border-gray-800">
                <tr>
                  <th className="px-5 py-3">Title (Swahili)</th>
                  <th className="px-5 py-3">Title (English)</th>
                  <th className="px-5 py-3">Author</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3 text-right font-bold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-850 font-medium">
                {allBlogs.map(blog => (
                  <tr key={blog.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/40">
                    <td className="px-5 py-4 font-bold text-gray-800 dark:text-gray-200 max-w-xs truncate">{blog.titleSw}</td>
                    <td className="px-5 py-4 text-gray-700 dark:text-gray-300 max-w-xs truncate">{blog.titleEn}</td>
                    <td className="px-5 py-4 text-gray-500">{blog.author}</td>
                    <td className="px-5 py-4 text-gray-400">{blog.date}</td>
                    <td className="px-5 py-4 text-right space-x-3 whitespace-nowrap">
                      <button
                        onClick={() => {
                          setBlogFormMode('edit');
                          setEditingBlog(blog);
                        }}
                        className="text-blue-600 hover:text-blue-800 transition cursor-pointer"
                        title="Edit Blog"
                      >
                        <Edit3 size={15} />
                      </button>
                      <button
                        onClick={() => onDeleteBlog && onDeleteBlog(blog.id)}
                        className="text-red-600 hover:text-red-800 transition cursor-pointer"
                        title="Delete Blog"
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Users Tab Content */}
      {activeTab === 'users' && (
        <div className="space-y-6 text-left">
          
          {/* Explanation Banner: Verification Criteria */}
          <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-150 dark:border-blue-900/30 rounded-2xl p-5">
            <h4 className="text-sm font-black text-blue-900 dark:text-blue-400 uppercase tracking-wider flex items-center gap-1.5 mb-2">
              <Sparkles size={16} />
              {currentLang === 'sw' ? 'Vigezo Rasmi vya Kuthibitisha Muuzaji' : 'Official Seller Verification Criteria'}
            </h4>
            <p className="text-xs text-blue-800 dark:text-blue-300 mb-4 leading-relaxed">
              {currentLang === 'sw' 
                ? 'Kuthibitisha akaunti ya muuzaji husaidia kujenga uaminifu kwenye jukwaa letu. Ili muuzaji apewe beji ya mthibitishwa, anapaswa kutimiza vigezo vifuatavyo vya usalama:' 
                : 'Verifying a seller account helps build trust on our platform. To qualify for a verified badge, a seller must fulfill the following security and platform requirements:'}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
              {[
                { 
                  titleSw: '1. Namba ya Simu', 
                  titleEn: '1. Phone Number', 
                  descSw: 'Lazima awe na namba sahihi ya simu ya mkononi.', 
                  descEn: 'Must have a valid registered mobile number.' 
                },
                { 
                  titleSw: '2. Eneo la Biashara', 
                  titleEn: '2. Location Profile', 
                  descSw: 'Mkoa na wilaya lazima ijazwe kikamilifu.', 
                  descEn: 'Mkoa and Wilaya locations must be fully configured.' 
                },
                { 
                  titleSw: '3. Tangazo Hai', 
                  titleEn: '3. Active Classified Ad', 
                  descSw: 'Awe ameweka angalau tangazo moja hai sokoni.', 
                  descEn: 'Must have posted at least one active listing.' 
                },
                { 
                  titleSw: '4. Usalama Kamili', 
                  titleEn: '4. Flawless Record', 
                  descSw: 'Asiwe na ripoti yoyote hai ya udanganyifu au ukiukaji.', 
                  descEn: 'Must have zero active fraud reports or violations.' 
                }
              ].map((crit, idx) => (
                <div key={idx} className="bg-white/60 dark:bg-gray-900/40 p-3 rounded-xl border border-blue-100 dark:border-blue-950/60 shadow-2xs">
                  <span className="font-extrabold text-blue-950 dark:text-blue-200 block mb-1">
                    {currentLang === 'sw' ? crit.titleSw : crit.titleEn}
                  </span>
                  <span className="text-gray-500 dark:text-gray-400 text-[11px] block leading-relaxed">
                    {currentLang === 'sw' ? crit.descSw : crit.descEn}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* User Filtering Tab Group */}
          <div className="flex flex-wrap gap-2 border-b border-gray-150 dark:border-gray-800 pb-3">
            {[
              { id: 'all', labelSw: 'Watumiaji Wote', labelEn: 'All Users', count: allUsers.length },
              { id: 'requests', labelSw: 'Walioomba Uthibitisho 🔔', labelEn: 'Verification Requests 🔔', count: allUsers.filter(u => !u.isVerified && !!u.verificationRequested).length },
              { id: 'eligible', labelSw: 'Wenye Vigezo Vyote (Wastahiki) 🏆', labelEn: 'Qualified / Eligible Sellers 🏆', count: allUsers.filter(u => !u.isVerified && getUserVerificationCriteria(u).meetsAllCriteria).length }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setUserFilterType(tab.id as any)}
                className={`text-[11px] font-black uppercase tracking-wider px-4 py-2 rounded-xl border transition-all cursor-pointer ${
                  userFilterType === tab.id
                    ? 'bg-red-600 text-white border-red-600 shadow-md shadow-red-200/20'
                    : 'bg-white dark:bg-gray-800 text-gray-500 hover:text-red-650 dark:hover:text-red-400 border-gray-200 dark:border-gray-750'
                }`}
              >
                <span>{currentLang === 'sw' ? tab.labelSw : tab.labelEn}</span>
                <span className={`ml-1.5 px-2 py-0.5 rounded-full text-[9px] font-extrabold ${
                  userFilterType === tab.id ? 'bg-red-700 text-red-100' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
                }`}>
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          {/* Main Users Table Card */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-150 dark:border-gray-750 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left min-w-[850px]">
                <thead className="bg-gray-50 dark:bg-gray-900/60 uppercase text-[10px] text-gray-400 font-bold border-b border-gray-100 dark:border-gray-800">
                  <tr>
                    <th className="px-5 py-3">User / Mtumiaji</th>
                    <th className="px-5 py-3">Contact</th>
                    <th className="px-5 py-3">Region / Mkoa</th>
                    <th className="px-5 py-3 text-center">Vigezo Checklist</th>
                    <th className="px-5 py-3">Verification / Uthibitisho</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-850 font-medium">
                  {allUsers.filter(user => {
                    const criteria = getUserVerificationCriteria(user);
                    if (userFilterType === 'requests') {
                      return !user.isVerified && !!user.verificationRequested;
                    }
                    if (userFilterType === 'eligible') {
                      return !user.isVerified && criteria.meetsAllCriteria;
                    }
                    return true;
                  }).length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-5 py-12 text-center text-gray-400 font-bold">
                        {currentLang === 'sw' ? 'Hakuna watumiaji wanaolingana na kichujio hiki.' : 'No users match this filter.'}
                      </td>
                    </tr>
                  ) : (
                    allUsers.filter(user => {
                      const criteria = getUserVerificationCriteria(user);
                      if (userFilterType === 'requests') {
                        return !user.isVerified && !!user.verificationRequested;
                      }
                      if (userFilterType === 'eligible') {
                        return !user.isVerified && criteria.meetsAllCriteria;
                      }
                      return true;
                    }).map(user => {
                      const criteria = getUserVerificationCriteria(user);
                      return (
                        <tr key={user.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/40">
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-2.5">
                              <img src={user.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user.name)}`} className="h-8 w-8 rounded-full object-cover bg-gray-100 border border-gray-150 dark:border-gray-700" alt="" />
                              <div className="text-left">
                                <span className="font-extrabold text-gray-850 dark:text-gray-150 block">{user.name}</span>
                                <span className="text-[10px] text-gray-400 block mt-0.5">Role: {user.role.toUpperCase()}</span>
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-4">
                            <div className="text-left font-mono text-[11px]">
                              <div className="text-gray-750 dark:text-gray-200">{user.email}</div>
                              <div className="text-gray-400 mt-0.5">{user.phone || 'N/A'}</div>
                            </div>
                          </td>
                          <td className="px-5 py-4">
                            <div className="text-left">
                              <span className="text-gray-800 dark:text-gray-200 font-bold block">{user.mkoa || 'N/A'}</span>
                              <span className="text-[10px] text-gray-400 block mt-0.5">{user.wilaya || 'N/A'}</span>
                            </div>
                          </td>
                          <td className="px-5 py-4">
                            <div className="flex items-center justify-center gap-3">
                              
                              {/* Criterion 1: Phone */}
                              <div 
                                className={`flex items-center justify-center h-6 px-2 rounded-md border text-[10px] font-bold ${
                                  criteria.hasPhone 
                                    ? 'bg-green-50 dark:bg-green-950/20 text-green-700 dark:text-green-400 border-green-200 dark:border-green-900/40' 
                                    : 'bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-400 border-red-200 dark:border-red-900/40'
                                }`}
                                title={currentLang === 'sw' ? (criteria.hasPhone ? 'Namba ya simu ipo' : 'Hana namba ya simu') : (criteria.hasPhone ? 'Phone present' : 'Missing phone')}
                              >
                                {criteria.hasPhone ? '✓ Phone' : '✗ Phone'}
                              </div>

                              {/* Criterion 2: Location */}
                              <div 
                                className={`flex items-center justify-center h-6 px-2 rounded-md border text-[10px] font-bold ${
                                  criteria.hasLocation 
                                    ? 'bg-green-50 dark:bg-green-950/20 text-green-700 dark:text-green-400 border-green-200 dark:border-green-900/40' 
                                    : 'bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-400 border-red-200 dark:border-red-900/40'
                                }`}
                                title={currentLang === 'sw' ? (criteria.hasLocation ? 'Maelezo ya mkoa yapo' : 'Hajajaza mkoa') : (criteria.hasLocation ? 'Location set' : 'Missing location')}
                              >
                                {criteria.hasLocation ? '✓ Map' : '✗ Map'}
                              </div>

                              {/* Criterion 3: Active Ads */}
                              <div 
                                className={`flex items-center justify-center h-6 px-2 rounded-md border text-[10px] font-bold ${
                                  criteria.hasAds 
                                    ? 'bg-green-50 dark:bg-green-950/20 text-green-700 dark:text-green-400 border-green-200 dark:border-green-900/40' 
                                    : 'bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-400 border-red-200 dark:border-red-900/40'
                                }`}
                                title={currentLang === 'sw' ? `${criteria.userAdsCount} matangazo` : `${criteria.userAdsCount} listings`}
                              >
                                {criteria.hasAds ? `✓ Ads (${criteria.userAdsCount})` : '✗ No Ads'}
                              </div>

                              {/* Criterion 4: Safe record */}
                              <div 
                                className={`flex items-center justify-center h-6 px-2 rounded-md border text-[10px] font-bold ${
                                  criteria.hasNoReports 
                                    ? 'bg-green-50 dark:bg-green-950/20 text-green-700 dark:text-green-400 border-green-200 dark:border-green-900/40' 
                                    : 'bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-400 border-red-200 dark:border-red-900/40 animate-pulse'
                                }`}
                                title={currentLang === 'sw' ? (criteria.hasNoReports ? 'Hakuna ripoti za udanganyifu' : `${criteria.pendingReportsCount} ripoti za udanganyifu!`) : (criteria.hasNoReports ? 'Zero fraud reports' : `${criteria.pendingReportsCount} fraud reports!`)}
                              >
                                {criteria.hasNoReports ? '✓ Secure' : `✗ Reported (${criteria.pendingReportsCount})`}
                              </div>

                            </div>
                          </td>
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-2">
                              {user.isVerified ? (
                                <span className="flex items-center gap-1 bg-blue-50 text-blue-600 dark:bg-blue-950/20 dark:text-blue-400 px-2 py-0.5 rounded-sm font-bold text-[10px] uppercase border border-blue-100 dark:border-blue-900/30">
                                  <BadgeCheck size={11} className="text-white fill-blue-500 dark:fill-blue-600 shrink-0" />
                                  {currentLang === 'sw' ? 'Mthibitishwa' : 'Verified'}
                                </span>
                              ) : (
                                <div className="space-y-1">
                                  <span className="bg-amber-150 text-amber-800 dark:bg-amber-950/40 dark:text-amber-400 px-2 py-0.5 rounded-sm font-bold text-[10px] uppercase block text-center">
                                    {currentLang === 'sw' ? 'Hajathibitishwa' : 'Unverified'}
                                  </span>
                                  {user.verificationRequested && (
                                    <span className="bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-400 px-1.5 py-0.5 rounded-sm font-black text-[8px] uppercase block text-center animate-pulse">
                                      {currentLang === 'sw' ? 'OMBI JIPYA' : 'PENDING REQ'}
                                    </span>
                                  )}
                                </div>
                              )}
                              
                              {onToggleUserVerification && (
                                <button
                                  onClick={() => onToggleUserVerification(user.id, !user.isVerified)}
                                  className={`px-3 py-1.5 rounded-md text-[10px] font-black uppercase tracking-wider border cursor-pointer transition-all duration-150 ${
                                    user.isVerified
                                      ? 'bg-amber-50 hover:bg-amber-100 text-amber-600 dark:bg-amber-950/20 dark:hover:bg-amber-950/40 dark:text-amber-400 border-amber-200 dark:border-amber-900/40'
                                      : criteria.meetsAllCriteria
                                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-600 shadow-sm'
                                        : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 dark:bg-emerald-950/20 dark:hover:bg-emerald-950/40 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900/40'
                                  }`}
                                  title={!user.isVerified && !criteria.meetsAllCriteria ? (currentLang === 'sw' ? 'Thibitisha mtumiaji huyu moja kwa moja' : 'Verify this user directly (Manual Override)') : ''}
                                >
                                  {user.isVerified 
                                    ? (currentLang === 'sw' ? 'Batilisha' : 'Revoke') 
                                    : criteria.meetsAllCriteria
                                      ? (currentLang === 'sw' ? 'Thibitisha' : 'Verify')
                                      : (currentLang === 'sw' ? 'Thibitisha (Manual)' : 'Verify (Manual)')}
                                </button>
                              )}
                            </div>
                          </td>
                          <td className="px-5 py-4 text-right">
                            {onUpdateUserRole && (
                              user.email.toLowerCase() === 'matangazocenter@gmail.com' ? (
                                <select
                                  value={user.role}
                                  onChange={(e) => onUpdateUserRole(user.id, e.target.value as 'admin' | 'user')}
                                  className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-750 rounded-lg px-2.5 py-1.5 text-[11px] font-bold text-gray-750 dark:text-gray-200"
                                >
                                  <option value="admin">Msimamizi (Admin)</option>
                                </select>
                              ) : (
                                <select
                                  value="user"
                                  disabled
                                  className="bg-gray-100 dark:bg-gray-800 border border-gray-150 dark:border-gray-750 rounded-lg px-2.5 py-1.5 text-[11px] font-bold text-gray-450 dark:text-gray-500 cursor-not-allowed"
                                  title={currentLang === 'sw' ? 'MatangazoCenter@Gmail.Com pekee ndiye anayeruhusiwa kuwa Admin' : 'Only matangazocenter@gmail.com is allowed to be Admin'}
                                >
                                  <option value="user">Mtumiaji (User) 🔒</option>
                                </select>
                              )
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Payments Logs Tab Content */}
      {activeTab === 'payments' && (
        <div className="space-y-6 text-left">
          
          {/* Revenue Statistics Widgets */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: currentLang === 'sw' ? 'Mapato ya Siku' : 'Daily Revenue', val: dailyRevenue, desc: currentLang === 'sw' ? 'Masaa 24 yaliyopita' : 'Past 24 hours' },
              { label: currentLang === 'sw' ? 'Mapato ya Wiki' : 'Weekly Revenue', val: weeklyRevenue, desc: currentLang === 'sw' ? 'Siku 7 zilizopita' : 'Past 7 days' },
              { label: currentLang === 'sw' ? 'Mapato ya Mwezi' : 'Monthly Revenue', val: monthlyRevenue, desc: currentLang === 'sw' ? 'Mwezi huu wa sasa' : 'Current calendar month' },
              { label: currentLang === 'sw' ? 'Mapato ya Mwaka' : 'Annual Revenue', val: annualRevenue, desc: currentLang === 'sw' ? 'Mwaka huu wa sasa' : 'Current calendar year' }
            ].map((card, idx) => (
              <div key={idx} className="bg-white dark:bg-gray-800 rounded-2xl p-4 border border-gray-150 dark:border-gray-750 shadow-xs relative overflow-hidden">
                <div className="absolute top-2 right-2 text-green-500 opacity-20">
                  <TrendingUp size={24} />
                </div>
                <span className="text-[10px] text-gray-400 font-extrabold uppercase tracking-widest block">{card.label}</span>
                <span className="text-sm lg:text-lg font-black text-red-650 dark:text-red-400 mt-1 block font-mono">
                  TZS {card.val.toLocaleString()}
                </span>
                <span className="text-[9px] text-gray-400 block mt-1 font-semibold">{card.desc}</span>
              </div>
            ))}
          </div>

          {/* Action Search and Filters Bar */}
          <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl border border-gray-150 dark:border-gray-750 flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center shadow-xs">
            
            {/* Input Search controls */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1">
              
              {/* Search text query */}
              <div className="relative">
                <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder={currentLang === 'sw' ? 'Tafuta Jina, Namba au ID...' : 'Search Name, Phone, ID...'}
                  value={paymentSearchQuery}
                  onChange={(e) => setPaymentSearchQuery(e.target.value)}
                  className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl pl-9 pr-4 py-2 text-xs focus:ring-1 focus:ring-red-500 text-gray-900 dark:text-white"
                />
              </div>

              {/* Date Filter Input */}
              <div className="relative">
                <Calendar size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="date"
                  value={paymentDateFilter}
                  onChange={(e) => setPaymentDateFilter(e.target.value)}
                  className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl pl-9 pr-4 py-2 text-xs focus:ring-1 focus:ring-red-500 text-gray-900 dark:text-white"
                />
              </div>

              {/* Provider Filter Dropdown */}
              <div className="relative">
                <Filter size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <select
                  value={paymentProviderFilter}
                  onChange={(e) => setPaymentProviderFilter(e.target.value)}
                  className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl pl-9 pr-4 py-2 text-xs focus:ring-1 focus:ring-red-500 text-gray-900 dark:text-white"
                >
                  <option value="">{currentLang === 'sw' ? 'Mitandao Yote' : 'All Operators'}</option>
                  <option value="mpesa">M-Pesa</option>
                  <option value="airtel">Airtel Money</option>
                  <option value="tigopesa">Mixx / Tigo Pesa</option>
                  <option value="halopesa">HaloPesa</option>
                </select>
              </div>

            </div>

            {/* Export and Reporting Actions */}
            <div className="flex gap-2 shrink-0">
              <button
                onClick={exportToCSV}
                className="bg-gray-900 hover:bg-gray-850 dark:bg-gray-750 dark:hover:bg-gray-700 text-white font-black text-xs px-4 py-2.5 rounded-xl flex items-center gap-1.5 transition shadow-xs cursor-pointer"
                title="Export report to CSV/Excel format"
              >
                <Download size={14} />
                <span>EXCEL</span>
              </button>
              <button
                onClick={exportToPDF}
                className="bg-red-650 hover:bg-red-700 text-white font-black text-xs px-4 py-2.5 rounded-xl flex items-center gap-1.5 transition shadow-xs cursor-pointer"
                title="Export ledger statement to printable PDF format"
              >
                <Printer size={14} />
                <span>PDF REPORT</span>
              </button>
            </div>

          </div>

          {/* Ledger Datatable */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-150 dark:border-gray-750 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left min-w-[750px]">
                <thead className="bg-gray-50 dark:bg-gray-900/60 uppercase text-[10px] text-gray-400 font-bold border-b border-gray-100 dark:border-gray-800">
                  <tr>
                    <th className="px-5 py-3">Reference ID</th>
                    <th className="px-5 py-3">Settlement Date</th>
                    <th className="px-5 py-3">Payer Account</th>
                    <th className="px-5 py-3">Operator</th>
                    <th className="px-5 py-3">Classified Target</th>
                    <th className="px-5 py-3">Amount Paid</th>
                    <th className="px-5 py-3 text-right">Receipt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-850 font-medium">
                  {filteredPayments.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-5 py-12 text-center text-gray-400 font-bold">
                        {currentLang === 'sw' ? 'Hakuna malipo yanayolingana na utafutaji wako.' : 'No transactions match your filter criteria.'}
                      </td>
                    </tr>
                  ) : (
                    filteredPayments.map(pay => (
                      <tr key={pay.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/30">
                        <td className="px-5 py-4 font-mono font-bold text-gray-800 dark:text-gray-150">{pay.reference}</td>
                        <td className="px-5 py-4 text-gray-400">{new Date(pay.createdAt).toLocaleDateString()}</td>
                        <td className="px-5 py-4">
                          <div className="font-bold text-gray-850 dark:text-gray-200">{getPayerName(pay.userId)}</div>
                          <div className="text-[10px] text-gray-400 font-mono mt-0.5">{pay.phone}</div>
                        </td>
                        <td className="px-5 py-4">
                          <span className={`px-2 py-0.5 rounded-sm font-black text-[9px] uppercase text-white ${
                            pay.provider === 'mpesa' ? 'bg-red-600' :
                            pay.provider === 'airtel' ? 'bg-red-500' :
                            pay.provider === 'tigopesa' ? 'bg-blue-600' :
                            'bg-orange-500'
                          }`}>
                            {pay.provider === 'tigopesa' ? 'Tigo Pesa' : pay.provider}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-gray-750 dark:text-gray-250 truncate max-w-xs font-semibold">{pay.adTitle}</td>
                        <td className="px-5 py-4 text-green-600 dark:text-green-400 font-black font-mono">
                          TZS {pay.amount.toLocaleString()}
                        </td>
                        <td className="px-5 py-4 text-right">
                          <button
                            onClick={() => setSelectedReceipt(pay)}
                            className="bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-850 dark:text-white font-extrabold text-[10px] px-2.5 py-1.5 rounded-lg transition cursor-pointer"
                          >
                            {currentLang === 'sw' ? 'Risiti' : 'Receipt'}
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Dialog: Admin Receipt Details Popup */}
          {selectedReceipt && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
              <div className="w-full max-w-md bg-gray-950 text-white rounded-2xl p-6 border border-gray-850 shadow-2xl relative animate-in fade-in zoom-in-95 duration-150">
                <button
                  onClick={() => setSelectedReceipt(null)}
                  className="absolute top-4 right-4 p-1.5 text-gray-400 hover:text-white rounded-full bg-gray-900 transition border border-gray-800"
                  title="Close dialog"
                >
                  <X size={15} />
                </button>

                <div className="text-center pb-4 border-b border-gray-850">
                  <div className="h-10 w-10 bg-green-500/10 text-green-400 rounded-full flex items-center justify-center mx-auto mb-2.5">
                    <CheckCircle2 size={20} />
                  </div>
                  <h3 className="font-black text-xs tracking-widest text-gray-400 uppercase">
                    {currentLang === 'sw' ? 'MAELEZO YA RISITI YA MALIPO' : 'PAYMENT LEDGER RECEIPT'}
                  </h3>
                  <p className="text-[10px] text-green-500 mt-1 uppercase font-black">
                    {currentLang === 'sw' ? '✓ Muamala Umekamilika kikamilifu' : '✓ Settled and fully posted'}
                  </p>
                </div>

                {/* Digital receipt details */}
                <div className="my-5 font-mono text-[11px] text-gray-300 space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Transaction ID:</span>
                    <span className="font-extrabold text-white uppercase">{selectedReceipt.reference}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Date & Time:</span>
                    <span className="font-bold text-white">{new Date(selectedReceipt.createdAt).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Payer Name:</span>
                    <span className="font-bold text-white">{getPayerName(selectedReceipt.userId)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Phone Connected:</span>
                    <span className="font-bold text-white">{selectedReceipt.phone}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Operator:</span>
                    <span className="font-bold text-white uppercase">{selectedReceipt.provider}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Classified Item:</span>
                    <span className="font-bold text-white truncate max-w-[180px]">{selectedReceipt.adTitle}</span>
                  </div>
                  <div className="flex justify-between pt-3 border-t border-gray-850 text-xs font-black">
                    <span className="text-gray-400">Ledger Amount:</span>
                    <span className="text-green-400">TZS {selectedReceipt.amount.toLocaleString()}</span>
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    onClick={() => {
                      const receiptContent = `
=========================================
      MATANGAZO POINT TANZANIA
   MOBILE MONEY ELECTRONIC RECEIPT
=========================================
Receipt ID:     REC-${selectedReceipt.reference}
Transaction ID: ${selectedReceipt.reference}
Date & Time:    ${new Date(selectedReceipt.createdAt).toLocaleString()}
Payer Name:     ${getPayerName(selectedReceipt.userId)}
Sender Mobile:  ${selectedReceipt.phone}
Provider:       ${selectedReceipt.provider.toUpperCase()}
Amount Paid:    TZS ${selectedReceipt.amount.toLocaleString()}
Status:         COMPLETED (SUCCESSFUL)
=========================================
`;
                      const blob = new Blob([receiptContent], { type: 'text/plain;charset=utf-8' });
                      const url = URL.createObjectURL(blob);
                      const link = document.createElement('a');
                      link.href = url;
                      link.download = `Receipt-${selectedReceipt.reference}.txt`;
                      link.click();
                      URL.revokeObjectURL(url);
                    }}
                    className="flex-1 bg-gray-900 hover:bg-gray-850 border border-gray-800 text-white font-black text-[11px] py-2.5 rounded-xl flex items-center justify-center gap-1 transition cursor-pointer"
                  >
                    <Download size={13} />
                    {currentLang === 'sw' ? 'Pakua txt' : 'Download txt'}
                  </button>

                  <button
                    onClick={() => {
                      const printWindow = window.open('', '_blank');
                      if (printWindow) {
                        printWindow.document.write(`
                          <html>
                            <head>
                              <title>Receipt - ${selectedReceipt.reference}</title>
                              <style>
                                body { font-family: monospace; padding: 40px; color: #000; line-height: 1.5; }
                                .box { max-width: 400px; margin: 0 auto; border: 2px dashed #000; padding: 20px; }
                                .text-center { text-align: center; }
                                .row { display: flex; justify-content: space-between; margin: 8px 0; }
                              </style>
                            </head>
                            <body>
                              <div class="box">
                                <div class="text-center">
                                  <h3>MATANGAZO POINT RECEIPT</h3>
                                  <p>DAR ES SALAAM, TZ</p>
                                </div>
                                <hr style="border-top: 1px dashed #000;" />
                                <div class="row"><span>Txn ID:</span><span>${selectedReceipt.reference}</span></div>
                                <div class="row"><span>Date:</span><span>${new Date(selectedReceipt.createdAt).toLocaleDateString()}</span></div>
                                <div class="row"><span>Payer:</span><span>${getPayerName(selectedReceipt.userId)}</span></div>
                                <div class="row"><span>Phone:</span><span>${selectedReceipt.phone}</span></div>
                                <div class="row"><span>Operator:</span><span>${selectedReceipt.provider.toUpperCase()}</span></div>
                                <div class="row"><span>Target:</span><span>${selectedReceipt.adTitle}</span></div>
                                <hr style="border-top: 1px dashed #000;" />
                                <div class="row" style="font-weight: bold; font-size: 15px;">
                                  <span>TOTAL PAID:</span>
                                  <span>TZS ${selectedReceipt.amount.toLocaleString()}</span>
                                </div>
                              </div>
                              <script>window.onload = function() { window.print(); window.close(); }</script>
                            </body>
                          </html>
                        `);
                        printWindow.document.close();
                      }
                    }}
                    className="flex-1 bg-gray-900 hover:bg-gray-850 border border-gray-800 text-white font-black text-[11px] py-2.5 rounded-xl flex items-center justify-center gap-1 transition cursor-pointer"
                  >
                    <Printer size={13} />
                    {currentLang === 'sw' ? 'Chapa' : 'Print'}
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>
      )}

      {/* Website Dynamic Settings Tab Content */}
      {activeTab === 'settings' && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-150 dark:border-gray-750 p-6 text-left shadow-xs">
          <div className="mb-6">
            <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200 uppercase tracking-wider flex items-center gap-1.5">
              <Settings size={18} className="text-red-600" />
              {currentLang === 'sw' ? 'Hariri Mipangilio ya Tovuti Yote' : 'Dynamic Site Text Content Editor'}
            </h3>
            <p className="text-[11px] text-gray-400 mt-0.5">
              {currentLang === 'sw' ? 'Badilisha vichwa vya habari, kauli mbiu, na mawasiliano ya tovuti kwa urahisi kabisa.' : 'Change site headers, landing page slogans, support offices info instantly.'}
            </p>
          </div>

          {saveSuccess && (
            <div className="mb-6 p-4 rounded-xl bg-green-50 dark:bg-green-950/20 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-900/35 font-bold text-xs flex items-center gap-2">
              <Check size={16} />
              <span>{currentLang === 'sw' ? 'Mipangilio imehifadhiwa kikamilifu!' : 'Website settings updated successfully!'}</span>
            </div>
          )}

          <form onSubmit={handleSettingsSubmit} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              
              <div className="space-y-1">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Hero Title (Kiswahili)</label>
                <input
                  type="text"
                  required
                  value={settingsForm.heroTitleSw}
                  onChange={(e) => setSettingsForm({ ...settingsForm, heroTitleSw: e.target.value })}
                  className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Hero Title (English)</label>
                <input
                  type="text"
                  required
                  value={settingsForm.heroTitleEn}
                  onChange={(e) => setSettingsForm({ ...settingsForm, heroTitleEn: e.target.value })}
                  className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Hero Subtitle (Kiswahili)</label>
                <textarea
                  rows={2}
                  required
                  value={settingsForm.heroSubtitleSw}
                  onChange={(e) => setSettingsForm({ ...settingsForm, heroSubtitleSw: e.target.value })}
                  className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Hero Subtitle (English)</label>
                <textarea
                  rows={2}
                  required
                  value={settingsForm.heroSubtitleEn}
                  onChange={(e) => setSettingsForm({ ...settingsForm, heroSubtitleEn: e.target.value })}
                  className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Contact Phone / Simu ya Msaada</label>
                <input
                  type="text"
                  required
                  value={settingsForm.contactPhone}
                  onChange={(e) => setSettingsForm({ ...settingsForm, contactPhone: e.target.value })}
                  className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Support Email / Barua Pepe ya Msaada</label>
                <input
                  type="email"
                  required
                  value={settingsForm.contactEmail}
                  onChange={(e) => setSettingsForm({ ...settingsForm, contactEmail: e.target.value })}
                  className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 text-xs"
                />
              </div>

              <div className="space-y-1 md:col-span-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider">HQ Office Location / Mahali Ofisi Kuu zilipo</label>
                <input
                  type="text"
                  required
                  value={settingsForm.officeLocation}
                  onChange={(e) => setSettingsForm({ ...settingsForm, officeLocation: e.target.value })}
                  className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 text-xs"
                />
              </div>

            </div>

            <button
              type="submit"
              className="bg-red-600 hover:bg-red-700 text-white font-bold text-xs px-5 py-3.5 rounded-xl shadow transition cursor-pointer flex items-center gap-1.5"
            >
              <Save size={15} />
              {currentLang === 'sw' ? 'Hifadhi Mipangilio Yote' : 'Save Platform Settings'}
            </button>
          </form>

          {/* Change Password / Profile Security section */}
          <div className="mt-8 pt-8 border-t border-gray-150 dark:border-gray-750">
            <div className="mb-6">
              <h4 className="text-sm font-bold text-gray-800 dark:text-gray-200 uppercase tracking-wider flex items-center gap-1.5">
                <ShieldCheck size={18} className="text-red-600" />
                {currentLang === 'sw' ? 'Usalama na Nenosiri la Akaunti' : 'Account Security & Password'}
              </h4>
              <p className="text-[11px] text-gray-400 mt-0.5">
                {currentLang === 'sw' 
                  ? 'Tengeneza au ubadilishe nenosiri lako la kuingilia kwenye mfumo kwa usalama zaidi.' 
                  : 'Create or update your administrator account password.'}
              </p>
            </div>

            {passwordStatus && (
              <div className={`mb-4 p-4 rounded-xl text-xs font-semibold border ${
                passwordStatus.type === 'success'
                  ? 'bg-green-50 dark:bg-green-950/20 text-green-700 dark:text-green-400 border-green-200 dark:border-green-900/35'
                  : 'bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-400 border-red-200 dark:border-red-900/35'
              }`}>
                {passwordStatus.message}
              </div>
            )}

            <form onSubmit={handleUpdatePassword} className="space-y-4 max-w-md">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider">
                  {currentLang === 'sw' ? 'Nenosiri Jipya' : 'New Password'}
                </label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 text-xs animate-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider">
                  {currentLang === 'sw' ? 'Thibitisha Nenosiri' : 'Confirm Password'}
                </label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 text-xs animate-none"
                />
              </div>

              <button
                type="submit"
                disabled={updatingPassword}
                className="bg-gray-950 hover:bg-black dark:bg-red-600 dark:hover:bg-red-700 text-white font-bold text-xs px-5 py-3 rounded-xl shadow transition cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
              >
                {updatingPassword ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <ShieldCheck size={15} />
                )}
                {currentLang === 'sw' ? 'Sasisha Nenosiri' : 'Update Password'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Editing Ad Modal Dialog Overlay */}
      {editingAd && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white dark:bg-gray-850 rounded-2xl w-full max-w-2xl border border-gray-150 dark:border-gray-750 overflow-hidden shadow-2xl text-left animate-in zoom-in-95 duration-200 my-8">
            <div className="bg-gradient-to-r from-red-600 to-red-700 text-white p-5 flex justify-between items-center">
              <div>
                <h3 className="font-black text-sm uppercase tracking-wide">
                  {currentLang === 'sw' ? 'Hariri Tangazo' : 'Edit Classified Listing'}
                </h3>
                <p className="text-[10px] text-red-150 font-semibold uppercase">{editingAd.id}</p>
              </div>
              <button onClick={() => setEditingAd(null)} className="text-white hover:text-red-100 cursor-pointer">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveAdEdit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-[10px] font-bold text-gray-400 uppercase">Title / Kichwa cha Tangazo</label>
                  <input
                    type="text"
                    required
                    value={editingAd.title}
                    onChange={(e) => setEditingAd({ ...editingAd, title: e.target.value })}
                    className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase">Category / Kundi</label>
                  <select
                    value={editingAd.category}
                    onChange={(e) => setEditingAd({ ...editingAd, category: e.target.value })}
                    className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 text-xs font-bold text-gray-700 dark:text-gray-250"
                  >
                    {CATEGORIES.map(cat => (
                      <option key={cat.value} value={cat.value}>
                        {cat.nameEn} / {cat.nameSw}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase">Price / Bei (TZS)</label>
                  <input
                    type="number"
                    required
                    value={editingAd.price}
                    onChange={(e) => setEditingAd({ ...editingAd, price: Number(e.target.value) })}
                    className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase">Region / Mkoa</label>
                  <select
                    value={editingAd.mkoa}
                    onChange={(e) => setEditingAd({ ...editingAd, mkoa: e.target.value, wilaya: '' })}
                    className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 text-xs font-bold text-gray-700 dark:text-gray-250"
                  >
                    {TANZANIA_LOCATIONS.map(loc => (
                      <option key={loc.name} value={loc.name}>{loc.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase">District / Wilaya</label>
                  <input
                    type="text"
                    required
                    value={editingAd.wilaya}
                    onChange={(e) => setEditingAd({ ...editingAd, wilaya: e.target.value })}
                    className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 text-xs"
                  />
                </div>

                <div className="space-y-1 sm:col-span-2">
                  <label className="text-[10px] font-bold text-gray-400 uppercase">Description / Maelezo Mafupi</label>
                  <textarea
                    rows={4}
                    required
                    value={editingAd.description}
                    onChange={(e) => setEditingAd({ ...editingAd, description: e.target.value })}
                    className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 text-xs"
                  />
                </div>

                <div className="flex items-center gap-2 sm:col-span-2 pt-2">
                  <input
                    type="checkbox"
                    id="isNegotiable"
                    checked={editingAd.isNegotiable}
                    onChange={(e) => setEditingAd({ ...editingAd, isNegotiable: e.target.checked })}
                    className="rounded-sm bg-gray-50 border-gray-200 text-red-600 focus:ring-red-500 h-4 w-4"
                  />
                  <label htmlFor="isNegotiable" className="text-xs font-bold text-gray-600 dark:text-gray-300">
                    {currentLang === 'sw' ? 'Bei inapungua (Negotiable)' : 'Price is Negotiable'}
                  </label>
                </div>

              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-150 dark:border-gray-750">
                <button
                  type="button"
                  onClick={() => setEditingAd(null)}
                  className="bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-bold text-xs px-4 py-2.5 rounded-lg border border-gray-200 dark:border-gray-700 cursor-pointer"
                >
                  {currentLang === 'sw' ? 'Ghairi' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="bg-red-600 hover:bg-red-700 text-white font-bold text-xs px-5 py-2.5 rounded-lg shadow cursor-pointer"
                >
                  {currentLang === 'sw' ? 'Hifadhi Mabadiliko' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Editing/Adding Blog Modal Dialog Overlay */}
      {editingBlog && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white dark:bg-gray-850 rounded-2xl w-full max-w-2xl border border-gray-150 dark:border-gray-750 overflow-hidden shadow-2xl text-left animate-in zoom-in-95 duration-200 my-8">
            <div className="bg-gradient-to-r from-red-600 to-red-700 text-white p-5 flex justify-between items-center">
              <div>
                <h3 className="font-black text-sm uppercase tracking-wide">
                  {blogFormMode === 'create' 
                    ? (currentLang === 'sw' ? 'Andika Makala Mpya' : 'Add New Blog Post') 
                    : (currentLang === 'sw' ? 'Hariri Makala' : 'Edit Blog Post')}
                </h3>
              </div>
              <button onClick={() => setEditingBlog(null)} className="text-white hover:text-red-100 cursor-pointer">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveBlogEdit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase">Title Swahili / Kichwa Swahili</label>
                  <input
                    type="text"
                    required
                    value={editingBlog.titleSw || ''}
                    onChange={(e) => setEditingBlog({ ...editingBlog, titleSw: e.target.value })}
                    className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase">Title English</label>
                  <input
                    type="text"
                    required
                    value={editingBlog.titleEn || ''}
                    onChange={(e) => setEditingBlog({ ...editingBlog, titleEn: e.target.value })}
                    className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase">Excerpt Swahili / Muhtasari Swahili</label>
                  <input
                    type="text"
                    required
                    value={editingBlog.excerptSw || ''}
                    onChange={(e) => setEditingBlog({ ...editingBlog, excerptSw: e.target.value })}
                    className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase">Excerpt English</label>
                  <input
                    type="text"
                    required
                    value={editingBlog.excerptEn || ''}
                    onChange={(e) => setEditingBlog({ ...editingBlog, excerptEn: e.target.value })}
                    className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 text-xs"
                  />
                </div>

                <div className="space-y-1 sm:col-span-2">
                  <label className="text-[10px] font-bold text-gray-400 uppercase">Content Swahili / Maelezo Kamili Swahili</label>
                  <textarea
                    rows={4}
                    required
                    value={editingBlog.contentSw || ''}
                    onChange={(e) => setEditingBlog({ ...editingBlog, contentSw: e.target.value })}
                    className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 text-xs"
                  />
                </div>

                <div className="space-y-1 sm:col-span-2">
                  <label className="text-[10px] font-bold text-gray-400 uppercase">Content English / Maelezo Kamili English</label>
                  <textarea
                    rows={4}
                    required
                    value={editingBlog.contentEn || ''}
                    onChange={(e) => setEditingBlog({ ...editingBlog, contentEn: e.target.value })}
                    className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase">Image URL / Picha</label>
                  <input
                    type="text"
                    value={editingBlog.imageUrl || ''}
                    onChange={(e) => setEditingBlog({ ...editingBlog, imageUrl: e.target.value })}
                    className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 text-xs"
                    placeholder="https://images.unsplash.com/..."
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase">Author / Mwandishi</label>
                  <input
                    type="text"
                    required
                    value={editingBlog.author || 'Admin'}
                    onChange={(e) => setEditingBlog({ ...editingBlog, author: e.target.value })}
                    className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 text-xs"
                  />
                </div>

              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-150 dark:border-gray-750">
                <button
                  type="button"
                  onClick={() => setEditingBlog(null)}
                  className="bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-bold text-xs px-4 py-2.5 rounded-lg border border-gray-200 dark:border-gray-700 cursor-pointer"
                >
                  {currentLang === 'sw' ? 'Ghairi' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="bg-red-600 hover:bg-red-700 text-white font-bold text-xs px-5 py-2.5 rounded-lg shadow cursor-pointer"
                >
                  {currentLang === 'sw' ? 'Hifadhi Makala' : 'Save Post'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

import React, { useState } from 'react';
import { Sun, Moon, Bell, Menu, X, CheckCircle, LogOut, User as UserIcon, PlusCircle, ShieldAlert, LogIn, UserPlus, LayoutDashboard, ChevronDown, BadgeCheck } from 'lucide-react';
import { User, Notification } from '../types';

interface NavbarProps {
  currentLang: 'sw' | 'en';
  setCurrentLang: (lang: 'sw' | 'en') => void;
  darkMode: boolean;
  setDarkMode: (dark: boolean) => void;
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  notifications: Notification[];
  setNotifications: React.Dispatch<React.SetStateAction<Notification[]>>;
  onNavigate: (view: string) => void;
  currentView: string;
  onOpenPostAd: () => void;
  onOpenAuth: (mode?: 'login' | 'register', emailPreset?: string) => void;
}

export default function Navbar({
  currentLang,
  setCurrentLang,
  darkMode,
  setDarkMode,
  currentUser,
  setCurrentUser,
  notifications,
  setNotifications,
  onNavigate,
  currentView,
  onOpenPostAd,
  onOpenAuth
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showAuthDropdown, setShowAuthDropdown] = useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleLogout = () => {
    setCurrentUser(null);
    onNavigate('home');
  };

  const markAllNotificationsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  return (
    <nav className="sticky top-0 z-40 w-full border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 transition-colors duration-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          
          {/* Logo */}
          <div className="flex items-center cursor-pointer" onClick={() => onNavigate('home')}>
            <div className="bg-red-600 text-white font-bold text-xl px-3 py-1.5 rounded-lg flex items-center gap-1.5 shadow-md">
              <span className="tracking-tight">Matangazo</span>
              <span className="bg-white text-red-600 rounded-md px-1 py-0.5 text-sm font-black">Center</span>
            </div>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6">
            <button
              onClick={() => onNavigate('home')}
              className={`text-sm font-medium transition-colors ${currentView === 'home' ? 'text-red-600 dark:text-red-400 font-bold' : 'text-gray-600 dark:text-gray-300 hover:text-red-600'}`}
            >
              {currentLang === 'sw' ? 'Mwanzo' : 'Home'}
            </button>

            {/* Dashboard options for Admin / Seller */}
            {currentUser && currentUser.role === 'admin' && (
              <button
                onClick={() => onNavigate('admin')}
                className={`text-sm font-medium transition-colors flex items-center gap-1.5 ${currentView === 'admin' ? 'text-red-600 dark:text-red-400 font-extrabold' : 'text-gray-600 dark:text-gray-300 hover:text-red-600'}`}
              >
                <LayoutDashboard size={15} />
                {currentLang === 'sw' ? 'Dashboard ya Admin' : 'Admin Dashboard'}
              </button>
            )}

            {currentUser && currentUser.role === 'user' && (
              <button
                onClick={() => onNavigate('dashboard')}
                className={`text-sm font-medium transition-colors flex items-center gap-1.5 ${currentView === 'dashboard' ? 'text-red-600 dark:text-red-400 font-extrabold' : 'text-gray-600 dark:text-gray-300 hover:text-red-600'}`}
              >
                <LayoutDashboard size={15} />
                {currentLang === 'sw' ? 'Dashboard ya Muuzaji' : 'Seller Dashboard'}
              </button>
            )}

            {/* Sign In & Sign Up for unauthenticated users */}
            {!currentUser && (
              <>
                <button
                  onClick={() => onOpenAuth('login')}
                  className="text-sm font-medium transition-colors text-gray-600 dark:text-gray-300 hover:text-red-600 flex items-center gap-1 cursor-pointer"
                >
                  <LogIn size={15} />
                  {currentLang === 'sw' ? 'Ingia' : 'Sign In'}
                </button>
                <button
                  onClick={() => onOpenAuth('register')}
                  className="text-sm font-medium transition-colors text-gray-600 dark:text-gray-300 hover:text-red-600 flex items-center gap-1 cursor-pointer"
                >
                  <UserPlus size={15} />
                  {currentLang === 'sw' ? 'Jisajili' : 'Sign Up'}
                </button>
              </>
            )}

            <button
              onClick={() => onNavigate('blogs')}
              className={`text-sm font-medium transition-colors ${currentView === 'blogs' ? 'text-red-600 dark:text-red-400 font-bold' : 'text-gray-600 dark:text-gray-300 hover:text-red-600'}`}
            >
              {currentLang === 'sw' ? 'Habari & Blogu' : 'Blog & News'}
            </button>
            <button
              onClick={() => onNavigate('contact')}
              className={`text-sm font-medium transition-colors ${currentView === 'contact' ? 'text-red-600 dark:text-red-400 font-bold' : 'text-gray-600 dark:text-gray-300 hover:text-red-600'}`}
            >
              {currentLang === 'sw' ? 'Wasiliana Nasi / Maswali' : 'Contact & FAQ'}
            </button>
          </div>

          {/* Settings & User Actions */}
          <div className="hidden md:flex items-center space-x-4 relative">
            
            {/* Admin Switcher */}
            {currentUser && currentUser.email.toLowerCase() === 'matangazocenter@gmail.com' && (
              <button
                onClick={() => {
                  const newRole = currentUser.role === 'admin' ? 'user' : 'admin';
                  setCurrentUser({ ...currentUser, role: newRole });
                  onNavigate(newRole === 'admin' ? 'admin' : 'dashboard');
                }}
                className={`text-xs font-black border rounded-md px-2.5 py-1.5 transition flex items-center gap-1 cursor-pointer shadow-xs ${
                  currentUser.role === 'admin'
                    ? 'bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 border-red-200 dark:border-red-900/40'
                    : 'bg-yellow-50 dark:bg-yellow-950/20 text-yellow-650 dark:text-yellow-400 border-yellow-250 dark:border-yellow-900/40'
                }`}
                title={currentUser.role === 'admin' ? "Bofya hapa kurudi kuwa User" : "Bofya hapa kuwa Admin"}
              >
                {currentUser.role === 'admin' ? '⚙️ ADMIN ON' : '🛠️ BECOME ADMIN'}
              </button>
            )}

            {/* Language Switcher */}
            <div className="flex items-center bg-gray-100 dark:bg-gray-800 p-0.5 rounded-lg border border-gray-250 dark:border-gray-700/80 shadow-2xs">
              <button
                onClick={() => setCurrentLang('sw')}
                className={`px-2.5 py-1 text-[11px] font-black rounded-md transition-all cursor-pointer ${
                  currentLang === 'sw'
                    ? 'bg-white dark:bg-gray-900 text-red-600 dark:text-red-400 shadow-sm'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-750 dark:hover:text-gray-200'
                }`}
                title="Badili kwenda Kiswahili"
              >
                SW 🇹🇿
              </button>
              <button
                onClick={() => setCurrentLang('en')}
                className={`px-2.5 py-1 text-[11px] font-black rounded-md transition-all cursor-pointer ${
                  currentLang === 'en'
                    ? 'bg-white dark:bg-gray-900 text-red-600 dark:text-red-400 shadow-sm'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-750 dark:hover:text-gray-200'
                }`}
                title="Switch to English"
              >
                EN 🇬🇧
              </button>
            </div>

            {/* Dark Mode Toggle */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 text-gray-500 hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition"
              title="Toggle Dark Mode"
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            {/* Notifications */}
            {currentUser && (
              <div className="relative">
                <button
                  onClick={() => {
                    setShowNotifications(!showNotifications);
                    if (!showNotifications) markAllNotificationsRead();
                  }}
                  className="p-2 text-gray-500 hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition relative"
                >
                  <Bell size={20} />
                  {unreadCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 bg-red-600 text-white text-[10px] font-bold rounded-full h-4 w-4 flex items-center justify-center animate-pulse">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {showNotifications && (
                  <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-100 dark:border-gray-700 py-2 z-50">
                    <div className="px-4 py-2 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
                      <span className="text-xs font-bold text-gray-700 dark:text-gray-300">
                        {currentLang === 'sw' ? 'Taarifa Zako' : 'Notifications'}
                      </span>
                      <button 
                        onClick={() => setNotifications([])}
                        className="text-[10px] text-gray-400 hover:text-red-500"
                      >
                        {currentLang === 'sw' ? 'Futa Zote' : 'Clear All'}
                      </button>
                    </div>
                    <div className="max-h-64 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <div className="px-4 py-6 text-center text-xs text-gray-400">
                          {currentLang === 'sw' ? 'Huna taarifa mpya' : 'No new notifications'}
                        </div>
                      ) : (
                        notifications.map(n => (
                          <div key={n.id} className="px-4 py-3 border-b border-gray-50 dark:border-gray-700/50 hover:bg-gray-50 dark:hover:bg-gray-750 transition last:border-0">
                            <p className="text-xs font-semibold text-gray-800 dark:text-gray-200">
                              {currentLang === 'sw' ? n.titleSw : n.titleEn}
                            </p>
                            <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-1">
                              {currentLang === 'sw' ? n.messageSw : n.messageEn}
                            </p>
                            <span className="text-[9px] text-gray-400 mt-1 block">
                              {new Date(n.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Post Ad Button */}
            <button
              onClick={currentUser ? onOpenPostAd : onOpenAuth}
              className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-4 py-2 rounded-lg shadow hover:shadow-lg transition flex items-center gap-1.5"
            >
              <PlusCircle size={15} />
              {currentLang === 'sw' ? 'Weka Tangazo' : 'Post Free Ad'}
            </button>

            {/* User Profile / Login */}
            {currentUser ? (
              <div className="flex items-center gap-2">
                <div 
                  onClick={() => currentUser.role === 'admin' ? onNavigate('admin') : onNavigate('dashboard')}
                  className="flex items-center gap-1.5 cursor-pointer hover:opacity-80 transition"
                >
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.name}
                    className="h-8 w-8 rounded-full border border-red-200 object-cover"
                  />
                  <div className="text-left hidden lg:block">
                    <p className="text-xs font-bold text-gray-700 dark:text-gray-300 flex items-center gap-0.5">
                      {(currentUser.name || 'Mtumiaji').split(' ')[0]}
                      {currentUser.isVerified && <BadgeCheck size={13} className="text-white fill-blue-500 dark:fill-blue-600 shrink-0" />}
                    </p>
                    <span className="text-[10px] text-gray-400 block capitalize">
                      {currentUser.role === 'admin' ? (
                        <span className="text-red-500 font-medium flex items-center gap-0.5"><ShieldAlert size={10} /> Admin</span>
                      ) : (
                        currentUser.mkoa
                      )}
                    </span>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="p-1.5 text-gray-400 hover:text-red-500 rounded-full hover:bg-gray-50 dark:hover:bg-gray-800 transition"
                  title="Logout"
                >
                  <LogOut size={16} />
                </button>
              </div>
            ) : (
              <div className="relative">
                <button
                  onClick={() => setShowAuthDropdown(!showAuthDropdown)}
                  onBlur={() => setTimeout(() => setShowAuthDropdown(false), 200)}
                  className="text-xs font-bold text-gray-700 dark:text-gray-300 hover:text-red-600 dark:hover:text-red-400 border border-gray-300 dark:border-gray-700 px-3.5 py-2 rounded-lg transition hover:bg-gray-50 dark:hover:bg-gray-800 flex items-center gap-1.5 cursor-pointer"
                >
                  <span>{currentLang === 'sw' ? 'Ingia / Jisajili' : 'Login / Register'}</span>
                  <ChevronDown size={14} className={`transition-transform duration-200 ${showAuthDropdown ? 'rotate-180 text-red-500' : ''}`} />
                </button>

                {showAuthDropdown && (
                  <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl shadow-xl p-3 z-50 text-left transition-all">
                    {/* Seller Section */}
                    <div className="pb-3 border-b border-gray-100 dark:border-gray-800">
                      <div className="flex items-center gap-1.5 mb-2 px-1">
                        <UserIcon size={14} className="text-gray-400" />
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-wider">
                          {currentLang === 'sw' ? 'Mwajiri au Muuzaji' : 'Seller / Merchant'}
                        </span>
                      </div>
                      <button
                        onClick={() => {
                          onOpenAuth('login');
                          setShowAuthDropdown(false);
                        }}
                        className="w-full text-left px-2.5 py-2 text-xs font-bold rounded-lg text-gray-700 dark:text-gray-200 hover:bg-red-50 dark:hover:bg-red-950/20 hover:text-red-600 dark:hover:text-red-400 flex items-center gap-2 transition cursor-pointer"
                      >
                        <LogIn size={13} />
                        <span>{currentLang === 'sw' ? 'Ingia kama Muuzaji' : 'Seller Sign In'}</span>
                      </button>
                      <button
                        onClick={() => {
                          onOpenAuth('register');
                          setShowAuthDropdown(false);
                        }}
                        className="w-full text-left px-2.5 py-2 text-xs font-bold rounded-lg text-gray-700 dark:text-gray-200 hover:bg-red-50 dark:hover:bg-red-950/20 hover:text-red-600 dark:hover:text-red-400 flex items-center gap-2 transition cursor-pointer"
                      >
                        <UserPlus size={13} />
                        <span>{currentLang === 'sw' ? 'Sajili kama Muuzaji' : 'Seller Sign Up'}</span>
                      </button>
                    </div>

                    {/* Admin Section */}
                    <div className="pt-2">
                      <div className="flex items-center gap-1.5 mb-2 px-1">
                        <ShieldAlert size={14} className="text-red-500" />
                        <span className="text-[10px] font-black text-red-500 uppercase tracking-wider">
                          {currentLang === 'sw' ? 'Msimamizi wa Mfumo' : 'System Admin'}
                        </span>
                      </div>
                      <button
                        onClick={() => {
                          onOpenAuth('login', 'matangazocenter@gmail.com');
                          setShowAuthDropdown(false);
                        }}
                        className="w-full text-left px-2.5 py-2.5 text-xs font-extrabold rounded-lg text-red-600 dark:text-red-400 bg-red-50 hover:bg-red-100 dark:bg-red-950/20 dark:hover:bg-red-950/45 flex items-center gap-2 transition cursor-pointer border border-red-100 dark:border-red-900/20"
                      >
                        <LogIn size={13} className="text-red-600 dark:text-red-400" />
                        <span>{currentLang === 'sw' ? 'Ingia kama Admin' : 'Admin Sign In'}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center space-x-2">
            <div className="flex items-center bg-gray-100 dark:bg-gray-800 p-0.5 rounded-lg border border-gray-250 dark:border-gray-750/80 shadow-2xs">
              <button
                onClick={() => setCurrentLang('sw')}
                className={`px-2 py-0.5 text-[10px] font-black rounded-sm transition-all cursor-pointer ${
                  currentLang === 'sw'
                    ? 'bg-white dark:bg-gray-900 text-red-600 dark:text-red-400 shadow-xs'
                    : 'text-gray-500 dark:text-gray-400'
                }`}
              >
                SW
              </button>
              <button
                onClick={() => setCurrentLang('en')}
                className={`px-2 py-0.5 text-[10px] font-black rounded-sm transition-all cursor-pointer ${
                  currentLang === 'en'
                    ? 'bg-white dark:bg-gray-900 text-red-600 dark:text-red-400 shadow-xs'
                    : 'text-gray-500 dark:text-gray-400'
                }`}
              >
                EN
              </button>
            </div>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-1.5 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition"
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 py-3 px-4 space-y-3 transition duration-200">
          <button
            onClick={() => { onNavigate('home'); setMobileMenuOpen(false); }}
            className="block w-full text-left py-2 text-sm font-bold text-gray-700 dark:text-gray-300 hover:text-red-600"
          >
            {currentLang === 'sw' ? 'Mwanzo' : 'Home'}
          </button>
          <button
            onClick={() => { onNavigate('blogs'); setMobileMenuOpen(false); }}
            className="block w-full text-left py-2 text-sm font-bold text-gray-700 dark:text-gray-300 hover:text-red-600"
          >
            {currentLang === 'sw' ? 'Habari & Blogu' : 'Blog & News'}
          </button>
          <button
            onClick={() => { onNavigate('contact'); setMobileMenuOpen(false); }}
            className="block w-full text-left py-2 text-sm font-bold text-gray-700 dark:text-gray-300 hover:text-red-600"
          >
            {currentLang === 'sw' ? 'Wasiliana Nasi / FAQ' : 'Contact & FAQ'}
          </button>

          {currentUser ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <img src={currentUser.avatar} alt="User Avatar" className="h-10 w-10 rounded-full" />
                <div>
                  <p className="text-sm font-bold text-gray-800 dark:text-gray-200 flex items-center gap-1">
                    {currentUser.name}
                    {currentUser.isVerified && <BadgeCheck size={15} className="text-white fill-blue-500 dark:fill-blue-600 shrink-0" />}
                  </p>
                  <p className="text-xs text-gray-400 capitalize">{currentUser.role === 'admin' ? 'System Admin' : currentUser.mkoa}</p>
                </div>
              </div>

              {/* Specific Dashboard Link inside Mobile Menu */}
              <div className="border-t border-b border-gray-100 dark:border-gray-800 py-1.5">
                {currentUser.role === 'admin' ? (
                  <button
                    onClick={() => { onNavigate('admin'); setMobileMenuOpen(false); }}
                    className={`w-full text-left py-2 px-3 rounded-lg text-sm font-bold flex items-center gap-2 transition ${
                      currentView === 'admin' 
                        ? 'bg-red-50 text-red-650 dark:bg-red-950/20 dark:text-red-400' 
                        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-red-600'
                    }`}
                  >
                    <LayoutDashboard size={16} className="text-red-500" />
                    {currentLang === 'sw' ? 'Dashboard ya Admin' : 'Admin Dashboard'}
                  </button>
                ) : (
                  <button
                    onClick={() => { onNavigate('dashboard'); setMobileMenuOpen(false); }}
                    className={`w-full text-left py-2 px-3 rounded-lg text-sm font-bold flex items-center gap-2 transition ${
                      currentView === 'dashboard' 
                        ? 'bg-red-50 text-red-650 dark:bg-red-950/20 dark:text-red-400' 
                        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-red-600'
                    }`}
                  >
                    <LayoutDashboard size={16} className="text-red-500" />
                    {currentLang === 'sw' ? 'Dashboard ya Muuzaji' : 'Seller Dashboard'}
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    if (currentUser.role === 'admin') onNavigate('admin');
                    else onNavigate('dashboard');
                    setMobileMenuOpen(false);
                  }}
                  className="bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 py-2 rounded-lg text-xs font-bold text-center"
                >
                  {currentLang === 'sw' ? 'Akaunti Yangu' : 'My Account'}
                </button>
                <button
                  onClick={() => { handleLogout(); setMobileMenuOpen(false); }}
                  className="bg-red-50 text-red-600 py-2 rounded-lg text-xs font-bold text-center"
                >
                  {currentLang === 'sw' ? 'Ondoka' : 'Logout'}
                </button>
              </div>

              {/* Mobile Admin Switcher */}
              {currentUser.email.toLowerCase() === 'matangazocenter@gmail.com' && (
                <button
                  onClick={() => {
                    const newRole = currentUser.role === 'admin' ? 'user' : 'admin';
                    setCurrentUser({ ...currentUser, role: newRole });
                    onNavigate(newRole === 'admin' ? 'admin' : 'dashboard');
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full py-2.5 rounded-lg text-xs font-black text-center border transition ${
                    currentUser.role === 'admin'
                      ? 'bg-red-50 text-red-650 border-red-200 dark:bg-red-950/20 dark:text-red-400 dark:border-red-900/40'
                      : 'bg-yellow-50 text-yellow-650 border-yellow-200 dark:bg-yellow-950/20 dark:text-yellow-400 dark:border-yellow-900/40'
                  }`}
                >
                  {currentUser.role === 'admin' 
                    ? (currentLang === 'sw' ? '⚙️ ZIMA HALI YA ADMIN' : '⚙️ DISABLE ADMIN MODE') 
                    : (currentLang === 'sw' ? '🛠️ WASHA HALI YA ADMIN' : '🛠️ ENABLE ADMIN MODE')}
                </button>
              )}

              <button
                onClick={() => { onOpenPostAd(); setMobileMenuOpen(false); }}
                className="w-full bg-red-600 hover:bg-red-700 text-white text-xs font-bold py-2.5 rounded-lg flex justify-center items-center gap-1.5 shadow"
              >
                <PlusCircle size={16} />
                {currentLang === 'sw' ? 'Weka Tangazo Mpya' : 'Post Free Ad'}
              </button>
            </div>
          ) : (
            <div className="space-y-3 pt-1 text-left">
              {/* Sellers Section */}
              <div className="space-y-1.5">
                <span className="text-[10px] font-black uppercase tracking-widest text-gray-400 dark:text-gray-500 block">
                  {currentLang === 'sw' ? 'WAUZAJI (SELLERS)' : 'SELLERS PORTAL'}
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => { onOpenAuth('login'); setMobileMenuOpen(false); }}
                    className="bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-750 text-gray-800 dark:text-gray-100 py-2.5 rounded-xl text-xs font-bold text-center flex items-center justify-center gap-1 cursor-pointer transition border border-gray-200 dark:border-gray-700"
                  >
                    <LogIn size={13} />
                    {currentLang === 'sw' ? 'Ingia Muuzaji' : 'Seller Sign In'}
                  </button>
                  <button
                    onClick={() => { onOpenAuth('register'); setMobileMenuOpen(false); }}
                    className="bg-red-650 hover:bg-red-700 text-white py-2.5 rounded-xl text-xs font-bold text-center flex items-center justify-center gap-1 cursor-pointer transition shadow-sm"
                  >
                    <UserPlus size={13} />
                    {currentLang === 'sw' ? 'Sajili Muuzaji' : 'Seller Sign Up'}
                  </button>
                </div>
              </div>

              {/* Admin Section */}
              <div className="space-y-1.5 pt-2 border-t border-gray-100 dark:border-gray-800">
                <span className="text-[10px] font-black uppercase tracking-widest text-red-500 block">
                  {currentLang === 'sw' ? 'UONGOZI (ADMINISTRATOR)' : 'ADMIN PORTAL'}
                </span>
                <button
                  onClick={() => { onOpenAuth('login', 'matangazocenter@gmail.com'); setMobileMenuOpen(false); }}
                  className="w-full bg-red-50 dark:bg-red-950/20 hover:bg-red-100 dark:hover:bg-red-950/40 text-red-600 dark:text-red-400 border border-red-200/50 dark:border-red-900/30 py-2.5 rounded-xl text-xs font-black text-center flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <ShieldAlert size={14} className="text-red-500 animate-pulse" />
                  {currentLang === 'sw' ? 'Ingia kama Msimamizi' : 'Sign In as System Admin'}
                </button>
              </div>
            </div>
          )}

          <div className="flex justify-between items-center pt-2">
            <span className="text-xs text-gray-500">{currentLang === 'sw' ? 'Hali ya Screen' : 'Appearance'}</span>
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 border border-gray-200 dark:border-gray-800 rounded-lg text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-gray-850"
            >
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}

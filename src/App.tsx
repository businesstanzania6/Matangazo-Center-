import React, { useState, useEffect } from 'react';
import { Helmet, HelmetProvider } from 'react-helmet-async';
import { Search, MapPin, Sparkles, SlidersHorizontal, ArrowUpDown, ChevronRight, CheckCircle2, ShieldAlert, Heart, Calendar, PlusCircle, X, Home, BookOpen, HelpCircle, User as UserIcon, History, Trash2, Clock, Locate, Mail, Lock, RefreshCw } from 'lucide-react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AdCard from './components/AdCard';
import AdDetails from './components/AdDetails';
import AdPostModal from './components/AdPostModal';
import UserDashboard from './components/UserDashboard';
import AdminDashboard from './components/AdminDashboard';
import BlogSection from './components/BlogSection';
import ContactFAQ from './components/ContactFAQ';
import PaymentModal from './components/PaymentModal';
import PrivacyTerms from './components/PrivacyTerms';

import { TANZANIA_LOCATIONS, CATEGORIES } from './utils/locations';
import { User, Ad, Review, Report, Favorite, Message, Payment, BlogPost, Notification, WebsiteSettings } from './types';

export default function App() {
  // Global App States
  const [currentLang, setCurrentLang] = useState<'sw' | 'en'>(() => {
    const saved = localStorage.getItem('matangazo_current_lang');
    if (saved === 'sw' || saved === 'en') {
      return saved;
    }
    return 'sw';
  });
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('matangazo_dark_mode');
    if (saved !== null) {
      return saved === 'true';
    }
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });
  const [currentView, setCurrentView] = useState<string>('home'); // 'home', 'blogs', 'contact', 'dashboard', 'admin'
  const [currentUser, setCurrentUser] = useState<User | null>({
    id: 'usr-admin',
    name: 'Matangazo Center Admin',
    email: 'matangazocenter@gmail.com',
    phone: '0712345678',
    mkoa: 'Dar es Salaam',
    wilaya: 'Kinondoni',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80',
    isVerified: true,
    createdAt: new Date().toISOString(),
    role: 'admin'
  }); // Seeded user to allow smooth, friction-free testing out of the box!

  // Website dynamic settings state
  const [websiteSettings, setWebsiteSettings] = useState<WebsiteSettings>({
    heroTitleSw: 'Soko Lako la Kisasa la Matangazo Tanzania',
    heroTitleEn: 'Your Modern Classifieds Marketplace in Tanzania',
    heroSubtitleSw: 'Nunua na uuze viwanja, magari, nyumba, simu, nguo, samani na kupata ajira kwa urahisi na usalama.',
    heroSubtitleEn: 'Buy and sell plots, vehicles, houses, phones, apparel, furniture, and find jobs instantly.',
    contactPhone: '+255 712 345 678',
    contactEmail: 'support@matangazopoint.co.tz',
    officeLocation: 'Mwenge Coca-Cola Road, Dar es Salaam'
  });

  // Datasets
  const [ads, setAds] = useState<Ad[]>([]);
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [favorites, setFavorites] = useState<string[]>(['ad-1']); // saved ad IDs
  const [usersList, setUsersList] = useState<User[]>([]);

  // Filtering states
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedMkoa, setSelectedMkoa] = useState<string>('');
  const [selectedWilaya, setSelectedWilaya] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [searchHistory, setSearchHistory] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem('matangazo_search_history');
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      console.error('Failed to load search history', e);
      return [];
    }
  });
  const [isSearchFocused, setIsSearchFocused] = useState<boolean>(false);

  const saveSearchQuery = (query: string) => {
    const trimmed = query.trim();
    if (!trimmed) return;

    setSearchHistory(prev => {
      const filtered = prev.filter(q => q.toLowerCase() !== trimmed.toLowerCase());
      const updated = [trimmed, ...filtered].slice(0, 5);
      try {
        localStorage.setItem('matangazo_search_history', JSON.stringify(updated));
      } catch (e) {
        console.error('Failed to save search history', e);
      }
      return updated;
    });
  };

  const clearSearchHistory = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSearchHistory([]);
    try {
      localStorage.removeItem('matangazo_search_history');
    } catch (e) {
      console.error('Failed to clear search history', e);
    }
  };

  const removeSearchQuery = (e: React.MouseEvent, queryToRemove: string) => {
    e.stopPropagation();
    setSearchHistory(prev => {
      const updated = prev.filter(q => q !== queryToRemove);
      try {
        localStorage.setItem('matangazo_search_history', JSON.stringify(updated));
      } catch (e) {
        console.error('Failed to update search history', e);
      }
      return updated;
    });
  };
  const [minPrice, setMinPrice] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [showFilters, setShowFilters] = useState<boolean>(false);

  const [isLocating, setIsLocating] = useState<boolean>(false);

  const handleAutoDetectLocation = () => {
    if (!navigator.geolocation) {
      const errorMsg = currentLang === 'sw' 
        ? 'Kivinjari chako hakiauni utambuzi wa mahali.' 
        : 'Geolocation is not supported by your browser.';
      alert(errorMsg);
      return;
    }

    setIsLocating(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`,
            {
              headers: {
                'Accept-Language': 'en,sw'
              }
            }
          );
          
          if (!response.ok) {
            throw new Error('Reverse geocoding request failed');
          }

          const data = await response.json();
          const address = data.address || {};
          
          const addressValues = [
            address.state,
            address.region,
            address.city,
            address.county,
            address.suburb,
            address.town,
            address.municipality,
            address.city_district,
            address.district
          ].filter(Boolean).map(val => val.toString().toLowerCase());

          let matchedRegion = '';
          let matchedDistrict = '';

          for (const region of TANZANIA_LOCATIONS) {
            const regionNameLower = region.name.toLowerCase();
            const hasRegionMatch = addressValues.some(val => 
              val.includes(regionNameLower) || regionNameLower.includes(val)
            );

            if (hasRegionMatch) {
              matchedRegion = region.name;
              
              for (const dist of region.districts) {
                const distLower = dist.toLowerCase();
                const hasDistrictMatch = addressValues.some(val => 
                  val.includes(distLower) || distLower.includes(val)
                );
                if (hasDistrictMatch) {
                  matchedDistrict = dist;
                  break;
                }
              }
              break;
            }
          }

          if (!matchedRegion) {
            const regionCoords: Record<string, { lat: number; lng: number }> = {
              'Dar es Salaam': { lat: -6.7924, lng: 39.2083 },
              'Arusha': { lat: -3.3731, lng: 36.6853 },
              'Mwanza': { lat: -2.5167, lng: 32.9000 },
              'Dodoma': { lat: -6.1731, lng: 35.7419 },
              'Kilimanjaro': { lat: -3.3349, lng: 37.3404 },
              'Morogoro': { lat: -6.8278, lng: 37.6636 },
              'Mbeya': { lat: -8.9000, lng: 33.4500 },
              'Tanga': { lat: -5.0689, lng: 39.0988 },
              'Iringa': { lat: -7.7700, lng: 35.6900 },
              'Zanzibar': { lat: -6.1659, lng: 39.2026 }
            };

            let closestRegion = '';
            let minDistance = Infinity;

            for (const [rName, coords] of Object.entries(regionCoords)) {
              const dist = Math.pow(latitude - coords.lat, 2) + Math.pow(longitude - coords.lng, 2);
              if (dist < minDistance) {
                minDistance = dist;
                closestRegion = rName;
              }
            }

            if (closestRegion) {
              matchedRegion = closestRegion;
            }
          }

          if (matchedRegion) {
            setSelectedMkoa(matchedRegion);
            if (matchedDistrict) {
              setSelectedWilaya(matchedDistrict);
            } else {
              setSelectedWilaya('');
            }
          } else {
            const failMsg = currentLang === 'sw'
              ? 'Haikuweza kupata mkoa unaolingana nchini Tanzania.'
              : 'Could not find a matching region in Tanzania.';
            alert(failMsg);
          }

        } catch (error) {
          console.error('Reverse geocoding error:', error);
          
          const regionCoords: Record<string, { lat: number; lng: number }> = {
            'Dar es Salaam': { lat: -6.7924, lng: 39.2083 },
            'Arusha': { lat: -3.3731, lng: 36.6853 },
            'Mwanza': { lat: -2.5167, lng: 32.9000 },
            'Dodoma': { lat: -6.1731, lng: 35.7419 },
            'Kilimanjaro': { lat: -3.3349, lng: 37.3404 },
            'Morogoro': { lat: -6.8278, lng: 37.6636 },
            'Mbeya': { lat: -8.9000, lng: 33.4500 },
            'Tanga': { lat: -5.0689, lng: 39.0988 },
            'Iringa': { lat: -7.7700, lng: 35.6900 },
            'Zanzibar': { lat: -6.1659, lng: 39.2026 }
          };

          let closestRegion = '';
          let minDistance = Infinity;

          for (const [rName, coords] of Object.entries(regionCoords)) {
            const dist = Math.pow(latitude - coords.lat, 2) + Math.pow(longitude - coords.lng, 2);
            if (dist < minDistance) {
              minDistance = dist;
              closestRegion = rName;
            }
          }

          if (closestRegion) {
            setSelectedMkoa(closestRegion);
            setSelectedWilaya('');
          } else {
            const failMsg = currentLang === 'sw'
              ? 'Haikuweza kutambua mkoa wako.'
              : 'Could not auto-detect your region.';
            alert(failMsg);
          }
        } finally {
          setIsLocating(false);
        }
      },
      (error) => {
        console.error('Geolocation error:', error);
        setIsLocating(false);
        let errorMsg = '';
        if (error.code === error.PERMISSION_DENIED) {
          errorMsg = currentLang === 'sw'
            ? 'Tafadhali ruhusu ufikiaji wa mahali (location) kwenye kivinjari chako ili kutumia kipengele hiki.'
            : 'Please allow location access in your browser settings to use this feature.';
        } else {
          errorMsg = currentLang === 'sw'
            ? 'Haikuweza kupata mahali ulipo sasa. Tafadhali jaribu tena.'
            : 'Could not retrieve your current location. Please try again.';
        }
        alert(errorMsg);
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 }
    );
  };

  // Active Selected Ad Details View
  const [selectedAd, setSelectedAd] = useState<Ad | null>(null);
  const [selectedAdReviews, setSelectedAdReviews] = useState<Review[]>([]);

  // Modals Visibility
  const [showPostModal, setShowPostModal] = useState<boolean>(false);
  const [showPaymentModal, setShowPaymentModal] = useState<boolean>(false);
  const [paymentTargetAd, setPaymentTargetAd] = useState<Ad | null>(null);
  const [paymentPlanType, setPaymentPlanType] = useState<'premium' | 'sponsored'>('premium');
  
  // Auth Dialog Visibility
  const [showAuthDialog, setShowAuthDialog] = useState<boolean>(false);
  const [authEmail, setAuthEmail] = useState('');
  const [authName, setAuthName] = useState('');
  const [authPhone, setAuthPhone] = useState('');
  const [authMkoa, setAuthMkoa] = useState('Dar es Salaam');
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');

  // Reset auth inputs on modal open/close
  useEffect(() => {
    setAuthPassword('');
    setAuthError('');
  }, [showAuthDialog, authMode]);

  // Email Verification States
  const [showVerificationModal, setShowVerificationModal] = useState<boolean>(false);
  const [verificationInputCode, setVerificationInputCode] = useState<string>('');
  const [verificationError, setVerificationError] = useState<string>('');
  const [verificationSuccessMessage, setVerificationSuccessMessage] = useState<string>('');

  // Load all initial API data
  useEffect(() => {
    fetchAds();
    fetchBlogs();
    fetchAdminStats();
    fetchSettings();
    fetchUsers();
    fetchReviews();

    // Check for shared deep-linked ad in URL query parameters
    const params = new URLSearchParams(window.location.search);
    const adId = params.get('ad') || params.get('adId');
    if (adId) {
      const loadSharedAd = async () => {
        try {
          const res = await fetch(`/api/ads/${adId}`);
          if (res.ok) {
            const data = await res.json();
            setSelectedAd(data.ad);
            setSelectedAdReviews(data.reviews || []);
          }
        } catch (e) {
          console.warn('Failed to load deep linked ad', e);
        }
      };
      loadSharedAd();
    }
  }, []);

  // Listen for system-preference dark mode changes
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    
    const handleChange = (e: MediaQueryListEvent) => {
      setDarkMode(e.matches);
    };

    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handleChange);
    } else {
      mediaQuery.addListener(handleChange);
    }

    return () => {
      if (mediaQuery.removeEventListener) {
        mediaQuery.removeEventListener('change', handleChange);
      } else {
        mediaQuery.removeListener(handleChange);
      }
    };
  }, []);

  // Sync dark mode class and persist user preference in localStorage
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('matangazo_dark_mode', String(darkMode));
  }, [darkMode]);

  // Sync currentLang and persist user preference in localStorage
  useEffect(() => {
    localStorage.setItem('matangazo_current_lang', currentLang);
  }, [currentLang]);

  const fetchSettings = async () => {
    try {
      const res = await fetch('/api/settings');
      if (res.ok) {
        const data = await res.json();
        if (data) setWebsiteSettings(data);
      }
    } catch (e) {
      console.warn(e);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await fetch('/api/admin/users');
      if (res.ok) {
        const data = await res.json();
        setUsersList(data);
      }
    } catch (e) {
      console.warn(e);
    }
  };

  const fetchAds = async () => {
    try {
      const res = await fetch('/api/ads');
      if (res.ok) {
        const data = await res.json();
        setAds(data);
      }
    } catch (e) {
      console.warn('Backend offline, using fallback in-memory matching');
    }
  };

  const fetchReviews = async () => {
    try {
      const res = await fetch('/api/reviews');
      if (res.ok) {
        const data = await res.json();
        setReviews(data);
      }
    } catch (e) {
      console.warn(e);
    }
  };

  const fetchBlogs = async () => {
    try {
      const res = await fetch('/api/blogs');
      if (res.ok) {
        const data = await res.json();
        setBlogs(data);
      }
    } catch (e) {
      console.warn(e);
    }
  };

  const fetchAdminStats = async () => {
    try {
      const res = await fetch('/api/admin/stats');
      if (res.ok) {
        const data = await res.json();
        setPayments(data.recentPayments || []);
        setReports(data.reports || []);
      }
    } catch (e) {
      console.warn(e);
    }
  };

  const handleSelectAd = async (ad: Ad) => {
    try {
      const res = await fetch(`/api/ads/${ad.id}`);
      if (res.ok) {
        const data = await res.json();
        setSelectedAd(data.ad);
        setSelectedAdReviews(data.reviews);
        // Refresh global list views count
        fetchAds();
      } else {
        setSelectedAd(ad);
        setSelectedAdReviews([]);
      }
    } catch (e) {
      setSelectedAd(ad);
      setSelectedAdReviews([]);
    }
  };

  const handlePostAdSubmit = async (adData: any) => {
    try {
      const res = await fetch('/api/ads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(adData)
      });
      if (res.ok) {
        setShowPostModal(false);
        fetchAds();
        // Generate automatic push notification
        const pushNotif: Notification = {
          id: `not-${Math.random().toString()}`,
          userId: currentUser?.id || '',
          titleEn: adData.isPremium ? 'Premium VIP Ad Posted!' : 'Ad Posted Successfully!',
          titleSw: adData.isPremium ? 'Tangazo la VIP Limewekwa!' : 'Tangazo Limewekwa Kikamilifu!',
          messageEn: adData.isPremium
            ? 'Your premium VIP ad is now live at the top of Matangazo Center! Our moderators are verifying your payment.'
            : 'Your ad is now live on Matangazo Center! Boost it to VIP to get more views.',
          messageSw: adData.isPremium
            ? 'Tangazo lako la VIP sasa liko hewani mwanzo kabisa! Wasimamizi wanahakiki muamala wako hivi sasa.'
            : 'Tangazo lako lipo hewani sasa! Lipandishe kuwa VIP ili upate wateja haraka.',
          createdAt: new Date().toISOString(),
          read: false
        };
        setNotifications(prev => [pushNotif, ...prev]);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handlePromoteAdTrigger = (ad: Ad, planType: 'premium' | 'sponsored') => {
    setPaymentTargetAd(ad);
    setPaymentPlanType(planType);
    setShowPaymentModal(true);
  };

  const handlePaymentSuccess = async (paymentDetails: any) => {
    try {
      const res = await fetch('/api/payments/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser?.id,
          adId: paymentTargetAd?.id,
          amount: paymentDetails.amount,
          phone: paymentDetails.phoneNumber,
          provider: paymentDetails.provider,
          planType: paymentDetails.planType
        })
      });
      if (res.ok) {
        setShowPaymentModal(false);
        setPaymentTargetAd(null);
        fetchAds();
        fetchAdminStats();
        // Add local notification
        const pushNotif: Notification = {
          id: `not-${Math.random().toString()}`,
          userId: currentUser?.id || '',
          titleEn: 'Ad Promoted!',
          titleSw: 'Tangazo Limeratibiwa!',
          messageEn: 'Your payment was confirmed. Your listing is now highlighted.',
          messageSw: 'Malipo yamethibitishwa. Tangazo lako sasa limewekwa sehemu ya VIP.',
          createdAt: new Date().toISOString(),
          read: false
        };
        setNotifications(prev => [pushNotif, ...prev]);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteAd = async (adId: string) => {
    try {
      const res = await fetch(`/api/ads/${adId}`, { method: 'DELETE' });
      if (res.ok) {
        fetchAds();
        setSelectedAd(null);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpdateAd = async (adId: string, updatedFields: any) => {
    try {
      const res = await fetch(`/api/ads/${adId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedFields)
      });
      if (res.ok) {
        fetchAds();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpdateUserRole = async (userId: string, role: 'admin' | 'user') => {
    try {
      const res = await fetch(`/api/users/${userId}/role`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role })
      });
      if (res.ok) {
        fetchUsers();
        if (currentUser && currentUser.id === userId) {
          setCurrentUser(prev => prev ? { ...prev, role } : null);
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleToggleUserVerification = async (userId: string, isVerified: boolean) => {
    try {
      const res = await fetch(`/api/users/${userId}/verify`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isVerified })
      });
      if (res.ok) {
        fetchUsers();
        fetchAds();
        if (currentUser && currentUser.id === userId) {
          setCurrentUser(prev => prev ? { ...prev, isVerified } : null);
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleCreateBlog = async (blogData: any) => {
    try {
      const res = await fetch('/api/blogs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(blogData)
      });
      if (res.ok) {
        fetchBlogs();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpdateBlog = async (blogId: string, blogData: any) => {
    try {
      const res = await fetch(`/api/blogs/${blogId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(blogData)
      });
      if (res.ok) {
        fetchBlogs();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteBlog = async (blogId: string) => {
    try {
      const res = await fetch(`/api/blogs/${blogId}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        fetchBlogs();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpdateSettings = async (settingsData: any) => {
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settingsData)
      });
      if (res.ok) {
        const data = await res.json();
        setWebsiteSettings(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddReview = async (adId: string, rating: number, comment: string) => {
    try {
      const res = await fetch(`/api/ads/${adId}/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reviewerName: currentUser?.name || 'Mteja Swali',
          rating,
          comment
        })
      });
      if (res.ok) {
        const data = await res.json();
        setSelectedAdReviews(prev => [data.review, ...prev]);
        fetchAds();
        fetchReviews();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleReportAdSubmit = async (adId: string, name: string, phone: string, reason: string) => {
    try {
      const res = await fetch(`/api/ads/${adId}/report`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reporterName: name, reporterPhone: phone, reason })
      });
      if (res.ok) {
        fetchAdminStats();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleResolveReport = async (reportId: string) => {
    try {
      const res = await fetch(`/api/admin/reports/${reportId}/resolve`, { method: 'POST' });
      if (res.ok) {
        fetchAdminStats();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleToggleAdPremium = async (adId: string, type: 'premium' | 'sponsored') => {
    try {
      const ad = ads.find(a => a.id === adId);
      if (!ad) return;
      const updatedVal = type === 'premium' ? !ad.isPremium : !ad.isSponsored;
      
      const res = await fetch(`/api/ads/${adId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          [type === 'premium' ? 'isPremium' : 'isSponsored']: updatedVal
        })
      });
      if (res.ok) {
        fetchAds();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleToggleFavorite = (adId: string) => {
    setFavorites(prev => {
      if (prev.includes(adId)) {
        return prev.filter(id => id !== adId);
      } else {
        return [...prev, adId];
      }
    });
  };

  const handleUserVerificationRequest = async (userId: string) => {
    try {
      const res = await fetch(`/api/users/${userId}/verify-request`, { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setCurrentUser(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpdateAvatar = async (userId: string, avatarUrl: string) => {
    try {
      const res = await fetch(`/api/users/${userId}/avatar`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ avatar: avatarUrl })
      });
      if (res.ok) {
        const data = await res.json();
        setCurrentUser(data);
        fetchUsers();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleOpenPostAd = () => {
    if (!currentUser) {
      setAuthMode('login');
      setShowAuthDialog(true);
      return;
    }
    if (currentUser.emailVerified === false) {
      setShowVerificationModal(true);
      return;
    }
    setShowPostModal(true);
  };

  const handleVerifyEmail = async (code: string) => {
    if (!currentUser) return;
    try {
      const res = await fetch(`/api/users/${currentUser.id}/verify-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code })
      });
      if (res.ok) {
        const updatedUser = await res.json();
        setCurrentUser(updatedUser);
        setVerificationSuccessMessage(currentLang === 'sw' ? 'Mpongezi! Akaunti yako imethibitishwa kikamilifu.' : 'Congratulations! Your account has been verified successfully.');
        setVerificationError('');
        setTimeout(() => {
          setShowVerificationModal(false);
          setVerificationSuccessMessage('');
          setVerificationInputCode('');
        }, 2000);
      } else {
        const errData = await res.json();
        setVerificationError(errData.error || (currentLang === 'sw' ? 'Kodi sio sahihi.' : 'Invalid code.'));
      }
    } catch (e) {
      console.error(e);
      setVerificationError(currentLang === 'sw' ? 'Imefeli kuunganisha.' : 'Failed to connect.');
    }
  };

  const handleResendVerification = async () => {
    if (!currentUser) return;
    try {
      const res = await fetch(`/api/users/${currentUser.id}/resend-code`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      if (res.ok) {
        const updatedUser = await res.json();
        setCurrentUser(updatedUser);
        setVerificationError('');
        alert(currentLang === 'sw' ? `Kodi mpya imetumwa kwenye barua pepe: ${updatedUser.emailVerificationCode}` : `New code sent to email: ${updatedUser.emailVerificationCode}`);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authEmail || !authPassword) {
      setAuthError(currentLang === 'sw' ? 'Tafadhali jaza barua pepe na nenosiri.' : 'Please enter email and password.');
      return;
    }

    try {
      setAuthError('');
      const endpoint = authMode === 'login' ? '/api/users/login' : '/api/users/register';
      const body = authMode === 'login' 
        ? { email: authEmail, password: authPassword }
        : { name: authName, email: authEmail, phone: authPhone, mkoa: authMkoa, wilaya: 'Kinondoni', password: authPassword };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      if (res.ok) {
        const user = await res.json();
        setCurrentUser(user);
        setShowAuthDialog(false);
        setAuthEmail('');
        setAuthName('');
        setAuthPhone('');
        setAuthPassword('');
        setAuthError('');

        if (user.emailVerified === false) {
          setShowVerificationModal(true);
        }
      } else {
        const errData = await res.json();
        setAuthError(errData.error || (currentLang === 'sw' ? 'Kuna hitilafu imetokea.' : 'An error occurred.'));
      }
    } catch (e) {
      console.error(e);
      setAuthError(currentLang === 'sw' ? 'Imeshindwa kuunganisha kwenye seva.' : 'Could not connect to the server.');
    }
  };

  const handleTriggerClick = async (adId: string, type: 'whatsapp' | 'call') => {
    try {
      await fetch(`/api/ads/${adId}/click`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type })
      });
    } catch (e) {
      console.error(e);
    }
  };

  // Filtration logic
  const filteredAds = ads.filter(ad => {
    const matchesCat = !selectedCategory || ad.category === selectedCategory;
    const matchesMkoa = !selectedMkoa || ad.mkoa.toLowerCase() === selectedMkoa.toLowerCase();
    const matchesWilaya = !selectedWilaya || ad.wilaya.toLowerCase() === selectedWilaya.toLowerCase();
    const matchesPriceMin = !minPrice || ad.price >= Number(minPrice);
    const matchesPriceMax = !maxPrice || ad.price <= Number(maxPrice);
    const matchesSearch = !searchTerm || 
      ad.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
      ad.description.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesCat && matchesMkoa && matchesWilaya && matchesPriceMin && matchesPriceMax && matchesSearch;
  });

  const premiumVIPAds = filteredAds.filter(ad => ad.isPremium);
  const normalAds = filteredAds.filter(ad => !ad.isPremium);

  // Clear filters
  const handleClearFilters = () => {
    setSelectedCategory('');
    setSelectedMkoa('');
    setSelectedWilaya('');
    setMinPrice('');
    setMaxPrice('');
    setSearchTerm('');
  };

  // Computed dynamic page titles & descriptions for better SEO and dynamic indexability
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-TZ', { style: 'decimal' }).format(price);
  };

  const getPageMeta = () => {
    if (selectedAd) {
      const priceText = formatPrice(selectedAd.price);
      const title = `${selectedAd.title} - TSh ${priceText} | ${selectedAd.category} | Matangazo Center`;
      const description = selectedAd.description.length > 160 
        ? `${selectedAd.description.substring(0, 157)}...` 
        : selectedAd.description;
      const imageUrl = selectedAd.image || "https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?auto=format&fit=crop&w=1200&h=630&q=80";
      return { title, description, imageUrl, type: 'article' };
    }

    if (currentView === 'blogs') {
      const title = currentLang === 'sw' 
        ? "Makala na Habari za Soko - Matangazo Center" 
        : "Market Blog & Insights - Matangazo Center";
      const description = currentLang === 'sw'
        ? "Soma makala na mwongozo wa kufanya biashara, kuuza na kununua magari, viwanja na huduma nchini Tanzania."
        : "Read insights and guides on trading, buying, and selling vehicles, plots, and services in Tanzania.";
      return { 
        title, 
        description, 
        imageUrl: "https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=1200&h=630&q=80",
        type: 'website'
      };
    }

    if (currentView === 'contact') {
      const title = currentLang === 'sw'
        ? "Maswali ya Mara kwa Mara na Mawasiliano - Matangazo Center"
        : "FAQs & Support - Matangazo Center";
      const description = currentLang === 'sw'
        ? "Wasiliana nasi au upate majibu ya maswali ya mara kwa mara kuhusu jinsi ya kutangaza and kuuza bidhaa zako."
        : "Contact us or find answers to frequently asked questions about advertising and selling your items.";
      return { 
        title, 
        description, 
        imageUrl: "https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?auto=format&fit=crop&w=1200&h=630&q=80",
        type: 'website'
      };
    }

    if (currentView === 'dashboard') {
      const title = currentLang === 'sw'
        ? "Dawati Langu la Mtumiaji - Matangazo Center"
        : "My User Dashboard - Matangazo Center";
      const description = "Dhibiti matangazo yako ya magari, viwanja, bidhaa na huduma kwa ufanisi zaidi kwenye soko la Matangazo Center.";
      return { 
        title, 
        description, 
        imageUrl: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&h=630&q=80",
        type: 'website'
      };
    }

    if (currentView === 'admin') {
      const title = currentLang === 'sw'
        ? "Dawati la Usimamizi (Admin) - Matangazo Center"
        : "Admin Management Console - Matangazo Center";
      const description = "Sura ya dhibiti ya wasimamizi wa soko la Matangazo Center.";
      return { 
        title, 
        description, 
        imageUrl: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&h=630&q=80",
        type: 'website'
      };
    }

    // Default Home view
    const title = currentLang === 'sw'
      ? `${websiteSettings.heroTitleSw} | Matangazo Center`
      : `${websiteSettings.heroTitleEn} | Matangazo Center`;
    const description = currentLang === 'sw'
      ? websiteSettings.heroSubtitleSw
      : websiteSettings.heroSubtitleEn;
    return { 
      title, 
      description, 
      imageUrl: "https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?auto=format&fit=crop&w=1200&h=630&q=80",
      type: 'website'
    };
  };

  const meta = getPageMeta();

  return (
    <HelmetProvider>
      <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 transition-colors duration-200 font-sans pb-16">
        <Helmet>
          <title>{meta.title}</title>
          <meta name="description" content={meta.description} />
          
          {/* Open Graph / Facebook */}
          <meta property="og:type" content={meta.type} />
          <meta property="og:title" content={meta.title} />
          <meta property="og:description" content={meta.description} />
          <meta property="og:image" content={meta.imageUrl} />
          
          {/* Twitter */}
          <meta name="twitter:title" content={meta.title} />
          <meta name="twitter:description" content={meta.description} />
          <meta name="twitter:image" content={meta.imageUrl} />
        </Helmet>
      
      {/* Navigation header */}
      <Navbar
        currentLang={currentLang}
        setCurrentLang={setCurrentLang}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        currentUser={currentUser}
        setCurrentUser={setCurrentUser}
        notifications={notifications}
        setNotifications={setNotifications}
        onNavigate={(view) => {
          setSelectedAd(null);
          setCurrentView(view);
        }}
        currentView={currentView}
        onOpenPostAd={handleOpenPostAd}
        onOpenAuth={(mode, emailPreset) => {
          setAuthMode(mode || 'login');
          setAuthEmail(emailPreset || '');
          setShowAuthDialog(true);
        }}
      />

      {/* Main Area */}
      <main className="flex-1">

        {/* View Details Area */}
        {selectedAd ? (
          <AdDetails
            ad={ads.find(a => a.id === selectedAd.id) || selectedAd}
            reviews={selectedAdReviews}
            currentLang={currentLang}
            currentUser={currentUser}
            onBack={() => setSelectedAd(null)}
            onAddReview={handleAddReview}
            onReportAd={handleReportAdSubmit}
            onTriggerCallClick={(id) => handleTriggerClick(id, 'call')}
            onTriggerWhatsappClick={(id) => handleTriggerClick(id, 'whatsapp')}
            allAds={ads}
            onUpdateAd={handleUpdateAd}
          />
        ) : (
          <>
            {/* View routing logic */}
            {currentView === 'blogs' && <BlogSection currentLang={currentLang} blogs={blogs} />}
            {currentView === 'contact' && <ContactFAQ currentLang={currentLang} websiteSettings={websiteSettings} />}
            {currentView === 'privacy' && (
              <PrivacyTerms
                currentLang={currentLang}
                defaultTab="privacy"
                onBackToHome={() => setCurrentView('home')}
              />
            )}
            {currentView === 'terms' && (
              <PrivacyTerms
                currentLang={currentLang}
                defaultTab="terms"
                onBackToHome={() => setCurrentView('home')}
              />
            )}
            {currentView === 'dashboard' && currentUser && (
              <UserDashboard
                currentLang={currentLang}
                currentUser={currentUser}
                onNavigate={(view) => setCurrentView(view)}
                userAds={ads.filter(a => a.sellerId === currentUser.id)}
                favorites={ads.filter(a => favorites.includes(a.id))}
                payments={payments.filter(p => p.userId === currentUser.id)}
                notifications={notifications}
                onDeleteAd={handleDeleteAd}
                onPromoteAd={handlePromoteAdTrigger}
                onRequestVerification={handleUserVerificationRequest}
                onUpdateAd={handleUpdateAd}
                onUpdateAvatar={(avatarUrl) => handleUpdateAvatar(currentUser.id, avatarUrl)}
                onOpenVerification={() => setShowVerificationModal(true)}
              />
            )}
            {currentView === 'admin' && currentUser?.role === 'admin' && (
              <AdminDashboard
                currentLang={currentLang}
                currentUser={currentUser}
                allAds={ads}
                allUsers={usersList.length > 0 ? usersList : [currentUser]}
                allReports={reports}
                payments={payments}
                allBlogs={blogs}
                websiteSettings={websiteSettings}
                onDeleteAd={handleDeleteAd}
                onResolveReport={handleResolveReport}
                onToggleAdPremium={handleToggleAdPremium}
                onUpdateAd={handleUpdateAd}
                onUpdateUserRole={handleUpdateUserRole}
                onToggleUserVerification={handleToggleUserVerification}
                onCreateBlog={handleCreateBlog}
                onUpdateBlog={handleUpdateBlog}
                onDeleteBlog={handleDeleteBlog}
                onUpdateSettings={handleUpdateSettings}
                onUpdateAvatar={(avatarUrl) => handleUpdateAvatar(currentUser.id, avatarUrl)}
              />
            )}

            {currentView === 'home' && (
              <div className="space-y-8 pb-12">
                
                {/* Hero section */}
                <div className="bg-gradient-to-br from-red-600 via-red-700 to-red-800 dark:from-red-950 dark:via-gray-900 dark:to-gray-950 text-white py-14 px-4 sm:px-6 lg:px-8 text-center relative overflow-hidden shadow-lg transition duration-200">
                  <div className="absolute inset-0 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:24px_24px] opacity-10" />
                  
                  <div className="max-w-4xl mx-auto space-y-4 relative z-10">
                    <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
                      {currentLang === 'sw' 
                        ? (websiteSettings?.heroTitleSw || 'Soko Lako la Kisasa la Matangazo Tanzania') 
                        : (websiteSettings?.heroTitleEn || 'Your Modern Classifieds Marketplace in Tanzania')}
                    </h1>
                    <p className="text-sm sm:text-base text-red-100 dark:text-gray-400 font-semibold max-w-2xl mx-auto">
                      {currentLang === 'sw'
                        ? (websiteSettings?.heroSubtitleSw || 'Nunua na uuze viwanja, magari, nyumba, simu, nguo, samani na kupata ajira kwa urahisi na usalama.')
                        : (websiteSettings?.heroSubtitleEn || 'Buy and sell plots, vehicles, houses, phones, apparel, furniture, and find jobs instantly.')}
                    </p>

                    {/* Integrated search panel */}
                    <div className="bg-white dark:bg-gray-850 p-3 sm:p-4 rounded-2xl shadow-2xl max-w-3xl mx-auto text-gray-850 mt-8 border border-white/10 flex flex-col gap-3">
                      
                      {/* Search Bar */}
                      <div className="relative flex items-center bg-gray-50 dark:bg-gray-800 border border-gray-150 dark:border-gray-700 rounded-xl px-4 py-2.5">
                        <Search className="text-gray-400 mr-2.5 shrink-0" size={18} />
                        <input
                          type="text"
                          placeholder={currentLang === 'sw' ? 'Unatafuta nini leo? (mfano: Toyota IST, iPhone)' : 'What are you searching for? (e.g., Toyota IST, iPhone)'}
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          onFocus={() => setIsSearchFocused(true)}
                          onBlur={() => {
                            // Delay slightly to allow onMouseDown events on recommendations to fire
                            setTimeout(() => setIsSearchFocused(false), 200);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              saveSearchQuery(searchTerm);
                            }
                          }}
                          className="w-full bg-transparent border-0 text-xs text-gray-800 dark:text-gray-150 focus:ring-0 focus:outline-hidden"
                        />

                        {/* Clickable Search History Dropdown (Above Search Bar) */}
                        {isSearchFocused && searchHistory.length > 0 && (
                          <div className="absolute bottom-full left-0 right-0 mb-2 bg-white dark:bg-gray-800 border border-gray-150 dark:border-gray-700 rounded-xl shadow-xl z-30 overflow-hidden text-left py-2.5 animate-in fade-in-50 slide-in-from-bottom-2 duration-150">
                            <div className="flex items-center justify-between px-3.5 pb-2 border-b border-gray-100 dark:border-gray-700/50">
                              <span className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
                                <History size={12} className="text-gray-400" />
                                {currentLang === 'sw' ? 'Historia ya Utafutaji' : 'Recent Searches'}
                              </span>
                              <button
                                onMouseDown={(e) => {
                                  e.preventDefault();
                                  clearSearchHistory(e);
                                }}
                                className="text-[9px] font-bold text-red-500 hover:text-red-600 uppercase tracking-wider flex items-center gap-1 cursor-pointer transition-colors"
                              >
                                <Trash2 size={10} />
                                {currentLang === 'sw' ? 'Futa Yote' : 'Clear All'}
                              </button>
                            </div>
                            <div className="divide-y divide-gray-50 dark:divide-gray-800 max-h-48 overflow-y-auto">
                              {searchHistory.map((query, index) => (
                                <div
                                  key={index}
                                  onMouseDown={(e) => {
                                    e.preventDefault();
                                    setSearchTerm(query);
                                    saveSearchQuery(query); // update/bump to top of history
                                    setIsSearchFocused(false);
                                  }}
                                  className="flex items-center justify-between px-3.5 py-2 hover:bg-gray-50 dark:hover:bg-gray-750 cursor-pointer transition-colors duration-100 group"
                                >
                                  <span className="text-xs font-bold text-gray-700 dark:text-gray-300 flex items-center gap-2 group-hover:text-red-500 transition-colors">
                                    <Clock size={12} className="text-gray-400 group-hover:text-red-400" />
                                    {query}
                                  </span>
                                  <button
                                    onMouseDown={(e) => {
                                      e.preventDefault();
                                      removeSearchQuery(e, query);
                                    }}
                                    className="p-1 rounded-sm text-gray-400 hover:text-red-500 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
                                  >
                                    <X size={12} />
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Dropdown Filters */}
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                        
                        {/* Category Dropdown */}
                        <select
                          value={selectedCategory}
                          onChange={(e) => setSelectedCategory(e.target.value)}
                          className="bg-gray-50 dark:bg-gray-800 border border-gray-150 dark:border-gray-700 rounded-xl px-3 py-2.5 text-[11px] font-bold text-gray-600 dark:text-gray-300 focus:ring-1 focus:ring-red-500"
                        >
                          <option value="">📂 {currentLang === 'sw' ? 'Makundi Yote' : 'All Categories'}</option>
                          {CATEGORIES.map(cat => (
                            <option key={cat.value} value={cat.value}>
                              {cat.icon} {currentLang === 'sw' ? cat.nameSw : cat.nameEn}
                            </option>
                          ))}
                        </select>
                        
                        {/* Auto-detect Location Button */}
                        <button
                          type="button"
                          onClick={handleAutoDetectLocation}
                          disabled={isLocating}
                          className="col-span-2 sm:col-span-1 bg-red-50/60 dark:bg-red-950/20 hover:bg-red-100/80 dark:hover:bg-red-950/40 border border-red-150 dark:border-red-900/30 rounded-xl text-[11px] font-bold text-red-600 dark:text-red-400 flex items-center justify-center gap-1.5 transition disabled:opacity-50 py-2.5 cursor-pointer order-last sm:order-none"
                        >
                          <Locate size={14} className={isLocating ? 'animate-spin text-red-500' : 'text-red-500'} />
                          {isLocating 
                            ? (currentLang === 'sw' ? 'Inatafuta...' : 'Locating...') 
                            : (currentLang === 'sw' ? 'Nitambue Nilipo' : 'Auto-Detect')}
                        </button>

                        {/* Region Dropdown */}
                        <select
                          value={selectedMkoa}
                          onChange={(e) => {
                            setSelectedMkoa(e.target.value);
                            setSelectedWilaya('');
                          }}
                          className="bg-gray-50 dark:bg-gray-800 border border-gray-150 dark:border-gray-700 rounded-xl px-3 py-2.5 text-[11px] font-bold text-gray-600 dark:text-gray-300 focus:ring-1 focus:ring-red-500"
                        >
                          <option value="">📍 {currentLang === 'sw' ? 'Mikoa Yote' : 'All Regions'}</option>
                          {TANZANIA_LOCATIONS.map(loc => (
                            <option key={loc.name} value={loc.name}>{loc.name}</option>
                          ))}
                        </select>

                        {/* District Dropdown (Conditional) */}
                        <select
                          value={selectedWilaya}
                          onChange={(e) => setSelectedWilaya(e.target.value)}
                          disabled={!selectedMkoa}
                          className="bg-gray-50 dark:bg-gray-800 border border-gray-150 dark:border-gray-700 rounded-xl px-3 py-2.5 text-[11px] font-bold text-gray-600 dark:text-gray-300 focus:ring-1 focus:ring-red-500 disabled:opacity-50"
                        >
                          <option value="">🗺️ {currentLang === 'sw' ? 'Wilaya Zote' : 'All Districts'}</option>
                          {selectedMkoa && TANZANIA_LOCATIONS.find(loc => loc.name === selectedMkoa)?.districts.map(dist => (
                            <option key={dist} value={dist}>{dist}</option>
                          ))}
                        </select>

                        {/* Filters Drawer Toggle */}
                        <button
                          onClick={() => setShowFilters(!showFilters)}
                          className="bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 border border-gray-150 dark:border-gray-700 rounded-xl text-[11px] font-black text-red-600 dark:text-red-400 flex items-center justify-center gap-1 transition"
                        >
                          <SlidersHorizontal size={14} />
                          {currentLang === 'sw' ? 'Kuchuja Bei' : 'Price Filter'}
                        </button>
                      </div>

                      {/* Advanced price filters */}
                      {showFilters && (
                        <div className="grid grid-cols-2 gap-3 pt-2 animate-in slide-in-from-top-2 duration-150 text-left">
                          <div className="space-y-1">
                            <span className="text-[9px] font-black text-gray-400 uppercase tracking-wider">{currentLang === 'sw' ? 'Bei ya Chini (TZS)' : 'Min Price (TZS)'}</span>
                            <input
                              type="number"
                              placeholder="Min"
                              value={minPrice}
                              onChange={(e) => setMinPrice(e.target.value)}
                              className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-150 dark:border-gray-700 rounded-xl px-3 py-2 text-xs text-gray-850 dark:text-gray-150"
                            />
                          </div>
                          <div className="space-y-1">
                            <span className="text-[9px] font-black text-gray-400 uppercase tracking-wider">{currentLang === 'sw' ? 'Bei ya Juu (TZS)' : 'Max Price (TZS)'}</span>
                            <input
                              type="number"
                              placeholder="Max"
                              value={maxPrice}
                              onChange={(e) => setMaxPrice(e.target.value)}
                              className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-150 dark:border-gray-700 rounded-xl px-3 py-2 text-xs text-gray-850 dark:text-gray-150"
                            />
                          </div>
                        </div>
                      )}

                      {(selectedCategory || selectedMkoa || searchTerm || minPrice || maxPrice) && (
                        <button
                          onClick={handleClearFilters}
                          className="text-[10px] font-bold text-red-500 underline text-right hover:text-red-600 self-end pr-1 mt-1"
                        >
                          {currentLang === 'sw' ? 'Futa vichujio vyote' : 'Clear all filters'}
                        </button>
                      )}

                    </div>

                  </div>
                </div>

                {/* Categories badges carousel */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="flex gap-2.5 overflow-x-auto pb-2 scrollbar-none">
                    <button
                      onClick={() => setSelectedCategory('')}
                      className={`px-4.5 py-2.5 rounded-xl text-xs font-bold shrink-0 transition flex items-center gap-1.5 border ${
                        selectedCategory === '' 
                          ? 'bg-red-650 text-white border-red-650 shadow-md font-black' 
                          : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-800 hover:bg-gray-50'
                      }`}
                    >
                      <span>✨</span>
                      <span>{currentLang === 'sw' ? 'Vyote' : 'All Items'}</span>
                    </button>

                    {CATEGORIES.map(cat => (
                      <button
                        key={cat.value}
                        onClick={() => setSelectedCategory(cat.value)}
                        className={`px-4.5 py-2.5 rounded-xl text-xs font-bold shrink-0 transition flex items-center gap-1.5 border ${
                          selectedCategory === cat.value
                            ? 'bg-red-650 text-white border-red-650 shadow-md font-black'
                            : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-800 hover:bg-gray-50'
                        }`}
                      >
                        <span>{cat.icon}</span>
                        <span>{currentLang === 'sw' ? cat.nameSw : cat.nameEn}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* VIP Premium Listings showcase */}
                {premiumVIPAds.length > 0 && (
                  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
                    <div className="flex justify-between items-center text-left">
                      <div>
                        <h3 className="text-sm font-black text-gray-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                          <Sparkles className="text-yellow-500 fill-yellow-500 animate-pulse" size={16} />
                          {currentLang === 'sw' ? 'Matangazo ya VIP Premium' : 'VIP Featured Listings'}
                        </h3>
                        <p className="text-[11px] text-gray-400 font-semibold">
                          {currentLang === 'sw' ? 'Matangazo haya yamethibitishwa na yanatazamwa zaidi.' : 'Promoted verified listings sits at the top of results.'}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                      {premiumVIPAds.map(ad => (
                        <AdCard
                          key={ad.id}
                          ad={ad}
                          currentLang={currentLang}
                          onSelect={handleSelectAd}
                          isFavorite={favorites.includes(ad.id)}
                          onToggleFavorite={handleToggleFavorite}
                          allReviews={reviews}
                          allAds={ads}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Normal listings list */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
                  <div className="flex justify-between items-center text-left">
                    <div>
                      <h3 className="text-sm font-black text-gray-900 dark:text-white uppercase tracking-wider">
                        {currentLang === 'sw' ? 'Matangazo Mapya' : 'Recent Listings'}
                      </h3>
                      <p className="text-[11px] text-gray-400 font-semibold">
                        {currentLang === 'sw' ? 'Matangazo mapya yaliyowekwa hivi karibuni.' : 'Explore standard listings added to the point.'}
                      </p>
                    </div>
                  </div>

                  {normalAds.length === 0 && premiumVIPAds.length === 0 ? (
                    <div className="bg-white dark:bg-gray-850 rounded-2xl border border-dashed border-gray-200 dark:border-gray-800 p-12 text-center text-gray-400">
                      <Search size={48} className="mx-auto mb-3" />
                      <p className="text-sm font-semibold">{currentLang === 'sw' ? 'Hakuna matokeo yaliyopatikana.' : 'No results found matching your search.'}</p>
                      <button
                        onClick={handleClearFilters}
                        className="text-xs text-red-500 font-bold underline mt-2"
                      >
                        {currentLang === 'sw' ? 'Futa vichujio uanze upya' : 'Clear filters and start over'}
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                      {normalAds.map(ad => (
                        <AdCard
                          key={ad.id}
                          ad={ad}
                          currentLang={currentLang}
                          onSelect={handleSelectAd}
                          isFavorite={favorites.includes(ad.id)}
                          onToggleFavorite={handleToggleFavorite}
                          allReviews={reviews}
                          allAds={ads}
                        />
                      ))}
                    </div>
                  )}
                </div>

              </div>
            )}

          </>
        )}

      </main>

      {/* Footer Area */}
      <Footer currentLang={currentLang} websiteSettings={websiteSettings} onNavigate={(view) => {
        setSelectedAd(null);
        setCurrentView(view);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }} />

      {/* MODAL: Post New Ad */}
      {showPostModal && currentUser && (
        <AdPostModal
          currentLang={currentLang}
          currentUser={currentUser}
          onClose={() => setShowPostModal(false)}
          onSubmit={handlePostAdSubmit}
        />
      )}

      {/* MODAL: Payment Simulation Checkout */}
      {showPaymentModal && paymentTargetAd && (
        <PaymentModal
          currentLang={currentLang}
          adId={paymentTargetAd.id}
          adTitle={paymentTargetAd.title}
          amount={paymentPlanType === 'premium' ? 15000 : 8000} // TZS prices
          planType={paymentPlanType}
          onClose={() => {
            setShowPaymentModal(false);
            setPaymentTargetAd(null);
          }}
          onSuccess={handlePaymentSuccess}
        />
      )}

      {/* MODAL: User Auth dialog */}
      {showAuthDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <form 
            onSubmit={handleAuthSubmit}
            className="w-full max-w-sm bg-white dark:bg-gray-850 rounded-2xl p-6 shadow-2xl border border-gray-150 dark:border-gray-800 text-gray-850 dark:text-gray-100 text-left"
          >
            <div className="flex justify-between items-center mb-4 pb-2 border-b border-gray-100 dark:border-gray-800">
              <h3 className="font-extrabold text-xs uppercase tracking-wider text-red-600">
                {authMode === 'login' 
                  ? (currentLang === 'sw' ? 'Ingia Kwenye Akaunti' : 'Secure Login') 
                  : (currentLang === 'sw' ? 'Jisajili Akaunti Mpya' : 'Create Merchant Account')}
              </h3>
              <button 
                type="button" 
                onClick={() => setShowAuthDialog(false)}
                className="text-gray-400 hover:text-red-500"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4">
              
              {authMode === 'register' && (
                <>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{currentLang === 'sw' ? 'Jina Kamili' : 'Full Name'}</label>
                    <input
                      type="text"
                      required
                      placeholder="Joseph Swai"
                      value={authName}
                      onChange={(e) => setAuthName(e.target.value)}
                      className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-750 rounded-xl px-4 py-3 text-xs"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{currentLang === 'sw' ? 'Namba ya Simu' : 'Phone Number'}</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g., 0712345678"
                      value={authPhone}
                      onChange={(e) => setAuthPhone(e.target.value)}
                      className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-750 rounded-xl px-4 py-3 text-xs"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{currentLang === 'sw' ? 'Mkoa Wako' : 'Your Region'}</label>
                    <select
                      value={authMkoa}
                      onChange={(e) => setAuthMkoa(e.target.value)}
                      className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-750 rounded-xl px-4 py-3 text-xs focus:ring-2 focus:ring-red-500"
                    >
                      {TANZANIA_LOCATIONS.map(loc => (
                        <option key={loc.name} value={loc.name}>{loc.name}</option>
                      ))}
                    </select>
                  </div>
                </>
              )}

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{currentLang === 'sw' ? 'Barua Pepe / Email' : 'Email Address'}</label>
                <input
                  type="email"
                  required
                  placeholder="name@email.com"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-750 rounded-xl px-4 py-3 text-xs focus:ring-2 focus:ring-red-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                  {currentLang === 'sw' ? 'Nenosiri' : 'Password'}
                </label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-750 rounded-xl px-4 py-3 text-xs focus:ring-2 focus:ring-red-500"
                />
              </div>

              {authError && (
                <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/40 text-xs font-semibold leading-relaxed">
                  {authError}
                </div>
              )}

              <button
                type="submit"
                className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-xl text-xs shadow-lg transition mt-2"
              >
                {authMode === 'login' 
                  ? (currentLang === 'sw' ? 'Ingia Sasa' : 'Login') 
                  : (currentLang === 'sw' ? 'Kamilisha Usajili' : 'Register')}
              </button>

              <p className="text-[11px] text-gray-500 text-center">
                {authMode === 'login' ? (
                  <>
                    {currentLang === 'sw' ? 'Huna akaunti bado? ' : "Don't have an account? "}
                    <button type="button" onClick={() => setAuthMode('register')} className="text-red-600 underline font-bold">
                      {currentLang === 'sw' ? 'Sajili Sasa' : 'Register Now'}
                    </button>
                  </>
                ) : (
                  <>
                    {currentLang === 'sw' ? 'Umeshajisajili tayari? ' : 'Already have an account? '}
                    <button type="button" onClick={() => setAuthMode('login')} className="text-red-600 underline font-bold">
                      {currentLang === 'sw' ? 'Ingia Hapa' : 'Login Here'}
                    </button>
                  </>
                )}
              </p>

            </div>
          </form>
        </div>
      )}

      {/* MODAL: Email Verification simulation */}
      {showVerificationModal && currentUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-white dark:bg-gray-850 rounded-2xl p-6 shadow-2xl border border-gray-150 dark:border-gray-800 text-gray-850 dark:text-gray-100 text-left relative overflow-hidden">
            <div className="flex justify-between items-center mb-4 pb-2 border-b border-gray-100 dark:border-gray-800">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-lg bg-red-100 dark:bg-red-950/40 flex items-center justify-center text-red-600 dark:text-red-400">
                  <Mail size={18} />
                </div>
                <h3 className="font-extrabold text-xs uppercase tracking-wider text-red-600">
                  {currentLang === 'sw' ? 'Thibitisha Barua Pepe' : 'Verify Email Address'}
                </h3>
              </div>
              <button 
                type="button" 
                onClick={() => setShowVerificationModal(false)}
                className="text-gray-400 hover:text-red-500 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4">
              <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                {currentLang === 'sw' 
                  ? 'Ili kufungua uwezo kamili ikiwa ni pamoja na kuweka matangazo, tafadhali thibitisha anwani yako ya barua pepe kwa kuingiza tarakimu 4 zilizotumwa.'
                  : 'To unlock full account privileges like posting ads, please verify your email address by entering the 4-digit code sent to you.'}
              </p>

              {/* SIMULATION SANDBOX MAIL CLIENT */}
              <div className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-750 rounded-xl p-4 space-y-2 relative">
                <div className="absolute top-2 right-2 text-[8px] bg-amber-100 dark:bg-amber-950/40 text-amber-800 dark:text-amber-400 font-bold px-1.5 py-0.5 rounded uppercase tracking-wider">
                  {currentLang === 'sw' ? 'Jaribio la Uigaji' : 'Simulation Sandbox'}
                </div>
                <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">
                  {currentLang === 'sw' ? '📩 Simu/Barua Pepe ya Uigaji' : '📩 Simulated Mail Inbox'}
                </div>
                <div className="text-[11px] border-b border-gray-200/50 dark:border-gray-800/50 pb-1.5 space-y-0.5">
                  <div className="text-gray-500 dark:text-gray-400">
                    <span className="font-semibold text-gray-700 dark:text-gray-300">From:</span> no-reply@matangazocenter.co.tz
                  </div>
                  <div className="text-gray-500 dark:text-gray-400">
                    <span className="font-semibold text-gray-700 dark:text-gray-300">To:</span> {currentUser.email}
                  </div>
                  <div className="text-gray-500 dark:text-gray-400">
                    <span className="font-semibold text-gray-700 dark:text-gray-300">Subject:</span> {currentLang === 'sw' ? 'Kodi yako ya uthibitisho wa Matangazo Center' : 'Your Matangazo Center Verification Code'}
                  </div>
                </div>
                <div className="pt-1 text-[11px] font-mono text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-850 p-2.5 rounded-lg border border-gray-100 dark:border-gray-800 leading-relaxed">
                  {currentLang === 'sw' ? (
                    <>
                      Habari <strong className="text-red-600 dark:text-red-400">{currentUser.name}</strong>,<br />
                      Asante kwa kujiunga na soko letu. Kodi yako ya siri ya kufungua akaunti ni:<br />
                      <span className="inline-block mt-1 text-base font-black tracking-widest text-red-600 bg-red-50 dark:bg-red-950/30 px-3 py-1 rounded border border-red-100 dark:border-red-900/40">
                        {currentUser.emailVerificationCode || '1234'}
                      </span>
                    </>
                  ) : (
                    <>
                      Hello <strong className="text-red-600 dark:text-red-400">{currentUser.name}</strong>,<br />
                      Thank you for joining our marketplace. Your account verification code is:<br />
                      <span className="inline-block mt-1 text-base font-black tracking-widest text-red-600 bg-red-50 dark:bg-red-950/30 px-3 py-1 rounded border border-red-100 dark:border-red-900/40">
                        {currentUser.emailVerificationCode || '1234'}
                      </span>
                    </>
                  )}
                </div>
              </div>

              {/* Input & Action buttons */}
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                    {currentLang === 'sw' ? 'Ingiza Kodi Kamili (Tarakimu 4)' : 'Enter 4-Digit Verification Code'}
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400 pointer-events-none">
                      <Lock size={14} />
                    </span>
                    <input
                      type="text"
                      maxLength={4}
                      placeholder="e.g., 1234"
                      value={verificationInputCode}
                      onChange={(e) => {
                        setVerificationInputCode(e.target.value.replace(/\D/g, ''));
                        setVerificationError('');
                      }}
                      className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-750 rounded-xl pl-9 pr-4 py-3 text-xs tracking-widest font-bold focus:ring-2 focus:ring-red-500"
                    />
                  </div>
                </div>

                {verificationError && (
                  <p className="text-xs font-semibold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-100 dark:border-red-900/40 p-2.5 rounded-xl text-center">
                    {verificationError}
                  </p>
                )}

                {verificationSuccessMessage && (
                  <p className="text-xs font-semibold text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-950/30 border border-green-100 dark:border-green-900/40 p-2.5 rounded-xl text-center">
                    {verificationSuccessMessage}
                  </p>
                )}

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleResendVerification}
                    className="flex-1 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 font-bold py-3 px-4 rounded-xl text-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <RefreshCw size={12} />
                    {currentLang === 'sw' ? 'Tuma Tena' : 'Resend Code'}
                  </button>
                  <button
                    type="button"
                    disabled={verificationInputCode.length !== 4 || !!verificationSuccessMessage}
                    onClick={() => handleVerifyEmail(verificationInputCode)}
                    className="flex-1 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-bold py-3 px-4 rounded-xl text-xs shadow-lg transition flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    {currentLang === 'sw' ? 'Thibitisha' : 'Verify Code'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bar ya Chini ya Maelekezo / Shortcuts (Bottom Navigation Bar) */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-gray-900/95 border-t border-gray-200/80 dark:border-gray-850 backdrop-blur-md shadow-[0_-4px_16px_rgba(0,0,0,0.06)] px-4 py-2 flex items-center justify-around h-16 transition-colors duration-200">
        {/* Nyumbani (Mwanzo) */}
        <button
          onClick={() => {
            setSelectedAd(null);
            setCurrentView('home');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`flex flex-col items-center justify-center flex-1 py-1 transition-all cursor-pointer ${
            currentView === 'home' && !selectedAd
              ? 'text-red-600 dark:text-red-400 font-bold scale-105'
              : 'text-gray-500 dark:text-gray-400 hover:text-red-500 dark:hover:text-red-400'
          }`}
        >
          <Home size={19} />
          <span className="text-[10px] font-semibold mt-0.5 tracking-tight">
            {currentLang === 'sw' ? 'Mwanzo' : 'Home'}
          </span>
        </button>

        {/* Blogu */}
        <button
          onClick={() => {
            setSelectedAd(null);
            setCurrentView('blogs');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`flex flex-col items-center justify-center flex-1 py-1 transition-all cursor-pointer ${
            currentView === 'blogs'
              ? 'text-red-600 dark:text-red-400 font-bold scale-105'
              : 'text-gray-500 dark:text-gray-400 hover:text-red-500 dark:hover:text-red-400'
          }`}
        >
          <BookOpen size={19} />
          <span className="text-[10px] font-semibold mt-0.5 tracking-tight">
            {currentLang === 'sw' ? 'Blogu' : 'Blogs'}
          </span>
        </button>

        {/* Kitufe Kikubwa cha Weka Tangazo Mpya (Center Special Action) */}
        <div className="flex-1 flex justify-center -mt-6">
          <button
            onClick={handleOpenPostAd}
            className="flex items-center justify-center w-13 h-13 bg-red-600 hover:bg-red-700 text-white rounded-full shadow-[0_4px_12px_rgba(220,38,38,0.35)] border-4 border-white dark:border-gray-900 transition-all hover:scale-105 active:scale-95 cursor-pointer"
            title={currentLang === 'sw' ? 'Weka Tangazo Mpya' : 'Post New Ad'}
          >
            <PlusCircle size={24} className="animate-pulse" />
          </button>
        </div>

        {/* Msaada (FAQ / Contact) */}
        <button
          onClick={() => {
            setSelectedAd(null);
            setCurrentView('contact');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`flex flex-col items-center justify-center flex-1 py-1 transition-all cursor-pointer ${
            currentView === 'contact'
              ? 'text-red-600 dark:text-red-400 font-bold scale-105'
              : 'text-gray-500 dark:text-gray-400 hover:text-red-500 dark:hover:text-red-400'
          }`}
        >
          <HelpCircle size={19} />
          <span className="text-[10px] font-semibold mt-0.5 tracking-tight">
            {currentLang === 'sw' ? 'Msaada' : 'Support'}
          </span>
        </button>

        {/* Akaunti / Dashboard */}
        <button
          onClick={() => {
            setSelectedAd(null);
            if (currentUser) {
              setCurrentView(currentUser.role === 'admin' ? 'admin' : 'dashboard');
            } else {
              setAuthMode('login');
              setShowAuthDialog(true);
            }
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`flex flex-col items-center justify-center flex-1 py-1 transition-all cursor-pointer ${
            currentView === 'dashboard' || currentView === 'admin'
              ? 'text-red-600 dark:text-red-400 font-bold scale-105'
              : 'text-gray-500 dark:text-gray-400 hover:text-red-500 dark:hover:text-red-400'
          }`}
        >
          <UserIcon size={19} />
          <span className="text-[10px] font-semibold mt-0.5 tracking-tight truncate max-w-[65px]">
            {currentUser 
              ? (currentLang === 'sw' ? 'Akaunti' : 'Account') 
              : (currentLang === 'sw' ? 'Ingia' : 'Login')}
          </span>
        </button>
      </div>

    </div>
    </HelmetProvider>
  );
}

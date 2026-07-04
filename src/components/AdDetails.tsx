import React, { useState, useEffect } from 'react';
import { MapPin, Phone, MessageSquare, Star, ArrowLeft, Calendar, UserCheck, ShieldAlert, Share2, PlayCircle, Eye, Map, Navigation, Compass, Locate, Mail, Send, Copy, MessageCircle, X, ZoomIn, ChevronLeft, ChevronRight, TrendingUp, Info, Sparkles, Download, Clock, Check, RefreshCw, BadgeCheck } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from 'recharts';
import { Ad, Review, User } from '../types';

const REGION_COORDINATES: Record<string, { lat: number; lng: number }> = {
  'dar es salaam': { lat: -6.7924, lng: 39.2083 },
  'arusha': { lat: -3.3731, lng: 36.6853 },
  'dodoma': { lat: -6.1731, lng: 35.7419 },
  'mwanza': { lat: -2.5167, lng: 32.9000 },
  'morogoro': { lat: -6.8278, lng: 37.6636 },
  'mbeya': { lat: -8.9000, lng: 33.4500 },
  'tanga': { lat: -5.0689, lng: 39.0988 },
  'kilimanjaro': { lat: -3.3349, lng: 37.3404 },
  'moshi': { lat: -3.3349, lng: 37.3404 },
  'iringa': { lat: -7.7700, lng: 35.6900 },
  'tabora': { lat: -5.0167, lng: 32.8000 },
  'shinyanga': { lat: -3.6667, lng: 33.4167 },
  'kigoma': { lat: -4.8769, lng: 29.6267 },
  'singida': { lat: -4.8167, lng: 34.7500 },
  'kagera': { lat: -1.3333, lng: 31.8167 },
  'bukoba': { lat: -1.3333, lng: 31.8167 },
  'mara': { lat: -1.5000, lng: 33.8000 },
  'musoma': { lat: -1.5000, lng: 33.8000 },
  'lindi': { lat: -9.9967, lng: 39.7167 },
  'mtwara': { lat: -10.2744, lng: 40.1831 },
  'ruvuma': { lat: -10.6833, lng: 35.6500 },
  'songea': { lat: -10.6833, lng: 35.6500 },
  'pwani': { lat: -7.0000, lng: 39.0000 },
  'coast': { lat: -7.0000, lng: 39.0000 },
  'geita': { lat: -2.8667, lng: 32.2333 },
  'katavi': { lat: -6.3489, lng: 31.0667 },
  'mpanda': { lat: -6.3489, lng: 31.0667 },
  'njombe': { lat: -9.3333, lng: 34.7667 },
  'songwe': { lat: -8.5000, lng: 32.5000 },
  'simiyu': { lat: -2.8500, lng: 33.8000 },
  'manyara': { lat: -4.2167, lng: 35.7500 },
  'babati': { lat: -4.2167, lng: 35.7505 },
  'rukwa': { lat: -7.9667, lng: 31.6167 },
  'sumbawanga': { lat: -7.9667, lng: 31.6167 },
  'zanzibar': { lat: -6.1659, lng: 39.2026 }
};

function calculateHaversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Radius of the Earth in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // Distance in km
}

interface AdDetailsProps {
  ad: Ad;
  reviews: Review[];
  currentLang: 'sw' | 'en';
  currentUser: User | null;
  onBack: () => void;
  onAddReview: (adId: string, rating: number, comment: string) => void;
  onReportAd: (adId: string, name: string, phone: string, reason: string) => void;
  onTriggerCallClick: (adId: string) => void;
  onTriggerWhatsappClick: (adId: string) => void;
  allAds?: Ad[];
  onUpdateAd?: (adId: string, updatedFields: Partial<Ad>) => void;
}

export default function AdDetails({
  ad,
  reviews,
  currentLang,
  currentUser,
  onBack,
  onAddReview,
  onReportAd,
  onTriggerCallClick,
  onTriggerWhatsappClick,
  allAds = [],
  onUpdateAd
}: AdDetailsProps) {
  const [activeImage, setActiveImage] = useState(ad.imageUrls[0]);
  const isOwner = currentUser && (currentUser.id === ad.sellerId || currentUser.phone === ad.sellerPhone);

  const getLastActiveString = () => {
    if (isOwner) {
      return currentLang === 'sw' ? 'Muda huu hivi' : 'Active now';
    }

    const sellerAds = (allAds || []).filter(
      item => item.sellerId === ad.sellerId || (item.sellerPhone && item.sellerPhone === ad.sellerPhone)
    );

    let mostRecentTime = new Date(ad.createdAt).getTime();
    
    sellerAds.forEach(item => {
      const itemTime = new Date(item.createdAt).getTime();
      if (itemTime > mostRecentTime) {
        mostRecentTime = itemTime;
      }
    });

    const now = new Date().getTime();
    const diffMs = now - mostRecentTime;
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHr = Math.floor(diffMin / 60);
    const diffDay = Math.floor(diffHr / 24);

    if (diffMin < 1) {
      return currentLang === 'sw' ? 'Muda huu hivi' : 'Active now';
    } else if (diffMin < 60) {
      return currentLang === 'sw' 
        ? `Hai dakika ${diffMin} zilizopita` 
        : `Active ${diffMin} ${diffMin === 1 ? 'minute' : 'minutes'} ago`;
    } else if (diffHr < 24) {
      return currentLang === 'sw'
        ? `Hai masaa ${diffHr} yaliyopita`
        : `Active ${diffHr} ${diffHr === 1 ? 'hour' : 'hours'} ago`;
    } else if (diffDay < 30) {
      return currentLang === 'sw'
        ? `Hai siku ${diffDay} zilizopita`
        : `Active ${diffDay} ${diffDay === 1 ? 'day' : 'days'} ago`;
    } else {
      const dateStr = new Date(mostRecentTime).toLocaleDateString();
      return currentLang === 'sw' ? `Hai tangu ${dateStr}` : `Active on ${dateStr}`;
    }
  };

  const lastActiveText = getLastActiveString();
  const isOnline = lastActiveText === 'Active now' || lastActiveText === 'Muda huu hivi' || lastActiveText.includes('minute') || lastActiveText.includes('dakika') || lastActiveText.includes('now');

  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reportReason, setReportReason] = useState('');
  const [reportName, setReportName] = useState('');
  const [reportPhone, setReportPhone] = useState('');
  const [showReportDialog, setShowReportDialog] = useState(false);
  const [showShareDialog, setShowShareDialog] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // AI-Powered Chat Widget State and Logic
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isSuggestionsLoading, setIsSuggestionsLoading] = useState(false);
  const [chatSuggestions, setChatSuggestions] = useState<string[]>([]);
  const [isSellerTyping, setIsSellerTyping] = useState(false);
  const [isSendingMsg, setIsSendingMsg] = useState(false);
  const [isDraftingMsg, setIsDraftingMsg] = useState(false);

  const messagesEndRef = React.useRef<HTMLDivElement | null>(null);

  const buyerUser = currentUser || {
    id: 'usr-guest',
    name: currentLang === 'sw' ? 'Mgeni' : 'Guest Buyer',
    email: 'guest@example.com',
    phone: '0700000000',
    mkoa: ad.mkoa,
    wilaya: ad.wilaya,
    isVerified: false,
    createdAt: new Date().toISOString(),
    role: 'user' as const
  };

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, isSellerTyping]);

  useEffect(() => {
    if (!isChatOpen) return;

    const fetchMessages = async () => {
      try {
        const response = await fetch(`/api/messages?adId=${ad.id}&buyerId=${buyerUser.id}`);
        if (response.ok) {
          const data = await response.json();
          setChatMessages(data);
        }
      } catch (err) {
        console.error('Failed to fetch messages:', err);
      }
    };

    const fetchSuggestions = async () => {
      setIsSuggestionsLoading(true);
      try {
        const response = await fetch('/api/ai/chat-suggestions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ adId: ad.id })
        });
        if (response.ok) {
          const data = await response.json();
          setChatSuggestions(data.suggestions || []);
        }
      } catch (err) {
        console.error('Failed to fetch AI suggestions:', err);
      } finally {
        setIsSuggestionsLoading(false);
      }
    };

    fetchMessages();
    fetchSuggestions();
  }, [isChatOpen, ad.id, buyerUser.id]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || chatInput).trim();
    if (!text) return;

    setChatInput('');
    setIsSendingMsg(true);

    const buyerMessagePayload = {
      adId: ad.id,
      adTitle: ad.title,
      senderId: buyerUser.id,
      senderName: buyerUser.name,
      receiverId: ad.sellerId,
      content: text
    };

    try {
      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(buyerMessagePayload)
      });

      if (response.ok) {
        const savedBuyerMsg = await response.json();
        setChatMessages(prev => [...prev, savedBuyerMsg]);

        // Trigger typing state
        setIsSellerTyping(true);

        // Get AI simulated reply
        const replyResponse = await fetch('/api/ai/seller-reply', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            adId: ad.id,
            buyerName: buyerUser.name,
            lastMessage: text,
            chatHistory: [...chatMessages, savedBuyerMsg]
          })
        });

        if (replyResponse.ok) {
          const replyData = await replyResponse.json();

          setTimeout(async () => {
            const sellerMessagePayload = {
              adId: ad.id,
              adTitle: ad.title,
              senderId: ad.sellerId,
              senderName: ad.sellerName,
              receiverId: buyerUser.id,
              content: replyData.reply
            };

            const sellerSaveResponse = await fetch('/api/messages', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(sellerMessagePayload)
            });

            if (sellerSaveResponse.ok) {
              const savedSellerMsg = await sellerSaveResponse.json();
              setChatMessages(prev => [...prev, savedSellerMsg]);
            }
            setIsSellerTyping(false);
          }, 1500);
        } else {
          setIsSellerTyping(false);
        }
      }
    } catch (err) {
      console.error('Error sending message:', err);
      setIsSellerTyping(false);
    } finally {
      setIsSendingMsg(false);
    }
  };

  const handleAiDraftInquiry = async () => {
    setIsDraftingMsg(true);
    try {
      const response = await fetch('/api/ai/chat-suggestions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adId: ad.id })
      });
      if (response.ok) {
        const data = await response.json();
        const suggestionsList = data.suggestions || [];
        if (suggestionsList.length > 0) {
          const randomSuggestion = suggestionsList[Math.floor(Math.random() * suggestionsList.length)];
          setChatInput(randomSuggestion);
        }
      }
    } catch (err) {
      console.error('Failed to draft message:', err);
    } finally {
      setIsDraftingMsg(false);
    }
  };

  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownloadImage = async () => {
    setIsDownloading(true);
    try {
      const downloadUrl = `/api/download-image?url=${encodeURIComponent(activeImage)}&title=${encodeURIComponent(ad.title)}`;
      
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `${ad.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error('Failed to trigger image download:', err);
      window.open(activeImage, '_blank');
    } finally {
      setIsDownloading(false);
    }
  };

  useEffect(() => {
    setActiveImage(ad.imageUrls[0]);
  }, [ad]);

  useEffect(() => {
    if (!isLightboxOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsLightboxOpen(false);
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) => (prev + 1) % ad.imageUrls.length);
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) => (prev - 1 + ad.imageUrls.length) % ad.imageUrls.length);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isLightboxOpen, ad.imageUrls]);

  const handlePrevImage = () => {
    setLightboxIndex((prev) => (prev - 1 + ad.imageUrls.length) % ad.imageUrls.length);
  };

  const handleNextImage = () => {
    setLightboxIndex((prev) => (prev + 1) % ad.imageUrls.length);
  };

  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [distanceKm, setDistanceKm] = useState<number | null>(null);
  const [geoStatus, setGeoStatus] = useState<'idle' | 'requesting' | 'granted' | 'denied' | 'unsupported'>('idle');

  const getAdCoordinates = () => {
    const key = (ad.mkoa || '').toLowerCase().trim();
    if (REGION_COORDINATES[key]) {
      return REGION_COORDINATES[key];
    }
    for (const [rName, coords] of Object.entries(REGION_COORDINATES)) {
      if (key.includes(rName) || rName.includes(key)) {
        return coords;
      }
    }
    return REGION_COORDINATES['dar es salaam']; // Default fallback
  };

  const handleRequestLocation = () => {
    if (!navigator.geolocation) {
      setGeoStatus('unsupported');
      return;
    }

    setGeoStatus('requesting');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const uLat = position.coords.latitude;
        const uLng = position.coords.longitude;
        setUserLocation({ lat: uLat, lng: uLng });
        setGeoStatus('granted');

        const adCoords = getAdCoordinates();
        const d = calculateHaversineDistance(uLat, uLng, adCoords.lat, adCoords.lng);
        setDistanceKm(d);
      },
      (error) => {
        console.error('Error getting location', error);
        setGeoStatus('denied');
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  useEffect(() => {
    if (navigator.geolocation) {
      if (navigator.permissions && navigator.permissions.query) {
        navigator.permissions.query({ name: 'geolocation' as PermissionName }).then((result) => {
          if (result.state === 'granted') {
            navigator.geolocation.getCurrentPosition((position) => {
              const uLat = position.coords.latitude;
              const uLng = position.coords.longitude;
              setUserLocation({ lat: uLat, lng: uLng });
              setGeoStatus('granted');
              const adCoords = getAdCoordinates();
              const d = calculateHaversineDistance(uLat, uLng, adCoords.lat, adCoords.lng);
              setDistanceKm(d);
            });
          }
        });
      }
    }
  }, [ad]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-TZ', { style: 'decimal' }).format(price);
  };

  const formattedDate = new Date(ad.createdAt).toLocaleDateString(currentLang === 'sw' ? 'sw-TZ' : 'en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const getYoutubeEmbedUrl = (url: string) => {
    if (!url) return null;
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? `https://www.youtube.com/embed/${match[2]}` : null;
  };

  const isUploadedVideo = (url: string) => {
    if (!url) return false;
    const cleanUrl = url.toLowerCase();
    return cleanUrl.includes('/uploads/') || cleanUrl.endsWith('.mp4') || cleanUrl.endsWith('.mov') || cleanUrl.endsWith('.webm') || cleanUrl.endsWith('.ogg') || cleanUrl.endsWith('.m4v');
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    onAddReview(ad.id, reviewRating, reviewComment);
    setReviewComment('');
  };

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportReason || !reportName) return;
    onReportAd(ad.id, reportName, reportPhone, reportReason);
    setReportReason('');
    setShowReportDialog(false);
  };

  const handleShare = () => {
    setShowShareDialog(true);
  };

  const handleCopyLink = async () => {
    const baseUrl = `${window.location.origin}${window.location.pathname}`;
    const shareUrl = `${baseUrl}?adId=${ad.id}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch (err) {
      console.error('Copy to clipboard failed:', err);
    }
  };

  const triggerSystemShare = async () => {
    const baseUrl = `${window.location.origin}${window.location.pathname}`;
    const shareUrl = `${baseUrl}?adId=${ad.id}`;
    
    const shareData = {
      title: ad.title,
      text: currentLang === 'sw' 
        ? `Angalia tangazo hili la "${ad.title}" kwenye Matangazo Center!` 
        : `Check out this listing for "${ad.title}" on Matangazo Center!`,
      url: shareUrl
    };

    try {
      if (navigator.share && navigator.canShare && navigator.canShare(shareData)) {
        await navigator.share(shareData);
      } else {
        handleCopyLink();
      }
    } catch (err) {
      console.log('Sharing API cancelled or failed', err);
      handleCopyLink();
    }
  };

  const handleCallSeller = () => {
    onTriggerCallClick(ad.id);
    window.location.href = `tel:${ad.sellerPhone}`;
  };

  const handleWhatsappSeller = () => {
    onTriggerWhatsappClick(ad.id);
    const message = encodeURIComponent(`Habari ${ad.sellerName}, nimeona tangazo lako la "${ad.title}" kwenye Matangazo Center. Bado lipo?`);
    window.open(`https://wa.me/255${ad.sellerPhone.replace(/^0/, '')}?text=${message}`, '_blank');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-in fade-in duration-300">
      
      {/* Back Button */}
      <button 
        onClick={onBack}
        className="flex items-center gap-2 text-xs font-black bg-black text-white hover:bg-gray-900 border border-black dark:border-white/20 px-3.5 py-2 rounded-xl mb-6 transition cursor-pointer shadow-md"
      >
        <ArrowLeft size={16} />
        {currentLang === 'sw' ? 'Rudi Kwenye Orodha' : 'Back to Listings'}
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left column: Images & Details */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Image Showcase */}
          <div className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-800 p-3 shadow-sm">
            <div 
              onClick={() => {
                const idx = ad.imageUrls.indexOf(activeImage);
                setLightboxIndex(idx >= 0 ? idx : 0);
                setIsLightboxOpen(true);
              }}
              className="aspect-video w-full rounded-xl overflow-hidden bg-gray-50 dark:bg-gray-950 relative cursor-zoom-in group"
            >
              <img 
                src={activeImage} 
                alt={ad.title} 
                className="w-full h-full object-cover transition duration-500 group-hover:scale-105"
                referrerPolicy="no-referrer"
              />
              
              {/* Hover Overlay indicating click to zoom */}
              <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center gap-2 text-white text-xs font-black uppercase tracking-widest backdrop-blur-xs">
                <div className="p-3 bg-white/10 rounded-full border border-white/20">
                  <ZoomIn size={20} className="animate-pulse" />
                </div>
                <span>{currentLang === 'sw' ? 'Bofya Kuza Picha' : 'Click to View Full-screen'}</span>
              </div>
              
              {ad.isPremium && (
                <span className="absolute top-4 left-4 bg-yellow-500 text-black text-[10px] font-black px-2.5 py-1 rounded-md shadow uppercase tracking-wider z-10">
                  VIP PREMIUM
                </span>
              )}

              {ad.status === 'sold' && (
                <div className="absolute inset-0 bg-black/60 flex items-center justify-center z-15">
                  <span className="border-4 border-emerald-500 text-emerald-500 font-black text-2xl px-6 py-2 uppercase tracking-widest rounded-xl transform -rotate-12 bg-black/40 backdrop-blur-xs">
                    {currentLang === 'sw' ? 'KIMEUZWA / SOLD' : 'SOLD / LIMEUZWA'}
                  </span>
                </div>
              )}

              {/* DOWNLOAD MAIN IMAGE BUTTON */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleDownloadImage();
                }}
                disabled={isDownloading}
                className="absolute top-4 right-4 bg-black/70 hover:bg-black/95 disabled:opacity-50 text-white px-3 py-2 rounded-xl border border-white/20 hover:scale-105 active:scale-95 transition z-20 shadow-md text-[10px] font-black uppercase tracking-wider cursor-pointer flex items-center gap-1.5"
                title={currentLang === 'sw' ? 'Pakua picha hii ya JPEG' : 'Download this JPEG image'}
              >
                <Download size={14} className={isDownloading ? 'animate-spin text-red-500' : 'text-red-500'} />
                <span>
                  {isDownloading 
                    ? (currentLang === 'sw' ? 'Inapakua...' : 'Downloading...') 
                    : (currentLang === 'sw' ? 'Pakua Picha' : 'Download Image')}
                </span>
              </button>
            </div>

            {/* Thumbnail Carousel */}
            {ad.imageUrls.length > 1 && (
              <div className="flex gap-2.5 mt-3 overflow-x-auto pb-1">
                {ad.imageUrls.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImage(img)}
                    className={`h-16 w-24 rounded-lg overflow-hidden border-2 shrink-0 transition ${
                      activeImage === img ? 'border-red-600 ring-2 ring-red-500/20' : 'border-gray-200 dark:border-gray-800'
                    }`}
                  >
                    <img src={img} alt={`Thumbnail ${i}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Core Info */}
          <div className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-2xl p-6 border border-gray-200 dark:border-gray-800 space-y-4 shadow-sm">
            
            <div className="flex flex-wrap justify-between items-start gap-4">
              <div>
                <div className="flex flex-wrap gap-2 items-center">
                  <span className="bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider border border-red-200 dark:border-red-900/30">
                    {ad.category}
                  </span>
                  {ad.status === 'sold' && (
                    <span className="bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider border border-emerald-200 dark:border-emerald-900/30">
                      {currentLang === 'sw' ? 'LIMEUZWA / SOLD' : 'SOLD / LIMEUZWA'}
                    </span>
                  )}
                </div>
                <h1 className="text-xl lg:text-2xl font-black text-gray-900 dark:text-white mt-2 leading-tight">
                  {ad.title}
                </h1>
                
                <div className="flex flex-wrap gap-4 mt-3 text-xs text-gray-700 dark:text-gray-300 font-extrabold bg-gray-50 dark:bg-gray-900 p-2.5 rounded-xl border border-gray-150 dark:border-gray-850">
                  <span className="flex items-center gap-1">
                    <MapPin size={14} className="text-red-500" />
                    {ad.address}, {ad.wilaya}, {ad.mkoa}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar size={14} className="text-gray-500 dark:text-gray-400" />
                    {formattedDate}
                  </span>
                  <span className="flex items-center gap-1">
                    <Eye size={14} className="text-gray-500 dark:text-gray-400" />
                    {ad.views} {currentLang === 'sw' ? 'Watazamaji' : 'Views'}
                  </span>
                </div>
              </div>

              {/* Price Details */}
              <div className="text-right shrink-0">
                <span className="text-[10px] text-gray-500 dark:text-gray-400 font-extrabold uppercase block tracking-wider">
                  {currentLang === 'sw' ? 'BEI YA MATANGAZO' : 'CLASSIFIED PRICE'}
                </span>
                <span className="text-2xl lg:text-3xl font-black text-red-500 block">
                  TZS {formatPrice(ad.price)}
                </span>
                {ad.isNegotiable && (
                  <span className="inline-block text-[10px] font-extrabold text-red-500 bg-red-50 dark:bg-red-950/40 px-2.5 py-1 rounded-md mt-1 border border-red-200 dark:border-red-900/30">
                    {currentLang === 'sw' ? 'Bei Inazungumzika' : 'Price is Negotiable'}
                  </span>
                )}
              </div>
            </div>

            <hr className="border-gray-250 dark:border-gray-800" />

            {/* Description */}
            <div className="bg-gray-50 dark:bg-gray-950 p-5 rounded-2xl border border-gray-150 dark:border-gray-850">
              <h3 className="text-xs font-black text-gray-900 dark:text-white uppercase tracking-wider mb-3">
                {currentLang === 'sw' ? 'Maelezo ya Bidhaa / Huduma' : 'Item Description'}
              </h3>
              <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-line font-bold">
                {ad.description}
              </p>
            </div>

            {/* Interactive Location & Map Card */}
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 space-y-4 shadow-sm text-left">
              <div className="flex flex-wrap justify-between items-center gap-2 pb-2 border-b border-gray-150 dark:border-gray-800">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-red-500/10 text-red-600 dark:text-red-400 rounded-xl">
                    <Map size={18} />
                  </div>
                  <div>
                    <h3 className="text-xs font-black text-gray-900 dark:text-white uppercase tracking-wider">
                      {currentLang === 'sw' ? 'Mahali & Umbali' : 'Location & Proximity'}
                    </h3>
                    <p className="text-[10px] text-gray-500 font-extrabold uppercase tracking-wider mt-0.5">
                      {ad.address}, {ad.wilaya}, {ad.mkoa}
                    </p>
                  </div>
                </div>

                {distanceKm !== null && (
                  <span className="text-[11px] bg-red-500/10 text-red-600 dark:text-red-400 font-black px-3 py-1.5 rounded-full border border-red-500/20 flex items-center gap-1">
                    <Compass size={12} className="animate-spin duration-3000" />
                    {distanceKm.toFixed(1)} km {currentLang === 'sw' ? 'kutoka kwako' : 'away'}
                  </span>
                )}
              </div>

              {/* Map Canvas / Stage area */}
              <div className="relative w-full h-48 bg-gray-50 dark:bg-gray-950 border border-gray-150 dark:border-gray-850 rounded-2xl overflow-hidden flex items-center justify-center">
                
                {/* SVG Mock Map Grid & Pathways */}
                <svg className="absolute inset-0 w-full h-full text-gray-200 dark:text-gray-800/30 opacity-70" xmlns="http://www.w3.org/2000/svg">
                  <defs>
                    <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                      <path d="M 20 0 L 0 0 0 20" fill="none" stroke="currentColor" strokeWidth="0.5" />
                    </pattern>
                  </defs>
                  <rect width="100%" height="100%" fill="url(#grid)" />
                  
                  {/* Dynamic Abstract Road Lines */}
                  <path d="M -20,40 Q 150,120 400,20" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="4 4" />
                  <path d="M 80,-20 Q 220,180 320,220" fill="none" stroke="currentColor" strokeWidth="1.5" />
                  <path d="M 200,220 Q 120,80 500,100" fill="none" stroke="currentColor" strokeWidth="0.8" />
                  
                  {/* Radial Proximity Circles from Ad Center */}
                  <circle cx="50%" cy="50%" r="40" fill="none" stroke="currentColor" strokeWidth="0.5" strokeDasharray="3 3" className="animate-pulse" />
                  <circle cx="50%" cy="50%" r="80" fill="none" stroke="currentColor" strokeWidth="0.3" />

                  {/* SVG Connecting Arc between User and Ad if Location available */}
                  {geoStatus === 'granted' && (
                    <path 
                      d="M 120,120 Q 240,60 360,90" 
                      fill="none" 
                      stroke="#ef4444" 
                      strokeWidth="2" 
                      strokeDasharray="5 5" 
                      className="animate-dash"
                      style={{
                        strokeDashoffset: 100,
                        animation: 'dash 3s linear infinite'
                      }}
                    />
                  )}
                </svg>

                {/* Styled CSS animation for the dashboard path */}
                <style>{`
                  @keyframes dash {
                    to {
                      stroke-dashoffset: 0;
                    }
                  }
                `}</style>

                {/* If location is loaded, show dual pins */}
                {geoStatus === 'granted' ? (
                  <div className="absolute inset-0 flex items-center justify-between px-20">
                    
                    {/* User Node */}
                    <div className="flex flex-col items-center gap-1 z-10">
                      <div className="relative">
                        <div className="absolute inset-0 bg-blue-500 rounded-full animate-ping opacity-60 scale-150" />
                        <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-lg border-2 border-white">
                          <Navigation size={14} className="fill-white rotate-45" />
                        </div>
                      </div>
                      <span className="text-[9px] font-black uppercase bg-blue-500/10 text-blue-600 dark:text-blue-400 px-1.5 py-0.5 rounded border border-blue-500/20">
                        {currentLang === 'sw' ? 'Wewe' : 'You'}
                      </span>
                    </div>

                    {/* Ad Node */}
                    <div className="flex flex-col items-center gap-1 z-10">
                      <div className="relative">
                        <div className="absolute inset-0 bg-red-500 rounded-full animate-ping opacity-60 scale-150" />
                        <div className="w-8 h-8 rounded-full bg-red-600 text-white flex items-center justify-center shadow-lg border-2 border-white">
                          <MapPin size={14} className="fill-white" />
                        </div>
                      </div>
                      <span className="text-[9px] font-black uppercase bg-red-500/10 text-red-600 dark:text-red-400 px-1.5 py-0.5 rounded border border-red-500/20">
                        {ad.wilaya}
                      </span>
                    </div>

                  </div>
                ) : (
                  // If location not loaded, show single centered pin for the ad
                  <div className="absolute z-10 flex flex-col items-center gap-1">
                    <div className="relative">
                      <div className="absolute inset-0 bg-red-500 rounded-full animate-ping opacity-40 scale-150" />
                      <div className="w-10 h-10 rounded-full bg-red-600 text-white flex items-center justify-center shadow-xl border-2 border-white">
                        <MapPin size={18} className="fill-white" />
                      </div>
                    </div>
                    <span className="text-[10px] font-black bg-white dark:bg-gray-850 text-gray-900 dark:text-white px-2 py-0.5 rounded-lg shadow-md border border-gray-100 dark:border-gray-800">
                      {ad.wilaya}, {ad.mkoa}
                    </span>
                  </div>
                )}

                {/* Compass HUD decoration */}
                <div className="absolute bottom-3 right-3 text-gray-400 dark:text-gray-600 flex items-center gap-1 font-mono text-[9px] font-bold">
                  <Compass size={14} />
                  <span>GPS INDEPENDENT</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-2">
                {geoStatus !== 'granted' && (
                  <button
                    onClick={handleRequestLocation}
                    disabled={geoStatus === 'requesting'}
                    className="flex-1 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-750 text-gray-900 dark:text-white border border-gray-200 dark:border-gray-700 font-extrabold py-3 px-4 rounded-xl text-xs flex items-center justify-center gap-2 shadow-sm transition cursor-pointer"
                  >
                    <Locate size={14} className={geoStatus === 'requesting' ? 'animate-spin text-red-500' : 'text-red-500'} />
                    <span>
                      {geoStatus === 'requesting'
                        ? (currentLang === 'sw' ? 'Inatafuta Mahali...' : 'Acquiring GPS...')
                        : geoStatus === 'denied'
                        ? (currentLang === 'sw' ? 'Ruhusu Geolocation Tena' : 'Retry GPS Permission')
                        : (currentLang === 'sw' ? 'Pima Umbali kutoka Kwako' : 'Measure Distance from You')}
                    </span>
                  </button>
                )}

                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${ad.address}, ${ad.wilaya}, ${ad.mkoa}, Tanzania`)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 bg-black text-white hover:bg-gray-900 border border-black dark:border-white/20 font-black py-3 px-4 rounded-xl text-xs flex items-center justify-center gap-2 shadow-md transition cursor-pointer"
                >
                  <MapPin size={14} />
                  <span>{currentLang === 'sw' ? 'Angalia Kwenye Ramani' : 'View on Google Maps'}</span>
                </a>
              </div>

              {geoStatus === 'denied' && (
                <p className="text-[10px] text-red-500 font-bold mt-1 text-center">
                  ⚠️ {currentLang === 'sw' 
                    ? 'Ufikiaji wa eneo umekataliwa na kivinjari chako. Tafadhali ruhusu eneo katika mipangilio ya kivinjari ili upime umbali.' 
                    : 'Location access was blocked by your browser. Please enable location permissions in browser settings.'}
                </p>
              )}
            </div>

            {/* Video Url Optional */}
            {ad.videoUrl && (
              <div className="pt-3 space-y-3 text-left">
                <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200 uppercase tracking-wider mb-1">
                  {currentLang === 'sw' ? 'Video ya Bidhaa' : 'Product Video'}
                </h3>
                {isUploadedVideo(ad.videoUrl) ? (
                  <div className="rounded-xl overflow-hidden bg-black border border-gray-200 dark:border-gray-700 shadow-sm aspect-video w-full max-w-2xl">
                    <video 
                      src={ad.videoUrl} 
                      controls 
                      className="w-full h-full object-contain" 
                      playsInline
                    />
                  </div>
                ) : getYoutubeEmbedUrl(ad.videoUrl) ? (
                  <div className="rounded-xl overflow-hidden bg-black border border-gray-200 dark:border-gray-700 shadow-sm aspect-video w-full max-w-2xl">
                    <iframe
                      src={getYoutubeEmbedUrl(ad.videoUrl)!}
                      title="Product Video"
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="w-full h-full"
                    />
                  </div>
                ) : (
                  <a
                    href={ad.videoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 bg-gray-100 dark:bg-gray-700 hover:bg-red-50 dark:hover:bg-red-950/20 text-red-600 dark:text-red-400 text-xs font-bold px-4.5 py-3 rounded-xl border border-dashed border-red-200 dark:border-red-900/40 transition"
                  >
                    <PlayCircle size={18} />
                    {currentLang === 'sw' ? 'Bofya kutazama Video ya bidhaa' : 'Click to watch Product Video'}
                  </a>
                )}
              </div>
            )}

            <div className="flex gap-3 pt-3">
              <button
                onClick={handleShare}
                className="text-xs font-black bg-black text-white hover:bg-gray-900 border border-black dark:border-white/20 px-4 py-2.5 rounded-xl transition flex items-center gap-1.5 cursor-pointer shadow-md"
              >
                <Share2 size={15} />
                {copiedLink ? (currentLang === 'sw' ? 'Kiwango Kimeshachukuliwa!' : 'Link Copied!') : (currentLang === 'sw' ? 'Sambaza Tangazo' : 'Share Ad')}
              </button>
              
              <button
                onClick={() => setShowReportDialog(true)}
                className="text-xs font-black bg-black text-white hover:bg-gray-900 border border-black dark:border-white/20 px-4 py-2.5 rounded-xl transition flex items-center gap-1.5 ml-auto cursor-pointer shadow-md"
              >
                <ShieldAlert size={15} />
                {currentLang === 'sw' ? 'Ripoti Tangazo' : 'Report Ad'}
              </button>
            </div>

          </div>

          {/* Price Trend Chart Section */}
          {(() => {
            const basePrice = ad.price;
            const categoryAds = (allAds || []).filter(item => item.category === ad.category && item.status === 'active');
            const avgPrice = categoryAds.length > 0 
              ? Math.round(categoryAds.reduce((acc, item) => acc + item.price, 0) / categoryAds.length)
              : basePrice;
            
            const minPrice = categoryAds.length > 0
              ? Math.min(...categoryAds.map(item => item.price))
              : basePrice * 0.85;

            const maxPrice = categoryAds.length > 0
              ? Math.max(...categoryAds.map(item => item.price))
              : basePrice * 1.15;

            // Generate 6 months price history trend centered around the category's average price
            const months = currentLang === 'sw' 
              ? ['Januari', 'Februari', 'Machi', 'Aprili', 'Mei', 'Juni']
              : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];

            const trendData = months.map((month, idx) => {
              // Generate a smooth fluctuation curve
              const factor = 0.94 + (idx * 0.015) + (Math.sin(idx * 1.2) * 0.04);
              return {
                name: month,
                [currentLang === 'sw' ? 'Wastani wa Soko' : 'Market Value']: Math.round(avgPrice * factor),
                [currentLang === 'sw' ? 'Bidhaa Hii' : 'This Product']: basePrice
              };
            });

            const formatCompactValue = (val: number) => {
              if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(1)}M`;
              if (val >= 1_000) return `${(val / 1_000).toFixed(0)}K`;
              return `${val}`;
            };

            const priceDiff = basePrice - avgPrice;
            const percentDiff = avgPrice > 0 ? Math.round((Math.abs(priceDiff) / avgPrice) * 100) : 0;

            let dealRatingSw = '';
            let dealRatingEn = '';
            let dealBg = '';
            let dealText = '';

            if (basePrice < avgPrice * 0.93) {
              dealRatingSw = `Dili Nzuri Sana! 🔥 Bei ipo chini kwa ${percentDiff}% ya wastani wa soko.`;
              dealRatingEn = `Excellent Deal! 🔥 Price is ${percentDiff}% lower than market average.`;
              dealBg = 'bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-900/30';
              dealText = 'text-green-700 dark:text-green-400';
            } else if (basePrice > avgPrice * 1.07) {
              dealRatingSw = `Juu ya Wastani. ⚖️ Bei ipo juu kwa ${percentDiff}% kuliko wastani wa soko.`;
              dealRatingEn = `Above Average. ⚖️ Price is ${percentDiff}% higher than market average.`;
              dealBg = 'bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900/30';
              dealText = 'text-amber-700 dark:text-amber-400';
            } else {
              dealRatingSw = `Bei ya Wastani ⚖️ Inalingana kikamilifu na soko la sasa.`;
              dealRatingEn = `Fair Market Price ⚖️ Perfectly aligns with current market value.`;
              dealBg = 'bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900/30';
              dealText = 'text-blue-700 dark:text-blue-400';
            }

            return (
              <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-150 dark:border-gray-750 space-y-4 shadow-xs">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200 uppercase tracking-wider flex items-center gap-2">
                      <TrendingUp size={16} className="text-blue-500" />
                      {currentLang === 'sw' ? 'Mwenendo wa Bei ya Soko' : 'Market Price Trend'}
                    </h3>
                    <p className="text-[10px] text-gray-400 font-semibold mt-0.5 uppercase tracking-wider">
                      {currentLang === 'sw' 
                        ? `Ulinganisho wa Thamani ya Jamii ya "${ad.category}"` 
                        : `Value comparison for "${ad.category}" Category`}
                    </p>
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-sm bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 flex items-center gap-1">
                    <Info size={11} />
                    {currentLang === 'sw' ? 'Uthibitisho wa Thamani' : 'Market Insights'}
                  </span>
                </div>

                {/* Pricing Key Metrics Row */}
                <div className="grid grid-cols-3 gap-3 bg-gray-50 dark:bg-gray-900/40 p-3 rounded-xl border border-gray-150 dark:border-gray-800 text-center">
                  <div>
                    <span className="text-[9px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider block">
                      {currentLang === 'sw' ? 'Chini Zaidi' : 'Lowest'}
                    </span>
                    <span className="text-xs font-black text-gray-700 dark:text-gray-300">
                      TSh {formatCompactValue(minPrice)}
                    </span>
                  </div>
                  <div className="border-x border-gray-150 dark:border-gray-800">
                    <span className="text-[9px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider block">
                      {currentLang === 'sw' ? 'Wastani wa Soko' : 'Market Avg'}
                    </span>
                    <span className="text-xs font-black text-blue-600 dark:text-blue-400">
                      TSh {formatCompactValue(avgPrice)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[9px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider block">
                      {currentLang === 'sw' ? 'Juu Zaidi' : 'Highest'}
                    </span>
                    <span className="text-xs font-black text-gray-700 dark:text-gray-300">
                      TSh {formatCompactValue(maxPrice)}
                    </span>
                  </div>
                </div>

                {/* Recharts AreaChart */}
                <div className="w-full h-48 pt-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={trendData}
                      margin={{ top: 10, right: 5, left: -20, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="colorMarketValue" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.01}/>
                        </linearGradient>
                        <linearGradient id="colorCurrentProduct" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#ef4444" stopOpacity={0.1}/>
                          <stop offset="95%" stopColor="#ef4444" stopOpacity={0.0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" className="dark:hidden" />
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" className="hidden dark:block" />
                      <XAxis 
                        dataKey="name" 
                        tick={{ fill: '#9ca3af', fontSize: 10, fontWeight: 'bold' }} 
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis 
                        tickFormatter={(val) => `${formatCompactValue(val)}`}
                        tick={{ fill: '#9ca3af', fontSize: 9, fontWeight: 'bold' }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: '#1f2937', 
                          border: 'none', 
                          borderRadius: '8px',
                          color: '#f3f4f6',
                          fontSize: '11px',
                          fontWeight: 'bold',
                          boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                        }}
                        formatter={(value) => [`TSh ${new Intl.NumberFormat().format(Number(value))}`]}
                      />
                      <Area 
                        type="monotone" 
                        dataKey={currentLang === 'sw' ? 'Wastani wa Soko' : 'Market Value'} 
                        stroke="#3b82f6" 
                        strokeWidth={2}
                        fillOpacity={1} 
                        fill="url(#colorMarketValue)" 
                      />
                      <Area 
                        type="monotone" 
                        dataKey={currentLang === 'sw' ? 'Bidhaa Hii' : 'This Product'} 
                        stroke="#ef4444" 
                        strokeWidth={2}
                        strokeDasharray="4 4"
                        fillOpacity={1} 
                        fill="url(#colorCurrentProduct)" 
                      />
                      <Legend 
                        verticalAlign="top" 
                        height={28}
                        iconSize={10}
                        wrapperStyle={{ fontSize: '10px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em' }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                {/* Market Value Assessment Alert */}
                <div className={`p-3.5 border rounded-xl text-xs font-semibold flex items-center gap-2.5 ${dealBg} ${dealText}`}>
                  <span className="text-base select-none">💡</span>
                  <span>
                    {currentLang === 'sw' ? dealRatingSw : dealRatingEn}
                  </span>
                </div>
              </div>
            );
          })()}

          {/* Ratings & Reviews Section */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-150 dark:border-gray-750 space-y-6 shadow-xs">
            
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200 uppercase tracking-wider">
                {currentLang === 'sw' ? `Marekebisho na Ukaguzi (${reviews.length})` : `Ratings & Reviews (${reviews.length})`}
              </h3>
              
              {ad.rating > 0 && (
                <div className="flex items-center gap-1 text-sm font-black text-yellow-600 dark:text-yellow-400">
                  <Star size={16} className="fill-yellow-500 text-yellow-500" />
                  <span>{ad.rating} / 5.0</span>
                </div>
              )}
            </div>

            <div className="space-y-4">
              {reviews.length === 0 ? (
                <p className="text-xs text-gray-400 italic text-center py-4">
                  {currentLang === 'sw' ? 'Bado hakuna ukaguzi wa bidhaa hii. Kuwa wa kwanza kuacha maoni!' : 'No reviews yet for this listing. Be the first to leave one!'}
                </p>
              ) : (
                reviews.map(rev => (
                  <div key={rev.id} className="p-4 bg-gray-50 dark:bg-gray-900 rounded-xl space-y-1.5 border border-gray-100 dark:border-gray-800">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-gray-800 dark:text-gray-200">{rev.reviewerName}</span>
                      <div className="flex gap-0.5">
                        {[...Array(5)].map((_, i) => (
                          <Star 
                            key={i} 
                            size={12} 
                            className={i < rev.rating ? 'fill-yellow-500 text-yellow-500' : 'text-gray-300 dark:text-gray-700'} 
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-450 leading-relaxed font-medium">
                      {rev.comment}
                    </p>
                    <span className="text-[10px] text-gray-400 block">
                      {new Date(rev.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                ))
              )}
            </div>

            {/* Review Submission Form */}
            {currentUser ? (
              <form onSubmit={handleReviewSubmit} className="pt-4 border-t border-gray-100 dark:border-gray-700 space-y-3">
                <h4 className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wide">
                  {currentLang === 'sw' ? 'Weka Ukaguzi Wako' : 'Write a Review'}
                </h4>
                
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-400 font-semibold">{currentLang === 'sw' ? 'Kiwango cha Star:' : 'Star Rating:'}</span>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map(stars => (
                      <button
                        type="button"
                        key={stars}
                        onClick={() => setReviewRating(stars)}
                        className="text-yellow-500 hover:scale-110 transition"
                      >
                        <Star size={18} className={stars <= reviewRating ? 'fill-yellow-500' : 'text-gray-300 dark:text-gray-700'} />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  <textarea
                    rows={2}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder={currentLang === 'sw' ? 'Andika maoni yako hapa kuhusu miamala yako na muuzaji...' : 'Describe your experience with this seller or product...'}
                    required
                    className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 text-xs focus:ring-2 focus:ring-red-500 focus:outline-hidden"
                  />
                </div>

                <button
                  type="submit"
                  className="bg-black text-white hover:bg-gray-900 border border-black dark:border-white/20 text-xs font-black px-4 py-2.5 rounded-xl transition cursor-pointer shadow-md"
                >
                  {currentLang === 'sw' ? 'Wasilisha Maoni' : 'Submit Review'}
                </button>
              </form>
            ) : (
              <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-4 text-center border border-dashed border-gray-250 dark:border-gray-800 text-xs text-gray-400">
                {currentLang === 'sw' ? 'Tafadhali ingia kwenye mfumo ili kuweza kuandika ukaguzi wako.' : 'Please log in to your account to leave a review.'}
              </div>
            )}

          </div>

        </div>

        {/* Right column: Seller Contact Details */}
        <div className="space-y-6">
          
          {/* Seller Card */}
          <div className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-2xl p-6 border border-gray-200 dark:border-gray-800 space-y-4 shadow-md sticky top-24">
            
            <h3 className="text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              {currentLang === 'sw' ? 'MAWASILIANO YA MUUZAJI' : 'SELLER CHANNELS'}
            </h3>

            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-full bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 flex items-center justify-center font-black text-lg shadow-inner border border-red-100 dark:border-red-900/30">
                {ad.sellerName[0].toUpperCase()}
              </div>
              <div>
                <p className="text-sm font-black text-gray-900 dark:text-white flex items-center gap-1.5 flex-wrap">
                  <span>{ad.sellerName}</span>
                  {ad.sellerIsVerified && (
                    <BadgeCheck 
                      className="text-white fill-blue-500 dark:fill-blue-600 shrink-0" 
                      size={16}
                      title={currentLang === 'sw' ? 'Muuzaji Aliyethibitishwa' : 'Verified Seller'}
                    />
                  )}
                </p>
                {ad.sellerIsVerified ? (
                  <p className="text-[10px] text-blue-600 dark:text-blue-400 font-bold uppercase tracking-wider flex items-center gap-1 mt-0.5">
                    <BadgeCheck className="text-white fill-blue-500 dark:fill-blue-600 shrink-0" size={12} />
                    {currentLang === 'sw' ? 'Muuzaji Aliyethibitishwa' : 'Verified Seller'}
                  </p>
                ) : (
                  <p className="text-[10px] text-gray-400 dark:text-gray-500 font-medium uppercase tracking-wider flex items-center gap-1 mt-0.5 italic">
                    {currentLang === 'sw' ? 'Hajathibitishwa' : 'Unverified Seller'}
                  </p>
                )}

                {/* Last Active Indicator */}
                <p className="text-[10px] text-gray-500 dark:text-gray-400 font-bold uppercase tracking-wider flex items-center gap-1.5 mt-1.5">
                  <span className="relative flex h-2 w-2">
                    {isOnline && (
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    )}
                    <span className={`relative inline-flex rounded-full h-2 w-2 ${isOnline ? 'bg-emerald-500' : 'bg-gray-400 dark:bg-gray-600'}`}></span>
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock size={11} className="text-gray-400 dark:text-gray-500" />
                    {lastActiveText}
                  </span>
                </p>
              </div>
            </div>

            {isOwner ? (
              <div className="space-y-2.5 pt-2">
                <div className="bg-amber-50/60 dark:bg-amber-950/10 p-3.5 rounded-xl border border-amber-150 dark:border-amber-900/20 text-center">
                  <span className="text-[10px] font-black text-amber-600 dark:text-amber-400 uppercase tracking-widest block mb-1">
                    {currentLang === 'sw' ? 'PANELI YA MUUZAJI (WEWE)' : 'YOUR SELLER PANEL'}
                  </span>
                  <p className="text-[11px] text-gray-500 dark:text-gray-400 leading-normal font-semibold">
                    {currentLang === 'sw' 
                      ? 'Hili ni tangazo lako. Unaweza kuliondoa sokoni kwa kuweka kuwa limeuzwa hapa chini.' 
                      : 'This is your listing. You can take it off the market or make it active below.'}
                  </p>
                </div>

                {onUpdateAd && (
                  <button
                    onClick={() => onUpdateAd(ad.id, { status: ad.status === 'sold' ? 'active' : 'sold' })}
                    className={`w-full font-black py-3.5 px-4 rounded-xl text-xs flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer border ${
                      ad.status === 'sold'
                        ? 'bg-emerald-650 hover:bg-emerald-700 text-white border-emerald-600 shadow-emerald-200/20'
                        : 'bg-black hover:bg-gray-900 text-white border-black dark:border-white/10'
                    }`}
                  >
                    {ad.status === 'sold' ? (
                      <>
                        <RefreshCw size={15} />
                        <span>{currentLang === 'sw' ? 'Weka Bidhaa Inauzwa (Active)' : 'Mark Ad Active'}</span>
                      </>
                    ) : (
                      <>
                        <Check size={15} />
                        <span>{currentLang === 'sw' ? 'Weka Kuwa Limeuzwa (Mark Sold)' : 'Mark as Sold'}</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-2.5 pt-2">
                {/* CALL SELLER - BLACK BUTTON WITH WHITE TEXT */}
                <button
                  onClick={handleCallSeller}
                  className="w-full bg-black text-white hover:bg-gray-900 font-black py-3.5 px-4 rounded-xl text-xs flex items-center justify-center gap-2 shadow-md transition-all border border-black dark:border-white/20 cursor-pointer"
                >
                  <Phone size={16} />
                  <span>{currentLang === 'sw' ? `Piga Simu: ${ad.sellerPhone}` : `Call Seller: ${ad.sellerPhone}`}</span>
                </button>

                {/* WHATSAPP CHAT - BLACK BUTTON WITH WHITE TEXT */}
                <button
                  onClick={handleWhatsappSeller}
                  className="w-full bg-black text-white hover:bg-gray-900 font-black py-3.5 px-4 rounded-xl text-xs flex items-center justify-center gap-2 shadow-md transition-all border border-black dark:border-white/20 cursor-pointer"
                >
                  <MessageSquare size={16} />
                  <span>{currentLang === 'sw' ? 'Tuma Ujumbe WhatsApp' : 'Chat via WhatsApp'}</span>
                </button>

                {/* AI CHAT WIDGET BUTTON - RED/GOLD GLOWING STYLE */}
                <button
                  onClick={() => setIsChatOpen(true)}
                  className="w-full bg-red-650 hover:bg-red-700 text-white font-black py-3.5 px-4 rounded-xl text-xs flex items-center justify-center gap-2 shadow-md transition-all border border-red-600 dark:border-red-500/25 cursor-pointer relative overflow-hidden"
                >
                  <Sparkles size={16} className="text-yellow-300 animate-pulse shrink-0" />
                  <span>{currentLang === 'sw' ? 'Ongea na Muuzaji (AI-Chat)' : 'Chat with Seller (AI-Chat)'}</span>
                </button>
              </div>
            )}

            <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-3 text-[10px] text-gray-700 dark:text-gray-300 leading-snug border border-gray-150 dark:border-gray-800">
              <span className="font-bold text-yellow-600 dark:text-yellow-500 block mb-1">
                ⚠️ {currentLang === 'sw' ? 'Ushauri wa Usalama:' : 'Safety Warning:'}
              </span>
              {currentLang === 'sw' 
                ? 'Kamwe usitume fedha kabla ya kukagua na kupokea bidhaa yenyewe. Kutana na muuzaji sehemu ya umma yenye watu kwa usalama.'
                : 'Never send money beforehand. Inspect and receive the product physically in a secure, crowded public area.'}
            </div>

          </div>

        </div>

      </div>

      {/* REPORT DIALOG */}
      {showReportDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <form 
            onSubmit={handleReportSubmit}
            className="w-full max-w-md bg-white dark:bg-gray-850 rounded-2xl p-6 shadow-2xl border border-gray-150 dark:border-gray-800 text-gray-850 dark:text-gray-100"
          >
            <div className="flex justify-between items-center mb-4 pb-2 border-b border-gray-100 dark:border-gray-800">
              <h3 className="font-bold text-sm uppercase text-red-600 tracking-wider">
                {currentLang === 'sw' ? 'Ripoti Tangazo Hili' : 'Report this Listing'}
              </h3>
            </div>

            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{currentLang === 'sw' ? 'Jina Yako' : 'Your Name'}</label>
                <input
                  type="text"
                  required
                  value={reportName}
                  onChange={(e) => setReportName(e.target.value)}
                  className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{currentLang === 'sw' ? 'Namba Yako ya Simu' : 'Your Phone Number'}</label>
                <input
                  type="text"
                  value={reportPhone}
                  onChange={(e) => setReportPhone(e.target.value)}
                  className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{currentLang === 'sw' ? 'Sababu ya Kuripoti' : 'Reason for Report'}</label>
                <textarea
                  rows={3}
                  required
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  placeholder={currentLang === 'sw' ? 'Eleza kwanini tangazo hili ni batili au utapeli...' : 'Explain why this listing is fraudulent or inappropriate...'}
                  className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 text-xs"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowReportDialog(false)}
                  className="w-1/2 border border-gray-300 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 py-3 rounded-xl text-xs font-bold transition cursor-pointer"
                >
                  {currentLang === 'sw' ? 'Ghairi' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="w-1/2 bg-black text-white hover:bg-gray-900 border border-black dark:border-white/20 font-black py-3 rounded-xl text-xs cursor-pointer shadow-md"
                >
                  {currentLang === 'sw' ? 'Wasilisha Ripoti' : 'Submit Report'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* SHARE DIALOG */}
      {showShareDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white dark:bg-gray-850 rounded-2xl p-6 shadow-2xl border border-gray-150 dark:border-gray-800 text-gray-850 dark:text-gray-100 relative animate-in fade-in zoom-in-95 duration-200">
            
            <button
              onClick={() => setShowShareDialog(false)}
              className="absolute top-4 right-4 p-1.5 text-gray-400 hover:text-red-500 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition cursor-pointer"
            >
              <X size={16} />
            </button>

            <div className="mb-5 pb-2 border-b border-gray-100 dark:border-gray-800 text-left">
              <h3 className="font-bold text-sm uppercase text-gray-900 dark:text-white tracking-wider flex items-center gap-2">
                <Share2 size={16} className="text-red-500" />
                {currentLang === 'sw' ? 'Sambaza Tangazo Hili' : 'Share this Listing'}
              </h3>
              <p className="text-[10px] text-gray-400 font-semibold mt-1 uppercase tracking-wider truncate max-w-xs">
                {ad.title}
              </p>
            </div>

            <div className="space-y-4">
              {/* Channel buttons */}
              <div className="grid grid-cols-2 gap-3">
                
                {/* WhatsApp */}
                <a
                  href={`https://api.whatsapp.com/send?text=${encodeURIComponent(
                    (currentLang === 'sw' 
                      ? `Angalia tangazo hili la "${ad.title}" kwenye Matangazo Center! ` 
                      : `Check out this listing for "${ad.title}" on Matangazo Center! `) + 
                    `${window.location.origin}${window.location.pathname}?adId=${ad.id}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col items-center justify-center p-4 bg-green-500/10 hover:bg-green-500/20 text-green-600 dark:text-green-400 border border-green-500/20 rounded-xl transition cursor-pointer gap-2"
                >
                  <MessageCircle size={24} className="fill-current" />
                  <span className="text-[10px] font-black uppercase tracking-wider">WhatsApp</span>
                </a>

                {/* Telegram */}
                <a
                  href={`https://t.me/share/url?url=${encodeURIComponent(
                    `${window.location.origin}${window.location.pathname}?adId=${ad.id}`
                  )}&text=${encodeURIComponent(
                    currentLang === 'sw' 
                      ? `Angalia tangazo hili la "${ad.title}" kwenye Matangazo Center!` 
                      : `Check out this listing for "${ad.title}" on Matangazo Center!`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col items-center justify-center p-4 bg-sky-500/10 hover:bg-sky-500/20 text-sky-600 dark:text-sky-400 border border-sky-500/20 rounded-xl transition cursor-pointer gap-2"
                >
                  <Send size={24} className="fill-current" />
                  <span className="text-[10px] font-black uppercase tracking-wider">Telegram</span>
                </a>

                {/* Email */}
                <a
                  href={`mailto:?subject=${encodeURIComponent(ad.title)}&body=${encodeURIComponent(
                    (currentLang === 'sw' 
                      ? `Angalia tangazo hili la "${ad.title}" kwenye Matangazo Center! ` 
                      : `Check out this listing for "${ad.title}" on Matangazo Center! `) + 
                    `${window.location.origin}${window.location.pathname}?adId=${ad.id}`
                  )}`}
                  className="flex flex-col items-center justify-center p-4 bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400 border border-red-500/20 rounded-xl transition cursor-pointer gap-2"
                >
                  <Mail size={24} />
                  <span className="text-[10px] font-black uppercase tracking-wider">Email</span>
                </a>

                {/* System Share (Web Share API) */}
                <button
                  onClick={async () => {
                    await triggerSystemShare();
                    setShowShareDialog(false);
                  }}
                  className="flex flex-col items-center justify-center p-4 bg-gray-500/10 hover:bg-gray-500/20 text-gray-700 dark:text-gray-300 border border-gray-500/20 rounded-xl transition cursor-pointer gap-2"
                >
                  <Share2 size={24} />
                  <span className="text-[10px] font-black uppercase tracking-wider">System Share</span>
                </button>

              </div>

              {/* Direct Link Copier */}
              <div className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-3 flex items-center justify-between gap-2 mt-2">
                <span className="text-[10px] font-mono text-gray-500 dark:text-gray-400 truncate max-w-[240px]">
                  {`${window.location.origin}${window.location.pathname}?adId=${ad.id}`}
                </span>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="flex items-center gap-1.5 bg-black dark:bg-white dark:text-black text-white hover:bg-gray-900 dark:hover:bg-gray-100 px-3 py-1.5 rounded-lg text-[9px] font-black transition cursor-pointer shrink-0 uppercase tracking-wider shadow-sm"
                >
                  <Copy size={12} />
                  {copiedLink ? (currentLang === 'sw' ? 'Kopi Kufanyika!' : 'Copied!') : (currentLang === 'sw' ? 'Kopi' : 'Copy')}
                </button>
              </div>

              <button
                type="button"
                onClick={() => setShowShareDialog(false)}
                className="w-full border border-gray-300 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 py-3 rounded-xl text-xs font-bold transition cursor-pointer mt-2"
              >
                {currentLang === 'sw' ? 'Funga' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FULL-SCREEN IMAGE LIGHTBOX */}
      {isLightboxOpen && (
        <div className="fixed inset-0 z-50 flex flex-col justify-between bg-black/95 backdrop-blur-md p-4 sm:p-6 md:p-8 animate-in fade-in duration-200 select-none">
          
          {/* Header Controls */}
          <div className="flex items-center justify-between w-full max-w-5xl mx-auto pt-2 pb-4">
            <span className="text-xs font-mono font-black text-gray-400 uppercase tracking-widest bg-white/5 border border-white/10 px-3 py-1.5 rounded-full">
              {lightboxIndex + 1} / {ad.imageUrls.length}
            </span>
            
            <span className="hidden sm:inline-block text-[10px] font-black tracking-widest text-gray-500 uppercase">
              {currentLang === 'sw' ? 'Tumia Esc, ←, → kuelekeza' : 'Use Esc, ←, → to navigate'}
            </span>

            <button
              onClick={() => setIsLightboxOpen(false)}
              className="p-2.5 bg-white/10 hover:bg-red-600 text-white hover:text-white rounded-full transition-all duration-200 hover:scale-110 active:scale-95 border border-white/10 cursor-pointer shadow-lg"
              title={currentLang === 'sw' ? 'Funga' : 'Close'}
            >
              <X size={18} />
            </button>
          </div>

          {/* Central Image Showcase */}
          <div className="relative flex-1 flex items-center justify-center w-full max-w-5xl mx-auto my-auto py-4">
            
            {/* Left Nav Button */}
            {ad.imageUrls.length > 1 && (
              <button
                onClick={handlePrevImage}
                className="absolute left-2 sm:-left-4 md:-left-8 z-10 p-3 bg-white/10 hover:bg-white/20 active:bg-white/30 text-white rounded-full border border-white/10 transition hover:scale-105 active:scale-95 cursor-pointer shadow-xl"
              >
                <ChevronLeft size={24} />
              </button>
            )}

            {/* Main Lightbox Image */}
            <div className="relative max-w-full max-h-[65vh] sm:max-h-[72vh] flex items-center justify-center overflow-hidden">
              <img
                src={ad.imageUrls[lightboxIndex]}
                alt={`${ad.title} - Full-screen ${lightboxIndex + 1}`}
                className="max-w-full max-h-[65vh] sm:max-h-[72vh] object-contain rounded-xl shadow-2xl animate-in zoom-in-95 duration-300"
                referrerPolicy="no-referrer"
              />
            </div>

            {/* Right Nav Button */}
            {ad.imageUrls.length > 1 && (
              <button
                onClick={handleNextImage}
                className="absolute right-2 sm:-right-4 md:-right-8 z-10 p-3 bg-white/10 hover:bg-white/20 active:bg-white/30 text-white rounded-full border border-white/10 transition hover:scale-105 active:scale-95 cursor-pointer shadow-xl"
              >
                <ChevronRight size={24} />
              </button>
            )}

          </div>

          {/* Bottom Thumbnail Selector */}
          {ad.imageUrls.length > 1 && (
            <div className="w-full max-w-xl mx-auto pt-4 pb-2 border-t border-white/10 flex justify-center gap-2 overflow-x-auto">
              {ad.imageUrls.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setLightboxIndex(i)}
                  className={`h-12 w-18 sm:h-14 sm:w-20 rounded-lg overflow-hidden border-2 shrink-0 transition-all ${
                    lightboxIndex === i 
                      ? 'border-red-500 scale-105 shadow-[0_0_12px_rgba(239,68,68,0.5)]' 
                      : 'border-white/10 hover:border-white/30 opacity-60 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt={`Lightbox thumb ${i}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}

        </div>
      )}

      {/* AI-POWERED CHAT WIDGET OVERLAY */}
      {isChatOpen && (
        <div className="fixed bottom-4 right-4 z-50 w-[92vw] sm:w-[420px] h-[550px] max-h-[85vh] bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-250 dark:border-gray-800 flex flex-col overflow-hidden animate-in slide-in-from-bottom-5 duration-300">
          
          {/* Header */}
          <div className="p-4 bg-black dark:bg-black text-white flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-red-650 flex items-center justify-center font-black text-white border border-white/10 uppercase shadow-md relative shrink-0">
                {ad.sellerName.substring(0, 2)}
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-black"></span>
              </div>
              <div className="text-left">
                <h4 className="font-bold text-xs text-white tracking-wide uppercase flex items-center gap-1.5 leading-none">
                  {ad.sellerName}
                  <span className="bg-red-500/20 text-red-400 text-[8px] font-black uppercase px-1.5 py-0.5 rounded-md border border-red-500/30">
                    Muuzaji
                  </span>
                </h4>
                <p className="text-[9px] text-gray-400 font-bold mt-1 uppercase tracking-wider flex items-center gap-1 leading-none">
                  <span className="w-1.5 h-1.5 bg-green-500 rounded-full inline-block"></span>
                  {currentLang === 'sw' ? 'Sasa hivi' : 'Active Now'}
                </p>
              </div>
            </div>
            
            <button
              onClick={() => setIsChatOpen(false)}
              className="p-1.5 bg-white/10 hover:bg-red-600 text-white rounded-full transition cursor-pointer hover:scale-105 active:scale-95"
            >
              <X size={16} />
            </button>
          </div>

          {/* Ad Mini Card Header */}
          <div className="bg-gray-50 dark:bg-gray-850 p-2.5 border-b border-gray-200 dark:border-gray-800/80 flex items-center gap-3">
            <img 
              src={ad.imageUrls[0]} 
              alt={ad.title} 
              className="w-10 h-10 rounded-lg object-cover border border-gray-200 dark:border-gray-700 shrink-0" 
            />
            <div className="min-w-0 text-left flex-1">
              <h5 className="font-bold text-[10px] text-gray-800 dark:text-gray-200 truncate uppercase tracking-tight">
                {ad.title}
              </h5>
              <p className="text-[10px] text-red-600 dark:text-red-400 font-black tracking-wide mt-0.5">
                TZS {ad.price.toLocaleString()}
              </p>
            </div>
          </div>

          {/* Messages List Container */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50/50 dark:bg-gray-950/20 scrollbar-thin flex flex-col">
            
            {/* Initial Welcome Message from System */}
            <div className="bg-yellow-500/5 dark:bg-yellow-500/10 border border-yellow-500/15 p-3 rounded-xl text-[10px] text-yellow-800 dark:text-yellow-400 leading-normal text-left">
              <p className="font-bold mb-1 flex items-center gap-1">
                <Sparkles size={12} className="text-yellow-500 shrink-0" />
                {currentLang === 'sw' ? 'Usaidizi wa AI Matangazo' : 'AI Matangazo Assistant'}
              </p>
              {currentLang === 'sw' 
                ? `Huu ni ujumbe wa moja kwa moja na ${ad.sellerName}. Unaweza kuuliza kuhusu hali ya bidhaa, bei, au kupanga kukutana kwa kutumia maswali yaliyopendekezwa na AI hapa chini.`
                : `This is a direct chat with ${ad.sellerName}. Ask about availability, negotiate pricing, or arrange inspections using the AI-suggested inquiries below.`
              }
            </div>

            {/* Chat History Messages */}
            {chatMessages.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-gray-400">
                <MessageSquare size={36} className="text-gray-300 dark:text-gray-700 stroke-[1.5] mb-2" />
                <p className="text-[10px] font-bold uppercase tracking-wider">
                  {currentLang === 'sw' ? 'Hakuna Ujumbe bado' : 'No Messages Yet'}
                </p>
                <p className="text-[9px] mt-1 max-w-[200px]">
                  {currentLang === 'sw' ? 'Anza mazungumzo kwa kuchagua maswali ya kuanzia chini' : 'Start a conversation by selecting from the initial suggestions below'}
                </p>
              </div>
            ) : (
              chatMessages.map((msg: any) => {
                const isMyMessage = msg.senderId === buyerUser.id;
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isMyMessage ? 'items-end' : 'items-start'} space-y-1`}
                  >
                    <div className="flex items-center gap-1 px-1.5">
                      <span className="text-[8px] font-black text-gray-400 uppercase tracking-wider">
                        {isMyMessage ? (currentLang === 'sw' ? 'Wewe' : 'You') : msg.senderName}
                      </span>
                    </div>
                    <div
                      className={`px-3.5 py-2 rounded-2xl text-[11px] leading-relaxed max-w-[85%] text-left shadow-sm ${
                        isMyMessage
                          ? 'bg-black text-white dark:bg-white dark:text-black rounded-tr-none'
                          : 'bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 rounded-tl-none border border-gray-150 dark:border-gray-750'
                      }`}
                    >
                      {msg.content}
                    </div>
                    <span className="text-[8px] text-gray-400 px-1">
                      {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                );
              })
            )}

            {/* Simulated Typing Indicator */}
            {isSellerTyping && (
              <div className="flex flex-col items-start space-y-1">
                <span className="text-[8px] font-black text-gray-400 uppercase tracking-wider px-1.5">
                  {ad.sellerName}
                </span>
                <div className="flex items-center space-x-1.5 bg-white dark:bg-gray-850 p-3 rounded-2xl rounded-tl-none max-w-[80px] border border-gray-150 dark:border-gray-800 self-start shadow-sm">
                  <div className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                  <div className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                  <div className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                </div>
              </div>
            )}

            {/* Bottom Anchor */}
            <div ref={messagesEndRef} />
          </div>

          {/* AI Suggestions Pill Panel */}
          {chatSuggestions.length > 0 && (
            <div className="p-2.5 border-t border-gray-150 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/60 flex flex-col gap-1.5 shrink-0 select-none">
              <p className="text-[9px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest px-1 flex items-center gap-1 text-left">
                <Sparkles size={11} className="text-yellow-500" />
                {currentLang === 'sw' ? 'AI Maswali ya Kuanzia:' : 'AI Suggested Inquiries:'}
              </p>
              <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                {chatSuggestions.map((suggestion, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSendMessage(suggestion)}
                    className="text-[10px] text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-850 border border-gray-200 dark:border-gray-750 rounded-lg py-1.5 px-3 hover:bg-gray-50 dark:hover:bg-gray-800 transition cursor-pointer whitespace-nowrap font-medium shrink-0 shadow-sm"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Footer Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="p-3 bg-white dark:bg-gray-900 border-t border-gray-150 dark:border-gray-800 flex gap-2 items-center"
          >
            {/* AI Draft Assist Button */}
            <button
              type="button"
              onClick={handleAiDraftInquiry}
              disabled={isDraftingMsg || isSendingMsg}
              title={currentLang === 'sw' ? 'Msaada wa Kuandika (AI)' : 'AI Message Helper'}
              className="p-2 bg-red-50 hover:bg-red-100 dark:bg-red-950/20 dark:hover:bg-red-950/40 text-red-600 dark:text-red-400 rounded-xl border border-red-100 dark:border-red-900/30 transition shrink-0 cursor-pointer disabled:opacity-40"
            >
              <Sparkles size={15} className={isDraftingMsg ? 'animate-spin' : 'animate-pulse'} />
            </button>

            {/* Input message box */}
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder={
                isSendingMsg 
                  ? (currentLang === 'sw' ? 'Inatuma...' : 'Sending...') 
                  : (currentLang === 'sw' ? 'Andika ujumbe...' : 'Type a message...')
              }
              disabled={isSendingMsg}
              className="flex-1 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-750 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-black dark:focus:ring-white/40 text-gray-800 dark:text-white"
            />

            {/* Send Button */}
            <button
              type="submit"
              disabled={!chatInput.trim() || isSendingMsg}
              className="p-2 bg-black dark:bg-white text-white dark:text-black hover:bg-gray-900 dark:hover:bg-gray-100 rounded-xl transition disabled:opacity-40 cursor-pointer shrink-0"
            >
              <Send size={15} />
            </button>
          </form>

        </div>
      )}

    </div>
  );
}

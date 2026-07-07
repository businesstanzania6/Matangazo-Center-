import React, { useState } from 'react';
import { MapPin, Sparkles, Star, Eye, Calendar, DollarSign, Heart, Share2, Check, BadgeCheck } from 'lucide-react';
import { Ad, Review } from '../types';

interface AdCardProps {
  key?: string;
  ad: Ad;
  currentLang: 'sw' | 'en';
  onSelect: (ad: Ad) => any;
  isFavorite: boolean;
  onToggleFavorite: (adId: string) => void;
  allReviews?: Review[];
  allAds?: Ad[];
}

export default function AdCard({ 
  ad, 
  currentLang, 
  onSelect, 
  isFavorite, 
  onToggleFavorite,
  allReviews = [],
  allAds = []
}: AdCardProps) {
  const [copied, setCopied] = useState(false);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-TZ', { style: 'decimal' }).format(price);
  };

  const formattedDate = new Date(ad.createdAt).toLocaleDateString(currentLang === 'sw' ? 'sw-TZ' : 'en-US', {
    month: 'short',
    day: 'numeric'
  });

  // Calculate average seller rating based on the history of reviews for all ads posted by that specific seller
  const sellerAds = allAds.filter(a => a.sellerId === ad.sellerId);
  const sellerAdIds = sellerAds.map(a => a.id);
  const sellerReviews = allReviews.filter(r => sellerAdIds.includes(r.adId));
  
  const totalReviewsCount = sellerReviews.length;
  const averageSellerRating = totalReviewsCount > 0 
    ? Number((sellerReviews.reduce((sum, r) => sum + r.rating, 0) / totalReviewsCount).toFixed(1))
    : null;

  const handleShareClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const shareUrl = `${window.location.origin}${window.location.pathname}?adId=${ad.id}`;
    
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        const textArea = document.createElement('textarea');
        textArea.value = shareUrl;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy share link:', err);
    }
  };

  return (
    <div 
      className={`group relative bg-white dark:bg-gray-800 rounded-xl overflow-hidden border transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${
        ad.isPremium 
          ? 'border-yellow-400 dark:border-yellow-600 ring-1 ring-yellow-400 dark:ring-yellow-600/55' 
          : ad.isSponsored 
            ? 'border-blue-400 dark:border-blue-600' 
            : 'border-gray-200 dark:border-gray-800'
      }`}
    >
      {/* Badges Overlay */}
      <div className="absolute top-2.5 left-2.5 z-10 flex flex-col gap-1.5">
        {ad.isPremium && (
          <span className="bg-yellow-500 text-white text-[10px] font-black px-2.5 py-1 rounded-md flex items-center gap-1 shadow-sm uppercase tracking-wider animate-pulse">
            <Sparkles size={11} className="fill-white" />
            {currentLang === 'sw' ? 'VIP Premium' : 'VIP Premium'}
          </span>
        )}
        {ad.isSponsored && (
          <span className="bg-blue-600 text-white text-[10px] font-black px-2.5 py-1 rounded-md flex items-center gap-1 shadow-sm uppercase tracking-wider">
            {currentLang === 'sw' ? 'Dhamana' : 'Sponsored'}
          </span>
        )}
        <span className="bg-gray-900/70 backdrop-blur-xs text-white text-[9px] font-bold px-2 py-0.5 rounded-md">
          {ad.category}
        </span>
        {ad.score !== undefined && (
          <span 
            className="bg-red-600 dark:bg-red-700 text-white text-[9px] font-black px-2 py-0.5 rounded-md flex items-center gap-0.5 shadow-sm uppercase tracking-wider cursor-help"
            title={
              currentLang === 'sw'
                ? `Kiwango cha Umaarufu: ${ad.score} pts. Hii imetokana na picha nzuri, likes, views na upya wake!`
                : `Quality & Hotness Score: ${ad.score} pts. Driven by quality images, likes, views, and recency!`
            }
          >
            🔥 {Math.min(100, Math.max(35, Math.round(((ad.score || 0) / 280) * 100)))}% {currentLang === 'sw' ? 'Moto' : 'Hot'}
          </span>
        )}
      </div>

      {/* Favorite button */}
      <button 
        onClick={(e) => {
          e.stopPropagation();
          onToggleFavorite(ad.id);
        }}
        className="absolute top-2.5 right-2.5 z-10 p-2 rounded-full bg-white/80 dark:bg-gray-900/80 backdrop-blur-xs text-gray-600 dark:text-gray-300 hover:text-red-600 dark:hover:text-red-500 shadow-md transition cursor-pointer"
        title={currentLang === 'sw' ? 'Hifadhi tangazo' : 'Save Ad'}
      >
        <Heart size={16} className={isFavorite ? 'fill-red-600 text-red-600' : ''} />
      </button>

      {/* Share button */}
      <button 
        onClick={handleShareClick}
        className="absolute top-2.5 right-12.5 z-10 p-2 rounded-full bg-white/80 dark:bg-gray-900/80 backdrop-blur-xs text-gray-600 dark:text-gray-300 hover:text-red-600 dark:hover:text-red-500 shadow-md transition cursor-pointer"
        title={currentLang === 'sw' ? 'Nakili Kiungo cha Kushiriki' : 'Copy Share Link'}
      >
        {copied ? (
          <Check size={16} className="text-green-600 dark:text-green-400 font-bold" />
        ) : (
          <Share2 size={16} />
        )}
      </button>

      {/* Product Image */}
      <div 
        onClick={() => onSelect(ad)} 
        className="aspect-video w-full overflow-hidden bg-gray-100 dark:bg-gray-700 cursor-pointer relative"
      >
        <img 
          src={ad.imageUrls[0]} 
          alt={ad.title} 
          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
          referrerPolicy="no-referrer"
        />
        {ad.status === 'sold' && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
            <span className="border-4 border-red-600 text-red-600 font-black text-lg px-4 py-1.5 uppercase tracking-widest rounded-lg transform -rotate-12">
              {currentLang === 'sw' ? 'KIMEUZWA' : 'SOLD'}
            </span>
          </div>
        )}
      </div>

      {/* Info Body */}
      <div className="p-4 flex flex-col justify-between min-h-[175px]">
        <div>
          {/* Location & Date */}
          <div className="flex justify-between items-center text-[11px] text-gray-500 dark:text-gray-400 mb-1.5 font-semibold">
            <span className="flex items-center gap-0.5">
              <MapPin size={12} className="text-red-500" />
              {ad.wilaya}, {ad.mkoa}
            </span>
            <span className="flex items-center gap-0.5">
              <Calendar size={11} />
              {formattedDate}
            </span>
          </div>

          {/* Title */}
          <h4 
            onClick={() => onSelect(ad)}
            className="text-sm font-bold text-gray-800 dark:text-gray-100 leading-snug group-hover:text-red-600 dark:group-hover:text-red-400 cursor-pointer line-clamp-2 transition-colors"
          >
            {ad.title}
          </h4>
        </div>

        <div>
          {/* Price */}
          <div className="flex items-baseline justify-between mt-3 pb-3 border-b border-gray-100 dark:border-gray-700/50">
            <div>
              <p className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">
                {currentLang === 'sw' ? 'BEI' : 'PRICE'}
              </p>
              <div className="flex items-baseline gap-1">
                <span className="text-base font-black text-red-600 dark:text-red-400">
                  TZS {formatPrice(ad.price)}
                </span>
                {ad.isNegotiable && (
                  <span className="text-[10px] bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 font-bold px-1.5 py-0.5 rounded-sm shrink-0">
                    {currentLang === 'sw' ? 'Maongezi' : 'Neg'}
                  </span>
                )}
              </div>
            </div>
            {ad.rating > 0 && (
              <div className="flex items-center gap-0.5 bg-yellow-50 dark:bg-yellow-950/20 text-yellow-600 dark:text-yellow-400 px-1.5 py-0.5 rounded text-xs font-bold">
                <Star size={11} className="fill-yellow-500 text-yellow-500" />
                <span>{ad.rating}</span>
              </div>
            )}
          </div>

          {/* Views & Metrics */}
          <div className="flex flex-col gap-2 mt-3 pt-3 border-t border-gray-100 dark:border-gray-700/50">
            {/* Seller Info & Rating */}
            <div className="flex justify-between items-center text-[11px]">
              <span className="font-semibold text-gray-500 dark:text-gray-400 flex items-center gap-1 flex-wrap">
                <span>{currentLang === 'sw' ? `Muuzaji: ${(ad.sellerName || 'Mtumiaji').split(' ')[0]}` : `Seller: ${(ad.sellerName || 'User').split(' ')[0]}`}</span>
                {ad.sellerIsVerified && (
                  <BadgeCheck 
                    className="text-white fill-blue-500 dark:fill-blue-600 shrink-0" 
                    size={14}
                    title={currentLang === 'sw' ? 'Muuzaji Aliyethibitishwa' : 'Verified Seller'}
                  />
                )}
              </span>
              
              {/* Seller Rating Badge */}
              {averageSellerRating !== null ? (
                <div 
                  className="flex items-center gap-1 bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border border-red-100 dark:border-red-900/30"
                  title={currentLang === 'sw' ? `Ukadiriaji wa Muuzaji: ${averageSellerRating} (${totalReviewsCount} maoni)` : `Seller Rating: ${averageSellerRating} (${totalReviewsCount} reviews)`}
                >
                  <Star size={10} className="fill-red-500 text-red-500" />
                  <span>{averageSellerRating} ({totalReviewsCount})</span>
                </div>
              ) : (
                <span className="text-[10px] text-gray-400 italic">
                  {currentLang === 'sw' ? 'Hakuna kura' : 'No ratings'}
                </span>
              )}
            </div>

            {/* Views & Likes Metric */}
            <div className="flex justify-between items-center text-[11px] text-gray-400">
              <span className="text-[10px] uppercase font-bold tracking-wider text-gray-400">
                {currentLang === 'sw' ? 'Mwisho' : 'Activity'}
              </span>
              <div className="flex items-center gap-2.5">
                <span className="flex items-center gap-0.5 text-red-500 font-bold" title={currentLang === 'sw' ? 'Kupendwa' : 'Likes'}>
                  <Heart size={11} className="fill-red-500 text-red-500" />
                  <span>{ad.likes || 0}</span>
                </span>
                <span className="flex items-center gap-0.5" title="Views">
                  <Eye size={12} />
                  <span>{ad.views} {currentLang === 'sw' ? 'Mitazamo' : 'views'}</span>
                </span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

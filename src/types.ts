export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  mkoa: string;
  wilaya: string;
  avatar?: string;
  isVerified: boolean;
  verificationRequested?: boolean;
  createdAt: string;
  role: 'user' | 'admin';
  emailVerified?: boolean;
  emailVerificationCode?: string;
  password?: string;
}

export interface Ad {
  id: string;
  title: string;
  description: string;
  category: string;
  price: number;
  isNegotiable: boolean;
  mkoa: string;
  wilaya: string;
  address: string;
  imageUrls: string[];
  videoUrl?: string;
  sellerId: string;
  sellerName: string;
  sellerPhone: string;
  sellerIsVerified?: boolean;
  isPremium: boolean;
  isSponsored: boolean;
  views: number;
  likes?: number;
  score?: number;
  scoreBreakdown?: {
    recency: number;
    images: number;
    video: number;
    description: number;
    popularity: number;
  };
  whatsappClicks: number;
  callClicks: number;
  rating: number;
  createdAt: string;
  status: 'active' | 'pending' | 'rejected' | 'sold';
}

export interface Review {
  id: string;
  adId: string;
  reviewerName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Report {
  id: string;
  adId: string;
  adTitle: string;
  reporterName: string;
  reporterPhone: string;
  reason: string;
  createdAt: string;
  status: 'pending' | 'resolved';
}

export interface Favorite {
  userId: string;
  adId: string;
}

export interface Message {
  id: string;
  adId: string;
  adTitle: string;
  senderId: string;
  senderName: string;
  receiverId: string;
  content: string;
  createdAt: string;
}

export interface Payment {
  id: string;
  userId: string;
  adId: string;
  adTitle: string;
  amount: number;
  phone: string;
  provider: 'mpesa' | 'airtel' | 'tigopesa' | 'halopesa' | 'bank' | 'card';
  status: 'pending' | 'success' | 'failed';
  createdAt: string;
  reference: string;
}

export interface BlogPost {
  id: string;
  titleEn: string;
  titleSw: string;
  excerptEn: string;
  excerptSw: string;
  contentEn: string;
  contentSw: string;
  imageUrl: string;
  author: string;
  date: string;
}

export interface Notification {
  id: string;
  userId: string;
  titleEn: string;
  titleSw: string;
  messageEn: string;
  messageSw: string;
  createdAt: string;
  read: boolean;
}

export interface WebsiteSettings {
  heroTitleSw: string;
  heroTitleEn: string;
  heroSubtitleSw: string;
  heroSubtitleEn: string;
  contactPhone: string;
  contactEmail: string;
  officeLocation: string;
}


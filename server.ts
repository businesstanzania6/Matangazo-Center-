import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import { DB } from './src/db/database.js';
import { User, Ad, Review, Report, Favorite, Message, Payment, BlogPost, Notification } from './src/types';

// Helper to generate IDs
const generateId = (prefix: string) => `${prefix}-${Math.random().toString(36).substr(2, 9)}`;

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '100mb' }));
  app.use(express.urlencoded({ limit: '100mb', extended: true }));
  
  // Serve uploads statically
  app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

  // Upload endpoint to support direct image upload
  app.post('/api/upload', (req, res) => {
    try {
      const { filename, base64 } = req.body;
      if (!filename || !base64) {
        return res.status(400).json({ error: 'Filename and base64 data are required' });
      }

      // Check for base64 prefix and extract data
      const match = base64.match(/^data:([^;]+);base64,(.*)$/);
      let fileBuffer: Buffer;
      let extension = path.extname(filename) || '.jpg';

      if (match) {
        fileBuffer = Buffer.from(match[2], 'base64');
      } else {
        fileBuffer = Buffer.from(base64, 'base64');
      }

      const uploadsDir = path.join(process.cwd(), 'uploads');
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }

      // Generate a unique file name
      const fileId = generateId('img');
      const safeFilename = `${fileId}${extension}`;
      const filePath = path.join(uploadsDir, safeFilename);

      fs.writeFileSync(filePath, fileBuffer);

      res.json({ url: `/uploads/${safeFilename}` });
    } catch (e: any) {
      console.error(e);
      res.status(500).json({ error: e.message || 'Failed to upload image' });
    }
  });

  // Initialize Gemini API client lazily
  let aiClient: GoogleGenAI | null = null;
  const getAiClient = (): GoogleGenAI => {
    if (!aiClient) {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
        throw new Error('GEMINI_API_KEY environment variable is not configured');
      }
      aiClient = new GoogleGenAI({ apiKey });
    }
    return aiClient;
  };

  // --- API ROUTES ---

  // Helper to calculate Ad quality & popularity score
  const calculateAdScore = (ad: any, db: any) => {
    // 1. Post Mpya (Recency boost): brand new gets a massive boost
    const daysOld = (Date.now() - new Date(ad.createdAt).getTime()) / (1000 * 60 * 60 * 24);
    const recencyScore = 1500 / (daysOld + 0.2); // Massive boost for fresh/new posts!

    // 2. Yenye Picha Nzuri (Image quality boost):
    const imageCount = ad.imageUrls ? ad.imageUrls.length : 0;
    const imageScore = imageCount * 150; // 150 points per image!
    const multipleImagesBonus = imageCount >= 3 ? 500 : 0; // Extra bonus for having 3 or more images

    // Extra boost for video (since users can now upload up to 5-min videos)
    const videoScore = ad.videoUrl ? 100 : 0;
    
    // Extra boost for detailed description
    const descriptionScore = ad.description && ad.description.length > 200 ? 50 : 0;

    // 3. Yenye Kupendwa Na Watu (Popularity / Likes boost):
    const viewsScore = (ad.views || 0) * 0.3;
    const ratingScore = (ad.rating || 0) * 15;
    
    // Favorites in database
    const favoritesCount = db.favorites ? db.favorites.filter((f: any) => f.adId === ad.id).length : 0;
    const favoritesScore = favoritesCount * 300; // Massively weight favorites!

    // Reviews count
    const reviewsCount = db.reviews ? db.reviews.filter((r: any) => r.adId === ad.id).length : 0;
    const reviewsScore = reviewsCount * 20;

    // Manual likes/favorites clicks
    const likesScore = (ad.likes || 0) * 300; // Massively weight likes!

    // Total Score
    const totalScore = Math.round(recencyScore + imageScore + multipleImagesBonus + videoScore + descriptionScore + viewsScore + ratingScore + favoritesScore + reviewsScore + likesScore);
    
    return {
      totalScore,
      breakdown: {
        recency: Math.round(recencyScore),
        images: imageScore + multipleImagesBonus,
        video: videoScore,
        description: descriptionScore,
        popularity: Math.round(viewsScore + ratingScore + favoritesScore + reviewsScore + likesScore)
      }
    };
  };

  // 1. Ads Enpoints
  app.get('/api/ads', (req, res) => {
    try {
      const { category, mkoa, wilaya, search, isPremium, isSponsored, minPrice, maxPrice, sellerId } = req.query;
      const db = DB.get();
      let filtered = [...db.ads];

      if (category) {
        filtered = filtered.filter(ad => ad.category.toLowerCase() === String(category).toLowerCase());
      }
      if (mkoa) {
        filtered = filtered.filter(ad => ad.mkoa.toLowerCase() === String(mkoa).toLowerCase());
      }
      if (wilaya) {
        filtered = filtered.filter(ad => ad.wilaya.toLowerCase() === String(wilaya).toLowerCase());
      }
      if (sellerId) {
        filtered = filtered.filter(ad => ad.sellerId === String(sellerId));
      }
      if (isPremium) {
        filtered = filtered.filter(ad => ad.isPremium === (isPremium === 'true'));
      }
      if (isSponsored) {
        filtered = filtered.filter(ad => ad.isSponsored === (isSponsored === 'true'));
      }
      if (minPrice) {
        filtered = filtered.filter(ad => ad.price >= Number(minPrice));
      }
      if (maxPrice) {
        filtered = filtered.filter(ad => ad.price <= Number(maxPrice));
      }
      if (search) {
        const term = String(search).toLowerCase();
        filtered = filtered.filter(ad => 
          ad.title.toLowerCase().includes(term) || 
          ad.description.toLowerCase().includes(term) ||
          ad.address.toLowerCase().includes(term)
        );
      }

      const adsWithVerificationAndScores = filtered.map(ad => {
        const user = db.users.find(u => u.id === ad.sellerId);
        const scoreInfo = calculateAdScore(ad, db);
        return {
          ...ad,
          sellerIsVerified: user ? !!user.isVerified : false,
          score: scoreInfo.totalScore,
          scoreBreakdown: scoreInfo.breakdown
        };
      });

      // Sort: Premium VIP ads at the top, but both premium and normal ads sorted internally by score descending
      adsWithVerificationAndScores.sort((a, b) => {
        if (a.isPremium && !b.isPremium) return -1;
        if (!a.isPremium && b.isPremium) return 1;
        return (b.score || 0) - (a.score || 0);
      });

      res.json(adsWithVerificationAndScores);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get('/api/reviews', (req, res) => {
    try {
      const db = DB.get();
      res.json(db.reviews || []);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get('/api/ads/:id', (req, res) => {
    try {
      const db = DB.get();
      const adIndex = db.ads.findIndex(a => a.id === req.params.id);
      
      if (adIndex === -1) {
        return res.status(404).json({ error: 'Ad not found / Tangazo halijapatikana' });
      }

      // Increment views
      db.ads[adIndex].views += 1;
      DB.write(db);

      const ad = db.ads[adIndex];
      const user = db.users.find(u => u.id === ad.sellerId);
      const adWithVerification = {
        ...ad,
        sellerIsVerified: user ? !!user.isVerified : false
      };
      const adReviews = db.reviews.filter(r => r.adId === ad.id);

      res.json({ ad: adWithVerification, reviews: adReviews });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/ads', (req, res) => {
    try {
      const { title, description, category, price, isNegotiable, mkoa, wilaya, address, imageUrls, videoUrl, sellerId, sellerName, sellerPhone, isPremium, isSponsored } = req.body;
      
      if (!title || !description || !category || !price || !mkoa || !wilaya || !sellerId) {
        return res.status(400).json({ error: 'Missing required fields / Baadhi ya taarifa muhimu zinakosekana' });
      }

      const db = DB.get();
      const newAd: Ad = {
        id: generateId('ad'),
        title,
        description,
        category,
        price: Number(price),
        isNegotiable: !!isNegotiable,
        mkoa,
        wilaya,
        address: address || '',
        imageUrls: imageUrls && imageUrls.length > 0 ? imageUrls : ['https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=800&h=500&q=80'],
        videoUrl: videoUrl || '',
        sellerId,
        sellerName,
        sellerPhone,
        isPremium: !!isPremium,
        isSponsored: !!isSponsored,
        views: 0,
        whatsappClicks: 0,
        callClicks: 0,
        rating: 0,
        createdAt: new Date().toISOString(),
        status: 'active'
      };

      db.ads.unshift(newAd);
      DB.write(db);

      res.status(201).json(newAd);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.put('/api/ads/:id', (req, res) => {
    try {
      const db = DB.get();
      const index = db.ads.findIndex(a => a.id === req.params.id);
      
      if (index === -1) {
        return res.status(404).json({ error: 'Ad not found / Tangazo halijapatikana' });
      }

      db.ads[index] = {
        ...db.ads[index],
        ...req.body,
        // Preserve unchangeable fields
        id: db.ads[index].id,
        sellerId: db.ads[index].sellerId,
        createdAt: db.ads[index].createdAt
      };

      DB.write(db);
      res.json(db.ads[index]);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.delete('/api/ads/:id', (req, res) => {
    try {
      const db = DB.get();
      const index = db.ads.findIndex(a => a.id === req.params.id);
      
      if (index === -1) {
        return res.status(404).json({ error: 'Ad not found / Tangazo halijapatikana' });
      }

      db.ads.splice(index, 1);
      DB.write(db);
      res.json({ message: 'Ad deleted successfully / Tangazo limefutwa kikamilifu' });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/ads/:id/click', (req, res) => {
    try {
      const { type } = req.body; // 'call' or 'whatsapp'
      const db = DB.get();
      const index = db.ads.findIndex(a => a.id === req.params.id);

      if (index === -1) {
        return res.status(404).json({ error: 'Ad not found' });
      }

      if (type === 'whatsapp') {
        db.ads[index].whatsappClicks += 1;
      } else {
        db.ads[index].callClicks += 1;
      }

      DB.write(db);
      res.json(db.ads[index]);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/ads/:id/like', (req, res) => {
    try {
      const { isLiked } = req.body;
      const db = DB.get();
      const index = db.ads.findIndex(a => a.id === req.params.id);

      if (index === -1) {
        return res.status(404).json({ error: 'Ad not found / Tangazo halijapatikana' });
      }

      if (db.ads[index].likes === undefined) {
        db.ads[index].likes = 0;
      }

      if (isLiked) {
        db.ads[index].likes = (db.ads[index].likes || 0) + 1;
      } else {
        db.ads[index].likes = Math.max(0, (db.ads[index].likes || 0) - 1);
      }

      DB.write(db);
      res.json(db.ads[index]);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/ads/:id/review', (req, res) => {
    try {
      const { reviewerName, rating, comment } = req.body;
      if (!reviewerName || !rating) {
        return res.status(400).json({ error: 'Reviewer name and rating are required' });
      }

      const db = DB.get();
      const index = db.ads.findIndex(a => a.id === req.params.id);

      if (index === -1) {
        return res.status(404).json({ error: 'Ad not found' });
      }

      const newReview: Review = {
        id: generateId('rev'),
        adId: req.params.id,
        reviewerName,
        rating: Number(rating),
        comment: comment || '',
        createdAt: new Date().toISOString()
      };

      db.reviews.push(newReview);

      // Recalculate average rating
      const adReviews = db.reviews.filter(r => r.adId === req.params.id);
      const totalRating = adReviews.reduce((sum, r) => sum + r.rating, 0);
      db.ads[index].rating = Number((totalRating / adReviews.length).toFixed(1));

      DB.write(db);
      res.status(201).json({ review: newReview, averageRating: db.ads[index].rating });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/ads/:id/report', (req, res) => {
    try {
      const { reporterName, reporterPhone, reason } = req.body;
      if (!reporterName || !reason) {
        return res.status(400).json({ error: 'Reporter name and reason are required' });
      }

      const db = DB.get();
      const ad = db.ads.find(a => a.id === req.params.id);
      if (!ad) {
        return res.status(404).json({ error: 'Ad not found' });
      }

      const newReport: Report = {
        id: generateId('rep'),
        adId: req.params.id,
        adTitle: ad.title,
        reporterName,
        reporterPhone: reporterPhone || '',
        reason,
        createdAt: new Date().toISOString(),
        status: 'pending'
      };

      db.reports.push(newReport);
      DB.write(db);

      res.status(201).json(newReport);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // 2. User Authentication Enpoints
  app.post('/api/users/register', (req, res) => {
    try {
      const { name, email, phone, mkoa, wilaya, password } = req.body;
      if (!name || !email || !phone || !mkoa || !wilaya || !password) {
        return res.status(400).json({ error: 'All fields are required / Taarifa zote pamoja na nenosiri zinahitajika' });
      }

      const db = DB.get();
      if (db.users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
        return res.status(400).json({ error: 'Email is already registered / Barua pepe imeshajisajili' });
      }

      const mockCode = Math.floor(1000 + Math.random() * 9000).toString();

      const newUser: User = {
        id: generateId('usr'),
        name,
        email,
        phone,
        mkoa,
        wilaya,
        avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}`,
        isVerified: false,
        createdAt: new Date().toISOString(),
        role: 'user',
        emailVerified: false,
        emailVerificationCode: mockCode,
        password: password
      };

      db.users.push(newUser);
      DB.write(db);

      res.status(201).json(newUser);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/users/:id/verify-email', (req, res) => {
    try {
      const { code } = req.body;
      const db = DB.get();
      const index = db.users.findIndex(u => u.id === req.params.id);
      if (index === -1) {
        return res.status(404).json({ error: 'User not found' });
      }

      const user = db.users[index];
      if (user.emailVerificationCode && user.emailVerificationCode === code) {
        user.emailVerified = true;
        DB.write(db);
        return res.json(user);
      } else {
        return res.status(400).json({ error: 'Invalid verification code / Kodi ya uthibitisho si sahihi' });
      }
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/users/:id/resend-code', (req, res) => {
    try {
      const db = DB.get();
      const index = db.users.findIndex(u => u.id === req.params.id);
      if (index === -1) {
        return res.status(404).json({ error: 'User not found' });
      }

      const code = Math.floor(1000 + Math.random() * 9000).toString();
      db.users[index].emailVerificationCode = code;
      db.users[index].emailVerified = false;
      DB.write(db);
      res.json(db.users[index]);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/users/login', (req, res) => {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required / Barua pepe na nenosiri vinahitajika' });
      }

      const db = DB.get();
      const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());

      if (!user) {
        return res.status(401).json({ error: 'Invalid email or password / Barua pepe au nenosiri si sahihi' });
      }

      // Check password. Fallback to '123456' for users initialized before password feature
      const storedPassword = user.password || '123456';
      if (storedPassword !== password) {
        return res.status(401).json({ error: 'Invalid email or password / Barua pepe au nenosiri si sahihi' });
      }

      res.json(user);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/users/:id/verify-request', (req, res) => {
    try {
      const db = DB.get();
      const index = db.users.findIndex(u => u.id === req.params.id);
      if (index === -1) {
        return res.status(404).json({ error: 'User not found' });
      }

      // Record verification request flag for Admin approval
      db.users[index].verificationRequested = true;
      DB.write(db);
      res.json(db.users[index]);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // 3. Blog Endpoints
  app.get('/api/blogs', (req, res) => {
    try {
      const db = DB.get();
      res.json(db.blogPosts);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // 4. Payment & Premiums
  app.post('/api/payments/checkout', (req, res) => {
    try {
      const { userId, adId, amount, phone, provider, planType } = req.body;
      if (!userId || !adId || !amount || !phone || !provider) {
        return res.status(400).json({ error: 'Missing payment parameters' });
      }

      const db = DB.get();
      const ad = db.ads.find(a => a.id === adId);
      if (!ad) {
        return res.status(404).json({ error: 'Ad not found' });
      }

      const payment: Payment = {
        id: generateId('pay'),
        userId,
        adId,
        adTitle: ad.title,
        amount: Number(amount),
        phone,
        provider,
        status: 'success', // Auto-approve simulation for stellar UX!
        createdAt: new Date().toISOString(),
        reference: `TXN-${Math.floor(100000 + Math.random() * 900000)}`
      };

      // Set ad premium status based on plan
      const adIndex = db.ads.findIndex(a => a.id === adId);
      if (adIndex !== -1) {
        if (planType === 'sponsored') {
          db.ads[adIndex].isSponsored = true;
        } else {
          db.ads[adIndex].isPremium = true;
        }
      }

      db.payments.push(payment);

      // Create notification
      const notification: Notification = {
        id: generateId('not'),
        userId,
        titleEn: 'Ad Promoted Successfully!',
        titleSw: 'Tangazo Limeratibiwa Kikamilifu!',
        messageEn: `Your payment of TZS ${Number(amount).toLocaleString()} via ${provider.toUpperCase()} has been processed. Your ad "${ad.title}" is now active!`,
        messageSw: `Malipo yako ya TZS ${Number(amount).toLocaleString()} kupitia ${provider.toUpperCase()} yamefanikiwa. Tangazo lako "${ad.title}" sasa lipo Hewani!`,
        createdAt: new Date().toISOString(),
        read: false
      };
      db.notifications.push(notification);

      DB.write(db);
      res.status(201).json({ success: true, payment });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // 5. Admin Stats & Dashboard
  app.get('/api/admin/stats', (req, res) => {
    try {
      const db = DB.get();
      const totalAds = db.ads.length;
      const totalUsers = db.users.length;
      const premiumAds = db.ads.filter(a => a.isPremium || a.isSponsored).length;
      const totalReports = db.reports.length;
      const totalRevenue = db.payments.reduce((sum, p) => sum + p.amount, 0);

      res.json({
        totalAds,
        totalUsers,
        premiumAds,
        totalReports,
        totalRevenue,
        recentPayments: db.payments.slice(0, 5),
        reports: db.reports
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get('/api/admin/reports', (req, res) => {
    try {
      const db = DB.get();
      res.json(db.reports);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/admin/reports/:id/resolve', (req, res) => {
    try {
      const db = DB.get();
      const index = db.reports.findIndex(r => r.id === req.params.id);
      if (index === -1) {
        return res.status(404).json({ error: 'Report not found' });
      }

      db.reports[index].status = 'resolved';
      DB.write(db);
      res.json(db.reports[index]);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get('/api/admin/users', (req, res) => {
    try {
      const db = DB.get();
      res.json(db.users);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.put('/api/users/:id/role', (req, res) => {
    try {
      const { role } = req.body;
      const db = DB.get();
      const idx = db.users.findIndex(u => u.id === req.params.id);
      if (idx === -1) {
        return res.status(404).json({ error: 'User not found' });
      }
      const targetUser = db.users[idx];
      if (role === 'admin' && targetUser.email.toLowerCase() !== 'matangazocenter@gmail.com') {
        return res.status(403).json({ error: 'Huruhusiwi kumpa mtu mwingine jukumu la Admin. Admin pekee ni matangazocenter@gmail.com / Only matangazocenter@gmail.com can be admin.' });
      }
      db.users[idx].role = role;
      DB.write(db);
      res.json(db.users[idx]);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.put('/api/users/:id/verify', (req, res) => {
    try {
      const { isVerified } = req.body;
      const db = DB.get();
      const idx = db.users.findIndex(u => u.id === req.params.id);
      if (idx === -1) {
        return res.status(404).json({ error: 'User not found' });
      }
      db.users[idx].isVerified = !!isVerified;
      if (!!isVerified) {
        db.users[idx].verificationRequested = false;
      }
      DB.write(db);
      res.json(db.users[idx]);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.put('/api/users/:id/avatar', (req, res) => {
    try {
      const { avatar } = req.body;
      const db = DB.get();
      const idx = db.users.findIndex(u => u.id === req.params.id);
      if (idx === -1) {
        return res.status(404).json({ error: 'User not found' });
      }
      db.users[idx].avatar = avatar;
      DB.write(db);
      res.json(db.users[idx]);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.put('/api/users/:id/password', (req, res) => {
    try {
      const { password } = req.body;
      if (!password || password.trim().length < 4) {
        return res.status(400).json({ error: 'Nenosiri lazima liwe na herufi 4 au zaidi / Password must be at least 4 characters long.' });
      }
      const db = DB.get();
      const idx = db.users.findIndex(u => u.id === req.params.id);
      if (idx === -1) {
        return res.status(404).json({ error: 'User not found / Mtumiaji hajapatikana' });
      }
      db.users[idx].password = password;
      DB.write(db);
      res.json(db.users[idx]);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get('/api/settings', (req, res) => {
    try {
      const db = DB.get();
      res.json(db.settings);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.put('/api/settings', (req, res) => {
    try {
      const db = DB.get();
      db.settings = { ...db.settings, ...req.body };
      DB.write(db);
      res.json(db.settings);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/blogs', (req, res) => {
    try {
      const { titleEn, titleSw, excerptEn, excerptSw, contentEn, contentSw, imageUrl, author } = req.body;
      const db = DB.get();
      const newPost: BlogPost = {
        id: generateId('blog'),
        titleEn,
        titleSw,
        excerptEn,
        excerptSw,
        contentEn,
        contentSw,
        imageUrl: imageUrl || 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=800&h=500&q=80',
        author: author || 'Admin',
        date: new Date().toISOString().split('T')[0]
      };
      db.blogPosts.unshift(newPost);
      DB.write(db);
      res.status(201).json(newPost);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.put('/api/blogs/:id', (req, res) => {
    try {
      const db = DB.get();
      const idx = db.blogPosts.findIndex(b => b.id === req.params.id);
      if (idx === -1) {
        return res.status(404).json({ error: 'Blog post not found' });
      }
      db.blogPosts[idx] = {
        ...db.blogPosts[idx],
        ...req.body,
        id: db.blogPosts[idx].id // protect ID
      };
      DB.write(db);
      res.json(db.blogPosts[idx]);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.delete('/api/blogs/:id', (req, res) => {
    try {
      const db = DB.get();
      const idx = db.blogPosts.findIndex(b => b.id === req.params.id);
      if (idx === -1) {
        return res.status(404).json({ error: 'Blog post not found' });
      }
      db.blogPosts.splice(idx, 1);
      DB.write(db);
      res.json({ success: true, message: 'Blog deleted successfully' });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // 6. Gemini-powered smart categorization & Swahili/English correction helper
  app.post('/api/ai/categorize', async (req, res) => {
    try {
      const { title, description } = req.body;
      if (!title) {
        return res.status(400).json({ error: 'Ad title is required / Kichwa cha habari kinahitajika' });
      }

      let responseText = '';
      try {
        const ai = getAiClient();
        const prompt = `You are the Matangazo Point AI assistant. Based on this product title: "${title}" and optional description: "${description || ''}".
        Suggest:
        1. The best matching category out of these 10: "Nyumba", "Magari", "Viwanja", "Ajira", "Simu & Electronics", "Mitumba & Nguo", "Samani", "Mifugo & Kilimo", "Biashara Zinauzwa", "Bidhaa Mbalimbali".
        2. Create a clean, elegant bilingual (Swahili first, then English) description that increases buyer trust.
        3. Formulate key specifications/tags suitable for this item.
        Respond in clean JSON format with these exact keys: "suggestedCategory", "bilingualDescription", "tags" (string array). Do not include any markdown fences like \`\`\`json or similar.`;

        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: prompt,
        });

        const rawText = response.text || '';
        // Clean markdown backticks if any
        const cleanedText = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
        const result = JSON.parse(cleanedText);
        return res.json(result);
      } catch (aiErr: any) {
        console.warn('AI integration failed, returning offline guess:', aiErr.message);
        // Fallback offline matching logic
        const t = title.toLowerCase();
        let cat = 'Bidhaa Mbalimbali';
        if (t.includes('nyumba') || t.includes('fremu') || t.includes('kupanga') || t.includes('apartment')) cat = 'Nyumba';
        else if (t.includes('gari') || t.includes('toyota') || t.includes('rav4') || t.includes('ist') || t.includes('pikipiki')) cat = 'Magari';
        else if (t.includes('kiwanja') || t.includes('ekari') || t.includes('shamba') || t.includes('plot')) cat = 'Viwanja';
        else if (t.includes('kazi') || t.includes('ajira') || t.includes('mhasibu') || t.includes('it') || t.includes('senior')) cat = 'Ajira';
        else if (t.includes('simu') || t.includes('iphone') || t.includes('samsung') || t.includes('laptop') || t.includes('electronics')) cat = 'Simu & Electronics';
        else if (t.includes('nguo') || t.includes('mitumba') || t.includes('suti') || t.includes('viatu') || t.includes('fashoni')) cat = 'Mitumba & Nguo';
        else if (t.includes('sofa') || t.includes('kiti') || t.includes('samani') || t.includes('kitanda') || t.includes('table')) cat = 'Samani';
        else if (t.includes('ngombe') || t.includes('kilimo') || t.includes('mifugo') || t.includes('kuku') || t.includes('tractor')) cat = 'Mifugo & Kilimo';
        else if (t.includes('duka') || t.includes('biashara ya') || t.includes('inauzwa')) cat = 'Biashara Zinauzwa';

        return res.json({
          suggestedCategory: cat,
          bilingualDescription: `${title}\n\nThis is a premium listing on Matangazo Point. Contact seller for exact details. / Tangazo hili limethibitishwa. Wasiliana na muuzaji kwa maelezo zaidi.`,
          tags: [cat, 'Tanzania', 'Matangazo']
        });
      }
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Proxy image download to avoid CORS and force download as JPEG
  app.get('/api/download-image', async (req, res) => {
    try {
      const { url, title } = req.query;
      if (!url) {
        return res.status(400).json({ error: 'url parameter is required' });
      }

      const imageUrl = decodeURIComponent(url.toString());
      const response = await fetch(imageUrl);
      if (!response.ok) {
        throw new Error('Failed to fetch image from source');
      }

      const arrayBuffer = await response.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      const safeTitle = (title ? title.toString() : 'matangazo-ad')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')
        .substring(0, 50);

      res.setHeader('Content-Type', 'image/jpeg');
      res.setHeader('Content-Disposition', `attachment; filename="${safeTitle || 'ad-image'}.jpg"`);
      res.send(buffer);
    } catch (error: any) {
      console.error('Image proxy error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // --- MESSAGING & CHAT ENDPOINTS ---

  // Get chat messages between logged-in buyer and seller for a specific ad
  app.get('/api/messages', (req, res) => {
    try {
      const { adId, buyerId } = req.query;
      if (!adId || !buyerId) {
        return res.status(400).json({ error: 'adId and buyerId are required' });
      }

      const db = DB.get();
      const ad = db.ads.find(a => a.id === adId);
      if (!ad) {
        return res.status(404).json({ error: 'Ad not found' });
      }
      const sellerId = ad.sellerId;

      const chatMessages = (db.messages || []).filter(msg => 
        msg.adId === adId && (
          (msg.senderId === buyerId && msg.receiverId === sellerId) ||
          (msg.senderId === sellerId && msg.receiverId === buyerId)
        )
      );

      res.json(chatMessages);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Save a new chat message
  app.post('/api/messages', (req, res) => {
    try {
      const { adId, adTitle, senderId, senderName, receiverId, content } = req.body;
      if (!adId || !senderId || !senderName || !receiverId || !content) {
        return res.status(400).json({ error: 'Missing required message parameters' });
      }

      const db = DB.get();
      const newMessage: Message = {
        id: generateId('msg'),
        adId,
        adTitle: adTitle || 'Listing',
        senderId,
        senderName,
        receiverId,
        content,
        createdAt: new Date().toISOString()
      };

      if (!db.messages) db.messages = [];
      db.messages.push(newMessage);
      DB.write(db);

      res.status(201).json(newMessage);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Generate 3 contextual initial questions using Gemini
  app.post('/api/ai/chat-suggestions', async (req, res) => {
    try {
      const { adId } = req.body;
      if (!adId) {
        return res.status(400).json({ error: 'adId is required' });
      }

      const db = DB.get();
      const ad = db.ads.find(a => a.id === adId);
      if (!ad) {
        return res.status(404).json({ error: 'Ad not found' });
      }

      try {
        const ai = getAiClient();
        const prompt = `You are an AI assistant for Matangazo Point, a premium Tanzanian classifieds marketplace.
        We need to generate 3 smart, context-specific bilingual (Swahili and English) quick question suggestions that a potential buyer can ask the seller regarding this ad.
        
        Ad Details:
        - Title: "${ad.title}"
        - Category: "${ad.category}"
        - Price: TZS ${ad.price.toLocaleString()}
        - Description: "${ad.description}"
        - Location: ${ad.wilaya}, ${ad.mkoa}
        - Seller Name: "${ad.sellerName}"

        Generate exactly 3 suggestions. Each suggestion must be a single short line containing the Swahili question, followed by an elegant English translation (e.g., "Habari ${ad.sellerName}, je, hii bado ipo? / Hi ${ad.sellerName}, is this still available?").
        Make them highly specific to the ad's item, category, price, or location!
        
        Respond ONLY in clean JSON format with this exact key:
        "suggestions" (string array of length 3). Do not include any markdown fences or formatting code like \`\`\`json.`;

        const response = await ai.models.generateContent({
          model: 'gemini-3.5-flash',
          contents: prompt,
        });

        const rawText = response.text || '';
        const cleanedText = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
        const result = JSON.parse(cleanedText);
        return res.json(result);
      } catch (aiErr: any) {
        console.warn('Failed to generate suggestions using AI, returning default template:', aiErr.message);
        // Fallback static suggestions
        return res.json({
          suggestions: [
            `Habari ${ad.sellerName}, je, hii bado ipo? / Hi ${ad.sellerName}, is this still available?`,
            `Je, bei ya TZS ${ad.price.toLocaleString()} inapungua? / Is the price of TZS ${ad.price.toLocaleString()} negotiable?`,
            `Ningependa kuiona, tunaweza kukutana wapi? / I would like to see it, where can we meet?`
          ]
        });
      }
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Generate simulated seller response using Gemini
  app.post('/api/ai/seller-reply', async (req, res) => {
    try {
      const { adId, buyerName, lastMessage, chatHistory } = req.body;
      if (!adId || !lastMessage) {
        return res.status(400).json({ error: 'adId and lastMessage are required' });
      }

      const db = DB.get();
      const ad = db.ads.find(a => a.id === adId);
      if (!ad) {
        return res.status(404).json({ error: 'Ad not found' });
      }

      try {
        const ai = getAiClient();
        const historyText = (chatHistory || []).map((msg: any) => `${msg.senderName}: ${msg.content}`).join('\n');
        
        const prompt = `You are simulating the real human seller of this listing on Matangazo Point.
        You must reply directly to the buyer's query, acting as the seller.
        
        Seller Name: "${ad.sellerName}"
        Seller Phone: "${ad.sellerPhone}"
        Buyer Name: "${buyerName || 'Mteja'}"
        
        Listing Details:
        - Title: "${ad.title}"
        - Price: TZS ${ad.price.toLocaleString()} (${ad.isNegotiable ? 'Negotiable' : 'Fixed price'})
        - Description: "${ad.description}"
        - Location: ${ad.wilaya}, ${ad.mkoa} (${ad.address})

        Current Chat History:
        ${historyText}

        Buyer's New Message:
        "${lastMessage}"

        Write a helpful, friendly, natural response from the seller's perspective. 
        - If the buyer writes in Swahili, respond in Swahili. If they write in English, respond in English. If they write in a mix, write a warm bilingual response.
        - Answer their question accurately using the listing details provided.
        - Be welcoming and invite them to inspect the item, or call you directly at ${ad.sellerPhone}.
        - Keep the response concise, realistic, and highly professional. Do not use robotic or customer-support phrases. Act like a real person selling their item.
        - Respond with ONLY the reply text itself. Do not include any JSON wrapping or markdown tags. Just the plain text message.`;

        const response = await ai.models.generateContent({
          model: 'gemini-3.5-flash',
          contents: prompt,
        });

        const replyText = (response.text || '').trim();
        return res.json({ reply: replyText });
      } catch (aiErr: any) {
        console.warn('Failed to generate seller reply using AI, returning standard offline reply:', aiErr.message);
        // Fallback static seller reply
        const defaultReply = `Habari ${buyerName || 'Mteja'}, asante kwa ujumbe wako kuhusu "${ad.title}". Ndio bado ipo. Tafadhali nipigie au nitumie ujumbe WhatsApp kwa ${ad.sellerPhone} ili tuongee zaidi na kupanga kukutana. Karibu sana! / Hi ${buyerName || 'Customer'}, thank you for your message regarding "${ad.title}". Yes, it is still available. Please call or message me on WhatsApp at ${ad.sellerPhone} so we can discuss details and arrange a meeting. Welcome!`;
        return res.json({ reply: defaultReply });
      }
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // --- VITE INTERACTION / STATIC SERVING ---

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Matangazo Point Server] Running on http://localhost:${PORT}`);
  });
}

startServer();

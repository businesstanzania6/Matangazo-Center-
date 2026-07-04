import fs from 'fs';
import path from 'path';
import { User, Ad, Review, Report, Favorite, Message, Payment, BlogPost, Notification, WebsiteSettings } from '../types';

const DB_FILE = path.join(process.cwd(), 'src', 'db', 'db.json');

interface DatabaseSchema {
  users: User[];
  ads: Ad[];
  reviews: Review[];
  reports: Report[];
  favorites: Favorite[];
  messages: Message[];
  payments: Payment[];
  blogPosts: BlogPost[];
  notifications: Notification[];
  settings?: WebsiteSettings;
}

const DEFAULT_SETTINGS: WebsiteSettings = {
  heroTitleSw: 'Soko Lako la Kisasa la Matangazo Tanzania',
  heroTitleEn: 'Your Modern Classifieds Marketplace in Tanzania',
  heroSubtitleSw: 'Nunua na uuze viwanja, magari, nyumba, simu, nguo, samani na kupata ajira kwa urahisi na usalama.',
  heroSubtitleEn: 'Buy and sell plots, vehicles, houses, phones, apparel, furniture, and find jobs instantly.',
  contactPhone: '+255 712 345 678',
  contactEmail: 'support@matangazocenter.co.tz',
  officeLocation: 'Mwenge Coca-Cola Road, Dar es Salaam'
};

const DEFAULT_USERS: User[] = [
  {
    id: 'usr-admin',
    name: 'Matangazo Center Admin',
    email: 'matangazocenter@gmail.com',
    phone: '0712345678',
    mkoa: 'Dar es Salaam',
    wilaya: 'Ilala',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80',
    isVerified: true,
    createdAt: new Date('2026-01-01').toISOString(),
    role: 'admin',
    password: 'password'
  },
  {
    id: 'usr-1',
    name: 'Joseph Swai',
    email: 'joseph@swai.com',
    phone: '0754889922',
    mkoa: 'Arusha',
    wilaya: 'Arusha Mjini',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80',
    isVerified: true,
    createdAt: new Date('2026-02-15').toISOString(),
    role: 'user'
  },
  {
    id: 'usr-2',
    name: 'Fatma Juma',
    email: 'fatma@juma.co.tz',
    phone: '0655443322',
    mkoa: 'Dar es Salaam',
    wilaya: 'Kinondoni',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&h=150&q=80',
    isVerified: true,
    createdAt: new Date('2026-03-20').toISOString(),
    role: 'user'
  },
  {
    id: 'usr-3',
    name: 'Baraka Kamau',
    email: 'baraka@kamau.com',
    phone: '0788112233',
    mkoa: 'Mwanza',
    wilaya: 'Nyamagana',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&h=150&q=80',
    isVerified: false,
    createdAt: new Date('2026-04-10').toISOString(),
    role: 'user'
  }
];

const DEFAULT_ADS: Ad[] = [
  {
    id: 'ad-1',
    title: 'Nyumba ya Kisasa ya Vyumba 3 Inauzwa Kigamboni',
    description: 'Nyumba mpya ya kisasa inauzwa Kigamboni, Dar es Salaam. Ina vyumba 3 vya kulala (vawili ni self-contained), sebule kubwa, jiko la kisasa, fensi na parking kubwa. Ipo mita 500 tu kutoka lami. Ina hati miliki safi na umeme upo wa kutosha. Bei inazungumzika.\n\nBeautiful brand new 3-bedroom house for sale in Kigamboni, Dar es Salaam. 3 spacious bedrooms (2 ensuite), huge living room, modern kitchen, fully fenced with wide parking. Just 500m from the main paved road. Clean title deed and electricity set up.',
    category: 'Nyumba',
    price: 185000000,
    isNegotiable: true,
    mkoa: 'Dar es Salaam',
    wilaya: 'Kigamboni',
    address: 'Kibada, karibu na Shule ya Msingi',
    imageUrls: [
      'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=800&h=500&q=80',
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&h=500&q=80',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&h=500&q=80'
    ],
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    sellerId: 'usr-2',
    sellerName: 'Fatma Juma',
    sellerPhone: '0655443322',
    isPremium: true,
    isSponsored: true,
    views: 420,
    whatsappClicks: 34,
    callClicks: 18,
    rating: 4.8,
    createdAt: new Date('2026-06-15T12:00:00').toISOString(),
    status: 'active'
  },
  {
    id: 'ad-2',
    title: 'Toyota Rav4 ya Mwaka 2015 - Nzuri Sana',
    description: 'Inauzwa Toyota Rav4 ya mwaka 2015, injini cc 2000, rangi ya fedha (silver), haina changamoto yoyote, gear box ipo vizuri sana na AC inabaridi kali sana. Imesajiliwa kwa namba DF, imetembea kilomita 85,000 tu. Karibu uikague, ipo Arusha Mjini.\n\nToyota Rav4 year 2015 for sale. 2000cc engine, silver color, absolute pristine condition, smooth automatic transmission and chilling AC. DF registration, only 85,000 km driven. Welcome for inspection in Arusha Town.',
    category: 'Magari',
    price: 34500000,
    isNegotiable: true,
    mkoa: 'Arusha',
    wilaya: 'Arusha Mjini',
    address: 'Suye, karibu na Suye Hill',
    imageUrls: [
      'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=800&h=500&q=80',
      'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=800&h=500&q=80'
    ],
    sellerId: 'usr-1',
    sellerName: 'Joseph Swai',
    sellerPhone: '0754889922',
    isPremium: true,
    isSponsored: false,
    views: 280,
    whatsappClicks: 15,
    callClicks: 9,
    rating: 4.5,
    createdAt: new Date('2026-06-20T14:30:00').toISOString(),
    status: 'active'
  },
  {
    id: 'ad-3',
    title: 'Kiwanja cha Makazi Ekari 1 Kinauzwa Bunju A',
    description: 'Kiwanja kizuri sana cha makazi au biashara kinauzwa Bunju A, Dar es Salaam. Kina ukubwa wa Ekari 1 (SQM 4000), kipo tambarare hakina mafuriko na huduma zote za kijamii kama maji, umeme na barabara zipo vizuri sana. Kina hati safi.\n\nPrisinte 1-acre residential/commercial plot for sale in Bunju A, Dar es Salaam. 4000 SQM flat land with zero flooding, clean layout. Water, electricity, and road accessibility are excellent. Complete clean title deed ready.',
    category: 'Viwanja',
    price: 95000000,
    isNegotiable: false,
    mkoa: 'Dar es Salaam',
    wilaya: 'Kinondoni',
    address: 'Bunju A, karibu na Mbuyuni',
    imageUrls: [
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&h=500&q=80'
    ],
    sellerId: 'usr-2',
    sellerName: 'Fatma Juma',
    sellerPhone: '0655443322',
    isPremium: false,
    isSponsored: false,
    views: 112,
    whatsappClicks: 4,
    callClicks: 2,
    rating: 0,
    createdAt: new Date('2026-06-22T09:15:00').toISOString(),
    status: 'active'
  },
  {
    id: 'ad-4',
    title: 'Nafasi ya Kazi: Mhasibu Mwandamizi (Senior Accountant)',
    description: 'Kampuni yetu iliyopo Dodoma inatafuta Mhasibu Mwandamizi mwenye uzoefu kuanzia miaka 3 na elimu ya shahada ya kwanza ya uhasibu (B.Com Accounts au sawa na hiyo) na CPA (T). Tuma wasifu wako (CV) kupitia mfumo au piga simu kwa maelezo.\n\nOur company based in Dodoma is seeking a Senior Accountant with 3+ years of experience, Bachelor in Accounting and CPA (T). Send your CV or call for more details.',
    category: 'Ajira',
    price: 1500000,
    isNegotiable: true,
    mkoa: 'Dodoma',
    wilaya: 'Dodoma Mjini',
    address: 'Area D, Dodoma',
    imageUrls: [
      'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=800&h=500&q=80'
    ],
    sellerId: 'usr-admin',
    sellerName: 'Matangazo Center Admin',
    sellerPhone: '0712345678',
    isPremium: false,
    isSponsored: true,
    views: 520,
    whatsappClicks: 45,
    callClicks: 25,
    rating: 5.0,
    createdAt: new Date('2026-06-18T10:00:00').toISOString(),
    status: 'active'
  },
  {
    id: 'ad-5',
    title: 'iPhone 14 Pro Max 256GB - Original na Box Lake',
    description: 'iPhone 14 Pro Max inauzwa, ina nafasi ya 256GB, rangi ya Deep Purple. Battery health ipo 92%, haina mkwaruzo wala ufa wowote. Inakuja na box lake, kebo ya chaji na protective glass imewekwa tayari. Bei ishapungua.\n\niPhone 14 Pro Max for sale, 256GB storage, Deep Purple. 92% battery health, completely flawless without scratches or cracks. Comes with original box, cable, and pre-installed protective glass. Price is slightly negotiable.',
    category: 'Simu & Electronics',
    price: 1850000,
    isNegotiable: true,
    mkoa: 'Mwanza',
    wilaya: 'Nyamagana',
    address: 'Rock City Mall, Mwanza',
    imageUrls: [
      'https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=800&h=500&q=80',
      'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?auto=format&fit=crop&w=800&h=500&q=80'
    ],
    sellerId: 'usr-3',
    sellerName: 'Baraka Kamau',
    sellerPhone: '0788112233',
    isPremium: true,
    isSponsored: false,
    views: 310,
    whatsappClicks: 28,
    callClicks: 14,
    rating: 4.2,
    createdAt: new Date('2026-06-25T15:20:00').toISOString(),
    status: 'active'
  },
  {
    id: 'ad-6',
    title: 'Mifugo: Ng’ombe 5 wa Maziwa (Friesian Crosses)',
    description: 'Inauzwa ng’ombe watano wa maziwa, ni Friesian crosses (chotara), wanatoa wastani wa lita 15 hadi 20 kila mmoja kwa siku. Wamechanjwa chanjo zote, wana afya nzuri sana na wapo kwenye mazingira bora. Wapo Mbeya.\n\nFive high-yielding dairy cows (Friesian Crosses) for sale in Mbeya. Producing an average of 15 to 20 liters daily. Fully vaccinated, healthy, and raised in clean farming standards.',
    category: 'Mifugo & Kilimo',
    price: 2200000,
    isNegotiable: true,
    mkoa: 'Mbeya',
    wilaya: 'Mbeya Mjini',
    address: 'Sisimba, Mbeya',
    imageUrls: [
      'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&w=800&h=500&q=80'
    ],
    sellerId: 'usr-1',
    sellerName: 'Joseph Swai',
    sellerPhone: '0754889922',
    isPremium: false,
    isSponsored: false,
    views: 95,
    whatsappClicks: 8,
    callClicks: 5,
    rating: 0,
    createdAt: new Date('2026-06-26T08:00:00').toISOString(),
    status: 'active'
  },
  {
    id: 'ad-7',
    title: 'Sofa Set Mpya ya Vyumba 5 (L-Shape Modern Sofa)',
    description: 'Sofa set nzuri sana ya kisasa yenye umbo la L-shape, inatoshea watu 5 hadi 6 kwa raha zao. Imetengenezwa kwa vitambaa imara vya katani na mbao imara za mkongo. Rangi ya kijivu (grey) yenye mito yenye kupendeza. Inakuja na meza ya katikati.\n\nModern L-shape sofa set, accommodates 5-6 people comfortably. Built with heavy-duty fabric and premium Mkongo hardwood. Elegant dark grey color with decorative pillows. Free coffee table included.',
    category: 'Samani',
    price: 1250000,
    isNegotiable: false,
    mkoa: 'Dar es Salaam',
    wilaya: 'Kinondoni',
    address: 'Mwenge Coca-Cola, Dar es Salaam',
    imageUrls: [
      'https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?auto=format&fit=crop&w=800&h=500&q=80',
      'https://images.unsplash.com/photo-1484101403633-562f891dc89a?auto=format&fit=crop&w=800&h=500&q=80'
    ],
    sellerId: 'usr-2',
    sellerName: 'Fatma Juma',
    sellerPhone: '0655443322',
    isPremium: true,
    isSponsored: false,
    views: 185,
    whatsappClicks: 12,
    callClicks: 6,
    rating: 4.7,
    createdAt: new Date('2026-06-24T11:45:00').toISOString(),
    status: 'active'
  }
];

const DEFAULT_BLOGS: BlogPost[] = [
  {
    id: 'blog-1',
    titleEn: 'How to Safely Sell Items Online in Tanzania',
    titleSw: 'Jinsi ya Kuuza Bidhaa Mtandaoni kwa Usalama Tanzania',
    excerptEn: 'Learn key tips on verifying buyers, safe meetups, and receiving secure mobile money payments.',
    excerptSw: 'Jifunze vidokezo muhimu vya kuhakikisha usalama wakati wa kukutana na wateja na kupokea malipo.',
    contentEn: 'Selling online is highly lucrative, but security is key. Always meet in open public places like petrol stations or malls. Never ship products before receiving verified mobile money messages. Keep a record of transactions and use reputable marketplaces like Matangazo Center.',
    contentSw: 'Kuuza mtandaoni kunaleta faida kubwa, lakini usalama ni jambo la kwanza. Kutana na mteja sehemu ya wazi kama vituo vya mafuta au maduka makubwa. Usitume bidhaa kabla ya kuhakikisha umepokea malipo halali ya simu au benki.',
    imageUrl: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=800&h=500&q=80',
    author: 'Administrator',
    date: '2026-06-10'
  },
  {
    id: 'blog-2',
    titleEn: 'The Growth of Real Estate in Kigamboni and Bunju',
    titleSw: 'Kukua kwa Soko la Nyumba na Viwanja Kigamboni na Bunju',
    excerptEn: 'An in-depth analysis of why land prices are soaring in Dar es Salaam outposts and investment tips.',
    excerptSw: 'Uchambuzi wa kina kwanini bei za viwanja zinapanda kwa kasi maeneo ya pembezoni mwa Dar es Salaam.',
    contentEn: 'Kigamboni and Bunju have become hotbeds for real estate. Infrastructure developments such as bridges, better road networks, and water utilities have triggered this boom. Investors are securing plots now for future resale or building residential estates.',
    contentSw: 'Maeneo ya Kigamboni na Bunju yamekuwa kivutio kikubwa cha uwekezaji wa ardhi. Miradi ya barabara, daraja na miundombinu imefanya viwanja kupanda bei kwa kasi. Nunua kiwanja sasa ili upate faida kubwa miaka ijayo.',
    imageUrl: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=800&h=500&q=80',
    author: 'Mchambuzi wa Ardhi',
    date: '2026-06-20'
  }
];

const DEFAULT_REVIEWS: Review[] = [
  {
    id: 'rev-1',
    adId: 'ad-1',
    reviewerName: 'Ally Mkazi',
    rating: 5,
    comment: 'Nyumba nzuri sana na muuzaji Fatma ni mtu muaminifu na muungwana sana.',
    createdAt: new Date('2026-06-16T10:00:00').toISOString()
  },
  {
    id: 'rev-2',
    adId: 'ad-2',
    reviewerName: 'Khalfan Arusha',
    rating: 4,
    comment: 'Gari lipo vizuri sana, tulifanya majaribio na nimeridhika na uaminifu wake.',
    createdAt: new Date('2026-06-21T16:00:00').toISOString()
  }
];

export class DB {
  static get(): DatabaseSchema {
    let db: DatabaseSchema;
    if (!fs.existsSync(DB_FILE)) {
      const dir = path.dirname(DB_FILE);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      db = {
        users: DEFAULT_USERS,
        ads: DEFAULT_ADS,
        reviews: DEFAULT_REVIEWS,
        reports: [],
        favorites: [],
        messages: [],
        payments: [],
        blogPosts: DEFAULT_BLOGS,
        notifications: [],
        settings: DEFAULT_SETTINGS
      };
      fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
    } else {
      try {
        const content = fs.readFileSync(DB_FILE, 'utf-8');
        db = JSON.parse(content);
        if (!db.settings) {
          db.settings = DEFAULT_SETTINGS;
        }
      } catch (e) {
        console.error('Error reading database file, returning default schema', e);
        db = {
          users: DEFAULT_USERS,
          ads: DEFAULT_ADS,
          reviews: DEFAULT_REVIEWS,
          reports: [],
          favorites: [],
          messages: [],
          payments: [],
          blogPosts: DEFAULT_BLOGS,
          notifications: [],
          settings: DEFAULT_SETTINGS
        };
      }
    }

    // ENFORCE EXCLUSIVE ADMIN POLICY:
    // 1. Ensure matangazocenter@gmail.com exists and is admin and verified
    let adminExists = false;
    let modified = false;

    db.users = db.users.map(u => {
      if (u.email.toLowerCase() === 'matangazocenter@gmail.com') {
        adminExists = true;
        if (u.role !== 'admin' || !u.isVerified || !u.emailVerified) {
          modified = true;
          return { ...u, role: 'admin', isVerified: true, emailVerified: true };
        }
        return u;
      } else {
        // Anyone else must NOT be admin
        if (u.role === 'admin') {
          modified = true;
          return { ...u, role: 'user' };
        }
        return u;
      }
    });

    if (!adminExists) {
      db.users.push({
        id: 'usr-admin-matangazo',
        name: 'Matangazo Center Admin',
        email: 'matangazocenter@gmail.com',
        phone: '0712345678',
        mkoa: 'Dar es Salaam',
        wilaya: 'Kinondoni',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80',
        isVerified: true,
        createdAt: new Date().toISOString(),
        role: 'admin',
        emailVerified: true,
        password: 'password'
      });
      modified = true;
    }

    if (modified) {
      fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
    }

    return db;
  }

  static write(data: DatabaseSchema): void {
    const dir = path.dirname(DB_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  }
}
export default DB;

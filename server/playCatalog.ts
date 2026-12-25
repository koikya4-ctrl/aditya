import crypto from 'crypto';
import type { AppListing } from '../src/types/store.ts';

interface PlaySeedItem {
  app_name: string;
  package_name: string;
  developer_name: string;
  category: string;
  tagline: string;
  icon_accent: string;
  icon_initials: string;
}

function sha256(input: string): string {
  return crypto.createHash('sha256').update(input).digest('hex');
}

const PLAY_CATALOG_SEEDS: PlaySeedItem[] = [
  // Social & Communication
  { app_name: 'WhatsApp Messenger', package_name: 'com.whatsapp', developer_name: 'WhatsApp LLC', category: 'Social', tagline: 'Simple, reliable, private messaging and calling worldwide', icon_accent: '#15803D', icon_initials: 'WA' },
  { app_name: 'WhatsApp Business', package_name: 'com.whatsapp.w4b', developer_name: 'WhatsApp LLC', category: 'Social', tagline: 'Official business catalog, quick replies, and customer chat', icon_accent: '#166534', icon_initials: 'WB' },
  { app_name: 'Telegram', package_name: 'org.telegram.messenger', developer_name: 'Telegram FZ-LLC', category: 'Social', tagline: 'Fast cloud-synced messaging, channels, and large groups', icon_accent: '#0284C7', icon_initials: 'TG' },
  { app_name: 'Instagram', package_name: 'com.instagram.android', developer_name: 'Instagram', category: 'Social', tagline: 'Photos, Reels, Stories, and direct creator messaging', icon_accent: '#BE185D', icon_initials: 'IG' },
  { app_name: 'Facebook', package_name: 'com.facebook.katana', developer_name: 'Meta Platforms, Inc.', category: 'Social', tagline: 'Connect with communities, friends, groups, and local Marketplace', icon_accent: '#1D4ED8', icon_initials: 'FB' },
  { app_name: 'X', package_name: 'com.twitter.android', developer_name: 'X Corp.', category: 'Social', tagline: 'Real-time news, live conversations, and public updates', icon_accent: '#0F172A', icon_initials: 'X' },
  { app_name: 'Snapchat', package_name: 'com.snapchat.android', developer_name: 'Snap Inc.', category: 'Social', tagline: 'Camera-first messaging, Stories, and Snap Map', icon_accent: '#CA8A04', icon_initials: 'SC' },
  { app_name: 'Discord', package_name: 'com.discord', developer_name: 'Discord Inc.', category: 'Social', tagline: 'Voice, video, and text communities for gaming and teams', icon_accent: '#4338CA', icon_initials: 'DC' },
  { app_name: 'LinkedIn', package_name: 'com.linkedin.android', developer_name: 'LinkedIn', category: 'Social', tagline: 'Professional network, job discovery, and career updates', icon_accent: '#0369A1', icon_initials: 'IN' },
  { app_name: 'Signal Private Messenger', package_name: 'org.thoughtcrime.securesms', developer_name: 'Signal Foundation', category: 'Social', tagline: 'End-to-end encrypted messaging and private voice calls', icon_accent: '#1E40AF', icon_initials: 'SG' },
  { app_name: 'Truecaller', package_name: 'com.truecaller', developer_name: 'True Software Scandinavia AB', category: 'Social', tagline: 'Caller ID, spam protection, and smart call blocking', icon_accent: '#0284C7', icon_initials: 'TC' },
  { app_name: 'ShareChat', package_name: 'in.mohalla.sharechat', developer_name: 'ShareChat', category: 'Social', tagline: 'Regional Indian social feed across 15+ languages', icon_accent: '#334155', icon_initials: 'SH' },

  // Payments & Finance
  { app_name: 'Google Pay', package_name: 'com.google.android.apps.nbu.paisa.user', developer_name: 'Google LLC', category: 'Finance', tagline: 'UPI payments, bill recharges, and fast merchant transfers', icon_accent: '#0F766E', icon_initials: 'GP' },
  { app_name: 'PhonePe', package_name: 'com.phonepe.app', developer_name: 'PhonePe', category: 'Finance', tagline: 'UPI money transfers, recharges, insurance, and investments', icon_accent: '#5B21B6', icon_initials: 'PE' },
  { app_name: 'Paytm', package_name: 'net.one97.paytm', developer_name: 'Paytm', category: 'Finance', tagline: 'UPI payments, travel bookings, utility bills, and wallet', icon_accent: '#0369A1', icon_initials: 'PT' },
  { app_name: 'BHIM UPI', package_name: 'in.org.npci.upiapp', developer_name: 'NPCI', category: 'Finance', tagline: 'Official Government of India UPI payments application', icon_accent: '#0F766E', icon_initials: 'BH' },
  { app_name: 'CRED', package_name: 'com.dreamplug.androidapp', developer_name: 'CRED', category: 'Finance', tagline: 'Credit card bill payments, rewards, and UPI finance hub', icon_accent: '#111827', icon_initials: 'CR' },
  { app_name: 'Groww', package_name: 'com.nextbillion.groww', developer_name: 'Groww', category: 'Finance', tagline: 'Stocks, mutual funds, SIPs, IPOs, and F&O investing', icon_accent: '#059669', icon_initials: 'GW' },
  { app_name: 'Zerodha Kite', package_name: 'com.zerodha.kite3', developer_name: 'Zerodha', category: 'Finance', tagline: 'Fast, lightweight stock market trading and portfolio tracking', icon_accent: '#C2410C', icon_initials: 'ZK' },
  { app_name: 'YONO SBI', package_name: 'com.sbi.lotusintouch', developer_name: 'State Bank of India', category: 'Finance', tagline: 'Official State Bank of India digital banking app', icon_accent: '#1D4ED8', icon_initials: 'SB' },

  // Entertainment & Streaming
  { app_name: 'YouTube', package_name: 'com.google.android.youtube', developer_name: 'Google LLC', category: 'Entertainment', tagline: 'Videos, live streams, Shorts, and creator subscriptions', icon_accent: '#B91C1C', icon_initials: 'YT' },
  { app_name: 'YouTube Music', package_name: 'com.google.android.apps.youtube.music', developer_name: 'Google LLC', category: 'Entertainment', tagline: 'Official songs, albums, playlists, and live performances', icon_accent: '#991B1B', icon_initials: 'YM' },
  { app_name: 'Spotify', package_name: 'com.spotify.music', developer_name: 'Spotify AB', category: 'Entertainment', tagline: 'Music streaming, podcasts, audiobooks, and daily mixes', icon_accent: '#15803D', icon_initials: 'SP' },
  { app_name: 'Netflix', package_name: 'com.netflix.mediaclient', developer_name: 'Netflix, Inc.', category: 'Entertainment', tagline: 'Movies, series, documentaries, and offline downloads', icon_accent: '#DC2626', icon_initials: 'NF' },
  { app_name: 'Amazon Prime Video', package_name: 'com.amazon.avod.thirdpartyclient', developer_name: 'Amazon Mobile LLC', category: 'Entertainment', tagline: 'Original series, movies, live sports, and rentals', icon_accent: '#0369A1', icon_initials: 'PV' },
  { app_name: 'JioHotstar', package_name: 'in.startv.hotstar', developer_name: 'Novi Digital', category: 'Entertainment', tagline: 'Live cricket, movies, TV shows, and regional originals', icon_accent: '#1E3A8A', icon_initials: 'JH' },
  { app_name: 'MX Player', package_name: 'com.mxtech.videoplayer.ad', developer_name: 'Amazon MX Player', category: 'Entertainment', tagline: 'Local HD video playback and free streaming web series', icon_accent: '#2563EB', icon_initials: 'MX' },

  // Shopping & Delivery
  { app_name: 'Amazon India', package_name: 'in.amazon.mShop.android.shopping', developer_name: 'Amazon Mobile LLC', category: 'Shopping', tagline: 'Online shopping for electronics, fashion, groceries, and home', icon_accent: '#1E293B', icon_initials: 'AZ' },
  { app_name: 'Flipkart', package_name: 'com.flipkart.android', developer_name: 'Flipkart', category: 'Shopping', tagline: 'India’s online store for mobiles, fashion, and appliances', icon_accent: '#1D4ED8', icon_initials: 'FK' },
  { app_name: 'Meesho', package_name: 'com.meesho.supply', developer_name: 'Meesho', category: 'Shopping', tagline: 'Budget fashion, home essentials, and reseller storefront', icon_accent: '#9D174D', icon_initials: 'MS' },
  { app_name: 'Myntra', package_name: 'com.myntra.android', developer_name: 'Myntra', category: 'Shopping', tagline: 'Fashion, footwear, beauty, and lifestyle brands online', icon_accent: '#BE123C', icon_initials: 'MY' },
  { app_name: 'Swiggy', package_name: 'in.swiggy.android', developer_name: 'Swiggy', category: 'Shopping', tagline: 'Food delivery, Instamart groceries, and Dineout bookings', icon_accent: '#C2410C', icon_initials: 'SW' },
  { app_name: 'Zomato', package_name: 'com.application.zomato', developer_name: 'Zomato', category: 'Shopping', tagline: 'Restaurant food delivery, table dining, and reviews', icon_accent: '#B91C1C', icon_initials: 'ZM' },
  { app_name: 'Blinkit', package_name: 'com.grofers.customerapp', developer_name: 'Blink Commerce', category: 'Shopping', tagline: 'Groceries, produce, and daily essentials delivered fast', icon_accent: '#A16207', icon_initials: 'BK' },
  { app_name: 'Zepto', package_name: 'com.zeptoconsumerapp', developer_name: 'Zepto', category: 'Shopping', tagline: 'Quick grocery, snack, and household delivery service', icon_accent: '#6D28D9', icon_initials: 'ZP' },

  // Productivity & AI
  { app_name: 'Google Chrome', package_name: 'com.android.chrome', developer_name: 'Google LLC', category: 'Productivity', tagline: 'Fast, secure mobile browser with synced tabs and passwords', icon_accent: '#1D4ED8', icon_initials: 'CH' },
  { app_name: 'Gmail', package_name: 'com.google.android.gm', developer_name: 'Google LLC', category: 'Productivity', tagline: 'Email inbox with spam protection and smart organization', icon_accent: '#B91C1C', icon_initials: 'GM' },
  { app_name: 'Google Drive', package_name: 'com.google.android.apps.docs', developer_name: 'Google LLC', category: 'Productivity', tagline: 'Cloud storage, file backup, and shared team folders', icon_accent: '#0F766E', icon_initials: 'GD' },
  { app_name: 'Google Docs', package_name: 'com.google.android.apps.docs.editors.docs', developer_name: 'Google LLC', category: 'Productivity', tagline: 'Create, edit, and collaborate on documents anywhere', icon_accent: '#2563EB', icon_initials: 'DC' },
  { app_name: 'Google Maps', package_name: 'com.google.android.apps.maps', developer_name: 'Google LLC', category: 'Productivity', tagline: 'Live GPS navigation, traffic alerts, and local discovery', icon_accent: '#15803D', icon_initials: 'MP' },
  { app_name: 'Google Photos', package_name: 'com.google.android.apps.photos', developer_name: 'Google LLC', category: 'Productivity', tagline: 'Secure photo backup, search, albums, and editing tools', icon_accent: '#0284C7', icon_initials: 'PH' },
  { app_name: 'Google Keep', package_name: 'com.google.android.keep', developer_name: 'Google LLC', category: 'Productivity', tagline: 'Quick notes, voice memos, checklists, and reminders', icon_accent: '#CA8A04', icon_initials: 'KP' },
  { app_name: 'Microsoft Excel', package_name: 'com.microsoft.office.excel', developer_name: 'Microsoft Corporation', category: 'Productivity', tagline: 'Spreadsheets, formulas, pivot tables, and chart editing', icon_accent: '#166534', icon_initials: 'XL' },
  { app_name: 'Zoom Workplace', package_name: 'us.zoom.videomeetings', developer_name: 'Zoom Communications', category: 'Productivity', tagline: 'HD video meetings, screen sharing, and team chat', icon_accent: '#1D4ED8', icon_initials: 'ZM' },
  { app_name: 'Notion', package_name: 'notion.id', developer_name: 'Notion Labs, Inc.', category: 'Productivity', tagline: 'Connected notes, tasks, wikis, and project databases', icon_accent: '#1E293B', icon_initials: 'NT' },
  { app_name: 'Canva', package_name: 'com.canva.editor', developer_name: 'Canva', category: 'Productivity', tagline: 'Graphic design editor for posters, reels, slides, and logos', icon_accent: '#0891B2', icon_initials: 'CV' },
  { app_name: 'Adobe Acrobat Reader', package_name: 'com.adobe.reader', developer_name: 'Adobe', category: 'Productivity', tagline: 'View, annotate, sign, and scan PDF documents on mobile', icon_accent: '#B91C1C', icon_initials: 'PF' },
  { app_name: 'ChatGPT', package_name: 'com.openai.chatgpt', developer_name: 'OpenAI', category: 'Productivity', tagline: 'Conversational AI assistant for writing, learning, and coding', icon_accent: '#0F172A', icon_initials: 'CG' },

  // Education
  { app_name: 'Duolingo', package_name: 'com.duolingo', developer_name: 'Duolingo', category: 'Education', tagline: 'Gamified daily lessons for learning 40+ global languages', icon_accent: '#16A34A', icon_initials: 'DL' },
  { app_name: 'Khan Academy', package_name: 'org.khanacademy.android', developer_name: 'Khan Academy', category: 'Education', tagline: 'Free maths, science, computing, and exam prep lessons', icon_accent: '#0F766E', icon_initials: 'KA' },
  { app_name: 'Physics Wallah', package_name: 'xyz.penpencil.physicswala', developer_name: 'Physics Wallah', category: 'Education', tagline: 'JEE, NEET, board exam courses, and practice tests', icon_accent: '#1E293B', icon_initials: 'PW' },
  { app_name: 'Unacademy', package_name: 'com.unacademyapp', developer_name: 'Unacademy', category: 'Education', tagline: 'Live classes, mock tests, and UPSC/SSC exam preparation', icon_accent: '#059669', icon_initials: 'UN' },

  // Government, Travel & Utilities
  { app_name: 'DigiLocker', package_name: 'com.digilocker.android', developer_name: 'National eGovernance Division', category: 'Utilities', tagline: 'Official digital wallet for Aadhaar, PAN, and certificates', icon_accent: '#4338CA', icon_initials: 'DL' },
  { app_name: 'UMANG', package_name: 'in.gov.umang.negd.g2c', developer_name: 'NeGD, MeitY', category: 'Utilities', tagline: 'Unified platform for central and state government services', icon_accent: '#0369A1', icon_initials: 'UM' },
  { app_name: 'mAadhaar', package_name: 'in.gov.uidai.mAadhaarPlus', developer_name: 'UIDAI', category: 'Utilities', tagline: 'Official UIDAI app for Aadhaar services and QR verification', icon_accent: '#991B1B', icon_initials: 'MA' },
  { app_name: 'IRCTC Rail Connect', package_name: 'cris.org.in.prs.ima', developer_name: 'IRCTC', category: 'Utilities', tagline: 'Official Indian Railways train ticket booking and PNR status', icon_accent: '#1E3A8A', icon_initials: 'IR' },
  { app_name: 'Uber', package_name: 'com.ubercab', developer_name: 'Uber Technologies, Inc.', category: 'Utilities', tagline: 'Cab, auto, and moto rides with upfront trip pricing', icon_accent: '#0F172A', icon_initials: 'UB' },
  { app_name: 'Ola', package_name: 'com.olacabs.customer', developer_name: 'ANI Technologies', category: 'Utilities', tagline: 'City cab, auto, bike, and outstation ride booking', icon_accent: '#3F6212', icon_initials: 'OL' },
  { app_name: 'Rapido', package_name: 'com.rapido.passenger', developer_name: 'Rapido', category: 'Utilities', tagline: 'Affordable bike-taxi, auto, and cab commutes', icon_accent: '#A16207', icon_initials: 'RP' },
  { app_name: 'MakeMyTrip', package_name: 'com.makemytrip', developer_name: 'MakeMyTrip', category: 'Utilities', tagline: 'Flights, hotels, buses, trains, and holiday bookings', icon_accent: '#B91C1C', icon_initials: 'MM' },
  { app_name: 'VLC for Android', package_name: 'org.videolan.vlc', developer_name: 'Videolabs', category: 'Utilities', tagline: 'Open-source media player supporting all video & audio formats', icon_accent: '#C2410C', icon_initials: 'VL' },

  // Health & Fitness
  { app_name: 'Practo', package_name: 'com.practo.droid', developer_name: 'Practo', category: 'Health', tagline: 'Doctor appointments, online consultations, and lab tests', icon_accent: '#1D4ED8', icon_initials: 'PR' },
  { app_name: 'Apollo 24|7', package_name: 'com.apollo.patientapp', developer_name: 'Apollo Hospitals', category: 'Health', tagline: 'Online pharmacy, doctor consults, and diagnostic bookings', icon_accent: '#0F766E', icon_initials: 'AP' },
  { app_name: 'Tata 1mg', package_name: 'com.aranoah.healthkart.plus', developer_name: 'Tata 1mg', category: 'Health', tagline: 'Medicines, health checkups, and verified drug info', icon_accent: '#DC2626', icon_initials: '1M' },
  { app_name: 'PharmEasy', package_name: 'com.phonegap.rxpal', developer_name: 'PharmEasy', category: 'Health', tagline: 'Home medicine delivery and affordable pathology tests', icon_accent: '#059669', icon_initials: 'PE' },
  { app_name: 'Google Fit', package_name: 'com.google.android.apps.fitness', developer_name: 'Google LLC', category: 'Health', tagline: 'Activity tracking, Heart Points, and daily step goals', icon_accent: '#0284C7', icon_initials: 'GF' },
  { app_name: 'Strava', package_name: 'com.strava', developer_name: 'Strava Inc.', category: 'Health', tagline: 'GPS tracking for running, cycling, and outdoor workouts', icon_accent: '#EA580C', icon_initials: 'ST' },
  { app_name: 'MyFitnessPal', package_name: 'com.myfitnesspal.android', developer_name: 'MyFitnessPal, Inc.', category: 'Health', tagline: 'Calorie counter, nutrition journal, and macro tracker', icon_accent: '#2563EB', icon_initials: 'MF' },
  { app_name: 'HealthifyMe', package_name: 'com.healthifyme.basic', developer_name: 'HealthifyMe', category: 'Health', tagline: 'Indian diet tracker, calorie logging, and fitness coaching', icon_accent: '#16A34A', icon_initials: 'HM' },

  // Travel & Transit
  { app_name: 'Where is my Train', package_name: 'com.whereismytrain.android', developer_name: 'Google LLC', category: 'Travel', tagline: 'Live Indian Railways running status, coach position, and offline alarms', icon_accent: '#0F766E', icon_initials: 'WT' },
  { app_name: 'ixigo Trains', package_name: 'com.ixigo.train.ixitrain', developer_name: 'ixigo', category: 'Travel', tagline: 'PNR status, seat availability, and fast train ticket booking', icon_accent: '#EA580C', icon_initials: 'IX' },
  { app_name: 'redBus', package_name: 'in.redbus.android', developer_name: 'redBus', category: 'Travel', tagline: 'Intercity bus tickets, live bus tracking, and seat selection', icon_accent: '#B91C1C', icon_initials: 'RB' },
  { app_name: 'Goibibo', package_name: 'com.goibibo', developer_name: 'Goibibo', category: 'Travel', tagline: 'Hotel stays, flights, trains, and cab transfers', icon_accent: '#1D4ED8', icon_initials: 'GI' },
  { app_name: 'Airbnb', package_name: 'com.airbnb.android', developer_name: 'Airbnb', category: 'Travel', tagline: 'Unique homes, vacation rentals, and local travel experiences', icon_accent: '#BE123C', icon_initials: 'AB' },
  { app_name: 'Booking.com', package_name: 'com.booking', developer_name: 'Booking.com', category: 'Travel', tagline: 'Global hotel reservations, flights, and airport taxis', icon_accent: '#1E3A8A', icon_initials: 'BK' },
  { app_name: 'DigiYatra', package_name: 'com.neev.digiyatra', developer_name: 'DigiYatra Foundation', category: 'Travel', tagline: 'Paperless contactless airport boarding across India', icon_accent: '#0369A1', icon_initials: 'DY' },

  // News & Information
  { app_name: 'Inshorts', package_name: 'com.nis.app', developer_name: 'Inshorts', category: 'News', tagline: 'Concise 60-word news summaries in English and Hindi', icon_accent: '#0F172A', icon_initials: 'IN' },
  { app_name: 'Google News', package_name: 'com.google.android.apps.magazines', developer_name: 'Google LLC', category: 'News', tagline: 'Curated local, national, and global news headlines', icon_accent: '#1D4ED8', icon_initials: 'GN' },
  { app_name: 'The Times of India', package_name: 'com.toi.reader.activities', developer_name: 'Times Internet', category: 'News', tagline: 'Breaking India news, business, cricket, and city editions', icon_accent: '#991B1B', icon_initials: 'TO' },
  { app_name: 'The Hindu', package_name: 'com.mobstac.thehindu', developer_name: 'THG Publishing', category: 'News', tagline: 'In-depth journalism, editorials, and exam current affairs', icon_accent: '#1E293B', icon_initials: 'TH' },
  { app_name: 'Dailyhunt', package_name: 'com.eterno', developer_name: 'VerSe Innovation', category: 'News', tagline: 'Regional news and short videos across 14+ Indian languages', icon_accent: '#334155', icon_initials: 'DH' },
  { app_name: 'Reddit', package_name: 'com.reddit.frontpage', developer_name: 'Reddit Inc.', category: 'News', tagline: 'Community forums, tech discussions, Q&A, and live topics', icon_accent: '#C2410C', icon_initials: 'RD' },

  // Games
  { app_name: 'Battlegrounds Mobile India', package_name: 'com.pubg.imobile', developer_name: 'KRAFTON, Inc.', category: 'Games', tagline: 'Squad battle royale multiplayer action built for India', icon_accent: '#A16207', icon_initials: 'BG' },
  { app_name: 'Free Fire MAX', package_name: 'com.dts.freefiremax', developer_name: 'Garena International', category: 'Games', tagline: 'Fast-paced 10-minute survival shooter in HD graphics', icon_accent: '#B91C1C', icon_initials: 'FF' },
  { app_name: 'Clash of Clans', package_name: 'com.supercell.clashofclans', developer_name: 'Supercell', category: 'Games', tagline: 'Build villages, raise clans, and compete in Clan Wars', icon_accent: '#D97706', icon_initials: 'CC' },
  { app_name: 'Roblox', package_name: 'com.roblox.client', developer_name: 'Roblox Corporation', category: 'Games', tagline: 'Play and create millions of interactive 3D experiences', icon_accent: '#1E293B', icon_initials: 'RB' },
  { app_name: 'Ludo King', package_name: 'com.ludo.king', developer_name: 'Gametion Global', category: 'Games', tagline: 'Classic multiplayer Ludo and Snakes & Ladders board game', icon_accent: '#15803D', icon_initials: 'LK' },
  { app_name: 'Chess.com', package_name: 'com.chess', developer_name: 'Chess.com', category: 'Games', tagline: 'Play online chess, solve daily puzzles, and review games', icon_accent: '#3F6212', icon_initials: 'CH' },
  { app_name: 'Candy Crush Saga', package_name: 'com.king.candycrushsaga', developer_name: 'King', category: 'Games', tagline: 'Match-3 puzzle adventure with thousands of quick levels', icon_accent: '#BE185D', icon_initials: 'CS' },
  { app_name: 'Subway Surfers', package_name: 'com.kiloo.subwaysurf', developer_name: 'SYBO Games', category: 'Games', tagline: 'Endless runner arcade game with global city tours', icon_accent: '#0284C7', icon_initials: 'SS' },

  // Telecom, Banking & Everyday Essentials
  { app_name: 'MyJio', package_name: 'com.jio.myjio', developer_name: 'Jio Platforms', category: 'Utilities', tagline: 'Jio SIM recharges, JioFiber management, UPI, and bills', icon_accent: '#1D4ED8', icon_initials: 'MJ' },
  { app_name: 'Airtel Thanks', package_name: 'com.myairtelapp', developer_name: 'Bharti Airtel', category: 'Utilities', tagline: 'Mobile recharges, broadband, DTH, and Payments Bank', icon_accent: '#DC2626', icon_initials: 'AT' },
  { app_name: 'Vi App', package_name: 'com.mventus.selfcare.activity', developer_name: 'Vodafone Idea', category: 'Utilities', tagline: 'Vi prepaid/postpaid recharges, data plans, and billing', icon_accent: '#991B1B', icon_initials: 'VI' },
  { app_name: 'HDFC Bank MobileBanking', package_name: 'com.snapwork.hdfc', developer_name: 'HDFC Bank Ltd.', category: 'Finance', tagline: 'Secure accounts, UPI, fixed deposits, and card controls', icon_accent: '#1E3A8A', icon_initials: 'HD' },
  { app_name: 'iMobile Pay (ICICI)', package_name: 'com.csam.icici.bank.imobile', developer_name: 'ICICI Bank Ltd.', category: 'Finance', tagline: 'Mobile banking, FASTag, loans, and instant fund transfers', icon_accent: '#C2410C', icon_initials: 'IC' },
  { app_name: 'Angel One', package_name: 'com.msf.angelmobile', developer_name: 'Angel One Limited', category: 'Finance', tagline: 'Stocks, mutual funds, demat account, and market analytics', icon_accent: '#0369A1', icon_initials: 'AO' },
  { app_name: 'Navi', package_name: 'com.naviapp', developer_name: 'Navi Technologies', category: 'Finance', tagline: 'UPI payments, instant loans, mutual funds, and insurance', icon_accent: '#059669', icon_initials: 'NV' },
  { app_name: 'Policybazaar', package_name: 'com.policybazaar', developer_name: 'Policybazaar', category: 'Finance', tagline: 'Compare health, term life, motor, and travel insurance', icon_accent: '#0284C7', icon_initials: 'PB' },

  // Productivity, Work & Creator Tools
  { app_name: 'Microsoft Teams', package_name: 'com.microsoft.teams', developer_name: 'Microsoft Corporation', category: 'Productivity', tagline: 'Workplace chat, video calls, calendar, and shared files', icon_accent: '#4338CA', icon_initials: 'MT' },
  { app_name: 'Microsoft Word', package_name: 'com.microsoft.office.word', developer_name: 'Microsoft Corporation', category: 'Productivity', tagline: 'Create, review, and edit formatted DOCX documents', icon_accent: '#1D4ED8', icon_initials: 'MW' },
  { app_name: 'Microsoft Outlook', package_name: 'com.microsoft.office.outlook', developer_name: 'Microsoft Corporation', category: 'Productivity', tagline: 'Unified email, calendar, and contacts for work and home', icon_accent: '#0369A1', icon_initials: 'OL' },
  { app_name: 'Slack', package_name: 'com.Slack', developer_name: 'Salesforce, Inc.', category: 'Business', tagline: 'Channels, huddles, and integrations for distributed teams', icon_accent: '#6D28D9', icon_initials: 'SL' },
  { app_name: 'Dropbox', package_name: 'com.dropbox.android', developer_name: 'Dropbox, Inc.', category: 'Productivity', tagline: 'Cloud file sync, photo backup, and secure document links', icon_accent: '#2563EB', icon_initials: 'DB' },
  { app_name: 'Google Meet', package_name: 'com.google.android.apps.tachyon', developer_name: 'Google LLC', category: 'Productivity', tagline: 'High-quality video calling and scheduled online meetings', icon_accent: '#0F766E', icon_initials: 'GM' },
  { app_name: 'CapCut', package_name: 'com.lemon.lvoverseas', developer_name: 'Bytedance Pte. Ltd.', category: 'Entertainment', tagline: 'Mobile video editor with captions, transitions, and effects', icon_accent: '#0F172A', icon_initials: 'CC' },
  { app_name: 'Snapseed', package_name: 'com.niksoftware.snapseed', developer_name: 'Google LLC', category: 'Productivity', tagline: 'Precision photo editor with RAW support and zero ads', icon_accent: '#15803D', icon_initials: 'SN' },
  { app_name: 'Google Translate', package_name: 'com.google.android.apps.translate', developer_name: 'Google LLC', category: 'Education', tagline: 'Text, voice, camera, and offline translation across 130+ languages', icon_accent: '#1D4ED8', icon_initials: 'TR' },
  { app_name: 'Coursera', package_name: 'org.coursera.android', developer_name: 'Coursera, Inc.', category: 'Education', tagline: 'University courses, certifications, and career programs', icon_accent: '#2563EB', icon_initials: 'CS' },
  { app_name: 'Udemy', package_name: 'com.udemy.android', developer_name: 'Udemy', category: 'Education', tagline: 'Self-paced courses in programming, design, and business', icon_accent: '#6D28D9', icon_initials: 'UD' },
  { app_name: 'BigBasket', package_name: 'com.bigbasket.mobileapp', developer_name: 'BigBasket', category: 'Shopping', tagline: 'Fresh fruits, vegetables, staples, and scheduled grocery slots', icon_accent: '#3F6212', icon_initials: 'BB' },
  { app_name: 'Nykaa', package_name: 'com.fsn.nykaa', developer_name: 'Nykaa', category: 'Shopping', tagline: 'Beauty, skincare, wellness, and personal care storefront', icon_accent: '#BE185D', icon_initials: 'NY' },
  { app_name: 'AJIO', package_name: 'com.ril.ajio', developer_name: 'Reliance Retail', category: 'Shopping', tagline: 'Apparel, footwear, and curated fashion labels online', icon_accent: '#1E293B', icon_initials: 'AJ' },
  { app_name: 'OLX India', package_name: 'com.olx.southasia', developer_name: 'OLX', category: 'Shopping', tagline: 'Buy and sell pre-owned cars, phones, bikes, and furniture locally', icon_accent: '#0F766E', icon_initials: 'OX' },
  { app_name: 'Urban Company', package_name: 'com.urbanclap.urbanclap', developer_name: 'Urban Company', category: 'Utilities', tagline: 'Trusted home cleaning, salon, appliance repair, and plumbing', icon_accent: '#0F172A', icon_initials: 'UC' },
  { app_name: 'Khatabook', package_name: 'com.vaibhavkalpe.android.khatabook', developer_name: 'Khatabook', category: 'Business', tagline: 'Digital udhar bahi khata ledger and payment reminders', icon_accent: '#B91C1C', icon_initials: 'KB' },
  { app_name: 'Zoho Invoice', package_name: 'com.zoho.invoice', developer_name: 'Zoho Corporation', category: 'Business', tagline: 'GST-ready invoicing, quotes, expenses, and client tracking', icon_accent: '#0369A1', icon_initials: 'ZI' },
  { app_name: 'TallyPrime / Vyapar', package_name: 'com.aadhk.woinvoice', developer_name: 'Vyapar App', category: 'Business', tagline: 'Simple GST billing, stock tracking, and small business accounting', icon_accent: '#1D4ED8', icon_initials: 'VP' },

  // Extra Gaming (incl. PUBG Mobile, CoD Mobile, Free Fire, Esports)
  { app_name: 'PUBG Mobile', package_name: 'com.tencent.ig', developer_name: 'Level Infinite', category: 'Games', tagline: 'Classic 100-player battle royale, arena modes, and squad action', icon_accent: '#854D0E', icon_initials: 'PM' },
  { app_name: 'Call of Duty: Mobile', package_name: 'com.activision.callofduty.shooter', developer_name: 'Activision Publishing', category: 'Games', tagline: 'Multiplayer FPS action, ranked matches, and battle royale maps', icon_accent: '#0F172A', icon_initials: 'CD' },
  { app_name: 'Genshin Impact', package_name: 'com.miHoYo.GenshinImpact', developer_name: 'COGNOSPHERE PTE. LTD.', category: 'Games', tagline: 'Open-world action RPG with elemental combat and co-op quests', icon_accent: '#0369A1', icon_initials: 'GI' },
  { app_name: 'Clash Royale', package_name: 'com.supercell.clashroyale', developer_name: 'Supercell', category: 'Games', tagline: 'Fast real-time card strategy battles and arena duels', icon_accent: '#1D4ED8', icon_initials: 'CR' },
  { app_name: 'Brawl Stars', package_name: 'com.supercell.brawlstars', developer_name: 'Supercell', category: 'Games', tagline: 'Fast 3v3 multiplayer brawler and showdown battles', icon_accent: '#CA8A04', icon_initials: 'BS' },
  { app_name: 'Minecraft', package_name: 'com.mojang.minecraftpe', developer_name: 'Mojang', category: 'Games', tagline: 'Sandbox crafting, survival adventures, and multiplayer worlds', icon_accent: '#15803D', icon_initials: 'MC' },
  { app_name: 'EA SPORTS FC Mobile', package_name: 'com.ea.gp.fifamobile', developer_name: 'Electronic Arts', category: 'Games', tagline: 'Build Ultimate Team squads and play live football matches', icon_accent: '#0F766E', icon_initials: 'FC' },
  { app_name: 'Pokémon GO', package_name: 'com.nianticlabs.pokemongo', developer_name: 'Niantic, Inc.', category: 'Games', tagline: 'Augmented-reality exploration, raids, and community battles', icon_accent: '#0284C7', icon_initials: 'PG' },
  { app_name: 'Among Us', package_name: 'com.innersloth.spacemafia', developer_name: 'Innersloth LLC', category: 'Games', tagline: 'Online party game of teamwork, tasks, and social deduction', icon_accent: '#B91C1C', icon_initials: 'AU' },
  { app_name: '8 Ball Pool', package_name: 'com.miniclip.eightballpool', developer_name: 'Miniclip.com', category: 'Games', tagline: 'Online multiplayer billiards tournaments and quick 1v1 matches', icon_accent: '#1E293B', icon_initials: '8B' },
  { app_name: 'Carrom Pool: Disc Game', package_name: 'com.miniclip.carrom', developer_name: 'Miniclip.com', category: 'Games', tagline: 'Multiplayer carrom board game with smooth physics', icon_accent: '#9A3412', icon_initials: 'CP' },
  { app_name: 'Asphalt Legends Unite', package_name: 'com.gameloft.android.ANMP.GloftA9HM', developer_name: 'Gameloft SE', category: 'Games', tagline: 'Arcade hypercar racing with cross-platform multiplayer clubs', icon_accent: '#BE123C', icon_initials: 'AL' },
  { app_name: 'Temple Run 2', package_name: 'com.imangi.templerun2', developer_name: 'Imangi Studios', category: 'Games', tagline: 'Classic endless jungle runner with cliffs, mines, and ziplines', icon_accent: '#3F6212', icon_initials: 'TR' },
  { app_name: 'Dream11', package_name: 'com.dream11.fantasy.cricket.football.kabaddi', developer_name: 'Dream11', category: 'Games', tagline: 'Fantasy cricket, football, and kabaddi team contests', icon_accent: '#991B1B', icon_initials: 'D1' },

  // Extra Shopping
  { app_name: 'JioMart', package_name: 'com.jpl.jiomart', developer_name: 'Reliance Retail', category: 'Shopping', tagline: 'Groceries, electronics, fashion, and home essentials delivery', icon_accent: '#B91C1C', icon_initials: 'JM' },
  { app_name: 'Shopsy', package_name: 'com.flipkart.shopsy', developer_name: 'Flipkart', category: 'Shopping', tagline: 'Value online shopping for fashion, home, and daily essentials', icon_accent: '#1D4ED8', icon_initials: 'SH' },
  { app_name: 'Tata CLiQ', package_name: 'com.tul.tatacliq', developer_name: 'Tata CLiQ', category: 'Shopping', tagline: 'Branded apparel, watches, footwear, and beauty collections', icon_accent: '#9D174D', icon_initials: 'TC' },
  { app_name: 'Lenskart', package_name: 'com.lenskart.app', developer_name: 'Lenskart', category: 'Shopping', tagline: 'Eyeglasses, sunglasses, 3D try-on, and contact lenses', icon_accent: '#0F766E', icon_initials: 'LK' },
  { app_name: 'Croma', package_name: 'com.croma.mobile', developer_name: 'Infiniti Retail (Tata)', category: 'Shopping', tagline: 'Laptops, smartphones, TVs, and home appliance deals', icon_accent: '#0F172A', icon_initials: 'CM' },
  { app_name: 'Snapdeal', package_name: 'com.snapdeal.main', developer_name: 'Snapdeal', category: 'Shopping', tagline: 'Affordable everyday fashion, kitchen, and home goods', icon_accent: '#DC2626', icon_initials: 'SD' },
  { app_name: 'FirstCry', package_name: 'fc.admin.fcexpressadmin', developer_name: 'FirstCry', category: 'Shopping', tagline: 'Baby care, kids clothing, toys, and parenting essentials', icon_accent: '#EA580C', icon_initials: 'FC' },
  { app_name: 'Purplle', package_name: 'com.manash.purplle', developer_name: 'Purplle', category: 'Shopping', tagline: 'Makeup, skincare, haircare, and beauty combos online', icon_accent: '#6D28D9', icon_initials: 'PR' },
  { app_name: 'Decathlon India', package_name: 'com.evamall.evacustomer', developer_name: 'Decathlon Sports', category: 'Shopping', tagline: 'Sports gear, activewear, cycles, and outdoor equipment', icon_accent: '#0284C7', icon_initials: 'DT' },

  // Trading, Stocks, Charting & Investing
  { app_name: 'TradingView', package_name: 'com.tradingview.tradingviewapp', developer_name: 'TradingView Inc.', category: 'Trading', tagline: 'Live stock, forex, crypto charts, indicators, and price alerts', icon_accent: '#0F172A', icon_initials: 'TV' },
  { app_name: 'Upstox', package_name: 'in.upstox.app', developer_name: 'Upstox (RKSV)', category: 'Trading', tagline: 'Trade NSE/BSE stocks, F&O, IPOs, ETFs, and mutual funds', icon_accent: '#5B21B6', icon_initials: 'UX' },
  { app_name: 'Dhan', package_name: 'com.dhan.live', developer_name: 'Raise Financial Services', category: 'Trading', tagline: 'Fast options chain, TradingView charts, and intraday trading', icon_accent: '#0F766E', icon_initials: 'DH' },
  { app_name: '5paisa', package_name: 'com.fivepaisa.trade', developer_name: '5paisa Capital', category: 'Trading', tagline: 'Low-cost stock, F&O, commodity, and mutual fund trading', icon_accent: '#B91C1C', icon_initials: '5P' },
  { app_name: 'Kotak Neo', package_name: 'com.kotak.neo', developer_name: 'Kotak Securities', category: 'Trading', tagline: 'Stock broking, zero-brokerage intraday, F&O, and IPO apps', icon_accent: '#DC2626', icon_initials: 'KN' },
  { app_name: 'INDmoney', package_name: 'in.indwealth', developer_name: 'INDmoney', category: 'Trading', tagline: 'Track Indian stocks, US stocks, mutual funds, EPF, and net worth', icon_accent: '#0369A1', icon_initials: 'IM' },
  { app_name: 'Coin by Zerodha', package_name: 'com.zerodha.coin', developer_name: 'Zerodha', category: 'Trading', tagline: 'Zero-commission direct mutual funds, SIPs, and government bonds', icon_accent: '#1D4ED8', icon_initials: 'CZ' },
  { app_name: 'smallcase', package_name: 'com.smallcase.android', developer_name: 'smallcase', category: 'Trading', tagline: 'Model portfolios and thematic stock/ETF baskets in one click', icon_accent: '#2563EB', icon_initials: 'SC' },
  { app_name: 'Moneycontrol', package_name: 'com.divum.MoneyControl', developer_name: 'Network18', category: 'Trading', tagline: 'Live Sensex, Nifty, stock screeners, earnings, and market news', icon_accent: '#0F766E', icon_initials: 'MC' },
  { app_name: 'Investing.com', package_name: 'com.fusionmedia.investing', developer_name: 'Investing.com', category: 'Trading', tagline: 'Global indices, commodities, forex rates, and economic calendar', icon_accent: '#1E293B', icon_initials: 'IV' },
  { app_name: 'ET Money', package_name: 'com.smartspends', developer_name: 'Times Internet', category: 'Trading', tagline: 'Direct mutual funds, NPS, FD comparisons, and tax planning', icon_accent: '#059669', icon_initials: 'ET' },
  { app_name: 'Motilal Oswal MO Investor', package_name: 'com.mosl.mobile', developer_name: 'Motilal Oswal', category: 'Trading', tagline: 'Research-backed stock baskets, equity trading, and SIPs', icon_accent: '#A16207', icon_initials: 'MO' },
  { app_name: 'ICICI Direct', package_name: 'com.icicidirect.markets', developer_name: 'ICICI Securities', category: 'Trading', tagline: 'Equity, F&O, commodities, currencies, and research calls', icon_accent: '#C2410C', icon_initials: 'ID' },
  { app_name: 'MetaTrader 5', package_name: 'net.metaquotes.metatrader5', developer_name: 'MetaQuotes Software', category: 'Trading', tagline: 'Multi-asset trading platform with technical analysis & order books', icon_accent: '#0284C7', icon_initials: 'M5' },
  { app_name: 'Binance', package_name: 'com.binance.dev', developer_name: 'Binance Inc.', category: 'Trading', tagline: 'Global spot crypto exchange, charts, and Web3 wallet tools', icon_accent: '#CA8A04', icon_initials: 'BN' },
  { app_name: 'CoinDCX', package_name: 'com.coindcx.btc', developer_name: 'CoinDCX', category: 'Trading', tagline: 'FIU-registered Indian crypto trading, SIPs, and INR deposits', icon_accent: '#1E3A8A', icon_initials: 'CX' },
  { app_name: 'CoinSwitch', package_name: 'com.coinswitch.kuber', developer_name: 'CoinSwitch', category: 'Trading', tagline: 'Crypto, stocks, and mutual fund investing platform for India', icon_accent: '#15803D', icon_initials: 'CS' },
  { app_name: 'Paytm Money', package_name: 'com.paytmmoney', developer_name: 'Paytm Money', category: 'Trading', tagline: 'Stocks, F&O trading, direct mutual funds, bonds, and NPS', icon_accent: '#0369A1', icon_initials: 'PM' },

  // Free AI-Based Education & Study Apps
  { app_name: 'Google Gemini', package_name: 'com.google.android.apps.bard', developer_name: 'Google LLC', category: 'Education', tagline: 'Free AI study partner for homework explanations, summaries, and coding', icon_accent: '#1D4ED8', icon_initials: 'GM' },
  { app_name: 'Microsoft Copilot', package_name: 'com.microsoft.copilot', developer_name: 'Microsoft Corporation', category: 'Education', tagline: 'Free AI tutor for concept breakdowns, essays, and exam preparation', icon_accent: '#0369A1', icon_initials: 'CP' },
  { app_name: 'Perplexity AI', package_name: 'ai.perplexity.app.android', developer_name: 'PerplexityAI', category: 'Education', tagline: 'Free AI research assistant with verified source citations for students', icon_accent: '#0F766E', icon_initials: 'PX' },
  { app_name: 'Photomath', package_name: 'com.microblink.photomath', developer_name: 'Google LLC', category: 'Education', tagline: 'Scan any math problem for free AI step-by-step explanations', icon_accent: '#DC2626', icon_initials: 'PM' },
  { app_name: 'Socratic by Google', package_name: 'com.google.socratic', developer_name: 'Google LLC', category: 'Education', tagline: 'Free AI camera homework helper for science, math, and literature', icon_accent: '#0284C7', icon_initials: 'SO' },
  { app_name: 'Microsoft Math Solver', package_name: 'com.microsoft.math', developer_name: 'Microsoft Corporation', category: 'Education', tagline: 'Free AI algebra, calculus, and geometry solver with practice quizzes', icon_accent: '#2563EB', icon_initials: 'MS' },
  { app_name: 'Google Read Along', package_name: 'com.google.android.apps.seekh', developer_name: 'Google LLC', category: 'Education', tagline: 'Free AI voice reading tutor for kids in Hindi, English & regional languages', icon_accent: '#15803D', icon_initials: 'RA' },
  { app_name: 'Gauth: AI Study Companion', package_name: 'com.education.android.h.intelligence', developer_name: 'GauthTech', category: 'Education', tagline: 'AI-powered question solver and tutor across maths, physics & chemistry', icon_accent: '#4338CA', icon_initials: 'GA' },
  { app_name: 'Quizlet', package_name: 'com.quizlet.quizletandroid', developer_name: 'Quizlet Inc.', category: 'Education', tagline: 'Free AI flashcards, spaced repetition, and practice exam modes', icon_accent: '#4F46E5', icon_initials: 'QZ' },
  { app_name: 'Brainly', package_name: 'co.brainly', developer_name: 'Brainly', category: 'Education', tagline: 'AI & community-verified homework answers for school subjects', icon_accent: '#0F172A', icon_initials: 'BR' },
  { app_name: 'ELSA Speak', package_name: 'us.nobarriers.elsa', developer_name: 'ELSA Corp', category: 'Education', tagline: 'AI speech recognition coach for fluent English pronunciation', icon_accent: '#0891B2', icon_initials: 'EL' },
  { app_name: 'Sololearn', package_name: 'com.sololearn', developer_name: 'Sololearn', category: 'Education', tagline: 'Learn Python, Java, SQL, and web dev free with AI code feedback', icon_accent: '#1E293B', icon_initials: 'SL' },
  { app_name: 'Mimo: Learn to Code', package_name: 'com.getmimo', developer_name: 'Mimohello GmbH', category: 'Education', tagline: 'Interactive bite-sized coding paths for Python, JS, HTML, and AI', icon_accent: '#5B21B6', icon_initials: 'MM' },
  { app_name: 'Busuu', package_name: 'com.busuu.android.enc', developer_name: 'Busuu Limited', category: 'Education', tagline: 'Language lessons with AI vocabulary review and native feedback', icon_accent: '#1D4ED8', icon_initials: 'BU' },
  { app_name: 'DeepSeek', package_name: 'com.deepseek.chat', developer_name: 'DeepSeek', category: 'Education', tagline: 'Free AI reasoning assistant for math, science, and programming study', icon_accent: '#334155', icon_initials: 'DS' },
  { app_name: 'DIKSHA', package_name: 'in.gov.diksha.app', developer_name: 'NCERT / Ministry of Education', category: 'Education', tagline: 'Official free Government of India school textbooks and video lessons', icon_accent: '#C2410C', icon_initials: 'DK' },
  { app_name: 'SWAYAM', package_name: 'in.gov.swayam.app', developer_name: 'Ministry of Education, India', category: 'Education', tagline: 'Free IIT, NIT, and UGC university courses across all disciplines', icon_accent: '#0F766E', icon_initials: 'SW' },

  // Kids, Train, Aeroplane, Granny Escape, Car Racing & Bike Racing Games
  { app_name: 'My Talking Tom', package_name: 'com.outfit7.mytalkingtomfree', developer_name: 'Outfit7 Limited', category: 'Games', tagline: 'Fun virtual pet kids game with mini-games, feeding, and outfits', icon_accent: '#0284C7', icon_initials: 'TT' },
  { app_name: 'My Talking Angela 2', package_name: 'com.outfit7.mytalkingangela2', developer_name: 'Outfit7 Limited', category: 'Games', tagline: 'Kid-friendly dress-up, dance, baking, and city adventure game', icon_accent: '#BE185D', icon_initials: 'TA' },
  { app_name: 'Toca Boca World', package_name: 'com.tocaboca.tocalifeworld', developer_name: 'Toca Boca', category: 'Games', tagline: 'Safe creative kids world to build homes, characters, and stories', icon_accent: '#6D28D9', icon_initials: 'TB' },
  { app_name: 'Angry Birds 2', package_name: 'com.rovio.baba', developer_name: 'Rovio Entertainment', category: 'Games', tagline: 'Classic simple slingshot puzzle game with daily challenges', icon_accent: '#DC2626', icon_initials: 'AB' },
  { app_name: 'Fruit Ninja', package_name: 'com.halfbrick.fruitninjafree', developer_name: 'Halfbrick Studios', category: 'Games', tagline: 'Simple fast-paced fruit slicing arcade game for all ages', icon_accent: '#EA580C', icon_initials: 'FN' },
  { app_name: 'Cut the Rope', package_name: 'com.zeptolab.ctr.ads', developer_name: 'ZeptoLab', category: 'Games', tagline: 'Simple physics puzzle game feeding candy to Om Nom', icon_accent: '#15803D', icon_initials: 'CR' },
  { app_name: 'Magic Tiles 3', package_name: 'com.youmusic.magictiles', developer_name: 'AMANOTES PTE LTD', category: 'Games', tagline: 'Simple tap-the-beat piano rhythm game with popular songs', icon_accent: '#0F172A', icon_initials: 'MT' },
  { app_name: 'Indian Train Simulator', package_name: 'com.HighbrowInteractive.IndianTrainSim', developer_name: 'Highbrow Interactive', category: 'Games', tagline: 'Realistic Indian Railways train driving with stations, horns & tracks', icon_accent: '#1E3A8A', icon_initials: 'IT' },
  { app_name: 'Euro Train Simulator', package_name: 'com.HighbrowInteractive.EuroTrainSim', developer_name: 'Highbrow Interactive', category: 'Games', tagline: 'Simple train simulator game across scenic European railway routes', icon_accent: '#0F766E', icon_initials: 'ET' },
  { app_name: 'Flight Pilot: 3D Simulator', package_name: 'com.fungames.flightpilot', developer_name: 'Wildlife Studios', category: 'Games', tagline: 'Simple aeroplane flying simulator with rescue and landing missions', icon_accent: '#0369A1', icon_initials: 'FP' },
  { app_name: 'RFS - Real Flight Simulator', package_name: 'it.rortos.realflightsimulator', developer_name: 'RORTOS', category: 'Games', tagline: 'Detailed aeroplane cockpit, autopilot, takeoff, and landing sim', icon_accent: '#1D4ED8', icon_initials: 'RF' },
  { app_name: 'Airline Commander', package_name: 'it.rortos.airlinecommander', developer_name: 'RORTOS', category: 'Games', tagline: 'Build an airline fleet and fly realistic aeroplane routes worldwide', icon_accent: '#334155', icon_initials: 'AC' },
  { app_name: 'Granny', package_name: 'com.dvloper.granny', developer_name: 'DVloper', category: 'Games', tagline: 'Suspenseful 5-day house escape puzzle game with stealth gameplay', icon_accent: '#1E293B', icon_initials: 'GR' },
  { app_name: 'Granny: Chapter Two', package_name: 'com.dvloper.grannychaptertwo', developer_name: 'DVloper', category: 'Games', tagline: 'Sequel house escape puzzle featuring Granny and Grandpa', icon_accent: '#3F3F46', icon_initials: 'G2' },
  { app_name: 'Granny 3', package_name: 'com.dvloper.granny3', developer_name: 'DVloper', category: 'Games', tagline: 'Mansion escape mystery with new traps, keys, and stealth puzzles', icon_accent: '#52525B', icon_initials: 'G3' },
  { app_name: 'Ice Scream 1', package_name: 'com.keplerians.icescream', developer_name: 'Keplerians Horror Games', category: 'Games', tagline: 'Escape adventure mystery similar to Granny with fun puzzles', icon_accent: '#0E7490', icon_initials: 'IS' },
  { app_name: 'Hill Climb Racing', package_name: 'com.fingersoft.hillclimb', developer_name: 'Fingersoft', category: 'Games', tagline: 'Simple physics-based car and bike hill racing for kids and adults', icon_accent: '#B91C1C', icon_initials: 'HC' },
  { app_name: 'Hill Climb Racing 2', package_name: 'com.fingersoft.hcr2', developer_name: 'Fingersoft', category: 'Games', tagline: 'Multiplayer uphill car racing cups with custom vehicle upgrades', icon_accent: '#C2410C', icon_initials: 'H2' },
  { app_name: 'Dr. Driving', package_name: 'com.ansangha.drdriving', developer_name: 'SUD Inc.', category: 'Games', tagline: 'Simple lightweight city car driving and parking game', icon_accent: '#059669', icon_initials: 'DD' },
  { app_name: 'Traffic Racer', package_name: 'com.skgames.trafficracer', developer_name: 'Soner Kara', category: 'Games', tagline: 'Endless highway car racing with smooth controls and car upgrades', icon_accent: '#4338CA', icon_initials: 'TR' },
  { app_name: 'Traffic Rider', package_name: 'com.skgames.trafficrider', developer_name: 'Soner Kara', category: 'Games', tagline: 'First-person highway bike racing with real engine sounds & career mode', icon_accent: '#991B1B', icon_initials: 'BK' },
  { app_name: 'Bike Race: Motorcycle Games', package_name: 'com.topfreegames.bikeracefreeworld', developer_name: 'Wildlife Studios', category: 'Games', tagline: 'Simple physics stunt bike racing tracks with quick multiplayer duels', icon_accent: '#A16207', icon_initials: 'BR' },
];

export function buildPlayCatalogApps(): AppListing[] {
  const now = '2026-12-24T12:00:00.000Z';
  return PLAY_CATALOG_SEEDS.map((item) => {
    const slug = item.package_name.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase().slice(0, 32);
    return {
      app_id: `play_${slug}`,
      dev_id: 'dev_google_play_directory',
      developer_name: item.developer_name,
      app_name: item.app_name,
      package_name: item.package_name,
      category: item.category,
      tagline: item.tagline,
      description: `${item.app_name} by ${item.developer_name}. Listed in the 10-AI Public App Store directory with a direct official Google Play Store link (${item.package_name}). Installs and updates open safely on Google Play.`,
      icon_url: null,
      icon_accent: item.icon_accent,
      icon_initials: item.icon_initials,
      size_mb: 0,
      sha256_hash: sha256(`play:${item.package_name}`),
      status: 'LIVE',
      freeze_release_at: null,
      high_alert_until: null,
      ai1_safety_score: 99,
      ai1_ui_score: 95,
      ai1_report_summary: 'Verified official Google Play Store package link · Redirects directly to play.google.com.',
      ai9_ads_enabled: false,
      ai9_ad_format: 'NONE',
      play_store_sync_enabled: true,
      update_mode: 'FLEXIBLE',
      current_version: 'Play Latest',
      recharge_count: 0,
      downloads: 0,
      trial_available: false,
      commission_rate: 0,
      is_paid: false,
      price_inr: 0,
      play_store_url: `https://play.google.com/store/apps/details?id=${encodeURIComponent(item.package_name)}`,
      is_play_catalog: true,
      updated_at: now,
      created_at: now,
    };
  });
}

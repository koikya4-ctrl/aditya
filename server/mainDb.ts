import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type {
  AppListing,
  AppVersionRecord,
  DmcaReport,
  GrievanceTicket,
  SponsoredSlot,
  VerifiedReviewRecord,
  WatchdogAlert,
} from '../src/types/store.ts';
import { buildSampleApkBuffer } from './apkBuilder.ts';
import { buildPlayCatalogApps } from './playCatalog.ts';

interface MainDatabaseState {
  apps: AppListing[];
  versions: AppVersionRecord[];
  reviews: VerifiedReviewRecord[];
  charity_total_inr: number;
  watchdog_alerts: WatchdogAlert[];
  sponsored_slots: SponsoredSlot[];
  dmca_reports: DmcaReport[];
  grievance_tickets: GrievanceTicket[];
  usage_minutes_by_app: Record<string, number>;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const MAIN_DB_FILE = path.join(DATA_DIR, 'main_db.json');

export function computeSha256(seedText: string): string {
  return crypto.createHash('sha256').update(seedText).digest('hex');
}

function buildSeedMainDb(): MainDatabaseState {
  const apps: AppListing[] = [
    {
      app_id: 'app_khatacraft',
      dev_id: 'dev_khata_01',
      developer_name: 'Arjun Deshmukh',
      app_name: 'KhataCraft POS',
      package_name: 'in.khatacraft.pos',
      category: 'Business',
      tagline: 'Zero-fee GST billing & inventory ledger for neighbourhood stores',
      description:
        'Built for Indian kirana shops and small distributors. Works offline-first with instant UPI QR reconciliation, thermal Bluetooth printing, and 0% subscription commission directly to the developer.',
      icon_url: '/src/assets/images/app_icon_ledger_1798182550050.jpg',
      icon_accent: '#0F766E',
      icon_initials: 'KC',
      size_mb: 18.4,
      sha256_hash: computeSha256('in.khatacraft.pos:2.4.1:release'),
      status: 'LIVE',
      freeze_release_at: null,
      high_alert_until: null,
      ai1_safety_score: 99,
      ai1_ui_score: 96,
      ai1_report_summary: 'MobSF clean · Zero excessive permissions · No brand-clone signature detected.',
      ai9_ads_enabled: true,
      ai9_ad_format: 'NATIVE',
      play_store_sync_enabled: true,
      update_mode: 'FLEXIBLE',
      current_version: '2.4.1',
      recharge_count: 3,
      downloads: 48200,
      trial_available: true,
      commission_rate: 0,
      updated_at: '2026-12-10T12:00:00.000Z',
      created_at: '2026-06-14T09:20:00.000Z',
    },
    {
      app_id: 'app_bhashanote',
      dev_id: 'dev_bhasha_02',
      developer_name: 'Priya Subramanian',
      app_name: 'BhashaNote Voice',
      package_name: 'org.bhashanote.voice',
      category: 'Productivity',
      tagline: 'Multilingual voice memos across 22 Indian languages with 0-retention',
      description:
        'Dictate field notes, classroom summaries, or meeting minutes in Tamil, Hindi, Bengali, Marathi, or Kannada with instant offline transcripts. Zero behavioral tracking.',
      icon_url: '/src/assets/images/app_icon_bhasha_1798182549942.jpg',
      icon_accent: '#1E293B',
      icon_initials: 'BN',
      size_mb: 22.1,
      sha256_hash: computeSha256('org.bhashanote.voice:1.8.0:urgent'),
      status: 'LIVE',
      freeze_release_at: null,
      high_alert_until: new Date(Date.now() + 36 * 60 * 60 * 1000).toISOString(),
      ai1_safety_score: 98,
      ai1_ui_score: 95,
      ai1_report_summary: 'AI-8 Express GPU scan passed · Active 48-hr AI-2 High-Alert monitoring.',
      ai9_ads_enabled: false,
      ai9_ad_format: 'NONE',
      play_store_sync_enabled: false,
      update_mode: 'FORCE',
      current_version: '1.8.0',
      recharge_count: 2,
      downloads: 29450,
      trial_available: true,
      commission_rate: 0,
      updated_at: '2026-12-23T18:30:00.000Z',
      created_at: '2026-08-03T11:10:00.000Z',
    },
    {
      app_id: 'app_fasalsense',
      dev_id: 'dev_agro_03',
      developer_name: 'Vikramjit Gill',
      app_name: 'FasalSense Advisory',
      package_name: 'in.fasalsense.agro',
      category: 'Utilities',
      tagline: 'Soil moisture calendar, mandi rates & pest triage in Punjabi and Hindi',
      description:
        'Clean agricultural dashboard helping farmers compare regional mandi prices, calculate irrigation windows, and log harvest weights without invasive ad popups.',
      icon_url: '/src/assets/images/app_icon_agro_1798182551594.jpg',
      icon_accent: '#3F6212',
      icon_initials: 'FS',
      size_mb: 14.7,
      sha256_hash: computeSha256('in.fasalsense.agro:3.1.0:release'),
      status: 'LIVE',
      freeze_release_at: null,
      high_alert_until: null,
      ai1_safety_score: 97,
      ai1_ui_score: 93,
      ai1_report_summary: 'Static & dynamic Android sandbox passed · Clean network manifest.',
      ai9_ads_enabled: true,
      ai9_ad_format: 'BANNER',
      play_store_sync_enabled: true,
      update_mode: 'FLEXIBLE',
      current_version: '3.1.0',
      recharge_count: 1,
      downloads: 61800,
      trial_available: true,
      commission_rate: 0,
      updated_at: '2026-11-28T08:15:00.000Z',
      created_at: '2025-11-20T06:40:00.000Z',
    },
    {
      app_id: 'app_shikshapath',
      dev_id: 'dev_khata_01',
      developer_name: 'Arjun Deshmukh',
      app_name: 'ShikshaPath Labs',
      package_name: 'in.shikshapath.labs',
      category: 'Education',
      tagline: 'Interactive physics & arithmetic drills for state-board students',
      description:
        'Family-safe offline practice cards, step-by-step derivations, and low-bandwidth audio lessons built for Classes 6–12.',
      icon_url: null,
      icon_accent: '#0369A1',
      icon_initials: 'SP',
      size_mb: 19.8,
      sha256_hash: computeSha256('in.shikshapath.labs:1.2.0:frozen'),
      status: 'FROZEN_24H',
      freeze_release_at: new Date(Date.now() + 14 * 60 * 60 * 1000).toISOString(),
      high_alert_until: null,
      ai1_safety_score: 96,
      ai1_ui_score: 92,
      ai1_report_summary: 'Locked in 24-Hr AI-1 Security Freeze · Sandbox dynamic trace executing.',
      ai9_ads_enabled: true,
      ai9_ad_format: 'REWARDED_VIDEO',
      play_store_sync_enabled: false,
      update_mode: 'FLEXIBLE',
      current_version: '1.2.0',
      recharge_count: 4,
      downloads: 0,
      trial_available: true,
      commission_rate: 0,
      updated_at: new Date().toISOString(),
      created_at: '2026-12-24T04:00:00.000Z',
    },
    {
      app_id: 'app_rutuclock',
      dev_id: 'dev_bhasha_02',
      developer_name: 'Priya Subramanian',
      app_name: 'RutuShift Roster',
      package_name: 'org.rutushift.roster',
      category: 'Business',
      tagline: 'Clinic and factory shift scheduling in private developer preview',
      description:
        'Draft build under private preview loop. Use [Recharge] to iterate APK metadata and re-run AI-1 UI/Bug Score before locking into final Submit.',
      icon_url: null,
      icon_accent: '#334155',
      icon_initials: 'RS',
      size_mb: 11.2,
      sha256_hash: computeSha256('org.rutushift.roster:0.9.3:preview'),
      status: 'PREVIEW',
      freeze_release_at: null,
      high_alert_until: null,
      ai1_safety_score: 91,
      ai1_ui_score: 88,
      ai1_report_summary: 'Private Preview active · Ready for unlimited [Recharge] iterations or final [Submit].',
      ai9_ads_enabled: false,
      ai9_ad_format: 'NONE',
      play_store_sync_enabled: false,
      update_mode: 'FLEXIBLE',
      current_version: '0.9.3',
      recharge_count: 2,
      downloads: 0,
      trial_available: true,
      commission_rate: 0,
      updated_at: '2026-12-22T15:00:00.000Z',
      created_at: '2026-12-20T10:00:00.000Z',
    },
    {
      app_id: 'app_prophoto',
      dev_id: 'dev_bhasha_02',
      developer_name: 'Neha Sharma',
      app_name: 'Pro Photo Studio AI',
      package_name: 'in.prophoto.studio',
      category: 'Productivity',
      tagline: 'Offline 4K photo enhancer & background remover (One-time ₹100)',
      description:
        'Try the 2-minute cloud demo before buying. Processed via AI-10 Paid App Licensing: 95% (₹95) goes directly to the developer and 5% (₹5) supports platform operations with a 15-minute instant refund window.',
      icon_url: null,
      icon_accent: '#4338CA',
      icon_initials: 'PP',
      size_mb: 24.5,
      sha256_hash: computeSha256('in.prophoto.studio:1.4.0:paid'),
      status: 'LIVE',
      freeze_release_at: null,
      high_alert_until: null,
      ai1_safety_score: 98,
      ai1_ui_score: 96,
      ai1_report_summary: 'AI-1 24-Hr Security Freeze passed · AI-10 licensing & 15-min refund enabled.',
      ai9_ads_enabled: false,
      ai9_ad_format: 'NONE',
      play_store_sync_enabled: true,
      update_mode: 'FLEXIBLE',
      current_version: '1.4.0',
      recharge_count: 1,
      downloads: 8420,
      trial_available: true,
      commission_rate: 5,
      is_paid: true,
      price_inr: 100,
      updated_at: '2026-12-24T06:00:00.000Z',
      created_at: '2026-12-01T10:00:00.000Z',
    },
    ...buildPlayCatalogApps(),
  ];

  const versions: AppVersionRecord[] = [
    {
      version_id: 'ver_101',
      app_id: 'app_khatacraft',
      version_code: '2.4.1',
      release_notes: 'Added HSN summary export and offline receipt queue.',
      release_type: 'NORMAL',
      update_mode: 'FLEXIBLE',
      fee_charged: 0,
      status: 'LIVE',
      sha256_hash: apps[0].sha256_hash,
      submitted_at: '2026-12-10T12:00:00.000Z',
    },
    {
      version_id: 'ver_102',
      app_id: 'app_bhashanote',
      version_code: '1.8.0',
      release_notes: 'Urgent patch for Bluetooth headset mic routing on Android 16.',
      release_type: 'URGENT_6000',
      update_mode: 'FORCE',
      fee_charged: 6000,
      status: 'LIVE',
      sha256_hash: apps[1].sha256_hash,
      submitted_at: '2026-12-23T18:30:00.000Z',
    },
    {
      version_id: 'ver_103',
      app_id: 'app_fasalsense',
      version_code: '3.1.0',
      release_notes: 'Updated kharif mandi rate feeds and compact table layout.',
      release_type: 'NORMAL',
      update_mode: 'FLEXIBLE',
      fee_charged: 0,
      status: 'LIVE',
      sha256_hash: apps[2].sha256_hash,
      submitted_at: '2026-11-28T08:15:00.000Z',
    },
  ];

  const reviews: VerifiedReviewRecord[] = [
    {
      review_id: 'rev_501',
      app_id: 'app_khatacraft',
      user_alias: 'Mahesh K. (Pune)',
      usage_minutes: 142,
      rating: 5,
      comment_text: 'Zero hidden commission on our shop invoices and prints reliably over Bluetooth without requiring mobile login every morning.',
      dev_reply: 'Thank you Mahesh — offline receipt sync stays free forever under 0% commission.',
      created_at: '2026-12-15T10:12:00.000Z',
    },
    {
      review_id: 'rev_502',
      app_id: 'app_bhashanote',
      user_alias: 'Ananya R. (Kolkata)',
      usage_minutes: 68,
      rating: 5,
      comment_text: 'Bengali and English mixed dictation transcribes accurately, and nothing stays retained past the session.',
      dev_reply: null,
      created_at: '2026-12-24T08:40:00.000Z',
    },
    {
      review_id: 'rev_503',
      app_id: 'app_fasalsense',
      user_alias: 'Harpreet S. (Ludhiana)',
      usage_minutes: 95,
      rating: 4,
      comment_text: 'Clear mandi comparison chart and zero intrusive popup ads. Would love offline CSV export next.',
      dev_reply: 'Added to our next free update quota — thank you for testing!',
      created_at: '2026-12-09T14:22:00.000Z',
    },
  ];

  const watchdog_alerts: WatchdogAlert[] = [
    {
      alert_id: 'wd_301',
      app_id: 'app_bhashanote',
      app_name: 'BhashaNote Voice',
      severity: 'HIGH_ALERT',
      reason: 'AI-8 Urgent Express update v1.8.0 deployed (₹6,000 turbo lane).',
      action_taken: '48-hr AI-2 High-Alert endpoint monitoring engaged.',
      created_at: '2026-12-23T18:30:00.000Z',
    },
  ];

  const sponsored_slots: SponsoredSlot[] = [
    {
      slot_id: 'sp_01',
      app_id: 'app_khatacraft',
      headline: 'Featured Business Utility · Try 2-min Cloud Instant Trial',
      cashback_inr: 25,
      context_category: 'Business',
      impressions: 12840,
    },
    {
      slot_id: 'sp_02',
      app_id: 'app_fasalsense',
      headline: 'Zero-Tracker Contextual Slot · Verified Rural Utility',
      cashback_inr: 20,
      context_category: 'Utilities',
      impressions: 9410,
    },
  ];

  return {
    apps,
    versions,
    reviews,
    charity_total_inr: 124500, // Cumulative verified ₹500 NGO splits from 249 onboarded apps
    watchdog_alerts,
    sponsored_slots,
    dmca_reports: [],
    grievance_tickets: [],
    usage_minutes_by_app: {
      app_khatacraft: 18,
      app_bhashanote: 9,
      app_fasalsense: 6,
      app_shikshapath: 0,
      app_rutuclock: 0,
      app_prophoto: 15,
    },
  };
}

const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
const SAMPLE_APK_IDS = ['app_khatacraft', 'app_bhashanote', 'app_fasalsense', 'app_prophoto'];

function ensureSampleApks(apps: AppListing[]): boolean {
  let changed = false;
  try {
    if (!fs.existsSync(UPLOADS_DIR)) {
      fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    }
    for (const app of apps) {
      if (!SAMPLE_APK_IDS.includes(app.app_id)) continue;
      const safeId = path.basename(app.app_id).replace(/[^a-zA-Z0-9_-]/g, '');
      const apkPath = path.join(UPLOADS_DIR, `${safeId}.apk`);
      if (app.binary_uploaded && app.package_extension === '.apk' && fs.existsSync(apkPath)) {
        continue;
      }
      if (!fs.existsSync(apkPath)) {
        const apkBuf = buildSampleApkBuffer(app);
        fs.writeFileSync(apkPath, apkBuf);
      }
      const existingBuf = fs.readFileSync(apkPath);
      const realHash = crypto.createHash('sha256').update(existingBuf).digest('hex');
      if (!app.binary_uploaded || app.package_extension !== '.apk' || app.sha256_hash !== realHash) {
        app.binary_uploaded = true;
        app.package_extension = '.apk';
        app.sha256_hash = realHash;
        changed = true;
      }
    }
  } catch {
    // Non-fatal in read-only environments
  }
  return changed;
}

let state: MainDatabaseState = loadMainDb();

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function loadMainDb(): MainDatabaseState {
  try {
    ensureDir();
    if (fs.existsSync(MAIN_DB_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(MAIN_DB_FILE, 'utf8')) as MainDatabaseState;
      if (Array.isArray(parsed.apps) && Array.isArray(parsed.reviews)) {
        let dirty = false;
        if (!parsed.apps.some((a) => a.app_id === 'app_prophoto')) {
          const seed = buildSeedMainDb();
          const paidSample = seed.apps.find((a) => a.app_id === 'app_prophoto');
          if (paidSample) parsed.apps.push(paidSample);
          parsed.usage_minutes_by_app['app_prophoto'] = 15;
          dirty = true;
        }
        const existingPkgs = new Set(parsed.apps.map((a) => a.package_name.toLowerCase()));
        for (const playApp of buildPlayCatalogApps()) {
          if (!existingPkgs.has(playApp.package_name.toLowerCase())) {
            parsed.apps.push(playApp);
            existingPkgs.add(playApp.package_name.toLowerCase());
            dirty = true;
          }
        }
        if (ensureSampleApks(parsed.apps)) {
          dirty = true;
        }
        if (dirty) {
          try {
            fs.writeFileSync(MAIN_DB_FILE, JSON.stringify(parsed, null, 2), 'utf8');
          } catch {
            // Non-fatal
          }
        }
        return parsed;
      }
    }
  } catch {
    // Fallback to seed
  }
  const seed = buildSeedMainDb();
  ensureSampleApks(seed.apps);
  try {
    ensureDir();
    fs.writeFileSync(MAIN_DB_FILE, JSON.stringify(seed, null, 2), 'utf8');
  } catch {
    // Non-fatal in read-only env
  }
  return seed;
}

export function saveMainDb(): void {
  try {
    ensureDir();
    fs.writeFileSync(MAIN_DB_FILE, JSON.stringify(state, null, 2), 'utf8');
  } catch {
    // Non-fatal
  }
}

export function getMainDb(): MainDatabaseState {
  return state;
}

export function resetMainDbOnWipe(): void {
  state = buildSeedMainDb();
  ensureSampleApks(state.apps);
  saveMainDb();
}

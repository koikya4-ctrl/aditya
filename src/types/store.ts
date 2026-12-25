export type AppStatus = 'PREVIEW' | 'FROZEN_24H' | 'TURBO_SCAN' | 'LIVE' | 'BANNED';
export type BondStatus = 'LOCKED' | 'REFUNDED' | 'CONVERTED_5_UPDATES' | 'FORFEITED';
export type UpdateMode = 'FLEXIBLE' | 'FORCE' | 'ROLLBACK';
export type ReleaseType = 'NORMAL' | 'URGENT_6000';
export type EphemeralCategory = 'OTP' | 'VOICE_PROMPT' | 'CHAT_PROMPT' | 'DIGILOCKER_XML' | 'SEARCH_HISTORY' | 'AD_LOG';

export interface DeveloperRecord {
  dev_id: string;
  legal_name: string;
  email: string;
  phone: string;
  pan_hash: string;
  aadhaar_masked: string;
  bank_acc_enc: string;
  bank_acc_last4: string;
  ifsc: string;
  msme_id: string;
  kyc_verified: boolean;
  bank_penny_drop_verified: boolean;
  name_match_score: number;
  privacy_policy_accepted: boolean;
  bond_preference: 'REFUND_1500_3_UPDATES' | 'WAIVE_REFUND_5_UPDATES';
  is_blacklisted: boolean;
  compliance_answers: Record<string, 'YES' | 'NO'>;
  created_at: string;
}

export interface EscrowLedgerRecord {
  ledger_id: string;
  app_id: string;
  app_name: string;
  dev_id: string;
  total_paid: number;
  gst_paid: number;
  platform_share: number;
  bond_amount: number;
  charity_share: number;
  bond_status: BondStatus;
  bond_preference: 'REFUND_1500_3_UPDATES' | 'WAIVE_REFUND_5_UPDATES';
  unlock_date: string;
  free_updates_remaining: number;
  paid_updates_count: number;
  urgent_updates_count: number;
  update_fees_collected: number;
  ad_revenue_credited: number;
  ngo_certificate_id: string;
  created_at: string;
}

export interface AppVersionRecord {
  version_id: string;
  app_id: string;
  version_code: string;
  release_notes: string;
  release_type: ReleaseType;
  update_mode: UpdateMode;
  fee_charged: number;
  status: 'PREVIEW' | 'SCANNING' | 'LIVE' | 'ROLLED_BACK';
  sha256_hash: string;
  submitted_at: string;
}

export interface VerifiedReviewRecord {
  review_id: string;
  app_id: string;
  user_alias: string;
  usage_minutes: number;
  rating: number;
  comment_text: string;
  dev_reply: string | null;
  created_at: string;
}

export interface AppListing {
  app_id: string;
  dev_id: string;
  developer_name: string;
  app_name: string;
  package_name: string;
  category: string;
  tagline: string;
  description: string;
  icon_url: string | null;
  icon_accent: string;
  icon_initials: string;
  size_mb: number;
  sha256_hash: string;
  status: AppStatus;
  freeze_release_at: string | null;
  high_alert_until: string | null;
  ai1_safety_score: number;
  ai1_ui_score: number;
  ai1_report_summary: string;
  ai9_ads_enabled: boolean;
  ai9_ad_format: 'NONE' | 'BANNER' | 'REWARDED_VIDEO' | 'NATIVE';
  play_store_sync_enabled: boolean;
  update_mode: UpdateMode;
  current_version: string;
  recharge_count: number;
  downloads: number;
  trial_available: boolean;
  commission_rate: number;
  is_paid?: boolean;
  price_inr?: number;
  play_store_url?: string;
  is_play_catalog?: boolean;
  package_extension?: '.apk' | '.aab' | null;
  binary_uploaded?: boolean;
  direct_apk_url?: string | null;
  updated_at: string;
  created_at: string;
}

export interface PaidAppSaleRecord {
  sale_id: string;
  license_key: string;
  app_id: string;
  app_name: string;
  buyer_name: string;
  total_paid: number;
  dev_share_95: number;
  platform_fee_5: number;
  refunded: boolean;
  created_at: string;
}

export const OWNER_NAME = 'Adiitya Mishra';

export interface WatchdogAlert {
  alert_id: string;
  app_id: string;
  app_name: string;
  severity: 'HIGH_ALERT' | 'CRITICAL_BAN' | 'WARNING';
  reason: string;
  action_taken: string;
  created_at: string;
}

export interface EphemeralEntrySummary {
  id: string;
  category: EphemeralCategory;
  label: string;
  created_at: number;
  expires_at: number;
  remaining_sec: number;
}

export interface DmcaReport {
  report_id: string;
  app_id: string;
  claimant_name: string;
  claimant_email: string;
  original_work_url: string;
  evidence_summary: string;
  status: 'RECEIVED' | 'AI1_REVIEWING' | 'ACTIONED';
  created_at: string;
}

export interface GrievanceTicket {
  ticket_id: string;
  full_name: string;
  email: string;
  category: 'PRIVACY_WIPE' | 'COPYRIGHT_IP' | 'PAYMENT_ESCROW' | 'FRAUD_REPORT';
  description: string;
  sla_due_at: string;
  status: 'OPEN' | 'ACKNOWLEDGED';
  created_at: string;
}

export interface SponsoredSlot {
  slot_id: string;
  app_id: string;
  headline: string;
  cashback_inr: number;
  context_category: string;
  impressions: number;
}

export interface BootstrapPayload {
  apps: AppListing[];
  versions: AppVersionRecord[];
  reviews: VerifiedReviewRecord[];
  charity_total_inr: number;
  charity_students_supported: number;
  watchdog_alerts: WatchdogAlert[];
  sponsored_slots: SponsoredSlot[];
  developers: DeveloperRecord[];
  escrow_ledger: EscrowLedgerRecord[];
  paid_app_sales: PaidAppSaleRecord[];
  owner_name: string;
  ephemeral_entries: EphemeralEntrySummary[];
  ephemeral_shredded_count: number;
  dmca_reports: DmcaReport[];
  grievance_tickets: GrievanceTicket[];
  usage_minutes_by_app: Record<string, number>;
  server_time: string;
}

export interface ComplianceQuestion {
  id: string;
  number: number;
  title: string;
  description: string;
  required?: 'YES' | 'NO';
  isPreference?: boolean;
  optional?: boolean;
}

export const COMPLIANCE_QUESTIONS: ComplianceQuestion[] = [
  {
    id: 'q1_kyc_accuracy',
    number: 1,
    title: 'KYC & Bank Accuracy',
    description: 'Verified PAN, DigiLocker Aadhaar, and own active Bank Account entered?',
    required: 'YES',
  },
  {
    id: 'q2_original_ownership',
    number: 2,
    title: 'Original Ownership',
    description: 'Original creator of code, UI, and assets (no pirated/modded APK or copyright theft)?',
    required: 'YES',
  },
  {
    id: 'q3_clone_fraud',
    number: 3,
    title: 'Clone / Fraud Check',
    description: 'Is this app a clone of another brand (Google, Paytm, SBI, Spotify) or an illegal/fraud app?',
    required: 'NO',
  },
  {
    id: 'q4_preview_freeze',
    number: 4,
    title: 'Preview & 24-Hr Freeze Rule',
    description: 'Agree to Private Preview ([Recharge]/[Submit]) and 24-hour AI-1 Security Freeze after Submit?',
    required: 'YES',
  },
  {
    id: 'q5_watchdog_penalty',
    number: 5,
    title: 'Watchdog & Penalty Rule',
    description: 'Agree to AI-2 24/7 monitoring, instant permanent ban, KYC blacklist, and ₹1,500 bond forfeiture on fraud?',
    required: 'YES',
  },
  {
    id: 'q6_privacy_vault_split',
    number: 6,
    title: 'Privacy & Vault Split',
    description: 'Agree to the Platform Privacy Policy (AI-4 deletes personal data in 60s; AI-5 stores encrypted financial/KYC records)?',
    required: 'YES',
  },
  {
    id: 'q7_three_way_split',
    number: 7,
    title: '₹5,000 3-Way Split',
    description: 'Agree to ₹3,000 Platform + ₹1,500 1-Yr Bond + ₹500 Poor Children Fund split?',
    required: 'YES',
  },
  {
    id: 'q8_bond_preference',
    number: 8,
    title: '1-Year Bond Preference',
    description: 'Select YES for Refund ₹1,500 after 1 Yr (3 Free Updates), or NO to Waive Refund for 5 Free Updates.',
    isPreference: true,
  },
  {
    id: 'q9_urgent_rate',
    number: 9,
    title: 'Urgent Update Rate',
    description: 'Acknowledge that Urgent Express Updates (AI-8 30–60 min Turbo Scan) cost ₹6,000 (Non-Refundable)?',
    required: 'YES',
  },
  {
    id: 'q10_ads_play_sync',
    number: 10,
    title: 'Ads & Google Play Cross-Sync (Optional)',
    description: 'Enable AI-9 Safe In-App Ads and/or 1-click Google Play Publishing API sync?',
    optional: true,
  },
];

export const AI_SUPPORTERS = [
  {
    id: 'AI-1',
    name: 'Security Gatekeeper AI',
    cadence: '24-Hr Freeze',
    summary: 'Locks APK/AAB with SHA-256 hash on Submit, runs static audit, sandbox test, and clone blocker, then releases at Hour 24.',
  },
  {
    id: 'AI-2',
    name: '24/7 Live Watchdog AI',
    cadence: 'Always Active',
    summary: 'Monitors live endpoints and user reports with 48-hr High-Alert mode on urgent releases. Executes 1-second unpublish and ₹1,500 bond forfeiture on fraud.',
  },
  {
    id: 'AI-3',
    name: 'Virtual Voice Assistant AI',
    cadence: '1,000+ Languages',
    summary: 'Real-time voice and text helpline across 22+ Indian and global languages. Forwards every prompt and reply to AI-4 for 60s RAM deletion.',
  },
  {
    id: 'AI-4',
    name: '1-Minute Privacy Shredder AI',
    cadence: 'TTL = 60s',
    summary: 'Processes OTPs, voice audio, chat prompts, search history, and temporary DigiLocker XMLs strictly in volatile RAM with automatic 60-second purge.',
  },
  {
    id: 'AI-5',
    name: 'Isolated Payment & Refund Vault AI',
    cadence: 'AES-256 Isolated',
    summary: 'Executes ₹5,000 3-way split (₹3,000 Platform + ₹1,500 Escrow + ₹500 Charity), Day-365 refund/update choice, ₹1,000 standard and ₹6,000 urgent fees.',
  },
  {
    id: 'AI-6',
    name: 'Live OTP & Verification Fixer AI',
    cadence: '₹0 Free Ladder',
    summary: 'Routes 6-digit RAM OTPs across free channels: WhatsApp/Telegram bot first, 10s fallback to Email SMTP, then Voice OTP / DigiLocker fallback.',
  },
  {
    id: 'AI-7',
    name: 'DigiLocker Document Collector AI',
    cadence: 'OAuth 2.0 KYC',
    summary: 'Pulls verified masked Aadhaar, 10-digit PAN, and MSME certificates, cross-matches Bank Penny-Drop name, encrypts token to Vault, and shreds raw XML in 60s.',
  },
  {
    id: 'AI-8',
    name: 'Urgent Express Release AI',
    cadence: '₹6,000 Turbo Scan',
    summary: 'Runs parallel GPU security and copyright checks in 30–60 minutes, ships immediately via In-App Update SDK, and engages AI-2 48-hr High-Alert monitoring.',
  },
  {
    id: 'AI-9',
    name: 'Ads Management & Monetization AI',
    cadence: 'Contextual Only',
    summary: 'Serves family-safe Banner, Rewarded Video, and Native ads with zero personal tracking. Credits 90%–100% ad revenue to the developer Vault ledger.',
  },
  {
    id: 'AI-10',
    name: 'Paid App Licensing & Commerce AI',
    cadence: '5% Cut / 95% Dev',
    summary: 'Handles one-time paid app purchases with instant license keys (LIC-*), 95% direct developer payout, 5% platform fee, and a 15-minute instant refund window.',
  },
] as const;

export const SUPPORTED_LANGUAGES = [
  'English',
  'Hindi (हिन्दी)',
  'Tamil (தமிழ்)',
  'Telugu (తెలుగు)',
  'Bengali (বাংলা)',
  'Marathi (मराठी)',
  'Kannada (ಕನ್ನಡ)',
  'Malayalam (മലയാളം)',
  'Gujarati (ગુજરાતી)',
  'Punjabi (ਪੰਜਾਬੀ)',
  'Odia (ଓଡ଼ିଆ)',
  'Urdu (اردو)',
  'Assamese (অসমীয়া)',
  'Sanskrit (संस्कृतम्)',
  'Spanish (Español)',
  'French (Français)',
  'Arabic (العربية)',
  'Japanese (日本語)',
  'Swahili (Kiswahili)',
  'Portuguese (Português)',
] as const;

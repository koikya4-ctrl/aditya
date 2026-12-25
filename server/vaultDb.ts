import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type { DeveloperRecord, EscrowLedgerRecord, PaidAppSaleRecord } from '../src/types/store.ts';

interface VaultDatabaseState {
  developers: DeveloperRecord[];
  escrow_ledger: EscrowLedgerRecord[];
  paid_app_sales: PaidAppSaleRecord[];
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const VAULT_FILE = path.join(DATA_DIR, 'vault_db.json');

// AES-256-GCM key derived from env var or secure in-memory fallback (no hardcoded secrets)
const rawVaultSecret = process.env.VAULT_ENC_KEY?.trim();
const vaultKey = rawVaultSecret
  ? crypto.createHash('sha256').update(rawVaultSecret).digest()
  : crypto.randomBytes(32);

export function encryptSensitiveField(plaintext: string): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', vaultKey, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return `aes256gcm:${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted.toString('hex')}`;
}

export function hashIdentifier(value: string): string {
  return crypto.createHash('sha256').update(value.trim().toUpperCase()).digest('hex');
}

export function maskAadhaar(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  const last4 = digits.slice(-4).padStart(4, '0');
  return `XXXX-XXXX-${last4}`;
}

function buildSeedVault(): VaultDatabaseState {
  const dev1: DeveloperRecord = {
    dev_id: 'dev_khata_01',
    legal_name: 'Arjun Deshmukh',
    email: 'arjun@khatacraft.in',
    phone: '+91-98201-44102',
    pan_hash: hashIdentifier('ABCDE1234F'),
    aadhaar_masked: 'XXXX-XXXX-4821',
    bank_acc_enc: encryptSensitiveField('50200048192044'),
    bank_acc_last4: '2044',
    ifsc: 'HDFC0001204',
    msme_id: 'UDYAM-MH-26-0041920',
    kyc_verified: true,
    bank_penny_drop_verified: true,
    name_match_score: 99,
    privacy_policy_accepted: true,
    bond_preference: 'REFUND_1500_3_UPDATES',
    is_blacklisted: false,
    compliance_answers: {
      q1_kyc_accuracy: 'YES',
      q2_original_ownership: 'YES',
      q3_clone_fraud: 'NO',
      q4_preview_freeze: 'YES',
      q5_watchdog_penalty: 'YES',
      q6_privacy_vault_split: 'YES',
      q7_three_way_split: 'YES',
      q8_bond_preference: 'YES',
      q9_urgent_rate: 'YES',
      q10_ads_play_sync: 'YES',
    },
    created_at: '2026-06-14T09:20:00.000Z',
  };

  const dev2: DeveloperRecord = {
    dev_id: 'dev_bhasha_02',
    legal_name: 'Priya Subramanian',
    email: 'priya@bhashanote.org',
    phone: '+91-94440-18923',
    pan_hash: hashIdentifier('FGHIJ5678K'),
    aadhaar_masked: 'XXXX-XXXX-7734',
    bank_acc_enc: encryptSensitiveField('30911244009912'),
    bank_acc_last4: '9912',
    ifsc: 'SBIN0004318',
    msme_id: 'UDYAM-TN-02-0082411',
    kyc_verified: true,
    bank_penny_drop_verified: true,
    name_match_score: 100,
    privacy_policy_accepted: true,
    bond_preference: 'WAIVE_REFUND_5_UPDATES',
    is_blacklisted: false,
    compliance_answers: {
      q1_kyc_accuracy: 'YES',
      q2_original_ownership: 'YES',
      q3_clone_fraud: 'NO',
      q4_preview_freeze: 'YES',
      q5_watchdog_penalty: 'YES',
      q6_privacy_vault_split: 'YES',
      q7_three_way_split: 'YES',
      q8_bond_preference: 'NO',
      q9_urgent_rate: 'YES',
      q10_ads_play_sync: 'NO',
    },
    created_at: '2026-08-03T11:10:00.000Z',
  };

  const dev3: DeveloperRecord = {
    dev_id: 'dev_agro_03',
    legal_name: 'Vikramjit Gill',
    email: 'vikram@fasalsense.in',
    phone: '+91-98140-66201',
    pan_hash: hashIdentifier('KLMNO9012P'),
    aadhaar_masked: 'XXXX-XXXX-3109',
    bank_acc_enc: encryptSensitiveField('91802003418276'),
    bank_acc_last4: '8276',
    ifsc: 'ICIC0000512',
    msme_id: 'UDYAM-PB-09-0019304',
    kyc_verified: true,
    bank_penny_drop_verified: true,
    name_match_score: 98,
    privacy_policy_accepted: true,
    bond_preference: 'REFUND_1500_3_UPDATES',
    is_blacklisted: false,
    compliance_answers: {
      q1_kyc_accuracy: 'YES',
      q2_original_ownership: 'YES',
      q3_clone_fraud: 'NO',
      q4_preview_freeze: 'YES',
      q5_watchdog_penalty: 'YES',
      q6_privacy_vault_split: 'YES',
      q7_three_way_split: 'YES',
      q8_bond_preference: 'YES',
      q9_urgent_rate: 'YES',
      q10_ads_play_sync: 'YES',
    },
    created_at: '2025-11-20T06:40:00.000Z',
  };

  const ledger: EscrowLedgerRecord[] = [
    {
      ledger_id: 'ldg_9001',
      app_id: 'app_khatacraft',
      app_name: 'KhataCraft POS',
      dev_id: 'dev_khata_01',
      total_paid: 5000,
      gst_paid: 900,
      platform_share: 3000,
      bond_amount: 1500,
      charity_share: 500,
      bond_status: 'LOCKED',
      bond_preference: 'REFUND_1500_3_UPDATES',
      unlock_date: '2027-06-14T09:20:00.000Z',
      free_updates_remaining: 2,
      paid_updates_count: 0,
      urgent_updates_count: 0,
      update_fees_collected: 0,
      ad_revenue_credited: 14820,
      ngo_certificate_id: '80G-9AI-2026-4410',
      created_at: '2026-06-14T09:20:00.000Z',
    },
    {
      ledger_id: 'ldg_9002',
      app_id: 'app_bhashanote',
      app_name: 'BhashaNote Voice',
      dev_id: 'dev_bhasha_02',
      total_paid: 5000,
      gst_paid: 900,
      platform_share: 3000,
      bond_amount: 1500,
      charity_share: 500,
      bond_status: 'CONVERTED_5_UPDATES',
      bond_preference: 'WAIVE_REFUND_5_UPDATES',
      unlock_date: '2027-08-03T11:10:00.000Z',
      free_updates_remaining: 4,
      paid_updates_count: 0,
      urgent_updates_count: 1,
      update_fees_collected: 6000,
      ad_revenue_credited: 6410,
      ngo_certificate_id: '80G-9AI-2026-5891',
      created_at: '2026-08-03T11:10:00.000Z',
    },
    {
      ledger_id: 'ldg_9003',
      app_id: 'app_fasalsense',
      app_name: 'FasalSense Advisory',
      dev_id: 'dev_agro_03',
      total_paid: 5000,
      gst_paid: 900,
      platform_share: 3000,
      bond_amount: 1500,
      charity_share: 500,
      bond_status: 'LOCKED',
      bond_preference: 'REFUND_1500_3_UPDATES',
      unlock_date: '2026-11-20T06:40:00.000Z',
      free_updates_remaining: 1,
      paid_updates_count: 0,
      urgent_updates_count: 0,
      update_fees_collected: 0,
      ad_revenue_credited: 9240,
      ngo_certificate_id: '80G-9AI-2025-8824',
      created_at: '2025-11-20T06:40:00.000Z',
    },
  ];

  return {
    developers: [dev1, dev2, dev3],
    escrow_ledger: ledger,
    paid_app_sales: [],
  };
}

let state: VaultDatabaseState = loadVault();

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function loadVault(): VaultDatabaseState {
  try {
    ensureDir();
    if (fs.existsSync(VAULT_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(VAULT_FILE, 'utf8')) as VaultDatabaseState;
      if (Array.isArray(parsed.developers) && Array.isArray(parsed.escrow_ledger)) {
        if (!Array.isArray(parsed.paid_app_sales)) {
          parsed.paid_app_sales = [];
        }
        return parsed;
      }
    }
  } catch {
    // Fall back to fresh seed if corrupted
  }
  const seed = buildSeedVault();
  try {
    ensureDir();
    fs.writeFileSync(VAULT_FILE, JSON.stringify(seed, null, 2), 'utf8');
  } catch {
    // Non-fatal in read-only environments
  }
  return seed;
}

export function saveVault(): void {
  try {
    ensureDir();
    fs.writeFileSync(VAULT_FILE, JSON.stringify(state, null, 2), 'utf8');
  } catch {
    // Continue in memory if filesystem is unavailable
  }
}

export function getVaultState(): VaultDatabaseState {
  return state;
}

export function getSanitizedDevelopers(): DeveloperRecord[] {
  return state.developers.map((d) => ({
    ...d,
    // Keep ciphertext preview truncated so raw encrypted payload isn't exposed unnecessarily
    bank_acc_enc: `${d.bank_acc_enc.slice(0, 26)}…[AES-256]`,
    pan_hash: `${d.pan_hash.slice(0, 14)}…`,
  }));
}

export function resetVaultOnWipe(): void {
  state = buildSeedVault();
  saveVault();
}

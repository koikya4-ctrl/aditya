import type { AppListing } from '../src/types/store.ts';

interface ZipEntry {
  name: string;
  data: Buffer;
}

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let j = 0; j < 8; j++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC32_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

/**
 * Builds a standards-compliant, unzippable ZIP archive (STORE method) with
 * PK\x03\x04 local headers, central directory, and EOCD record.
 */
function buildZipArchive(entries: ZipEntry[]): Buffer {
  const localParts: Buffer[] = [];
  const centralParts: Buffer[] = [];
  let offset = 0;

  // Fixed DOS timestamp (2026-12-25 00:00:00) so sample hashes are deterministic
  const dosTime = 0x0000;
  const dosDate = ((2026 - 1980) << 9) | (12 << 5) | 25;

  for (const entry of entries) {
    const nameBuf = Buffer.from(entry.name, 'utf8');
    const dataBuf = entry.data;
    const sum = crc32(dataBuf);

    // Local file header (30 bytes + name)
    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0); // signature PK\x03\x04
    localHeader.writeUInt16LE(20, 4); // version needed
    localHeader.writeUInt16LE(0, 6); // general purpose flags
    localHeader.writeUInt16LE(0, 8); // compression method: STORE
    localHeader.writeUInt16LE(dosTime, 10);
    localHeader.writeUInt16LE(dosDate, 12);
    localHeader.writeUInt32LE(sum, 14);
    localHeader.writeUInt32LE(dataBuf.length, 18); // compressed size
    localHeader.writeUInt32LE(dataBuf.length, 22); // uncompressed size
    localHeader.writeUInt16LE(nameBuf.length, 26);
    localHeader.writeUInt16LE(0, 28); // extra len

    localParts.push(localHeader, nameBuf, dataBuf);

    // Central directory header (46 bytes + name)
    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0); // signature PK\x01\x02
    centralHeader.writeUInt16LE(20, 4); // version made by
    centralHeader.writeUInt16LE(20, 6); // version needed
    centralHeader.writeUInt16LE(0, 8);
    centralHeader.writeUInt16LE(0, 10); // STORE
    centralHeader.writeUInt16LE(dosTime, 12);
    centralHeader.writeUInt16LE(dosDate, 14);
    centralHeader.writeUInt32LE(sum, 16);
    centralHeader.writeUInt32LE(dataBuf.length, 20);
    centralHeader.writeUInt32LE(dataBuf.length, 24);
    centralHeader.writeUInt16LE(nameBuf.length, 28);
    centralHeader.writeUInt16LE(0, 30); // extra len
    centralHeader.writeUInt16LE(0, 32); // comment len
    centralHeader.writeUInt16LE(0, 34); // disk number
    centralHeader.writeUInt16LE(0, 36); // internal attrs
    centralHeader.writeUInt32LE(0, 38); // external attrs
    centralHeader.writeUInt32LE(offset, 42); // local header offset

    centralParts.push(centralHeader, nameBuf);
    offset += localHeader.length + nameBuf.length + dataBuf.length;
  }

  const centralBuf = Buffer.concat(centralParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0); // signature PK\x05\x06
  eocd.writeUInt16LE(0, 4); // disk number
  eocd.writeUInt16LE(0, 6); // central dir disk
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(centralBuf.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20); // comment len

  return Buffer.concat([...localParts, centralBuf, eocd]);
}

/**
 * Generates a valid sample .apk container (unzippable ZIP archive) for
 * pre-loaded 10-AI sample apps so browser downloads can be tested immediately.
 */
export function buildSampleApkBuffer(app: Pick<
  AppListing,
  'app_id' | 'app_name' | 'package_name' | 'developer_name' | 'category' | 'current_version' | 'tagline' | 'is_paid' | 'price_inr'
>): Buffer {
  const manifestMf = [
    'Manifest-Version: 1.0',
    'Created-By: 10-AI App Store Sample Packager',
    `X-10AI-App-Name: ${app.app_name}`,
    `X-10AI-Package: ${app.package_name}`,
    `X-10AI-Version: ${app.current_version}`,
    '',
  ].join('\r\n');

  const appInfo = JSON.stringify(
    {
      app_id: app.app_id,
      app_name: app.app_name,
      package_name: app.package_name,
      developer_name: app.developer_name,
      category: app.category,
      version: app.current_version,
      tagline: app.tagline,
      is_paid: Boolean(app.is_paid),
      price_inr: app.price_inr ?? 0,
      sample_build: true,
      note: 'Valid sample APK archive generated for testing 10-AI App Store downloads. Developers can replace it with their signed production .apk/.aab build in Developer Studio.',
    },
    null,
    2
  );

  const readme = [
    `${app.app_name} (v${app.current_version})`,
    `Package: ${app.package_name}`,
    `Developer: ${app.developer_name}`,
    '',
    'This is a valid ZIP-structured sample .apk archive provided for download testing.',
    'Replace with your signed Android .apk/.aab inside the 10-AI Developer Console.',
    '',
  ].join('\n');

  return buildZipArchive([
    { name: 'META-INF/MANIFEST.MF', data: Buffer.from(manifestMf, 'utf8') },
    { name: 'assets/10ai_app_info.json', data: Buffer.from(appInfo, 'utf8') },
    { name: 'res/raw/README.txt', data: Buffer.from(readme, 'utf8') },
  ]);
}

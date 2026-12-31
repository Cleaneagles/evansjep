export type ArchiveFile = { name: string; text: string };
const encoder = new TextEncoder();

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

// Standard ZIP (stored entries, UTF-8, CRC32). No server, dependencies,
// arbitrary paths or compression. Archive producers supply fixed root file names.
export function buildTextArchive(entries: readonly ArchiveFile[]): Uint8Array<ArrayBuffer> {
  if (entries.length < 1 || entries.length > 32 || new Set(entries.map((file) => file.name)).size !== entries.length || entries.some((file) => !/^[a-z0-9][a-z0-9.-]{0,79}$/i.test(file.name) || file.name.includes("..") || file.text.length > 6_000_000)) {
    throw new Error("Invalid archive entries.");
  }
  const files = entries.map((file) => {
    const name = encoder.encode(file.name);
    const data = encoder.encode(file.text);
    return { name, data, crc: crc32(data), offset: 0 };
  });
  const localSize = files.reduce((size, f) => size + 30 + f.name.length + f.data.length, 0);
  const centralSize = files.reduce((size, f) => size + 46 + f.name.length, 0);
  const bytes = new Uint8Array(localSize + centralSize + 22);
  const view = new DataView(bytes.buffer);
  const u16 = (offset: number, value: number) => view.setUint16(offset, value, true);
  const u32 = (offset: number, value: number) => view.setUint32(offset, value, true);
  let o = 0;
  for (const f of files) {
    f.offset = o;
    u32(o, 0x04034b50); u16(o + 4, 20); u16(o + 6, 0x0800); u16(o + 12, 0x21);
    u32(o + 14, f.crc); u32(o + 18, f.data.length); u32(o + 22, f.data.length);
    u16(o + 26, f.name.length);
    bytes.set(f.name, o + 30); bytes.set(f.data, o + 30 + f.name.length);
    o += 30 + f.name.length + f.data.length;
  }
  for (const f of files) {
    u32(o, 0x02014b50); u16(o + 4, 20); u16(o + 6, 20); u16(o + 8, 0x0800); u16(o + 14, 0x21);
    u32(o + 16, f.crc); u32(o + 20, f.data.length); u32(o + 24, f.data.length); u16(o + 28, f.name.length);
    u32(o + 42, f.offset); bytes.set(f.name, o + 46); o += 46 + f.name.length;
  }
  u32(o, 0x06054b50); u16(o + 8, files.length); u16(o + 10, files.length);
  u32(o + 12, centralSize); u32(o + 16, localSize);
  return bytes;
}

import { deflateRawSync } from "node:zlib";
import { TextReader, Uint8ArrayWriter, ZipWriter } from "@zip.js/zip.js";
import { crc32 } from "../../src/core/crack/zipCrypto.ts";
import { hmacSha1Pure, pbkdf2HmacSha1Pure } from "../../src/core/crack/winzipAes.ts";

const encoder = new TextEncoder();

export interface AesFixtureOptions {
  password: string;
  strength: 1 | 2 | 3;
  vendorVersion?: number;
  vendorId?: number;
  /** Ciphertext for the AE encrypted payload. With Store, arbitrary bytes are a valid ciphertext input. */
  encryptedPayload?: Uint8Array;
  actualCompressionMethod?: 0 | 8;
  uncompressedSize?: number;
  crc32Value?: number;
  salt?: Uint8Array;
}

export interface FixtureEntry {
  name: string;
  data?: string | Uint8Array;
  password?: string;
  compressionMethod?: 0 | 8;
  useDataDescriptor?: boolean;
  strongEncryptionFlag?: boolean;
  dosTime?: number;
  dosDate?: number;
  aes?: AesFixtureOptions;
  compressedDataOverride?: Uint8Array;
  localExtraFields?: Uint8Array;
  centralExtraFields?: Uint8Array;
  localCompressedSizeOverride?: number;
  localUncompressedSizeOverride?: number;
}

function bytes(value: string | Uint8Array | undefined): Uint8Array {
  if (value === undefined) return new Uint8Array(0);
  return typeof value === "string" ? encoder.encode(value) : value;
}

export function u16(value: number): Uint8Array {
  const out = new Uint8Array(2);
  new DataView(out.buffer).setUint16(0, value, true);
  return out;
}

export function u32(value: number): Uint8Array {
  const out = new Uint8Array(4);
  new DataView(out.buffer).setUint32(0, value >>> 0, true);
  return out;
}

export function concat(parts: Uint8Array[]): Uint8Array {
  const total = parts.reduce((sum, part) => sum + part.length, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const part of parts) {
    out.set(part, offset);
    offset += part.length;
  }
  return out;
}

const CRC32_POLY = 0xedb88320;
const CRC32_TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n += 1) {
  let c = n;
  for (let k = 0; k < 8; k += 1) c = c & 1 ? (CRC32_POLY ^ (c >>> 1)) >>> 0 : c >>> 1;
  CRC32_TABLE[n] = c >>> 0;
}

function crc32UpdateByte(crc: number, byte: number): number {
  return (CRC32_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8)) >>> 0;
}

type Keys = [number, number, number];

function updateKeys(keys: Keys, plainByte: number): void {
  keys[0] = crc32UpdateByte(keys[0], plainByte);
  keys[1] = (keys[1] + (keys[0] & 0xff)) >>> 0;
  keys[1] = (Math.imul(keys[1], 134775813) + 1) >>> 0;
  keys[2] = crc32UpdateByte(keys[2], (keys[1] >>> 24) & 0xff);
}

function keyByte(keys: Keys): number {
  const temp = (keys[2] | 2) >>> 0;
  return (Math.imul(temp, temp ^ 1) >>> 8) & 0xff;
}

function encryptZipCrypto(plainCompressed: Uint8Array, password: string, checkByte: number): Uint8Array {
  const keys: Keys = [0x12345678, 0x23456789, 0x34567890];
  for (const byte of encoder.encode(password)) updateKeys(keys, byte);

  const header = new Uint8Array(12);
  for (let index = 0; index < 11; index += 1) header[index] = (0x35 + index * 17) & 0xff;
  header[11] = checkByte;
  const plain = concat([header, plainCompressed]);
  const encrypted = new Uint8Array(plain.length);
  for (let index = 0; index < plain.length; index += 1) {
    encrypted[index] = plain[index] ^ keyByte(keys);
    updateKeys(keys, plain[index]);
  }
  return encrypted;
}

function byte(value: number): Uint8Array {
  return new Uint8Array([value & 0xff]);
}

function buildAesEntryData(options: AesFixtureOptions, entryIndex: number): {
  storedData: Uint8Array;
  extraField: Uint8Array;
} {
  const strength = options.strength;
  const saltLength = 4 + strength * 4;
  const salt = options.salt ?? new Uint8Array(
    Array.from({ length: saltLength }, (_, index) => (0x41 + entryIndex * 19 + index * 11) & 0xff),
  );
  if (salt.length !== saltLength) throw new Error("AES fixture salt length does not match strength");
  const encryptedPayload = options.encryptedPayload ?? new Uint8Array(0);
  const keyLength = 8 * (strength + 1);
  const derived = pbkdf2HmacSha1Pure(
    encoder.encode(options.password),
    salt,
    1000,
    keyLength * 2 + 2,
  );
  const pwdVerify = derived.slice(keyLength * 2, keyLength * 2 + 2);
  const authenticationKey = derived.slice(keyLength, keyLength * 2);
  const authCode = hmacSha1Pure(authenticationKey, encryptedPayload).slice(0, 10);
  const actualCompressionMethod = options.actualCompressionMethod ?? 0;
  const extraField = concat([
    u16(0x9901),
    u16(7),
    u16(options.vendorVersion ?? 2),
    u16(options.vendorId ?? 0x4541),
    byte(strength),
    u16(actualCompressionMethod),
  ]);
  return {
    storedData: concat([salt, pwdVerify, encryptedPayload, authCode]),
    extraField,
  };
}

/**
 * Writes a small, standards-conforming ZIP archive byte-by-byte. Unlike the
 * high-level zip.js writer it can produce traditional encrypted entries both
 * with and without bit-3 data descriptors, which is required to cover both
 * checksum-byte variants.
 */
export function createManualZip(entries: FixtureEntry[]): Uint8Array {
  const fileChunks: Uint8Array[] = [];
  const centralChunks: Uint8Array[] = [];
  let offset = 0;

  for (const [entryIndex, input] of entries.entries()) {
    const nameBytes = encoder.encode(input.name);
    const plain = bytes(input.data);
    const dosTime = input.dosTime ?? 0x63c5;
    const dosDate = input.dosDate ?? 0x5021;
    const useDataDescriptor = input.useDataDescriptor ?? false;
    const aes = input.aes;

    let compressionMethod = input.compressionMethod ?? 0;
    let compressed = compressionMethod === 8 ? new Uint8Array(deflateRawSync(plain)) : plain;
    if (input.compressedDataOverride) compressed = input.compressedDataOverride;
    let crc = crc32(plain);
    let uncompressedSize = plain.length;
    let generatedAesExtra: Uint8Array | null = null;
    let storedData = compressed;

    if (aes) {
      compressionMethod = 0x63;
      const built = buildAesEntryData(aes, entryIndex);
      storedData = built.storedData;
      generatedAesExtra = built.extraField;
      const encryptedPayload = aes.encryptedPayload ?? new Uint8Array(0);
      uncompressedSize = aes.uncompressedSize ?? encryptedPayload.length;
      crc = aes.crc32Value ?? 0;
    } else {
      if (input.password !== undefined) {
        const checkByte = useDataDescriptor ? (dosTime >>> 8) & 0xff : (crc >>> 24) & 0xff;
        storedData = encryptZipCrypto(compressed, input.password, checkByte);
      }
    }

    const encrypted = input.password !== undefined || aes !== undefined;
    let flags = encrypted ? 1 : 0;
    if (useDataDescriptor) flags |= 0x08;
    if (input.strongEncryptionFlag) flags |= 0x40;

    const compressedSize = storedData.length;
    const crcInLocalHeader = useDataDescriptor ? 0 : crc;
    const compressedInLocalHeader = useDataDescriptor
      ? 0
      : (input.localCompressedSizeOverride ?? compressedSize);
    const uncompressedInLocalHeader = useDataDescriptor
      ? 0
      : (input.localUncompressedSizeOverride ?? uncompressedSize);
    const versionNeeded = aes ? 51 : 20;
    const localExtra = input.localExtraFields ?? generatedAesExtra ?? new Uint8Array(0);
    const centralExtra = input.centralExtraFields ?? generatedAesExtra ?? new Uint8Array(0);

    const localHeader = concat([
      u32(0x04034b50),
      u16(versionNeeded),
      u16(flags),
      u16(compressionMethod),
      u16(dosTime),
      u16(dosDate),
      u32(crcInLocalHeader),
      u32(compressedInLocalHeader),
      u32(uncompressedInLocalHeader),
      u16(nameBytes.length),
      u16(localExtra.length),
      nameBytes,
      localExtra,
    ]);
    const descriptor = useDataDescriptor
      ? concat([u32(0x08074b50), u32(crc), u32(compressedSize), u32(uncompressedSize)])
      : new Uint8Array(0);

    fileChunks.push(localHeader, storedData, descriptor);

    centralChunks.push(
      concat([
        u32(0x02014b50),
        u16(versionNeeded),
        u16(versionNeeded),
        u16(flags),
        u16(compressionMethod),
        u16(dosTime),
        u16(dosDate),
        u32(crc),
        u32(compressedSize),
        u32(uncompressedSize),
        u16(nameBytes.length),
        u16(centralExtra.length),
        u16(0),
        u16(0),
        u16(0),
        u32(0),
        u32(offset),
        nameBytes,
        centralExtra,
      ]),
    );

    offset += localHeader.length + storedData.length + descriptor.length;
  }

  const centralDirectory = concat(centralChunks);
  const end = concat([
    u32(0x06054b50),
    u16(0),
    u16(0),
    u16(entries.length),
    u16(entries.length),
    u32(centralDirectory.length),
    u32(offset),
    u16(0),
  ]);
  return concat([...fileChunks, centralDirectory, end]);
}

export function createZipCryptoFixture(options: {
  password: string;
  compressionMethod: 0 | 8;
  useDataDescriptor: boolean;
  content?: string;
  entryName?: string;
}): Uint8Array {
  return createManualZip([
    {
      name: options.entryName ?? "secret.txt",
      data: options.content ?? "NaiwaHashKey fixture content; repeatable repeatable repeatable.",
      password: options.password,
      compressionMethod: options.compressionMethod,
      useDataDescriptor: options.useDataDescriptor,
    },
  ]);
}

export async function createZipJsAesFixture(options: {
  password: string;
  strength: 1 | 2 | 3;
  compressionLevel?: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
  zip64?: boolean;
  entries?: Array<{ name: string; content: string }>;
}): Promise<Uint8Array> {
  const writer = new ZipWriter(new Uint8ArrayWriter());
  const entries = options.entries ?? [
    { name: "secret.txt", content: "WinZip AES fixture content; repeatable repeatable repeatable." },
  ];
  for (const entry of entries) {
    await writer.add(entry.name, new TextReader(entry.content), {
      password: options.password,
      encryptionStrength: options.strength,
      level: options.compressionLevel ?? 0,
      zip64: options.zip64,
      extendedTimestamp: false,
      lastModDate: new Date("2020-01-01T12:30:10Z"),
    });
  }
  return writer.close();
}

export async function createPlainFixture(entries = [{ name: "plain.txt", content: "not encrypted" }]): Promise<Uint8Array> {
  const writer = new ZipWriter(new Uint8ArrayWriter());
  for (const entry of entries) {
    await writer.add(entry.name, new TextReader(entry.content), {
      level: 0,
      extendedTimestamp: false,
      dataDescriptor: false,
      lastModDate: new Date("2020-01-01T12:30:10Z"),
    });
  }
  return writer.close();
}

export function asBlob(data: Uint8Array): Blob {
  return new Blob([data], { type: "application/zip" });
}

export function createManualAesFixture(options: {
  password: string;
  strength?: 1 | 2 | 3;
  entryName?: string;
  encryptedPayload?: Uint8Array;
  vendorVersion?: number;
  vendorId?: number;
  uncompressedSize?: number;
  actualCompressionMethod?: 0 | 8;
}): Uint8Array {
  return createManualZip([
    {
      name: options.entryName ?? "aes-empty.bin",
      aes: {
        password: options.password,
        strength: options.strength ?? 1,
        encryptedPayload: options.encryptedPayload,
        vendorVersion: options.vendorVersion,
        vendorId: options.vendorId,
        uncompressedSize: options.uncompressedSize,
        actualCompressionMethod: options.actualCompressionMethod,
      },
    },
  ]);
}

/** Applies a mutation to every complete WinZip AES extra field in a fixture archive. */
export function mutateAesExtraFields(data: Uint8Array, mutate: (field: Uint8Array) => void): Uint8Array {
  const output = data.slice();
  const needle = [0x01, 0x99, 0x07, 0x00];
  for (let index = 0; index + needle.length + 7 <= output.length; index += 1) {
    if (needle.every((value, offset) => output[index + offset] === value)) {
      mutate(output.subarray(index + needle.length, index + needle.length + 7));
      index += needle.length + 6;
    }
  }
  return output;
}

export function centralDirectoryOffset(data: Uint8Array): number {
  for (let index = data.length - 22; index >= 0; index -= 1) {
    if (
      data[index] === 0x50 &&
      data[index + 1] === 0x4b &&
      data[index + 2] === 0x01 &&
      data[index + 3] === 0x02
    ) {
      return index;
    }
  }
  throw new Error("central directory not found in fixture");
}

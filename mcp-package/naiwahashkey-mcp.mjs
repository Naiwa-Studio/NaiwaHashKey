#!/usr/bin/env node
// NaiwaHashKey MCP Server (zero runtime dependencies, Apache-2.0)

var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res, err2) => function __init() {
  if (err2) throw err2[0];
  try {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  } catch (e3) {
    throw err2 = [e3], e3;
  }
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// node_modules/@zip.js/zip.js/lib/core/constants.js
var MAX_32_BITS, MAX_16_BITS, MAX_8_BITS, COMPRESSION_METHOD_DEFLATE, COMPRESSION_METHOD_DEFLATE_64, COMPRESSION_METHOD_STORE, COMPRESSION_METHOD_AES, LOCAL_FILE_HEADER_SIGNATURE, SPLIT_ZIP_FILE_SIGNATURE, TEMPORARY_SPLIT_ZIP_FILE_SIGNATURE, DATA_DESCRIPTOR_RECORD_SIGNATURE, ARCHIVE_EXTRA_DATA_SIGNATURE, DIGITAL_SIGNATURE_RECORD_SIGNATURE, CENTRAL_FILE_HEADER_SIGNATURE, END_OF_CENTRAL_DIR_SIGNATURE, ZIP64_END_OF_CENTRAL_DIR_SIGNATURE, ZIP64_END_OF_CENTRAL_DIR_LOCATOR_SIGNATURE, CENTRAL_FILE_HEADER_LENGTH, END_OF_CENTRAL_DIR_LENGTH, ZIP64_END_OF_CENTRAL_DIR_LOCATOR_LENGTH, ZIP64_END_OF_CENTRAL_DIR_LENGTH, ZIP64_END_OF_CENTRAL_DIR_TOTAL_LENGTH, DATA_DESCRIPTOR_RECORD_LENGTH, DATA_DESCRIPTOR_RECORD_ZIP_64_LENGTH, DATA_DESCRIPTOR_RECORD_SIGNATURE_LENGTH, SPLIT_ZIP_FILE_SIGNATURE_LENGTH, EXTRAFIELD_TYPE_ZIP64, EXTRAFIELD_TYPE_AES, EXTRAFIELD_TYPE_NTFS, EXTRAFIELD_TYPE_NTFS_TAG1, EXTRAFIELD_TYPE_EXTENDED_TIMESTAMP, EXTRAFIELD_TYPE_UNICODE_PATH, EXTRAFIELD_TYPE_UNICODE_COMMENT, EXTRAFIELD_TYPE_USDZ, EXTRAFIELD_TYPE_INFOZIP, EXTRAFIELD_TYPE_UNIX, EXTRAFIELD_TYPE_UNIX_TYPE1, EXTRAFIELD_TYPE_PKWARE_UNIX, BITFLAG_ENCRYPTED, BITFLAG_LEVEL, BITFLAG_LEVEL_MAX_MASK, BITFLAG_LEVEL_FAST_MASK, BITFLAG_LEVEL_SUPER_FAST_MASK, BITFLAG_DATA_DESCRIPTOR, BITFLAG_COMPRESSED_PATCHED_DATA, BITFLAG_STRONG_ENCRYPTION, BITFLAG_LANG_ENCODING_FLAG, BITFLAG_MASKED_LOCAL_HEADERS, FILE_ATTR_MSDOS_DIR_MASK, FILE_ATTR_MSDOS_READONLY_MASK, FILE_ATTR_MSDOS_HIDDEN_MASK, FILE_ATTR_MSDOS_SYSTEM_MASK, FILE_ATTR_MSDOS_ARCHIVE_MASK, FILE_ATTR_UNIX_TYPE_MASK, FILE_ATTR_UNIX_TYPE_DIR, FILE_ATTR_UNIX_TYPE_SYMLINK, FILE_ATTR_UNIX_TYPE_FILE, FILE_ATTR_UNIX_EXECUTABLE_MASK, FILE_ATTR_UNIX_DEFAULT_MASK, FILE_ATTR_UNIX_SETUID_MASK, FILE_ATTR_UNIX_SETGID_MASK, FILE_ATTR_UNIX_STICKY_MASK, VERSION_STORE, VERSION_DEFLATE, VERSION_ZIP64, VERSION_AES, VERSION_MADE_BY_MSDOS, VERSION_MADE_BY_UNIX, DIRECTORY_SIGNATURE, HEADER_SIZE, HEADER_OFFSET_VERSION, HEADER_OFFSET_SIGNATURE, HEADER_OFFSET_COMPRESSED_SIZE, HEADER_OFFSET_UNCOMPRESSED_SIZE, HEADER_OFFSET_FILENAME_LENGTH, HEADER_OFFSET_EXTRAFIELD_LENGTH, LOCAL_HEADER_COMMON_OFFSET, MAX_DATE, MIN_DATE, UNDEFINED_VALUE, INFINITY_VALUE, ERR_LOCAL_FILE_HEADER_NOT_FOUND, ERR_OVERLAPPING_ENTRY, ERR_EXTRAFIELD_ZIP64_NOT_FOUND, UNDEFINED_TYPE, FUNCTION_TYPE, OBJECT_TYPE, STRING_TYPE, NUMBER_TYPE, BOOLEAN_TYPE, EMPTY_UINT8_ARRAY, SYMBOL_ASYNC_DISPOSE;
var init_constants = __esm({
  "node_modules/@zip.js/zip.js/lib/core/constants.js"() {
    MAX_32_BITS = 4294967295;
    MAX_16_BITS = 65535;
    MAX_8_BITS = 255;
    COMPRESSION_METHOD_DEFLATE = 8;
    COMPRESSION_METHOD_DEFLATE_64 = 9;
    COMPRESSION_METHOD_STORE = 0;
    COMPRESSION_METHOD_AES = 99;
    LOCAL_FILE_HEADER_SIGNATURE = 67324752;
    SPLIT_ZIP_FILE_SIGNATURE = 134695760;
    TEMPORARY_SPLIT_ZIP_FILE_SIGNATURE = 808471376;
    DATA_DESCRIPTOR_RECORD_SIGNATURE = SPLIT_ZIP_FILE_SIGNATURE;
    ARCHIVE_EXTRA_DATA_SIGNATURE = 134630224;
    DIGITAL_SIGNATURE_RECORD_SIGNATURE = 84233040;
    CENTRAL_FILE_HEADER_SIGNATURE = 33639248;
    END_OF_CENTRAL_DIR_SIGNATURE = 101010256;
    ZIP64_END_OF_CENTRAL_DIR_SIGNATURE = 101075792;
    ZIP64_END_OF_CENTRAL_DIR_LOCATOR_SIGNATURE = 117853008;
    CENTRAL_FILE_HEADER_LENGTH = 46;
    END_OF_CENTRAL_DIR_LENGTH = 22;
    ZIP64_END_OF_CENTRAL_DIR_LOCATOR_LENGTH = 20;
    ZIP64_END_OF_CENTRAL_DIR_LENGTH = 56;
    ZIP64_END_OF_CENTRAL_DIR_TOTAL_LENGTH = END_OF_CENTRAL_DIR_LENGTH + ZIP64_END_OF_CENTRAL_DIR_LOCATOR_LENGTH + ZIP64_END_OF_CENTRAL_DIR_LENGTH;
    DATA_DESCRIPTOR_RECORD_LENGTH = 12;
    DATA_DESCRIPTOR_RECORD_ZIP_64_LENGTH = 20;
    DATA_DESCRIPTOR_RECORD_SIGNATURE_LENGTH = 4;
    SPLIT_ZIP_FILE_SIGNATURE_LENGTH = 4;
    EXTRAFIELD_TYPE_ZIP64 = 1;
    EXTRAFIELD_TYPE_AES = 39169;
    EXTRAFIELD_TYPE_NTFS = 10;
    EXTRAFIELD_TYPE_NTFS_TAG1 = 1;
    EXTRAFIELD_TYPE_EXTENDED_TIMESTAMP = 21589;
    EXTRAFIELD_TYPE_UNICODE_PATH = 28789;
    EXTRAFIELD_TYPE_UNICODE_COMMENT = 25461;
    EXTRAFIELD_TYPE_USDZ = 6534;
    EXTRAFIELD_TYPE_INFOZIP = 30837;
    EXTRAFIELD_TYPE_UNIX = 30805;
    EXTRAFIELD_TYPE_UNIX_TYPE1 = 22613;
    EXTRAFIELD_TYPE_PKWARE_UNIX = 13;
    BITFLAG_ENCRYPTED = 1;
    BITFLAG_LEVEL = 6;
    BITFLAG_LEVEL_MAX_MASK = 2;
    BITFLAG_LEVEL_FAST_MASK = 4;
    BITFLAG_LEVEL_SUPER_FAST_MASK = 6;
    BITFLAG_DATA_DESCRIPTOR = 8;
    BITFLAG_COMPRESSED_PATCHED_DATA = 32;
    BITFLAG_STRONG_ENCRYPTION = 64;
    BITFLAG_LANG_ENCODING_FLAG = 2048;
    BITFLAG_MASKED_LOCAL_HEADERS = 8192;
    FILE_ATTR_MSDOS_DIR_MASK = 16;
    FILE_ATTR_MSDOS_READONLY_MASK = 1;
    FILE_ATTR_MSDOS_HIDDEN_MASK = 2;
    FILE_ATTR_MSDOS_SYSTEM_MASK = 4;
    FILE_ATTR_MSDOS_ARCHIVE_MASK = 32;
    FILE_ATTR_UNIX_TYPE_MASK = 61440;
    FILE_ATTR_UNIX_TYPE_DIR = 16384;
    FILE_ATTR_UNIX_TYPE_SYMLINK = 40960;
    FILE_ATTR_UNIX_TYPE_FILE = 32768;
    FILE_ATTR_UNIX_EXECUTABLE_MASK = 73;
    FILE_ATTR_UNIX_DEFAULT_MASK = 420;
    FILE_ATTR_UNIX_SETUID_MASK = 2048;
    FILE_ATTR_UNIX_SETGID_MASK = 1024;
    FILE_ATTR_UNIX_STICKY_MASK = 512;
    VERSION_STORE = 10;
    VERSION_DEFLATE = 20;
    VERSION_ZIP64 = 45;
    VERSION_AES = 51;
    VERSION_MADE_BY_MSDOS = 20;
    VERSION_MADE_BY_UNIX = 768;
    DIRECTORY_SIGNATURE = "/";
    HEADER_SIZE = 30;
    HEADER_OFFSET_VERSION = 0;
    HEADER_OFFSET_SIGNATURE = 10;
    HEADER_OFFSET_COMPRESSED_SIZE = 14;
    HEADER_OFFSET_UNCOMPRESSED_SIZE = 18;
    HEADER_OFFSET_FILENAME_LENGTH = 22;
    HEADER_OFFSET_EXTRAFIELD_LENGTH = 24;
    LOCAL_HEADER_COMMON_OFFSET = 4;
    MAX_DATE = new Date(2107, 11, 31, 23, 59, 58);
    MIN_DATE = new Date(1980, 0, 1);
    UNDEFINED_VALUE = void 0;
    INFINITY_VALUE = Infinity;
    ERR_LOCAL_FILE_HEADER_NOT_FOUND = "Local file header not found";
    ERR_OVERLAPPING_ENTRY = "Overlapping entry found";
    ERR_EXTRAFIELD_ZIP64_NOT_FOUND = "Zip64 extra field not found";
    UNDEFINED_TYPE = "undefined";
    FUNCTION_TYPE = "function";
    OBJECT_TYPE = "object";
    STRING_TYPE = "string";
    NUMBER_TYPE = "number";
    BOOLEAN_TYPE = "boolean";
    EMPTY_UINT8_ARRAY = new Uint8Array();
    SYMBOL_ASYNC_DISPOSE = Symbol.asyncDispose || /* @__PURE__ */ Symbol();
  }
});

// node_modules/@zip.js/zip.js/lib/core/options.js
function checkFunctionOption(value) {
  if (value && typeof value != FUNCTION_TYPE) {
    throw new Error(ERR_INVALID_FUNCTION_OPTION);
  }
  return value;
}
function checkReaderOptionsObject(readerOptions) {
  if (readerOptions && (typeof readerOptions != OBJECT_TYPE || Array.isArray(readerOptions))) {
    throw new Error(ERR_INVALID_READER_OPTIONS);
  }
  return readerOptions;
}
function checkSignalOption(signal) {
  if (signal && (typeof signal.addEventListener != FUNCTION_TYPE || typeof signal.aborted != BOOLEAN_TYPE)) {
    throw new Error(ERR_INVALID_SIGNAL);
  }
  return signal || UNDEFINED_VALUE;
}
function throwIfAborted(signal) {
  if (signal && signal.aborted) {
    throw signal.reason === UNDEFINED_VALUE ? new DOMException(ERR_ABORTED, ABORT_ERROR_NAME) : signal.reason;
  }
}
function checkPasswordOption(password, rawPassword) {
  if (password && typeof password != STRING_TYPE || rawPassword && !(rawPassword instanceof Uint8Array)) {
    throw new Error(ERR_INVALID_PASSWORD_TYPE);
  }
}
function checkPassThroughOption(passThrough) {
  if (passThrough !== UNDEFINED_VALUE && typeof passThrough != BOOLEAN_TYPE && passThrough !== PASS_THROUGH_COMPRESSED) {
    throw new Error(ERR_INVALID_PASS_THROUGH_VALUE);
  }
  return passThrough;
}
function checkInteger(value, maxValue, errorMessage2) {
  if (!Number.isInteger(value) || value < 0 || value > maxValue) {
    throw new Error(errorMessage2);
  }
}
function checkIntegerOption(value, maxValue, errorMessage2) {
  if (value !== UNDEFINED_VALUE) {
    checkInteger(value, maxValue, errorMessage2);
  }
}
function toNumber(value) {
  return typeof value == STRING_TYPE && value.trim() ? Number(value) : value;
}
var OPTION_FILENAME_ENCODING, OPTION_COMMENT_ENCODING, OPTION_DECODE_TEXT, OPTION_EXTRACT_PREPENDED_DATA, OPTION_EXTRACT_APPENDED_DATA, OPTION_PASSWORD, OPTION_RAW_PASSWORD, OPTION_PASS_THROUGH, OPTION_SIGNAL, OPTION_CHECK_PASSWORD_ONLY, OPTION_CHECK_OVERLAPPING_ENTRY_ONLY, OPTION_CHECK_OVERLAPPING_ENTRY, OPTION_CHECK_AMBIGUITY, OPTION_CHECK_LOCAL_DIRECTORY, OPTION_CHECK_LOCAL_FILENAME, OPTION_CHECK_SIGNATURE, OPTION_CHECK_CRC32, OPTION_CHECK_AUTHENTICATION_CODE, OPTION_USE_WEB_WORKERS, OPTION_USE_COMPRESSION_STREAM, OPTION_PREVENT_CLOSE, OPTION_ENCRYPTION_STRENGTH, OPTION_EXTENDED_TIMESTAMP, OPTION_NTFS_TIMESTAMP, OPTION_KEEP_ORDER, OPTION_LEVEL, OPTION_BUFFERED_WRITE, OPTION_CREATE_TEMP_STREAM, OPTION_DATA_DESCRIPTOR_SIGNATURE, OPTION_USE_UNICODE_FILE_NAMES, OPTION_DATA_DESCRIPTOR, OPTION_SUPPORT_ZIP64_SPLIT_FILE, OPTION_ENCODE_TEXT, OPTION_OFFSET, OPTION_USDZ, OPTION_UNIX_EXTRA_FIELD_TYPE, OPTION_LOCAL_EXTRA_FIELD, OPTION_CENTRAL_EXTRA_FIELD, OPTION_STRICTNESS, OPTION_FILENAME_VALIDATION, OPTION_NORMALIZE_FILENAME, OPTION_MAX_APPENDED_DATA_SIZE, OPTION_DECRYPT_CENTRAL_DIRECTORY, OPTION_SIGN_CENTRAL_DIRECTORY, OPTION_ENTRY, TEXT_TYPE_FILENAME, TEXT_TYPE_COMMENT, STRICTNESS_STRICT, STRICTNESS_BALANCED, STRICTNESS_TOLERANT, PASS_THROUGH_COMPRESSED, ERR_INVALID_FUNCTION_OPTION, ERR_INVALID_SIGNAL, ERR_INVALID_PASSWORD_TYPE, ERR_INVALID_PASS_THROUGH_VALUE, ERR_INVALID_READER_OPTIONS, ERR_ABORTED, ABORT_ERROR_NAME;
var init_options = __esm({
  "node_modules/@zip.js/zip.js/lib/core/options.js"() {
    init_constants();
    OPTION_FILENAME_ENCODING = "filenameEncoding";
    OPTION_COMMENT_ENCODING = "commentEncoding";
    OPTION_DECODE_TEXT = "decodeText";
    OPTION_EXTRACT_PREPENDED_DATA = "extractPrependedData";
    OPTION_EXTRACT_APPENDED_DATA = "extractAppendedData";
    OPTION_PASSWORD = "password";
    OPTION_RAW_PASSWORD = "rawPassword";
    OPTION_PASS_THROUGH = "passThrough";
    OPTION_SIGNAL = "signal";
    OPTION_CHECK_PASSWORD_ONLY = "checkPasswordOnly";
    OPTION_CHECK_OVERLAPPING_ENTRY_ONLY = "checkOverlappingEntryOnly";
    OPTION_CHECK_OVERLAPPING_ENTRY = "checkOverlappingEntry";
    OPTION_CHECK_AMBIGUITY = "checkAmbiguity";
    OPTION_CHECK_LOCAL_DIRECTORY = "checkLocalDirectory";
    OPTION_CHECK_LOCAL_FILENAME = "checkLocalFilename";
    OPTION_CHECK_SIGNATURE = "checkSignature";
    OPTION_CHECK_CRC32 = "checkCrc32";
    OPTION_CHECK_AUTHENTICATION_CODE = "checkAuthenticationCode";
    OPTION_USE_WEB_WORKERS = "useWebWorkers";
    OPTION_USE_COMPRESSION_STREAM = "useCompressionStream";
    OPTION_PREVENT_CLOSE = "preventClose";
    OPTION_ENCRYPTION_STRENGTH = "encryptionStrength";
    OPTION_EXTENDED_TIMESTAMP = "extendedTimestamp";
    OPTION_NTFS_TIMESTAMP = "ntfsTimestamp";
    OPTION_KEEP_ORDER = "keepOrder";
    OPTION_LEVEL = "level";
    OPTION_BUFFERED_WRITE = "bufferedWrite";
    OPTION_CREATE_TEMP_STREAM = "createTempStream";
    OPTION_DATA_DESCRIPTOR_SIGNATURE = "dataDescriptorSignature";
    OPTION_USE_UNICODE_FILE_NAMES = "useUnicodeFileNames";
    OPTION_DATA_DESCRIPTOR = "dataDescriptor";
    OPTION_SUPPORT_ZIP64_SPLIT_FILE = "supportZip64SplitFile";
    OPTION_ENCODE_TEXT = "encodeText";
    OPTION_OFFSET = "offset";
    OPTION_USDZ = "usdz";
    OPTION_UNIX_EXTRA_FIELD_TYPE = "unixExtraFieldType";
    OPTION_LOCAL_EXTRA_FIELD = "localExtraField";
    OPTION_CENTRAL_EXTRA_FIELD = "centralExtraField";
    OPTION_STRICTNESS = "strictness";
    OPTION_FILENAME_VALIDATION = "filenameValidation";
    OPTION_NORMALIZE_FILENAME = "normalizeFilename";
    OPTION_MAX_APPENDED_DATA_SIZE = "maxAppendedDataSize";
    OPTION_DECRYPT_CENTRAL_DIRECTORY = "decryptCentralDirectory";
    OPTION_SIGN_CENTRAL_DIRECTORY = "signCentralDirectory";
    OPTION_ENTRY = "entry";
    TEXT_TYPE_FILENAME = "filename";
    TEXT_TYPE_COMMENT = "comment";
    STRICTNESS_STRICT = "strict";
    STRICTNESS_BALANCED = "balanced";
    STRICTNESS_TOLERANT = "tolerant";
    PASS_THROUGH_COMPRESSED = "compressed";
    ERR_INVALID_FUNCTION_OPTION = "Invalid option (must be a function)";
    ERR_INVALID_SIGNAL = "Invalid signal (must be an AbortSignal instance)";
    ERR_INVALID_PASSWORD_TYPE = "Invalid password (password must be a string, rawPassword must be a Uint8Array)";
    ERR_INVALID_PASS_THROUGH_VALUE = "Invalid passThrough option (must be a boolean or 'compressed')";
    ERR_INVALID_READER_OPTIONS = "Invalid readerOptions (must be an object)";
    ERR_ABORTED = "The operation was aborted";
    ABORT_ERROR_NAME = "AbortError";
  }
});

// node_modules/@zip.js/zip.js/lib/core/configuration.js
function getConfiguration() {
  return config;
}
function getChunkSize(config2) {
  return normalizeChunkSize(config2.chunkSize);
}
function normalizeChunkSize(chunkSize) {
  chunkSize = toNumber(chunkSize);
  return Number.isInteger(chunkSize) && chunkSize >= MINIMUM_PROPERTY_VALUE ? Math.max(chunkSize, MINIMUM_CHUNK_SIZE) : DEFAULT_CHUNK_SIZE;
}
function checkConfiguration(configuration) {
  const checkedConfiguration = {};
  for (const propertyName of CONFIGURABLE_PROPERTY_NAMES) {
    const propertyValue = configuration[propertyName];
    if (propertyValue !== UNDEFINED_VALUE) {
      checkedConfiguration[propertyName] = checkPropertyValue(propertyName, propertyValue);
    }
  }
  return checkedConfiguration;
}
function checkPropertyValue(propertyName, propertyValue) {
  if (NUMBER_PROPERTY_NAMES.includes(propertyName)) {
    propertyValue = toNumber(propertyValue);
    if (propertyName == PROPERTY_NAME_MAX_WORKERS && (!Number.isInteger(propertyValue) || propertyValue < MINIMUM_PROPERTY_VALUE)) {
      throw new Error(ERR_INVALID_MAX_WORKERS);
    }
  } else if (FUNCTION_PROPERTY_NAMES.includes(propertyName)) {
    checkFunctionOption(propertyValue);
  } else if (propertyName == PROPERTY_NAME_BASE_URI) {
    if (propertyValue && typeof propertyValue != STRING_TYPE) {
      throw new Error(ERR_INVALID_BASE_URI);
    }
  } else if (URI_PROPERTY_NAMES.includes(propertyName)) {
    if (propertyValue && typeof propertyValue != STRING_TYPE && typeof propertyValue != FUNCTION_TYPE) {
      throw new Error(ERR_INVALID_URI);
    }
  }
  return propertyValue;
}
function normalizeConfiguration(configuration) {
  configuration = configuration || {};
  const { CompressionStreamZlib: CompressionStreamZlib2, DecompressionStreamZlib: DecompressionStreamZlib2 } = configuration;
  if (CompressionStreamZlib2 === UNDEFINED_VALUE && DecompressionStreamZlib2 === UNDEFINED_VALUE) {
    return configuration;
  }
  const normalizedConfiguration = Object.assign({}, configuration);
  if (normalizedConfiguration.CompressionStreamFallback === UNDEFINED_VALUE) {
    normalizedConfiguration.CompressionStreamFallback = CompressionStreamZlib2;
  }
  if (normalizedConfiguration.DecompressionStreamFallback === UNDEFINED_VALUE) {
    normalizedConfiguration.DecompressionStreamFallback = DecompressionStreamZlib2;
  }
  return normalizedConfiguration;
}
function setDefaultConfiguration(configuration) {
  const checkedConfiguration = checkConfiguration(normalizeConfiguration(configuration));
  Object.assign(DEFAULT_CONFIGURATION, checkedConfiguration);
  Object.assign(config, checkedConfiguration);
}
var DEFAULT_CHUNK_SIZE, MINIMUM_CHUNK_SIZE, MINIMUM_PROPERTY_VALUE, ERR_INVALID_MAX_WORKERS, ERR_INVALID_BASE_URI, ERR_INVALID_URI, maxWorkers, DEFAULT_CONFIGURATION, PROPERTY_NAME_MAX_WORKERS, PROPERTY_NAME_BASE_URI, URI_PROPERTY_NAMES, BOOLEAN_PROPERTY_NAMES, NUMBER_PROPERTY_NAMES, FUNCTION_PROPERTY_NAMES, CONFIGURABLE_PROPERTY_NAMES, config;
var init_configuration = __esm({
  "node_modules/@zip.js/zip.js/lib/core/configuration.js"() {
    init_constants();
    init_options();
    DEFAULT_CHUNK_SIZE = 256 * 1024;
    MINIMUM_CHUNK_SIZE = 64;
    MINIMUM_PROPERTY_VALUE = 1;
    ERR_INVALID_MAX_WORKERS = "Invalid maxWorkers (must be an integer greater than 0)";
    ERR_INVALID_BASE_URI = "Invalid baseURI (must be a string)";
    ERR_INVALID_URI = "Invalid URI (must be a string or a function returning a string)";
    maxWorkers = 2;
    try {
      if (typeof navigator != UNDEFINED_TYPE && navigator.hardwareConcurrency) {
        maxWorkers = navigator.hardwareConcurrency;
      }
    } catch {
    }
    DEFAULT_CONFIGURATION = {
      workerURI: "./core/web-worker-wasm.js",
      wasmURI: "./core/streams/zlib-wasm/zlib-streams.wasm",
      chunkSize: DEFAULT_CHUNK_SIZE,
      maxWorkers,
      terminateWorkerTimeout: 5e3,
      workerStarvationTimeout: 5e3,
      workerStartupTimeout: 5e3,
      useWebWorkers: true,
      useCompressionStream: true,
      CompressionStream: typeof CompressionStream != UNDEFINED_TYPE && CompressionStream,
      DecompressionStream: typeof DecompressionStream != UNDEFINED_TYPE && DecompressionStream
    };
    PROPERTY_NAME_MAX_WORKERS = "maxWorkers";
    PROPERTY_NAME_BASE_URI = "baseURI";
    URI_PROPERTY_NAMES = [
      "wasmURI",
      "workerURI"
    ];
    BOOLEAN_PROPERTY_NAMES = [
      "useCompressionStream",
      "useWebWorkers"
    ];
    NUMBER_PROPERTY_NAMES = [
      "chunkSize",
      PROPERTY_NAME_MAX_WORKERS,
      "terminateWorkerTimeout",
      "workerStarvationTimeout",
      "workerStartupTimeout"
    ];
    FUNCTION_PROPERTY_NAMES = [
      "createWorker",
      "CompressionStream",
      "DecompressionStream",
      "CompressionStreamFallback",
      "DecompressionStreamFallback"
    ];
    CONFIGURABLE_PROPERTY_NAMES = [
      PROPERTY_NAME_BASE_URI,
      ...URI_PROPERTY_NAMES,
      ...BOOLEAN_PROPERTY_NAMES,
      ...NUMBER_PROPERTY_NAMES,
      ...FUNCTION_PROPERTY_NAMES
    ];
    config = { ...DEFAULT_CONFIGURATION };
  }
});

// node_modules/@zip.js/zip.js/lib/core/util/array.js
function concat(first, second) {
  const result = new Uint8Array(first.length + second.length);
  result.set(first);
  result.set(second, first.length);
  return result;
}
function toExactUint8Array(array) {
  return array.byteOffset || array.byteLength != array.buffer.byteLength ? new Uint8Array(array) : array;
}
function getDataView(array) {
  return new DataView(array.buffer, array.byteOffset, array.byteLength);
}
var init_array = __esm({
  "node_modules/@zip.js/zip.js/lib/core/util/array.js"() {
  }
});

// node_modules/@zip.js/zip.js/lib/core/util/error.js
function isErrorObject(error) {
  return Boolean(error) && typeof error == "object";
}
var init_error = __esm({
  "node_modules/@zip.js/zip.js/lib/core/util/error.js"() {
  }
});

// node_modules/@zip.js/zip.js/lib/core/streams/codecs/crc32.js
var T, T0, T1, T2, T3, T4, T5, T6, T7, Crc32;
var init_crc32 = __esm({
  "node_modules/@zip.js/zip.js/lib/core/streams/codecs/crc32.js"() {
    T = [[], [], [], [], [], [], [], []];
    for (let n3 = 0; n3 < 256; n3++) {
      let t3 = n3;
      for (let j = 0; j < 8; j++) {
        t3 = t3 & 1 ? t3 >>> 1 ^ 3988292384 : t3 >>> 1;
      }
      T[0][n3] = t3;
    }
    for (let n3 = 0; n3 < 256; n3++) {
      for (let k = 1; k < 8; k++) {
        const previous = T[k - 1][n3];
        T[k][n3] = previous >>> 8 ^ T[0][previous & 255];
      }
    }
    [T0, T1, T2, T3, T4, T5, T6, T7] = T;
    Crc32 = class {
      constructor(crc) {
        this.crc = crc || -1;
      }
      append(data) {
        let crc = this.crc | 0;
        const length = data.length | 0;
        let offset = 0;
        if (length >= 8 && data.buffer) {
          const view = new DataView(data.buffer, data.byteOffset, length);
          const end = length - 8;
          for (; offset <= end; offset += 8) {
            const a = crc ^ view.getInt32(offset, true);
            const b2 = view.getInt32(offset + 4, true);
            crc = T7[a & 255] ^ T6[a >>> 8 & 255] ^ T5[a >>> 16 & 255] ^ T4[a >>> 24 & 255] ^ T3[b2 & 255] ^ T2[b2 >>> 8 & 255] ^ T1[b2 >>> 16 & 255] ^ T0[b2 >>> 24 & 255];
          }
        }
        for (; offset < length; offset++) {
          crc = crc >>> 8 ^ T0[(crc ^ data[offset]) & 255];
        }
        this.crc = crc;
      }
      get() {
        return ~this.crc;
      }
    };
  }
});

// node_modules/@zip.js/zip.js/lib/core/streams/crc32-stream.js
var Crc32Stream;
var init_crc32_stream = __esm({
  "node_modules/@zip.js/zip.js/lib/core/streams/crc32-stream.js"() {
    init_crc32();
    Crc32Stream = class extends TransformStream {
      constructor() {
        let stream;
        const crc322 = new Crc32();
        super({
          transform(chunk, controller) {
            crc322.append(chunk);
            controller.enqueue(chunk);
          },
          flush() {
            const value = new Uint8Array(4);
            const dataView = new DataView(value.buffer);
            dataView.setUint32(0, crc322.get());
            stream.value = value;
          }
        });
        stream = this;
      }
    };
  }
});

// node_modules/@zip.js/zip.js/lib/core/util/encode-text.js
function encodeText(value) {
  if (typeof TextEncoder == UNDEFINED_TYPE) {
    value = unescape(encodeURIComponent(value));
    const result = new Uint8Array(value.length);
    for (let i2 = 0; i2 < result.length; i2++) {
      result[i2] = value.charCodeAt(i2);
    }
    return result;
  } else {
    return new TextEncoder().encode(value);
  }
}
var init_encode_text = __esm({
  "node_modules/@zip.js/zip.js/lib/core/util/encode-text.js"() {
    init_constants();
  }
});

// node_modules/@zip.js/zip.js/lib/core/streams/codecs/aes-hmac-sha1.js
function createEngine(key, authenticationKey) {
  initTables();
  const roundKeys = new Int32Array(ROUND_KEYS_LENGTH);
  const rounds = expandKey(key, roundKeys);
  const keystream = new Int32Array(BLOCK_LENGTH / 4);
  const hmac = createHmac(authenticationKey);
  let counter0 = 0;
  let counter1 = 0;
  let counter2 = 0;
  let counter3 = 0;
  return {
    process(data, decrypt2) {
      if (decrypt2) {
        hmac.update(data, 0, data.length);
      }
      encrypt2(data);
      if (!decrypt2) {
        hmac.update(data, 0, data.length);
      }
    },
    digest() {
      return hmac.digest();
    }
  };
  function encrypt2(data) {
    const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
    const length = data.length;
    let offset = 0;
    for (; offset + BLOCK_LENGTH <= length; offset += BLOCK_LENGTH) {
      nextKeystream();
      view.setInt32(offset, view.getInt32(offset) ^ keystream[0]);
      view.setInt32(offset + 4, view.getInt32(offset + 4) ^ keystream[1]);
      view.setInt32(offset + 8, view.getInt32(offset + 8) ^ keystream[2]);
      view.setInt32(offset + 12, view.getInt32(offset + 12) ^ keystream[3]);
    }
    if (offset < length) {
      nextKeystream();
      for (let indexByte = 0; offset < length; offset++, indexByte++) {
        data[offset] ^= keystream[indexByte >> 2] >>> 24 - 8 * (indexByte & 3);
      }
    }
  }
  function nextKeystream() {
    counter0 = counter0 + 1 | 0;
    if (!counter0) {
      counter1 = counter1 + 1 | 0;
      if (!counter1) {
        counter2 = counter2 + 1 | 0;
        if (!counter2) {
          counter3 = counter3 + 1 | 0;
        }
      }
    }
    let s0 = swapBytes(counter0) ^ roundKeys[0];
    let s1 = swapBytes(counter1) ^ roundKeys[1];
    let s2 = swapBytes(counter2) ^ roundKeys[2];
    let s3 = swapBytes(counter3) ^ roundKeys[3];
    let t0 = T02[s0 >>> 24] ^ T12[s1 >>> 16 & 255] ^ T22[s2 >>> 8 & 255] ^ T32[s3 & 255] ^ roundKeys[4];
    let t1 = T02[s1 >>> 24] ^ T12[s2 >>> 16 & 255] ^ T22[s3 >>> 8 & 255] ^ T32[s0 & 255] ^ roundKeys[5];
    let t22 = T02[s2 >>> 24] ^ T12[s3 >>> 16 & 255] ^ T22[s0 >>> 8 & 255] ^ T32[s1 & 255] ^ roundKeys[6];
    let t3 = T02[s3 >>> 24] ^ T12[s0 >>> 16 & 255] ^ T22[s1 >>> 8 & 255] ^ T32[s2 & 255] ^ roundKeys[7];
    s0 = T02[t0 >>> 24] ^ T12[t1 >>> 16 & 255] ^ T22[t22 >>> 8 & 255] ^ T32[t3 & 255] ^ roundKeys[8];
    s1 = T02[t1 >>> 24] ^ T12[t22 >>> 16 & 255] ^ T22[t3 >>> 8 & 255] ^ T32[t0 & 255] ^ roundKeys[9];
    s2 = T02[t22 >>> 24] ^ T12[t3 >>> 16 & 255] ^ T22[t0 >>> 8 & 255] ^ T32[t1 & 255] ^ roundKeys[10];
    s3 = T02[t3 >>> 24] ^ T12[t0 >>> 16 & 255] ^ T22[t1 >>> 8 & 255] ^ T32[t22 & 255] ^ roundKeys[11];
    t0 = T02[s0 >>> 24] ^ T12[s1 >>> 16 & 255] ^ T22[s2 >>> 8 & 255] ^ T32[s3 & 255] ^ roundKeys[12];
    t1 = T02[s1 >>> 24] ^ T12[s2 >>> 16 & 255] ^ T22[s3 >>> 8 & 255] ^ T32[s0 & 255] ^ roundKeys[13];
    t22 = T02[s2 >>> 24] ^ T12[s3 >>> 16 & 255] ^ T22[s0 >>> 8 & 255] ^ T32[s1 & 255] ^ roundKeys[14];
    t3 = T02[s3 >>> 24] ^ T12[s0 >>> 16 & 255] ^ T22[s1 >>> 8 & 255] ^ T32[s2 & 255] ^ roundKeys[15];
    s0 = T02[t0 >>> 24] ^ T12[t1 >>> 16 & 255] ^ T22[t22 >>> 8 & 255] ^ T32[t3 & 255] ^ roundKeys[16];
    s1 = T02[t1 >>> 24] ^ T12[t22 >>> 16 & 255] ^ T22[t3 >>> 8 & 255] ^ T32[t0 & 255] ^ roundKeys[17];
    s2 = T02[t22 >>> 24] ^ T12[t3 >>> 16 & 255] ^ T22[t0 >>> 8 & 255] ^ T32[t1 & 255] ^ roundKeys[18];
    s3 = T02[t3 >>> 24] ^ T12[t0 >>> 16 & 255] ^ T22[t1 >>> 8 & 255] ^ T32[t22 & 255] ^ roundKeys[19];
    t0 = T02[s0 >>> 24] ^ T12[s1 >>> 16 & 255] ^ T22[s2 >>> 8 & 255] ^ T32[s3 & 255] ^ roundKeys[20];
    t1 = T02[s1 >>> 24] ^ T12[s2 >>> 16 & 255] ^ T22[s3 >>> 8 & 255] ^ T32[s0 & 255] ^ roundKeys[21];
    t22 = T02[s2 >>> 24] ^ T12[s3 >>> 16 & 255] ^ T22[s0 >>> 8 & 255] ^ T32[s1 & 255] ^ roundKeys[22];
    t3 = T02[s3 >>> 24] ^ T12[s0 >>> 16 & 255] ^ T22[s1 >>> 8 & 255] ^ T32[s2 & 255] ^ roundKeys[23];
    s0 = T02[t0 >>> 24] ^ T12[t1 >>> 16 & 255] ^ T22[t22 >>> 8 & 255] ^ T32[t3 & 255] ^ roundKeys[24];
    s1 = T02[t1 >>> 24] ^ T12[t22 >>> 16 & 255] ^ T22[t3 >>> 8 & 255] ^ T32[t0 & 255] ^ roundKeys[25];
    s2 = T02[t22 >>> 24] ^ T12[t3 >>> 16 & 255] ^ T22[t0 >>> 8 & 255] ^ T32[t1 & 255] ^ roundKeys[26];
    s3 = T02[t3 >>> 24] ^ T12[t0 >>> 16 & 255] ^ T22[t1 >>> 8 & 255] ^ T32[t22 & 255] ^ roundKeys[27];
    t0 = T02[s0 >>> 24] ^ T12[s1 >>> 16 & 255] ^ T22[s2 >>> 8 & 255] ^ T32[s3 & 255] ^ roundKeys[28];
    t1 = T02[s1 >>> 24] ^ T12[s2 >>> 16 & 255] ^ T22[s3 >>> 8 & 255] ^ T32[s0 & 255] ^ roundKeys[29];
    t22 = T02[s2 >>> 24] ^ T12[s3 >>> 16 & 255] ^ T22[s0 >>> 8 & 255] ^ T32[s1 & 255] ^ roundKeys[30];
    t3 = T02[s3 >>> 24] ^ T12[s0 >>> 16 & 255] ^ T22[s1 >>> 8 & 255] ^ T32[s2 & 255] ^ roundKeys[31];
    s0 = T02[t0 >>> 24] ^ T12[t1 >>> 16 & 255] ^ T22[t22 >>> 8 & 255] ^ T32[t3 & 255] ^ roundKeys[32];
    s1 = T02[t1 >>> 24] ^ T12[t22 >>> 16 & 255] ^ T22[t3 >>> 8 & 255] ^ T32[t0 & 255] ^ roundKeys[33];
    s2 = T02[t22 >>> 24] ^ T12[t3 >>> 16 & 255] ^ T22[t0 >>> 8 & 255] ^ T32[t1 & 255] ^ roundKeys[34];
    s3 = T02[t3 >>> 24] ^ T12[t0 >>> 16 & 255] ^ T22[t1 >>> 8 & 255] ^ T32[t22 & 255] ^ roundKeys[35];
    t0 = T02[s0 >>> 24] ^ T12[s1 >>> 16 & 255] ^ T22[s2 >>> 8 & 255] ^ T32[s3 & 255] ^ roundKeys[36];
    t1 = T02[s1 >>> 24] ^ T12[s2 >>> 16 & 255] ^ T22[s3 >>> 8 & 255] ^ T32[s0 & 255] ^ roundKeys[37];
    t22 = T02[s2 >>> 24] ^ T12[s3 >>> 16 & 255] ^ T22[s0 >>> 8 & 255] ^ T32[s1 & 255] ^ roundKeys[38];
    t3 = T02[s3 >>> 24] ^ T12[s0 >>> 16 & 255] ^ T22[s1 >>> 8 & 255] ^ T32[s2 & 255] ^ roundKeys[39];
    let indexKey = 40;
    if (rounds > 10) {
      s0 = T02[t0 >>> 24] ^ T12[t1 >>> 16 & 255] ^ T22[t22 >>> 8 & 255] ^ T32[t3 & 255] ^ roundKeys[40];
      s1 = T02[t1 >>> 24] ^ T12[t22 >>> 16 & 255] ^ T22[t3 >>> 8 & 255] ^ T32[t0 & 255] ^ roundKeys[41];
      s2 = T02[t22 >>> 24] ^ T12[t3 >>> 16 & 255] ^ T22[t0 >>> 8 & 255] ^ T32[t1 & 255] ^ roundKeys[42];
      s3 = T02[t3 >>> 24] ^ T12[t0 >>> 16 & 255] ^ T22[t1 >>> 8 & 255] ^ T32[t22 & 255] ^ roundKeys[43];
      t0 = T02[s0 >>> 24] ^ T12[s1 >>> 16 & 255] ^ T22[s2 >>> 8 & 255] ^ T32[s3 & 255] ^ roundKeys[44];
      t1 = T02[s1 >>> 24] ^ T12[s2 >>> 16 & 255] ^ T22[s3 >>> 8 & 255] ^ T32[s0 & 255] ^ roundKeys[45];
      t22 = T02[s2 >>> 24] ^ T12[s3 >>> 16 & 255] ^ T22[s0 >>> 8 & 255] ^ T32[s1 & 255] ^ roundKeys[46];
      t3 = T02[s3 >>> 24] ^ T12[s0 >>> 16 & 255] ^ T22[s1 >>> 8 & 255] ^ T32[s2 & 255] ^ roundKeys[47];
      indexKey = 48;
    }
    if (rounds > 12) {
      s0 = T02[t0 >>> 24] ^ T12[t1 >>> 16 & 255] ^ T22[t22 >>> 8 & 255] ^ T32[t3 & 255] ^ roundKeys[48];
      s1 = T02[t1 >>> 24] ^ T12[t22 >>> 16 & 255] ^ T22[t3 >>> 8 & 255] ^ T32[t0 & 255] ^ roundKeys[49];
      s2 = T02[t22 >>> 24] ^ T12[t3 >>> 16 & 255] ^ T22[t0 >>> 8 & 255] ^ T32[t1 & 255] ^ roundKeys[50];
      s3 = T02[t3 >>> 24] ^ T12[t0 >>> 16 & 255] ^ T22[t1 >>> 8 & 255] ^ T32[t22 & 255] ^ roundKeys[51];
      t0 = T02[s0 >>> 24] ^ T12[s1 >>> 16 & 255] ^ T22[s2 >>> 8 & 255] ^ T32[s3 & 255] ^ roundKeys[52];
      t1 = T02[s1 >>> 24] ^ T12[s2 >>> 16 & 255] ^ T22[s3 >>> 8 & 255] ^ T32[s0 & 255] ^ roundKeys[53];
      t22 = T02[s2 >>> 24] ^ T12[s3 >>> 16 & 255] ^ T22[s0 >>> 8 & 255] ^ T32[s1 & 255] ^ roundKeys[54];
      t3 = T02[s3 >>> 24] ^ T12[s0 >>> 16 & 255] ^ T22[s1 >>> 8 & 255] ^ T32[s2 & 255] ^ roundKeys[55];
      indexKey = 56;
    }
    keystream[0] = (S_BOX[t0 >>> 24] << 24 | S_BOX[t1 >>> 16 & 255] << 16 | S_BOX[t22 >>> 8 & 255] << 8 | S_BOX[t3 & 255]) ^ roundKeys[indexKey];
    keystream[1] = (S_BOX[t1 >>> 24] << 24 | S_BOX[t22 >>> 16 & 255] << 16 | S_BOX[t3 >>> 8 & 255] << 8 | S_BOX[t0 & 255]) ^ roundKeys[indexKey + 1];
    keystream[2] = (S_BOX[t22 >>> 24] << 24 | S_BOX[t3 >>> 16 & 255] << 16 | S_BOX[t0 >>> 8 & 255] << 8 | S_BOX[t1 & 255]) ^ roundKeys[indexKey + 2];
    keystream[3] = (S_BOX[t3 >>> 24] << 24 | S_BOX[t0 >>> 16 & 255] << 16 | S_BOX[t1 >>> 8 & 255] << 8 | S_BOX[t22 & 255]) ^ roundKeys[indexKey + 3];
  }
}
function pbkdf2(password, salt, iterations, length) {
  const hmac = createHmac(password);
  const result = new Uint8Array(length);
  const block = new Uint8Array(salt.length + 4);
  const blockView = new DataView(block.buffer);
  block.set(salt);
  for (let indexBlock = 1, offset = 0; offset < length; indexBlock++, offset += SHA1_DIGEST_LENGTH) {
    blockView.setUint32(salt.length, indexBlock);
    hmac.update(block, 0, block.length);
    let previous = hmac.digest();
    const output = previous.slice();
    for (let iteration = 1; iteration < iterations; iteration++) {
      hmac.update(previous, 0, SHA1_DIGEST_LENGTH);
      previous = hmac.digest();
      for (let indexByte = 0; indexByte < SHA1_DIGEST_LENGTH; indexByte++) {
        output[indexByte] ^= previous[indexByte];
      }
    }
    result.set(output.subarray(0, Math.min(SHA1_DIGEST_LENGTH, length - offset)), offset);
  }
  return result;
}
function createHmac(key) {
  const sha1 = createSha1();
  const innerKey = new Uint8Array(SHA1_BLOCK_LENGTH);
  const outerKey = new Uint8Array(SHA1_BLOCK_LENGTH);
  if (key.length > SHA1_BLOCK_LENGTH) {
    sha1.update(key, 0, key.length);
    key = sha1.digest();
  }
  for (let indexByte = 0; indexByte < SHA1_BLOCK_LENGTH; indexByte++) {
    const keyByte = indexByte < key.length ? key[indexByte] : 0;
    innerKey[indexByte] = keyByte ^ HMAC_INNER_PADDING;
    outerKey[indexByte] = keyByte ^ HMAC_OUTER_PADDING;
  }
  sha1.update(innerKey, 0, SHA1_BLOCK_LENGTH);
  return {
    update(data, offset, length) {
      sha1.update(data, offset, length);
    },
    digest() {
      const innerDigest = sha1.digest();
      sha1.update(outerKey, 0, SHA1_BLOCK_LENGTH);
      sha1.update(innerDigest, 0, SHA1_DIGEST_LENGTH);
      const result = sha1.digest();
      sha1.update(innerKey, 0, SHA1_BLOCK_LENGTH);
      return result;
    }
  };
}
function createSha1() {
  const state = new Int32Array(SHA1_INITIAL_STATE);
  const schedule = new Int32Array(SHA1_SCHEDULE_LENGTH);
  const block = new Uint8Array(SHA1_BLOCK_LENGTH);
  const blockView = new DataView(block.buffer);
  const lengthBytes = new Uint8Array(8);
  let blockLength = 0;
  let totalLength = 0;
  return {
    update,
    digest
  };
  function update(data, offset, length) {
    const end = offset + length;
    totalLength += length;
    if (blockLength) {
      while (offset < end && blockLength < SHA1_BLOCK_LENGTH) {
        block[blockLength++] = data[offset++];
      }
      if (blockLength == SHA1_BLOCK_LENGTH) {
        compress(blockView, 0);
        blockLength = 0;
      }
    }
    if (offset + SHA1_BLOCK_LENGTH <= end) {
      const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
      for (; offset + SHA1_BLOCK_LENGTH <= end; offset += SHA1_BLOCK_LENGTH) {
        compress(view, offset);
      }
    }
    while (offset < end) {
      block[blockLength++] = data[offset++];
    }
  }
  function digest() {
    const bits3 = totalLength * 8;
    const high = Math.floor(bits3 / 4294967296);
    const low = bits3 >>> 0;
    update(SHA1_PADDING, 0, 1);
    while (blockLength != SHA1_LENGTH_OFFSET) {
      update(SHA1_ZERO, 0, 1);
    }
    lengthBytes[0] = high >>> 24;
    lengthBytes[1] = high >>> 16;
    lengthBytes[2] = high >>> 8;
    lengthBytes[3] = high;
    lengthBytes[4] = low >>> 24;
    lengthBytes[5] = low >>> 16;
    lengthBytes[6] = low >>> 8;
    lengthBytes[7] = low;
    update(lengthBytes, 0, 8);
    const result = new Uint8Array(SHA1_DIGEST_LENGTH);
    const resultView = new DataView(result.buffer);
    for (let indexWord = 0; indexWord < state.length; indexWord++) {
      resultView.setInt32(4 * indexWord, state[indexWord]);
    }
    state.set(SHA1_INITIAL_STATE);
    blockLength = 0;
    totalLength = 0;
    return result;
  }
  function compress(view, offset) {
    for (let index = 0; index < 16; index++) {
      schedule[index] = view.getInt32(offset + 4 * index);
    }
    let a = state[0];
    let b2 = state[1];
    let c = state[2];
    let d = state[3];
    let e3 = state[4];
    let t3;
    for (let index = 0; index < 15; index += 5) {
      e3 = (a << 5 | a >>> 27) + ((c ^ d) & b2 ^ d) + e3 + 1518500249 + schedule[index] | 0;
      b2 = b2 << 30 | b2 >>> 2;
      d = (e3 << 5 | e3 >>> 27) + ((b2 ^ c) & a ^ c) + d + 1518500249 + schedule[index + 1] | 0;
      a = a << 30 | a >>> 2;
      c = (d << 5 | d >>> 27) + ((a ^ b2) & e3 ^ b2) + c + 1518500249 + schedule[index + 2] | 0;
      e3 = e3 << 30 | e3 >>> 2;
      b2 = (c << 5 | c >>> 27) + ((e3 ^ a) & d ^ a) + b2 + 1518500249 + schedule[index + 3] | 0;
      d = d << 30 | d >>> 2;
      a = (b2 << 5 | b2 >>> 27) + ((d ^ e3) & c ^ e3) + a + 1518500249 + schedule[index + 4] | 0;
      c = c << 30 | c >>> 2;
    }
    e3 = (a << 5 | a >>> 27) + ((c ^ d) & b2 ^ d) + e3 + 1518500249 + schedule[15] | 0;
    b2 = b2 << 30 | b2 >>> 2;
    t3 = schedule[13] ^ schedule[8] ^ schedule[2] ^ schedule[0];
    t3 = t3 << 1 | t3 >>> 31;
    schedule[0] = t3;
    d = (e3 << 5 | e3 >>> 27) + ((b2 ^ c) & a ^ c) + d + 1518500249 + t3 | 0;
    a = a << 30 | a >>> 2;
    t3 = schedule[14] ^ schedule[9] ^ schedule[3] ^ schedule[1];
    t3 = t3 << 1 | t3 >>> 31;
    schedule[1] = t3;
    c = (d << 5 | d >>> 27) + ((a ^ b2) & e3 ^ b2) + c + 1518500249 + t3 | 0;
    e3 = e3 << 30 | e3 >>> 2;
    t3 = schedule[15] ^ schedule[10] ^ schedule[4] ^ schedule[2];
    t3 = t3 << 1 | t3 >>> 31;
    schedule[2] = t3;
    b2 = (c << 5 | c >>> 27) + ((e3 ^ a) & d ^ a) + b2 + 1518500249 + t3 | 0;
    d = d << 30 | d >>> 2;
    t3 = schedule[0] ^ schedule[11] ^ schedule[5] ^ schedule[3];
    t3 = t3 << 1 | t3 >>> 31;
    schedule[3] = t3;
    a = (b2 << 5 | b2 >>> 27) + ((d ^ e3) & c ^ e3) + a + 1518500249 + t3 | 0;
    c = c << 30 | c >>> 2;
    for (let index = 20; index < 40; index += 5) {
      t3 = schedule[index - 3 & 15] ^ schedule[index - 8 & 15] ^ schedule[index - 14 & 15] ^ schedule[index & 15];
      t3 = t3 << 1 | t3 >>> 31;
      schedule[index & 15] = t3;
      e3 = (a << 5 | a >>> 27) + (b2 ^ c ^ d) + e3 + 1859775393 + t3 | 0;
      b2 = b2 << 30 | b2 >>> 2;
      t3 = schedule[index - 2 & 15] ^ schedule[index - 7 & 15] ^ schedule[index - 13 & 15] ^ schedule[index + 1 & 15];
      t3 = t3 << 1 | t3 >>> 31;
      schedule[index + 1 & 15] = t3;
      d = (e3 << 5 | e3 >>> 27) + (a ^ b2 ^ c) + d + 1859775393 + t3 | 0;
      a = a << 30 | a >>> 2;
      t3 = schedule[index - 1 & 15] ^ schedule[index - 6 & 15] ^ schedule[index - 12 & 15] ^ schedule[index + 2 & 15];
      t3 = t3 << 1 | t3 >>> 31;
      schedule[index + 2 & 15] = t3;
      c = (d << 5 | d >>> 27) + (e3 ^ a ^ b2) + c + 1859775393 + t3 | 0;
      e3 = e3 << 30 | e3 >>> 2;
      t3 = schedule[index & 15] ^ schedule[index - 5 & 15] ^ schedule[index - 11 & 15] ^ schedule[index + 3 & 15];
      t3 = t3 << 1 | t3 >>> 31;
      schedule[index + 3 & 15] = t3;
      b2 = (c << 5 | c >>> 27) + (d ^ e3 ^ a) + b2 + 1859775393 + t3 | 0;
      d = d << 30 | d >>> 2;
      t3 = schedule[index + 1 & 15] ^ schedule[index - 4 & 15] ^ schedule[index - 10 & 15] ^ schedule[index + 4 & 15];
      t3 = t3 << 1 | t3 >>> 31;
      schedule[index + 4 & 15] = t3;
      a = (b2 << 5 | b2 >>> 27) + (c ^ d ^ e3) + a + 1859775393 + t3 | 0;
      c = c << 30 | c >>> 2;
    }
    for (let index = 40; index < 60; index += 5) {
      t3 = schedule[index - 3 & 15] ^ schedule[index - 8 & 15] ^ schedule[index - 14 & 15] ^ schedule[index & 15];
      t3 = t3 << 1 | t3 >>> 31;
      schedule[index & 15] = t3;
      e3 = (a << 5 | a >>> 27) + (b2 & c | (b2 | c) & d) + e3 + 2400959708 + t3 | 0;
      b2 = b2 << 30 | b2 >>> 2;
      t3 = schedule[index - 2 & 15] ^ schedule[index - 7 & 15] ^ schedule[index - 13 & 15] ^ schedule[index + 1 & 15];
      t3 = t3 << 1 | t3 >>> 31;
      schedule[index + 1 & 15] = t3;
      d = (e3 << 5 | e3 >>> 27) + (a & b2 | (a | b2) & c) + d + 2400959708 + t3 | 0;
      a = a << 30 | a >>> 2;
      t3 = schedule[index - 1 & 15] ^ schedule[index - 6 & 15] ^ schedule[index - 12 & 15] ^ schedule[index + 2 & 15];
      t3 = t3 << 1 | t3 >>> 31;
      schedule[index + 2 & 15] = t3;
      c = (d << 5 | d >>> 27) + (e3 & a | (e3 | a) & b2) + c + 2400959708 + t3 | 0;
      e3 = e3 << 30 | e3 >>> 2;
      t3 = schedule[index & 15] ^ schedule[index - 5 & 15] ^ schedule[index - 11 & 15] ^ schedule[index + 3 & 15];
      t3 = t3 << 1 | t3 >>> 31;
      schedule[index + 3 & 15] = t3;
      b2 = (c << 5 | c >>> 27) + (d & e3 | (d | e3) & a) + b2 + 2400959708 + t3 | 0;
      d = d << 30 | d >>> 2;
      t3 = schedule[index + 1 & 15] ^ schedule[index - 4 & 15] ^ schedule[index - 10 & 15] ^ schedule[index + 4 & 15];
      t3 = t3 << 1 | t3 >>> 31;
      schedule[index + 4 & 15] = t3;
      a = (b2 << 5 | b2 >>> 27) + (c & d | (c | d) & e3) + a + 2400959708 + t3 | 0;
      c = c << 30 | c >>> 2;
    }
    for (let index = 60; index < 80; index += 5) {
      t3 = schedule[index - 3 & 15] ^ schedule[index - 8 & 15] ^ schedule[index - 14 & 15] ^ schedule[index & 15];
      t3 = t3 << 1 | t3 >>> 31;
      schedule[index & 15] = t3;
      e3 = (a << 5 | a >>> 27) + (b2 ^ c ^ d) + e3 + 3395469782 + t3 | 0;
      b2 = b2 << 30 | b2 >>> 2;
      t3 = schedule[index - 2 & 15] ^ schedule[index - 7 & 15] ^ schedule[index - 13 & 15] ^ schedule[index + 1 & 15];
      t3 = t3 << 1 | t3 >>> 31;
      schedule[index + 1 & 15] = t3;
      d = (e3 << 5 | e3 >>> 27) + (a ^ b2 ^ c) + d + 3395469782 + t3 | 0;
      a = a << 30 | a >>> 2;
      t3 = schedule[index - 1 & 15] ^ schedule[index - 6 & 15] ^ schedule[index - 12 & 15] ^ schedule[index + 2 & 15];
      t3 = t3 << 1 | t3 >>> 31;
      schedule[index + 2 & 15] = t3;
      c = (d << 5 | d >>> 27) + (e3 ^ a ^ b2) + c + 3395469782 + t3 | 0;
      e3 = e3 << 30 | e3 >>> 2;
      t3 = schedule[index & 15] ^ schedule[index - 5 & 15] ^ schedule[index - 11 & 15] ^ schedule[index + 3 & 15];
      t3 = t3 << 1 | t3 >>> 31;
      schedule[index + 3 & 15] = t3;
      b2 = (c << 5 | c >>> 27) + (d ^ e3 ^ a) + b2 + 3395469782 + t3 | 0;
      d = d << 30 | d >>> 2;
      t3 = schedule[index + 1 & 15] ^ schedule[index - 4 & 15] ^ schedule[index - 10 & 15] ^ schedule[index + 4 & 15];
      t3 = t3 << 1 | t3 >>> 31;
      schedule[index + 4 & 15] = t3;
      a = (b2 << 5 | b2 >>> 27) + (c ^ d ^ e3) + a + 3395469782 + t3 | 0;
      c = c << 30 | c >>> 2;
    }
    state[0] = state[0] + a | 0;
    state[1] = state[1] + b2 | 0;
    state[2] = state[2] + c | 0;
    state[3] = state[3] + d | 0;
    state[4] = state[4] + e3 | 0;
  }
}
function initTables() {
  if (!tablesInitialized) {
    let p2 = 1;
    let q = 1;
    do {
      p2 = (p2 ^ p2 << 1 ^ (p2 & 128 ? 27 : 0)) & 255;
      q = (q ^ q << 1) & 255;
      q = (q ^ q << 2) & 255;
      q = (q ^ q << 4) & 255;
      if (q & 128) {
        q ^= 9;
      }
      S_BOX[p2] = (q ^ (q << 1 | q >> 7) ^ (q << 2 | q >> 6) ^ (q << 3 | q >> 5) ^ (q << 4 | q >> 4) ^ 99) & 255;
    } while (p2 != 1);
    S_BOX[0] = 99;
    for (let index = 0; index < 256; index++) {
      const s2 = S_BOX[index];
      const s22 = multiplyByTwo(s2);
      const t3 = s22 << 24 | s2 << 16 | s2 << 8 | s22 ^ s2;
      T02[index] = t3;
      T12[index] = t3 >>> 8 | t3 << 24;
      T22[index] = t3 >>> 16 | t3 << 16;
      T32[index] = t3 >>> 24 | t3 << 8;
    }
    tablesInitialized = true;
  }
}
function expandKey(key, roundKeys) {
  const keyWords = key.length >> 2;
  const rounds = keyWords + 6;
  const total = 4 * (rounds + 1);
  let roundConstant = 1;
  for (let index = 0; index < keyWords; index++) {
    roundKeys[index] = key[4 * index] << 24 | key[4 * index + 1] << 16 | key[4 * index + 2] << 8 | key[4 * index + 3];
  }
  for (let index = keyWords; index < total; index++) {
    let word = roundKeys[index - 1];
    if (index % keyWords == 0) {
      word = substituteWord(word << 8 | word >>> 24) ^ roundConstant << 24;
      roundConstant = multiplyByTwo(roundConstant);
    } else if (keyWords > 6 && index % keyWords == 4) {
      word = substituteWord(word);
    }
    roundKeys[index] = roundKeys[index - keyWords] ^ word;
  }
  return rounds;
}
function substituteWord(word) {
  return S_BOX[word >>> 24] << 24 | S_BOX[word >>> 16 & 255] << 16 | S_BOX[word >>> 8 & 255] << 8 | S_BOX[word & 255];
}
function swapBytes(value) {
  return value << 24 | (value & 65280) << 8 | value >>> 8 & 65280 | value >>> 24;
}
function multiplyByTwo(value) {
  return (value << 1 ^ (value >> 7) * 27) & 255;
}
var BLOCK_LENGTH, ROUND_KEYS_LENGTH, SHA1_BLOCK_LENGTH, SHA1_DIGEST_LENGTH, SHA1_SCHEDULE_LENGTH, SHA1_LENGTH_OFFSET, SHA1_PADDING, SHA1_ZERO, SHA1_INITIAL_STATE, HMAC_INNER_PADDING, HMAC_OUTER_PADDING, S_BOX, T02, T12, T22, T32, tablesInitialized;
var init_aes_hmac_sha1 = __esm({
  "node_modules/@zip.js/zip.js/lib/core/streams/codecs/aes-hmac-sha1.js"() {
    BLOCK_LENGTH = 16;
    ROUND_KEYS_LENGTH = 60;
    SHA1_BLOCK_LENGTH = 64;
    SHA1_DIGEST_LENGTH = 20;
    SHA1_SCHEDULE_LENGTH = 16;
    SHA1_LENGTH_OFFSET = 56;
    SHA1_PADDING = new Uint8Array([128]);
    SHA1_ZERO = new Uint8Array(1);
    SHA1_INITIAL_STATE = new Int32Array([1732584193, 4023233417, 2562383102, 271733878, 3285377520]);
    HMAC_INNER_PADDING = 54;
    HMAC_OUTER_PADDING = 92;
    S_BOX = new Uint8Array(256);
    T02 = new Int32Array(256);
    T12 = new Int32Array(256);
    T22 = new Int32Array(256);
    T32 = new Int32Array(256);
    tablesInitialized = false;
  }
});

// node_modules/@zip.js/zip.js/lib/core/streams/common-crypto.js
function getRandomValues(array) {
  if (GET_RANDOM_VALUES_SUPPORTED) {
    return crypto.getRandomValues(array);
  } else {
    throw new Error(ERR_UNSUPPORTED_CRYPTO_API);
  }
}
var GET_RANDOM_VALUES_SUPPORTED, ERR_INVALID_PASSWORD, ERR_INVALID_AUTHENTICATION_CODE, ERR_ABORT_CHECK_PASSWORD, ERR_UNSUPPORTED_CRYPTO_API;
var init_common_crypto = __esm({
  "node_modules/@zip.js/zip.js/lib/core/streams/common-crypto.js"() {
    init_constants();
    GET_RANDOM_VALUES_SUPPORTED = typeof crypto != UNDEFINED_TYPE && typeof crypto.getRandomValues == FUNCTION_TYPE;
    ERR_INVALID_PASSWORD = "Invalid password";
    ERR_INVALID_AUTHENTICATION_CODE = "Invalid authentication code";
    ERR_ABORT_CHECK_PASSWORD = "zipjs-abort-check-password";
    ERR_UNSUPPORTED_CRYPTO_API = "Crypto API not supported";
  }
});

// node_modules/@zip.js/zip.js/lib/core/streams/aes-crypto-stream.js
function setAESEngine(createEngineFunction) {
  createEngine2 = createEngineFunction || createEngine;
}
function initAesCrypto(aesCrypto, password, rawPassword, encryptionStrength) {
  Object.assign(aesCrypto, {
    ready: new Promise((resolve2) => aesCrypto.resolveReady = resolve2),
    password: encodePassword(password, rawPassword),
    strength: encryptionStrength - 1,
    pendingInput: EMPTY_UINT8_ARRAY,
    discarded: false
  });
}
function setDisposingReadable(stream, aesCrypto) {
  const reader = stream.readable.getReader();
  const readable = new ReadableStream({
    async pull(controller) {
      try {
        const { value, done } = await reader.read();
        if (done) {
          controller.close();
        } else {
          controller.enqueue(value);
        }
      } catch (error) {
        disposeEngine(aesCrypto);
        reader.cancel(error).catch(() => {
        });
        throw error;
      }
    },
    cancel(reason) {
      disposeEngine(aesCrypto);
      return reader.cancel(reason);
    }
  });
  Object.defineProperty(stream, "readable", {
    get() {
      return readable;
    }
  });
}
function append(aesCrypto, input, output, paddingStart, paddingEnd, decrypt2) {
  const {
    engine,
    pendingInput
  } = aesCrypto;
  if (pendingInput.length) {
    input = concat(pendingInput, input);
  }
  const inputLength = input.length - paddingEnd;
  const alignedLength = inputLength - inputLength % BLOCK_LENGTH2;
  output = expand(output, paddingStart + alignedLength);
  if (alignedLength) {
    const chunk = subarray(output, paddingStart, paddingStart + alignedLength);
    chunk.set(subarray(input, 0, alignedLength));
    engine.process(chunk, decrypt2);
  }
  aesCrypto.pendingInput = subarray(input, alignedLength);
  return output;
}
async function createDecryptionKeys(decrypt2, strength, password, preamble) {
  const passwordVerificationKey = await createKeys(decrypt2, strength, password, subarray(preamble, 0, SALT_LENGTH[strength]));
  const passwordVerification = subarray(preamble, SALT_LENGTH[strength]);
  if (passwordVerificationKey[0] != passwordVerification[0] || passwordVerificationKey[1] != passwordVerification[1]) {
    disposeEngine(decrypt2);
    throw new Error(ERR_INVALID_PASSWORD);
  }
}
function disposeEngine(aesCrypto) {
  const { engine } = aesCrypto;
  aesCrypto.discarded = true;
  if (engine && engine.dispose) {
    engine.dispose();
  }
}
async function createEncryptionKeys(encrypt2, strength, password) {
  const salt = getRandomValues(new Uint8Array(SALT_LENGTH[strength]));
  const passwordVerification = await createKeys(encrypt2, strength, password, salt);
  return concat(salt, passwordVerification);
}
async function createKeys(aesCrypto, strength, password, salt) {
  aesCrypto.password = null;
  const keyLength = KEY_LENGTH[strength];
  const compositeKey = await deriveKey(password, salt, keyLength * 2 + PASSWORD_VERIFICATION_LENGTH);
  aesCrypto.engine = createEngine2(subarray(compositeKey, 0, keyLength), subarray(compositeKey, keyLength, keyLength * 2));
  if (aesCrypto.discarded) {
    disposeEngine(aesCrypto);
  }
  return subarray(compositeKey, keyLength * 2);
}
async function deriveKey(password, salt, length) {
  if (DERIVE_BITS_SUPPORTED) {
    try {
      const baseKey = await subtle.importKey(RAW_FORMAT, password, BASE_KEY_ALGORITHM, false, DERIVED_BITS_USAGE);
      return new Uint8Array(await subtle.deriveBits(Object.assign({ salt }, DERIVED_BITS_ALGORITHM), baseKey, length * 8));
    } catch {
      DERIVE_BITS_SUPPORTED = false;
    }
  }
  return pbkdf2(password, salt, PBKDF2_ITERATIONS, length);
}
function encodePassword(password, rawPassword) {
  if (rawPassword === UNDEFINED_VALUE) {
    return encodeText(password);
  } else {
    return rawPassword;
  }
}
function expand(inputArray, length) {
  if (length && length > inputArray.length) {
    const array = inputArray;
    inputArray = new Uint8Array(length);
    inputArray.set(array, 0);
  }
  return inputArray;
}
function subarray(array, begin, end) {
  return array.subarray(begin, end);
}
var BLOCK_LENGTH2, RAW_FORMAT, PBKDF2_ALGORITHM, HASH_ALGORITHM, HASH_FUNCTION, PBKDF2_ITERATIONS, BASE_KEY_ALGORITHM, DERIVED_BITS_ALGORITHM, DERIVED_BITS_USAGE, SALT_LENGTH, KEY_LENGTH, AUTHENTICATION_CODE_LENGTH, PASSWORD_VERIFICATION_LENGTH, CRYPTO_API_SUPPORTED, subtle, SUBTLE_API_SUPPORTED, DERIVE_BITS_SUPPORTED, createEngine2, AESDecryptionStream, AESEncryptionStream;
var init_aes_crypto_stream = __esm({
  "node_modules/@zip.js/zip.js/lib/core/streams/aes-crypto-stream.js"() {
    init_constants();
    init_encode_text();
    init_array();
    init_aes_hmac_sha1();
    init_common_crypto();
    BLOCK_LENGTH2 = 16;
    RAW_FORMAT = "raw";
    PBKDF2_ALGORITHM = { name: "PBKDF2" };
    HASH_ALGORITHM = { name: "HMAC" };
    HASH_FUNCTION = "SHA-1";
    PBKDF2_ITERATIONS = 1e3;
    BASE_KEY_ALGORITHM = Object.assign({ hash: HASH_ALGORITHM }, PBKDF2_ALGORITHM);
    DERIVED_BITS_ALGORITHM = Object.assign({ iterations: PBKDF2_ITERATIONS, hash: { name: HASH_FUNCTION } }, PBKDF2_ALGORITHM);
    DERIVED_BITS_USAGE = ["deriveBits"];
    SALT_LENGTH = [8, 12, 16];
    KEY_LENGTH = [16, 24, 32];
    AUTHENTICATION_CODE_LENGTH = 10;
    PASSWORD_VERIFICATION_LENGTH = 2;
    CRYPTO_API_SUPPORTED = typeof crypto != UNDEFINED_TYPE;
    subtle = CRYPTO_API_SUPPORTED && crypto.subtle;
    SUBTLE_API_SUPPORTED = CRYPTO_API_SUPPORTED && typeof subtle != UNDEFINED_TYPE;
    DERIVE_BITS_SUPPORTED = SUBTLE_API_SUPPORTED && typeof subtle.importKey == FUNCTION_TYPE && typeof subtle.deriveBits == FUNCTION_TYPE;
    createEngine2 = createEngine;
    AESDecryptionStream = class extends TransformStream {
      constructor({ password, rawPassword, encryptionStrength, checkPasswordOnly, checkAuthenticationCode = true }) {
        const aesCrypto = {};
        super({
          start() {
            initAesCrypto(aesCrypto, password, rawPassword, encryptionStrength);
          },
          async transform(chunk, controller) {
            const {
              password: password2,
              strength,
              resolveReady,
              ready
            } = aesCrypto;
            if (password2) {
              await createDecryptionKeys(aesCrypto, strength, password2, subarray(chunk, 0, SALT_LENGTH[strength] + PASSWORD_VERIFICATION_LENGTH));
              chunk = subarray(chunk, SALT_LENGTH[strength] + PASSWORD_VERIFICATION_LENGTH);
              if (checkPasswordOnly) {
                disposeEngine(aesCrypto);
                controller.error(new Error(ERR_ABORT_CHECK_PASSWORD));
              } else {
                resolveReady();
              }
            } else {
              await ready;
            }
            if (aesCrypto.discarded) {
              return;
            }
            const output = new Uint8Array(chunk.length - AUTHENTICATION_CODE_LENGTH - (chunk.length - AUTHENTICATION_CODE_LENGTH) % BLOCK_LENGTH2);
            controller.enqueue(append(aesCrypto, chunk, output, 0, AUTHENTICATION_CODE_LENGTH, true));
          },
          async flush(controller) {
            const {
              engine,
              pendingInput,
              ready
            } = aesCrypto;
            if (engine) {
              await ready;
              if (aesCrypto.discarded) {
                return;
              }
              const originalAuthenticationCode = subarray(pendingInput, pendingInput.length - AUTHENTICATION_CODE_LENGTH);
              const decryptedChunkArray = new Uint8Array(subarray(pendingInput, 0, pendingInput.length - AUTHENTICATION_CODE_LENGTH));
              engine.process(decryptedChunkArray, true);
              const authenticationCode = engine.digest();
              let invalidAuthenticationCode = pendingInput.length < AUTHENTICATION_CODE_LENGTH ? 1 : 0;
              for (let indexByte = 0; indexByte < AUTHENTICATION_CODE_LENGTH; indexByte++) {
                invalidAuthenticationCode |= authenticationCode[indexByte] ^ originalAuthenticationCode[indexByte];
              }
              if (invalidAuthenticationCode && checkAuthenticationCode) {
                controller.error(new Error(ERR_INVALID_AUTHENTICATION_CODE));
                return;
              }
              controller.enqueue(decryptedChunkArray);
            }
          }
        });
        setDisposingReadable(this, aesCrypto);
      }
    };
    AESEncryptionStream = class extends TransformStream {
      constructor({ password, rawPassword, encryptionStrength }) {
        const aesCrypto = {};
        super({
          start() {
            initAesCrypto(aesCrypto, password, rawPassword, encryptionStrength);
          },
          async transform(chunk, controller) {
            const {
              password: password2,
              strength,
              resolveReady,
              ready
            } = aesCrypto;
            let preamble = EMPTY_UINT8_ARRAY;
            if (password2) {
              preamble = await createEncryptionKeys(aesCrypto, strength, password2);
              resolveReady();
            } else {
              await ready;
            }
            if (aesCrypto.discarded) {
              return;
            }
            const output = new Uint8Array(preamble.length + chunk.length - chunk.length % BLOCK_LENGTH2);
            output.set(preamble, 0);
            controller.enqueue(append(aesCrypto, chunk, output, preamble.length, 0, false));
          },
          async flush(controller) {
            const {
              engine,
              pendingInput,
              ready
            } = aesCrypto;
            if (engine) {
              await ready;
              if (aesCrypto.discarded) {
                return;
              }
              const encryptedChunkArray = new Uint8Array(pendingInput);
              engine.process(encryptedChunkArray, false);
              const authenticationCode = subarray(engine.digest(), 0, AUTHENTICATION_CODE_LENGTH);
              controller.enqueue(concat(encryptedChunkArray, authenticationCode));
            }
          }
        });
        setDisposingReadable(this, aesCrypto);
      }
    };
  }
});

// node_modules/@zip.js/zip.js/lib/core/streams/zip-crypto-stream.js
function initZipCrypto(zipCrypto, password, rawPassword, passwordVerification) {
  Object.assign(zipCrypto, {
    password,
    rawPassword,
    passwordVerification
  });
  createKeys2(zipCrypto, password, rawPassword);
}
function decrypt(target, input) {
  const output = new Uint8Array(input.length);
  for (let index = 0; index < input.length; index++) {
    output[index] = getByte(target) ^ input[index];
    updateKeys(target, output[index]);
  }
  return output;
}
function encrypt(target, input) {
  const output = new Uint8Array(input.length);
  for (let index = 0; index < input.length; index++) {
    output[index] = getByte(target) ^ input[index];
    updateKeys(target, input[index]);
  }
  return output;
}
function createKeys2(target, password, rawPassword) {
  const cryptoKeys = [305419896, 591751049, 878082192];
  Object.assign(target, {
    cryptoKeys,
    crcKey0: new Crc32(cryptoKeys[0]),
    crcKey2: new Crc32(cryptoKeys[2])
  });
  if (rawPassword) {
    for (let index = 0; index < rawPassword.length; index++) {
      updateKeys(target, rawPassword[index]);
    }
  } else {
    for (let index = 0; index < password.length; index++) {
      updateKeys(target, password.charCodeAt(index));
    }
  }
}
function updateKeys(target, byte) {
  let [, key1] = target.cryptoKeys;
  target.crcKey0.append([byte]);
  const key0 = ~target.crcKey0.get();
  key1 = getInt32(Math.imul(getInt32(key1 + getInt8(key0)), 134775813) + 1);
  target.crcKey2.append([key1 >>> 24]);
  const key2 = ~target.crcKey2.get();
  target.cryptoKeys = [key0, key1, key2];
}
function getByte(target) {
  const temp = target.cryptoKeys[2] | 2;
  return getInt8(Math.imul(temp, temp ^ 1) >>> 8);
}
function getInt8(number) {
  return number & 255;
}
function getInt32(number) {
  return number & 4294967295;
}
var HEADER_LENGTH, ZipCryptoDecryptionStream, ZipCryptoEncryptionStream;
var init_zip_crypto_stream = __esm({
  "node_modules/@zip.js/zip.js/lib/core/streams/zip-crypto-stream.js"() {
    init_crc32();
    init_common_crypto();
    HEADER_LENGTH = 12;
    ZipCryptoDecryptionStream = class extends TransformStream {
      constructor({ password, rawPassword, passwordVerification, checkPasswordOnly }) {
        super({
          start() {
            initZipCrypto(this, password, rawPassword, passwordVerification);
          },
          transform(chunk, controller) {
            const zipCrypto = this;
            if (zipCrypto.password || zipCrypto.rawPassword) {
              const decryptedHeader = decrypt(zipCrypto, chunk.subarray(0, HEADER_LENGTH));
              zipCrypto.password = zipCrypto.rawPassword = null;
              if ((decryptedHeader[HEADER_LENGTH - 1] ^ zipCrypto.passwordVerification) != 0) {
                throw new Error(ERR_INVALID_PASSWORD);
              }
              chunk = chunk.subarray(HEADER_LENGTH);
            }
            if (checkPasswordOnly) {
              controller.error(new Error(ERR_ABORT_CHECK_PASSWORD));
            } else {
              controller.enqueue(decrypt(zipCrypto, chunk));
            }
          }
        });
      }
    };
    ZipCryptoEncryptionStream = class extends TransformStream {
      constructor({ password, rawPassword, passwordVerification }) {
        super({
          start() {
            initZipCrypto(this, password, rawPassword, passwordVerification);
          },
          transform(chunk, controller) {
            const zipCrypto = this;
            let output;
            let offset;
            if (zipCrypto.password || zipCrypto.rawPassword) {
              zipCrypto.password = zipCrypto.rawPassword = null;
              const header = getRandomValues(new Uint8Array(HEADER_LENGTH));
              header[HEADER_LENGTH - 1] = zipCrypto.passwordVerification;
              output = new Uint8Array(chunk.length + header.length);
              output.set(encrypt(zipCrypto, header), 0);
              offset = HEADER_LENGTH;
            } else {
              output = new Uint8Array(chunk.length);
              offset = 0;
            }
            output.set(encrypt(zipCrypto, chunk), offset);
            controller.enqueue(output);
          }
        });
      }
    };
  }
});

// node_modules/@zip.js/zip.js/lib/core/util/compatible-streams.js
function toCompatibleReadable(readable) {
  if (readable instanceof ReadableStream) {
    return readable;
  }
  const reader = readable.getReader();
  return new ReadableStream({
    async pull(controller) {
      try {
        const { value, done } = await reader.read();
        if (done) {
          controller.close();
        } else {
          controller.enqueue(value);
        }
      } catch (error) {
        reader.cancel(error).catch(() => {
        });
        throw error;
      }
    },
    cancel(reason) {
      return reader.cancel(reason);
    }
  });
}
function streamToBlob(readable, contentType) {
  readable = toCompatibleReadable(readable);
  const blobOptions = contentType ? { type: contentType } : {};
  if (responseSupportsGlobalReadable()) {
    return new Response(readable).blob().then((blob) => contentType ? new Blob([blob], blobOptions) : blob);
  }
  const chunks = [];
  return readable.pipeTo(new WritableStream({
    write(chunk) {
      chunks.push(chunk);
    }
  })).then(() => new Blob(chunks, blobOptions));
}
function responseSupportsGlobalReadable() {
  return typeof Blob.prototype.stream != FUNCTION_TYPE || new Blob([]).stream() instanceof ReadableStream;
}
function toCompatibleWritable(writable) {
  if (writable instanceof WritableStream) {
    return writable;
  }
  const writer = writable.getWriter();
  return new WritableStream({
    write(chunk) {
      return writer.write(chunk);
    },
    close() {
      return writer.close();
    },
    abort(reason) {
      return writer.abort(reason);
    }
  });
}
var init_compatible_streams = __esm({
  "node_modules/@zip.js/zip.js/lib/core/util/compatible-streams.js"() {
    init_constants();
  }
});

// node_modules/@zip.js/zip.js/lib/core/codec-registry.js
function getRegisteredCodec(compressionMethod) {
  return registeredCodecs.get(compressionMethod);
}
function getCodecStreams(format) {
  return codecStreams.get(format);
}
function setCodecStreams(format, streams) {
  const { CompressionStream: CompressionStream2, DecompressionStream: DecompressionStream2 } = streams;
  if (typeof CompressionStream2 != FUNCTION_TYPE && typeof DecompressionStream2 != FUNCTION_TYPE) {
    throw new Error(ERR_INVALID_CODEC_MODULE);
  }
  codecStreams.set(format, { CompressionStream: CompressionStream2, DecompressionStream: DecompressionStream2 });
}
async function ensureCodecStreams(format, codecURI) {
  if (!codecStreams.has(format) && codecURI) {
    setCodecStreams(format, await import(
      /* webpackIgnore: true */
      /* @vite-ignore */
      codecURI
    ));
  }
}
var ERR_INVALID_CODEC_MODULE, ERR_UNSUPPORTED_COMPRESSION, registeredCodecs, codecStreams;
var init_codec_registry = __esm({
  "node_modules/@zip.js/zip.js/lib/core/codec-registry.js"() {
    init_constants();
    ERR_INVALID_CODEC_MODULE = "Invalid codec module";
    ERR_UNSUPPORTED_COMPRESSION = "Compression method not supported";
    registeredCodecs = /* @__PURE__ */ new Map();
    codecStreams = /* @__PURE__ */ new Map();
  }
});

// node_modules/@zip.js/zip.js/lib/core/streams/zip-entry-stream.js
function pipeThroughGzipDecompressionStream(readable, gzipStream, outputSize, crc322, sourceErrors) {
  const writer = gzipStream.writable.getWriter();
  const reader = gzipStream.readable.getReader();
  const outputCrc32 = crc322 === UNDEFINED_VALUE ? new Crc32() : UNDEFINED_VALUE;
  let outputLength = 0;
  let trailerWritten = false;
  let settled = false;
  let resolvePull, controller;
  const output = new ReadableStream({
    start(streamController) {
      controller = streamController;
    },
    pull() {
      resumePump();
    },
    cancel(reason) {
      settled = true;
      resumePump();
      return reader.cancel(reason);
    }
  });
  pump();
  drain();
  return output;
  async function pump() {
    const inputReader = readable.getReader();
    try {
      const header = new Uint8Array(GZIP_HEADER_LENGTH);
      header.set(GZIP_HEADER_BYTES);
      await writer.write(header);
      for (; ; ) {
        await outputCapacity();
        await writer.ready;
        const { value, done } = await readSource(inputReader, sourceErrors);
        if (done) {
          break;
        }
        await writer.write(value);
      }
      if (outputCrc32) {
        await writer.write(new Uint8Array(0));
      }
      const trailer = new Uint8Array(GZIP_TRAILER_LENGTH);
      const dataView = getDataView(trailer);
      dataView.setUint32(0, outputCrc32 ? outputCrc32.get() : crc322, true);
      dataView.setUint32(4, outputSize, true);
      trailerWritten = true;
      await writer.write(trailer);
      await writer.close();
    } catch (error) {
      await abort(writer, error);
      await cancel(inputReader, error);
    }
  }
  async function drain() {
    try {
      for (; ; ) {
        const { value, done } = await read2();
        if (done) {
          break;
        }
        outputLength += value.length;
        if (outputLength > outputSize) {
          throw new Error(ERR_INVALID_UNCOMPRESSED_SIZE);
        }
        if (outputCrc32) {
          outputCrc32.append(value);
        }
        controller.enqueue(value);
      }
      if (!settled) {
        settled = true;
        controller.close();
      }
    } catch (error) {
      fail(error);
      await cancel(reader, error);
    }
  }
  function read2() {
    return reader.read().catch((error) => {
      if (trailerWritten) {
        if (!outputCrc32) {
          throw mapError(error, ERR_INVALID_CRC32);
        }
        if (outputLength != outputSize) {
          throw mapError(error, ERR_INVALID_UNCOMPRESSED_SIZE);
        }
        return { done: true };
      }
      throw mapCodecError(error, sourceErrors);
    });
  }
  function outputCapacity() {
    if (!settled && controller.desiredSize <= 0) {
      return new Promise((resolve2) => resolvePull = resolve2);
    }
  }
  function resumePump() {
    if (resolvePull) {
      const resolve2 = resolvePull;
      resolvePull = UNDEFINED_VALUE;
      resolve2();
    }
  }
  function fail(error) {
    if (!settled) {
      settled = true;
      controller.error(error);
      resumePump();
    }
  }
}
function supportsFormat(StreamClass, format) {
  if (!StreamClass) {
    return false;
  }
  let supportByFormat = formatSupportByStream.get(StreamClass);
  if (!supportByFormat) {
    supportByFormat = /* @__PURE__ */ new Map();
    formatSupportByStream.set(StreamClass, supportByFormat);
  }
  let supported = supportByFormat.get(format);
  if (supported === UNDEFINED_VALUE) {
    try {
      new StreamClass(format);
      supported = true;
    } catch {
      supported = false;
    }
    supportByFormat.set(format, supported);
  }
  return supported;
}
function supportsDeflateRaw(StreamClass) {
  return supportsFormat(StreamClass, FORMAT_DEFLATE_RAW);
}
function supportsGzip(StreamClass) {
  return supportsFormat(StreamClass, FORMAT_GZIP);
}
function setReadable(stream, readable, flush) {
  readable = pipeThrough(readable, new TransformStream({ flush }));
  Object.defineProperty(stream, "readable", {
    get() {
      return readable;
    }
  });
}
function createCodecStream(CodecStreamClass, format, options) {
  if (!CodecStreamClass) {
    throw new Error(ERR_UNSUPPORTED_COMPRESSION);
  }
  return new CodecStreamClass(format, options);
}
function getGzipCodecStream(useCompressionStream, CodecStreamNative, CodecStreamFallback) {
  if (useCompressionStream && CodecStreamNative) {
    return CodecStreamNative;
  } else if (CodecStreamFallback && CodecStreamFallback.requiresModule) {
    return CodecStreamFallback;
  }
}
function pipeThroughCompressionStream(readable, useCompressionStream, options, CompressionStreamNative, CompressionStreamFallback, sourceErrors) {
  const Stream2 = useCompressionStream && CompressionStreamNative ? CompressionStreamNative : CompressionStreamFallback || CompressionStreamNative;
  const format = options.deflate64 ? FORMAT_DEFLATE64_RAW : FORMAT_DEFLATE_RAW;
  let codecStream;
  try {
    codecStream = new Stream2(format, options);
  } catch (error) {
    if (useCompressionStream && CompressionStreamFallback && Stream2 != CompressionStreamFallback) {
      codecStream = new CompressionStreamFallback(format, options);
    } else {
      throw error;
    }
  }
  return pipeThroughBackpressured(readable, codecStream, sourceErrors);
}
function pipeThrough(readable, transformStream) {
  return toCompatibleReadable(readable).pipeThrough(transformStream);
}
function pipeThroughBackpressured(readable, transformStream, sourceErrors) {
  const writer = transformStream.writable.getWriter();
  const reader = readable.getReader();
  pump();
  return transformStream.readable;
  async function pump() {
    try {
      for (; ; ) {
        await writer.ready;
        const result = await readSource(reader, sourceErrors);
        if (result.done) {
          await writer.close();
          break;
        }
        await writer.write(result.value);
      }
    } catch (error) {
      await abort(writer, error);
      await cancel(reader, error);
    }
  }
}
async function abort(writer, error) {
  try {
    await writer.abort(error);
  } catch {
  }
}
async function cancel(reader, error) {
  try {
    await reader.cancel(error);
  } catch {
  }
}
function readSource(reader, sourceErrors) {
  const result = reader.read();
  return sourceErrors ? result.catch((error) => {
    sourceErrors.add(error);
    throw error;
  }) : result;
}
function mapCodecError(error, sourceErrors) {
  if (sourceErrors.has(error)) {
    return error;
  }
  return mapError(error, isMemoryError(error) ? ERR_CODEC_OUT_OF_MEMORY : ERR_INVALID_COMPRESSED_DATA);
}
function mapMemoryError(error) {
  return isMemoryError(error) ? mapError(error, ERR_CODEC_OUT_OF_MEMORY) : error;
}
function isMemoryError(error) {
  return isErrorObject(error) && error.code == Z_MEM_ERROR_CODE;
}
function mapError(error, message) {
  const mappedError = new Error(message);
  mappedError.cause = error;
  return mappedError;
}
function mapInflateStreamError(readable, sourceErrors) {
  const reader = readable.getReader();
  return new ReadableStream({
    async pull(controller) {
      try {
        const { value, done } = await reader.read();
        if (done) {
          controller.close();
        } else {
          controller.enqueue(value);
        }
      } catch (error) {
        await cancel(reader, error);
        throw mapCodecError(error, sourceErrors);
      }
    },
    cancel(reason) {
      return reader.cancel(reason);
    }
  });
}
var ERR_INVALID_UNCOMPRESSED_SIZE, ERR_INVALID_COMPRESSED_DATA, ERR_CODEC_OUT_OF_MEMORY, ERR_INVALID_CRC32, Z_MEM_ERROR_CODE, FORMAT_DEFLATE_RAW, FORMAT_DEFLATE64_RAW, FORMAT_GZIP, GZIP_HEADER_LENGTH, GZIP_TRAILER_LENGTH, GZIP_HEADER_BYTES, DeflateStream, GzipToRawDeflateStream, InflateStream, formatSupportByStream;
var init_zip_entry_stream = __esm({
  "node_modules/@zip.js/zip.js/lib/core/streams/zip-entry-stream.js"() {
    init_crc32();
    init_crc32_stream();
    init_aes_crypto_stream();
    init_zip_crypto_stream();
    init_common_crypto();
    init_constants();
    init_array();
    init_compatible_streams();
    init_error();
    init_codec_registry();
    ERR_INVALID_UNCOMPRESSED_SIZE = "Invalid uncompressed size";
    ERR_INVALID_COMPRESSED_DATA = "Invalid compressed data";
    ERR_CODEC_OUT_OF_MEMORY = "Codec out of memory";
    ERR_INVALID_CRC32 = "Invalid CRC32";
    Z_MEM_ERROR_CODE = "Z_MEM_ERROR";
    FORMAT_DEFLATE_RAW = "deflate-raw";
    FORMAT_DEFLATE64_RAW = "deflate64-raw";
    FORMAT_GZIP = "gzip";
    GZIP_HEADER_LENGTH = 10;
    GZIP_TRAILER_LENGTH = 8;
    GZIP_HEADER_BYTES = [31, 139, 8];
    DeflateStream = class extends TransformStream {
      constructor(options, { chunkSize, CompressionStreamFallback, CompressionStream: CompressionStream2 }) {
        super({});
        const { compressed, encrypted, useCompressionStream, zipCrypto, computeCrc32, level, deflate64, format, compressionMethod, inputSize } = options;
        const stream = this;
        let crc32Stream, encryptionStream, gzipCrc32Stream;
        let readable = super.readable;
        const codecStreams2 = format && getCodecStreams(format);
        const GzipCompressionStream = getGzipCodecStream(useCompressionStream, CompressionStream2, CompressionStreamFallback);
        const useGzipCrc32 = computeCrc32 && compressed && !deflate64 && !codecStreams2 && (!encrypted || zipCrypto) && Boolean(GzipCompressionStream);
        if ((!encrypted || zipCrypto) && computeCrc32 && !useGzipCrc32) {
          crc32Stream = new Crc32Stream();
          readable = pipeThrough(readable, crc32Stream);
        }
        if (compressed) {
          if (codecStreams2) {
            readable = pipeThroughBackpressured(readable, createCodecStream(codecStreams2.CompressionStream, format, { level, chunkSize, compressionMethod, uncompressedSize: inputSize }));
          } else if (useGzipCrc32) {
            gzipCrc32Stream = new GzipToRawDeflateStream();
            readable = pipeThroughBackpressured(readable, new GzipCompressionStream(FORMAT_GZIP, { level, chunkSize }));
            readable = pipeThrough(readable, gzipCrc32Stream);
          } else {
            try {
              readable = pipeThroughCompressionStream(readable, useCompressionStream, { level, chunkSize }, CompressionStream2, CompressionStreamFallback);
            } catch (error) {
              if (!useCompressionStream && CompressionStreamFallback) {
                throw mapMemoryError(error);
              }
              let gzipStream;
              try {
                gzipStream = new CompressionStream2(FORMAT_GZIP);
              } catch {
                throw mapMemoryError(error);
              }
              readable = pipeThroughBackpressured(readable, gzipStream);
              readable = pipeThrough(readable, new GzipToRawDeflateStream());
            }
          }
        }
        if (encrypted) {
          if (zipCrypto) {
            readable = pipeThrough(readable, new ZipCryptoEncryptionStream(options));
          } else {
            encryptionStream = new AESEncryptionStream(options);
            readable = pipeThrough(readable, encryptionStream);
          }
        }
        setReadable(stream, readable, () => {
          if ((!encrypted || zipCrypto) && computeCrc32) {
            stream.crc32 = useGzipCrc32 ? gzipCrc32Stream.crc32 : new DataView(crc32Stream.value.buffer).getUint32(0);
          }
        });
      }
    };
    GzipToRawDeflateStream = class extends TransformStream {
      constructor() {
        let stream;
        let headerBytesLeft = GZIP_HEADER_LENGTH;
        let trailerCandidate = new Uint8Array(0);
        super({
          transform(chunk, controller) {
            if (headerBytesLeft) {
              const droppedLength = Math.min(headerBytesLeft, chunk.length);
              headerBytesLeft -= droppedLength;
              chunk = chunk.subarray(droppedLength);
              if (!chunk.length) {
                return;
              }
            }
            const availableLength = trailerCandidate.length + chunk.length;
            if (availableLength <= GZIP_TRAILER_LENGTH) {
              trailerCandidate = concat(trailerCandidate, chunk);
              return;
            }
            const emitLength = availableLength - GZIP_TRAILER_LENGTH;
            const emittedFromTrailer = Math.min(emitLength, trailerCandidate.length);
            controller.enqueue(concat(
              trailerCandidate.subarray(0, emittedFromTrailer),
              chunk.subarray(0, emitLength - emittedFromTrailer)
            ));
            trailerCandidate = concat(
              trailerCandidate.subarray(emittedFromTrailer),
              chunk.subarray(emitLength - emittedFromTrailer)
            );
          },
          flush() {
            const dataView = getDataView(trailerCandidate);
            stream.crc32 = dataView.getUint32(0, true);
            stream.uncompressedSize = dataView.getUint32(4, true);
          }
        });
        stream = this;
      }
    };
    InflateStream = class extends TransformStream {
      constructor(options, { chunkSize, DecompressionStreamFallback, DecompressionStream: DecompressionStream2 }) {
        super({});
        const { zipCrypto, encrypted, checkCrc32, crc32: crc322, compressed, useCompressionStream, deflate64, format, compressionMethod, rawBitFlag, outputSize } = options;
        let crc32Stream, decryptionStream, gzipCrc32;
        let readable = super.readable;
        if (encrypted) {
          if (zipCrypto) {
            readable = pipeThrough(readable, new ZipCryptoDecryptionStream(options));
          } else {
            decryptionStream = new AESDecryptionStream(options);
            readable = pipeThrough(readable, decryptionStream);
          }
        }
        if (compressed) {
          const sourceErrors = /* @__PURE__ */ new Set();
          const codecStreams2 = format && getCodecStreams(format);
          let gzipStream;
          if (codecStreams2) {
            readable = pipeThroughBackpressured(readable, createCodecStream(codecStreams2.DecompressionStream, format, { chunkSize, compressionMethod, rawBitFlag, uncompressedSize: outputSize }), sourceErrors);
          } else {
            const GzipDecompressionStream = getGzipCodecStream(useCompressionStream, DecompressionStream2, DecompressionStreamFallback);
            if (checkCrc32 && !deflate64 && crc322 !== UNDEFINED_VALUE && outputSize !== UNDEFINED_VALUE && GzipDecompressionStream) {
              try {
                gzipStream = new GzipDecompressionStream(FORMAT_GZIP, { chunkSize });
              } catch {
                gzipStream = UNDEFINED_VALUE;
              }
            }
            if (!gzipStream) {
              try {
                readable = pipeThroughCompressionStream(readable, useCompressionStream, { chunkSize, deflate64 }, DecompressionStream2, DecompressionStreamFallback, sourceErrors);
              } catch (error) {
                if (deflate64 || outputSize === UNDEFINED_VALUE || !useCompressionStream && DecompressionStreamFallback) {
                  throw mapMemoryError(error);
                }
                try {
                  gzipStream = new DecompressionStream2(FORMAT_GZIP);
                } catch {
                  throw mapMemoryError(error);
                }
              }
            }
          }
          if (gzipStream) {
            gzipCrc32 = true;
            readable = pipeThroughGzipDecompressionStream(readable, gzipStream, outputSize, crc322, sourceErrors);
          } else {
            readable = mapInflateStreamError(readable, sourceErrors);
          }
        }
        if (checkCrc32 && !gzipCrc32) {
          crc32Stream = new Crc32Stream();
          readable = pipeThrough(readable, crc32Stream);
        }
        setReadable(this, readable, () => {
          if (crc32Stream) {
            const computedCrc32 = new DataView(crc32Stream.value.buffer).getUint32(0, false);
            if (crc322 != computedCrc32) {
              throw new Error(ERR_INVALID_CRC32);
            }
          }
        });
      }
    };
    formatSupportByStream = /* @__PURE__ */ new Map();
  }
});

// node_modules/@zip.js/zip.js/lib/core/streams/codec-stream.js
var DEFAULT_CHUNK_SIZE2, MESSAGE_EVENT_TYPE, MESSAGE_START, MESSAGE_PULL, MESSAGE_DATA, MESSAGE_ACK_DATA, MESSAGE_CLOSE, CODEC_DEFLATE, CODEC_INFLATE, CodecStream, ChunkStream;
var init_codec_stream = __esm({
  "node_modules/@zip.js/zip.js/lib/core/streams/codec-stream.js"() {
    init_constants();
    init_zip_entry_stream();
    DEFAULT_CHUNK_SIZE2 = 256 * 1024;
    MESSAGE_EVENT_TYPE = "message";
    MESSAGE_START = "start";
    MESSAGE_PULL = "pull";
    MESSAGE_DATA = "data";
    MESSAGE_ACK_DATA = "ack";
    MESSAGE_CLOSE = "close";
    CODEC_DEFLATE = "deflate";
    CODEC_INFLATE = "inflate";
    CodecStream = class extends TransformStream {
      constructor(options, config2) {
        super({});
        const codec = this;
        const { codecType } = options;
        let Stream2;
        if (codecType.startsWith(CODEC_DEFLATE)) {
          Stream2 = DeflateStream;
        } else if (codecType.startsWith(CODEC_INFLATE)) {
          Stream2 = InflateStream;
        }
        codec.outputSize = 0;
        let inputSize = 0;
        const stream = new Stream2(options, config2);
        const readable = super.readable;
        const inputSizeStream = new TransformStream({
          transform(chunk, controller) {
            if (chunk && chunk.length) {
              inputSize += chunk.length;
              controller.enqueue(chunk);
            }
          },
          flush() {
            Object.assign(codec, {
              inputSize
            });
          }
        });
        const outputSizeStream = new TransformStream({
          transform(chunk, controller) {
            if (chunk && chunk.length) {
              controller.enqueue(chunk);
              codec.outputSize += chunk.length;
              if (options.outputSize !== UNDEFINED_VALUE && codec.outputSize > options.outputSize) {
                throw new Error(ERR_INVALID_UNCOMPRESSED_SIZE);
              }
            }
          },
          flush() {
            const { crc32: crc322 } = stream;
            Object.assign(codec, {
              crc32: crc322,
              inputSize
            });
          }
        });
        Object.defineProperty(codec, "readable", {
          get() {
            return readable.pipeThrough(inputSizeStream).pipeThrough(stream).pipeThrough(outputSizeStream);
          }
        });
      }
    };
    ChunkStream = class extends TransformStream {
      constructor(chunkSize) {
        const pendingChunks = [];
        let pendingLength = 0;
        let outputSize = 0;
        if (!Number.isFinite(chunkSize) || chunkSize < 1) {
          chunkSize = DEFAULT_CHUNK_SIZE2;
        }
        super({
          transform(chunk, controller) {
            pendingChunks.push(chunk);
            pendingLength += chunk.length;
            while (pendingLength > chunkSize) {
              outputSize += chunkSize;
              controller.enqueue(shiftChunk());
            }
          },
          flush(controller) {
            if (pendingLength) {
              outputSize += pendingLength;
              controller.enqueue(concatChunks(pendingChunks, pendingLength));
            }
          }
        });
        Object.defineProperty(this, "outputSize", {
          get: () => outputSize
        });
        function shiftChunk() {
          const result = new Uint8Array(chunkSize);
          let resultOffset = 0;
          while (resultOffset < chunkSize) {
            const firstChunk = pendingChunks[0];
            const remainingLength = chunkSize - resultOffset;
            if (firstChunk.length <= remainingLength) {
              result.set(firstChunk, resultOffset);
              resultOffset += firstChunk.length;
              pendingChunks.shift();
            } else {
              result.set(firstChunk.subarray(0, remainingLength), resultOffset);
              pendingChunks[0] = firstChunk.subarray(remainingLength);
              resultOffset += remainingLength;
            }
          }
          pendingLength -= chunkSize;
          return result;
        }
        function concatChunks(chunks, length) {
          const result = new Uint8Array(length);
          let offset = 0;
          for (const chunk of chunks) {
            result.set(chunk, offset);
            offset += chunk.length;
          }
          return result;
        }
      }
    };
  }
});

// node_modules/@zip.js/zip.js/lib/core/codec-worker.js
function configureWorker({ initModule: initModuleFunction }) {
  initModule = initModuleFunction;
}
function setWebWorkerBackend(backend) {
  webWorkerBackend = backend;
}
async function supportsDeflate(config2) {
  const { CompressionStream: NativeStream, CompressionStreamFallback: FallbackStream } = config2;
  if (FallbackStream && !FallbackStream.requiresModule) {
    return true;
  }
  if (supportsDeflateRaw(NativeStream) || supportsGzip(NativeStream)) {
    return true;
  }
  if (FallbackStream) {
    return await loadModule(config2);
  }
  return false;
}
async function loadModule(config2) {
  if (initModule) {
    try {
      await initModule(config2);
      return true;
    } catch {
    }
  }
  return false;
}
function disableWebWorker(workerData) {
  if (workerData.createWorker) {
    createWorkerFailed = true;
  } else {
    webWorkerSupported = false;
  }
}
async function callHandler(handler, ...parameters) {
  try {
    await handler(...parameters);
  } catch {
  }
}
function createWorkerInterface(workerData, config2) {
  return {
    run: () => runWorker(workerData, config2)
  };
}
async function runWorker({ options, readable, writable, onTaskFinished, workerOptions }, config2) {
  let codecStream, chunkStream, modulePromise2;
  try {
    if (options.compressed && !options.format) {
      const deflate = options.codecType.startsWith(CODEC_DEFLATE);
      const FallbackStream = deflate ? config2.CompressionStreamFallback : config2.DecompressionStreamFallback;
      const NativeStream = deflate ? config2.CompressionStream : config2.DecompressionStream;
      if (!options.useCompressionStream) {
        if (!await moduleLoaded() && (!FallbackStream || FallbackStream.requiresModule)) {
          options.useCompressionStream = true;
        }
      } else if (FallbackStream && FallbackStream.requiresModule && !supportsDeflateRaw(NativeStream)) {
        await moduleLoaded();
      }
    }
    if (options.encrypted && !options.zipCrypto) {
      await moduleLoaded();
    }
    codecStream = new CodecStream(options, config2);
    chunkStream = new ChunkStream(getChunkSize(config2));
    const { signal } = workerOptions.streamOptions;
    await readable.pipeThrough(codecStream).pipeThrough(chunkStream).pipeTo(writable, { preventClose: true, preventAbort: true, signal });
    const {
      crc32: crc322,
      inputSize,
      outputSize
    } = codecStream;
    return {
      crc32: crc322,
      inputSize,
      outputSize
    };
  } catch (error) {
    if (codecStream) {
      const outputSize = chunkStream ? chunkStream.outputSize : 0;
      workerOptions.outputSize = outputSize;
      if (isErrorObject(error)) {
        try {
          error.outputSize = outputSize;
        } catch {
        }
      }
    }
    throw error;
  } finally {
    onTaskFinished();
  }
  function moduleLoaded() {
    if (!modulePromise2) {
      modulePromise2 = loadModule(config2);
    }
    return modulePromise2;
  }
}
var ERR_WORKER_STARTUP_TIMEOUT, webWorkerSupported, createWorkerFailed, webWorkerBackend, initModule, CodecWorker, ProgressWatcherStream;
var init_codec_worker = __esm({
  "node_modules/@zip.js/zip.js/lib/core/codec-worker.js"() {
    init_constants();
    init_configuration();
    init_error();
    init_codec_stream();
    ERR_WORKER_STARTUP_TIMEOUT = "Worker startup timeout";
    initModule = () => {
    };
    CodecWorker = class {
      constructor(workerData, { readable, writable }, workerOptions, onTaskFinished) {
        const { options, config: config2, streamOptions, useWebWorkers, workerURI } = workerOptions;
        let { createWorker } = workerOptions;
        const { signal } = streamOptions;
        if (createWorkerFailed) {
          createWorker = UNDEFINED_VALUE;
        }
        Object.assign(workerData, {
          busy: true,
          generation: (workerData.generation || 0) + 1,
          readable: readable.pipeThrough(new ChunkStream(getChunkSize(config2))).pipeThrough(new ProgressWatcherStream(streamOptions), { signal }),
          writable,
          options: Object.assign({}, options),
          workerOptions,
          workerURI,
          createWorker,
          terminate() {
            return new Promise((resolve2) => {
              const { worker, busy } = workerData;
              if (busy) {
                workerData.terminateResolvers = workerData.terminateResolvers || [];
                workerData.terminateResolvers.push(resolve2);
              } else {
                if (worker) {
                  worker.terminate();
                  workerData.worker = null;
                }
                resolve2();
              }
              workerData.interface = null;
            });
          },
          onTaskFinished() {
            if (workerData.busy) {
              const { terminateResolvers, worker } = workerData;
              if (terminateResolvers) {
                workerData.terminateResolvers = null;
                if (worker) {
                  workerData.terminated = true;
                  worker.terminate();
                }
              }
              workerData.busy = false;
              const pendingTasks = onTaskFinished(workerData);
              if (terminateResolvers) {
                terminateResolvers.forEach((resolve2) => resolve2(pendingTasks));
              }
            }
          }
        });
        if (webWorkerSupported === UNDEFINED_VALUE) {
          webWorkerSupported = typeof Worker != UNDEFINED_TYPE;
        }
        return (useWebWorkers && webWorkerBackend && (webWorkerSupported && workerURI || createWorker) ? webWorkerBackend : createWorkerInterface)(workerData, config2);
      }
    };
    ProgressWatcherStream = class extends TransformStream {
      constructor({ onstart, onprogress, size, onend }) {
        let chunkOffset = 0;
        super({
          async start() {
            if (onstart) {
              await callHandler(onstart, size);
            }
          },
          async transform(chunk, controller) {
            chunkOffset += chunk.length;
            if (onprogress) {
              await callHandler(onprogress, chunkOffset, size);
            }
            controller.enqueue(chunk);
          },
          async flush() {
            if (onend) {
              await callHandler(onend, chunkOffset);
            }
          }
        });
      }
    };
  }
});

// node_modules/@zip.js/zip.js/lib/core/codec-pool.js
async function runWorker2(stream, workerOptions) {
  const { options, config: config2 } = workerOptions;
  const { useWebWorkers, useCompressionStream, compressed, checkCrc32, computeCrc32, encrypted, format, codecURI } = options;
  const { workerURI, createWorker, maxWorkers: maxWorkers2 } = config2;
  if (format) {
    if (codecURI) {
      options.codecURI = resolveCodecURI(codecURI, config2.baseURI);
    }
    await ensureCodecStreams(format, options.codecURI);
  }
  const streamCopy = !compressed && !checkCrc32 && !computeCrc32 && !encrypted;
  const workerSupported = format === UNDEFINED_VALUE || Boolean(options.codecURI);
  workerOptions.useWebWorkers = !streamCopy && workerSupported && (useWebWorkers || useWebWorkers === UNDEFINED_VALUE && config2.useWebWorkers);
  workerOptions.workerURI = workerOptions.useWebWorkers && workerURI ? workerURI : UNDEFINED_VALUE;
  workerOptions.createWorker = workerOptions.useWebWorkers && createWorker ? createWorker : UNDEFINED_VALUE;
  options.useCompressionStream = useCompressionStream || useCompressionStream === UNDEFINED_VALUE && config2.useCompressionStream;
  return (await getWorker()).run();
  async function getWorker() {
    const workerData = pool.find((workerData2) => !workerData2.busy);
    if (workerData) {
      clearTerminateTimeout(workerData);
      return new CodecWorker(workerData, stream, workerOptions, onTaskFinished);
    } else if (pool.length < maxWorkers2) {
      const workerData2 = { indexWorker };
      indexWorker++;
      pool.push(workerData2);
      return new CodecWorker(workerData2, stream, workerOptions, onTaskFinished);
    } else {
      return new Promise((resolve2) => {
        pendingRequests.push({ resolve: resolve2, stream, workerOptions });
        starvationDelay = config2.workerStarvationTimeout;
        armStarvationTimeout();
      });
    }
  }
  function onTaskFinished(workerData) {
    clearStarvationTimeout();
    if (workerData.terminated) {
      workerData.terminated = false;
      return runPendingRequestsInline();
    } else if (pendingRequests.length) {
      const [{ resolve: resolve2, stream: stream2, workerOptions: workerOptions2 }] = pendingRequests.splice(0, 1);
      resolve2(new CodecWorker(workerData, stream2, workerOptions2, onTaskFinished));
      armStarvationTimeout();
    } else if (workerData.worker) {
      clearTerminateTimeout(workerData);
      terminateWorker2(workerData, workerOptions);
    } else {
      pool = pool.filter((data) => data != workerData);
    }
  }
}
function resolveCodecURI(codecURI, baseURI) {
  try {
    return new URL(codecURI, baseURI).toString();
  } catch {
    return codecURI;
  }
}
function armStarvationTimeout() {
  if (!starvationTimeout && pendingRequests.length && Number.isFinite(starvationDelay) && starvationDelay >= 0) {
    starvationTimeout = setTimeout(onWorkerStarvation, starvationDelay);
  }
}
function clearStarvationTimeout() {
  if (starvationTimeout) {
    clearTimeout(starvationTimeout);
    starvationTimeout = null;
  }
}
function onWorkerStarvation() {
  starvationTimeout = null;
  if (pendingRequests.length) {
    const [{ resolve: resolve2, stream, workerOptions }] = pendingRequests.splice(0, 1);
    resolve2(new CodecWorker({}, stream, getInlineWorkerOptions(workerOptions), onInlineTaskFinished));
    armStarvationTimeout();
  }
}
function runPendingRequestsInline() {
  const tasks = pendingRequests.splice(0).map(({ resolve: resolve2, stream, workerOptions }) => new Promise((resolveTask) => {
    resolve2(new CodecWorker({}, stream, getInlineWorkerOptions(workerOptions), () => {
      onInlineTaskFinished();
      resolveTask();
    }));
  }));
  clearStarvationTimeout();
  return Promise.all(tasks);
}
function getInlineWorkerOptions(workerOptions) {
  return Object.assign({}, workerOptions, { useWebWorkers: false, workerURI: UNDEFINED_VALUE, createWorker: UNDEFINED_VALUE });
}
function onInlineTaskFinished() {
  clearStarvationTimeout();
  armStarvationTimeout();
}
function terminateWorker2(workerData, workerOptions) {
  const { config: config2 } = workerOptions;
  const { terminateWorkerTimeout } = config2;
  if (Number.isFinite(terminateWorkerTimeout) && terminateWorkerTimeout >= 0) {
    workerData.terminateTimeout = setTimeout(async () => {
      pool = pool.filter((data) => data != workerData);
      try {
        await workerData.terminate();
      } catch {
      }
    }, terminateWorkerTimeout);
  }
}
function clearTerminateTimeout(workerData) {
  const { terminateTimeout } = workerData;
  if (terminateTimeout) {
    clearTimeout(terminateTimeout);
    workerData.terminateTimeout = null;
  }
}
var pool, pendingRequests, starvationTimeout, starvationDelay, indexWorker;
var init_codec_pool = __esm({
  "node_modules/@zip.js/zip.js/lib/core/codec-pool.js"() {
    init_constants();
    init_codec_stream();
    init_codec_registry();
    init_codec_worker();
    pool = [];
    pendingRequests = [];
    indexWorker = 0;
  }
});

// node_modules/@zip.js/zip.js/lib/core/util/decode-cp437.js
function decodeCP437(stringValue) {
  let result = "";
  for (let indexCharacter = 0; indexCharacter < stringValue.length; indexCharacter++) {
    result += CP437[stringValue[indexCharacter]];
  }
  return result;
}
var CP437;
var init_decode_cp437 = __esm({
  "node_modules/@zip.js/zip.js/lib/core/util/decode-cp437.js"() {
    CP437 = "\0\u263A\u263B\u2665\u2666\u2663\u2660\u2022\u25D8\u25CB\u25D9\u2642\u2640\u266A\u266B\u263C\u25BA\u25C4\u2195\u203C\xB6\xA7\u25AC\u21A8\u2191\u2193\u2192\u2190\u221F\u2194\u25B2\u25BC !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~\u2302\xC7\xFC\xE9\xE2\xE4\xE0\xE5\xE7\xEA\xEB\xE8\xEF\xEE\xEC\xC4\xC5\xC9\xE6\xC6\xF4\xF6\xF2\xFB\xF9\xFF\xD6\xDC\xA2\xA3\xA5\u20A7\u0192\xE1\xED\xF3\xFA\xF1\xD1\xAA\xBA\xBF\u2310\xAC\xBD\xBC\xA1\xAB\xBB\u2591\u2592\u2593\u2502\u2524\u2561\u2562\u2556\u2555\u2563\u2551\u2557\u255D\u255C\u255B\u2510\u2514\u2534\u252C\u251C\u2500\u253C\u255E\u255F\u255A\u2554\u2569\u2566\u2560\u2550\u256C\u2567\u2568\u2564\u2565\u2559\u2558\u2552\u2553\u256B\u256A\u2518\u250C\u2588\u2584\u258C\u2590\u2580\u03B1\xDF\u0393\u03C0\u03A3\u03C3\xB5\u03C4\u03A6\u0398\u03A9\u03B4\u221E\u03C6\u03B5\u2229\u2261\xB1\u2265\u2264\u2320\u2321\xF7\u2248\xB0\u2219\xB7\u221A\u207F\xB2\u25A0\xA0".split("");
  }
});

// node_modules/@zip.js/zip.js/lib/core/util/decode-text.js
function decodeText(value, encoding) {
  return decode(value, encoding, true);
}
function isUTF8Text(value) {
  if (value.some((byte) => byte > 127)) {
    try {
      new TextDecoder("utf-8", { fatal: true }).decode(value);
      return true;
    } catch {
      return false;
    }
  } else {
    return false;
  }
}
function decode(value, encoding, ignoreBOM) {
  if (encoding && encoding.trim().toLowerCase() == "cp437") {
    return decodeCP437(value);
  } else {
    return new TextDecoder(encoding, { ignoreBOM }).decode(value);
  }
}
var init_decode_text = __esm({
  "node_modules/@zip.js/zip.js/lib/core/util/decode-text.js"() {
    init_decode_cp437();
  }
});

// node_modules/@zip.js/zip.js/lib/core/io.js
function probeBlobSliceReliability() {
  blobSliceProbe = (async () => {
    try {
      const slicedBlob = new Blob([new Uint8Array(3)]).slice(1, 2);
      const streamReader = slicedBlob.stream().getReader();
      let streamedLength = 0;
      let result = await streamReader.read();
      while (!result.done) {
        streamedLength += result.value.length;
        result = await streamReader.read();
      }
      blobSliceReliable = streamedLength == 1;
    } catch {
      blobSliceReliable = false;
    }
  })();
}
function ownsWritable(writer) {
  return Boolean(writer && writer.getData);
}
async function initStream(stream, initSize) {
  if (stream.init && !stream.initialized) {
    await stream.init(initSize);
  } else {
    return Promise.resolve();
  }
}
async function initDiskReader(diskReader) {
  diskReader = new GenericReader(diskReader);
  await initStream(diskReader);
  if (diskReader.size === UNDEFINED_VALUE || !diskReader.readUint8Array) {
    diskReader = new BlobReader(await streamToBlob(diskReader.readable));
    await initStream(diskReader);
  }
  return diskReader;
}
function readUint8Array(reader, offset, size) {
  return reader.readUint8Array(offset, size);
}
function createReadable(reader, options) {
  if (reader.createReadable) {
    return reader.createReadable(options);
  } else if (reader.readUint8Array) {
    return Reader3.prototype.createReadable.call(reader, options);
  } else {
    return reader.readable;
  }
}
var ERR_ITERATOR_COMPLETED_TOO_SOON, ERR_WRITER_SIZE_NOT_WRITABLE, DEFAULT_BUFFER_SIZE, DEFAULT_MAXIMUM_RANGE_SIZE, END_OF_CENTRAL_DIR_SEARCH_LENGTH, PROPERTY_NAME_WRITABLE, DISK_BOUNDARY, Stream, Reader3, blobSliceReliable, blobSliceProbe, BlobReader, SplitDataReader, SplitDataWriter, GenericReader, GenericWriter;
var init_io = __esm({
  "node_modules/@zip.js/zip.js/lib/core/io.js"() {
    init_constants();
    init_configuration();
    init_array();
    init_compatible_streams();
    init_decode_text();
    ERR_ITERATOR_COMPLETED_TOO_SOON = "Writer iterator completed too soon";
    ERR_WRITER_SIZE_NOT_WRITABLE = "Invalid writer (size must be writable)";
    DEFAULT_BUFFER_SIZE = 256 * 1024;
    DEFAULT_MAXIMUM_RANGE_SIZE = 16 * 1024 * 1024;
    END_OF_CENTRAL_DIR_SEARCH_LENGTH = END_OF_CENTRAL_DIR_LENGTH + MAX_16_BITS;
    PROPERTY_NAME_WRITABLE = "writable";
    DISK_BOUNDARY = /* @__PURE__ */ Symbol();
    Stream = class {
      constructor() {
        this.size = 0;
      }
      init() {
        this.initialized = true;
      }
    };
    Reader3 = class extends Stream {
      get readable() {
        return this.createReadable();
      }
      createReadable({ offset = 0, size, chunkSize = getChunkSize(getConfiguration()) } = {}) {
        const reader = this;
        let chunkOffset = 0;
        chunkSize = normalizeChunkSize(chunkSize);
        return new ReadableStream({
          async pull(controller) {
            const dataSize = size === UNDEFINED_VALUE ? chunkSize : Math.min(chunkSize, size - chunkOffset);
            const data = await readUint8Array(reader, offset + chunkOffset, dataSize);
            if (data.length) {
              controller.enqueue(data);
              chunkOffset += data.length;
            }
            if (size !== UNDEFINED_VALUE && chunkOffset >= size || !data.length && dataSize) {
              controller.close();
            }
          }
        });
      }
    };
    BlobReader = class extends Reader3 {
      constructor(blob) {
        super();
        Object.assign(this, {
          sourceBlob: blob,
          size: blob.size
        });
        if (!blobSliceProbe) {
          probeBlobSliceReliability();
        }
      }
      createReadable(options) {
        const reader = this;
        const { sourceBlob, size } = reader;
        const { offset = 0, size: readSize = size - offset } = options || {};
        if (typeof sourceBlob.stream == FUNCTION_TYPE) {
          if (!offset && readSize >= size) {
            return toCompatibleReadable(sourceBlob.stream());
          }
          if (blobSliceReliable) {
            return toCompatibleReadable(sourceBlob.slice(offset, offset + readSize).stream());
          }
        }
        return super.createReadable(options);
      }
      async readUint8Array(offset, length) {
        const reader = this;
        const offsetEnd = offset + length;
        const readsWholeBlob = !offset && offsetEnd >= reader.size;
        const blob = readsWholeBlob ? reader.sourceBlob : reader.sourceBlob.slice(offset, offsetEnd);
        let arrayBuffer = await blob.arrayBuffer();
        const sliceIgnoredByBuggyImplementation = arrayBuffer.byteLength > length;
        if (sliceIgnoredByBuggyImplementation) {
          arrayBuffer = arrayBuffer.slice(offset, offsetEnd);
        }
        return new Uint8Array(arrayBuffer);
      }
    };
    SplitDataReader = class extends Reader3 {
      constructor(readers) {
        super();
        this.readers = readers;
      }
      async init() {
        const reader = this;
        reader.lastDiskNumber = 0;
        const readers = reader.readers = await Promise.all(reader.readers.map(initDiskReader));
        reader.diskOffsets = readers.map((diskReader) => {
          const diskOffset = reader.size;
          reader.size += diskReader.size;
          return diskOffset;
        });
        super.init();
      }
      getDiskOffset(diskNumber) {
        const { diskOffsets, size } = this;
        const diskOffset = diskOffsets[diskNumber];
        return diskOffset === UNDEFINED_VALUE ? size : diskOffset;
      }
      async readUint8Array(offset, length) {
        const reader = this;
        const { readers } = this;
        let result;
        let currentDiskNumber = 0;
        let currentReaderOffset = offset;
        while (readers[currentDiskNumber] && currentReaderOffset >= readers[currentDiskNumber].size) {
          currentReaderOffset -= readers[currentDiskNumber].size;
          currentDiskNumber++;
        }
        const currentReader = readers[currentDiskNumber];
        if (currentReader) {
          const currentReaderSize = currentReader.size;
          if (currentReaderOffset + length <= currentReaderSize) {
            result = await readUint8Array(currentReader, currentReaderOffset, length);
          } else {
            const chunkLength = currentReaderSize - currentReaderOffset;
            const firstPart = await readUint8Array(currentReader, currentReaderOffset, chunkLength);
            const secondPart = await reader.readUint8Array(offset + chunkLength, length - chunkLength);
            result = concat(firstPart, secondPart);
          }
        } else {
          result = EMPTY_UINT8_ARRAY;
        }
        reader.lastDiskNumber = Math.max(currentDiskNumber, reader.lastDiskNumber);
        return result;
      }
    };
    SplitDataWriter = class extends Stream {
      constructor(writerGenerator, maxSize = 4294967295) {
        super();
        const writer = this;
        Object.assign(writer, {
          diskNumber: 0,
          diskOffset: 0,
          size: 0,
          maxSize,
          availableSize: maxSize
        });
        let diskSourceWriter, diskWritable, diskWriter;
        const writable = new WritableStream({
          async write(chunk) {
            if (chunk === DISK_BOUNDARY) {
              if (diskWriter) {
                await endDisk();
              }
              return;
            }
            const { availableSize } = writer;
            if (!diskWriter) {
              const { value, done } = await writerGenerator.next();
              if (done && !value) {
                throw new Error(ERR_ITERATOR_COMPLETED_TOO_SOON);
              } else {
                diskSourceWriter = new GenericWriter(value);
                diskSourceWriter.size = 0;
                if (diskSourceWriter.maxSize) {
                  writer.maxSize = diskSourceWriter.maxSize;
                }
                writer.availableSize = writer.maxSize;
                await initStream(diskSourceWriter);
                diskWritable = diskSourceWriter.writable;
                diskWriter = diskWritable.getWriter();
              }
              await this.write(chunk);
            } else if (chunk.length >= availableSize) {
              await writeChunk(chunk.subarray(0, availableSize));
              await endDisk();
              if (chunk.length > availableSize) {
                await this.write(chunk.subarray(availableSize));
              }
            } else {
              await writeChunk(chunk);
            }
          },
          async close() {
            if (diskWriter) {
              await diskWriter.ready;
              await closeDiskWriter();
            }
          },
          async abort(reason) {
            if (diskWriter) {
              await diskWriter.abort(reason);
            }
          }
        });
        Object.defineProperty(writer, PROPERTY_NAME_WRITABLE, {
          get() {
            return writable;
          }
        });
        async function writeChunk(chunk) {
          const chunkLength = chunk.length;
          if (chunkLength) {
            await diskWriter.ready;
            await diskWriter.write(chunk);
            diskSourceWriter.size += chunkLength;
            writer.availableSize -= chunkLength;
          }
        }
        async function endDisk() {
          await closeDiskWriter();
          writer.diskOffset += diskSourceWriter.size;
          writer.diskNumber++;
          diskWriter = null;
          writer.availableSize = writer.maxSize;
        }
        async function closeDiskWriter() {
          await diskWriter.close();
        }
      }
      async closeDisk() {
        const streamWriter = this.writable.getWriter();
        try {
          await streamWriter.ready;
          await streamWriter.write(DISK_BOUNDARY);
        } finally {
          streamWriter.releaseLock();
        }
      }
    };
    GenericReader = class {
      constructor(reader) {
        if (Array.isArray(reader)) {
          reader = new SplitDataReader(reader);
        }
        if (reader instanceof ReadableStream || typeof reader.getReader == FUNCTION_TYPE) {
          reader = {
            readable: toCompatibleReadable(reader)
          };
        }
        return reader;
      }
    };
    GenericWriter = class {
      constructor(writer) {
        if (writer.writable === UNDEFINED_VALUE && typeof writer.next == FUNCTION_TYPE) {
          writer = new SplitDataWriter(writer);
        }
        if (writer instanceof WritableStream || typeof writer.getWriter == FUNCTION_TYPE) {
          writer = {
            writable: toCompatibleWritable(writer)
          };
        }
        try {
          writer.size = writer.size === UNDEFINED_VALUE ? 0 : writer.size;
        } catch {
          throw new Error(ERR_WRITER_SIZE_NOT_WRITABLE);
        }
        return writer;
      }
    };
  }
});

// node_modules/@zip.js/zip.js/lib/core/util/warnings.js
function addWarning(warnings, reason, filename) {
  if (!warnings.some((warning) => warning.reason == reason)) {
    const warning = { reason };
    if (filename !== UNDEFINED_VALUE) {
      warning.filename = filename;
    }
    warnings.push(warning);
  }
}
var init_warnings = __esm({
  "node_modules/@zip.js/zip.js/lib/core/util/warnings.js"() {
    init_constants();
  }
});

// node_modules/@zip.js/zip.js/lib/core/zip-entry.js
function getUserExtraField(extraField) {
  if (extraField) {
    const userExtraField = /* @__PURE__ */ new Map();
    extraField.forEach((field, type) => {
      if (!INTERPRETED_EXTRA_FIELD_TYPES.has(type)) {
        userExtraField.set(type, field.data);
      }
    });
    if (userExtraField.size) {
      return userExtraField;
    }
  }
}
function getEncryptionOverhead(encrypted, zipCrypto, encryptionStrength) {
  return encrypted ? zipCrypto ? 12 : 16 + encryptionStrength * 4 : 0;
}
var PROPERTY_NAME_FILENAME, PROPERTY_NAME_RAW_FILENAME, PROPERTY_NAME_COMMENT, PROPERTY_NAME_RAW_COMMENT, PROPERTY_NAME_UNCOMPRESSED_SIZE, PROPERTY_NAME_COMPRESSED_SIZE, PROPERTY_NAME_OFFSET, PROPERTY_NAME_DISK_NUMBER_START, PROPERTY_NAME_LAST_MODIFICATION_DATE, PROPERTY_NAME_RAW_LAST_MODIFICATION_DATE, PROPERTY_NAME_LAST_ACCESS_DATE, PROPERTY_NAME_RAW_LAST_ACCESS_DATE, PROPERTY_NAME_CREATION_DATE, PROPERTY_NAME_RAW_CREATION_DATE, PROPERTY_NAME_INTERNAL_FILE_ATTRIBUTES, PROPERTY_NAME_EXTERNAL_FILE_ATTRIBUTES, PROPERTY_NAME_MSDOS_ATTRIBUTES_RAW, PROPERTY_NAME_MSDOS_ATTRIBUTES, PROPERTY_NAME_MS_DOS_COMPATIBLE, PROPERTY_NAME_ZIP64, PROPERTY_NAME_ENCRYPTED, PROPERTY_NAME_VERSION, PROPERTY_NAME_VERSION_MADE_BY, PROPERTY_NAME_ZIPCRYPTO, PROPERTY_NAME_DIRECTORY, PROPERTY_NAME_EXECUTABLE, PROPERTY_NAME_SYMLINK, PROPERTY_NAME_COMPRESSION_METHOD, PROPERTY_NAME_SIGNATURE, PROPERTY_NAME_CRC32, PROPERTY_NAME_EXTRA_FIELD, PROPERTY_NAME_EXTRA_FIELD_INFOZIP, PROPERTY_NAME_EXTRA_FIELD_UNIX, PROPERTY_NAME_EXTRA_FIELD_UNIX_TYPE1, PROPERTY_NAME_EXTRA_FIELD_PKWARE_UNIX, PROPERTY_NAME_UID, PROPERTY_NAME_GID, PROPERTY_NAME_UNIX_MODE, PROPERTY_NAME_SETUID, PROPERTY_NAME_SETGID, PROPERTY_NAME_STICKY, PROPERTY_NAME_BITFLAG, PROPERTY_NAME_RAW_BITFLAG, PROPERTY_NAME_FILENAME_LENGTH, PROPERTY_NAME_EXTRA_FIELD_LENGTH, PROPERTY_NAME_UNIX_EXTERNAL_UPPER, PROPERTY_NAME_FILENAME_UTF8, PROPERTY_NAME_COMMENT_UTF8, PROPERTY_NAME_RAW_EXTRA_FIELD, PROPERTY_NAME_EXTRA_FIELD_ZIP64, PROPERTY_NAME_EXTRA_FIELD_UNICODE_PATH, PROPERTY_NAME_EXTRA_FIELD_UNICODE_COMMENT, PROPERTY_NAME_EXTRA_FIELD_AES, PROPERTY_NAME_EXTRA_FIELD_NTFS, PROPERTY_NAME_EXTRA_FIELD_EXTENDED_TIMESTAMP, PROPERTY_NAME_EXTRA_FIELD_USDZ, PROPERTY_NAMES, Entry, INTERPRETED_EXTRA_FIELD_TYPES;
var init_zip_entry = __esm({
  "node_modules/@zip.js/zip.js/lib/core/zip-entry.js"() {
    init_constants();
    PROPERTY_NAME_FILENAME = "filename";
    PROPERTY_NAME_RAW_FILENAME = "rawFilename";
    PROPERTY_NAME_COMMENT = "comment";
    PROPERTY_NAME_RAW_COMMENT = "rawComment";
    PROPERTY_NAME_UNCOMPRESSED_SIZE = "uncompressedSize";
    PROPERTY_NAME_COMPRESSED_SIZE = "compressedSize";
    PROPERTY_NAME_OFFSET = "offset";
    PROPERTY_NAME_DISK_NUMBER_START = "diskNumberStart";
    PROPERTY_NAME_LAST_MODIFICATION_DATE = "lastModDate";
    PROPERTY_NAME_RAW_LAST_MODIFICATION_DATE = "rawLastModDate";
    PROPERTY_NAME_LAST_ACCESS_DATE = "lastAccessDate";
    PROPERTY_NAME_RAW_LAST_ACCESS_DATE = "rawLastAccessDate";
    PROPERTY_NAME_CREATION_DATE = "creationDate";
    PROPERTY_NAME_RAW_CREATION_DATE = "rawCreationDate";
    PROPERTY_NAME_INTERNAL_FILE_ATTRIBUTES = "internalFileAttributes";
    PROPERTY_NAME_EXTERNAL_FILE_ATTRIBUTES = "externalFileAttributes";
    PROPERTY_NAME_MSDOS_ATTRIBUTES_RAW = "msdosAttributesRaw";
    PROPERTY_NAME_MSDOS_ATTRIBUTES = "msdosAttributes";
    PROPERTY_NAME_MS_DOS_COMPATIBLE = "msDosCompatible";
    PROPERTY_NAME_ZIP64 = "zip64";
    PROPERTY_NAME_ENCRYPTED = "encrypted";
    PROPERTY_NAME_VERSION = "version";
    PROPERTY_NAME_VERSION_MADE_BY = "versionMadeBy";
    PROPERTY_NAME_ZIPCRYPTO = "zipCrypto";
    PROPERTY_NAME_DIRECTORY = "directory";
    PROPERTY_NAME_EXECUTABLE = "executable";
    PROPERTY_NAME_SYMLINK = "symlink";
    PROPERTY_NAME_COMPRESSION_METHOD = "compressionMethod";
    PROPERTY_NAME_SIGNATURE = "signature";
    PROPERTY_NAME_CRC32 = "crc32";
    PROPERTY_NAME_EXTRA_FIELD = "extraField";
    PROPERTY_NAME_EXTRA_FIELD_INFOZIP = "extraFieldInfoZip";
    PROPERTY_NAME_EXTRA_FIELD_UNIX = "extraFieldUnix";
    PROPERTY_NAME_EXTRA_FIELD_UNIX_TYPE1 = "extraFieldUnixType1";
    PROPERTY_NAME_EXTRA_FIELD_PKWARE_UNIX = "extraFieldPkwareUnix";
    PROPERTY_NAME_UID = "uid";
    PROPERTY_NAME_GID = "gid";
    PROPERTY_NAME_UNIX_MODE = "unixMode";
    PROPERTY_NAME_SETUID = "setuid";
    PROPERTY_NAME_SETGID = "setgid";
    PROPERTY_NAME_STICKY = "sticky";
    PROPERTY_NAME_BITFLAG = "bitFlag";
    PROPERTY_NAME_RAW_BITFLAG = "rawBitFlag";
    PROPERTY_NAME_FILENAME_LENGTH = "filenameLength";
    PROPERTY_NAME_EXTRA_FIELD_LENGTH = "extraFieldLength";
    PROPERTY_NAME_UNIX_EXTERNAL_UPPER = "unixExternalUpper";
    PROPERTY_NAME_FILENAME_UTF8 = "filenameUTF8";
    PROPERTY_NAME_COMMENT_UTF8 = "commentUTF8";
    PROPERTY_NAME_RAW_EXTRA_FIELD = "rawExtraField";
    PROPERTY_NAME_EXTRA_FIELD_ZIP64 = "extraFieldZip64";
    PROPERTY_NAME_EXTRA_FIELD_UNICODE_PATH = "extraFieldUnicodePath";
    PROPERTY_NAME_EXTRA_FIELD_UNICODE_COMMENT = "extraFieldUnicodeComment";
    PROPERTY_NAME_EXTRA_FIELD_AES = "extraFieldAES";
    PROPERTY_NAME_EXTRA_FIELD_NTFS = "extraFieldNTFS";
    PROPERTY_NAME_EXTRA_FIELD_EXTENDED_TIMESTAMP = "extraFieldExtendedTimestamp";
    PROPERTY_NAME_EXTRA_FIELD_USDZ = "extraFieldUSDZ";
    PROPERTY_NAMES = [
      PROPERTY_NAME_FILENAME,
      PROPERTY_NAME_RAW_FILENAME,
      PROPERTY_NAME_UNCOMPRESSED_SIZE,
      PROPERTY_NAME_COMPRESSED_SIZE,
      PROPERTY_NAME_LAST_MODIFICATION_DATE,
      PROPERTY_NAME_RAW_LAST_MODIFICATION_DATE,
      PROPERTY_NAME_COMMENT,
      PROPERTY_NAME_RAW_COMMENT,
      PROPERTY_NAME_LAST_ACCESS_DATE,
      PROPERTY_NAME_RAW_LAST_ACCESS_DATE,
      PROPERTY_NAME_CREATION_DATE,
      PROPERTY_NAME_RAW_CREATION_DATE,
      PROPERTY_NAME_OFFSET,
      PROPERTY_NAME_DISK_NUMBER_START,
      PROPERTY_NAME_INTERNAL_FILE_ATTRIBUTES,
      PROPERTY_NAME_EXTERNAL_FILE_ATTRIBUTES,
      PROPERTY_NAME_MSDOS_ATTRIBUTES_RAW,
      PROPERTY_NAME_MSDOS_ATTRIBUTES,
      PROPERTY_NAME_MS_DOS_COMPATIBLE,
      PROPERTY_NAME_ZIP64,
      PROPERTY_NAME_ENCRYPTED,
      PROPERTY_NAME_VERSION,
      PROPERTY_NAME_VERSION_MADE_BY,
      PROPERTY_NAME_ZIPCRYPTO,
      PROPERTY_NAME_DIRECTORY,
      PROPERTY_NAME_EXECUTABLE,
      PROPERTY_NAME_SYMLINK,
      PROPERTY_NAME_COMPRESSION_METHOD,
      PROPERTY_NAME_SIGNATURE,
      PROPERTY_NAME_CRC32,
      PROPERTY_NAME_EXTRA_FIELD,
      PROPERTY_NAME_EXTRA_FIELD_UNIX,
      PROPERTY_NAME_EXTRA_FIELD_INFOZIP,
      PROPERTY_NAME_EXTRA_FIELD_UNIX_TYPE1,
      PROPERTY_NAME_EXTRA_FIELD_PKWARE_UNIX,
      PROPERTY_NAME_UID,
      PROPERTY_NAME_GID,
      PROPERTY_NAME_UNIX_MODE,
      PROPERTY_NAME_UNIX_EXTERNAL_UPPER,
      PROPERTY_NAME_SETUID,
      PROPERTY_NAME_SETGID,
      PROPERTY_NAME_STICKY,
      PROPERTY_NAME_BITFLAG,
      PROPERTY_NAME_RAW_BITFLAG,
      PROPERTY_NAME_FILENAME_LENGTH,
      PROPERTY_NAME_EXTRA_FIELD_LENGTH,
      PROPERTY_NAME_FILENAME_UTF8,
      PROPERTY_NAME_COMMENT_UTF8,
      PROPERTY_NAME_RAW_EXTRA_FIELD,
      PROPERTY_NAME_EXTRA_FIELD_ZIP64,
      PROPERTY_NAME_EXTRA_FIELD_UNICODE_PATH,
      PROPERTY_NAME_EXTRA_FIELD_UNICODE_COMMENT,
      PROPERTY_NAME_EXTRA_FIELD_AES,
      PROPERTY_NAME_EXTRA_FIELD_NTFS,
      PROPERTY_NAME_EXTRA_FIELD_EXTENDED_TIMESTAMP,
      PROPERTY_NAME_EXTRA_FIELD_USDZ
    ];
    Entry = class {
      constructor(data) {
        PROPERTY_NAMES.forEach((name) => this[name] = data[name]);
      }
    };
    INTERPRETED_EXTRA_FIELD_TYPES = /* @__PURE__ */ new Set([
      EXTRAFIELD_TYPE_ZIP64,
      EXTRAFIELD_TYPE_AES,
      EXTRAFIELD_TYPE_NTFS,
      EXTRAFIELD_TYPE_EXTENDED_TIMESTAMP,
      EXTRAFIELD_TYPE_UNICODE_PATH,
      EXTRAFIELD_TYPE_UNICODE_COMMENT,
      EXTRAFIELD_TYPE_USDZ,
      EXTRAFIELD_TYPE_INFOZIP,
      EXTRAFIELD_TYPE_UNIX,
      EXTRAFIELD_TYPE_UNIX_TYPE1,
      EXTRAFIELD_TYPE_PKWARE_UNIX
    ]);
  }
});

// node_modules/@zip.js/zip.js/lib/core/zip-reader.js
var zip_reader_exports = {};
__export(zip_reader_exports, {
  ERR_AMBIGUOUS_ARCHIVE: () => ERR_AMBIGUOUS_ARCHIVE,
  ERR_BAD_FORMAT: () => ERR_BAD_FORMAT,
  ERR_CENTRAL_DIRECTORY_NOT_FOUND: () => ERR_CENTRAL_DIRECTORY_NOT_FOUND,
  ERR_CODEC_OUT_OF_MEMORY: () => ERR_CODEC_OUT_OF_MEMORY,
  ERR_ENCRYPTED: () => ERR_ENCRYPTED,
  ERR_ENCRYPTED_CENTRAL_DIRECTORY: () => ERR_ENCRYPTED_CENTRAL_DIRECTORY,
  ERR_ENTRY_DATA_OUT_OF_BOUNDS: () => ERR_ENTRY_DATA_OUT_OF_BOUNDS,
  ERR_EOCDR_LOCATOR_ZIP64_NOT_FOUND: () => ERR_EOCDR_LOCATOR_ZIP64_NOT_FOUND,
  ERR_EOCDR_NOT_FOUND: () => ERR_EOCDR_NOT_FOUND,
  ERR_EXTRAFIELD_ZIP64_NOT_FOUND: () => ERR_EXTRAFIELD_ZIP64_NOT_FOUND,
  ERR_INVALID_AUTHENTICATION_CODE: () => ERR_INVALID_AUTHENTICATION_CODE,
  ERR_INVALID_COMPRESSED_DATA: () => ERR_INVALID_COMPRESSED_DATA,
  ERR_INVALID_CRC32: () => ERR_INVALID_CRC32,
  ERR_INVALID_FILENAME_VALIDATION: () => ERR_INVALID_FILENAME_VALIDATION,
  ERR_INVALID_MAX_APPENDED_DATA_SIZE: () => ERR_INVALID_MAX_APPENDED_DATA_SIZE,
  ERR_INVALID_PASSWORD: () => ERR_INVALID_PASSWORD,
  ERR_INVALID_STRICTNESS: () => ERR_INVALID_STRICTNESS,
  ERR_INVALID_UNCOMPRESSED_SIZE: () => ERR_INVALID_UNCOMPRESSED_SIZE,
  ERR_LOCAL_FILE_HEADER_NOT_FOUND: () => ERR_LOCAL_FILE_HEADER_NOT_FOUND,
  ERR_OVERLAPPING_ENTRY: () => ERR_OVERLAPPING_ENTRY,
  ERR_SPLIT_ZIP_FILE: () => ERR_SPLIT_ZIP_FILE,
  ERR_UNSAFE_FILENAME: () => ERR_UNSAFE_FILENAME,
  ERR_UNSUPPORTED_COMPRESSION: () => ERR_UNSUPPORTED_COMPRESSION,
  ERR_UNSUPPORTED_ENCRYPTION: () => ERR_UNSUPPORTED_ENCRYPTION,
  ERR_UNSUPPORTED_UINT64: () => ERR_UNSUPPORTED_UINT64,
  ERR_WORKER_STARTUP_TIMEOUT: () => ERR_WORKER_STARTUP_TIMEOUT,
  WARNING_APPENDED_DATA: () => WARNING_APPENDED_DATA,
  WARNING_COMPRESSED_PATCHED_DATA: () => WARNING_COMPRESSED_PATCHED_DATA,
  WARNING_DUPLICATE_FILENAME: () => WARNING_DUPLICATE_FILENAME,
  WARNING_MALFORMED_EXTRA_FIELD: () => WARNING_MALFORMED_EXTRA_FIELD,
  WARNING_MISMATCHED_CENTRAL_DIRECTORY_OFFSET: () => WARNING_MISMATCHED_CENTRAL_DIRECTORY_OFFSET,
  WARNING_MISMATCHED_LOCAL_FILE_HEADER_BIT_FLAG: () => WARNING_MISMATCHED_LOCAL_FILE_HEADER_BIT_FLAG,
  WARNING_MISMATCHED_LOCAL_FILE_HEADER_COMPRESSION_METHOD: () => WARNING_MISMATCHED_LOCAL_FILE_HEADER_COMPRESSION_METHOD,
  WARNING_MISMATCHED_LOCAL_FILE_HEADER_CRC32_OR_SIZES: () => WARNING_MISMATCHED_LOCAL_FILE_HEADER_CRC32_OR_SIZES,
  WARNING_MISMATCHED_LOCAL_FILE_HEADER_FILENAME: () => WARNING_MISMATCHED_LOCAL_FILE_HEADER_FILENAME,
  WARNING_MISMATCHED_ZIP64_END_OF_CENTRAL_DIRECTORY: () => WARNING_MISMATCHED_ZIP64_END_OF_CENTRAL_DIRECTORY,
  WARNING_MISSING_ZIP64_EXTRA_FIELD: () => WARNING_MISSING_ZIP64_EXTRA_FIELD,
  WARNING_MULTIPLE_END_OF_CENTRAL_DIRECTORY: () => WARNING_MULTIPLE_END_OF_CENTRAL_DIRECTORY,
  WARNING_PREPENDED_CENTRAL_DIRECTORY: () => WARNING_PREPENDED_CENTRAL_DIRECTORY,
  WARNING_PREPENDED_DATA: () => WARNING_PREPENDED_DATA,
  WARNING_TRAILING_CENTRAL_DIRECTORY_DATA: () => WARNING_TRAILING_CENTRAL_DIRECTORY_DATA,
  WARNING_UNKNOWN_VERSION: () => WARNING_UNKNOWN_VERSION,
  WARNING_UNKNOWN_ZIP64_EXTENSIBLE_DATA: () => WARNING_UNKNOWN_ZIP64_EXTENSIBLE_DATA,
  WARNING_UNSORTED_CENTRAL_DIRECTORY: () => WARNING_UNSORTED_CENTRAL_DIRECTORY,
  WARNING_WRAPPED_ENTRIES_COUNT: () => WARNING_WRAPPED_ENTRIES_COUNT,
  ZipReader: () => ZipReader,
  ZipReaderStream: () => ZipReaderStream,
  getEntryDataDescriptorLength: () => getEntryDataDescriptorLength,
  isZipFile: () => isZipFile
});
function createEntryStream(entry, pendingEntries2) {
  const { readable, writable } = new TransformStream();
  let dataReader;
  const entryStream = {
    cancel: async (reason) => {
      pendingEntries2.delete(entryStream);
      await (dataReader ? dataReader.cancel(reason) : readable.cancel(reason));
    }
  };
  entryStream.readable = new ReadableStream({
    async pull(controller) {
      if (!dataReader) {
        dataReader = readable.getReader();
        pendingEntries2.add(entryStream);
        getData();
      }
      const { done, value } = await dataReader.read();
      if (done) {
        controller.close();
      } else {
        controller.enqueue(value);
      }
    },
    cancel: (reason) => entryStream.cancel(reason)
  }, { highWaterMark: 0 });
  return entryStream;
  async function getData() {
    try {
      await entry.getData(writable, { preventClose: false });
    } catch (error) {
      try {
        await writable.abort(error);
      } catch {
      }
    } finally {
      pendingEntries2.delete(entryStream);
    }
  }
}
async function isZipFile(reader, options = {}) {
  reader = new GenericReader(reader);
  await initStream(reader);
  if (reader.size === UNDEFINED_VALUE || !reader.readUint8Array) {
    reader = new BlobReader(await streamToBlob(reader.readable));
    await initStream(reader);
  }
  if (reader.size < END_OF_CENTRAL_DIR_LENGTH) {
    return false;
  }
  const strictness = getStrictness(options, {});
  const rejectAmbiguousEndOfDirectory = strictness != STRICTNESS_TOLERANT;
  const maxAppendedDataSize = getMaxAppendedDataSize(options[OPTION_MAX_APPENDED_DATA_SIZE], strictness);
  const { endOfDirectoryInfo, endOfDirectoryReachingEndCount } = await findEndOfCentralDirectory(reader, rejectAmbiguousEndOfDirectory, maxAppendedDataSize);
  if (!endOfDirectoryInfo || strictness == STRICTNESS_STRICT && endOfDirectoryReachingEndCount > 1) {
    return false;
  }
  const commentLength = getUint16(getDataView(endOfDirectoryInfo), 20);
  const appendedDataOffset = endOfDirectoryInfo.offset + END_OF_CENTRAL_DIR_LENGTH + commentLength;
  return reader.size - appendedDataOffset <= maxAppendedDataSize;
}
function detectEncryptedCentralDirectory(directoryView) {
  return directoryView.byteLength >= 4 && getUint32(directoryView, 0) == ARCHIVE_EXTRA_DATA_SIGNATURE;
}
function getWrappedFilesLength(directoryView, directoryArray, offset) {
  let wrappedFilesLength = 0;
  while (offset + CENTRAL_FILE_HEADER_LENGTH <= directoryArray.length && getUint32(directoryView, offset) == CENTRAL_FILE_HEADER_SIGNATURE) {
    offset += CENTRAL_FILE_HEADER_LENGTH + getUint16(directoryView, offset + 28) + getUint16(directoryView, offset + 30) + getUint16(directoryView, offset + 32);
    wrappedFilesLength++;
  }
  return wrappedFilesLength % (MAX_16_BITS + 1) ? 0 : wrappedFilesLength;
}
function pointsAtDirectory(reader, offset) {
  return startsWithSignature(reader, offset, CENTRAL_FILE_HEADER_SIGNATURE);
}
async function startsWithSignature(reader, offset, signature) {
  if (offset < 0 || offset + 4 > reader.size) {
    return false;
  }
  const signatureArray = await readUint8Array(reader, offset, 4);
  return getUint32(getDataView(signatureArray), 0) == signature;
}
async function findDigitalSignatureRecordOffset(reader, endOffset) {
  const startOffset = Math.max(0, endOffset - (6 + MAX_16_BITS));
  const tailArray = await readUint8Array(reader, startOffset, endOffset - startOffset);
  const tailView = getDataView(tailArray);
  for (let indexByte = tailArray.length - 6; indexByte >= 0; indexByte--) {
    if (getUint32(tailView, indexByte) == DIGITAL_SIGNATURE_RECORD_SIGNATURE && indexByte + 6 + getUint16(tailView, indexByte + 4) == tailArray.length) {
      return startOffset + indexByte;
    }
  }
}
async function findZip64EndOfDirectoryOffset(reader, endOffset) {
  const startOffset = Math.max(0, endOffset - (ZIP64_END_OF_CENTRAL_DIR_LENGTH + MAX_16_BITS));
  const tailArray = await readUint8Array(reader, startOffset, endOffset - startOffset);
  const tailView = getDataView(tailArray);
  for (let indexByte = tailArray.length - ZIP64_END_OF_CENTRAL_DIR_LENGTH; indexByte >= 0; indexByte--) {
    if (getUint32(tailView, indexByte) == ZIP64_END_OF_CENTRAL_DIR_SIGNATURE && indexByte + 12 + Number(tailView.getBigUint64(indexByte + 4, true)) == tailArray.length) {
      return startOffset + indexByte;
    }
  }
}
async function probeLocalHeaders(reader, directoryArray, directoryView, offsetDelta) {
  let result = { localHeaderFound: false, shiftedLocalHeaderFound: false };
  let recordOffset = 0;
  while (recordOffset + CENTRAL_FILE_HEADER_LENGTH <= directoryArray.length && getUint32(directoryView, recordOffset) == CENTRAL_FILE_HEADER_SIGNATURE) {
    const localHeaderOffset = getLocalHeaderOffset(directoryArray, directoryView, recordOffset);
    if (localHeaderOffset !== UNDEFINED_VALUE) {
      const localHeaderFound = await startsWithSignature(reader, localHeaderOffset, LOCAL_FILE_HEADER_SIGNATURE);
      const shiftedLocalHeaderFound = await startsWithSignature(reader, localHeaderOffset + offsetDelta, LOCAL_FILE_HEADER_SIGNATURE);
      if (!recordOffset) {
        result = { localHeaderFound, shiftedLocalHeaderFound };
      }
      if (localHeaderFound != shiftedLocalHeaderFound) {
        return { localHeaderFound, shiftedLocalHeaderFound };
      }
    }
    recordOffset += CENTRAL_FILE_HEADER_LENGTH + getUint16(directoryView, recordOffset + 28) + getUint16(directoryView, recordOffset + 30) + getUint16(directoryView, recordOffset + 32);
  }
  return result;
}
function getLocalHeaderOffset(directoryArray, directoryView, recordOffset) {
  const localHeaderOffset = getUint32(directoryView, recordOffset + 42);
  if (localHeaderOffset != MAX_32_BITS) {
    return localHeaderOffset;
  }
  let offsetExtraField = recordOffset + CENTRAL_FILE_HEADER_LENGTH + getUint16(directoryView, recordOffset + 28);
  const endExtraField = Math.min(offsetExtraField + getUint16(directoryView, recordOffset + 30), directoryArray.length);
  while (offsetExtraField + 4 <= endExtraField) {
    const type = getUint16(directoryView, offsetExtraField);
    const size = getUint16(directoryView, offsetExtraField + 2);
    if (type == EXTRAFIELD_TYPE_ZIP64) {
      let offsetValue = offsetExtraField + 4;
      if (getUint32(directoryView, recordOffset + 24) == MAX_32_BITS) {
        offsetValue += 8;
      }
      if (getUint32(directoryView, recordOffset + 20) == MAX_32_BITS) {
        offsetValue += 8;
      }
      return offsetValue + 8 <= endExtraField ? getBigUint64(directoryView, offsetValue) : UNDEFINED_VALUE;
    }
    offsetExtraField += 4 + size;
  }
  return UNDEFINED_VALUE;
}
function readDigitalSignature(signatureRecordArray) {
  if (signatureRecordArray.length >= 6) {
    const signatureRecordView = getDataView(signatureRecordArray);
    if (getUint32(signatureRecordView, 0) == DIGITAL_SIGNATURE_RECORD_SIGNATURE) {
      const signatureDataLength = getUint16(signatureRecordView, 4);
      if (6 + signatureDataLength <= signatureRecordArray.length) {
        return new Uint8Array(signatureRecordArray.subarray(6, 6 + signatureDataLength));
      }
    }
  }
}
function getEncryptedDirectoryDataLength(directoryEncryptionInfo, declaredDirectoryDataLength, directoryDataLength) {
  const encryptedDirectoryDataLength = directoryEncryptionInfo && directoryEncryptionInfo.compressedSize ? directoryEncryptionInfo.compressedSize : declaredDirectoryDataLength;
  return encryptedDirectoryDataLength > 0 && encryptedDirectoryDataLength <= directoryDataLength ? encryptedDirectoryDataLength : directoryDataLength;
}
function getDirectoryEncryptionInfo(rawExtensibleData) {
  const directoryEncryptionInfo = { rawExtensibleData };
  if (rawExtensibleData.length >= 28) {
    const extensibleDataView = getDataView(rawExtensibleData);
    const hashDataLength = getUint16(extensibleDataView, 26);
    Object.assign(directoryEncryptionInfo, {
      compressionMethod: getUint16(extensibleDataView, 0),
      compressedSize: getBigUint64(extensibleDataView, 2),
      uncompressedSize: getBigUint64(extensibleDataView, 10),
      encryptionAlgorithm: getUint16(extensibleDataView, 18),
      bitLength: getUint16(extensibleDataView, 20),
      flags: getUint16(extensibleDataView, 22),
      hashAlgorithm: getUint16(extensibleDataView, 24),
      hashData: rawExtensibleData.subarray(28, 28 + hashDataLength)
    });
  }
  return directoryEncryptionInfo;
}
function readCommonHeader(directory, dataView, offset) {
  const rawBitFlag = directory.rawBitFlag = getUint16(dataView, offset + 2);
  const encrypted = (rawBitFlag & BITFLAG_ENCRYPTED) == BITFLAG_ENCRYPTED;
  const rawLastModDate = getUint32(dataView, offset + 6);
  Object.assign(directory, {
    encrypted,
    version: getUint16(dataView, offset),
    bitFlag: {
      level: (rawBitFlag & BITFLAG_LEVEL) >> 1,
      dataDescriptor: (rawBitFlag & BITFLAG_DATA_DESCRIPTOR) == BITFLAG_DATA_DESCRIPTOR,
      languageEncodingFlag: (rawBitFlag & BITFLAG_LANG_ENCODING_FLAG) == BITFLAG_LANG_ENCODING_FLAG
    },
    rawLastModDate,
    lastModDate: getDate(rawLastModDate),
    filenameLength: getUint16(dataView, offset + 22),
    extraFieldLength: getUint16(dataView, offset + 24)
  });
}
function readCommonFooter(fileEntry, directory, dataView, offset, localDirectory) {
  const { rawExtraField } = directory;
  const extraField = directory.extraField = /* @__PURE__ */ new Map();
  const rawExtraFieldView = getDataView(rawExtraField);
  let offsetExtraField = 0;
  let malformedExtraField = false;
  try {
    while (offsetExtraField < rawExtraField.length) {
      const type = getUint16(rawExtraFieldView, offsetExtraField);
      const size = getUint16(rawExtraFieldView, offsetExtraField + 2);
      extraField.set(type, {
        type,
        data: rawExtraField.slice(offsetExtraField + 4, offsetExtraField + 4 + size)
      });
      offsetExtraField += 4 + size;
    }
  } catch {
    malformedExtraField = true;
  }
  if (offsetExtraField > rawExtraField.length) {
    malformedExtraField = true;
  }
  const compressionMethod = getUint16(dataView, offset + 4);
  Object.assign(directory, {
    signature: getUint32(dataView, offset + HEADER_OFFSET_SIGNATURE),
    crc32: getUint32(dataView, offset + HEADER_OFFSET_SIGNATURE),
    compressedSize: getUint32(dataView, offset + HEADER_OFFSET_COMPRESSED_SIZE),
    uncompressedSize: getUint32(dataView, offset + HEADER_OFFSET_UNCOMPRESSED_SIZE)
  });
  const extraFieldZip64 = extraField.get(EXTRAFIELD_TYPE_ZIP64);
  let extraFieldZip64Missing;
  if (extraFieldZip64) {
    if (!readExtraFieldZip64(extraFieldZip64, directory, localDirectory)) {
      malformedExtraField = true;
    }
    directory.extraFieldZip64 = extraFieldZip64;
  } else if (ZIP64_PROPERTIES.some(([propertyName, max2]) => directory[propertyName] == max2)) {
    if (localDirectory) {
      malformedExtraField = true;
    } else {
      extraFieldZip64Missing = true;
    }
  }
  const extraFieldUnicodePath = extraField.get(EXTRAFIELD_TYPE_UNICODE_PATH);
  if (extraFieldUnicodePath) {
    readExtraFieldUnicode(extraFieldUnicodePath, PROPERTY_NAME_FILENAME, PROPERTY_NAME_RAW_FILENAME, directory, fileEntry);
    directory.extraFieldUnicodePath = extraFieldUnicodePath;
  }
  const extraFieldUnicodeComment = extraField.get(EXTRAFIELD_TYPE_UNICODE_COMMENT);
  if (extraFieldUnicodeComment) {
    readExtraFieldUnicode(extraFieldUnicodeComment, PROPERTY_NAME_COMMENT, PROPERTY_NAME_RAW_COMMENT, directory, fileEntry);
    directory.extraFieldUnicodeComment = extraFieldUnicodeComment;
  }
  const extraFieldAES = extraField.get(EXTRAFIELD_TYPE_AES);
  if (extraFieldAES && (compressionMethod == COMPRESSION_METHOD_AES || directory.encrypted) && extraFieldAES.data.length >= 7) {
    readExtraFieldAES(extraFieldAES, directory, compressionMethod);
    directory.extraFieldAES = extraFieldAES;
  } else {
    if (extraFieldAES) {
      malformedExtraField = true;
    }
    directory.compressionMethod = compressionMethod;
  }
  const extraFieldPkwareUnix = extraField.get(EXTRAFIELD_TYPE_PKWARE_UNIX);
  if (extraFieldPkwareUnix) {
    readExtraFieldUnixDates(extraFieldPkwareUnix, directory);
    directory.extraFieldPkwareUnix = extraFieldPkwareUnix;
  }
  const extraFieldUnixType1 = extraField.get(EXTRAFIELD_TYPE_UNIX_TYPE1);
  if (extraFieldUnixType1) {
    readExtraFieldUnixDates(extraFieldUnixType1, directory);
    directory.extraFieldUnixType1 = extraFieldUnixType1;
  }
  const extraFieldExtendedTimestamp = extraField.get(EXTRAFIELD_TYPE_EXTENDED_TIMESTAMP);
  if (extraFieldExtendedTimestamp) {
    readExtraFieldExtendedTimestamp(extraFieldExtendedTimestamp, directory, localDirectory);
    directory.extraFieldExtendedTimestamp = extraFieldExtendedTimestamp;
  }
  const extraFieldNTFS = extraField.get(EXTRAFIELD_TYPE_NTFS);
  if (extraFieldNTFS) {
    readExtraFieldNTFS(extraFieldNTFS, directory);
    directory.extraFieldNTFS = extraFieldNTFS;
  }
  const extraFieldInfoZip = extraField.get(EXTRAFIELD_TYPE_INFOZIP);
  let unixIdsRead;
  if (extraFieldInfoZip) {
    unixIdsRead = readExtraFieldUnix(extraFieldInfoZip, directory, true);
    directory.extraFieldInfoZip = extraFieldInfoZip;
  }
  const extraFieldUnix = extraField.get(EXTRAFIELD_TYPE_UNIX);
  if (extraFieldUnix) {
    readExtraFieldUnix(extraFieldUnix, unixIdsRead ? {} : directory, false);
    directory.extraFieldUnix = extraFieldUnix;
  }
  const extraFieldUSDZ = extraField.get(EXTRAFIELD_TYPE_USDZ);
  if (extraFieldUSDZ) {
    directory.extraFieldUSDZ = extraFieldUSDZ;
  }
  if (extraFieldZip64Missing) {
    throw new Error(ERR_EXTRAFIELD_ZIP64_NOT_FOUND);
  }
  return malformedExtraField;
}
function readExtraFieldZip64(extraFieldZip64, directory, localDirectory) {
  directory.zip64 = true;
  const extraFieldView = getDataView(extraFieldZip64.data);
  const missingProperties = ZIP64_PROPERTIES.filter(([propertyName, max2]) => directory[propertyName] == max2);
  const requiredLength = missingProperties.reduce((length, [, max2]) => length + ZIP64_EXTRACTION[max2].bytes, 0);
  if (extraFieldZip64.data.length < requiredLength) {
    if (localDirectory) {
      return false;
    }
    throw new Error(ERR_EXTRAFIELD_ZIP64_NOT_FOUND);
  }
  const values = [];
  try {
    for (let indexMissingProperty = 0, offset = 0; indexMissingProperty < missingProperties.length; indexMissingProperty++) {
      const [, max2] = missingProperties[indexMissingProperty];
      const extraction = ZIP64_EXTRACTION[max2];
      values.push(extraction.getValue(extraFieldView, offset));
      offset += extraction.bytes;
    }
  } catch (error) {
    if (localDirectory) {
      return false;
    }
    throw error;
  }
  missingProperties.forEach(([propertyName], indexMissingProperty) => {
    directory[propertyName] = extraFieldZip64[propertyName] = values[indexMissingProperty];
  });
  return true;
}
function readExtraFieldUnicode(extraFieldUnicode, propertyName, rawPropertyName, directory, fileEntry) {
  if (extraFieldUnicode.data.length < 5) {
    extraFieldUnicode.valid = false;
    return;
  }
  const extraFieldView = getDataView(extraFieldUnicode.data);
  const computedCrc32 = new Crc32();
  computedCrc32.append(fileEntry[rawPropertyName]);
  const computedCrc32View = getDataView(new Uint8Array(4));
  computedCrc32View.setUint32(0, computedCrc32.get(), true);
  const nameCrc32 = getUint32(extraFieldView, 1);
  const version = getUint8(extraFieldView, 0);
  Object.assign(extraFieldUnicode, {
    version,
    [propertyName]: decodeText(extraFieldUnicode.data.subarray(5)),
    valid: version == 1 && !fileEntry.bitFlag.languageEncodingFlag && nameCrc32 == getUint32(computedCrc32View, 0)
  });
  if (extraFieldUnicode.valid) {
    directory[propertyName] = extraFieldUnicode[propertyName];
    directory[propertyName + PROPERTY_NAME_UTF8_SUFFIX] = true;
  }
}
function readExtraFieldAES(extraFieldAES, directory, compressionMethod) {
  const extraFieldView = getDataView(extraFieldAES.data);
  const strength = getUint8(extraFieldView, 4);
  Object.assign(extraFieldAES, {
    vendorVersion: getUint8(extraFieldView, 0),
    vendorId: getUint8(extraFieldView, 2),
    strength,
    originalCompressionMethod: compressionMethod,
    compressionMethod: getUint16(extraFieldView, 5)
  });
  directory.compressionMethod = extraFieldAES.compressionMethod;
  if (extraFieldAES.vendorVersion != VENDOR_VERSION_AE_1) {
    directory.crc32 = UNDEFINED_VALUE;
  }
}
function readExtraFieldNTFS(extraFieldNTFS, directory) {
  const extraFieldView = getDataView(extraFieldNTFS.data);
  let offsetExtraField = 4;
  let tag1Data;
  try {
    while (offsetExtraField < extraFieldNTFS.data.length && !tag1Data) {
      const tagValue = getUint16(extraFieldView, offsetExtraField);
      const attributeSize = getUint16(extraFieldView, offsetExtraField + 2);
      if (tagValue == EXTRAFIELD_TYPE_NTFS_TAG1) {
        tag1Data = extraFieldNTFS.data.slice(offsetExtraField + 4, offsetExtraField + 4 + attributeSize);
      }
      offsetExtraField += 4 + attributeSize;
    }
  } catch {
  }
  if (tag1Data && tag1Data.length == 24) {
    const tag1View = getDataView(tag1Data);
    const rawLastModDate = tag1View.getBigUint64(0, true);
    const rawLastAccessDate = tag1View.getBigUint64(8, true);
    const rawCreationDate = tag1View.getBigUint64(16, true);
    Object.assign(extraFieldNTFS, {
      rawLastModDate,
      rawLastAccessDate,
      rawCreationDate
    });
    const lastModDate = getDateNTFS(rawLastModDate);
    const lastAccessDate = getDateNTFS(rawLastAccessDate);
    const creationDate = getDateNTFS(rawCreationDate);
    const extraFieldData = { lastModDate, lastAccessDate, creationDate };
    Object.assign(extraFieldNTFS, extraFieldData);
    Object.assign(directory, extraFieldData, { rawLastAccessDate, rawCreationDate });
  }
}
function readExtraFieldUnixDates(extraField, directory) {
  if (extraField.data.length < 8) {
    return;
  }
  const extraFieldView = getDataView(extraField.data);
  const lastAccessDate = new Date((getUint32(extraFieldView, 0) | 0) * 1e3);
  const lastModDate = new Date((getUint32(extraFieldView, 4) | 0) * 1e3);
  const extraFieldData = { lastAccessDate, lastModDate };
  if (extraField.data.length >= 12) {
    extraFieldData.uid = getUint16(extraFieldView, 8);
    extraFieldData.gid = getUint16(extraFieldView, 10);
  }
  Object.assign(extraField, extraFieldData);
  Object.assign(directory, extraFieldData);
}
function readExtraFieldUnix(extraField, directory, isInfoZip) {
  try {
    const view = getDataView(extraField.data);
    let uid, gid;
    if (isInfoZip) {
      let offset = 0;
      const version = getUint8(view, offset++);
      const uidSize = getUint8(view, offset++);
      uid = unpackUnixId(extraField.data.subarray(offset, offset + uidSize));
      offset += uidSize;
      const gidSize = getUint8(view, offset++);
      gid = unpackUnixId(extraField.data.subarray(offset, offset + gidSize));
      Object.assign(extraField, { version, uid, gid });
    } else if (extraField.data.length >= 4) {
      uid = getUint16(view, 0);
      gid = getUint16(view, 2);
      Object.assign(extraField, { uid, gid });
    }
    if (uid !== UNDEFINED_VALUE) {
      directory.uid = uid;
    }
    if (gid !== UNDEFINED_VALUE) {
      directory.gid = gid;
    }
    return uid !== UNDEFINED_VALUE || gid !== UNDEFINED_VALUE;
  } catch {
  }
}
function unpackUnixId(bytes) {
  const buffer2 = new Uint8Array(4);
  buffer2.set(bytes, 0);
  const view = new DataView(buffer2.buffer, buffer2.byteOffset, 4);
  return view.getUint32(0, true);
}
function readExtraFieldExtendedTimestamp(extraFieldExtendedTimestamp, directory, localDirectory) {
  if (!extraFieldExtendedTimestamp.data.length) {
    return;
  }
  const extraFieldView = getDataView(extraFieldExtendedTimestamp.data);
  const flags = getUint8(extraFieldView, 0);
  const timeProperties = [];
  const timeRawProperties = [];
  if (localDirectory) {
    if ((flags & 1) == 1) {
      timeProperties.push(PROPERTY_NAME_LAST_MODIFICATION_DATE);
      timeRawProperties.push(PROPERTY_NAME_RAW_LAST_MODIFICATION_DATE);
    }
    if ((flags & 2) == 2) {
      timeProperties.push(PROPERTY_NAME_LAST_ACCESS_DATE);
      timeRawProperties.push(PROPERTY_NAME_RAW_LAST_ACCESS_DATE);
    }
    if ((flags & 4) == 4) {
      timeProperties.push(PROPERTY_NAME_CREATION_DATE);
      timeRawProperties.push(PROPERTY_NAME_RAW_CREATION_DATE);
    }
  } else if (extraFieldExtendedTimestamp.data.length >= 5) {
    timeProperties.push(PROPERTY_NAME_LAST_MODIFICATION_DATE);
    timeRawProperties.push(PROPERTY_NAME_RAW_LAST_MODIFICATION_DATE);
  }
  let offset = 1;
  timeProperties.forEach((propertyName, indexProperty) => {
    if (extraFieldExtendedTimestamp.data.length >= offset + 4) {
      const time = getUint32(extraFieldView, offset);
      directory[propertyName] = extraFieldExtendedTimestamp[propertyName] = new Date((time | 0) * 1e3);
      const rawPropertyName = timeRawProperties[indexProperty];
      extraFieldExtendedTimestamp[rawPropertyName] = time;
    }
    offset += 4;
  });
}
async function detectOverlappingEntry({
  reader,
  fileEntry,
  index,
  offset,
  crc32: crc322,
  compressedSize,
  uncompressedSize,
  dataOffset,
  dataDescriptor,
  extraFieldZip64,
  readRanges
}) {
  let dataDescriptorLength = 0;
  if (dataDescriptor) {
    const zip64 = Boolean(extraFieldZip64);
    const localDataDescriptor = await readLocalDataDescriptor(reader, dataOffset + compressedSize, { crc32: crc322, compressedSize, uncompressedSize, zip64 });
    if (localDataDescriptor) {
      fileEntry.localDirectory.dataDescriptor = localDataDescriptor;
      dataDescriptorLength = getDataDescriptorLength(localDataDescriptor.zip64, localDataDescriptor.signature);
    } else {
      dataDescriptorLength = getDataDescriptorLength(zip64, false);
    }
  }
  const range = {
    start: offset,
    end: dataOffset + compressedSize + dataDescriptorLength,
    fileEntry
  };
  const { indexes, sortedRanges, pendingRanges } = readRanges;
  if (!indexes.has(index)) {
    const overlappingRange = findOverlappingRange(sortedRanges, range) || pendingRanges.find((otherRange) => rangesOverlap(range, otherRange));
    if (overlappingRange) {
      const error = new Error(ERR_OVERLAPPING_ENTRY);
      error.overlappingEntry = overlappingRange.fileEntry;
      throw error;
    }
    indexes.add(index);
    pendingRanges.push(range);
    if (pendingRanges.length * pendingRanges.length > sortedRanges.length) {
      pendingRanges.sort((range2, otherRange) => range2.start - otherRange.start);
      readRanges.sortedRanges = mergeRanges(sortedRanges, pendingRanges);
      pendingRanges.length = 0;
    }
  }
}
function findOverlappingRange(sortedRanges, range) {
  let low = 0;
  let high = sortedRanges.length;
  while (low < high) {
    const middle = low + high >>> 1;
    if (sortedRanges[middle].start < range.start) {
      low = middle + 1;
    } else {
      high = middle;
    }
  }
  const previousRange = sortedRanges[low - 1];
  const nextRange = sortedRanges[low];
  if (previousRange && rangesOverlap(range, previousRange)) {
    return previousRange;
  }
  if (nextRange && rangesOverlap(range, nextRange)) {
    return nextRange;
  }
}
function rangesOverlap(range, otherRange) {
  return range.start < otherRange.end && otherRange.start < range.end;
}
function mergeRanges(sortedRanges, pendingRanges) {
  const mergedRanges = [];
  let indexSorted = 0;
  let indexPending = 0;
  while (indexSorted < sortedRanges.length || indexPending < pendingRanges.length) {
    if (indexPending == pendingRanges.length || indexSorted < sortedRanges.length && sortedRanges[indexSorted].start < pendingRanges[indexPending].start) {
      mergedRanges.push(sortedRanges[indexSorted++]);
    } else {
      mergedRanges.push(pendingRanges[indexPending++]);
    }
  }
  return mergedRanges;
}
async function readLocalDataDescriptor(reader, offset, { crc32: crc322, compressedSize, uncompressedSize, zip64 }) {
  const maxLength = DATA_DESCRIPTOR_RECORD_ZIP_64_LENGTH + DATA_DESCRIPTOR_RECORD_SIGNATURE_LENGTH;
  const length = Math.min(maxLength, Math.max(0, reader.size - offset));
  const dataDescriptorArray = length ? await readUint8Array(reader, offset, length) : EMPTY_UINT8_ARRAY;
  const dataDescriptorView = getDataView(dataDescriptorArray);
  const candidates = [[zip64, true], [zip64, false], [!zip64, true], [!zip64, false]].map(([zip64Layout, signature]) => readDataDescriptor(dataDescriptorView, zip64Layout, signature)).filter((candidate) => candidate && candidate.compressedSize == compressedSize && candidate.uncompressedSize == uncompressedSize);
  return candidates.find((candidate) => candidate.crc32 == crc322) || candidates[0] || readDataDescriptor(dataDescriptorView, zip64, true) || readDataDescriptor(dataDescriptorView, zip64, false);
}
async function getEntryDataDescriptorLength(reader, offset, { crc32: crc322, compressedSize, uncompressedSize, extraFieldZip64 }) {
  const dataDescriptor = await readLocalDataDescriptor(reader, offset, { crc32: crc322, compressedSize, uncompressedSize, zip64: Boolean(extraFieldZip64) });
  if (dataDescriptor && dataDescriptor.compressedSize == compressedSize && dataDescriptor.uncompressedSize == uncompressedSize) {
    return getDataDescriptorLength(dataDescriptor.zip64, dataDescriptor.signature);
  }
}
function readDataDescriptor(dataDescriptorView, zip64, signature) {
  const offset = signature ? DATA_DESCRIPTOR_RECORD_SIGNATURE_LENGTH : 0;
  if (dataDescriptorView.byteLength < getDataDescriptorLength(zip64, signature) || signature && getUint32(dataDescriptorView, 0) != DATA_DESCRIPTOR_RECORD_SIGNATURE) {
    return UNDEFINED_VALUE;
  }
  const crc322 = getUint32(dataDescriptorView, offset);
  let compressedSize;
  let uncompressedSize;
  try {
    if (zip64) {
      compressedSize = getBigUint64(dataDescriptorView, offset + 4);
      uncompressedSize = getBigUint64(dataDescriptorView, offset + 12);
    } else {
      compressedSize = getUint32(dataDescriptorView, offset + 4);
      uncompressedSize = getUint32(dataDescriptorView, offset + 8);
    }
  } catch {
    return UNDEFINED_VALUE;
  }
  return { signature, zip64, crc32: crc322, compressedSize, uncompressedSize };
}
function getDataDescriptorLength(zip64, signature) {
  return (zip64 ? DATA_DESCRIPTOR_RECORD_ZIP_64_LENGTH : DATA_DESCRIPTOR_RECORD_LENGTH) + (signature ? DATA_DESCRIPTOR_RECORD_SIGNATURE_LENGTH : 0);
}
function getDiskOffset(reader, diskNumber) {
  return reader.getDiskOffset ? reader.getDiskOffset(diskNumber) : 0;
}
async function startsWithSplitZipSignature(reader) {
  return await getFirstSignature(reader) == SPLIT_ZIP_FILE_SIGNATURE;
}
async function startsWithSplitZipMarker(reader) {
  const signature = await getFirstSignature(reader);
  return signature == SPLIT_ZIP_FILE_SIGNATURE || signature == TEMPORARY_SPLIT_ZIP_FILE_SIGNATURE;
}
async function getFirstSignature(reader) {
  const signatureArray = await readUint8Array(reader, 0, SPLIT_ZIP_FILE_SIGNATURE_LENGTH);
  return getUint32(getDataView(signatureArray));
}
function isStrictnessValue(value) {
  return value === STRICTNESS_STRICT || value === STRICTNESS_BALANCED || value === STRICTNESS_TOLERANT;
}
function getDecodableOutputSize(outputSize, compressedSize, compressed) {
  return Math.min(outputSize, compressed ? compressedSize * MAX_DEFLATE_EXPANSION_RATIO : compressedSize);
}
function getStrictness(options, inheritedOptions) {
  return resolveStrictness(options, resolveStrictness(inheritedOptions, STRICTNESS_BALANCED));
}
function resolveStrictness(options, inheritedStrictness) {
  const strictness = options[OPTION_STRICTNESS];
  if (strictness !== UNDEFINED_VALUE) {
    if (!isStrictnessValue(strictness)) {
      throw new Error(ERR_INVALID_STRICTNESS);
    }
    return strictness;
  }
  const checkAmbiguity = options[OPTION_CHECK_AMBIGUITY];
  if (checkAmbiguity === UNDEFINED_VALUE) {
    return inheritedStrictness;
  }
  if (checkAmbiguity) {
    return STRICTNESS_STRICT;
  }
  return inheritedStrictness == STRICTNESS_TOLERANT ? STRICTNESS_TOLERANT : STRICTNESS_BALANCED;
}
function getCheckLocalDirectory(checkLocalDirectory, strictness) {
  if (checkLocalDirectory === UNDEFINED_VALUE) {
    return strictness != STRICTNESS_TOLERANT;
  }
  return Boolean(checkLocalDirectory);
}
function getCheckLocalFilename(checkLocalFilename, strictness) {
  if (checkLocalFilename === UNDEFINED_VALUE) {
    return strictness == STRICTNESS_STRICT;
  }
  return Boolean(checkLocalFilename);
}
function getFilenameValidation(filenameValidation, strictness) {
  if (filenameValidation === UNDEFINED_VALUE) {
    return strictness;
  }
  if (!isStrictnessValue(filenameValidation)) {
    throw new Error(ERR_INVALID_FILENAME_VALIDATION);
  }
  return filenameValidation;
}
function isUnsafeFilename(filename, filenameValidation) {
  if (filenameValidation == STRICTNESS_TOLERANT) {
    return false;
  }
  const pathParts = filename.split("/");
  if (pathParts.length > 1 && pathParts[pathParts.length - 1] === "") {
    pathParts.pop();
  }
  if (PARENT_DIRECTORY_REGEXP.test(filename) || filename.startsWith("/") || filename.startsWith("\\") || DRIVE_LETTER_REGEXP.test(filename)) {
    return true;
  }
  return filenameValidation == STRICTNESS_STRICT && (pathParts.includes(".") || pathParts.includes("") || filename.includes("\0"));
}
function getMaxAppendedDataSize(maxAppendedDataSize, strictness) {
  if (maxAppendedDataSize !== UNDEFINED_VALUE) {
    const size = toNumber(maxAppendedDataSize);
    if (typeof size != NUMBER_TYPE || Number.isNaN(size) || size < 0) {
      throw new Error(ERR_INVALID_MAX_APPENDED_DATA_SIZE);
    }
    return size;
  }
  if (strictness == STRICTNESS_STRICT) {
    return 0;
  }
  if (strictness == STRICTNESS_TOLERANT) {
    return Infinity;
  }
  return MAX_16_BITS;
}
async function findEndOfCentralDirectory(reader, rejectAmbiguous, maxAppendedDataSize) {
  const { size } = reader;
  const anchoredLength = Math.min(size, END_OF_CENTRAL_DIR_LENGTH + MAX_16_BITS);
  const remoteProbeBudget = { remaining: MAX_END_OF_CENTRAL_DIR_PROBES };
  let endOfDirectoryInfo;
  let plausibleEndOfDirectoryInfo;
  let endOfDirectoryReachingEndCount = 0;
  for await (const [anchoredView, anchoredOffset, anchoredArray, indexByte, offset] of scanEndOfCentralDirectory(reader, anchoredLength)) {
    const commentLength = getUint16(anchoredView, indexByte + 20);
    if (offset + END_OF_CENTRAL_DIR_LENGTH + commentLength == size) {
      const reachability = await getCentralDirectoryReachability(reader, anchoredView, anchoredOffset, indexByte, offset, size, remoteProbeBudget);
      if (reachability == CENTRAL_DIRECTORY_REACHABLE) {
        if (!endOfDirectoryInfo) {
          endOfDirectoryInfo = getEndOfCentralDirectoryInfo(anchoredArray, indexByte, offset);
        }
        endOfDirectoryReachingEndCount++;
        if (!rejectAmbiguous || endOfDirectoryReachingEndCount > 1) {
          break;
        }
      } else if (reachability == CENTRAL_DIRECTORY_PLAUSIBLE && !plausibleEndOfDirectoryInfo) {
        plausibleEndOfDirectoryInfo = getEndOfCentralDirectoryInfo(anchoredArray, indexByte, offset);
      }
    }
  }
  if (!endOfDirectoryInfo) {
    endOfDirectoryInfo = plausibleEndOfDirectoryInfo;
  }
  if (!endOfDirectoryInfo) {
    endOfDirectoryInfo = await seekEndOfCentralDirectory(reader, maxAppendedDataSize, remoteProbeBudget);
  }
  return { endOfDirectoryInfo, endOfDirectoryReachingEndCount };
}
async function seekEndOfCentralDirectory(reader, maxAppendedDataSize, remoteProbeBudget) {
  const { size } = reader;
  const searchLength = Math.min(size, maxAppendedDataSize == Infinity ? size : END_OF_CENTRAL_DIR_LENGTH + MAX_16_BITS + maxAppendedDataSize);
  let firstSignatureInfo, plausibleInfo;
  for await (const [searchView, searchOffset, searchArray, indexByte, offset] of scanEndOfCentralDirectory(reader, searchLength)) {
    const record = getEndOfCentralDirectoryInfo(searchArray, indexByte, offset);
    if (!firstSignatureInfo) {
      firstSignatureInfo = record;
    }
    const reachability = await getCentralDirectoryReachability(reader, searchView, searchOffset, indexByte, offset, size, remoteProbeBudget);
    if (reachability == CENTRAL_DIRECTORY_REACHABLE) {
      return record;
    }
    if (reachability == CENTRAL_DIRECTORY_PLAUSIBLE && !plausibleInfo) {
      plausibleInfo = record;
    }
  }
  return plausibleInfo || firstSignatureInfo;
}
async function* scanEndOfCentralDirectory(reader, scanLength) {
  const scanOffset = reader.size - scanLength;
  const scanArray = await readUint8Array(reader, scanOffset, scanLength);
  const scanView = getDataView(scanArray);
  for (let indexByte = scanArray.length - END_OF_CENTRAL_DIR_LENGTH; indexByte >= 0; indexByte--) {
    if (getUint32(scanView, indexByte) == END_OF_CENTRAL_DIR_SIGNATURE) {
      yield [scanView, scanOffset, scanArray, indexByte, scanOffset + indexByte];
    }
  }
}
function getEndOfCentralDirectoryInfo(scanArray, indexByte, offset) {
  return { offset, buffer: new Uint8Array(scanArray.subarray(indexByte, indexByte + END_OF_CENTRAL_DIR_LENGTH)).buffer };
}
async function getCentralDirectoryReachability(reader, view, anchoredOffset, indexByte, offset, size, remoteProbeBudget) {
  const filesLength = getUint16(view, indexByte + 10);
  const directoryDataLength = getUint32(view, indexByte + 12);
  const directoryDataOffset = getUint32(view, indexByte + 16);
  if (filesLength == MAX_16_BITS || directoryDataLength == MAX_32_BITS || directoryDataOffset == MAX_32_BITS) {
    const locatorSignature = await readSignature(reader, view, anchoredOffset, offset - ZIP64_END_OF_CENTRAL_DIR_LOCATOR_LENGTH, size, remoteProbeBudget);
    return locatorSignature == ZIP64_END_OF_CENTRAL_DIR_LOCATOR_SIGNATURE ? CENTRAL_DIRECTORY_REACHABLE : CENTRAL_DIRECTORY_UNREACHABLE;
  }
  if (!filesLength && !directoryDataLength) {
    return CENTRAL_DIRECTORY_PLAUSIBLE;
  }
  const directoryDiskNumber = getUint16(view, indexByte + 6);
  for (const centralDirectoryOffset of [offset - directoryDataLength, getDiskOffset(reader, directoryDiskNumber) + directoryDataOffset]) {
    if (await readSignature(reader, view, anchoredOffset, centralDirectoryOffset, size, remoteProbeBudget) == CENTRAL_FILE_HEADER_SIGNATURE) {
      return CENTRAL_DIRECTORY_REACHABLE;
    }
  }
  return CENTRAL_DIRECTORY_UNREACHABLE;
}
async function readSignature(reader, view, anchoredOffset, signatureOffset, size, remoteProbeBudget) {
  if (signatureOffset < 0 || signatureOffset + 4 > size) {
    return UNDEFINED_VALUE;
  }
  if (signatureOffset >= anchoredOffset) {
    return getUint32(view, signatureOffset - anchoredOffset);
  }
  if (remoteProbeBudget.remaining > 0) {
    remoteProbeBudget.remaining--;
    const signatureArray = await readUint8Array(reader, signatureOffset, 4);
    return getUint32(getDataView(signatureArray), 0);
  }
  return UNDEFINED_VALUE;
}
function validateLocalDirectory(zipEntry, localDirectory, rawLocalFilename, checkLocalFilename, warnings) {
  const { rawFilename } = zipEntry;
  const reject = !warnings;
  const maskedLocalDirectory = zipEntry.decryptedDirectory && (localDirectory.rawBitFlag & BITFLAG_MASKED_LOCAL_HEADERS) == BITFLAG_MASKED_LOCAL_HEADERS;
  if (checkLocalFilename && !maskedLocalDirectory && (rawLocalFilename.length != rawFilename.length || rawLocalFilename.some((byteValue, indexByte) => byteValue != rawFilename[indexByte]))) {
    reportAmbiguity(reject, warnings, WARNING_MISMATCHED_LOCAL_FILE_HEADER_FILENAME);
  }
  if ((localDirectory.rawBitFlag & BITFLAG_AMBIGUITY_MASK) != (zipEntry.rawBitFlag & BITFLAG_AMBIGUITY_MASK)) {
    reportAmbiguity(reject, warnings, WARNING_MISMATCHED_LOCAL_FILE_HEADER_BIT_FLAG);
  }
  if (localDirectory.compressionMethod != zipEntry.compressionMethod) {
    reportAmbiguity(reject, warnings, WARNING_MISMATCHED_LOCAL_FILE_HEADER_COMPRESSION_METHOD);
  }
  if (!localDirectory.bitFlag.dataDescriptor && !maskedLocalDirectory && (localDirectory.crc32 || localDirectory.compressedSize || localDirectory.uncompressedSize) && (localDirectory.crc32 != zipEntry.crc32 || localDirectory.compressedSize != zipEntry.compressedSize || localDirectory.uncompressedSize != zipEntry.uncompressedSize)) {
    reportAmbiguity(reject, warnings, WARNING_MISMATCHED_LOCAL_FILE_HEADER_CRC32_OR_SIZES);
  }
}
function validateDataDescriptor(zipEntry, localDirectory, warnings) {
  const { dataDescriptor } = localDirectory;
  const maskedLocalDirectory = zipEntry.decryptedDirectory && (localDirectory.rawBitFlag & BITFLAG_MASKED_LOCAL_HEADERS) == BITFLAG_MASKED_LOCAL_HEADERS;
  if (dataDescriptor && !maskedLocalDirectory && (zipEntry.crc32 !== UNDEFINED_VALUE && dataDescriptor.crc32 != zipEntry.crc32 || dataDescriptor.compressedSize != zipEntry.compressedSize || dataDescriptor.uncompressedSize != zipEntry.uncompressedSize)) {
    reportAmbiguity(!warnings, warnings, WARNING_MISMATCHED_LOCAL_FILE_HEADER_CRC32_OR_SIZES);
  }
}
function reportAmbiguity(reject, warnings, reason) {
  if (reject) {
    throwAmbiguousArchive(reason);
  } else {
    addWarning(warnings, reason);
  }
}
function throwAmbiguousArchive(reason) {
  const error = new Error(ERR_AMBIGUOUS_ARCHIVE);
  error.reason = reason;
  throw error;
}
function getOptionValue(zipReader, options, name) {
  return options[name] === UNDEFINED_VALUE ? zipReader.options[name] : options[name];
}
function getFunctionOptionValue(zipReader, options, name) {
  return checkFunctionOption(getOptionValue(zipReader, options, name));
}
function getDate(timeRaw) {
  const date = (timeRaw & 4294901760) >> 16, time = timeRaw & MAX_16_BITS;
  const result = new Date(1980 + ((date & 65024) >> 9), ((date & 480) >> 5) - 1, date & 31, (time & 63488) >> 11, (time & 2016) >> 5, (time & 31) * 2, 0);
  return result < MIN_DATE ? MIN_DATE : result;
}
function getDateNTFS(timeRaw) {
  return new Date(Number(timeRaw / BigInt(1e4) - BigInt(116444736e5)));
}
function getUint8(view, offset) {
  return view.getUint8(offset);
}
function getUint16(view, offset) {
  return view.getUint16(offset, true);
}
function getUint32(view, offset) {
  return view.getUint32(offset, true);
}
function getBigUint64(view, offset) {
  const value = view.getBigUint64(offset, true);
  if (value > MAX_SAFE_UINT64) {
    throw new Error(ERR_UNSUPPORTED_UINT64);
  }
  return Number(value);
}
var ERR_BAD_FORMAT, ERR_EOCDR_NOT_FOUND, ERR_EOCDR_LOCATOR_ZIP64_NOT_FOUND, ERR_CENTRAL_DIRECTORY_NOT_FOUND, ERR_ENCRYPTED, ERR_UNSUPPORTED_ENCRYPTION, ERR_SPLIT_ZIP_FILE, ERR_ENTRY_DATA_OUT_OF_BOUNDS, ERR_AMBIGUOUS_ARCHIVE, ERR_ENCRYPTED_CENTRAL_DIRECTORY, ERR_UNSAFE_FILENAME, ERR_INVALID_STRICTNESS, ERR_INVALID_FILENAME_VALIDATION, ERR_INVALID_MAX_APPENDED_DATA_SIZE, ERR_UNSUPPORTED_UINT64, WARNING_UNSORTED_CENTRAL_DIRECTORY, WARNING_UNKNOWN_VERSION, WARNING_COMPRESSED_PATCHED_DATA, WARNING_MALFORMED_EXTRA_FIELD, WARNING_UNKNOWN_ZIP64_EXTENSIBLE_DATA, WARNING_WRAPPED_ENTRIES_COUNT, WARNING_APPENDED_DATA, WARNING_PREPENDED_DATA, WARNING_PREPENDED_CENTRAL_DIRECTORY, WARNING_TRAILING_CENTRAL_DIRECTORY_DATA, WARNING_MISMATCHED_CENTRAL_DIRECTORY_OFFSET, WARNING_MISSING_ZIP64_EXTRA_FIELD, WARNING_DUPLICATE_FILENAME, WARNING_MISMATCHED_ZIP64_END_OF_CENTRAL_DIRECTORY, WARNING_MULTIPLE_END_OF_CENTRAL_DIRECTORY, WARNING_MISMATCHED_LOCAL_FILE_HEADER_FILENAME, WARNING_MISMATCHED_LOCAL_FILE_HEADER_BIT_FLAG, WARNING_MISMATCHED_LOCAL_FILE_HEADER_COMPRESSION_METHOD, WARNING_MISMATCHED_LOCAL_FILE_HEADER_CRC32_OR_SIZES, MAX_KNOWN_VERSION, DRIVE_LETTER_REGEXP, PARENT_DIRECTORY_REGEXP, CHARSET_UTF8, PROPERTY_NAME_UTF8_SUFFIX, CHARSET_CP437, BITFLAG_AMBIGUITY_MASK, VENDOR_VERSION_AE_1, ZIP64_PROPERTIES, ZIP64_EXTRACTION, MAX_SAFE_UINT64, MAX_END_OF_CENTRAL_DIR_PROBES, MAX_DEFLATE_EXPANSION_RATIO, CENTRAL_DIRECTORY_UNREACHABLE, CENTRAL_DIRECTORY_PLAUSIBLE, CENTRAL_DIRECTORY_REACHABLE, ZipReader, ZipReaderStream, ZipEntry;
var init_zip_reader = __esm({
  "node_modules/@zip.js/zip.js/lib/core/zip-reader.js"() {
    init_constants();
    init_configuration();
    init_codec_registry();
    init_codec_pool();
    init_io();
    init_decode_text();
    init_array();
    init_warnings();
    init_compatible_streams();
    init_error();
    init_crc32();
    init_zip_entry();
    init_options();
    ERR_BAD_FORMAT = "File format is not recognized";
    ERR_EOCDR_NOT_FOUND = "End of central directory not found";
    ERR_EOCDR_LOCATOR_ZIP64_NOT_FOUND = "End of Zip64 central directory locator not found";
    ERR_CENTRAL_DIRECTORY_NOT_FOUND = "Central directory header not found";
    ERR_ENCRYPTED = "File contains encrypted entry";
    ERR_UNSUPPORTED_ENCRYPTION = "Encryption method not supported";
    ERR_SPLIT_ZIP_FILE = "Split zip file";
    ERR_ENTRY_DATA_OUT_OF_BOUNDS = "Entry data out of bounds";
    ERR_AMBIGUOUS_ARCHIVE = "Ambiguous archive";
    ERR_ENCRYPTED_CENTRAL_DIRECTORY = "Encrypted central directory is not supported";
    ERR_UNSAFE_FILENAME = "Unsafe filename";
    ERR_INVALID_STRICTNESS = "Invalid strictness (must be 'strict', 'balanced' or 'tolerant')";
    ERR_INVALID_FILENAME_VALIDATION = "Invalid filenameValidation (must be 'strict', 'balanced' or 'tolerant')";
    ERR_INVALID_MAX_APPENDED_DATA_SIZE = "Invalid maxAppendedDataSize (must be a number greater than or equal to 0)";
    ERR_UNSUPPORTED_UINT64 = "64-bit value exceeds Number.MAX_SAFE_INTEGER";
    WARNING_UNSORTED_CENTRAL_DIRECTORY = "unsorted central directory";
    WARNING_UNKNOWN_VERSION = "unknown version needed to extract";
    WARNING_COMPRESSED_PATCHED_DATA = "compressed patched data";
    WARNING_MALFORMED_EXTRA_FIELD = "malformed extra field";
    WARNING_UNKNOWN_ZIP64_EXTENSIBLE_DATA = "unknown zip64 extensible data";
    WARNING_WRAPPED_ENTRIES_COUNT = "wrapped entries count";
    WARNING_APPENDED_DATA = "appended data";
    WARNING_PREPENDED_DATA = "prepended data";
    WARNING_PREPENDED_CENTRAL_DIRECTORY = "prepended central directory";
    WARNING_TRAILING_CENTRAL_DIRECTORY_DATA = "trailing central directory data";
    WARNING_MISMATCHED_CENTRAL_DIRECTORY_OFFSET = "mismatched central directory offset";
    WARNING_MISSING_ZIP64_EXTRA_FIELD = "missing zip64 extra field";
    WARNING_DUPLICATE_FILENAME = "duplicate filename";
    WARNING_MISMATCHED_ZIP64_END_OF_CENTRAL_DIRECTORY = "mismatched zip64 end of central directory record";
    WARNING_MULTIPLE_END_OF_CENTRAL_DIRECTORY = "multiple end of central directory records";
    WARNING_MISMATCHED_LOCAL_FILE_HEADER_FILENAME = "mismatched local file header (filename)";
    WARNING_MISMATCHED_LOCAL_FILE_HEADER_BIT_FLAG = "mismatched local file header (general purpose bit flag)";
    WARNING_MISMATCHED_LOCAL_FILE_HEADER_COMPRESSION_METHOD = "mismatched local file header (compression method)";
    WARNING_MISMATCHED_LOCAL_FILE_HEADER_CRC32_OR_SIZES = "mismatched local file header (crc32 or sizes)";
    MAX_KNOWN_VERSION = 63;
    DRIVE_LETTER_REGEXP = /^[a-zA-Z]:/;
    PARENT_DIRECTORY_REGEXP = /(^|[\\/])\.\.([\\/]|$)/;
    CHARSET_UTF8 = "utf-8";
    PROPERTY_NAME_UTF8_SUFFIX = "UTF8";
    CHARSET_CP437 = "cp437";
    BITFLAG_AMBIGUITY_MASK = BITFLAG_ENCRYPTED | BITFLAG_DATA_DESCRIPTOR | BITFLAG_STRONG_ENCRYPTION | BITFLAG_LANG_ENCODING_FLAG;
    VENDOR_VERSION_AE_1 = 1;
    ZIP64_PROPERTIES = [
      [PROPERTY_NAME_UNCOMPRESSED_SIZE, MAX_32_BITS],
      [PROPERTY_NAME_COMPRESSED_SIZE, MAX_32_BITS],
      [PROPERTY_NAME_OFFSET, MAX_32_BITS],
      [PROPERTY_NAME_DISK_NUMBER_START, MAX_16_BITS]
    ];
    ZIP64_EXTRACTION = {
      [MAX_16_BITS]: {
        getValue: getUint32,
        bytes: 4
      },
      [MAX_32_BITS]: {
        getValue: getBigUint64,
        bytes: 8
      }
    };
    MAX_SAFE_UINT64 = BigInt(Number.MAX_SAFE_INTEGER);
    MAX_END_OF_CENTRAL_DIR_PROBES = 64;
    MAX_DEFLATE_EXPANSION_RATIO = 1032;
    CENTRAL_DIRECTORY_UNREACHABLE = 0;
    CENTRAL_DIRECTORY_PLAUSIBLE = 1;
    CENTRAL_DIRECTORY_REACHABLE = 2;
    ZipReader = class {
      constructor(reader, options = {}) {
        Object.assign(this, {
          reader: new GenericReader(reader),
          options: options || {},
          readRanges: { indexes: /* @__PURE__ */ new Set(), sortedRanges: [], pendingRanges: [] },
          entriesMissingZip64ExtraField: /* @__PURE__ */ new WeakSet()
        });
      }
      async *getEntriesGenerator(options = {}) {
        const zipReader = this;
        let { reader } = zipReader;
        await initStream(reader);
        if (reader.size === UNDEFINED_VALUE || !reader.readUint8Array) {
          reader = new BlobReader(await streamToBlob(reader.readable));
          await initStream(reader);
        }
        if (reader.size < END_OF_CENTRAL_DIR_LENGTH) {
          throw new Error(ERR_BAD_FORMAT);
        }
        const warnings = zipReader.warnings = [];
        const strictness = getStrictness(options, zipReader.options);
        const checkAmbiguity = strictness == STRICTNESS_STRICT;
        const rejectAmbiguousEndOfDirectory = strictness != STRICTNESS_TOLERANT;
        const maxAppendedDataSize = getMaxAppendedDataSize(getOptionValue(zipReader, options, OPTION_MAX_APPENDED_DATA_SIZE), strictness);
        const filenameValidation = getFilenameValidation(getOptionValue(zipReader, options, OPTION_FILENAME_VALIDATION), strictness);
        const normalizeFilename = getOptionValue(zipReader, options, OPTION_NORMALIZE_FILENAME);
        const { endOfDirectoryInfo, endOfDirectoryReachingEndCount } = await findEndOfCentralDirectory(reader, rejectAmbiguousEndOfDirectory, maxAppendedDataSize);
        if (!endOfDirectoryInfo) {
          if (await startsWithSplitZipSignature(reader)) {
            throw new Error(ERR_SPLIT_ZIP_FILE);
          } else {
            throw new Error(ERR_EOCDR_NOT_FOUND);
          }
        }
        if (rejectAmbiguousEndOfDirectory && endOfDirectoryReachingEndCount > 1) {
          throwAmbiguousArchive(WARNING_MULTIPLE_END_OF_CENTRAL_DIRECTORY);
        }
        const endOfDirectoryView = getDataView(endOfDirectoryInfo);
        let directoryDataLength = getUint32(endOfDirectoryView, 12);
        let directoryDataOffset = getUint32(endOfDirectoryView, 16);
        const commentOffset = endOfDirectoryInfo.offset;
        const commentLength = getUint16(endOfDirectoryView, 20);
        const appendedDataOffset = commentOffset + END_OF_CENTRAL_DIR_LENGTH + commentLength;
        const appendedDataLength = reader.size - appendedDataOffset;
        if (appendedDataLength > maxAppendedDataSize) {
          throwAmbiguousArchive(WARNING_APPENDED_DATA);
        }
        if (appendedDataLength > 0) {
          addWarning(warnings, WARNING_APPENDED_DATA);
        }
        let lastDiskNumber = getUint16(endOfDirectoryView, 4);
        const expectedLastDiskNumber = reader.lastDiskNumber || 0;
        let diskNumber = getUint16(endOfDirectoryView, 6);
        let filesLength = getUint16(endOfDirectoryView, 10);
        let prependedDataLength = 0;
        let prependedCentralDirectory;
        let startOffset;
        let zip64EndOfDirectory;
        let zip64EndOfDirectoryVersion2;
        let zip64EndOfDirectoryLength = ZIP64_END_OF_CENTRAL_DIR_LENGTH;
        let directoryEncryptionInfo;
        const requiresZip64 = directoryDataOffset == MAX_32_BITS || directoryDataLength == MAX_32_BITS || filesLength == MAX_16_BITS || diskNumber == MAX_16_BITS;
        if (directoryDataOffset != MAX_32_BITS && diskNumber != MAX_16_BITS) {
          directoryDataOffset += getDiskOffset(reader, diskNumber);
        }
        if (requiresZip64) {
          const endOfDirectoryLocatorArray = endOfDirectoryInfo.offset >= ZIP64_END_OF_CENTRAL_DIR_LOCATOR_LENGTH ? await readUint8Array(reader, endOfDirectoryInfo.offset - ZIP64_END_OF_CENTRAL_DIR_LOCATOR_LENGTH, ZIP64_END_OF_CENTRAL_DIR_LOCATOR_LENGTH) : EMPTY_UINT8_ARRAY;
          const endOfDirectoryLocatorView = getDataView(endOfDirectoryLocatorArray);
          if (endOfDirectoryLocatorArray.length == ZIP64_END_OF_CENTRAL_DIR_LOCATOR_LENGTH && getUint32(endOfDirectoryLocatorView, 0) == ZIP64_END_OF_CENTRAL_DIR_LOCATOR_SIGNATURE) {
            directoryDataOffset = getDiskOffset(reader, getUint32(endOfDirectoryLocatorView, 4)) + getBigUint64(endOfDirectoryLocatorView, 8);
            let endOfDirectoryArray = await readUint8Array(reader, directoryDataOffset, ZIP64_END_OF_CENTRAL_DIR_LENGTH);
            let endOfDirectoryView2 = getDataView(endOfDirectoryArray);
            if (endOfDirectoryArray.length < ZIP64_END_OF_CENTRAL_DIR_LENGTH || getUint32(endOfDirectoryView2, 0) != ZIP64_END_OF_CENTRAL_DIR_SIGNATURE) {
              const locatorOffset = endOfDirectoryInfo.offset - ZIP64_END_OF_CENTRAL_DIR_LOCATOR_LENGTH;
              let expectedDirectoryDataOffset = locatorOffset - ZIP64_END_OF_CENTRAL_DIR_LENGTH;
              if (!await startsWithSignature(reader, expectedDirectoryDataOffset, ZIP64_END_OF_CENTRAL_DIR_SIGNATURE)) {
                expectedDirectoryDataOffset = await findZip64EndOfDirectoryOffset(reader, locatorOffset);
              }
              if (expectedDirectoryDataOffset !== UNDEFINED_VALUE && expectedDirectoryDataOffset >= 0 && directoryDataOffset != expectedDirectoryDataOffset) {
                const originalDirectoryDataOffset = directoryDataOffset;
                directoryDataOffset = expectedDirectoryDataOffset;
                if (directoryDataOffset > originalDirectoryDataOffset) {
                  prependedDataLength = directoryDataOffset - originalDirectoryDataOffset;
                }
                endOfDirectoryArray = await readUint8Array(reader, directoryDataOffset, ZIP64_END_OF_CENTRAL_DIR_LENGTH);
                endOfDirectoryView2 = getDataView(endOfDirectoryArray);
              }
            }
            if (endOfDirectoryArray.length < ZIP64_END_OF_CENTRAL_DIR_LENGTH || getUint32(endOfDirectoryView2, 0) != ZIP64_END_OF_CENTRAL_DIR_SIGNATURE) {
              throw new Error(ERR_EOCDR_LOCATOR_ZIP64_NOT_FOUND);
            }
            zip64EndOfDirectory = true;
            zip64EndOfDirectoryVersion2 = getBigUint64(endOfDirectoryView2, 4) > ZIP64_END_OF_CENTRAL_DIR_LENGTH - 12;
            if (zip64EndOfDirectoryVersion2) {
              const extensibleDataLength = Math.min(
                getBigUint64(endOfDirectoryView2, 4) - (ZIP64_END_OF_CENTRAL_DIR_LENGTH - 12),
                reader.size - directoryDataOffset - ZIP64_END_OF_CENTRAL_DIR_LENGTH
              );
              if (extensibleDataLength > 0) {
                zip64EndOfDirectoryLength += extensibleDataLength;
                const rawExtensibleData = await readUint8Array(reader, directoryDataOffset + ZIP64_END_OF_CENTRAL_DIR_LENGTH, extensibleDataLength);
                directoryEncryptionInfo = getDirectoryEncryptionInfo(rawExtensibleData);
              }
            }
            if (lastDiskNumber == MAX_16_BITS) {
              lastDiskNumber = getUint32(endOfDirectoryView2, 16);
            } else if (lastDiskNumber != getUint32(endOfDirectoryView2, 16)) {
              reportAmbiguity(checkAmbiguity, warnings, WARNING_MISMATCHED_ZIP64_END_OF_CENTRAL_DIRECTORY);
            }
            if (diskNumber == MAX_16_BITS) {
              diskNumber = getUint32(endOfDirectoryView2, 20);
            } else if (diskNumber != getUint32(endOfDirectoryView2, 20)) {
              reportAmbiguity(checkAmbiguity, warnings, WARNING_MISMATCHED_ZIP64_END_OF_CENTRAL_DIRECTORY);
            }
            if (filesLength == MAX_16_BITS) {
              filesLength = getBigUint64(endOfDirectoryView2, 32);
            } else if (filesLength != getBigUint64(endOfDirectoryView2, 32)) {
              reportAmbiguity(checkAmbiguity, warnings, WARNING_MISMATCHED_ZIP64_END_OF_CENTRAL_DIRECTORY);
            }
            if (directoryDataLength == MAX_32_BITS) {
              directoryDataLength = getBigUint64(endOfDirectoryView2, 40);
            } else if (directoryDataLength != getBigUint64(endOfDirectoryView2, 40)) {
              reportAmbiguity(checkAmbiguity, warnings, WARNING_MISMATCHED_ZIP64_END_OF_CENTRAL_DIRECTORY);
            }
            directoryDataOffset = getDiskOffset(reader, diskNumber) + getBigUint64(endOfDirectoryView2, 48) + prependedDataLength;
          } else if (directoryDataOffset == MAX_32_BITS || directoryDataLength == MAX_32_BITS || diskNumber == MAX_16_BITS) {
            throw new Error(ERR_EOCDR_LOCATOR_ZIP64_NOT_FOUND);
          }
        }
        let declaredDirectoryDataLength = directoryDataLength;
        const centralDirectoryEndOffset = endOfDirectoryInfo.offset - (zip64EndOfDirectory ? zip64EndOfDirectoryLength + ZIP64_END_OF_CENTRAL_DIR_LOCATOR_LENGTH : 0);
        if (expectedLastDiskNumber != lastDiskNumber) {
          throw new Error(ERR_SPLIT_ZIP_FILE);
        }
        if (directoryDataOffset < 0) {
          throw new Error(ERR_BAD_FORMAT);
        }
        let offset = 0;
        let directoryArray = directoryDataOffset < reader.size ? await readUint8Array(reader, directoryDataOffset, directoryDataLength) : EMPTY_UINT8_ARRAY;
        let directoryView = getDataView(directoryArray);
        if (directoryDataLength) {
          let expectedDirectoryDataOffset = centralDirectoryEndOffset - directoryDataLength;
          if (directoryDataOffset != expectedDirectoryDataOffset && diskNumber == lastDiskNumber) {
            const storedPointsAtDirectory = directoryArray.length >= 4 && (getUint32(directoryView, offset) == CENTRAL_FILE_HEADER_SIGNATURE || Boolean(directoryEncryptionInfo && directoryEncryptionInfo.compressedSize) || detectEncryptedCentralDirectory(directoryView));
            if (!storedPointsAtDirectory && expectedDirectoryDataOffset < 0) {
              throw new Error(ERR_BAD_FORMAT);
            }
            let reconcile = !storedPointsAtDirectory;
            if (expectedDirectoryDataOffset >= 0 && expectedDirectoryDataOffset + 4 <= reader.size) {
              let expectedPointsAtDirectory = await pointsAtDirectory(reader, expectedDirectoryDataOffset);
              if (!expectedPointsAtDirectory) {
                const signatureRecordOffset = await findDigitalSignatureRecordOffset(reader, centralDirectoryEndOffset);
                const signedDirectoryDataOffset = signatureRecordOffset - directoryDataLength;
                if (signatureRecordOffset !== UNDEFINED_VALUE && signedDirectoryDataOffset >= 0 && await pointsAtDirectory(reader, signedDirectoryDataOffset)) {
                  expectedDirectoryDataOffset = signedDirectoryDataOffset;
                  expectedPointsAtDirectory = true;
                }
              }
              if (storedPointsAtDirectory) {
                reconcile = expectedPointsAtDirectory;
              }
            }
            if (reconcile && expectedDirectoryDataOffset != directoryDataOffset) {
              const originalDirectoryDataOffset = directoryDataOffset;
              directoryDataOffset = expectedDirectoryDataOffset;
              directoryArray = await readUint8Array(reader, directoryDataOffset, directoryDataLength);
              directoryView = getDataView(directoryArray);
              const offsetDelta = directoryDataOffset - originalDirectoryDataOffset;
              const { localHeaderFound, shiftedLocalHeaderFound } = await probeLocalHeaders(reader, directoryArray, directoryView, offsetDelta);
              if (offsetDelta > 0 && !(localHeaderFound && !shiftedLocalHeaderFound)) {
                prependedDataLength += offsetDelta;
                prependedCentralDirectory = storedPointsAtDirectory;
              } else {
                reportAmbiguity(checkAmbiguity, warnings, WARNING_MISMATCHED_CENTRAL_DIRECTORY_OFFSET);
                if (offsetDelta < 0 && !localHeaderFound && shiftedLocalHeaderFound) {
                  prependedDataLength += offsetDelta;
                }
              }
            }
          }
          if (directoryArray.length < 4) {
            throw new Error(ERR_BAD_FORMAT);
          }
        } else if (!filesLength && directoryDataOffset < centralDirectoryEndOffset && diskNumber == lastDiskNumber) {
          prependedDataLength += centralDirectoryEndOffset - directoryDataOffset;
          directoryDataOffset = centralDirectoryEndOffset;
        }
        const expectedDirectoryDataLength = centralDirectoryEndOffset - directoryDataOffset;
        if (directoryDataLength != expectedDirectoryDataLength && expectedDirectoryDataLength >= 0 && diskNumber == lastDiskNumber) {
          directoryDataLength = expectedDirectoryDataLength;
          directoryArray = await readUint8Array(reader, directoryDataOffset, directoryDataLength);
          directoryView = getDataView(directoryArray);
        }
        if (directoryDataOffset < 0 || directoryDataOffset >= reader.size) {
          throw new Error(ERR_BAD_FORMAT);
        }
        zipReader.directoryOffset = directoryDataOffset;
        zipReader.directoryLength = declaredDirectoryDataLength;
        const decryptCentralDirectory = getFunctionOptionValue(zipReader, options, OPTION_DECRYPT_CENTRAL_DIRECTORY);
        let decryptedDirectory, dataAfterEncryptedDirectory;
        if (decryptCentralDirectory && filesLength && directoryArray.length >= 4 && getUint32(directoryView, 0) != CENTRAL_FILE_HEADER_SIGNATURE && (zip64EndOfDirectoryVersion2 || detectEncryptedCentralDirectory(directoryView))) {
          const encryptedDirectoryDataLength = getEncryptedDirectoryDataLength(directoryEncryptionInfo, declaredDirectoryDataLength, directoryArray.length);
          dataAfterEncryptedDirectory = directoryArray.subarray(encryptedDirectoryDataLength);
          directoryArray = await decryptCentralDirectory(directoryArray.subarray(0, encryptedDirectoryDataLength), directoryEncryptionInfo);
          directoryView = getDataView(directoryArray);
          declaredDirectoryDataLength = directoryArray.length;
          decryptedDirectory = true;
        }
        if (directoryEncryptionInfo && !decryptedDirectory && (directoryArray.length < 4 || getUint32(directoryView, 0) == CENTRAL_FILE_HEADER_SIGNATURE)) {
          addWarning(warnings, WARNING_UNKNOWN_ZIP64_EXTENSIBLE_DATA);
        }
        startOffset = directoryDataOffset;
        const filenameEncoding = getOptionValue(zipReader, options, OPTION_FILENAME_ENCODING);
        const commentEncoding = getOptionValue(zipReader, options, OPTION_COMMENT_ENCODING);
        const filenames = /* @__PURE__ */ new Set();
        let duplicateFilename;
        let previousEntryPosition = -Infinity;
        const recoverWrappedFilesLength = !checkAmbiguity && !zip64EndOfDirectory;
        if (!filesLength && recoverWrappedFilesLength) {
          filesLength = getWrappedFilesLength(directoryView, directoryArray, offset);
          if (filesLength) {
            addWarning(warnings, WARNING_WRAPPED_ENTRIES_COUNT);
          }
        }
        const entryOptions = Object.assign({}, zipReader.options, options, { [OPTION_STRICTNESS]: strictness });
        delete entryOptions[OPTION_CHECK_AMBIGUITY];
        for (let indexFile = 0; indexFile < filesLength; indexFile++) {
          const fileEntry = new ZipEntry(reader, entryOptions);
          if (offset + CENTRAL_FILE_HEADER_LENGTH > directoryArray.length || getUint32(directoryView, offset) != CENTRAL_FILE_HEADER_SIGNATURE) {
            if (indexFile == 0 && !decryptedDirectory && (zip64EndOfDirectoryVersion2 || detectEncryptedCentralDirectory(directoryView))) {
              throw new Error(ERR_ENCRYPTED_CENTRAL_DIRECTORY);
            }
            throw new Error(ERR_CENTRAL_DIRECTORY_NOT_FOUND);
          }
          readCommonHeader(fileEntry, directoryView, offset + 6);
          const languageEncodingFlag = Boolean(fileEntry.bitFlag.languageEncodingFlag);
          const filenameOffset = offset + CENTRAL_FILE_HEADER_LENGTH;
          const extraFieldOffset = filenameOffset + fileEntry.filenameLength;
          const commentOffset2 = extraFieldOffset + fileEntry.extraFieldLength;
          const versionMadeBy = getUint16(directoryView, offset + 4);
          const msDosCompatible = versionMadeBy >> 8 == 0;
          const unixCompatible = versionMadeBy >> 8 == 3;
          const commentLength2 = getUint16(directoryView, offset + 32);
          const endOffset = commentOffset2 + commentLength2;
          const rawEntryData = new Uint8Array(directoryArray.subarray(filenameOffset, endOffset));
          const rawFilename = rawEntryData.subarray(0, fileEntry.filenameLength);
          const rawComment = rawEntryData.subarray(fileEntry.filenameLength + fileEntry.extraFieldLength);
          const filenameUTF8 = languageEncodingFlag || !filenameEncoding && isUTF8Text(rawFilename);
          const commentUTF8 = languageEncodingFlag || !commentEncoding && isUTF8Text(rawComment);
          const externalFileAttributes = getUint32(directoryView, offset + 38);
          const msdosAttributesRaw = externalFileAttributes & MAX_8_BITS;
          const msdosAttributes = {
            readOnly: Boolean(msdosAttributesRaw & FILE_ATTR_MSDOS_READONLY_MASK),
            hidden: Boolean(msdosAttributesRaw & FILE_ATTR_MSDOS_HIDDEN_MASK),
            system: Boolean(msdosAttributesRaw & FILE_ATTR_MSDOS_SYSTEM_MASK),
            directory: Boolean(msdosAttributesRaw & FILE_ATTR_MSDOS_DIR_MASK),
            archive: Boolean(msdosAttributesRaw & FILE_ATTR_MSDOS_ARCHIVE_MASK)
          };
          const offsetFileEntry = getUint32(directoryView, offset + 42);
          const decode2 = getFunctionOptionValue(zipReader, options, OPTION_DECODE_TEXT) || decodeText;
          const rawFilenameEncoding = filenameUTF8 ? CHARSET_UTF8 : filenameEncoding || CHARSET_CP437;
          const rawCommentEncoding = commentUTF8 ? CHARSET_UTF8 : commentEncoding || CHARSET_CP437;
          let filename = decode2(rawFilename, rawFilenameEncoding, TEXT_TYPE_FILENAME);
          if (filename === UNDEFINED_VALUE) {
            filename = decodeText(rawFilename, rawFilenameEncoding);
          }
          let comment = decode2(rawComment, rawCommentEncoding, TEXT_TYPE_COMMENT);
          if (comment === UNDEFINED_VALUE) {
            comment = decodeText(rawComment, rawCommentEncoding);
          }
          Object.assign(fileEntry, {
            index: indexFile,
            decryptedDirectory,
            versionMadeBy,
            msDosCompatible,
            zip64: false,
            compressedSize: 0,
            uncompressedSize: 0,
            commentLength: commentLength2,
            offset: offsetFileEntry,
            diskNumberStart: getUint16(directoryView, offset + 34),
            internalFileAttributes: getUint16(directoryView, offset + 36),
            externalFileAttributes,
            msdosAttributesRaw,
            msdosAttributes,
            rawFilename,
            filenameUTF8,
            commentUTF8,
            rawExtraField: rawEntryData.subarray(fileEntry.filenameLength, fileEntry.filenameLength + fileEntry.extraFieldLength),
            rawComment,
            filename,
            comment
          });
          let malformedExtraField;
          try {
            malformedExtraField = readCommonFooter(fileEntry, fileEntry, directoryView, offset + 6);
          } catch (error) {
            if (checkAmbiguity || error.message != ERR_EXTRAFIELD_ZIP64_NOT_FOUND) {
              throw error;
            }
            fileEntry.zip64ExtraFieldMissing = true;
            addWarning(warnings, WARNING_MISSING_ZIP64_EXTRA_FIELD, fileEntry.filename);
          }
          filename = fileEntry.filename;
          if (normalizeFilename) {
            const normalizedFilename = normalizeFilename(filename);
            if (normalizedFilename !== UNDEFINED_VALUE) {
              filename = fileEntry.filename = normalizedFilename;
            }
          }
          if (isUnsafeFilename(filename, filenameValidation)) {
            const error = new Error(ERR_UNSAFE_FILENAME);
            error.filename = filename;
            throw error;
          }
          if (malformedExtraField) {
            addWarning(warnings, WARNING_MALFORMED_EXTRA_FIELD, filename);
          }
          if (fileEntry.zip64ExtraFieldMissing && fileEntry.offset == MAX_32_BITS) {
            startOffset = 0;
          } else {
            fileEntry.offset += prependedDataLength;
            const entryPosition = getDiskOffset(reader, fileEntry.diskNumberStart) + fileEntry.offset;
            startOffset = Math.min(entryPosition, startOffset);
            if (entryPosition < previousEntryPosition) {
              addWarning(warnings, WARNING_UNSORTED_CENTRAL_DIRECTORY, filename);
            }
            previousEntryPosition = entryPosition;
          }
          if ((fileEntry.version & MAX_8_BITS) > MAX_KNOWN_VERSION) {
            addWarning(warnings, WARNING_UNKNOWN_VERSION, filename);
          }
          if ((fileEntry.rawBitFlag & BITFLAG_COMPRESSED_PATCHED_DATA) == BITFLAG_COMPRESSED_PATCHED_DATA) {
            addWarning(warnings, WARNING_COMPRESSED_PATCHED_DATA, filename);
          }
          if (filenames.has(fileEntry.filename)) {
            duplicateFilename = true;
          }
          filenames.add(fileEntry.filename);
          const unixExternalUpper = fileEntry.externalFileAttributes >> 16 & MAX_16_BITS;
          if (fileEntry.unixMode === UNDEFINED_VALUE && (unixExternalUpper & (FILE_ATTR_UNIX_DEFAULT_MASK | FILE_ATTR_UNIX_EXECUTABLE_MASK | FILE_ATTR_UNIX_TYPE_DIR)) != 0) {
            fileEntry.unixMode = unixExternalUpper;
          }
          const setuid = Boolean(fileEntry.unixMode & FILE_ATTR_UNIX_SETUID_MASK);
          const setgid = Boolean(fileEntry.unixMode & FILE_ATTR_UNIX_SETGID_MASK);
          const sticky = Boolean(fileEntry.unixMode & FILE_ATTR_UNIX_STICKY_MASK);
          const unixType = fileEntry.unixMode === UNDEFINED_VALUE ? unixExternalUpper : fileEntry.unixMode;
          const symlink = (unixType & FILE_ATTR_UNIX_TYPE_MASK) == FILE_ATTR_UNIX_TYPE_SYMLINK;
          const modeIsDir = fileEntry.unixMode !== UNDEFINED_VALUE && (fileEntry.unixMode & FILE_ATTR_UNIX_TYPE_MASK) == FILE_ATTR_UNIX_TYPE_DIR;
          const upperIsDir = (unixExternalUpper & FILE_ATTR_UNIX_TYPE_MASK) == FILE_ATTR_UNIX_TYPE_DIR;
          const directory = modeIsDir || upperIsDir || msDosCompatible && msdosAttributes.directory || fileEntry.filename.endsWith(DIRECTORY_SIGNATURE);
          const executable = !symlink && !directory && (fileEntry.unixMode !== UNDEFINED_VALUE ? (fileEntry.unixMode & FILE_ATTR_UNIX_EXECUTABLE_MASK) != 0 : unixCompatible && (unixExternalUpper & FILE_ATTR_UNIX_EXECUTABLE_MASK) != 0);
          Object.assign(fileEntry, {
            setuid,
            setgid,
            sticky,
            symlink,
            unixExternalUpper,
            executable,
            directory,
            zipCrypto: fileEntry.encrypted && !fileEntry.extraFieldAES
          });
          const entry = new Entry(fileEntry);
          if (fileEntry.zip64ExtraFieldMissing) {
            zipReader.entriesMissingZip64ExtraField.add(entry);
          }
          entry.getData = (writer, options2) => fileEntry.getData(writer, entry, zipReader, options2);
          entry.arrayBuffer = async (options2) => {
            const writer = new TransformStream();
            const arrayBufferPromise = streamToBlob(writer.readable).then((blob) => blob.arrayBuffer());
            arrayBufferPromise.catch(() => {
            });
            await fileEntry.getData(
              writer,
              entry,
              zipReader,
              Object.assign({}, options2, { preventClose: false })
            );
            return arrayBufferPromise;
          };
          offset = endOffset;
          if (indexFile == filesLength - 1 && recoverWrappedFilesLength) {
            const wrappedFilesLength = getWrappedFilesLength(directoryView, directoryArray, offset);
            if (wrappedFilesLength) {
              filesLength += wrappedFilesLength;
              addWarning(warnings, WARNING_WRAPPED_ENTRIES_COUNT);
            }
          }
          const { onprogress } = options;
          if (onprogress) {
            try {
              await onprogress(indexFile + 1, filesLength, new Entry(fileEntry));
            } catch {
            }
          }
          yield entry;
        }
        let offsetAfterSignature = offset;
        let digitalSignature = readDigitalSignature(directoryArray.subarray(offset)) || (decryptedDirectory ? readDigitalSignature(dataAfterEncryptedDirectory) : UNDEFINED_VALUE);
        if (!digitalSignature && !decryptedDirectory) {
          const signatureRecordOffset = directoryDataOffset + offset;
          const signatureRecordLength = Math.min(centralDirectoryEndOffset - signatureRecordOffset, 6 + MAX_16_BITS);
          if (signatureRecordLength >= 6) {
            digitalSignature = readDigitalSignature(await readUint8Array(reader, signatureRecordOffset, signatureRecordLength));
          }
        }
        if (digitalSignature) {
          zipReader.digitalSignature = digitalSignature;
          offsetAfterSignature = offset + 6 + digitalSignature.length;
        }
        if (offset != declaredDirectoryDataLength && offsetAfterSignature != declaredDirectoryDataLength || !decryptedDirectory && offset != directoryDataLength && offsetAfterSignature != directoryDataLength) {
          reportAmbiguity(checkAmbiguity, warnings, WARNING_TRAILING_CENTRAL_DIRECTORY_DATA);
        }
        if (duplicateFilename) {
          reportAmbiguity(checkAmbiguity, warnings, WARNING_DUPLICATE_FILENAME);
        }
        const extractPrependedData = getOptionValue(zipReader, options, OPTION_EXTRACT_PREPENDED_DATA);
        const extractAppendedData = getOptionValue(zipReader, options, OPTION_EXTRACT_APPENDED_DATA);
        const splitZipSignatureLength = (checkAmbiguity || extractPrependedData) && filesLength && startOffset == SPLIT_ZIP_FILE_SIGNATURE_LENGTH && await startsWithSplitZipMarker(reader) ? SPLIT_ZIP_FILE_SIGNATURE_LENGTH : 0;
        if (checkAmbiguity && (prependedDataLength > 0 || filesLength && startOffset > splitZipSignatureLength)) {
          throwAmbiguousArchive(WARNING_PREPENDED_DATA);
        }
        if (prependedDataLength > 0 || filesLength && startOffset > SPLIT_ZIP_FILE_SIGNATURE_LENGTH) {
          addWarning(warnings, WARNING_PREPENDED_DATA);
        }
        if (prependedCentralDirectory) {
          addWarning(warnings, WARNING_PREPENDED_CENTRAL_DIRECTORY);
        }
        if (extractPrependedData) {
          zipReader.prependedData = startOffset > splitZipSignatureLength ? await readUint8Array(reader, splitZipSignatureLength, startOffset - splitZipSignatureLength) : EMPTY_UINT8_ARRAY;
        }
        zipReader.comment = commentLength ? await readUint8Array(reader, commentOffset + END_OF_CENTRAL_DIR_LENGTH, commentLength) : EMPTY_UINT8_ARRAY;
        if (extractAppendedData) {
          zipReader.appendedData = appendedDataOffset < reader.size ? await readUint8Array(reader, appendedDataOffset, reader.size - appendedDataOffset) : EMPTY_UINT8_ARRAY;
        }
        return true;
      }
      async getEntries(options = {}) {
        const entries = [];
        for await (const entry of this.getEntriesGenerator(options)) {
          entries.push(entry);
        }
        return entries;
      }
      async close() {
        const { reader } = this;
        if (!reader.readUint8Array && reader.readable && !reader.readable.locked) {
          await reader.readable.cancel();
        }
      }
      [SYMBOL_ASYNC_DISPOSE]() {
        return this.close();
      }
    };
    ZipReaderStream = class {
      constructor(options = {}) {
        let sourceController;
        const { readable, writable } = new TransformStream({
          start(controller) {
            sourceController = controller;
          }
        });
        const zipReader = new ZipReader(readable, options);
        const gen = zipReader.getEntriesGenerator();
        const pendingEntries2 = /* @__PURE__ */ new Set();
        this.readable = new ReadableStream({
          async pull(controller) {
            const { done, value } = await gen.next();
            if (done)
              return controller.close();
            const entryStream = createEntryStream(value, pendingEntries2);
            const chunk = {
              ...value,
              readable: entryStream.readable
            };
            delete chunk.getData;
            Object.defineProperties(chunk, {
              localDirectory: {
                get: () => value.localDirectory,
                enumerable: true
              },
              warnings: {
                get: () => value.warnings,
                enumerable: true
              }
            });
            controller.enqueue(chunk);
          },
          async cancel(reason) {
            const entryStreams = Array.from(pendingEntries2);
            pendingEntries2.clear();
            sourceController.error(reason);
            await Promise.allSettled(entryStreams.map((entryStream) => entryStream.cancel(reason)));
            await Promise.allSettled([gen.return(), zipReader.close()]);
          }
        });
        this.writable = writable;
      }
    };
    ZipEntry = class {
      constructor(reader, options) {
        Object.assign(this, {
          reader,
          options
        });
      }
      async getData(writer, fileEntry, zipReader, options = {}) {
        const zipEntry = this;
        const { readRanges, directoryOffset } = zipReader;
        if (zipEntry.zip64ExtraFieldMissing) {
          throw new Error(ERR_EXTRAFIELD_ZIP64_NOT_FOUND);
        }
        const config2 = getConfiguration();
        const {
          reader,
          index,
          offset,
          diskNumberStart,
          extraFieldAES,
          extraFieldZip64,
          compressionMethod,
          bitFlag,
          rawBitFlag,
          crc32: crc322,
          rawLastModDate,
          uncompressedSize,
          compressedSize
        } = zipEntry;
        const {
          dataDescriptor
        } = bitFlag;
        const localDirectory = fileEntry.localDirectory = {};
        const warnings = fileEntry.warnings = [];
        const localHeaderOffset = getDiskOffset(reader, diskNumberStart) + offset;
        const dataArray = await readUint8Array(reader, localHeaderOffset, HEADER_SIZE);
        const dataView = getDataView(dataArray);
        let password = getOptionValue(zipEntry, options, OPTION_PASSWORD);
        let rawPassword = getOptionValue(zipEntry, options, OPTION_RAW_PASSWORD);
        const passThrough = checkPassThroughOption(getOptionValue(zipEntry, options, OPTION_PASS_THROUGH));
        const passThroughCompression = Boolean(passThrough);
        const passThroughEncryption = passThrough === true;
        checkPasswordOption(password, rawPassword);
        password = password && password.length ? password : UNDEFINED_VALUE;
        rawPassword = rawPassword && rawPassword.length ? rawPassword : UNDEFINED_VALUE;
        if (extraFieldAES) {
          if (extraFieldAES.originalCompressionMethod != COMPRESSION_METHOD_AES) {
            throw new Error(ERR_UNSUPPORTED_COMPRESSION);
          }
        }
        if (dataArray.length < HEADER_SIZE || getUint32(dataView, 0) != LOCAL_FILE_HEADER_SIGNATURE) {
          throw new Error(ERR_LOCAL_FILE_HEADER_NOT_FOUND);
        }
        readCommonHeader(localDirectory, dataView, 4);
        const {
          extraFieldLength,
          filenameLength
        } = localDirectory;
        const dataOffset = localDirectory.dataOffset = localHeaderOffset + HEADER_SIZE + filenameLength + extraFieldLength;
        const checkLocalDirectoryOption = getOptionValue(zipEntry, options, OPTION_CHECK_LOCAL_DIRECTORY);
        const entryStrictness = getStrictness(options, zipEntry.options);
        const checkLocalDirectory = getCheckLocalDirectory(checkLocalDirectoryOption, entryStrictness);
        const checkLocalFilenameOption = getOptionValue(zipEntry, options, OPTION_CHECK_LOCAL_FILENAME);
        const checkLocalFilename = getCheckLocalFilename(
          checkLocalFilenameOption === UNDEFINED_VALUE ? checkLocalDirectoryOption : checkLocalFilenameOption,
          entryStrictness
        );
        let rawLocalFilename = EMPTY_UINT8_ARRAY;
        if (checkLocalFilename && (filenameLength || extraFieldLength)) {
          const trailingDataArray = await readUint8Array(reader, localHeaderOffset + HEADER_SIZE, filenameLength + extraFieldLength);
          rawLocalFilename = trailingDataArray.subarray(0, filenameLength);
          localDirectory.rawExtraField = trailingDataArray.subarray(filenameLength);
        } else {
          localDirectory.rawExtraField = extraFieldLength ? await readUint8Array(reader, localHeaderOffset + HEADER_SIZE + filenameLength, extraFieldLength) : EMPTY_UINT8_ARRAY;
        }
        if (checkLocalFilename) {
          localDirectory.rawFilename = rawLocalFilename;
        }
        if (readCommonFooter(zipEntry, localDirectory, dataView, 4, true)) {
          addWarning(warnings, WARNING_MALFORMED_EXTRA_FIELD);
        }
        validateLocalDirectory(zipEntry, localDirectory, rawLocalFilename, checkLocalFilename, checkLocalDirectory ? UNDEFINED_VALUE : warnings);
        const { lastAccessDate, creationDate, uid, gid } = localDirectory;
        if (lastAccessDate && fileEntry.lastAccessDate === UNDEFINED_VALUE) {
          fileEntry.lastAccessDate = lastAccessDate;
        }
        if (creationDate && fileEntry.creationDate === UNDEFINED_VALUE) {
          fileEntry.creationDate = creationDate;
        }
        if (uid !== UNDEFINED_VALUE && fileEntry.uid === UNDEFINED_VALUE) {
          fileEntry.uid = uid;
        }
        if (gid !== UNDEFINED_VALUE && fileEntry.gid === UNDEFINED_VALUE) {
          fileEntry.gid = gid;
        }
        const checkPasswordOnly = getOptionValue(zipEntry, options, OPTION_CHECK_PASSWORD_ONLY);
        const encrypted = zipEntry.encrypted && (!passThroughEncryption || checkPasswordOnly);
        const zipCrypto = encrypted && !extraFieldAES;
        if (!passThroughEncryption) {
          fileEntry.zipCrypto = zipCrypto;
        }
        if (encrypted && (zipEntry.rawBitFlag & BITFLAG_STRONG_ENCRYPTION) == BITFLAG_STRONG_ENCRYPTION) {
          throw new Error(ERR_UNSUPPORTED_ENCRYPTION);
        }
        const registeredCodec = passThroughCompression ? UNDEFINED_VALUE : getRegisteredCodec(compressionMethod);
        if (compressionMethod != COMPRESSION_METHOD_STORE && compressionMethod != COMPRESSION_METHOD_DEFLATE && compressionMethod != COMPRESSION_METHOD_DEFLATE_64 && !registeredCodec && !passThroughCompression) {
          throw new Error(ERR_UNSUPPORTED_COMPRESSION);
        }
        if (encrypted) {
          if (!zipCrypto && (extraFieldAES.strength < 1 || extraFieldAES.strength > 3)) {
            throw new Error(ERR_UNSUPPORTED_ENCRYPTION);
          } else if (!password && !rawPassword) {
            throw new Error(ERR_ENCRYPTED);
          }
        }
        if (dataOffset + compressedSize > Math.min(reader.size, directoryOffset)) {
          throw new Error(ERR_ENTRY_DATA_OUT_OF_BOUNDS);
        }
        const size = compressedSize;
        const signal = checkSignalOption(getOptionValue(zipEntry, options, OPTION_SIGNAL));
        throwIfAborted(signal);
        let checkOverlappingEntry = getOptionValue(zipEntry, options, OPTION_CHECK_OVERLAPPING_ENTRY);
        const checkOverlappingEntryOnly = getOptionValue(zipEntry, options, OPTION_CHECK_OVERLAPPING_ENTRY_ONLY);
        if (checkOverlappingEntryOnly) {
          checkOverlappingEntry = true;
        }
        const { onstart, onprogress, onend } = options;
        const compressed = compressionMethod != COMPRESSION_METHOD_STORE && !passThroughCompression;
        const outputSize = passThroughCompression ? compressedSize - getEncryptionOverhead(encrypted, zipCrypto, extraFieldAES && extraFieldAES.strength) : uncompressedSize;
        const deflate64 = compressionMethod == COMPRESSION_METHOD_DEFLATE_64;
        let useCompressionStream = getOptionValue(zipEntry, options, OPTION_USE_COMPRESSION_STREAM);
        if (deflate64) {
          useCompressionStream = false;
        }
        const checkCrc32Option = getOptionValue(zipEntry, options, OPTION_CHECK_CRC32);
        const checkCrc32 = (checkCrc32Option === UNDEFINED_VALUE ? getOptionValue(zipEntry, options, OPTION_CHECK_SIGNATURE) : checkCrc32Option) && !passThroughCompression && (!encrypted || zipCrypto || extraFieldAES && extraFieldAES.vendorVersion == VENDOR_VERSION_AE_1);
        const workerOptions = {
          options: {
            codecType: CODEC_INFLATE,
            password,
            rawPassword,
            zipCrypto,
            encryptionStrength: extraFieldAES && extraFieldAES.strength,
            checkCrc32,
            checkAuthenticationCode: getOptionValue(zipEntry, options, OPTION_CHECK_AUTHENTICATION_CODE),
            passwordVerification: zipCrypto && (dataDescriptor ? rawLastModDate >>> 8 & MAX_8_BITS : crc322 >>> 24 & MAX_8_BITS),
            outputSize,
            crc32: crc322,
            compressed,
            encrypted,
            useWebWorkers: getOptionValue(zipEntry, options, OPTION_USE_WEB_WORKERS),
            useCompressionStream,
            deflate64,
            format: registeredCodec ? registeredCodec.format : UNDEFINED_VALUE,
            codecURI: registeredCodec ? registeredCodec.codecURI : UNDEFINED_VALUE,
            compressionMethod,
            rawBitFlag,
            checkPasswordOnly
          },
          config: config2,
          streamOptions: { signal, size, onstart, onprogress, onend }
        };
        if (checkOverlappingEntry) {
          await detectOverlappingEntry({
            reader,
            fileEntry,
            index,
            offset: localHeaderOffset,
            crc32: crc322,
            compressedSize,
            uncompressedSize,
            dataOffset,
            dataDescriptor: dataDescriptor || localDirectory.bitFlag.dataDescriptor,
            extraFieldZip64: extraFieldZip64 || localDirectory.extraFieldZip64,
            readRanges
          });
          validateDataDescriptor(zipEntry, localDirectory, checkLocalDirectory ? UNDEFINED_VALUE : warnings);
        }
        let writable, abortError, aborted;
        try {
          if (!checkOverlappingEntryOnly) {
            if (checkPasswordOnly) {
              writer = new WritableStream();
            }
            writer = new GenericWriter(writer);
            await initStream(writer, getDecodableOutputSize(outputSize, compressedSize, compressed));
            ({ writable } = writer);
            const readable = toCompatibleReadable(reader.createReadable({ offset: dataOffset, size }));
            const { outputSize: writtenSize } = await runWorker2({ readable, writable }, workerOptions);
            throwIfAborted(signal);
            if (writtenSize != outputSize) {
              throw Object.assign(new Error(ERR_INVALID_UNCOMPRESSED_SIZE), { outputSize: writtenSize });
            }
            writer.size += writtenSize;
          }
        } catch (error) {
          if (isErrorObject(error) && error.outputSize !== UNDEFINED_VALUE) {
            writer.size += error.outputSize;
          }
          if (!checkPasswordOnly || !isErrorObject(error) || error.message != ERR_ABORT_CHECK_PASSWORD) {
            abortError = error;
            aborted = true;
            throw error;
          }
        } finally {
          const preventClose = !ownsWritable(writer) && getOptionValue(zipEntry, options, OPTION_PREVENT_CLOSE);
          if (!preventClose && writable && !writable.locked) {
            const writableWriter = writable.getWriter();
            if (aborted) {
              try {
                await writableWriter.abort(abortError);
              } catch {
              }
            } else {
              await writableWriter.close();
            }
          }
        }
        return checkPasswordOnly || checkOverlappingEntryOnly ? UNDEFINED_VALUE : writer.getData ? writer.getData() : writable;
      }
    };
  }
});

// src/mcp/server.ts
import { constants as fsConstants, realpathSync } from "node:fs";
import { lstat, open, realpath } from "node:fs/promises";
import { basename, isAbsolute, relative, resolve, sep } from "node:path";
import process2 from "node:process";
import { fileURLToPath } from "node:url";

// src/core/crc32.ts
var CRC32_POLY = 3988292384;
var CRC32_TABLE = new Uint32Array(256);
for (let n3 = 0; n3 < 256; n3 += 1) {
  let c = n3;
  for (let k = 0; k < 8; k += 1) c = c & 1 ? (CRC32_POLY ^ c >>> 1) >>> 0 : c >>> 1;
  CRC32_TABLE[n3] = c >>> 0;
}
function crc32UpdateByte(crc, byte) {
  return (CRC32_TABLE[(crc ^ byte) & 255] ^ crc >>> 8) >>> 0;
}
function crc32UpdateBytes(crc, data) {
  let next = crc >>> 0;
  for (const byte of data) next = crc32UpdateByte(next, byte);
  return next;
}
function crc32(data) {
  return (crc32UpdateBytes(4294967295, data) ^ 4294967295) >>> 0;
}

// src/core/crack/sha256.ts
var K = new Uint32Array([
  1116352408,
  1899447441,
  3049323471,
  3921009573,
  961987163,
  1508970993,
  2453635748,
  2870763221,
  3624381080,
  310598401,
  607225278,
  1426881987,
  1925078388,
  2162078206,
  2614888103,
  3248222580,
  3835390401,
  4022224774,
  264347078,
  604807628,
  770255983,
  1249150122,
  1555081692,
  1996064986,
  2554220882,
  2821834349,
  2952996808,
  3210313671,
  3336571891,
  3584528711,
  113926993,
  338241895,
  666307205,
  773529912,
  1294757372,
  1396182291,
  1695183700,
  1986661051,
  2177026350,
  2456956037,
  2730485921,
  2820302411,
  3259730800,
  3345764771,
  3516065817,
  3600352804,
  4094571909,
  275423344,
  430227734,
  506948616,
  659060556,
  883997877,
  958139571,
  1322822218,
  1537002063,
  1747873779,
  1955562222,
  2024104815,
  2227730452,
  2361852424,
  2428436474,
  2756734187,
  3204031479,
  3329325298
]);
function rotr(x2, n3) {
  return x2 >>> n3 | x2 << 32 - n3;
}
var Sha256 = class {
  state = new Uint32Array([1779033703, 3144134277, 1013904242, 2773480762, 1359893119, 2600822924, 528734635, 1541459225]);
  block = new Uint8Array(64);
  blockLength = 0;
  totalBytes = 0;
  update(data) {
    this.totalBytes += data.length;
    let offset = 0;
    if (this.blockLength) {
      const take = Math.min(64 - this.blockLength, data.length);
      this.block.set(data.subarray(0, take), this.blockLength);
      this.blockLength += take;
      offset += take;
      if (this.blockLength === 64) {
        this.compress(this.block, 0);
        this.blockLength = 0;
      }
    }
    while (offset + 64 <= data.length) {
      this.compress(data, offset);
      offset += 64;
    }
    if (offset < data.length) {
      this.block.set(data.subarray(offset));
      this.blockLength = data.length - offset;
    }
  }
  digest() {
    const bitLow = this.totalBytes << 3 >>> 0;
    const bitHigh = Math.floor(this.totalBytes / 536870912) >>> 0;
    const finalLength = this.blockLength < 56 ? 64 : 128;
    const final = new Uint8Array(finalLength);
    final.set(this.block.subarray(0, this.blockLength));
    final[this.blockLength] = 128;
    const view = new DataView(final.buffer);
    view.setUint32(finalLength - 8, bitHigh, false);
    view.setUint32(finalLength - 4, bitLow, false);
    this.compress(final, 0);
    if (finalLength === 128) this.compress(final, 64);
    const out = new Uint8Array(32);
    const outView = new DataView(out.buffer);
    for (let i2 = 0; i2 < 8; i2 += 1) outView.setUint32(i2 * 4, this.state[i2], false);
    return out;
  }
  compress(data, offset) {
    const w = new Uint32Array(64);
    for (let i2 = 0; i2 < 16; i2 += 1) {
      const at = offset + i2 * 4;
      w[i2] = (data[at] << 24 | data[at + 1] << 16 | data[at + 2] << 8 | data[at + 3]) >>> 0;
    }
    for (let i2 = 16; i2 < 64; i2 += 1) {
      const s0 = rotr(w[i2 - 15], 7) ^ rotr(w[i2 - 15], 18) ^ w[i2 - 15] >>> 3;
      const s1 = rotr(w[i2 - 2], 17) ^ rotr(w[i2 - 2], 19) ^ w[i2 - 2] >>> 10;
      w[i2] = w[i2 - 16] + s0 + w[i2 - 7] + s1 >>> 0;
    }
    let [a, b2, c, d, e3, f2, g, h] = this.state;
    for (let i2 = 0; i2 < 64; i2 += 1) {
      const s1 = rotr(e3, 6) ^ rotr(e3, 11) ^ rotr(e3, 25);
      const ch = e3 & f2 ^ ~e3 & g;
      const t1 = h + s1 + ch + K[i2] + w[i2] >>> 0;
      const s0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = a & b2 ^ a & c ^ b2 & c;
      const t22 = s0 + maj >>> 0;
      h = g;
      g = f2;
      f2 = e3;
      e3 = d + t1 >>> 0;
      d = c;
      c = b2;
      b2 = a;
      a = t1 + t22 >>> 0;
    }
    this.state[0] = this.state[0] + a >>> 0;
    this.state[1] = this.state[1] + b2 >>> 0;
    this.state[2] = this.state[2] + c >>> 0;
    this.state[3] = this.state[3] + d >>> 0;
    this.state[4] = this.state[4] + e3 >>> 0;
    this.state[5] = this.state[5] + f2 >>> 0;
    this.state[6] = this.state[6] + g >>> 0;
    this.state[7] = this.state[7] + h >>> 0;
  }
};
function sha256(data) {
  const digest = new Sha256();
  digest.update(data);
  return digest.digest();
}
function hmacSha256Pure(key, message) {
  let effective = key;
  if (effective.length > 64) effective = sha256(effective);
  const inner = new Uint8Array(64);
  const outer = new Uint8Array(64);
  for (let i2 = 0; i2 < 64; i2 += 1) {
    const b2 = i2 < effective.length ? effective[i2] : 0;
    inner[i2] = b2 ^ 54;
    outer[i2] = b2 ^ 92;
  }
  const innerHash = new Sha256();
  innerHash.update(inner);
  innerHash.update(message);
  const outerHash = new Sha256();
  outerHash.update(outer);
  outerHash.update(innerHash.digest());
  return outerHash.digest();
}
function pbkdf2HmacSha256Pure(password, salt, iterations, derivedLength) {
  const blocks = Math.ceil(derivedLength / 32);
  const out = new Uint8Array(blocks * 32);
  const blockSalt = new Uint8Array(salt.length + 4);
  blockSalt.set(salt);
  const view = new DataView(blockSalt.buffer);
  for (let block = 1; block <= blocks; block += 1) {
    view.setUint32(salt.length, block, false);
    let u = hmacSha256Pure(password, blockSalt);
    const result = u.slice();
    for (let i2 = 1; i2 < iterations; i2 += 1) {
      u = hmacSha256Pure(password, u);
      for (let j = 0; j < 32; j += 1) result[j] ^= u[j];
    }
    out.set(result, (block - 1) * 32);
  }
  return out.slice(0, derivedLength);
}
function exactArrayBuffer(data) {
  return data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength);
}
async function pbkdf2HmacSha256(password, salt, iterations, derivedLength) {
  const cryptoApi = globalThis.crypto?.subtle ? globalThis.crypto : null;
  if (!cryptoApi) return pbkdf2HmacSha256Pure(password, salt, iterations, derivedLength);
  try {
    const key = await cryptoApi.subtle.importKey("raw", exactArrayBuffer(password), "PBKDF2", false, ["deriveBits"]);
    const bits3 = await cryptoApi.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: exactArrayBuffer(salt), iterations }, key, derivedLength * 8);
    return new Uint8Array(bits3);
  } catch {
    return pbkdf2HmacSha256Pure(password, salt, iterations, derivedLength);
  }
}

// src/core/rar5.ts
var Rar5InspectionError = class extends Error {
  constructor(message) {
    super(message);
    this.name = "Rar5InspectionError";
  }
};
var RAR5_SIG = [82, 97, 114, 33, 26, 7, 1, 0];
var RAR4_SIG = [82, 97, 114, 33, 26, 7, 0];
var MAX_HEADER_SIZE = 2 * 1024 * 1024;
var MAX_BLOCKS = 1e5;
var decoder = new TextDecoder();
async function slice(blob, start, size, what = "RAR5 \u533A\u5757") {
  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(size) || start < 0 || size < 0 || start + size > blob.size) {
    throw new Rar5InspectionError(`${what}\u8D85\u51FA\u6587\u4EF6\u8303\u56F4\uFF0CRAR5 \u6587\u4EF6\u53EF\u80FD\u5DF2\u635F\u574F\u3002`);
  }
  return new Uint8Array(await blob.slice(start, start + size).arrayBuffer());
}
function bytesMatch(data, sig) {
  return sig.every((byte, index) => data[index] === byte);
}
var Reader = class {
  pos = 0;
  data;
  limit;
  constructor(data, limit = data.length) {
    this.data = data;
    this.limit = limit;
  }
  ensure(count, what) {
    if (count < 0 || this.pos + count > this.limit) throw new Rar5InspectionError(`${what}\u4E0D\u5B8C\u6574\uFF0CRAR5 \u6587\u4EF6\u53EF\u80FD\u5DF2\u635F\u574F\u3002`);
  }
  byte(what) {
    this.ensure(1, what);
    return this.data[this.pos++];
  }
  uint32(what) {
    this.ensure(4, what);
    const v = new DataView(this.data.buffer, this.data.byteOffset + this.pos, 4).getUint32(0, true);
    this.pos += 4;
    return v;
  }
  bytes(count, what) {
    this.ensure(count, what);
    const out = this.data.subarray(this.pos, this.pos + count);
    this.pos += count;
    return out;
  }
  vint(what, maxBytes = 10) {
    let value = 0n;
    for (let i2 = 0; i2 < maxBytes; i2 += 1) {
      const b2 = this.byte(what);
      value |= BigInt(b2 & 127) << BigInt(i2 * 7);
      if ((b2 & 128) === 0) {
        if (value > BigInt(Number.MAX_SAFE_INTEGER)) throw new Rar5InspectionError(`${what}\u8D85\u8FC7\u5B89\u5168\u6574\u6570\u8303\u56F4\u3002`);
        return value;
      }
    }
    throw new Rar5InspectionError(`${what}\u7684\u53EF\u53D8\u957F\u6574\u6570\u8D85\u8FC7 10 \u5B57\u8282\u4E0A\u9650\u3002`);
  }
  number(what) {
    return Number(this.vint(what));
  }
};
async function readBlock(blob, offset) {
  if (offset >= blob.size) return null;
  const prefix = await slice(blob, offset, Math.min(32, blob.size - offset));
  const probe = new Reader(prefix);
  probe.uint32("RAR5 \u5757 CRC32");
  const sizeStart = probe.pos;
  const headerSize = probe.vint("RAR5 \u5757\u5927\u5C0F", 3);
  if (headerSize <= 0n || headerSize > BigInt(MAX_HEADER_SIZE)) throw new Rar5InspectionError("RAR5 \u5757\u5927\u5C0F\u65E0\u6548\u6216\u8D85\u8FC7 2 MiB \u4E0A\u9650\u3002");
  const sizeFieldLength = probe.pos - sizeStart;
  const total = 4 + sizeFieldLength + Number(headerSize);
  const raw = total === prefix.length ? prefix : await slice(blob, offset, total);
  const view = new DataView(raw.buffer, raw.byteOffset, raw.byteLength);
  const storedCrc = view.getUint32(0, true);
  if (crc32(raw.subarray(4)) !== storedCrc) throw new Rar5InspectionError("RAR5 \u5757 CRC32 \u6821\u9A8C\u5931\u8D25\uFF0C\u6587\u4EF6\u53EF\u80FD\u5DF2\u635F\u574F\u3002");
  const reader = new Reader(raw.subarray(4 + sizeFieldLength, total));
  const type = reader.number("RAR5 \u5757\u7C7B\u578B");
  const flags = reader.number("RAR5 \u5757\u6807\u5FD7");
  let extraSize = 0, dataSize = 0;
  if (flags & 1) extraSize = reader.number("RAR5 \u989D\u5916\u533A\u5927\u5C0F");
  if (flags & 2) dataSize = reader.number("RAR5 \u6570\u636E\u533A\u5927\u5C0F");
  const extraStart = reader.limit - extraSize;
  if (extraSize < 0 || extraSize > reader.limit || reader.pos > extraStart) throw new Rar5InspectionError("RAR5 \u989D\u5916\u533A\u5927\u5C0F\u65E0\u6548\u3002");
  const body = new Reader(reader.data, extraStart);
  body.pos = reader.pos;
  const extra = reader.data.subarray(extraStart, reader.limit);
  const headerEnd = offset + total;
  const nextOffset = headerEnd + dataSize;
  if (nextOffset > blob.size) throw new Rar5InspectionError("RAR5 \u6570\u636E\u533A\u8D85\u51FA\u6587\u4EF6\u8303\u56F4\u3002");
  return { offset, type, flags, dataSize, body, extra, headerEnd, nextOffset };
}
function parseEncryptionFields(reader, hasIv, what) {
  const version = reader.number(`${what}\u52A0\u5BC6\u7248\u672C`);
  if (version !== 0) throw new Rar5InspectionError(`${what}\u4F7F\u7528\u4E86\u4E0D\u652F\u6301\u7684\u52A0\u5BC6\u7248\u672C ${version}\u3002`);
  const flags = reader.number(`${what}\u52A0\u5BC6\u6807\u5FD7`);
  const kdfCount = reader.byte(`${what} KDF \u8BA1\u6570`);
  if (kdfCount === 0 || kdfCount > 31) throw new Rar5InspectionError(`RAR5 KDF \u8FED\u4EE3\u6307\u6570 ${kdfCount} \u65E0\u6548\uFF1Bhashcat 13000 \u4EC5\u652F\u6301 1 \u5230 31\u3002`);
  const salt = reader.bytes(16, `${what}\u76D0\u503C`).slice();
  const iv = hasIv ? reader.bytes(16, `${what} IV`).slice() : new Uint8Array(16);
  let hasPswCheck = (flags & 1) !== 0;
  let pswCheck = new Uint8Array(8);
  if (hasPswCheck) {
    pswCheck = reader.bytes(8, `${what}\u5BC6\u7801\u6821\u9A8C\u503C`).slice();
    const checksum = reader.uint32(`${what}\u5BC6\u7801\u6821\u9A8C\u548C`);
    const expected = sha256(pswCheck).subarray(0, 4);
    const actual = new Uint8Array(4);
    new DataView(actual.buffer).setUint32(0, checksum, true);
    for (let i2 = 0; i2 < 4; i2 += 1) if (expected[i2] !== actual[i2]) throw new Rar5InspectionError(`${what}\u5BC6\u7801\u6821\u9A8C\u503C\u7684 SHA-256 \u6821\u9A8C\u548C\u4E0D\u5339\u914D\u3002`);
    if (pswCheck.every((byte) => byte === 0)) hasPswCheck = false;
  }
  return { kind: "rar5", entryName: "", headerEncrypted: false, kdfCount, salt, iv, pswCheck, hasPswCheck };
}
function* extraRecords(data) {
  const reader = new Reader(data);
  while (reader.pos < reader.limit) {
    const size = reader.number("RAR5 \u989D\u5916\u8BB0\u5F55\u5927\u5C0F");
    const start = reader.pos;
    const type = reader.number("RAR5 \u989D\u5916\u8BB0\u5F55\u7C7B\u578B");
    const end = start + size;
    if (end > reader.limit) throw new Rar5InspectionError("RAR5 \u989D\u5916\u8BB0\u5F55\u5927\u5C0F\u65E0\u6548\u3002");
    yield { type, data: data.subarray(reader.pos, end) };
    reader.pos = end;
  }
}
function parseFileBlock(block) {
  const fileFlags = block.body.number("RAR5 \u6587\u4EF6\u6807\u5FD7");
  block.body.number("RAR5 \u89E3\u538B\u5927\u5C0F");
  block.body.number("RAR5 \u6587\u4EF6\u5C5E\u6027");
  if (fileFlags & 2) block.body.uint32("RAR5 \u4FEE\u6539\u65F6\u95F4");
  if (fileFlags & 4) block.body.uint32("RAR5 \u6570\u636E CRC32");
  block.body.number("RAR5 \u538B\u7F29\u4FE1\u606F");
  block.body.number("RAR5 \u5BBF\u4E3B\u7CFB\u7EDF");
  const nameLength = block.body.number("RAR5 \u6587\u4EF6\u540D\u957F\u5EA6");
  const name = decoder.decode(block.body.bytes(nameLength, "RAR5 \u6587\u4EF6\u540D"));
  let encrypted = false;
  let target = null;
  for (const record of extraRecords(block.extra)) {
    if (record.type !== 1) continue;
    const fields = parseEncryptionFields(new Reader(record.data), true, `\u6587\u4EF6\u300C${name}\u300D`);
    fields.entryName = name;
    fields.headerEncrypted = false;
    encrypted = true;
    target = fields;
  }
  return { name, directory: (fileFlags & 1) !== 0 || name.endsWith("/"), encrypted, target };
}
function preferCrackTarget(current, candidate) {
  if (!candidate) return current;
  if (!current) return candidate;
  if (!current.hasPswCheck && candidate.hasPswCheck) return candidate;
  return current;
}
function hashFor(target) {
  const hex3 = (b2) => [...b2].map((x2) => x2.toString(16).padStart(2, "0")).join("");
  return {
    format: "rar5",
    hashcatMode: 13e3,
    hashString: `$rar5$16$${hex3(target.salt)}$${target.kdfCount}$${hex3(target.iv)}$8$${hex3(target.pswCheck)}`,
    hashcatExportable: true,
    targetEntryName: target.entryName || "\u52A0\u5BC6\u5934\u90E8",
    targetEntrySize: 0,
    target
  };
}
async function inspectRar5(blob) {
  const sig = await slice(blob, 0, Math.min(8, blob.size), "RAR \u7B7E\u540D");
  if (bytesMatch(sig, RAR4_SIG)) throw new Rar5InspectionError("\u6682\u4E0D\u652F\u6301\u65E7\u7248 RAR3/RAR4 \u683C\u5F0F\uFF0C\u5F53\u524D\u4EC5\u652F\u6301 RAR5\u3002");
  if (!bytesMatch(sig, RAR5_SIG)) throw new Rar5InspectionError("\u6587\u4EF6\u4E0D\u662F\u6709\u6548\u7684 RAR5 \u683C\u5F0F\u3002");
  let offset = 8;
  const seenBlocks = { entries: 0, directories: 0, encryptedEntries: 0 };
  const seenTypes = /* @__PURE__ */ new Set();
  let target = null;
  let reason;
  for (let count = 0; count < MAX_BLOCKS && offset < blob.size; count += 1) {
    const block = await readBlock(blob, offset);
    if (!block) break;
    offset = block.nextOffset;
    if (block.type === 4) {
      const fields = parseEncryptionFields(block.body, false, "RAR5 \u5F52\u6863\u52A0\u5BC6\u5934");
      fields.headerEncrypted = true;
      fields.entryName = "\u52A0\u5BC6\u5F52\u6863\u5934";
      fields.iv = await slice(blob, block.headerEnd, 16, "RAR5 \u52A0\u5BC6\u5934 IV");
      target = preferCrackTarget(target, fields);
      seenBlocks.encryptedEntries += 1;
      seenTypes.add("RAR5 \u52A0\u5BC6\u5934\u90E8");
      break;
    }
    if (block.type === 2) {
      const file = parseFileBlock(block);
      if (file.directory) seenBlocks.directories += 1;
      else seenBlocks.entries += 1;
      if (file.encrypted) {
        seenBlocks.encryptedEntries += 1;
        seenTypes.add("RAR5 AES-256");
        target = preferCrackTarget(target, file.target);
      }
      continue;
    }
    if (block.type === 5) break;
  }
  if (offset > blob.size || seenBlocks.entries + seenBlocks.directories + seenBlocks.encryptedEntries === 0 && !target) {
    throw new Rar5InspectionError("RAR5 \u533A\u5757\u4E0D\u5B8C\u6574\u6216\u672A\u627E\u5230\u6709\u6548\u5757\u3002");
  }
  let hash = null;
  if (target?.hasPswCheck) {
    hash = hashFor(target);
    if (target.kdfCount > 20) reason = `RAR5 KDF \u8FED\u4EE3\u6307\u6570 ${target.kdfCount} \u8D85\u8FC7\u6D4F\u89C8\u5668\u5B89\u5168\u4E0A\u9650 20\uFF1B\u5DF2\u5BFC\u51FA hashcat 13000 \u54C8\u5E0C\uFF0C\u8BF7\u6539\u7528\u684C\u9762 Hashcat \u78B0\u649E\u3002`;
  } else if (target) {
    reason = "RAR5 \u52A0\u5BC6\u8BB0\u5F55\u7F3A\u5C11\u6709\u6548\u7684\u5BC6\u7801\u6821\u9A8C\u503C\uFF08\u6216\u6821\u9A8C\u503C\u4E3A\u5168\u96F6\u65E0\u6548\u6807\u8BB0\uFF09\uFF0C\u65E0\u6CD5\u53EF\u9760\u9A8C\u8BC1\u5019\u9009\u5BC6\u7801\u3002";
  }
  const encrypted = seenBlocks.encryptedEntries > 0;
  return {
    archiveFormat: "rar5",
    entries: seenBlocks.entries,
    directories: seenBlocks.directories,
    encryptedEntries: seenBlocks.encryptedEntries,
    encryption: [...seenTypes],
    primaryEncryption: encrypted ? "rar5" : "none",
    primaryEncryptionLabel: encrypted ? "RAR5 AES-256" : "\u65E0\u52A0\u5BC6",
    hash,
    crackable: hash !== null && (target?.kdfCount ?? 99) <= 20,
    unrecoverableReason: reason
  };
}

// src/core/crack/lzma.ts
var TOP_VALUE = 1 << 24;
var BIT_MODEL_TOTAL_BITS = 11;
var BIT_MODEL_TOTAL = 1 << BIT_MODEL_TOTAL_BITS;
var PROB_INIT = BIT_MODEL_TOTAL / 2;
var MOVE_BITS = 5;
function initProbs(probs) {
  probs.fill(PROB_INIT);
}
var LzDecoder = class {
  // Not private: `copyUncompressed` and `resetDictionary` in
  // lzma2-decoder.ts use them. As methods here they would ship in every
  // bundle, and as a subclass they make LZMA2 decoding about 10% slower on
  // Node.
  buf;
  maxSize;
  sink;
  /** Next write position. */
  pos = 0;
  /** Start of the bytes not yet passed to the sink. */
  start = 0;
  wrapped = false;
  /**
   * @param dictSize Largest distance a match may reach back
   * @param sink Receives decoded data. The chunk is only valid during the call.
   * @param preallocate Allocate the whole dictionary now instead of growing
   */
  constructor(dictSize, sink, preallocate = false) {
    this.maxSize = dictSize;
    this.buf = new Uint8Array(preallocate ? dictSize : Math.min(dictSize, 1 << 16));
    this.sink = sink;
  }
  /** Returns the byte `dist + 1` positions back. */
  getByte(dist) {
    let offset = this.pos - dist - 1;
    if (offset < 0) {
      offset += this.buf.length;
    }
    return this.buf[offset];
  }
  putByte(byte) {
    this.buf[this.pos++] = byte;
    if (this.pos === this.buf.length) {
      this.onBufferEnd();
    }
  }
  /** Copies `len` bytes starting `dist + 1` positions back. */
  repeat(dist, len) {
    const history2 = this.wrapped ? this.buf.length : this.pos;
    if (dist < 0 || dist >= history2) {
      throw new Error("Corrupted input: match distance is too large");
    }
    while (len > 0) {
      const buf = this.buf;
      let back = this.pos - dist - 1;
      if (back < 0) {
        back += buf.length;
      }
      const count = Math.min(len, buf.length - this.pos, buf.length - back);
      if (count <= dist && count >= 32) {
        buf.copyWithin(this.pos, back, back + count);
        this.pos += count;
      } else {
        for (let i2 = 0; i2 < count; ++i2) {
          buf[this.pos++] = buf[back + i2];
        }
      }
      len -= count;
      if (this.pos === buf.length) {
        this.onBufferEnd();
      }
    }
  }
  /** Passes all pending bytes to the sink. */
  flush() {
    if (this.pos > this.start) {
      this.sink(this.buf.subarray(this.start, this.pos));
    }
    this.start = this.pos;
  }
  /** Grows the buffer, or passes its bytes to the sink and wraps around. */
  onBufferEnd() {
    if (!this.wrapped && this.buf.length < this.maxSize) {
      const grown = new Uint8Array(Math.min(this.buf.length * 2, this.maxSize));
      grown.set(this.buf);
      this.buf = grown;
      return;
    }
    this.flush();
    this.pos = 0;
    this.start = 0;
    this.wrapped = true;
  }
};
var RANGE_DECODER_INIT_SIZE = 5;
var INPUT_MARGIN = 64;
var RangeDecoder = class {
  range = 0;
  code = 0;
  input = new Uint8Array(0);
  /** Position of the next unread input byte. */
  pos = 0;
  /** Reads the initial bytes from `input` starting at `pos`. */
  init(input, pos) {
    this.setInput(input, pos);
    if (this.readByte() !== 0) {
      throw new Error("Corrupted input: invalid range coder header");
    }
    this.range = 4294967295;
    this.code = 0;
    for (let i2 = 1; i2 < RANGE_DECODER_INIT_SIZE; ++i2) {
      this.code = (this.code << 8 | this.readByte()) >>> 0;
    }
    if (this.code === this.range) {
      throw new Error("Corrupted input: invalid range coder header");
    }
  }
  /** Continues decoding from a different buffer (used when streaming). */
  setInput(input, pos) {
    this.input = input;
    this.pos = pos;
  }
  /** True when the encoder's flush bytes have been consumed exactly. */
  isFinished() {
    return this.code === 0;
  }
  readByte() {
    if (this.pos >= this.input.length) {
      throw new Error("Truncated input");
    }
    return this.input[this.pos++];
  }
  normalize() {
    if (this.range < TOP_VALUE) {
      this.code = (this.code << 8 | this.readByte()) >>> 0;
      this.range = this.range << 8 >>> 0;
    }
  }
  decodeBit(probs, index) {
    this.normalize();
    const prob = probs[index];
    const bound = (this.range >>> BIT_MODEL_TOTAL_BITS) * prob;
    let bit;
    if (this.code < bound) {
      this.range = bound;
      probs[index] = prob + (BIT_MODEL_TOTAL - prob >>> MOVE_BITS);
      bit = 0;
    } else {
      this.range -= bound;
      this.code -= bound;
      probs[index] = prob - (prob >>> MOVE_BITS);
      bit = 1;
    }
    return bit;
  }
  decodeBitTree(probs, offset, bits3) {
    let symbol = 1;
    do {
      symbol = symbol << 1 | this.decodeBit(probs, offset + symbol);
    } while (symbol < 1 << bits3);
    return symbol - (1 << bits3);
  }
  decodeReverseBitTree(probs, offset, bits3) {
    let symbol = 1;
    let i2 = 0;
    let result = 0;
    do {
      const bit = this.decodeBit(probs, offset + symbol);
      symbol = symbol << 1 | bit;
      result |= bit << i2++;
    } while (symbol < 1 << bits3);
    return result;
  }
  decodeDirectBits(count) {
    let result = 0;
    do {
      this.normalize();
      this.range >>>= 1;
      const t3 = this.code - this.range >>> 31;
      this.code = this.code - (this.range & t3 - 1) >>> 0;
      result = result << 1 | 1 - t3;
    } while (--count !== 0);
    return result;
  }
};
var POS_STATES_MAX = 1 << 4;
var MATCH_LEN_MIN = 2;
var LOW_SYMBOLS = 1 << 3;
var MID_SYMBOLS = 1 << 3;
var HIGH_SYMBOLS = 1 << 8;
var MATCH_LEN_MAX = MATCH_LEN_MIN + LOW_SYMBOLS + MID_SYMBOLS + HIGH_SYMBOLS - 1;
var LEN_CHOICE = 0;
var LEN_CHOICE2 = 1;
var LEN_LOW = 2;
var LEN_MID = LEN_LOW + POS_STATES_MAX * LOW_SYMBOLS;
var LEN_HIGH = LEN_MID + POS_STATES_MAX * MID_SYMBOLS;
var LEN_SIZE = LEN_HIGH + HIGH_SYMBOLS;
var DIST_STATES = 4;
var DIST_SLOTS = 1 << 6;
var DIST_SLOT_BITS = 6;
var DIST_MODEL_START = 4;
var DIST_MODEL_END = 14;
var FULL_DISTANCES = 1 << DIST_MODEL_END / 2;
var ALIGN_BITS = 4;
var ALIGN_SIZE = 1 << ALIGN_BITS;
var ALIGN_MASK = ALIGN_SIZE - 1;
var REPS = 4;
function getDistState(len) {
  return len < DIST_STATES + MATCH_LEN_MIN ? len - MATCH_LEN_MIN : DIST_STATES - 1;
}
function probsSize(lc, lp) {
  return LITERAL + (768 << lc + lp);
}
var State = class {
  static STATES = 12;
  state = 0;
  constructor(other) {
    if (other !== void 0) {
      this.state = other.state;
    }
  }
  reset() {
    this.state = LIT_LIT;
  }
  get() {
    return this.state;
  }
  set(other) {
    this.state = other.state;
  }
  updateLiteral() {
    this.state = stateAfterLiteral(this.state);
  }
  updateMatch() {
    this.state = stateAfterMatch(this.state);
  }
  updateLongRep() {
    this.state = stateAfterLongRep(this.state);
  }
  updateShortRep() {
    this.state = stateAfterShortRep(this.state);
  }
  isLiteral() {
    return isLiteralState(this.state);
  }
};
var STATES = State.STATES;
var LIT_STATES = 7;
var LIT_LIT = 0;
var SHORTREP_LIT_LIT = 3;
var LIT_MATCH = 7;
var LIT_LONGREP = 8;
var LIT_SHORTREP = 9;
var NONLIT_MATCH = 10;
var NONLIT_REP = 11;
function stateAfterLiteral(state) {
  if (state <= SHORTREP_LIT_LIT) {
    return LIT_LIT;
  } else if (state <= LIT_SHORTREP) {
    return state - 3;
  } else {
    return state - 6;
  }
}
function stateAfterMatch(state) {
  return state < LIT_STATES ? LIT_MATCH : NONLIT_MATCH;
}
function stateAfterLongRep(state) {
  return state < LIT_STATES ? LIT_LONGREP : NONLIT_REP;
}
function stateAfterShortRep(state) {
  return state < LIT_STATES ? LIT_SHORTREP : NONLIT_REP;
}
function isLiteralState(state) {
  return state < LIT_STATES;
}
var IS_MATCH = 0;
var IS_REP = IS_MATCH + STATES * POS_STATES_MAX;
var IS_REP0 = IS_REP + STATES;
var IS_REP1 = IS_REP0 + STATES;
var IS_REP2 = IS_REP1 + STATES;
var IS_REP0_LONG = IS_REP2 + STATES;
var DIST_SLOT_OFFSET = IS_REP0_LONG + STATES * POS_STATES_MAX;
var DIST_SPECIAL = DIST_SLOT_OFFSET + DIST_STATES * DIST_SLOTS;
var DIST_ALIGN = DIST_SPECIAL + FULL_DISTANCES - DIST_MODEL_END;
var MATCH_LEN = DIST_ALIGN + ALIGN_SIZE;
var REP_LEN = MATCH_LEN + LEN_SIZE;
var LITERAL = REP_LEN + LEN_SIZE;
function distSpecialOffset(distSlot, base) {
  return DIST_SPECIAL + base - distSlot - 1;
}
var LzmaCoder = class {
  posMask;
  reps = new Int32Array(REPS);
  state = new State();
  probs;
  /**
   * @param probs Probability array to reuse, of `probsSize(lc, lp)` entries.
   *        Its contents are overwritten by `reset()`.
   */
  constructor(lc, lp, pb, probs) {
    this.posMask = (1 << pb) - 1;
    this.probs = probs ?? new Uint16Array(probsSize(lc, lp));
  }
  reset() {
    this.reps[0] = 0;
    this.reps[1] = 0;
    this.reps[2] = 0;
    this.reps[3] = 0;
    this.state.reset();
    initProbs(this.probs);
  }
};
var LiteralCoder = class {
  lc;
  literalPosMask;
  constructor(lc, lp) {
    this.lc = lc;
    this.literalPosMask = (1 << lp) - 1;
  }
  getSubcoderIndex(prevByte, pos) {
    const low = prevByte >> 8 - this.lc;
    const high = (pos & this.literalPosMask) << this.lc;
    return low + high;
  }
};
var LiteralSubcoder = class {
  probs;
  /** Offset of this subcoder's 0x300 probabilities in `probs`. */
  literalOffset;
  constructor(probs, literalOffset) {
    this.probs = probs;
    this.literalOffset = literalOffset;
  }
};
var LengthCoder = class {
  probs;
  /** Offset of this length coder in `probs`. */
  coder;
  constructor(probs, coder) {
    this.probs = probs;
    this.coder = coder;
  }
};
var END_MARKER_DIST = -1;
var LzmaDecoder = class extends LzmaCoder {
  // Package-private in Java: the literal subdecoders read these.
  lz;
  rc;
  literalDecoder;
  matchLenDecoder = new LengthDecoder(this.probs, MATCH_LEN);
  repLenDecoder = new LengthDecoder(this.probs, REP_LEN);
  /** Bytes decoded so far; for LZMA2, since the last dictionary reset. */
  outPos = 0;
  /**
   * @param probs Probability array of an earlier decoder to reuse, of
   *        `probsSize(lc, lp)` entries; a new one is allocated without it.
   */
  constructor(lz, rc, lc, lp, pb, probs) {
    super(lc, lp, pb, probs);
    this.lz = lz;
    this.rc = rc;
    this.literalDecoder = new LiteralDecoder(this, lc, lp);
    this.reset();
  }
  /**
   * Returns true if LZMA end marker was detected. It is encoded as
   * the maximum match distance which with int32 values becomes -1.
   */
  endMarkerDetected() {
    return this.reps[0] === END_MARKER_DIST;
  }
  /**
   * Decodes symbols until `outPos` reaches `outLimit` or `pauseAt`, or the
   * input position passes `inLimit`.
   *
   * @param pauseAt Output position at or after which to stop, at a symbol
   *        boundary. Unlike `outLimit`, a match may cross it.
   * @returns `true` if the end marker was decoded
   */
  decode(outLimit, inLimit, pauseAt = outLimit) {
    const rc = this.rc;
    const lz = this.lz;
    const stopAt = Math.min(pauseAt, outLimit);
    let endMarker = false;
    while (this.outPos < stopAt && rc.pos <= inLimit) {
      const posState = this.outPos & this.posMask;
      if (rc.decodeBit(this.probs, IS_MATCH + (this.state.get() << 4) + posState) === 0) {
        this.literalDecoder.decode();
        ++this.outPos;
      } else {
        const len = rc.decodeBit(this.probs, IS_REP + this.state.get()) === 0 ? this.decodeMatch(posState) : this.decodeRepMatch(posState);
        if (this.endMarkerDetected()) {
          endMarker = true;
          break;
        }
        if (len > outLimit - this.outPos) {
          throw new Error("Corrupted input: data exceeds the declared size");
        }
        lz.repeat(this.reps[0], len);
        this.outPos += len;
      }
    }
    rc.normalize();
    return endMarker;
  }
  decodeMatch(posState) {
    this.state.updateMatch();
    this.reps[3] = this.reps[2];
    this.reps[2] = this.reps[1];
    this.reps[1] = this.reps[0];
    const len = this.matchLenDecoder.decode(this.rc, posState);
    const distSlot = this.rc.decodeBitTree(this.probs, DIST_SLOT_OFFSET + (getDistState(len) << DIST_SLOT_BITS), DIST_SLOT_BITS);
    if (distSlot < DIST_MODEL_START) {
      this.reps[0] = distSlot;
    } else {
      const limit = (distSlot >> 1) - 1;
      this.reps[0] = (2 | distSlot & 1) << limit;
      if (distSlot < DIST_MODEL_END) {
        this.reps[0] |= this.rc.decodeReverseBitTree(this.probs, distSpecialOffset(distSlot, this.reps[0]), limit);
      } else {
        this.reps[0] |= this.rc.decodeDirectBits(limit - ALIGN_BITS) << ALIGN_BITS;
        this.reps[0] |= this.rc.decodeReverseBitTree(this.probs, DIST_ALIGN, ALIGN_BITS);
      }
    }
    return len;
  }
  decodeRepMatch(posState) {
    if (this.rc.decodeBit(this.probs, IS_REP0 + this.state.get()) === 0) {
      if (this.rc.decodeBit(this.probs, IS_REP0_LONG + (this.state.get() << 4) + posState) === 0) {
        this.state.updateShortRep();
        return 1;
      }
    } else {
      let tmp;
      if (this.rc.decodeBit(this.probs, IS_REP1 + this.state.get()) === 0) {
        tmp = this.reps[1];
      } else {
        if (this.rc.decodeBit(this.probs, IS_REP2 + this.state.get()) === 0) {
          tmp = this.reps[2];
        } else {
          tmp = this.reps[3];
          this.reps[3] = this.reps[2];
        }
        this.reps[2] = this.reps[1];
      }
      this.reps[1] = this.reps[0];
      this.reps[0] = tmp;
    }
    this.state.updateLongRep();
    return this.repLenDecoder.decode(this.rc, posState);
  }
};
var LiteralDecoder = class extends LiteralCoder {
  decoder;
  subdecoders;
  constructor(decoder3, lc, lp) {
    super(lc, lp);
    this.decoder = decoder3;
    this.subdecoders = Array.from(
      { length: 1 << lc + lp },
      (_, i2) => new LiteralSubdecoder(decoder3, LITERAL + 768 * i2)
    );
  }
  decode() {
    const decoder3 = this.decoder;
    const i2 = this.getSubcoderIndex(decoder3.lz.getByte(0), decoder3.outPos);
    this.subdecoders[i2].decode();
  }
};
var LiteralSubdecoder = class extends LiteralSubcoder {
  decoder;
  constructor(decoder3, literalOffset) {
    super(decoder3.probs, literalOffset);
    this.decoder = decoder3;
  }
  decode() {
    const decoder3 = this.decoder;
    const rc = decoder3.rc;
    const probs = this.probs;
    let symbol = 1;
    if (decoder3.state.isLiteral()) {
      do {
        symbol = symbol << 1 | rc.decodeBit(probs, this.literalOffset + symbol);
      } while (symbol < 256);
    } else {
      let matchByte = decoder3.lz.getByte(decoder3.reps[0]);
      let offset = 256;
      let matchBit;
      let bit;
      do {
        matchByte <<= 1;
        matchBit = matchByte & offset;
        bit = rc.decodeBit(probs, this.literalOffset + offset + matchBit + symbol);
        symbol = symbol << 1 | bit;
        offset &= 0 - bit ^ ~matchBit;
      } while (symbol < 256);
    }
    decoder3.lz.putByte(symbol & 255);
    decoder3.state.updateLiteral();
  }
};
var LengthDecoder = class extends LengthCoder {
  decode(rc, posState) {
    if (rc.decodeBit(this.probs, this.coder + LEN_CHOICE) === 0) {
      return rc.decodeBitTree(this.probs, this.coder + LEN_LOW + posState * LOW_SYMBOLS, 3) + MATCH_LEN_MIN;
    }
    if (rc.decodeBit(this.probs, this.coder + LEN_CHOICE2) === 0) {
      return rc.decodeBitTree(this.probs, this.coder + LEN_MID + posState * MID_SYMBOLS, 3) + MATCH_LEN_MIN + LOW_SYMBOLS;
    }
    return rc.decodeBitTree(this.probs, this.coder + LEN_HIGH, 8) + MATCH_LEN_MIN + LOW_SYMBOLS + MID_SYMBOLS;
  }
};
var COMPRESSED_SIZE_MAX = 1 << 16;
var CHUNK_HEADER_SIZE_MAX = 6;
var Lzma2Decoder = class {
  lz;
  rc = new RangeDecoder();
  lzma = null;
  uncompressedSize = 0;
  compressedSize = 0;
  isLzmaChunk = false;
  needDictReset = true;
  needProps = true;
  endReached = false;
  /**
   * Bytes decoded since the last dictionary reset. LZMA's position bits
   * come from it. XZ for Java reads it from the dictionary
   * (`lz.getPos()`); `LzmaDecoder` counts it in `outPos`.
   */
  outPos = 0;
  /** Header of the next chunk, collected until it is complete. */
  header = new Uint8Array(CHUNK_HEADER_SIZE_MAX);
  headerPos = 0;
  /**
   * Compressed data of the current LZMA chunk, collected until it is
   * complete. `INPUT_MARGIN` bytes after the data leave room for corrupt
   * input, which can make the decoder read past it.
   */
  inBuf = new Uint8Array(COMPRESSED_SIZE_MAX + INPUT_MARGIN);
  inPos = 0;
  _outputLength = 0;
  _inputPos = 0;
  /**
   * @param dictSize Dictionary size in bytes
   * @param sink Receives decompressed data. The chunk is only valid during
   *        the call.
   */
  constructor(dictSize, sink) {
    this.lz = new LzDecoder(dictSize, sink);
  }
  /**
   * Approximate memory needed to decode, in KiB, as XZ for Java's
   * `LZMA2InputStream.getMemoryUsage` computes it.
   */
  static getMemoryUsageKb(dictSize) {
    return 40 + COMPRESSED_SIZE_MAX / 1024 + Math.floor(getDictSize(dictSize) / 1024);
  }
  /** Bytes of output decoded so far, which `decodeInMemory` pauses on. */
  get outputLength() {
    return this._outputLength;
  }
  /** Bytes of input consumed so far by `decodeInMemory`. */
  get inputPos() {
    return this._inputPos;
  }
  /** Decodes as much of `input` as possible. */
  write(input) {
    this.decode(input, 0, Infinity);
  }
  /** Throws if the data ended before its end marker. */
  end() {
    if (!this.endReached) {
      throw new Error("Truncated input");
    }
  }
  /**
   * Decodes `input`, which holds the whole rest of the data, but stops at
   * the first chunk boundary once the output reaches `pauseAt` bytes. Call
   * it again with the same `input` to continue. Throws like `end()` if the
   * data is incomplete.
   *
   * @returns `true` once the data has ended
   */
  decodeInMemory(input, pauseAt) {
    this._inputPos = this.decode(input, this._inputPos, pauseAt);
    if (!this.endReached && this._inputPos < input.length) {
      return false;
    }
    this.end();
    return true;
  }
  /**
   * Decodes `input` from `pos`, and returns the position after the input
   * consumed. Decoding stops at the end of the input, at the end of the
   * data, or once the output reaches `pauseAt` bytes. The output is checked
   * only between steps. When the whole input is available, every step that
   * produces output completes a chunk, so a pause comes between chunks.
   */
  decode(input, pos, pauseAt) {
    while (pos < input.length && !this.endReached && this._outputLength < pauseAt) {
      if (this.uncompressedSize === 0) {
        pos = this.readChunkHeader(input, pos);
        continue;
      }
      if (!this.isLzmaChunk) {
        const copySize = Math.min(this.uncompressedSize, input.length - pos);
        copyUncompressed(this.lz, input, pos, copySize);
        pos += copySize;
        this.outPos += copySize;
        this._outputLength += copySize;
        this.uncompressedSize -= copySize;
      } else {
        const copySize = Math.min(this.compressedSize - this.inPos, input.length - pos);
        this.inBuf.set(input.subarray(pos, pos + copySize), this.inPos);
        pos += copySize;
        this.inPos += copySize;
        if (this.inPos === this.compressedSize) {
          this.decodeLzmaChunk();
        }
      }
      this.lz.flush();
    }
    return pos;
  }
  /** Collects the chunk header and decodes it once it is complete. */
  readChunkHeader(input, pos) {
    const header = this.header;
    header[this.headerPos++] = input[pos++];
    const size = chunkHeaderSize(header[0]);
    const copySize = Math.min(size - this.headerPos, input.length - pos);
    header.set(input.subarray(pos, pos + copySize), this.headerPos);
    this.headerPos += copySize;
    if (this.headerPos === size) {
      this.headerPos = 0;
      this.decodeChunkHeader();
    }
    return pos + copySize;
  }
  decodeChunkHeader() {
    const header = this.header;
    const control = header[0];
    if (control === 0) {
      this.endReached = true;
      return;
    }
    if (control >= 224 || control === 1) {
      this.needProps = true;
      this.needDictReset = false;
      resetDictionary(this.lz);
      this.outPos = 0;
    } else if (this.needDictReset) {
      throw new Error("Corrupted input: the first LZMA2 chunk doesn't reset the dictionary");
    }
    if (control >= 128) {
      this.isLzmaChunk = true;
      this.uncompressedSize = (control & 31) << 16;
      this.uncompressedSize += readUnsignedShort(header, 1) + 1;
      this.compressedSize = readUnsignedShort(header, 3) + 1;
      this.inPos = 0;
      if (control >= 192) {
        this.needProps = false;
        this.decodeProps(header[5]);
      } else if (this.needProps) {
        throw new Error("Corrupted input: LZMA2 chunk without properties");
      } else if (control >= 160) {
        this.lzma.reset();
      }
    } else if (control > 2) {
      throw new Error("Corrupted input: invalid LZMA2 control byte");
    } else {
      this.isLzmaChunk = false;
      this.uncompressedSize = readUnsignedShort(header, 1) + 1;
    }
  }
  decodeProps(props) {
    if (props > (4 * 5 + 4) * 9 + 8) {
      throw new Error("Corrupted input: invalid LZMA2 properties");
    }
    const pb = props / (9 * 5) | 0;
    props -= pb * 9 * 5;
    const lp = props / 9 | 0;
    const lc = props - lp * 9;
    if (lc + lp > 4) {
      throw new Error("Corrupted input: invalid LZMA2 properties");
    }
    this.lzma = new LzmaDecoder(this.lz, this.rc, lc, lp, pb);
  }
  decodeLzmaChunk() {
    const lzma = this.lzma;
    const outLimit = this.outPos + this.uncompressedSize;
    prepareInputBuffer(this.rc, this.inBuf, this.compressedSize);
    lzma.outPos = this.outPos;
    lzma.decode(outLimit, this.compressedSize);
    if (lzma.outPos !== outLimit || !isChunkFinished(this.rc, this.compressedSize)) {
      throw new Error("Corrupted input: LZMA2 chunk doesn't match its sizes");
    }
    this.outPos = outLimit;
    this._outputLength += this.uncompressedSize;
    this.uncompressedSize = 0;
  }
};
function copyUncompressed(lz, input, inPos, len) {
  while (len > 0) {
    const copySize = Math.min(lz.buf.length - lz.pos, len);
    lz.buf.set(input.subarray(inPos, inPos + copySize), lz.pos);
    lz.pos += copySize;
    inPos += copySize;
    len -= copySize;
    if (lz.pos === lz.buf.length) {
      lz.onBufferEnd();
    }
  }
}
function resetDictionary(lz) {
  lz.flush();
  lz.start = 0;
  lz.pos = 0;
  lz.wrapped = false;
  lz.buf[lz.buf.length - 1] = 0;
}
function prepareInputBuffer(rc, input, len) {
  if (len < RANGE_DECODER_INIT_SIZE) {
    throw new Error("Corrupted input: LZMA2 chunk is too short");
  }
  rc.init(input, 0);
}
function isChunkFinished(rc, len) {
  return rc.pos === len && rc.code === 0;
}
function chunkHeaderSize(control) {
  if (control >= 192) {
    return 6;
  }
  if (control >= 128) {
    return 5;
  }
  if (control === 1 || control === 2) {
    return 3;
  }
  return 1;
}
function readUnsignedShort(bytes, pos) {
  return bytes[pos] << 8 | bytes[pos + 1];
}
function getDictSize(dictSize) {
  return Math.ceil(dictSize / 16) * 16;
}
var LZMA_BROWSER_MAX_OUTPUT_BYTES = 16 * 1024 * 1024;
function decodeLzmaProperties(props) {
  if (props.length !== 5) throw new Error("LZMA \u5C5E\u6027\u5FC5\u987B\u662F 5 \u5B57\u8282");
  let encoded = props[0];
  if (encoded >= 9 * 5 * 5) throw new Error("LZMA \u5C5E\u6027\u7F16\u7801\u65E0\u6548");
  const lc = encoded % 9;
  encoded = Math.floor(encoded / 9);
  const lp = encoded % 5;
  const pb = Math.floor(encoded / 5);
  if (lc + lp > 4) throw new Error("LZMA literal \u5C5E\u6027\u65E0\u6548");
  const view = new DataView(props.buffer, props.byteOffset, props.byteLength);
  const dictSize = view.getUint32(1, true);
  return { lc, lp, pb, dictSize };
}
function collectOutput(expectedSize, maxOutput) {
  if (!Number.isSafeInteger(expectedSize) || expectedSize < 0) throw new Error("\u89E3\u538B\u58F0\u660E\u5927\u5C0F\u65E0\u6548");
  if (expectedSize > Math.min(maxOutput, LZMA_BROWSER_MAX_OUTPUT_BYTES)) {
    throw new Error(`\u89E3\u538B\u8F93\u51FA\u8D85\u8FC7 ${Math.floor(Math.min(maxOutput, LZMA_BROWSER_MAX_OUTPUT_BYTES) / 1024 / 1024)} MiB \u6D4F\u89C8\u5668\u5B89\u5168\u4E0A\u9650`);
  }
  const output = new Uint8Array(expectedSize);
  let written = 0;
  return {
    sink(chunk) {
      if (written + chunk.length > expectedSize) throw new Error("LZMA \u8F93\u51FA\u8D85\u8FC7\u58F0\u660E\u5927\u5C0F");
      output.set(chunk, written);
      written += chunk.length;
    },
    finish() {
      if (written !== expectedSize) throw new Error("LZMA \u8F93\u51FA\u5927\u5C0F\u4E0E\u58F0\u660E\u4E0D\u7B26");
      return output;
    }
  };
}
function collectPrefixOutput(prefixSize, maxOutput) {
  if (!Number.isSafeInteger(prefixSize) || prefixSize < 0) throw new Error("\u89E3\u538B\u58F0\u660E\u5927\u5C0F\u65E0\u6548");
  if (prefixSize > Math.min(maxOutput, LZMA_BROWSER_MAX_OUTPUT_BYTES)) {
    throw new Error(`\u89E3\u538B\u8F93\u51FA\u8D85\u8FC7 ${Math.floor(Math.min(maxOutput, LZMA_BROWSER_MAX_OUTPUT_BYTES) / 1024 / 1024)} MiB \u6D4F\u89C8\u5668\u5B89\u5168\u4E0A\u9650`);
  }
  const output = new Uint8Array(prefixSize);
  let stored = 0;
  let produced = 0;
  return {
    sink(chunk) {
      produced += chunk.length;
      const needed = prefixSize - stored;
      if (needed > 0) {
        const kept = chunk.subarray(0, Math.min(needed, chunk.length));
        output.set(kept, stored);
        stored += kept.length;
      }
    },
    finish() {
      if (produced < prefixSize) throw new Error("LZMA \u8F93\u51FA\u5927\u5C0F\u4E0E\u58F0\u660E\u4E0D\u7B26");
      return output;
    }
  };
}
function decodeLzma1(input, props, expectedSize, maxOutput = LZMA_BROWSER_MAX_OUTPUT_BYTES) {
  const { lc, lp, pb, dictSize } = decodeLzmaProperties(props);
  const collector = collectOutput(expectedSize, maxOutput);
  const effectiveDict = Math.max(1, Math.min(dictSize, expectedSize + 1));
  const lz = new LzDecoder(effectiveDict, collector.sink);
  const rc = new RangeDecoder();
  rc.init(input, 0);
  const decoder3 = new LzmaDecoder(lz, rc, lc, lp, pb);
  const endMarker = decoder3.decode(expectedSize, Infinity);
  if (!endMarker && decoder3.outPos !== expectedSize) throw new Error("LZMA \u8F93\u5165\u622A\u65AD\u6216\u635F\u574F");
  lz.flush();
  return collector.finish();
}
function lzma2DictionarySize(prop) {
  if (prop > 40) throw new Error("LZMA2 \u5B57\u5178\u5C5E\u6027\u65E0\u6548");
  if (prop === 40) return 4294967295;
  return (2 | prop & 1) << Math.floor(prop / 2) + 11;
}
function decodeLzma2(input, props, expectedSize, maxOutput = LZMA_BROWSER_MAX_OUTPUT_BYTES) {
  if (props.length !== 1) throw new Error("LZMA2 \u5C5E\u6027\u5FC5\u987B\u662F 1 \u5B57\u8282");
  const collector = collectOutput(expectedSize, maxOutput);
  const dictSize = Math.min(lzma2DictionarySize(props[0]), Math.max(1, expectedSize + 1));
  const decoder3 = new Lzma2Decoder(dictSize, collector.sink);
  decoder3.decodeInMemory(input, Infinity);
  return collector.finish();
}
function decodeLzma1Prefix(input, props, prefixSize, totalUncompressedSize, maxOutput = LZMA_BROWSER_MAX_OUTPUT_BYTES) {
  if (!Number.isSafeInteger(totalUncompressedSize) || totalUncompressedSize < prefixSize) throw new Error("LZMA \u89E3\u538B\u58F0\u660E\u5927\u5C0F\u65E0\u6548");
  const { lc, lp, pb, dictSize } = decodeLzmaProperties(props);
  const collector = collectPrefixOutput(prefixSize, maxOutput);
  const effectiveDict = Math.max(1, Math.min(dictSize, prefixSize + 274));
  const lz = new LzDecoder(effectiveDict, collector.sink);
  const rc = new RangeDecoder();
  rc.init(input, 0);
  const decoder3 = new LzmaDecoder(lz, rc, lc, lp, pb);
  decoder3.decode(totalUncompressedSize, Infinity, prefixSize);
  lz.flush();
  return collector.finish();
}
function decodeLzma2Prefix(input, props, prefixSize, maxOutput = LZMA_BROWSER_MAX_OUTPUT_BYTES) {
  if (props.length !== 1) throw new Error("LZMA2 \u5C5E\u6027\u5FC5\u987B\u662F 1 \u5B57\u8282");
  const collector = collectPrefixOutput(prefixSize, maxOutput);
  const maxOvershootOutput = prefixSize + 2 * 1024 * 1024 + 1;
  const dictSize = Math.min(lzma2DictionarySize(props[0]), Math.max(1, maxOvershootOutput));
  const decoder3 = new Lzma2Decoder(dictSize, collector.sink);
  decoder3.decodeInMemory(input, prefixSize);
  return collector.finish();
}

// node_modules/fflate/esm/index.mjs
import { createRequire } from "module";
var require2 = createRequire("/");
var _a;
var Worker2;
var isMarkedAsUntransferable;
try {
  _a = require2("worker_threads"), Worker2 = _a.Worker, isMarkedAsUntransferable = _a.isMarkedAsUntransferable;
} catch (e3) {
}
var u8 = Uint8Array;
var u16 = Uint16Array;
var i32 = Int32Array;
var fleb = new u8([
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  1,
  1,
  1,
  1,
  2,
  2,
  2,
  2,
  3,
  3,
  3,
  3,
  4,
  4,
  4,
  4,
  5,
  5,
  5,
  5,
  0,
  /* unused */
  0,
  0,
  /* impossible */
  0
]);
var fdeb = new u8([
  0,
  0,
  0,
  0,
  1,
  1,
  2,
  2,
  3,
  3,
  4,
  4,
  5,
  5,
  6,
  6,
  7,
  7,
  8,
  8,
  9,
  9,
  10,
  10,
  11,
  11,
  12,
  12,
  13,
  13,
  /* unused */
  0,
  0
]);
var clim = new u8([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]);
var freb = function(eb, start) {
  var b2 = new u16(31);
  for (var i2 = 0; i2 < 31; ++i2) {
    b2[i2] = start += 1 << eb[i2 - 1];
  }
  var r2 = new i32(b2[30]);
  for (var i2 = 1; i2 < 30; ++i2) {
    for (var j = b2[i2]; j < b2[i2 + 1]; ++j) {
      r2[j] = j - b2[i2] << 5 | i2;
    }
  }
  return { b: b2, r: r2 };
};
var _a = freb(fleb, 2);
var fl = _a.b;
var revfl = _a.r;
fl[28] = 258, revfl[258] = 28;
var _b = freb(fdeb, 0);
var fd = _b.b;
var revfd = _b.r;
var rev = new u16(32768);
for (i = 0; i < 32768; ++i) {
  x = (i & 43690) >> 1 | (i & 21845) << 1;
  x = (x & 52428) >> 2 | (x & 13107) << 2;
  x = (x & 61680) >> 4 | (x & 3855) << 4;
  rev[i] = ((x & 65280) >> 8 | (x & 255) << 8) >> 1;
}
var x;
var i;
var hMap = (function(cd, mb, r2) {
  var s2 = cd.length;
  var i2 = 0;
  var l2 = new u16(mb);
  for (; i2 < s2; ++i2) {
    if (cd[i2])
      ++l2[cd[i2] - 1];
  }
  var le = new u16(mb);
  for (i2 = 1; i2 < mb; ++i2) {
    le[i2] = le[i2 - 1] + l2[i2 - 1] << 1;
  }
  var co;
  if (r2) {
    co = new u16(1 << mb);
    var rvb = 15 - mb;
    for (i2 = 0; i2 < s2; ++i2) {
      if (cd[i2]) {
        var sv = i2 << 4 | cd[i2];
        var r_1 = mb - cd[i2];
        var v = le[cd[i2] - 1]++ << r_1;
        for (var m = v | (1 << r_1) - 1; v <= m; ++v) {
          co[rev[v] >> rvb] = sv;
        }
      }
    }
  } else {
    co = new u16(s2);
    for (i2 = 0; i2 < s2; ++i2) {
      if (cd[i2]) {
        co[i2] = rev[le[cd[i2] - 1]++] >> 15 - cd[i2];
      }
    }
  }
  return co;
});
var flt = new u8(288);
for (i = 0; i < 144; ++i)
  flt[i] = 8;
var i;
for (i = 144; i < 256; ++i)
  flt[i] = 9;
var i;
for (i = 256; i < 280; ++i)
  flt[i] = 7;
var i;
for (i = 280; i < 288; ++i)
  flt[i] = 8;
var i;
var fdt = new u8(32);
for (i = 0; i < 32; ++i)
  fdt[i] = 5;
var i;
var flrm = /* @__PURE__ */ hMap(flt, 9, 1);
var fdrm = /* @__PURE__ */ hMap(fdt, 5, 1);
var max = function(a) {
  var m = a[0];
  for (var i2 = 1; i2 < a.length; ++i2) {
    if (a[i2] > m)
      m = a[i2];
  }
  return m;
};
var bits = function(d, p2, m) {
  var o2 = p2 / 8 | 0;
  return (d[o2] | d[o2 + 1] << 8) >> (p2 & 7) & m;
};
var bits16 = function(d, p2) {
  var o2 = p2 / 8 | 0;
  return (d[o2] | d[o2 + 1] << 8 | d[o2 + 2] << 16) >> (p2 & 7);
};
var shft = function(p2) {
  return (p2 + 7) / 8 | 0;
};
var slc = function(v, s2, e3) {
  if (s2 == null || s2 < 0)
    s2 = 0;
  if (e3 == null || e3 > v.length)
    e3 = v.length;
  return new u8(v.subarray(s2, e3));
};
var ec = [
  "unexpected EOF",
  "invalid block type",
  "invalid length/literal",
  "invalid distance",
  "stream finished",
  "no stream handler",
  ,
  // determined by compression function
  "no callback",
  "invalid UTF-8 data",
  "invalid extra field",
  "date not in range 1980-2099",
  "filename too long",
  "stream finishing",
  "invalid zip data",
  // determined by unknown compression method
  "comment too long"
];
var err = function(ind, msg, nt) {
  var e3 = new Error(msg || ec[ind]);
  e3.code = ind;
  if (Error.captureStackTrace)
    Error.captureStackTrace(e3, err);
  if (!nt)
    throw e3;
  return e3;
};
var inflt = function(dat, st, buf, dict) {
  var sl = dat.length, dl = dict ? dict.length : 0, tbts = sl * 8;
  var noBuf = !buf, fst = st.i;
  var resize = noBuf || fst != 2;
  var final = st.f || 0, pos = st.p || 0, bt = st.b || 0, lm = st.l, dm = st.d, lbt = st.m, dbt = st.n;
  if (!sl || final && !lm)
    return noBuf ? new u8(0) : buf.subarray(0, st.b || 0);
  if (noBuf)
    buf = new u8(sl * 3);
  var cbuf = function(l3) {
    var bl = buf.length;
    if (l3 > bl) {
      var nbuf = new u8(Math.max(bl * 2, l3));
      nbuf.set(buf);
      buf = nbuf;
    }
  };
  do {
    if (!lm) {
      final = bits(dat, pos, 1);
      var type = bits(dat, pos + 1, 3);
      pos += 3;
      if (!type) {
        var s2 = shft(pos) + 4, l2 = dat[s2 - 4] | dat[s2 - 3] << 8, t3 = s2 + l2;
        if (t3 > sl) {
          if (fst)
            err(0);
          break;
        }
        if (resize)
          cbuf(bt + l2);
        buf.set(dat.subarray(s2, Math.min(t3, s2 + buf.length - bt)), bt);
        st.b = bt += l2, st.p = pos = t3 * 8, st.f = final;
        continue;
      } else if (type == 1)
        lm = flrm, dm = fdrm, lbt = 9, dbt = 5;
      else if (type == 2) {
        var hLit = bits(dat, pos, 31) + 257, hcLen = bits(dat, pos + 10, 15) + 4;
        var tl = hLit + bits(dat, pos + 5, 31) + 1;
        pos += 14;
        var ldt = new u8(tl);
        var clt = new u8(19);
        for (var i2 = 0; i2 < hcLen; ++i2) {
          clt[clim[i2]] = bits(dat, pos + i2 * 3, 7);
        }
        pos += hcLen * 3;
        var clb = max(clt), clbmsk = (1 << clb) - 1;
        var clm = hMap(clt, clb, 1);
        for (var i2 = 0; i2 < tl; ) {
          var r2 = clm[bits(dat, pos, clbmsk)];
          pos += r2 & 15;
          var s2 = r2 >> 4;
          if (s2 < 16) {
            ldt[i2++] = s2;
          } else {
            var c = 0, n3 = 0;
            if (s2 == 16)
              n3 = 3 + bits(dat, pos, 3), pos += 2, c = ldt[i2 - 1];
            else if (s2 == 17)
              n3 = 3 + bits(dat, pos, 7), pos += 3;
            else if (s2 == 18)
              n3 = 11 + bits(dat, pos, 127), pos += 7;
            while (n3--)
              ldt[i2++] = c;
          }
        }
        var lt = ldt.subarray(0, hLit), dt = ldt.subarray(hLit);
        lbt = max(lt);
        dbt = max(dt);
        lm = hMap(lt, lbt, 1);
        dm = hMap(dt, dbt, 1);
      } else
        err(1);
      if (pos > tbts) {
        if (fst)
          err(0);
        break;
      }
    }
    if (resize)
      cbuf(bt + 131072);
    var lms = (1 << lbt) - 1, dms = (1 << dbt) - 1;
    var lpos = pos;
    for (; ; lpos = pos) {
      var c = lm[bits16(dat, pos) & lms], sym = c >> 4;
      pos += c & 15;
      if (pos > tbts) {
        if (fst)
          err(0);
        break;
      }
      if (!c)
        err(2);
      if (sym < 256)
        buf[bt++] = sym;
      else if (sym == 256) {
        lpos = pos, lm = null;
        break;
      } else {
        var add = sym - 254;
        if (sym > 264) {
          var i2 = sym - 257, b2 = fleb[i2];
          add = bits(dat, pos, (1 << b2) - 1) + fl[i2];
          pos += b2;
        }
        var d = dm[bits16(dat, pos) & dms], dsym = d >> 4;
        if (!d)
          err(3);
        pos += d & 15;
        var dt = fd[dsym];
        if (dsym > 3) {
          var b2 = fdeb[dsym];
          dt += bits16(dat, pos) & (1 << b2) - 1, pos += b2;
        }
        if (pos > tbts) {
          if (fst)
            err(0);
          break;
        }
        if (resize)
          cbuf(bt + 131072);
        var end = bt + add;
        if (bt < dt) {
          var shift = dl - dt, dend = Math.min(dt, end);
          if (shift + bt < 0)
            err(3);
          for (; bt < dend; ++bt)
            buf[bt] = dict[shift + bt];
        }
        for (; bt < end; ++bt)
          buf[bt] = buf[bt - dt];
      }
    }
    st.l = lm, st.p = lpos, st.b = bt, st.f = final;
    if (lm)
      final = 1, st.m = lbt, st.d = dm, st.n = dbt;
  } while (!final && (resize || bt < buf.length));
  return bt != buf.length && noBuf ? slc(buf, 0, bt) : buf.subarray(0, bt);
};
var et = /* @__PURE__ */ new u8(0);
var Inflate = /* @__PURE__ */ (function() {
  function Inflate2(opts, cb) {
    if (typeof opts == "function")
      cb = opts, opts = {};
    this.ondata = cb;
    var dict = opts && opts.dictionary && opts.dictionary.subarray(-32768);
    this.s = { i: 0, b: dict ? dict.length : 0 };
    this.o = new u8(32768);
    this.p = new u8(0);
    if (dict)
      this.o.set(dict);
  }
  Inflate2.prototype.e = function(c) {
    if (!this.ondata)
      err(5);
    if (this.d)
      err(4);
    if (!this.p.length)
      this.p = c;
    else if (c.length) {
      var n3 = new u8(this.p.length + c.length);
      n3.set(this.p), n3.set(c, this.p.length), this.p = n3;
    }
  };
  Inflate2.prototype.c = function(final) {
    this.s.i = +(this.d = final || false);
    var bts = this.s.b;
    var dt = inflt(this.p, this.s, this.o);
    this.ondata(slc(dt, bts, this.s.b), this.d);
    this.o = new u8(dt.buffer, dt.byteOffset);
    if (this.s.b > 262144) {
      var w = this.o.subarray(this.s.b - 32768, this.s.b);
      if (this.o.length > 1048575)
        this.o = new u8(524288);
      this.o.set(w), this.s.b = 32768;
    }
    this.p = slc(this.p, this.s.p / 8 | 0), this.s.p &= 7;
  };
  Inflate2.prototype.push = function(chunk, final) {
    this.e(chunk), this.c(final);
  };
  return Inflate2;
})();
var td = typeof TextDecoder != "undefined" && /* @__PURE__ */ new TextDecoder();
var tds = 0;
try {
  td.decode(et, { stream: true });
  tds = 1;
} catch (e3) {
}

// src/core/sevenZip.ts
var SevenZipInspectionError = class extends Error {
  constructor(message) {
    super(message);
    this.name = "SevenZipInspectionError";
  }
};
var SIG = [55, 122, 188, 175, 39, 28];
var SIG_HEADER_SIZE = 32;
var AES_ID = "06f10701";
var COPY_ID = "00";
var LZMA_ID = "030101";
var LZMA2_ID = "21";
var DEFLATE_ID = "040108";
var MAX_NEXT_HEADER = 16 * 1024 * 1024;
var SEVENZIP_HASHCAT_MAX_ENCRYPTED_BYTES = 8 * 1024 * 1024;
var SEVENZIP_BROWSER_MAX_ENCRYPTED_BYTES = 16 * 1024 * 1024;
var SEVENZIP_BROWSER_MAX_UNCOMPRESSED_BYTES = 16 * 1024 * 1024;
var MAX_PACK_STREAMS = 1024;
var MAX_FOLDERS = 1024;
var MAX_CODERS_PER_FOLDER = 16;
var MAX_CODER_STREAMS = 16;
var MAX_SUBSTREAMS = 65536;
var MAX_FILES = 65536;
var MAX_HEADER_SECTIONS = 256;
var MAX_SKIP_PROPERTIES = 256;
var decoder2 = new TextDecoder("utf-16le");
async function read(blob, start, size, what) {
  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(size) || start < 0 || size < 0 || start + size > blob.size) {
    throw new SevenZipInspectionError(`${what}\u8D85\u51FA\u6587\u4EF6\u8303\u56F4\uFF0C7z \u6587\u4EF6\u53EF\u80FD\u5DF2\u635F\u574F\u3002`);
  }
  return new Uint8Array(await blob.slice(start, start + size).arrayBuffer());
}
function hex(data) {
  return [...data].map((b2) => b2.toString(16).padStart(2, "0")).join("");
}
var Reader2 = class {
  pos = 0;
  data;
  constructor(data) {
    this.data = data;
  }
  ensure(n3, what) {
    if (!Number.isSafeInteger(n3) || n3 < 0 || n3 > this.data.length - this.pos) throw new SevenZipInspectionError(`${what}\u4E0D\u5B8C\u6574\uFF0C7z \u5934\u90E8\u53EF\u80FD\u5DF2\u635F\u574F\u3002`);
  }
  byte(what = "\u5B57\u8282") {
    this.ensure(1, what);
    return this.data[this.pos++];
  }
  bytes(n3, what) {
    this.ensure(n3, what);
    const out = this.data.subarray(this.pos, this.pos + n3);
    this.pos += n3;
    return out;
  }
  uint32(what) {
    this.ensure(4, what);
    const v = new DataView(this.data.buffer, this.data.byteOffset + this.pos, 4).getUint32(0, true);
    this.pos += 4;
    return v;
  }
  uint64(what = "7z UINT64") {
    const first = this.byte(what);
    if (first === 255) {
      const raw = this.bytes(8, what);
      let value2 = 0n;
      for (let i2 = 0; i2 < 8; i2 += 1) value2 |= BigInt(raw[i2]) << BigInt(i2 * 8);
      if (value2 > BigInt(Number.MAX_SAFE_INTEGER)) throw new SevenZipInspectionError(`${what}\u8D85\u8FC7 JavaScript \u5B89\u5168\u6574\u6570\u8303\u56F4\u3002`);
      return Number(value2);
    }
    let extra = 0;
    let mask = 128;
    while (extra < 7 && (first & mask) !== 0) {
      extra += 1;
      mask >>= 1;
    }
    if (extra === 0) return first;
    const highBits = first & (1 << 7 - extra) - 1;
    let low = 0n;
    for (let i2 = 0; i2 < extra; i2 += 1) low |= BigInt(this.byte(what)) << BigInt(i2 * 8);
    const value = (BigInt(highBits) << BigInt(8 * extra)) + low;
    if (value > BigInt(Number.MAX_SAFE_INTEGER)) throw new SevenZipInspectionError(`${what}\u8D85\u8FC7 JavaScript \u5B89\u5168\u6574\u6570\u8303\u56F4\u3002`);
    return Number(value);
  }
};
function bits2(reader, count, what) {
  const out = [];
  for (let i2 = 0; i2 < count; i2 += 8) {
    const b2 = reader.byte(what);
    for (let bit = 7; bit >= 0 && out.length < count; bit -= 1) out.push((b2 & 1 << bit) !== 0);
  }
  return out;
}
function readDigests(reader, count, what) {
  const all = reader.byte(what) !== 0;
  const defined = all ? Array(count).fill(true) : bits2(reader, count, what);
  return defined.map((yes) => yes ? reader.uint32(what) : null);
}
function readStreamCount(reader, what, max2) {
  const value = reader.uint64(what);
  if (!Number.isInteger(value) || value < 1 || value > max2) throw new SevenZipInspectionError(`${what}\u65E0\u6548\u6216\u8D85\u8FC7\u5B89\u5168\u4E0A\u9650 ${max2}\u3002`);
  return value;
}
function readFolder(reader) {
  const coderCount = reader.uint64("Folder \u7F16\u7801\u5668\u6570\u91CF");
  if (!Number.isInteger(coderCount) || coderCount < 1 || coderCount > MAX_CODERS_PER_FOLDER) throw new SevenZipInspectionError("7z Folder \u7F16\u7801\u5668\u6570\u91CF\u65E0\u6548\u6216\u8D85\u8FC7\u5B89\u5168\u4E0A\u9650\u3002");
  const coders = [];
  let totalInStreams = 0;
  let totalOutStreams = 0;
  const streamTotalLimit = MAX_CODERS_PER_FOLDER * MAX_CODER_STREAMS;
  for (let i2 = 0; i2 < coderCount; i2 += 1) {
    const flags = reader.byte("\u7F16\u7801\u5668\u6807\u5FD7");
    if (flags & 128) throw new SevenZipInspectionError("7z \u4F7F\u7528\u4E86\u4E0D\u652F\u6301\u7684\u5907\u9009\u7F16\u7801\u5668\u6807\u8BB0\u3002");
    if (flags & 64) throw new SevenZipInspectionError("7z \u7F16\u7801\u5668\u6807\u5FD7\u5305\u542B\u975E\u6CD5\u4FDD\u7559\u4F4D\u3002");
    const idSize = flags & 15;
    if (idSize < 1 || idSize > 8) throw new SevenZipInspectionError("7z \u7F16\u7801\u5668 ID \u957F\u5EA6\u65E0\u6548\u3002");
    const id = hex(reader.bytes(idSize, "\u7F16\u7801\u5668 ID"));
    let numIn = 1;
    let numOut = 1;
    if (flags & 16) {
      numIn = reader.uint64("\u7F16\u7801\u5668\u8F93\u5165\u6D41\u6570");
      numOut = reader.uint64("\u7F16\u7801\u5668\u8F93\u51FA\u6D41\u6570");
    }
    if (!Number.isInteger(numIn) || !Number.isInteger(numOut) || numIn < 1 || numOut < 1 || numIn > MAX_CODER_STREAMS || numOut > MAX_CODER_STREAMS) {
      throw new SevenZipInspectionError("7z \u7F16\u7801\u5668\u8F93\u5165/\u8F93\u51FA\u6D41\u6570\u91CF\u65E0\u6548\u6216\u8D85\u8FC7\u5B89\u5168\u4E0A\u9650\u3002");
    }
    let props = new Uint8Array();
    if (flags & 32) {
      const size = reader.uint64("\u7F16\u7801\u5668\u5C5E\u6027\u5927\u5C0F");
      if (size > 1024) throw new SevenZipInspectionError("7z \u7F16\u7801\u5668\u5C5E\u6027\u8FC7\u5927\u3002");
      props = reader.bytes(size, "\u7F16\u7801\u5668\u5C5E\u6027").slice();
    }
    coders.push({ id, numIn, numOut, props });
    totalInStreams += numIn;
    totalOutStreams += numOut;
    if (totalInStreams > streamTotalLimit || totalOutStreams > streamTotalLimit) throw new SevenZipInspectionError("7z Folder \u7F16\u7801\u5668\u62D3\u6251\u8D85\u8FC7\u5B89\u5168\u4E0A\u9650\u3002");
  }
  const bindPairCount = totalOutStreams - 1;
  const bindPairs = [];
  const usedInputs = /* @__PURE__ */ new Set();
  const usedOutputs = /* @__PURE__ */ new Set();
  for (let i2 = 0; i2 < bindPairCount; i2 += 1) {
    const input = reader.uint64("BindPair \u8F93\u5165");
    const output = reader.uint64("BindPair \u8F93\u51FA");
    if (input >= totalInStreams || output >= totalOutStreams) throw new SevenZipInspectionError("7z BindPair \u7D22\u5F15\u8D85\u51FA\u7F16\u7801\u5668\u62D3\u6251\u8303\u56F4\u3002");
    if (usedInputs.has(input) || usedOutputs.has(output)) throw new SevenZipInspectionError("7z BindPair \u62D3\u6251\u5305\u542B\u91CD\u590D\u8FDE\u63A5\u3002");
    usedInputs.add(input);
    usedOutputs.add(output);
    bindPairs.push({ input, output });
  }
  const packedStreams = totalInStreams - bindPairCount;
  if (packedStreams < 1 || packedStreams > MAX_PACK_STREAMS) throw new SevenZipInspectionError("7z packed stream \u6570\u91CF\u65E0\u6548\u6216\u8D85\u8FC7\u5B89\u5168\u4E0A\u9650\u3002");
  const packedStreamIndices = [];
  if (packedStreams > 1) {
    const seen = /* @__PURE__ */ new Set();
    for (let i2 = 0; i2 < packedStreams; i2 += 1) {
      const index = reader.uint64("Packed index");
      if (index >= totalInStreams || seen.has(index)) throw new SevenZipInspectionError("7z packed stream \u7D22\u5F15\u65E0\u6548\u6216\u91CD\u590D\u3002");
      seen.add(index);
      packedStreamIndices.push(index);
    }
  }
  return { coders, bindPairs, totalInStreams, totalOutStreams, packedStreamIndices, packedStreams };
}
function readPackInfo(reader, out) {
  out.packPos = reader.uint64("PackPos");
  const count = reader.uint64("Pack stream \u6570\u91CF");
  if (!Number.isInteger(count) || count > MAX_PACK_STREAMS) throw new SevenZipInspectionError("7z pack stream \u6570\u91CF\u8FC7\u5927\u3002");
  const sizes = [];
  let sawSize = false;
  let sawCrc = false;
  let sections = 0;
  for (; ; ) {
    if (++sections > MAX_HEADER_SECTIONS) throw new SevenZipInspectionError("PackInfo \u533A\u6BB5\u6570\u91CF\u8D85\u8FC7\u5B89\u5168\u4E0A\u9650\u3002");
    const id = reader.byte("PackInfo ID");
    if (id === 0) break;
    if (id === 9) {
      if (sawSize) throw new SevenZipInspectionError("PackInfo \u5305\u542B\u91CD\u590D\u7684\u5927\u5C0F\u533A\u6BB5\u3002");
      sawSize = true;
      for (let i2 = 0; i2 < count; i2 += 1) sizes.push(reader.uint64("Pack size"));
    } else if (id === 10) {
      if (sawCrc) throw new SevenZipInspectionError("PackInfo \u5305\u542B\u91CD\u590D\u7684 CRC \u533A\u6BB5\u3002");
      sawCrc = true;
      readDigests(reader, count, "Pack CRC");
    } else throw new SevenZipInspectionError(`PackInfo \u5305\u542B\u672A\u77E5 ID 0x${id.toString(16)}\u3002`);
  }
  if (!sawSize || sizes.length !== count) throw new SevenZipInspectionError("PackInfo \u7F3A\u5C11 pack stream \u5927\u5C0F\u3002");
  out.packSizes = sizes;
}
function readUnpackInfo(reader, out) {
  if (reader.byte("UnPackInfo folder \u6807\u8BB0") !== 11) throw new SevenZipInspectionError("UnPackInfo \u7F3A\u5C11 Folder \u6807\u8BB0\u3002");
  const count = reader.uint64("Folder \u6570\u91CF");
  if (!Number.isInteger(count) || count > MAX_FOLDERS) throw new SevenZipInspectionError("7z Folder \u6570\u91CF\u8FC7\u5927\u3002");
  const external = reader.byte("Folder external");
  if (external !== 0) throw new SevenZipInspectionError("\u6682\u4E0D\u652F\u6301\u5916\u90E8 Folder \u6570\u636E\u3002");
  const foldersRaw = [];
  for (let i2 = 0; i2 < count; i2 += 1) foldersRaw.push(readFolder(reader));
  if (reader.byte("CodersUnPackSize \u6807\u8BB0") !== 12) throw new SevenZipInspectionError("UnPackInfo \u7F3A\u5C11\u89E3\u538B\u5927\u5C0F\u6807\u8BB0\u3002");
  const folders = [];
  for (const raw of foldersRaw) {
    const outputs = raw.totalOutStreams;
    const unpackSizes = [];
    for (let i2 = 0; i2 < outputs; i2 += 1) unpackSizes.push(reader.uint64("Folder \u8F93\u51FA\u5927\u5C0F"));
    folders.push({ ...raw, unpackSizes, crc: null, packStreamIndex: 0, packSize: 0, packOffset: 0, substreamStart: 0, substreamCount: 1 });
  }
  let sawCrc = false;
  let sections = 0;
  for (; ; ) {
    if (++sections > MAX_HEADER_SECTIONS) throw new SevenZipInspectionError("UnPackInfo \u533A\u6BB5\u6570\u91CF\u8D85\u8FC7\u5B89\u5168\u4E0A\u9650\u3002");
    const id = reader.byte("UnPackInfo ID");
    if (id === 0) break;
    if (id !== 10) throw new SevenZipInspectionError(`UnPackInfo \u5305\u542B\u672A\u77E5 ID 0x${id.toString(16)}\u3002`);
    if (sawCrc) throw new SevenZipInspectionError("UnPackInfo \u5305\u542B\u91CD\u590D\u7684 Folder CRC \u533A\u6BB5\u3002");
    sawCrc = true;
    const crcs = readDigests(reader, count, "Folder CRC");
    folders.forEach((folder, i2) => {
      folder.crc = crcs[i2];
    });
  }
  out.folders = folders;
}
function readSubStreamsInfo(reader, out) {
  const folders = out.folders ?? [];
  const raw = { counts: null, explicitSizes: [], crcs: null, sawSize: false };
  let sections = 0;
  for (; ; ) {
    if (++sections > MAX_HEADER_SECTIONS) throw new SevenZipInspectionError("SubStreamsInfo \u533A\u6BB5\u6570\u91CF\u8D85\u8FC7\u5B89\u5168\u4E0A\u9650\u3002");
    const id = reader.byte("SubStreamsInfo ID");
    if (id === 0) break;
    if (id === 13) {
      if (raw.counts !== null) throw new SevenZipInspectionError("SubStreamsInfo \u5305\u542B\u91CD\u590D\u7684\u5B50\u6D41\u6570\u91CF\u533A\u6BB5\u3002");
      const counts = [];
      let total = 0;
      for (let i2 = 0; i2 < folders.length; i2 += 1) {
        const count = readStreamCount(reader, "\u5B50\u6D41\u6570\u91CF", MAX_SUBSTREAMS);
        total += count;
        if (total > MAX_SUBSTREAMS) throw new SevenZipInspectionError("7z \u5B50\u6D41\u603B\u6570\u8D85\u8FC7\u5B89\u5168\u4E0A\u9650\u3002");
        counts.push(count);
      }
      raw.counts = counts;
    } else if (id === 9) {
      if (raw.sawSize) throw new SevenZipInspectionError("SubStreamsInfo \u5305\u542B\u91CD\u590D\u7684\u5927\u5C0F\u533A\u6BB5\u3002");
      raw.sawSize = true;
      const counts = raw.counts ?? folders.map(() => 1);
      for (let folderIndex = 0; folderIndex < folders.length; folderIndex += 1) {
        for (let i2 = 0; i2 + 1 < counts[folderIndex]; i2 += 1) raw.explicitSizes.push(reader.uint64("\u5B50\u6D41\u5927\u5C0F"));
      }
    } else if (id === 10) {
      if (raw.crcs !== null) throw new SevenZipInspectionError("SubStreamsInfo \u5305\u542B\u91CD\u590D\u7684 CRC \u533A\u6BB5\u3002");
      const counts = raw.counts ?? folders.map(() => 1);
      let digestSlots = 0;
      for (let i2 = 0; i2 < folders.length; i2 += 1) {
        if (counts[i2] !== 1 || folders[i2].crc === null) digestSlots += counts[i2];
      }
      raw.crcs = readDigests(reader, digestSlots, "\u5B50\u6D41 CRC");
    } else throw new SevenZipInspectionError(`SubStreamsInfo \u5305\u542B\u672A\u77E5 ID 0x${id.toString(16)}\u3002`);
  }
  out.substreamsRaw = raw;
}
function finalOutputIndex(folder) {
  const boundOutputs = new Set(folder.bindPairs.map((pair) => pair.output));
  const unbound = [];
  for (let index = 0; index < folder.totalOutStreams; index += 1) if (!boundOutputs.has(index)) unbound.push(index);
  if (unbound.length !== 1) throw new SevenZipInspectionError("7z Folder \u8F93\u51FA\u62D3\u6251\u65E0\u6548\u3002");
  return unbound[0];
}
function folderOutputSize(folder) {
  return folder.unpackSizes[finalOutputIndex(folder)] ?? 0;
}
function finalizeSubstreams(out) {
  const folders = out.folders ?? [];
  const raw = out.substreamsRaw ?? { counts: null, explicitSizes: [], crcs: null, sawSize: false };
  const counts = raw.counts ?? folders.map(() => 1);
  if (counts.length !== folders.length) throw new SevenZipInspectionError("7z \u5B50\u6D41\u6570\u91CF\u4E0E Folder \u6570\u91CF\u4E0D\u4E00\u81F4\u3002");
  const sizes = [];
  const crcs = [];
  let explicitCursor = 0;
  let digestCursor = 0;
  let globalIndex = 0;
  for (let folderIndex = 0; folderIndex < folders.length; folderIndex += 1) {
    const folder = folders[folderIndex];
    const count = counts[folderIndex];
    folder.substreamStart = globalIndex;
    folder.substreamCount = count;
    const outputSize = folderOutputSize(folder);
    if (raw.sawSize) {
      let preceding = 0;
      for (let substream = 0; substream + 1 < count; substream += 1) {
        const size = raw.explicitSizes[explicitCursor++];
        if (size === void 0 || size > outputSize - preceding) throw new SevenZipInspectionError("7z \u5B50\u6D41\u5927\u5C0F\u65E0\u6548\u6216\u8D85\u8FC7 Folder \u8F93\u51FA\u5927\u5C0F\u3002");
        sizes.push(size);
        preceding += size;
      }
      sizes.push(outputSize - preceding);
    } else {
      if (count !== 1) throw new SevenZipInspectionError("7z \u591A\u5B50\u6D41 Folder \u7F3A\u5C11\u5B50\u6D41\u5927\u5C0F\u3002");
      sizes.push(outputSize);
    }
    if (count === 1 && folder.crc !== null) {
      crcs.push(folder.crc);
    } else if (raw.crcs !== null) {
      for (let substream = 0; substream < count; substream += 1) {
        if (digestCursor >= raw.crcs.length) throw new SevenZipInspectionError("7z \u5B50\u6D41 CRC \u6570\u91CF\u4E0D\u8DB3\u3002");
        crcs.push(raw.crcs[digestCursor++]);
      }
    } else {
      for (let substream = 0; substream < count; substream += 1) crcs.push(null);
    }
    globalIndex += count;
  }
  if (raw.sawSize && explicitCursor !== raw.explicitSizes.length) throw new SevenZipInspectionError("7z \u5B50\u6D41\u5927\u5C0F\u6570\u91CF\u4E0E\u5B50\u6D41\u62D3\u6251\u4E0D\u4E00\u81F4\u3002");
  if (raw.crcs !== null && digestCursor !== raw.crcs.length) throw new SevenZipInspectionError("7z \u5B50\u6D41 CRC \u6570\u91CF\u4E0E\u5B50\u6D41\u62D3\u6251\u4E0D\u4E00\u81F4\u3002");
  out.substreamSizes = sizes;
  out.substreamCrcs = crcs;
}
function readStreamsInfo(reader) {
  const out = { packPos: 0, packSizes: [], folders: [], substreamSizes: [], substreamCrcs: [] };
  let sawPackInfo = false;
  let sawUnpackInfo = false;
  let sawSubStreamsInfo = false;
  let sections = 0;
  for (; ; ) {
    if (++sections > MAX_HEADER_SECTIONS) throw new SevenZipInspectionError("StreamsInfo \u533A\u6BB5\u6570\u91CF\u8D85\u8FC7\u5B89\u5168\u4E0A\u9650\u3002");
    const id = reader.byte("StreamsInfo ID");
    if (id === 0) break;
    if (id === 6) {
      if (sawPackInfo) throw new SevenZipInspectionError("StreamsInfo \u5305\u542B\u91CD\u590D\u7684 PackInfo \u533A\u6BB5\u3002");
      sawPackInfo = true;
      readPackInfo(reader, out);
    } else if (id === 7) {
      if (sawUnpackInfo) throw new SevenZipInspectionError("StreamsInfo \u5305\u542B\u91CD\u590D\u7684 UnPackInfo \u533A\u6BB5\u3002");
      sawUnpackInfo = true;
      readUnpackInfo(reader, out);
    } else if (id === 8) {
      if (sawSubStreamsInfo) throw new SevenZipInspectionError("StreamsInfo \u5305\u542B\u91CD\u590D\u7684 SubStreamsInfo \u533A\u6BB5\u3002");
      sawSubStreamsInfo = true;
      readSubStreamsInfo(reader, out);
    } else throw new SevenZipInspectionError(`StreamsInfo \u5305\u542B\u672A\u77E5 ID 0x${id.toString(16)}\u3002`);
  }
  const packSizes = out.packSizes ?? [];
  const folders = out.folders ?? [];
  const packedTotal = folders.reduce((sum, folder) => sum + folder.packedStreams, 0);
  if (packedTotal !== packSizes.length) throw new SevenZipInspectionError("7z pack stream \u6570\u91CF\u4E0E Folder \u62D3\u6251\u4E0D\u4E00\u81F4\u3002");
  let packIndex = 0;
  let relativeOffset = out.packPos ?? 0;
  for (const folder of folders) {
    folder.packStreamIndex = packIndex;
    let packSize = 0;
    for (let i2 = 0; i2 < folder.packedStreams; i2 += 1) {
      const size = packSizes[packIndex + i2];
      if (!Number.isSafeInteger(packSize + size)) throw new SevenZipInspectionError("7z packed stream \u603B\u5927\u5C0F\u8D85\u8FC7\u5B89\u5168\u6574\u6570\u8303\u56F4\u3002");
      packSize += size;
    }
    folder.packSize = packSize;
    folder.packOffset = relativeOffset;
    if (!Number.isSafeInteger(relativeOffset + packSize)) throw new SevenZipInspectionError("7z packed stream \u4F4D\u7F6E\u8D85\u8FC7\u5B89\u5168\u6574\u6570\u8303\u56F4\u3002");
    relativeOffset += packSize;
    packIndex += folder.packedStreams;
  }
  finalizeSubstreams(out);
  return out;
}
function skipArchiveProperties(reader) {
  let properties = 0;
  for (; ; ) {
    if (++properties > MAX_SKIP_PROPERTIES) throw new SevenZipInspectionError("ArchiveProperties \u5C5E\u6027\u6570\u91CF\u8D85\u8FC7\u5B89\u5168\u4E0A\u9650\u3002");
    const id = reader.byte("ArchiveProperties ID");
    if (id === 0) return;
    const size = reader.uint64("ArchiveProperties \u5927\u5C0F");
    reader.bytes(size, "ArchiveProperties \u6570\u636E");
  }
}
function readFilesInfo(reader) {
  const count = reader.uint64("\u6587\u4EF6\u6570\u91CF");
  if (!Number.isInteger(count) || count > MAX_FILES) throw new SevenZipInspectionError("7z \u6587\u4EF6\u6570\u91CF\u8FC7\u5927\u3002");
  const names = Array(count).fill("");
  const emptyStream = Array(count).fill(false);
  const emptyFile = Array(count).fill(false);
  const seenKnownProperties = /* @__PURE__ */ new Set();
  let properties = 0;
  for (; ; ) {
    if (++properties > MAX_HEADER_SECTIONS) throw new SevenZipInspectionError("FilesInfo \u5C5E\u6027\u6570\u91CF\u8D85\u8FC7\u5B89\u5168\u4E0A\u9650\u3002");
    const id = reader.byte("FilesInfo \u5C5E\u6027 ID");
    if (id === 0) break;
    if ((id === 17 || id === 14 || id === 15) && seenKnownProperties.has(id)) {
      throw new SevenZipInspectionError("FilesInfo \u5305\u542B\u91CD\u590D\u7684\u5173\u952E\u5C5E\u6027\u533A\u6BB5\u3002");
    }
    seenKnownProperties.add(id);
    const size = reader.uint64("FilesInfo \u5C5E\u6027\u5927\u5C0F");
    if (size > reader.data.length - reader.pos) throw new SevenZipInspectionError("FilesInfo \u5C5E\u6027\u8D85\u51FA\u5934\u90E8\u8303\u56F4\u3002");
    const end = reader.pos + size;
    if (id === 17) {
      const external = reader.byte("\u6587\u4EF6\u540D external");
      if (external !== 0) reader.pos = end;
      else {
        for (let i2 = 0; i2 < count; i2 += 1) {
          const start = reader.pos;
          while (reader.pos + 1 < end && !(reader.data[reader.pos] === 0 && reader.data[reader.pos + 1] === 0)) reader.pos += 2;
          names[i2] = decoder2.decode(reader.data.subarray(start, reader.pos));
          reader.pos += 2;
        }
      }
    } else if (id === 14) {
      const values = bits2(reader, count, "EmptyStream");
      values.forEach((v, i2) => emptyStream[i2] = v);
    } else if (id === 15) {
      const emptyCount = emptyStream.filter(Boolean).length;
      const values = bits2(reader, emptyCount, "EmptyFile");
      let at = 0;
      for (let i2 = 0; i2 < count; i2 += 1) if (emptyStream[i2]) emptyFile[i2] = values[at++] ?? false;
    }
    reader.pos = end;
  }
  return { count, names, emptyStream, emptyFile };
}
function parseHeader(data) {
  const reader = new Reader2(data);
  const id = reader.byte("7z \u5934\u7C7B\u578B");
  if (id === 23) {
    const streams2 = readStreamsInfo(reader);
    return { kind: "encoded", streams: streams2, files: null, endPos: reader.pos };
  }
  if (id !== 1) throw new SevenZipInspectionError("7z NextHeader \u65E2\u4E0D\u662F\u666E\u901A Header \u4E5F\u4E0D\u662F EncodedHeader\u3002");
  let streams = null;
  let files = null;
  let sawArchiveProperties = false;
  let sawAdditionalStreamsInfo = false;
  let sections = 0;
  for (; ; ) {
    if (++sections > MAX_HEADER_SECTIONS) throw new SevenZipInspectionError("7z Header \u533A\u6BB5\u6570\u91CF\u8D85\u8FC7\u5B89\u5168\u4E0A\u9650\u3002");
    const section = reader.byte("7z Header ID");
    if (section === 0) break;
    if (section === 2) {
      if (sawArchiveProperties) throw new SevenZipInspectionError("7z Header \u5305\u542B\u91CD\u590D\u7684 ArchiveProperties \u533A\u6BB5\u3002");
      sawArchiveProperties = true;
      skipArchiveProperties(reader);
    } else if (section === 4) {
      if (streams) throw new SevenZipInspectionError("7z Header \u5305\u542B\u91CD\u590D\u7684 MainStreamsInfo \u533A\u6BB5\u3002");
      streams = readStreamsInfo(reader);
    } else if (section === 5) {
      if (files) throw new SevenZipInspectionError("7z Header \u5305\u542B\u91CD\u590D\u7684 FilesInfo \u533A\u6BB5\u3002");
      files = readFilesInfo(reader);
    } else if (section === 3) {
      if (sawAdditionalStreamsInfo) throw new SevenZipInspectionError("7z Header \u5305\u542B\u91CD\u590D\u7684 AdditionalStreamsInfo \u533A\u6BB5\u3002");
      sawAdditionalStreamsInfo = true;
      readStreamsInfo(reader);
    } else throw new SevenZipInspectionError(`7z Header \u5305\u542B\u6682\u4E0D\u652F\u6301\u7684\u533A\u6BB5 0x${section.toString(16)}\u3002`);
  }
  if (!streams) throw new SevenZipInspectionError("7z \u666E\u901A Header \u7F3A\u5C11 MainStreamsInfo\u3002");
  return { kind: "raw", streams, files, endPos: reader.pos };
}
function validateDecryptedSevenZipHeader(data) {
  if (data.length === 0 || data[0] !== 1) return false;
  try {
    const parsed = parseHeader(data);
    if (parsed.kind !== "raw" || parsed.endPos > data.length) return false;
    for (let index = parsed.endPos; index < data.length; index += 1) if (data[index] !== 0) return false;
    return true;
  } catch {
    return false;
  }
}
function codecName(id) {
  if (id === COPY_ID) return "copy";
  if (id === LZMA_ID) return "lzma";
  if (id === LZMA2_ID) return "lzma2";
  if (id === DEFLATE_ID) return "deflate";
  return "unknown";
}
var FILTER_NAMES = {
  "03": "Delta",
  "04": "BCJ/x86",
  "05": "BCJ-PPC",
  "06": "BCJ-IA64",
  "07": "BCJ-ARM",
  "08": "BCJ-ARMThumb",
  "09": "BCJ-SPARC",
  "03030103": "BCJ/x86",
  "0303011b": "BCJ2",
  "03030205": "BCJ-PPC",
  "03030401": "BCJ-IA64",
  "03030501": "BCJ-ARM",
  "03030701": "BCJ-ARMThumb",
  "03030805": "BCJ-SPARC"
};
function unsupportedCoderLabel(id) {
  const filter = FILTER_NAMES[id];
  if (filter) return `${filter} \u8FC7\u6EE4\u5668`;
  return `\u4E0D\u53D7\u652F\u6301\u7684\u7F16\u7801\u5668 0x${id}`;
}
function classifyFolder(folder) {
  const aesIndexes = folder.coders.map((coder, index) => coder.id === AES_ID ? index : -1).filter((index) => index >= 0);
  if (aesIndexes.length === 0) return null;
  const aesIndex = aesIndexes[0];
  const unsupported = (reason) => ({ aesIndex, innerCoderIndex: -1, innerCodec: "unknown", unsupportedReason: reason });
  if (aesIndexes.length !== 1) return unsupported("\u8BE5 7z Folder \u5305\u542B\u591A\u4E2A AES \u7F16\u7801\u5668\uFF0C\u7F16\u7801\u5668\u94FE\u4E0D\u53D7\u652F\u6301\u3002");
  const simpleStreams = folder.packedStreams === 1 && folder.coders.every((coder) => coder.numIn === 1 && coder.numOut === 1);
  if (!simpleStreams) return unsupported("\u8BE5 7z \u4F7F\u7528\u590D\u6742\u7684\u591A\u8F93\u5165/\u591A\u8F93\u51FA\u7F16\u7801\u5668\u62D3\u6251\uFF0C\u6D4F\u89C8\u5668\u9A8C\u8BC1\u5668\u548C hashcat 11600 \u5BFC\u51FA\u5747\u4E0D\u652F\u6301\u3002");
  if (folder.coders.length === 1) return { aesIndex, innerCoderIndex: aesIndex, innerCodec: "copy" };
  if (folder.coders.length === 2 && aesIndex === 0) {
    const inner = codecName(folder.coders[1].id);
    if (inner !== "unknown") return { aesIndex, innerCoderIndex: 1, innerCodec: inner };
    return unsupported(`\u8BE5 7z \u5728 AES \u540E\u4F7F\u7528${unsupportedCoderLabel(folder.coders[1].id)}\uFF0C\u65E0\u6CD5\u5B89\u5168\u9A8C\u8BC1\u6216\u5BFC\u51FA\u4E3A hashcat 11600\u3002`);
  }
  const unsupportedAfterAes = folder.coders.slice(aesIndex + 1).find((coder) => codecName(coder.id) === "unknown");
  const detail = unsupportedAfterAes ? unsupportedCoderLabel(unsupportedAfterAes.id) : "\u591A\u6BB5\u7F16\u7801\u5668\u94FE\u6216\u975E\u6807\u51C6 AES \u987A\u5E8F";
  return unsupported(`\u8BE5 7z \u4F7F\u7528${detail}\uFF0C\u6D4F\u89C8\u5668\u9A8C\u8BC1\u5668\u548C hashcat 11600 \u5BFC\u51FA\u5747\u4E0D\u652F\u6301\u3002`);
}
function aesProps(props) {
  if (props.length === 0) return { numCyclesPower: 0, salt: new Uint8Array(), iv: new Uint8Array(16), originalIvLength: 0 };
  const b0 = props[0], numCyclesPower = b0 & 63;
  if ((b0 & 192) === 0) {
    if (props.length !== 1) throw new SevenZipInspectionError("7z AES \u5C5E\u6027\u957F\u5EA6\u65E0\u6548\u3002");
    return { numCyclesPower, salt: new Uint8Array(), iv: new Uint8Array(16), originalIvLength: 0 };
  }
  if (props.length < 2) throw new SevenZipInspectionError("7z AES \u5C5E\u6027\u4E0D\u5B8C\u6574\u3002");
  const b1 = props[1];
  const saltSize = (b0 >> 7 & 1) + (b1 >> 4);
  const ivSize = (b0 >> 6 & 1) + (b1 & 15);
  if (props.length !== 2 + saltSize + ivSize) throw new SevenZipInspectionError("7z AES salt/IV \u957F\u5EA6\u4E0E\u5C5E\u6027\u4E0D\u7B26\u3002");
  const salt = props.slice(2, 2 + saltSize);
  const iv = new Uint8Array(16);
  iv.set(props.slice(2 + saltSize, 2 + saltSize + ivSize));
  return { numCyclesPower, salt, iv, originalIvLength: ivSize };
}
function makeHash(target) {
  const dataType = target.innerCodec === "copy" ? 0 : target.innerCodec === "lzma" ? 1 : target.innerCodec === "lzma2" ? 2 : target.innerCodec === "deflate" ? 7 : -1;
  const problems = [];
  if (dataType < 0) problems.push("\u5185\u5C42\u7F16\u7801\u5668\u4E0D\u53D7 hashcat 11600 \u652F\u6301");
  if (!Number.isInteger(target.numCyclesPower) || target.numCyclesPower < 0 || target.numCyclesPower > 31) problems.push("KDF \u8FED\u4EE3\u6307\u6570\u4E0D\u5728 hashcat 11600 \u652F\u6301\u7684 0 \u5230 31 \u8303\u56F4\u5185");
  if (target.salt.length !== 0) problems.push("hashcat 11600 \u4E0D\u652F\u6301\u975E\u7A7A salt");
  if (target.encryptedData.length === 0) problems.push("\u52A0\u5BC6\u6570\u636E\u4E3A\u7A7A");
  if (target.encryptedData.length % 16 !== 0) problems.push("\u52A0\u5BC6\u6570\u636E\u957F\u5EA6\u4E0D\u662F AES \u5757\u5927\u5C0F\u7684\u6574\u6570\u500D");
  if (target.encryptedData.length > SEVENZIP_HASHCAT_MAX_ENCRYPTED_BYTES) problems.push("\u52A0\u5BC6\u6570\u636E\u8D85\u8FC7 hashcat 11600 \u5B98\u65B9 8 MiB \u4E0A\u9650");
  if (target.unpackedSize === 0) problems.push("\u89E3\u5BC6\u6D41\u5927\u5C0F\u4E3A\u7A7A");
  if (target.unpackedSize > target.encryptedData.length) problems.push("\u89E3\u5BC6\u6D41\u5927\u5C0F\u8D85\u8FC7\u52A0\u5BC6\u6570\u636E\u957F\u5EA6");
  if (target.uncompressedSize === 0) problems.push("CRC \u76EE\u6807\u660E\u6587\u5927\u5C0F\u4E3A\u7A7A");
  if (target.crc32 === null) problems.push("\u7F3A\u5C11\u53EF\u7528\u4E8E\u9A8C\u8BC1\u7684 CRC32");
  if (dataType > 0 && String(target.uncompressedSize).length > 7) problems.push("CRC \u6570\u636E\u957F\u5EA6\u8D85\u51FA hashcat 11600 \u89E3\u6790\u4E0A\u9650");
  if (target.innerCodec === "lzma" && (target.innerCodecProps?.length ?? 0) !== 5) problems.push("LZMA \u5C5E\u6027\u957F\u5EA6\u65E0\u6548");
  if (target.innerCodec === "lzma2" && (target.innerCodecProps?.length ?? 0) !== 1) problems.push("LZMA2 \u5C5E\u6027\u957F\u5EA6\u65E0\u6548");
  if (target.substreamOffset !== 0) problems.push("\u76EE\u6807 CRC \u5C5E\u4E8E Folder \u7684\u540E\u7EED\u5B50\u6D41\uFF0C\u800C hashcat 11600 \u53EA\u80FD\u6821\u9A8C\u9996\u4E2A\u5B50\u6D41/Folder CRC");
  const exportable = problems.length === 0;
  let hashString = null;
  if (exportable) {
    const base = `$7z$${dataType}$${target.numCyclesPower}$${target.salt.length}$${hex(target.salt)}$${target.originalIvLength ?? 16}$${hex(target.iv)}$${target.crc32}$${target.encryptedData.length}$${target.unpackedSize}$${hex(target.encryptedData)}`;
    hashString = dataType === 0 ? base : `${base}$${target.uncompressedSize}$${hex(target.innerCodecProps ?? new Uint8Array())}`;
  }
  return {
    format: "7z",
    hashcatMode: 11600,
    hashString,
    hashcatExportable: exportable,
    hashcatExportNotice: exportable ? void 0 : `\u8BE5 7z \u4E0D\u6EE1\u8DB3 hashcat 11600 \u5BFC\u51FA\u7EA6\u675F\uFF08${problems.join("\uFF1B")}\uFF09\uFF0C\u672A\u751F\u6210 $7z$ \u54C8\u5E0C\u5B57\u7B26\u4E32\u3002`,
    targetEntryName: target.entryName,
    targetEntrySize: target.uncompressedSize,
    target
  };
}
function validateStreamGeometry(streams, blobSize, packedDataEnd) {
  for (const folder of streams.folders) {
    if (folder.packedStreams < 1) throw new SevenZipInspectionError("7z Folder \u7F3A\u5C11\u6709\u6548\u7684 packed stream\u3002");
    const start = SIG_HEADER_SIZE + folder.packOffset;
    const end = start + folder.packSize;
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start < SIG_HEADER_SIZE || end < start || end > blobSize || end > packedDataEnd) {
      throw new SevenZipInspectionError("7z packed stream \u4F4D\u7F6E\u6216\u5927\u5C0F\u8D85\u51FA\u5F52\u6863\u6570\u636E\u8FB9\u754C\u3002");
    }
  }
}
function outputSizeAtCoder(folder, coderIndex) {
  let outputOffset = 0;
  for (let index = 0; index < coderIndex; index += 1) outputOffset += folder.coders[index].numOut;
  return folder.unpackSizes[outputOffset] ?? 0;
}
function fileNameForSubstream(files, substreamIndex) {
  if (!files) return null;
  let cursor = 0;
  for (let index = 0; index < files.count; index += 1) {
    if (files.emptyStream[index]) continue;
    if (cursor === substreamIndex) return files.names[index] || null;
    cursor += 1;
  }
  return null;
}
function candidatePrefixSize(candidate) {
  return candidate.substreamOffset + candidate.substreamSize;
}
function candidateViable(candidate) {
  return !candidate.classification.unsupportedReason && candidate.folder.packSize > 0 && candidate.folder.packSize % 16 === 0 && candidate.aesUnpackedSize > 0 && candidate.aesUnpackedSize <= candidate.folder.packSize && candidate.substreamSize > 0 && Number.isSafeInteger(candidatePrefixSize(candidate)) && candidatePrefixSize(candidate) <= candidate.folderUncompressedSize && candidate.substreamCrc !== null;
}
function candidateHashcatPotential(candidate) {
  if (!candidateViable(candidate) || candidate.substreamOffset !== 0) return false;
  const codec = candidate.classification.innerCodec;
  if (codec !== "copy" && codec !== "lzma" && codec !== "lzma2" && codec !== "deflate") return false;
  if (!Number.isInteger(candidate.aes.numCyclesPower) || candidate.aes.numCyclesPower < 0 || candidate.aes.numCyclesPower > 31) return false;
  if (candidate.aes.salt.length !== 0 || candidate.folder.packSize > SEVENZIP_HASHCAT_MAX_ENCRYPTED_BYTES) return false;
  if (codec !== "copy" && String(candidate.substreamSize).length > 7) return false;
  const props = candidate.classification.innerCoderIndex >= 0 && candidate.classification.innerCoderIndex !== candidate.classification.aesIndex ? candidate.folder.coders[candidate.classification.innerCoderIndex].props : new Uint8Array();
  if (codec === "lzma" && props.length !== 5) return false;
  if (codec === "lzma2" && props.length !== 1) return false;
  return true;
}
function chooseCandidate(candidates) {
  let best;
  for (const candidate of candidates) {
    if (!candidateViable(candidate)) continue;
    if (!best) {
      best = candidate;
      continue;
    }
    const prefixDelta = candidatePrefixSize(candidate) - candidatePrefixSize(best);
    if (prefixDelta < 0 || prefixDelta === 0 && candidateHashcatPotential(candidate) && !candidateHashcatPotential(best)) best = candidate;
  }
  return best ?? candidates[0];
}
function decodeBoundedDeflateHeader(input, expectedSize) {
  const chunks = [];
  let total = 0;
  let overflow = false;
  let done = false;
  const inflater = new Inflate((chunk, final) => {
    if (overflow) return;
    if (total + chunk.length > expectedSize) {
      overflow = true;
      return;
    }
    chunks.push(chunk.slice());
    total += chunk.length;
    if (final) done = true;
  });
  inflater.push(input, true);
  if (overflow || !done || total !== expectedSize) {
    throw new SevenZipInspectionError("7z Deflate \u538B\u7F29\u5934\u90E8\u89E3\u538B\u5931\u8D25\u3002");
  }
  const out = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.length;
  }
  return out;
}
async function tryDecodeUnencryptedEncodedHeader(blob, streams) {
  if (streams.folders.length !== 1) return null;
  const folder = streams.folders[0];
  if (folder.coders.some((coder2) => coder2.id === AES_ID)) return null;
  if (folder.coders.length !== 1) return null;
  const coder = folder.coders[0];
  if (coder.numIn !== 1 || coder.numOut !== 1) return null;
  const unpackedSize = folder.unpackSizes[0] ?? 0;
  if (folder.packSize === 0 || unpackedSize < 2 || folder.packSize > MAX_NEXT_HEADER || unpackedSize > MAX_NEXT_HEADER) {
    return null;
  }
  const packed = await read(blob, SIG_HEADER_SIZE + folder.packOffset, folder.packSize, "7z \u538B\u7F29\u5934\u90E8");
  let headerBytes;
  try {
    if (coder.id === COPY_ID) {
      if (packed.length < unpackedSize) throw new Error("Copy header too short");
      headerBytes = packed.subarray(0, unpackedSize);
    } else if (coder.id === LZMA_ID) {
      headerBytes = decodeLzma1(packed, coder.props, unpackedSize, MAX_NEXT_HEADER);
    } else if (coder.id === LZMA2_ID) {
      headerBytes = decodeLzma2(packed, coder.props, unpackedSize, MAX_NEXT_HEADER);
    } else if (coder.id === DEFLATE_ID) {
      headerBytes = decodeBoundedDeflateHeader(packed, unpackedSize);
    } else {
      return null;
    }
  } catch {
    throw new SevenZipInspectionError("7z \u538B\u7F29\u5934\u90E8\u89E3\u538B\u5931\u8D25\uFF0C\u6587\u4EF6\u53EF\u80FD\u5DF2\u635F\u574F\u3002");
  }
  const expectedCrc = folder.crc ?? streams.substreamCrcs[folder.substreamStart] ?? null;
  if (expectedCrc !== null && crc32(headerBytes) !== expectedCrc) {
    throw new SevenZipInspectionError("7z \u538B\u7F29\u5934\u90E8 CRC32 \u6821\u9A8C\u5931\u8D25\u3002");
  }
  return headerBytes;
}
async function inspectSevenZip(blob) {
  const head = await read(blob, 0, Math.min(SIG_HEADER_SIZE, blob.size), "7z \u7B7E\u540D\u5934");
  if (head.length < SIG_HEADER_SIZE || !SIG.every((b2, i2) => head[i2] === b2)) throw new SevenZipInspectionError("\u6587\u4EF6\u4E0D\u662F\u6709\u6548\u7684 7z \u683C\u5F0F\u3002");
  const view = new DataView(head.buffer, head.byteOffset, head.byteLength);
  const startCrc = view.getUint32(8, true);
  if (crc32(head.subarray(12, 32)) !== startCrc) throw new SevenZipInspectionError("7z StartHeader CRC32 \u6821\u9A8C\u5931\u8D25\u3002");
  const nextOffset = Number(view.getBigUint64(12, true));
  const nextSize = Number(view.getBigUint64(20, true));
  const nextCrc = view.getUint32(28, true);
  if (!Number.isSafeInteger(nextOffset) || !Number.isSafeInteger(nextSize) || nextSize < 2 || nextSize > MAX_NEXT_HEADER || SIG_HEADER_SIZE + nextOffset + nextSize > blob.size) {
    throw new SevenZipInspectionError("7z NextHeader \u504F\u79FB\u6216\u5927\u5C0F\u65E0\u6548\u3002");
  }
  const nextHeader = await read(blob, SIG_HEADER_SIZE + nextOffset, nextSize, "7z NextHeader");
  if (crc32(nextHeader) !== nextCrc) throw new SevenZipInspectionError("7z NextHeader CRC32 \u6821\u9A8C\u5931\u8D25\u3002");
  let parsed = parseHeader(nextHeader);
  validateStreamGeometry(parsed.streams, blob.size, SIG_HEADER_SIZE + nextOffset);
  if (parsed.kind === "encoded") {
    const unpackedHeader = await tryDecodeUnencryptedEncodedHeader(blob, parsed.streams);
    if (unpackedHeader !== null) {
      const decoded = parseHeader(unpackedHeader);
      if (decoded.kind !== "raw") {
        throw new SevenZipInspectionError("7z \u538B\u7F29\u5934\u90E8\u89E3\u538B\u540E\u4E0D\u662F\u6709\u6548\u7684 Header \u8BB0\u5F55\u3002");
      }
      validateStreamGeometry(decoded.streams, blob.size, SIG_HEADER_SIZE + nextOffset);
      parsed = decoded;
    }
  }
  let entries = parsed.files ? parsed.files.count - parsed.files.emptyStream.filter(Boolean).length : 0;
  const directories = parsed.files ? parsed.files.emptyStream.filter((v, i2) => v && parsed.files.emptyFile[i2]).length : 0;
  entries = Math.max(0, entries);
  let encryptedEntries = 0;
  const candidates = [];
  for (const folder of parsed.streams.folders) {
    const classification = classifyFolder(folder);
    if (!classification) continue;
    encryptedEntries += 1;
    const aes = aesProps(folder.coders[classification.aesIndex].props);
    const aesUnpackedSize = outputSizeAtCoder(folder, classification.aesIndex);
    const folderUncompressedSize = folderOutputSize(folder);
    let substreamOffset2 = 0;
    for (let localSubstream = 0; localSubstream < folder.substreamCount; localSubstream += 1) {
      const globalSubstreamIndex = folder.substreamStart + localSubstream;
      const substreamSize = parsed.streams.substreamSizes[globalSubstreamIndex] ?? 0;
      candidates.push({
        folder,
        classification,
        aes,
        aesUnpackedSize,
        folderUncompressedSize,
        globalSubstreamIndex,
        substreamOffset: substreamOffset2,
        substreamSize,
        substreamCrc: parsed.streams.substreamCrcs[globalSubstreamIndex] ?? null
      });
      substreamOffset2 += substreamSize;
    }
  }
  const chosen = chooseCandidate(candidates);
  let target = null;
  let hash = null;
  let reason;
  if (parsed.kind === "encoded" && !chosen) reason = "7z \u4F7F\u7528\u4E86\u5934\u90E8\u52A0\u5BC6\uFF0C\u4F46\u672A\u80FD\u8BC6\u522B AES-256-SHA256 \u52A0\u5BC6\u5934\u90E8\u7F16\u7801\u5668\u3002";
  if (!chosen) reason ??= parsed.kind === "encoded" ? "7z \u52A0\u5BC6\u5934\u90E8\u7ED3\u6784\u4E0D\u53D7\u652F\u6301\u3002" : "\u8BE5 7z \u672A\u68C0\u6D4B\u5230 AES-256 \u52A0\u5BC6\u6570\u636E\u6D41\u3002";
  if (chosen) {
    if (chosen.classification.unsupportedReason) reason = chosen.classification.unsupportedReason;
    else if (chosen.folder.packSize === 0 || chosen.aesUnpackedSize === 0 || chosen.substreamSize === 0) reason = "\u76EE\u6807 7z \u52A0\u5BC6\u6D41\u6216 CRC \u660E\u6587\u4E3A\u7A7A\uFF0C\u65E0\u6CD5\u53EF\u9760\u9A8C\u8BC1\u5019\u9009\u5BC6\u7801\u3002";
    else if (chosen.folder.packSize % 16 !== 0 || chosen.aesUnpackedSize > chosen.folder.packSize) reason = "\u76EE\u6807 7z AES \u52A0\u5BC6\u6D41\u957F\u5EA6\u65E0\u6548\u3002";
    else if (chosen.substreamCrc === null) reason = "\u76EE\u6807 7z \u7F3A\u5C11\u53EF\u7528\u4E8E\u9A8C\u8BC1\u7684 CRC32\uFF0C\u65E0\u6CD5\u53EF\u9760\u9A8C\u8BC1\u5019\u9009\u5BC6\u7801\u3002";
    else if (chosen.folder.packSize > SEVENZIP_BROWSER_MAX_ENCRYPTED_BYTES) reason = "\u76EE\u6807 7z \u52A0\u5BC6\u6D41\u8D85\u8FC7 16 MiB \u6D4F\u89C8\u5668\u5B89\u5168\u4E0A\u9650\uFF0C\u6682\u4E0D\u652F\u6301\u6D4F\u89C8\u5668\u5185\u78B0\u649E\u3002";
    else if (candidatePrefixSize(chosen) > SEVENZIP_BROWSER_MAX_UNCOMPRESSED_BYTES) reason = "\u76EE\u6807 7z \u5B50\u6D41\u524D\u7F00\u89E3\u538B\u5927\u5C0F\u8D85\u8FC7 16 MiB \u6D4F\u89C8\u5668\u5B89\u5168\u4E0A\u9650\uFF0C\u6682\u4E0D\u652F\u6301\u6D4F\u89C8\u5668\u5185\u78B0\u649E\u3002";
    else if (chosen.aes.numCyclesPower > 22 && chosen.aes.numCyclesPower !== 63) reason = `7z KDF \u8FED\u4EE3\u6307\u6570 ${chosen.aes.numCyclesPower} \u8D85\u8FC7\u6D4F\u89C8\u5668\u5B89\u5168\u4E0A\u9650 22\uFF1B\u4ECD\u53EF\u6309 hashcat 11600 \u652F\u6301\u60C5\u51B5\u5BFC\u51FA\u54C8\u5E0C\u5E76\u6539\u7528\u684C\u9762 Hashcat\u3002`;
    if (chosen.folder.packSize <= SEVENZIP_BROWSER_MAX_ENCRYPTED_BYTES) {
      const absolute = SIG_HEADER_SIZE + chosen.folder.packOffset;
      const encryptedData = await read(blob, absolute, chosen.folder.packSize, "7z \u52A0\u5BC6\u6570\u636E\u6D41");
      const globalSubstreamIndex = chosen.globalSubstreamIndex;
      const innerCodec = chosen.classification.innerCodec;
      const singleCopyStream = innerCodec === "copy" && chosen.folder.substreamCount === 1;
      target = {
        kind: "sevenZip",
        entryName: parsed.kind === "encoded" ? "\u52A0\u5BC6\u5934\u90E8" : fileNameForSubstream(parsed.files, globalSubstreamIndex) || "\u52A0\u5BC6\u6570\u636E",
        headerEncrypted: parsed.kind === "encoded",
        numCyclesPower: chosen.aes.numCyclesPower,
        salt: chosen.aes.salt,
        iv: chosen.aes.iv,
        originalIvLength: chosen.aes.originalIvLength,
        encryptedData,
        unpackedSize: chosen.aesUnpackedSize,
        uncompressedSize: chosen.substreamSize,
        substreamOffset: chosen.substreamOffset,
        folderUnpackedPrefixSize: candidatePrefixSize(chosen),
        folderUncompressedSize: chosen.folderUncompressedSize,
        crc32: chosen.substreamCrc,
        innerCodec,
        innerCodecProps: chosen.classification.innerCoderIndex >= 0 && chosen.classification.innerCoderIndex !== chosen.classification.aesIndex ? chosen.folder.coders[chosen.classification.innerCoderIndex].props : void 0,
        decryptedCrc32: singleCopyStream ? chosen.substreamCrc : null
      };
      hash = makeHash(target);
    }
  }
  const encrypted = encryptedEntries > 0 || parsed.kind === "encoded";
  return {
    archiveFormat: "7z",
    entries,
    directories,
    encryptedEntries: encrypted ? Math.max(1, encryptedEntries) : 0,
    encryption: encrypted ? ["7z AES-256-SHA256"] : [],
    primaryEncryption: encrypted ? "sevenZipAes" : "none",
    primaryEncryptionLabel: encrypted ? parsed.kind === "encoded" ? "7z AES-256\uFF08\u52A0\u5BC6\u5934\u90E8\uFF09" : "7z AES-256" : "\u65E0\u52A0\u5BC6",
    hash,
    crackable: target !== null && !reason,
    unrecoverableReason: reason
  };
}

// node_modules/@zip.js/zip.js/lib/zip-fs-wasm.js
init_configuration();

// node_modules/@zip.js/zip.js/lib/core/web-worker-inline-wasm.js
var t = new Uint8Array(288);
t.fill(8, 0, 144), t.fill(9, 144, 256), t.fill(7, 256, 280), t.fill(8, 280, 288), new Uint8Array(30).fill(5);
var n = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
var e = (t3) => t3({ workerURI: (t4) => {
  const e3 = "text/javascript";
  let r2 = '!function(t){"function"==typeof define&&define.amd?define(t):t()}(function(){"use strict";const{Array:t,Object:n,Number:e,Math:o,Error:r,Uint8Array:c,Uint16Array:s,Uint32Array:a,Int32Array:i,Map:f,DataView:u,Promise:w,TextEncoder:l,crypto:d,postMessage:p,TransformStream:h,ReadableStream:y,WritableStream:m,CompressionStream:S,DecompressionStream:g}=self,v=void 0,b="undefined",k="function",z=new c,C=[[],[],[],[],[],[],[],[]];for(let t=0;t<256;t++){let n=t;for(let t=0;t<8;t++)n=1&n?n>>>1^3988292384:n>>>1;C[0][t]=n}for(let t=0;t<256;t++)for(let n=1;n<8;n++){const e=C[n-1][t];C[n][t]=e>>>8^C[0][255&e]}const[I,M,A,E,R,x,P,D]=C;class F{constructor(t){this.o=t||-1}append(t){let n=0|this.o;const e=0|t.length;let o=0;if(e>=8&&t.buffer){const r=new u(t.buffer,t.byteOffset,e),c=e-8;for(;o<=c;o+=8){const t=n^r.getInt32(o,!0),e=r.getInt32(o+4,!0);n=D[255&t]^P[t>>>8&255]^x[t>>>16&255]^R[t>>>24&255]^E[255&e]^A[e>>>8&255]^M[e>>>16&255]^I[e>>>24&255]}}for(;o<e;o++)n=n>>>8^I[255&(n^t[o])];this.o=n}get(){return~this.o}}class U extends h{constructor(){let t;const n=new F;super({transform(t,e){n.append(t),e.enqueue(t)},flush(){const e=new c(4);new u(e.buffer).setUint32(0,n.get()),t.value=e}}),t=this}}function B(t,n){const e=new c(t.length+n.length);return e.set(t),e.set(n,t.length),e}function W(t){return new u(t.buffer,t.byteOffset,t.byteLength)}const O=64,V=20,K=new c([128]),T=new c(1),_=new i([1732584193,4023233417,2562383102,271733878,3285377520]),j=new c(256),H=new i(256),L=new i(256),Z=new i(256),N=new i(256);let q=!1;function G(t,n){!function(){if(!q){let t=1,n=1;do{t=255&(t^t<<1^(128&t?27:0)),n=255&(n^n<<1),n=255&(n^n<<2),n=255&(n^n<<4),128&n&&(n^=9),j[t]=255&(n^(n<<1|n>>7)^(n<<2|n>>6)^(n<<3|n>>5)^(n<<4|n>>4)^99)}while(1!=t);j[0]=99;for(let t=0;t<256;t++){const n=j[t],e=Y(n),o=e<<24|n<<16|n<<8|e^n;H[t]=o,L[t]=o>>>8|o<<24,Z[t]=o>>>16|o<<16,N[t]=o>>>24|o<<8}q=!0}}();const e=new i(60),o=function(t,n){const e=t.length>>2,o=e+6,r=4*(o+1);let c=1;for(let o=0;o<e;o++)n[o]=t[4*o]<<24|t[4*o+1]<<16|t[4*o+2]<<8|t[4*o+3];for(let t=e;t<r;t++){let o=n[t-1];t%e==0?(o=Q(o<<8|o>>>24)^c<<24,c=Y(c)):e>6&&t%e==4&&(o=Q(o)),n[t]=n[t-e]^o}return o}(t,e),r=new i(4),c=J(n);let s=0,a=0,f=0,w=0;return{process(t,n){n&&c.update(t,0,t.length),function(t){const n=new u(t.buffer,t.byteOffset,t.byteLength),e=t.length;let o=0;for(;o+16<=e;o+=16)l(),n.setInt32(o,n.getInt32(o)^r[0]),n.setInt32(o+4,n.getInt32(o+4)^r[1]),n.setInt32(o+8,n.getInt32(o+8)^r[2]),n.setInt32(o+12,n.getInt32(o+12)^r[3]);if(o<e){l();for(let n=0;o<e;o++,n++)t[o]^=r[n>>2]>>>24-8*(3&n)}}(t),n||c.update(t,0,t.length)},digest:()=>c.digest()};function l(){s=s+1|0,s||(a=a+1|0,a||(f=f+1|0,f||(w=w+1|0)));let t=X(s)^e[0],n=X(a)^e[1],c=X(f)^e[2],i=X(w)^e[3],u=H[t>>>24]^L[n>>>16&255]^Z[c>>>8&255]^N[255&i]^e[4],l=H[n>>>24]^L[c>>>16&255]^Z[i>>>8&255]^N[255&t]^e[5],d=H[c>>>24]^L[i>>>16&255]^Z[t>>>8&255]^N[255&n]^e[6],p=H[i>>>24]^L[t>>>16&255]^Z[n>>>8&255]^N[255&c]^e[7];t=H[u>>>24]^L[l>>>16&255]^Z[d>>>8&255]^N[255&p]^e[8],n=H[l>>>24]^L[d>>>16&255]^Z[p>>>8&255]^N[255&u]^e[9],c=H[d>>>24]^L[p>>>16&255]^Z[u>>>8&255]^N[255&l]^e[10],i=H[p>>>24]^L[u>>>16&255]^Z[l>>>8&255]^N[255&d]^e[11],u=H[t>>>24]^L[n>>>16&255]^Z[c>>>8&255]^N[255&i]^e[12],l=H[n>>>24]^L[c>>>16&255]^Z[i>>>8&255]^N[255&t]^e[13],d=H[c>>>24]^L[i>>>16&255]^Z[t>>>8&255]^N[255&n]^e[14],p=H[i>>>24]^L[t>>>16&255]^Z[n>>>8&255]^N[255&c]^e[15],t=H[u>>>24]^L[l>>>16&255]^Z[d>>>8&255]^N[255&p]^e[16],n=H[l>>>24]^L[d>>>16&255]^Z[p>>>8&255]^N[255&u]^e[17],c=H[d>>>24]^L[p>>>16&255]^Z[u>>>8&255]^N[255&l]^e[18],i=H[p>>>24]^L[u>>>16&255]^Z[l>>>8&255]^N[255&d]^e[19],u=H[t>>>24]^L[n>>>16&255]^Z[c>>>8&255]^N[255&i]^e[20],l=H[n>>>24]^L[c>>>16&255]^Z[i>>>8&255]^N[255&t]^e[21],d=H[c>>>24]^L[i>>>16&255]^Z[t>>>8&255]^N[255&n]^e[22],p=H[i>>>24]^L[t>>>16&255]^Z[n>>>8&255]^N[255&c]^e[23],t=H[u>>>24]^L[l>>>16&255]^Z[d>>>8&255]^N[255&p]^e[24],n=H[l>>>24]^L[d>>>16&255]^Z[p>>>8&255]^N[255&u]^e[25],c=H[d>>>24]^L[p>>>16&255]^Z[u>>>8&255]^N[255&l]^e[26],i=H[p>>>24]^L[u>>>16&255]^Z[l>>>8&255]^N[255&d]^e[27],u=H[t>>>24]^L[n>>>16&255]^Z[c>>>8&255]^N[255&i]^e[28],l=H[n>>>24]^L[c>>>16&255]^Z[i>>>8&255]^N[255&t]^e[29],d=H[c>>>24]^L[i>>>16&255]^Z[t>>>8&255]^N[255&n]^e[30],p=H[i>>>24]^L[t>>>16&255]^Z[n>>>8&255]^N[255&c]^e[31],t=H[u>>>24]^L[l>>>16&255]^Z[d>>>8&255]^N[255&p]^e[32],n=H[l>>>24]^L[d>>>16&255]^Z[p>>>8&255]^N[255&u]^e[33],c=H[d>>>24]^L[p>>>16&255]^Z[u>>>8&255]^N[255&l]^e[34],i=H[p>>>24]^L[u>>>16&255]^Z[l>>>8&255]^N[255&d]^e[35],u=H[t>>>24]^L[n>>>16&255]^Z[c>>>8&255]^N[255&i]^e[36],l=H[n>>>24]^L[c>>>16&255]^Z[i>>>8&255]^N[255&t]^e[37],d=H[c>>>24]^L[i>>>16&255]^Z[t>>>8&255]^N[255&n]^e[38],p=H[i>>>24]^L[t>>>16&255]^Z[n>>>8&255]^N[255&c]^e[39];let h=40;o>10&&(t=H[u>>>24]^L[l>>>16&255]^Z[d>>>8&255]^N[255&p]^e[40],n=H[l>>>24]^L[d>>>16&255]^Z[p>>>8&255]^N[255&u]^e[41],c=H[d>>>24]^L[p>>>16&255]^Z[u>>>8&255]^N[255&l]^e[42],i=H[p>>>24]^L[u>>>16&255]^Z[l>>>8&255]^N[255&d]^e[43],u=H[t>>>24]^L[n>>>16&255]^Z[c>>>8&255]^N[255&i]^e[44],l=H[n>>>24]^L[c>>>16&255]^Z[i>>>8&255]^N[255&t]^e[45],d=H[c>>>24]^L[i>>>16&255]^Z[t>>>8&255]^N[255&n]^e[46],p=H[i>>>24]^L[t>>>16&255]^Z[n>>>8&255]^N[255&c]^e[47],h=48),o>12&&(t=H[u>>>24]^L[l>>>16&255]^Z[d>>>8&255]^N[255&p]^e[48],n=H[l>>>24]^L[d>>>16&255]^Z[p>>>8&255]^N[255&u]^e[49],c=H[d>>>24]^L[p>>>16&255]^Z[u>>>8&255]^N[255&l]^e[50],i=H[p>>>24]^L[u>>>16&255]^Z[l>>>8&255]^N[255&d]^e[51],u=H[t>>>24]^L[n>>>16&255]^Z[c>>>8&255]^N[255&i]^e[52],l=H[n>>>24]^L[c>>>16&255]^Z[i>>>8&255]^N[255&t]^e[53],d=H[c>>>24]^L[i>>>16&255]^Z[t>>>8&255]^N[255&n]^e[54],p=H[i>>>24]^L[t>>>16&255]^Z[n>>>8&255]^N[255&c]^e[55],h=56),r[0]=(j[u>>>24]<<24|j[l>>>16&255]<<16|j[d>>>8&255]<<8|j[255&p])^e[h],r[1]=(j[l>>>24]<<24|j[d>>>16&255]<<16|j[p>>>8&255]<<8|j[255&u])^e[h+1],r[2]=(j[d>>>24]<<24|j[p>>>16&255]<<16|j[u>>>8&255]<<8|j[255&l])^e[h+2],r[3]=(j[p>>>24]<<24|j[u>>>16&255]<<16|j[l>>>8&255]<<8|j[255&d])^e[h+3]}}function J(t){const n=function(){const t=new i(_),n=new i(16),e=new c(O),r=new u(e.buffer),s=new c(8);let a=0,f=0;return{update:w,digest:function(){const n=8*f,e=o.floor(n/4294967296),r=n>>>0;for(w(K,0,1);56!=a;)w(T,0,1);s[0]=e>>>24,s[1]=e>>>16,s[2]=e>>>8,s[3]=e,s[4]=r>>>24,s[5]=r>>>16,s[6]=r>>>8,s[7]=r,w(s,0,8);const i=new c(V),l=new u(i.buffer);for(let n=0;n<t.length;n++)l.setInt32(4*n,t[n]);return t.set(_),a=0,f=0,i}};function w(t,n,o){const c=n+o;if(f+=o,a){for(;n<c&&a<O;)e[a++]=t[n++];a==O&&(l(r,0),a=0)}if(n+O<=c){const e=new u(t.buffer,t.byteOffset,t.byteLength);for(;n+O<=c;n+=O)l(e,n)}for(;n<c;)e[a++]=t[n++]}function l(e,o){for(let t=0;t<16;t++)n[t]=e.getInt32(o+4*t);let r,c=t[0],s=t[1],a=t[2],i=t[3],f=t[4];for(let t=0;t<15;t+=5)f=(c<<5|c>>>27)+((a^i)&s^i)+f+1518500249+n[t]|0,s=s<<30|s>>>2,i=(f<<5|f>>>27)+((s^a)&c^a)+i+1518500249+n[t+1]|0,c=c<<30|c>>>2,a=(i<<5|i>>>27)+((c^s)&f^s)+a+1518500249+n[t+2]|0,f=f<<30|f>>>2,s=(a<<5|a>>>27)+((f^c)&i^c)+s+1518500249+n[t+3]|0,i=i<<30|i>>>2,c=(s<<5|s>>>27)+((i^f)&a^f)+c+1518500249+n[t+4]|0,a=a<<30|a>>>2;f=(c<<5|c>>>27)+((a^i)&s^i)+f+1518500249+n[15]|0,s=s<<30|s>>>2,r=n[13]^n[8]^n[2]^n[0],r=r<<1|r>>>31,n[0]=r,i=(f<<5|f>>>27)+((s^a)&c^a)+i+1518500249+r|0,c=c<<30|c>>>2,r=n[14]^n[9]^n[3]^n[1],r=r<<1|r>>>31,n[1]=r,a=(i<<5|i>>>27)+((c^s)&f^s)+a+1518500249+r|0,f=f<<30|f>>>2,r=n[15]^n[10]^n[4]^n[2],r=r<<1|r>>>31,n[2]=r,s=(a<<5|a>>>27)+((f^c)&i^c)+s+1518500249+r|0,i=i<<30|i>>>2,r=n[0]^n[11]^n[5]^n[3],r=r<<1|r>>>31,n[3]=r,c=(s<<5|s>>>27)+((i^f)&a^f)+c+1518500249+r|0,a=a<<30|a>>>2;for(let t=20;t<40;t+=5)r=n[t-3&15]^n[t-8&15]^n[t-14&15]^n[15&t],r=r<<1|r>>>31,n[15&t]=r,f=(c<<5|c>>>27)+(s^a^i)+f+1859775393+r|0,s=s<<30|s>>>2,r=n[t-2&15]^n[t-7&15]^n[t-13&15]^n[t+1&15],r=r<<1|r>>>31,n[t+1&15]=r,i=(f<<5|f>>>27)+(c^s^a)+i+1859775393+r|0,c=c<<30|c>>>2,r=n[t-1&15]^n[t-6&15]^n[t-12&15]^n[t+2&15],r=r<<1|r>>>31,n[t+2&15]=r,a=(i<<5|i>>>27)+(f^c^s)+a+1859775393+r|0,f=f<<30|f>>>2,r=n[15&t]^n[t-5&15]^n[t-11&15]^n[t+3&15],r=r<<1|r>>>31,n[t+3&15]=r,s=(a<<5|a>>>27)+(i^f^c)+s+1859775393+r|0,i=i<<30|i>>>2,r=n[t+1&15]^n[t-4&15]^n[t-10&15]^n[t+4&15],r=r<<1|r>>>31,n[t+4&15]=r,c=(s<<5|s>>>27)+(a^i^f)+c+1859775393+r|0,a=a<<30|a>>>2;for(let t=40;t<60;t+=5)r=n[t-3&15]^n[t-8&15]^n[t-14&15]^n[15&t],r=r<<1|r>>>31,n[15&t]=r,f=(c<<5|c>>>27)+(s&a|(s|a)&i)+f+2400959708+r|0,s=s<<30|s>>>2,r=n[t-2&15]^n[t-7&15]^n[t-13&15]^n[t+1&15],r=r<<1|r>>>31,n[t+1&15]=r,i=(f<<5|f>>>27)+(c&s|(c|s)&a)+i+2400959708+r|0,c=c<<30|c>>>2,r=n[t-1&15]^n[t-6&15]^n[t-12&15]^n[t+2&15],r=r<<1|r>>>31,n[t+2&15]=r,a=(i<<5|i>>>27)+(f&c|(f|c)&s)+a+2400959708+r|0,f=f<<30|f>>>2,r=n[15&t]^n[t-5&15]^n[t-11&15]^n[t+3&15],r=r<<1|r>>>31,n[t+3&15]=r,s=(a<<5|a>>>27)+(i&f|(i|f)&c)+s+2400959708+r|0,i=i<<30|i>>>2,r=n[t+1&15]^n[t-4&15]^n[t-10&15]^n[t+4&15],r=r<<1|r>>>31,n[t+4&15]=r,c=(s<<5|s>>>27)+(a&i|(a|i)&f)+c+2400959708+r|0,a=a<<30|a>>>2;for(let t=60;t<80;t+=5)r=n[t-3&15]^n[t-8&15]^n[t-14&15]^n[15&t],r=r<<1|r>>>31,n[15&t]=r,f=(c<<5|c>>>27)+(s^a^i)+f+3395469782+r|0,s=s<<30|s>>>2,r=n[t-2&15]^n[t-7&15]^n[t-13&15]^n[t+1&15],r=r<<1|r>>>31,n[t+1&15]=r,i=(f<<5|f>>>27)+(c^s^a)+i+3395469782+r|0,c=c<<30|c>>>2,r=n[t-1&15]^n[t-6&15]^n[t-12&15]^n[t+2&15],r=r<<1|r>>>31,n[t+2&15]=r,a=(i<<5|i>>>27)+(f^c^s)+a+3395469782+r|0,f=f<<30|f>>>2,r=n[15&t]^n[t-5&15]^n[t-11&15]^n[t+3&15],r=r<<1|r>>>31,n[t+3&15]=r,s=(a<<5|a>>>27)+(i^f^c)+s+3395469782+r|0,i=i<<30|i>>>2,r=n[t+1&15]^n[t-4&15]^n[t-10&15]^n[t+4&15],r=r<<1|r>>>31,n[t+4&15]=r,c=(s<<5|s>>>27)+(a^i^f)+c+3395469782+r|0,a=a<<30|a>>>2;t[0]=t[0]+c|0,t[1]=t[1]+s|0,t[2]=t[2]+a|0,t[3]=t[3]+i|0,t[4]=t[4]+f|0}}(),e=new c(O),r=new c(O);t.length>O&&(n.update(t,0,t.length),t=n.digest());for(let n=0;n<O;n++){const o=n<t.length?t[n]:0;e[n]=54^o,r[n]=92^o}return n.update(e,0,O),{update(t,e,o){n.update(t,e,o)},digest(){const t=n.digest();n.update(r,0,O),n.update(t,0,V);const o=n.digest();return n.update(e,0,O),o}}}function Q(t){return j[t>>>24]<<24|j[t>>>16&255]<<16|j[t>>>8&255]<<8|j[255&t]}function X(t){return t<<24|(65280&t)<<8|t>>>8&65280|t>>>24}function Y(t){return 255&(t<<1^27*(t>>7))}const $=typeof d!=b&&typeof d.getRandomValues==k,tt="Invalid password",nt="zipjs-abort-check-password";function et(t){if($)return d.getRandomValues(t);throw new r("Crypto API not supported")}const ot={name:"PBKDF2"},rt=n.assign({hash:{name:"HMAC"}},ot),ct=n.assign({iterations:1e3,hash:{name:"SHA-1"}},ot),st=["deriveBits"],at=[8,12,16],it=[16,24,32],ft=10,ut=typeof d!=b,wt=ut&&d.subtle;let lt=ut&&typeof wt!=b&&typeof wt.importKey==k&&typeof wt.deriveBits==k,dt=G;class pt extends h{constructor({password:t,rawPassword:n,encryptionStrength:e,checkPasswordOnly:o,checkAuthenticationCode:s=!0}){const a={};super({start(){yt(a,t,n,e)},async transform(t,n){const{password:e,strength:s,l:i,ready:f}=a;if(e?(await async function(t,n,e,o){const c=await vt(t,n,e,kt(o,0,at[n])),s=kt(o,at[n]);if(c[0]!=s[0]||c[1]!=s[1])throw gt(t),new r(tt)}(a,s,e,kt(t,0,at[s]+2)),t=kt(t,at[s]+2),o?(gt(a),n.error(new r(nt))):i()):await f,a.h)return;const u=new c(t.length-ft-(t.length-ft)%16);n.enqueue(St(a,t,u,0,ft,!0))},async flush(t){const{m:n,S:e,ready:o}=a;if(n){if(await o,a.h)return;const i=kt(e,e.length-ft),f=new c(kt(e,0,e.length-ft));n.process(f,!0);const u=n.digest();let w=e.length<ft?1:0;for(let t=0;t<ft;t++)w|=u[t]^i[t];if(w&&s)return void t.error(new r("Invalid authentication code"));t.enqueue(f)}}}),mt(this,a)}}class ht extends h{constructor({password:t,rawPassword:n,encryptionStrength:e}){const o={};super({start(){yt(o,t,n,e)},async transform(t,n){const{password:e,strength:r,l:s,ready:a}=o;let i=z;if(e?(i=await async function(t,n,e){const o=et(new c(at[n]));return B(o,await vt(t,n,e,o))}(o,r,e),s()):await a,o.h)return;const f=new c(i.length+t.length-t.length%16);f.set(i,0),n.enqueue(St(o,t,f,i.length,0,!1))},async flush(t){const{m:n,S:e,ready:r}=o;if(n){if(await r,o.h)return;const s=new c(e);n.process(s,!1);const a=kt(n.digest(),0,ft);t.enqueue(B(s,a))}}}),mt(this,o)}}function yt(t,e,o,r){n.assign(t,{ready:new w(n=>t.l=n),password:bt(e,o),strength:r-1,S:z,h:!1})}function mt(t,e){const o=t.readable.getReader(),r=new y({async pull(t){try{const{value:n,done:e}=await o.read();e?t.close():t.enqueue(n)}catch(t){throw gt(e),o.cancel(t).catch(()=>{}),t}},cancel:t=>(gt(e),o.cancel(t))});n.defineProperty(t,"readable",{get:()=>r})}function St(t,n,e,o,r,s){const{m:a,S:i}=t;i.length&&(n=B(i,n));const f=n.length-r,u=f-f%16;if(e=function(t,n){if(n&&n>t.length){const e=t;(t=new c(n)).set(e,0)}return t}(e,o+u),u){const t=kt(e,o,o+u);t.set(kt(n,0,u)),a.process(t,s)}return t.S=kt(n,u),e}function gt(t){const{m:n}=t;t.h=!0,n&&n.dispose&&n.dispose()}async function vt(t,e,r,s){t.password=null;const a=it[e],i=await async function(t,e,r){if(lt)try{const o=await wt.importKey("raw",t,rt,!1,st);return new c(await wt.deriveBits(n.assign({salt:e},ct),o,8*r))}catch{lt=!1}return function(t,n,e,r){const s=J(t),a=new c(r),i=new c(n.length+4),f=new u(i.buffer);i.set(n);for(let t=1,e=0;e<r;t++,e+=V){f.setUint32(n.length,t),s.update(i,0,i.length);let c=s.digest();const u=c.slice();for(let t=1;t<1e3;t++){s.update(c,0,V),c=s.digest();for(let t=0;t<V;t++)u[t]^=c[t]}a.set(u.subarray(0,o.min(V,r-e)),e)}return a}(t,e,0,r)}(r,s,2*a+2);return t.m=dt(kt(i,0,a),kt(i,a,2*a)),t.h&&gt(t),kt(i,2*a)}function bt(t,n){return n===v?function(t){if(typeof l==b){t=unescape(encodeURIComponent(t));const n=new c(t.length);for(let e=0;e<n.length;e++)n[e]=t.charCodeAt(e);return n}return(new l).encode(t)}(t):n}function kt(t,n,e){return t.subarray(n,e)}class zt extends h{constructor({password:t,rawPassword:n,passwordVerification:e,checkPasswordOnly:o}){super({start(){It(this,t,n,e)},transform(t,n){const e=this;if(e.password||e.rawPassword){const n=Mt(e,t.subarray(0,12));if(e.password=e.rawPassword=null,0!=(n[11]^e.passwordVerification))throw new r(tt);t=t.subarray(12)}o?n.error(new r(nt)):n.enqueue(Mt(e,t))}})}}class Ct extends h{constructor({password:t,rawPassword:n,passwordVerification:e}){super({start(){It(this,t,n,e)},transform(t,n){const e=this;let o,r;if(e.password||e.rawPassword){e.password=e.rawPassword=null;const n=et(new c(12));n[11]=e.passwordVerification,o=new c(t.length+n.length),o.set(At(e,n),0),r=12}else o=new c(t.length),r=0;o.set(At(e,t),r),n.enqueue(o)}})}}function It(t,e,o,r){n.assign(t,{password:e,rawPassword:o,passwordVerification:r}),function(t,e,o){const r=[305419896,591751049,878082192];if(n.assign(t,{v:r,C:new F(r[0]),I:new F(r[2])}),o)for(let n=0;n<o.length;n++)Et(t,o[n]);else for(let n=0;n<e.length;n++)Et(t,e.charCodeAt(n))}(t,e,o)}function Mt(t,n){const e=new c(n.length);for(let o=0;o<n.length;o++)e[o]=Rt(t)^n[o],Et(t,e[o]);return e}function At(t,n){const e=new c(n.length);for(let o=0;o<n.length;o++)e[o]=Rt(t)^n[o],Et(t,n[o]);return e}function Et(t,n){let[,e]=t.v;t.C.append([n]);const r=~t.C.get();e=Pt(o.imul(Pt(e+xt(r)),134775813)+1),t.I.append([e>>>24]);const c=~t.I.get();t.v=[r,e,c]}function Rt(t){const n=2|t.v[2];return xt(o.imul(n,1^n)>>>8)}function xt(t){return 255&t}function Pt(t){return 4294967295&t}function Dt(t){return Boolean(t)&&"object"==typeof t}const Ft=new f;function Ut(t){return Ft.get(t)}const Bt="Invalid uncompressed size",Wt="Codec out of memory",Ot="Invalid CRC32",Vt="deflate-raw",Kt="gzip",Tt=[31,139,8];class _t extends h{constructor(t,{chunkSize:n,CompressionStreamFallback:e,CompressionStream:o}){super({});const{compressed:r,encrypted:c,useCompressionStream:s,zipCrypto:a,computeCrc32:i,level:f,deflate64:w,format:l,compressionMethod:d,inputSize:p}=t,h=this;let y,m,S,g=super.readable;const v=l&&Ut(l),b=qt(s,o,e),k=i&&r&&!w&&!v&&(!c||a)&&Boolean(b);if(c&&!a||!i||k||(y=new U,g=Jt(g,y)),r)if(v)g=Qt(g,Nt(v.CompressionStream,l,{level:f,chunkSize:n,compressionMethod:d,uncompressedSize:p}));else if(k)S=new jt,g=Qt(g,new b(Kt,{level:f,chunkSize:n})),g=Jt(g,S);else try{g=Gt(g,s,{level:f,chunkSize:n},o,e)}catch(t){if(!s&&e)throw nn(t);let n;try{n=new o(Kt)}catch{throw nn(t)}g=Qt(g,n),g=Jt(g,new jt)}c&&(a?g=Jt(g,new Ct(t)):(m=new ht(t),g=Jt(g,m))),Zt(h,g,()=>{c&&!a||!i||(h.crc32=k?S.crc32:new u(y.value.buffer).getUint32(0))})}}class jt extends h{constructor(){let t,n=10,e=new c(0);super({transform(t,r){if(n){const e=o.min(n,t.length);if(n-=e,!(t=t.subarray(e)).length)return}const c=e.length+t.length;if(c<=8)return void(e=B(e,t));const s=c-8,a=o.min(s,e.length);r.enqueue(B(e.subarray(0,a),t.subarray(0,s-a))),e=B(e.subarray(a),t.subarray(s-a))},flush(){const n=W(e);t.crc32=n.getUint32(0,!0),t.uncompressedSize=n.getUint32(4,!0)}}),t=this}}class Ht extends h{constructor(t,{chunkSize:n,DecompressionStreamFallback:e,DecompressionStream:o}){super({});const{zipCrypto:s,encrypted:a,checkCrc32:i,crc32:f,compressed:l,useCompressionStream:d,deflate64:p,format:h,compressionMethod:m,rawBitFlag:S,outputSize:g}=t;let b,k,z,C=super.readable;if(a&&(s?C=Jt(C,new zt(t)):(k=new pt(t),C=Jt(C,k))),l){const t=new Set,s=h&&Ut(h);let a;if(s)C=Qt(C,Nt(s.DecompressionStream,h,{chunkSize:n,compressionMethod:m,rawBitFlag:S,uncompressedSize:g}),t);else{const r=qt(d,o,e);if(i&&!p&&f!==v&&g!==v&&r)try{a=new r(Kt,{chunkSize:n})}catch{a=v}if(!a)try{C=Gt(C,d,{chunkSize:n,deflate64:p},o,e,t)}catch(t){if(p||g===v||!d&&e)throw nn(t);try{a=new o(Kt)}catch{throw nn(t)}}}a?(z=!0,C=function(t,n,e,o,s){const a=n.writable.getWriter(),i=n.readable.getReader(),f=o===v?new F:v;let u,l,d=0,p=!1,h=!1;const m=new y({start(t){l=t},pull(){b()},cancel:t=>(h=!0,b(),i.cancel(t))});return async function(){const n=t.getReader();try{const t=new c(10);for(t.set(Tt),await a.write(t);;){await g(),await a.ready;const{value:t,done:e}=await $t(n,s);if(e)break;await a.write(t)}f&&await a.write(new c(0));const r=new c(8),i=W(r);i.setUint32(0,f?f.get():o,!0),i.setUint32(4,e,!0),p=!0,await a.write(r),await a.close()}catch(t){await Xt(a,t),await Yt(n,t)}}(),async function(){try{for(;;){const{value:t,done:n}=await S();if(n)break;if(d+=t.length,d>e)throw new r(Bt);f&&f.append(t),l.enqueue(t)}h||(h=!0,l.close())}catch(t){!function(t){h||(h=!0,l.error(t),b())}(t),await Yt(i,t)}}(),m;function S(){return i.read().catch(t=>{if(p){if(!f)throw on(t,Ot);if(d!=e)throw on(t,Bt);return{done:!0}}throw tn(t,s)})}function g(){if(!h&&l.desiredSize<=0)return new w(t=>u=t)}function b(){if(u){const t=u;u=v,t()}}}(C,a,g,f,t)):C=function(t,n){const e=t.getReader();return new y({async pull(t){try{const{value:n,done:o}=await e.read();o?t.close():t.enqueue(n)}catch(t){throw await Yt(e,t),tn(t,n)}},cancel:t=>e.cancel(t)})}(C,t)}i&&!z&&(b=new U,C=Jt(C,b)),Zt(this,C,()=>{if(b){const t=new u(b.value.buffer).getUint32(0,!1);if(f!=t)throw new r(Ot)}})}}const Lt=new f;function Zt(t,e,o){e=Jt(e,new h({flush:o})),n.defineProperty(t,"readable",{get:()=>e})}function Nt(t,n,e){if(!t)throw new r("Compression method not supported");return new t(n,e)}function qt(t,n,e){return t&&n?n:e&&e.requiresModule?e:void 0}function Gt(t,n,e,o,r,c){const s=n&&o?o:r||o,a=e.deflate64?"deflate64-raw":Vt;let i;try{i=new s(a,e)}catch(t){if(!n||!r||s==r)throw t;i=new r(a,e)}return Qt(t,i,c)}function Jt(t,n){return function(t){if(t instanceof y)return t;const n=t.getReader();return new y({async pull(t){try{const{value:e,done:o}=await n.read();o?t.close():t.enqueue(e)}catch(t){throw n.cancel(t).catch(()=>{}),t}},cancel:t=>n.cancel(t)})}(t).pipeThrough(n)}function Qt(t,n,e){const o=n.writable.getWriter(),r=t.getReader();return async function(){try{for(;;){await o.ready;const t=await $t(r,e);if(t.done){await o.close();break}await o.write(t.value)}}catch(t){await Xt(o,t),await Yt(r,t)}}(),n.readable}async function Xt(t,n){try{await t.abort(n)}catch{}}async function Yt(t,n){try{await t.cancel(n)}catch{}}function $t(t,n){const e=t.read();return n?e.catch(t=>{throw n.add(t),t}):e}function tn(t,n){return n.has(t)?t:on(t,en(t)?Wt:"Invalid compressed data")}function nn(t){return en(t)?on(t,Wt):t}function en(t){return Dt(t)&&"Z_MEM_ERROR"==t.code}function on(t,n){const e=new r(n);return e.cause=t,e}const rn="data",cn="deflate";class sn extends h{constructor(t,e){super({});const o=this,{codecType:c}=t;let s;c.startsWith(cn)?s=_t:c.startsWith("inflate")&&(s=Ht),o.outputSize=0;let a=0;const i=new s(t,e),f=super.readable,u=new h({transform(t,n){t&&t.length&&(a+=t.length,n.enqueue(t))},flush(){n.assign(o,{inputSize:a})}}),w=new h({transform(n,e){if(n&&n.length&&(e.enqueue(n),o.outputSize+=n.length,t.outputSize!==v&&o.outputSize>t.outputSize))throw new r(Bt)},flush(){const{crc32:t}=i;n.assign(o,{crc32:t,inputSize:a})}});n.defineProperty(o,"readable",{get:()=>f.pipeThrough(u).pipeThrough(i).pipeThrough(w)})}}class an extends h{constructor(t){const o=[];let r=0,s=0;function a(){const n=new c(t);let e=0;for(;e<t;){const r=o[0],c=t-e;r.length<=c?(n.set(r,e),e+=r.length,o.shift()):(n.set(r.subarray(0,c),e),o[0]=r.subarray(c),e+=c)}return r-=t,n}(!e.isFinite(t)||t<1)&&(t=262144),super({transform(n,e){for(o.push(n),r+=n.length;r>t;)s+=t,e.enqueue(a())},flush(t){r&&(s+=r,t.enqueue(function(t,n){const e=new c(n);let o=0;for(const n of t)e.set(n,o),o+=n.length;return e}(o,r)))}}),n.defineProperty(this,"outputSize",{get:()=>s})}}let fn=2;try{typeof navigator!=b&&navigator.hardwareConcurrency&&(fn=navigator.hardwareConcurrency)}catch{}const un=new f,wn=new f,ln=function(){try{return structuredClone(new r)instanceof r}catch{return!1}}();let dn=0;async function pn(t){let n,c,s;try{const{options:a,config:i}=t;if(a.format)try{await async function(t,n){!Ft.has(t)&&n&&function(t,n){const{CompressionStream:e,DecompressionStream:o}=n;if(typeof e!=k&&typeof o!=k)throw new r("Invalid codec module");Ft.set(t,{CompressionStream:e,DecompressionStream:o})}(t,await(import(n)))}(a.format,a.codecURI)}catch(t){if(Dt(t))try{t.codecImportFailed=!0}catch{}throw t}if(i.CompressionStream=self.CompressionStream,i.DecompressionStream=self.DecompressionStream,a.compressed&&!a.format)if(a.useCompressionStream){if(!function(t,n){if(!t)return!1;let e=Lt.get(t);e||(e=new f,Lt.set(t,e));let o=e.get(n);if(o===v){try{new t(n),o=!0}catch{o=!1}e.set(n,o)}return o}(a.codecType.startsWith(cn)?i.CompressionStream:i.DecompressionStream,Vt))try{await self.initModule(t.config)}catch{}}else try{await self.initModule(t.config)}catch{a.useCompressionStream=!0}if(a.encrypted&&!a.zipCrypto)try{await self.initModule(t.config)}catch{}!i.CompressionStreamFallback&&i.CompressionStreamZlib&&(i.CompressionStreamFallback=i.CompressionStreamZlib),!i.DecompressionStreamFallback&&i.DecompressionStreamZlib&&(i.DecompressionStreamFallback=i.DecompressionStreamZlib);const u={highWaterMark:1},l=new y({async pull(t){const n=new w(t=>un.set(dn,t));hn({type:"pull",messageId:dn}),dn=(dn+1)%e.MAX_SAFE_INTEGER;const{value:o,done:r}=await n;t.enqueue(o),r&&t.close()}},u);s=new m({async write(t){let n;const o=new w(t=>n=t);wn.set(dn,n),hn({type:rn,value:t,messageId:dn}),dn=(dn+1)%e.MAX_SAFE_INTEGER,await o}},u),n=new sn(a,i),c=new an(function(t){return r="string"==typeof(n=r=t.chunkSize)&&n.trim()?e(n):n,e.isInteger(r)&&r>=1?o.max(r,64):262144;var n,r}(i)),await l.pipeThrough(n).pipeThrough(c).pipeTo(s,{preventClose:!0,preventAbort:!0}),await s.getWriter().close();const{crc32:d,inputSize:p,outputSize:h}=n;hn({type:"close",result:{crc32:d,inputSize:p,outputSize:h}})}catch(t){const n=c?c.outputSize:0;if(Dt(t))try{t.outputSize=n}catch{}if(s&&!s.locked)try{await s.getWriter().close()}catch{}yn(t,n)}}function hn(t){const{value:n}=t;if(n)if(n.length)try{t.value=(e=n,e.byteOffset||e.byteLength!=e.buffer.byteLength?new c(e):e).buffer,p(t,[t.value])}catch{p(t)}else p(t);else p(t);var e}function yn(t,n){const{message:e,stack:o,code:c,name:s,outputSize:a,cause:i,codecImportFailed:f}=function(t=new r("Unknown error")){return Dt(t)?t:new r(String(t))}(t),u={message:e,stack:o,code:c,name:s,outputSize:a===v?n:a};if(Dt(i)&&(u.cause={name:i.name,message:i.message,code:i.code}),f&&(u.codecImportFailed=!0),ln)try{return void p({error:u,errorValue:{value:t}})}catch{}p({error:u})}addEventListener("message",({data:t})=>{const{type:n,messageId:e,value:o,done:r}=t;try{if("start"==n&&pn(t),n==rn){const t=un.get(e);un.delete(e),t({value:o||new c,done:r})}if("ack"==n){const t=wn.get(e);wn.delete(e),t()}}catch(t){yn(t)}}),p({type:"ready"});const mn="deflate",Sn="deflate-raw",gn="deflate64-raw",vn="gzip",bn=[mn,Sn,vn],kn=[mn,Sn,vn,gn];let zn,Cn,In,Mn,An;function En(t,n){return-4===n&&(t.code="Z_MEM_ERROR"),t}function Rn(t,n,e={}){if(!(t?bn:kn).includes(n))throw new TypeError("Unsupported format: "+n);if(!zn){const t=new r("WASM module not loaded");throw t.cause=An,t}const s="number"==typeof e.level?e.level:-1,a="number"==typeof e.outBuffer?e.outBuffer:65536,i="number"==typeof e.inBufferSize?e.inBufferSize:65536,f={M:0,in:0,inBufferSize:0,A:0,R:!1};let u,l,d,p,h=!0,S=!1;return function(){try{let e;if(f.M=Cn(a),f.in=Cn(i),f.inBufferSize=i,!f.M||!f.in)throw En(new r("allocation failed"),-4);if(t?(f.P=zn.deflate_process,f.D=zn.deflate_last_consumed,f.F=zn.deflate_end,f.A=zn.deflate_new(),e=n===vn?zn.deflate_init_gzip(f.A,s):n===Sn?zn.deflate_init_raw(f.A,s):zn.deflate_init(f.A,s)):n===gn?(f.P=zn.inflate9_process,f.D=zn.inflate9_last_consumed,f.F=zn.inflate9_end,f.A=zn.inflate9_new(),e=zn.inflate9_init_raw(f.A)):(f.P=zn.inflate_process,f.D=zn.inflate_last_consumed,f.F=zn.inflate_end,f.A=zn.inflate_new(),e=n===Sn?zn.inflate_init_raw(f.A):n===vn?zn.inflate_init_gzip(f.A):zn.inflate_init(f.A)),0!==e)throw En(new r("init failed:"+e),e)}catch(t){throw b(f),t}}(),{readable:new y({start(t){u=t},pull(){h=!1,v()},cancel(t){S=!0,p=t,b(f),l.error(t),v()}},{highWaterMark:0}),writable:new m({start(t){l=t},async write(t){if(h&&await new w(t=>d=t),S)throw p;try{!function(t){const n=new c(Mn.buffer),e=f.P,s=f.D,i=f.M;let u=0;for(;u<t.length;){if(f.R)throw new r("trailing data after the end of the stream");const c=o.min(t.length-u,32768);if((!f.in||f.inBufferSize<c)&&(f.in&&In&&(In(f.in),f.in=0),f.in=Cn(c),f.inBufferSize=c,!f.in))throw En(new r("allocation failed"),-4);n.set(t.subarray(u,u+c),f.in);const w=e(f.A,f.in,c,i,a,0),l=w>>24&255,d=128&l?l-256:l;if(d<0)throw En(new r("process error:"+d),d);const p=16777215&w;p&&g(n.slice(i,i+p));const h=s(f.A);if(1===l)f.R=!0;else if(0===h&&0===p)break;u+=h}}(t)}catch(t){throw b(f),u.error(t),t}},close(){if(S)return;try{!function(){const t=new c(Mn.buffer),n=f.P,e=f.M;for(;;){const o=n(f.A,0,0,e,a,4),c=o>>24&255,s=128&c?c-256:c;if(s<0)throw En(new r("process error:"+s),s);const i=16777215&o;if(i&&g(t.slice(e,e+i)),1===c||0===i)break}}()}catch(t){throw b(f),u.error(t),t}const t=b(f);if(0!==t){const n=En(new r("end error:"+t),t);throw u.error(n),n}u.close()},abort(t){b(f),u.error(t)}},{highWaterMark:1})};function g(t){h=!0,u.enqueue(t)}function v(){if(d){const t=d;d=null,t()}}function b(t){let n=0;return t.A&&t.F&&(n=t.F(t.A)),t.A=0,t.in&&In&&In(t.in),t.in=0,t.M&&In&&In(t.M),t.M=0,n}}class xn{constructor(t=mn,n){return Rn(!0,t,n)}}class Pn{constructor(t=mn,n){return Rn(!1,t,n)}}xn.requiresModule=!0,Pn.requiresModule=!0,xn.supportedFormats=bn,Pn.supportedFormats=kn;const Dn=65536;let Fn,Un;function Bn(t){return new c(t.memory.buffer)}let Wn=!1;!function(t={}){const{init:n,U:e}=t,o=t.CompressionStreamFallback||t.CompressionStreamZlib,r=t.DecompressionStreamFallback||t.DecompressionStreamZlib;e&&(dt=e||G),self.initModule=async t=>{n&&await n(t),o&&(t.CompressionStreamFallback=o),r&&(t.DecompressionStreamFallback=r)}}({CompressionStreamFallback:xn,DecompressionStreamFallback:Pn,U:function(t,n){const e=Fn;let o=e?function(t,n,e){Un||(Un=t.malloc(Dn));const o=Un?t.aes_hmac_new():0;if(o){const r=Bn(t);if(r.set(n,Un),r.set(e,Un+n.length),t.aes_hmac_init(o,Un,n.length,Un+n.length,e.length))return t.aes_hmac_end(o,0),0}return o}(e,t,n):0;if(!o)return G(t,n);const r=Un;return{process(t,n){for(let c=0;c<t.length;c+=Dn){const s=t.subarray(c,c+Dn),a=Bn(e);a.set(s,r),e.aes_hmac_process(o,r,s.length,n?1:0),s.set(a.subarray(r,r+s.length))}},digest:()=>(e.aes_hmac_end(o,r),o=0,Bn(e).slice(r,r+20)),dispose(){o&&(e.aes_hmac_end(o,0),o=0)}}},init:t=>async function(t,{baseURI:n}){if(!Wn)try{await async function(t,n){let e,o;try{try{o=new URL(t,n)}catch{}const r=await fetch(o);e=await r.arrayBuffer()}catch(n){if(!t.startsWith("data:application/wasm;base64,"))throw n;e=function(t){const n=t.split(",")[1],e=atob(n),o=e.length,r=new c(o);for(let t=0;t<o;++t)r[t]=e.charCodeAt(t);return r.buffer}(t)}const s=await WebAssembly.instantiate(e);var a;(function(t){if(zn=t,({malloc:Cn,free:In,memory:Mn}=zn),"function"!=typeof Cn||"function"!=typeof In||!Mn)throw zn=Cn=In=Mn=null,new r("Invalid WASM module")})(s.instance.exports),typeof(a=s.instance.exports).aes_hmac_new==k&&(Fn=a,Un=0)}(t,n),Wn=!0}catch(t){throw function(t){An=t}(t),t}}(t.wasmURI,t)})});\n';
  if ("string" == typeof r2 && (r2 = new TextEncoder().encode(r2)), t4) {
    const t5 = new Blob([r2], { type: e3 });
    return URL.createObjectURL(t5);
  }
  return "data:" + e3 + ";base64," + (function(t5) {
    let e4 = "";
    const r3 = t5.length;
    let o2 = 0;
    for (; o2 + 2 < r3; o2 += 3) {
      const r4 = t5[o2] << 16 | t5[o2 + 1] << 8 | t5[o2 + 2];
      e4 += n[r4 >> 18 & 63] + n[r4 >> 12 & 63] + n[r4 >> 6 & 63] + n[63 & r4];
    }
    const s2 = r3 - o2;
    if (1 === s2) {
      const r4 = t5[o2] << 16;
      e4 += n[r4 >> 18 & 63] + n[r4 >> 12 & 63] + "==";
    } else if (2 === s2) {
      const r4 = t5[o2] << 16 | t5[o2 + 1] << 8;
      e4 += n[r4 >> 18 & 63] + n[r4 >> 12 & 63] + n[r4 >> 6 & 63] + "=";
    }
    return e4;
  })(r2);
} });

// node_modules/@zip.js/zip.js/lib/zip-core-base.js
init_configuration();

// node_modules/@zip.js/zip.js/lib/core/codec-worker-web.js
init_constants();
init_array();
init_error();
init_codec_stream();
init_codec_worker();
var MODULE_WORKER_OPTIONS = { type: "module" };
var ERROR_EVENT_TYPE = "error";
var MESSAGE_ERROR_EVENT_TYPE = "messageerror";
var ABORT_EVENT_TYPE = "abort";
var webWorkerSource;
var webWorkerURI;
var webWorkerOptions;
setWebWorkerBackend(createWebWorkerInterface);
function createWebWorkerInterface(workerData, config2) {
  const { baseURI, chunkSize, workerStartupTimeout } = config2;
  let { wasmURI } = config2;
  if (!workerData.interface) {
    if (typeof wasmURI == FUNCTION_TYPE) {
      wasmURI = wasmURI();
    }
    let worker;
    try {
      worker = getWebWorker(workerData.workerURI, baseURI, workerData);
    } catch {
      disableWebWorker(workerData);
      return createWorkerInterface(workerData, config2);
    }
    Object.assign(workerData, {
      worker,
      workerAlive: false,
      terminated: false,
      startupError: null,
      interface: {
        run: async () => {
          try {
            return await runWebWorker(workerData, { chunkSize, wasmURI, baseURI, workerStartupTimeout });
          } catch (error) {
            if (error && error.workerStartupFailed) {
              disableWebWorker(workerData);
              releaseWorkerStreams(workerData);
              return runWorker(workerData, config2);
            }
            if (error && error.codecImportFailed) {
              if (workerData.reader) {
                releaseWorkerStreams(workerData);
                return runWorker(workerData, config2);
              }
              workerData.onTaskFinished();
            }
            throw error;
          }
        }
      }
    });
  }
  return workerData.interface;
}
async function runWebWorker(workerData, config2) {
  if (!workerData.worker) {
    const { startupError } = workerData;
    workerData.startupError = null;
    const error = startupError || new Error(ERR_WORKER_STARTUP_TIMEOUT);
    error.workerStartupFailed = true;
    throw error;
  }
  let resolveResult, rejectResult;
  const result = new Promise((resolve2, reject) => {
    resolveResult = resolve2;
    rejectResult = (error) => {
      const { outputSize, workerOptions } = workerData;
      workerOptions.outputSize = outputSize;
      if (isErrorObject(error)) {
        try {
          error.outputSize = outputSize;
        } catch {
        }
      }
      reject(error);
    };
  });
  Object.assign(workerData, {
    reader: null,
    writer: null,
    outputSize: 0,
    destinationFailed: false,
    destinationError: null,
    resolveResult,
    rejectResult,
    result
  });
  const { readable, options } = workerData;
  const { writable, closed, abortPipe } = watchClosedStream(workerData.writable, workerData);
  try {
    sendMessage({
      type: MESSAGE_START,
      options,
      config: config2
    }, workerData);
  } catch (error) {
    abortPipe();
    try {
      await closed;
    } catch {
    }
    workerData.onTaskFinished();
    throw error;
  }
  Object.assign(workerData, {
    reader: readable.getReader(),
    writer: writable.getWriter()
  });
  const { workerStartupTimeout } = config2;
  if (!workerData.workerAlive && Number.isFinite(workerStartupTimeout) && workerStartupTimeout >= 0) {
    workerData.startupTimeout = setTimeout(() => onStartupTimeout(workerData), workerStartupTimeout);
  }
  try {
    const resultValue = await result;
    await closeWritable();
    await closed;
    return resultValue;
  } catch (error) {
    await closeWritable();
    abortPipe();
    try {
      await closed;
    } catch {
    }
    const { outputSize, workerOptions, destinationFailed, destinationError } = workerData;
    workerOptions.outputSize = outputSize;
    const workerFailed = isErrorObject(error) && (error.codecImportFailed || error.workerStartupFailed);
    const reportedError = destinationFailed && !workerFailed ? destinationError : error;
    if (isErrorObject(reportedError)) {
      try {
        reportedError.outputSize = outputSize;
      } catch {
      }
    }
    throw reportedError;
  }
  async function closeWritable() {
    if (!writable.locked) {
      try {
        await writable.getWriter().close();
      } catch {
      }
    }
  }
}
function watchClosedStream(writableSource, workerData) {
  const abortController = new AbortController();
  let aborting;
  const { writable, readable } = new TransformStream({
    transform(chunk, controller) {
      workerData.outputSize += chunk.length;
      controller.enqueue(chunk);
    }
  });
  const closed = readable.pipeTo(writableSource, { preventClose: true, preventAbort: true, signal: abortController.signal });
  closed.catch((error) => {
    if (!aborting) {
      Object.assign(workerData, { destinationFailed: true, destinationError: error });
    }
  });
  const { signal } = workerData.workerOptions.streamOptions;
  if (signal) {
    const onAbort = () => abortController.abort(signal.reason);
    const removeAbortListener = () => signal.removeEventListener(ABORT_EVENT_TYPE, onAbort);
    signal.addEventListener(ABORT_EVENT_TYPE, onAbort);
    closed.then(removeAbortListener, removeAbortListener);
  }
  return {
    writable,
    closed,
    abortPipe: () => {
      aborting = true;
      abortController.abort();
    }
  };
}
function releaseWorkerStreams(workerData) {
  const { reader } = workerData;
  if (reader) {
    reader.releaseLock();
  }
  workerData.reader = null;
  workerData.writer = null;
}
function terminateWorker(workerData) {
  const { worker } = workerData;
  if (worker) {
    try {
      worker.terminate();
    } catch {
    }
  }
  workerData.interface = null;
}
function getWebWorker(url, baseURI, workerData, isModuleType, useBlobURI = true) {
  const { createWorker } = workerData;
  let worker, resolvedURI, resolvedOptions;
  if (createWorker) {
    worker = createWorker();
  } else if (webWorkerURI === UNDEFINED_VALUE || webWorkerSource !== url) {
    const isFunctionURI = typeof url == FUNCTION_TYPE;
    if (isFunctionURI) {
      resolvedURI = url(useBlobURI);
    } else {
      resolvedURI = url;
    }
    const isDataURI = resolvedURI.startsWith("data:");
    const isBlobURI = resolvedURI.startsWith("blob:");
    if (isDataURI || isBlobURI) {
      if (isModuleType === UNDEFINED_VALUE) {
        isModuleType = false;
      }
      if (isModuleType) {
        resolvedOptions = MODULE_WORKER_OPTIONS;
      }
      try {
        worker = new Worker(resolvedURI, resolvedOptions);
      } catch (error) {
        if (isBlobURI) {
          try {
            URL.revokeObjectURL(resolvedURI);
          } catch {
          }
        }
        if (isFunctionURI && isBlobURI) {
          return getWebWorker(url, baseURI, workerData, isModuleType, false);
        } else if (!isModuleType) {
          return getWebWorker(url, baseURI, workerData, true, false);
        } else {
          throw error;
        }
      }
    } else {
      if (isModuleType === UNDEFINED_VALUE) {
        isModuleType = true;
      }
      if (isModuleType) {
        resolvedOptions = MODULE_WORKER_OPTIONS;
      }
      try {
        resolvedURI = new URL(resolvedURI, baseURI);
      } catch {
      }
      try {
        worker = new Worker(resolvedURI, resolvedOptions);
      } catch (error) {
        if (isModuleType) {
          return getWebWorker(url, baseURI, workerData, false, useBlobURI);
        } else {
          throw error;
        }
      }
    }
    webWorkerSource = url;
    webWorkerURI = resolvedURI;
    webWorkerOptions = resolvedOptions;
  } else {
    worker = new Worker(webWorkerURI, webWorkerOptions);
  }
  worker.addEventListener(MESSAGE_EVENT_TYPE, (event) => {
    workerData.workerAlive = true;
    clearStartupTimeout(workerData);
    onMessage(event, workerData);
  });
  worker.addEventListener(ERROR_EVENT_TYPE, (event) => onWorkerError(event, workerData));
  worker.addEventListener(MESSAGE_ERROR_EVENT_TYPE, (event) => onWorkerError(event, workerData));
  return worker;
}
function onStartupTimeout(workerData) {
  workerData.startupTimeout = null;
  if (workerData.workerAlive) {
    return;
  }
  const { rejectResult, writer } = workerData;
  terminateWorker(workerData);
  workerData.worker = null;
  if (rejectResult) {
    const error = new Error(ERR_WORKER_STARTUP_TIMEOUT);
    error.workerStartupFailed = true;
    rejectResult(error);
    if (writer) {
      writer.releaseLock();
    }
  }
}
function clearStartupTimeout(workerData) {
  const { startupTimeout } = workerData;
  if (startupTimeout) {
    clearTimeout(startupTimeout);
    workerData.startupTimeout = null;
  }
}
function onWorkerError(event, workerData) {
  if (event.preventDefault) {
    event.preventDefault();
  }
  clearStartupTimeout(workerData);
  const { workerAlive, rejectResult, writer, onTaskFinished } = workerData;
  terminateWorker(workerData);
  if (!workerAlive) {
    workerData.worker = null;
  }
  let error = event.error || new Error(event.message || ERROR_EVENT_TYPE);
  if (!workerAlive) {
    error = Object.assign(new Error(error.message || ERROR_EVENT_TYPE), { workerStartupFailed: true });
    workerData.startupError = error;
  }
  if (rejectResult) {
    rejectResult(error);
    if (writer) {
      writer.releaseLock();
    }
    if (workerAlive) {
      onTaskFinished();
    }
  }
}
function sendMessage(message, { worker, writer }) {
  try {
    const { value } = message;
    if (value) {
      message.value = toExactUint8Array(value);
      try {
        worker.postMessage(message, [message.value.buffer]);
      } catch {
        worker.postMessage(message);
      }
    } else {
      worker.postMessage(message);
    }
  } catch (error) {
    if (writer) {
      writer.releaseLock();
    }
    throw error;
  }
}
async function onMessage({ data }, workerData) {
  const { type, value, messageId, result, error, errorValue } = data;
  const { reader, writer, resolveResult, rejectResult, onTaskFinished, generation } = workerData;
  const stale = () => workerData.generation != generation;
  try {
    if (error) {
      fail(getResponseError(error, errorValue));
    } else {
      if (type == MESSAGE_PULL) {
        const { value: value2, done } = await reader.read();
        if (!stale()) {
          sendMessage({ type: MESSAGE_DATA, value: value2, done, messageId }, workerData);
        }
      }
      if (type == MESSAGE_DATA) {
        const chunk = new Uint8Array(value);
        await writer.ready;
        await writer.write(chunk);
        if (!stale()) {
          sendMessage({ type: MESSAGE_ACK_DATA, messageId }, workerData);
        }
      }
      if (type == MESSAGE_CLOSE) {
        succeed(result);
      }
    }
  } catch (error2) {
    if (!stale()) {
      terminateWorker(workerData);
      fail(error2);
    }
  }
  function fail(error2) {
    if (!stale()) {
      rejectResult(error2);
      releaseWriter();
      if (!(isErrorObject(error2) && error2.codecImportFailed)) {
        onTaskFinished();
      }
    }
  }
  function succeed(result2) {
    if (!stale()) {
      resolveResult(result2);
      releaseWriter();
      onTaskFinished();
    }
  }
  function releaseWriter() {
    if (writer) {
      writer.releaseLock();
    }
  }
}
function getResponseError(errorData, errorValue) {
  const { message, stack, code, name, outputSize, cause, codecImportFailed } = errorData;
  let responseError;
  if (errorValue) {
    responseError = errorValue.value;
  } else {
    responseError = Object.assign(new Error(message), { stack, code, name });
  }
  if (isErrorObject(responseError)) {
    try {
      if (outputSize !== UNDEFINED_VALUE) {
        responseError.outputSize = outputSize;
      }
      if (codecImportFailed) {
        responseError.codecImportFailed = true;
      }
      if (cause) {
        if (!isErrorObject(responseError.cause)) {
          responseError.cause = Object.assign(new Error(cause.message), { name: cause.name });
        }
        if (cause.code !== UNDEFINED_VALUE && responseError.cause.code !== cause.code) {
          responseError.cause.code = cause.code;
        }
      }
      if (errorValue) {
        if (responseError.name !== name) {
          responseError.name = name;
        }
        if (responseError.code !== code) {
          responseError.code = code;
        }
      }
    } catch {
    }
  }
  return responseError;
}

// node_modules/@zip.js/zip.js/lib/zip-core-reader.js
init_zip_reader();

// node_modules/@zip.js/zip.js/lib/core/zip-writer.js
init_constants();
init_configuration();
init_codec_registry();
init_codec_worker();
init_codec_pool();
init_io();
init_encode_text();
init_array();
init_warnings();
init_compatible_streams();
init_error();
init_zip_entry();
init_options();
var ERR_DUPLICATED_NAME = "File already exists";
var ERR_INVALID_COMMENT = "Zip file comment exceeds 64KB";
var ERR_INVALID_COMMENT_TYPE = "Invalid zip file comment (must be a Uint8Array)";
var ERR_INVALID_ENTRY_COMMENT = "File entry comment exceeds 64KB";
var ERR_INVALID_ENTRY_COMMENT_TYPE = "Invalid file entry comment (must be a string)";
var ERR_INVALID_DATE = "Invalid date (must be a valid Date instance)";
var ERR_INVALID_ENTRY_NAME = "File entry name exceeds 64KB";
var ERR_INVALID_VERSION = "Version exceeds 65535";
var ERR_INVALID_ENCRYPTION_STRENGTH = "The strength must equal 1, 2, or 3";
var ERR_UNSUPPORTED_ENCRYPTION_USDZ = "Encryption is not supported in USDZ files";
var ERR_UNSUPPORTED_SPLIT_USDZ = "Split zip files are not supported in USDZ files";
var ERR_UNSUPPORTED_ENCRYPTION_PASS_THROUGH = "Encryption is not supported when the 'passThrough' option is set to true (use 'compressed' instead)";
var ERR_INVALID_EXTRAFIELD = "Invalid extra field (must be a Map)";
var ERR_INVALID_EXTRAFIELD_TYPE = "Invalid extra field type (must be integer 0..65535)";
var ERR_INVALID_EXTRAFIELD_DATA_TYPE = "Invalid extra field data (must be a Uint8Array)";
var ERR_INVALID_EXTRAFIELD_DATA = "Extra field data exceeds 64KB";
var MIN_UNIX_TIME = -2147483648;
var MAX_UNIX_TIME = 2147483647;
var MIN_NTFS_TIME = BigInt(0);
var MAX_NTFS_TIME = BigInt("0x7fffffffffffffff");
var ERR_UNSUPPORTED_FORMAT = "Zip64 is not supported (set the 'zip64' option to 'true')";
var ERR_UNDEFINED_UNCOMPRESSED_SIZE = "Undefined uncompressed size";
var ERR_UNDEFINED_COMPRESSION_METHOD = "Undefined compression method";
var ERR_UNDEFINED_CRC32 = "Undefined CRC32";
var ERR_UNDEFINED_READER = "Undefined reader";
var ERR_INVALID_READER = "Invalid reader (must be a Reader instance, a ReadableStream instance, or an object with a 'readable' property)";
var ERR_ZIP_NOT_EMPTY = "Zip file not empty";
var ERR_INVALID_UID = "Invalid uid (must be integer 0..2^32-1)";
var ERR_INVALID_GID = "Invalid gid (must be integer 0..2^32-1)";
var ERR_INVALID_UNIX_MODE = "Invalid UNIX mode (must be integer 0..65535)";
var ERR_INVALID_UNIX_EXTRA_FIELD_TYPE = "Invalid unixExtraFieldType (must be 'infozip' or 'unix')";
var ERR_INVALID_UNIX_ID_SIZE = "uid/gid must be 0..65535 for unixExtraFieldType 'unix' (use 'infozip' for larger ids)";
var ERR_INVALID_MSDOS_ATTRIBUTES = "Invalid msdosAttributesRaw (must be integer 0..255)";
var ERR_INVALID_MSDOS_DATA = "Invalid msdosAttributes (must be an object with boolean flags)";
var ERR_INVALID_LEVEL = "Invalid level (must be integer 0..9)";
var ERR_INVALID_UNCOMPRESSED_SIZE_OPTION = "Invalid uncompressedSize option (must be a non-negative integer)";
var ERR_INVALID_SIGNATURE_DATA = "Signature data exceeds 64KB";
var ERR_INVALID_ENTRY = "Invalid entry option (must be an entry returned by ZipReader#getEntries())";
var ERR_ZIP_CRYPTO_LAST_MOD_DATE = "The last modification date of an entry encrypted with ZipCrypto cannot be changed when passThrough is set";
var WARNING_COMPRESSION_UNAVAILABLE = "compression unavailable";
var WARNING_CLAMPED_LAST_MODIFICATION_DATE = "clamped last modification date";
var EXTRAFIELD_DATA_AES = new Uint8Array([7, 0, 2, 0, 65, 69, 3, 0, 0]);
var EXTRAFIELD_OFFSET_AES_VENDOR_VERSION = 4;
var EXTRAFIELD_OFFSET_AES_COMPRESSION_METHOD = 9;
var EXTRAFIELD_USDZ_MAX_LENGTH = 67;
var MIN_PRINTABLE_ASCII_CHARACTER_CODE = 32;
var MAX_PRINTABLE_ASCII_CHARACTER_CODE = 126;
var VENDOR_VERSION_AE_12 = 1;
var INFOZIP_EXTRA_FIELD_TYPE = "infozip";
var UNIX_EXTRA_FIELD_TYPE = "unix";
var LEVEL_BY_BITFLAG_LEVEL = [8, 9, 5, 3];
var MAX_LEVEL = 9;
var workers = 0;
var pendingEntries = [];
var ZipWriter = class {
  constructor(writer, options = {}) {
    writer = new GenericWriter(writer);
    const { availableSize = INFINITY_VALUE, maxSize = INFINITY_VALUE } = writer;
    const addSplitZipSignature = availableSize > 0 && availableSize !== INFINITY_VALUE && maxSize > 0 && maxSize !== INFINITY_VALUE;
    if (addSplitZipSignature && options[OPTION_USDZ]) {
      throw new Error(ERR_UNSUPPORTED_SPLIT_USDZ);
    }
    Object.assign(this, {
      writer,
      addSplitZipSignature,
      options,
      fileEntries: /* @__PURE__ */ new Map(),
      filenames: /* @__PURE__ */ new Set(),
      offset: options[OPTION_OFFSET] === UNDEFINED_VALUE ? writer.size || writer.writable.size || 0 : options[OPTION_OFFSET],
      initialOffset: options[OPTION_OFFSET] === UNDEFINED_VALUE ? 0 : options[OPTION_OFFSET] - (writer.size || writer.writable.size || 0),
      pendingAddFileCalls: /* @__PURE__ */ new Set(),
      pendingErrors: [],
      warnings: [],
      bufferedWrites: 0,
      directWrites: 0,
      lastFileEntry: UNDEFINED_VALUE,
      archiveClosed: false
    });
  }
  prependZip(reader) {
    return watchPromiseError(this, prependZipEntries(this, reader));
  }
  appendZip(reader, options = {}) {
    return watchPromiseError(this, appendZipEntries(this, reader, options));
  }
  add(name = "", reader, options = {}) {
    const zipWriter = this;
    const { pendingAddFileCalls } = zipWriter;
    const promiseAddFile = addFileEntry(zipWriter, name, reader, options);
    pendingAddFileCalls.add(promiseAddFile);
    const deletePendingAddFileCall = () => pendingAddFileCalls.delete(promiseAddFile);
    Promise.prototype.then.call(promiseAddFile, deletePendingAddFileCall, deletePendingAddFileCall);
    return watchPromiseError(zipWriter, promiseAddFile);
  }
  remove(entry) {
    const { filenames, fileEntries } = this;
    if (typeof entry == STRING_TYPE) {
      entry = fileEntries.get(entry);
    }
    if (entry && entry.filename !== UNDEFINED_VALUE) {
      const { filename } = entry;
      if (filenames.has(filename) && fileEntries.has(filename)) {
        filenames.delete(filename);
        fileEntries.delete(filename);
        return true;
      }
    }
    return false;
  }
  close(comment = EMPTY_UINT8_ARRAY, options = {}) {
    const zipWriter = this;
    if (zipWriter.archiveClosed) {
      return Promise.resolve(getWriterData(zipWriter.writer));
    }
    if (!zipWriter.pendingClose) {
      zipWriter.pendingClose = closeArchive(zipWriter, comment, options).finally(() => zipWriter.pendingClose = UNDEFINED_VALUE);
    }
    return zipWriter.pendingClose;
  }
  [SYMBOL_ASYNC_DISPOSE]() {
    return this.close();
  }
};
async function closeArchive(zipWriter, comment, options) {
  const { pendingAddFileCalls, writer } = zipWriter;
  const { writable } = writer;
  if (!(comment instanceof Uint8Array)) {
    throw new Error(ERR_INVALID_COMMENT_TYPE);
  }
  if (getLength(comment) > MAX_16_BITS) {
    throw new Error(ERR_INVALID_COMMENT);
  }
  while (pendingAddFileCalls.size) {
    await Promise.allSettled(Array.from(pendingAddFileCalls));
  }
  await Promise.allSettled(zipWriter.pendingErrors.map((watcher) => watcher.recorded));
  const unobservedWatchers = zipWriter.pendingErrors.filter((watcher) => watcher.failed && !watcher.observed);
  if (unobservedWatchers.length) {
    const unobservedErrors = unobservedWatchers.map((watcher) => watcher.error);
    unobservedWatchers.forEach((watcher) => watcher.observed = true);
    const [error] = unobservedErrors;
    try {
      error.entryErrors = unobservedErrors;
    } catch {
    }
    throw error;
  }
  await closeFile(zipWriter, comment, options);
  zipWriter.archiveClosed = true;
  const preventClose = !ownsWritable(writer) && getOptionValue2(zipWriter, options, OPTION_PREVENT_CLOSE);
  if (!preventClose) {
    await writable.getWriter().close();
  }
  return getWriterData(writer);
}
var WatchedPromise = class extends Promise {
  then(onFulfilled, onRejected) {
    const { watcher } = this;
    if (watcher) {
      watcher.observed = true;
    }
    return super.then(onFulfilled, onRejected);
  }
};
function getWriterData(writer) {
  return writer.getData ? writer.getData() : writer.writable;
}
function watchPromiseError(zipWriter, promise) {
  const watchedPromise = new WatchedPromise((resolve2, reject) => Promise.prototype.then.call(promise, resolve2, reject));
  const watcher = {};
  watchedPromise.watcher = watcher;
  watcher.recorded = Promise.prototype.then.call(
    watchedPromise,
    UNDEFINED_VALUE,
    (error) => Object.assign(watcher, { failed: true, error })
  );
  zipWriter.pendingErrors.push(watcher);
  return watchedPromise;
}
async function appendZipEntries(zipWriter, reader, options = {}) {
  const { pendingAddFileCalls, filenames, fileEntries } = zipWriter;
  const filter = checkFunctionOption(options.filter);
  const readerOptions = checkReaderOptionsObject(options.readerOptions);
  while (pendingAddFileCalls.size) {
    await Promise.allSettled(Array.from(pendingAddFileCalls));
  }
  let resolveAppendZip;
  const promiseAppendZip = new Promise((resolve2) => resolveAppendZip = resolve2);
  pendingAddFileCalls.add(promiseAppendZip);
  const appendedFilenames = [];
  let releaseLockWriter;
  try {
    reader = new GenericReader(reader);
    await initStream(reader);
    if (reader.size === UNDEFINED_VALUE || !reader.readUint8Array) {
      reader = new BlobReader(await streamToBlob(reader.readable));
      await initStream(reader);
    }
    const { ZipReader: ZipReader2, getEntryDataDescriptorLength: getEntryDataDescriptorLength2 } = await Promise.resolve().then(() => (init_zip_reader(), zip_reader_exports));
    const zipReader = new ZipReader2(reader, readerOptions);
    const keptEntries = [];
    let entries;
    try {
      entries = await zipReader.getEntries();
      for (const entry of entries) {
        if (!filter || await filter(entry, getExistingEntry(fileEntries, entry.filename))) {
          keptEntries.push(entry);
        }
      }
    } finally {
      await zipReader.close();
    }
    await initStream(zipWriter.writer);
    const { directoryOffset, entriesMissingZip64ExtraField } = zipReader;
    keptEntries.forEach((entry) => {
      const { filename } = entry;
      if (entriesMissingZip64ExtraField.has(entry)) {
        throw new Error(ERR_EXTRAFIELD_ZIP64_NOT_FOUND);
      }
      if (filenames.has(filename)) {
        throw new Error(ERR_DUPLICATED_NAME);
      }
      filenames.add(filename);
      appendedFilenames.push(filename);
    });
    zipWriter.writerLocked = true;
    const { lockWriter } = zipWriter;
    zipWriter.lockWriter = new Promise((resolve2) => releaseLockWriter = () => {
      zipWriter.writerLocked = false;
      resolve2();
    });
    await lockWriter;
    if (zipWriter.addSplitZipSignature) {
      delete zipWriter.addSplitZipSignature;
      if (filter || !await startsWithSplitZipSignature2(reader)) {
        await writeData(zipWriter.writer, getSplitZipSignatureArray());
        zipWriter.offset += SPLIT_ZIP_FILE_SIGNATURE_LENGTH;
      }
    }
    const entryPositions = await copyZipData(zipWriter, reader, entries, keptEntries, directoryOffset, Boolean(filter), getEntryDataDescriptorLength2);
    keptEntries.forEach((entry) => {
      const {
        version,
        rawLastModDate,
        rawFilename,
        rawBitFlag,
        uncompressedSize,
        compressedSize,
        extraFieldZip64
      } = entry;
      let {
        compressionMethod,
        rawExtraField
      } = entry;
      rawExtraField = removeExtraFieldZip64(rawExtraField || EMPTY_UINT8_ARRAY);
      if (entry.extraFieldAES) {
        compressionMethod = COMPRESSION_METHOD_AES;
      }
      const extraFieldLength = getLength(rawExtraField);
      const zip64UncompressedSize = Boolean(extraFieldZip64) && extraFieldZip64.uncompressedSize !== UNDEFINED_VALUE;
      const zip64CompressedSize = Boolean(extraFieldZip64) && extraFieldZip64.compressedSize !== UNDEFINED_VALUE;
      const {
        headerArray,
        headerView
      } = getHeaderArrayData({
        version,
        bitFlag: rawBitFlag,
        compressionMethod,
        uncompressedSize,
        compressedSize,
        rawLastModDate,
        rawFilename,
        zip64CompressedSize,
        zip64UncompressedSize,
        extraFieldLength
      });
      const { crc32: crc322 } = entry;
      if (crc322 !== UNDEFINED_VALUE) {
        setUint32(headerView, HEADER_OFFSET_SIGNATURE, crc322);
      }
      const { offset, diskNumberStart } = entryPositions.get(entry);
      fileEntries.set(entry.filename, Object.assign({}, entry, {
        zip64Enabled: true,
        zip64UncompressedSize,
        zip64CompressedSize,
        offset,
        diskNumberStart,
        zip64DiskNumberStart: false,
        rawExtraFieldZip64: EMPTY_UINT8_ARRAY,
        rawExtraFieldAES: EMPTY_UINT8_ARRAY,
        rawExtraFieldExtendedTimestamp: EMPTY_UINT8_ARRAY,
        rawExtraFieldNTFS: EMPTY_UINT8_ARRAY,
        rawExtraFieldUnix: EMPTY_UINT8_ARRAY,
        rawCentralExtraFieldUnix: EMPTY_UINT8_ARRAY,
        rawExtraField,
        rawCentralExtraField: EMPTY_UINT8_ARRAY,
        headerArray,
        headerView
      }));
    });
  } catch (error) {
    appendedFilenames.forEach((filename) => filenames.delete(filename));
    throw error;
  } finally {
    resolveAppendZip();
    pendingAddFileCalls.delete(promiseAppendZip);
    if (releaseLockWriter) {
      releaseLockWriter();
    }
  }
}
function getExistingEntry(fileEntries, filename) {
  const fileEntry = fileEntries.get(filename);
  return fileEntry ? new Entry(fileEntry) : UNDEFINED_VALUE;
}
async function prependZipEntries(zipWriter, reader) {
  if (zipWriter.filenames.size) {
    throw new Error(ERR_ZIP_NOT_EMPTY);
  }
  await appendZipEntries(zipWriter, reader);
}
async function addFileEntry(zipWriter, name, reader, options) {
  options = Object.assign({}, options);
  const entry = options[OPTION_ENTRY];
  if (entry !== UNDEFINED_VALUE) {
    const { entryOptions, passThroughOptions } = getSourceEntryOptions(
      entry,
      checkPassThroughOption(getOptionValue2(zipWriter, options, OPTION_PASS_THROUGH)),
      getOptionValue2(zipWriter, options, PROPERTY_NAME_LAST_MODIFICATION_DATE)
    );
    delete options[OPTION_ENTRY];
    options = Object.assign(entryOptions, passThroughOptions, options);
  }
  if (getOptionValue2(zipWriter, options, PROPERTY_NAME_DIRECTORY) && !name.endsWith(DIRECTORY_SIGNATURE)) {
    name += DIRECTORY_SIGNATURE;
  }
  if (zipWriter.filenames.has(name)) {
    throw new Error(ERR_DUPLICATED_NAME);
  }
  zipWriter.filenames.add(name);
  if (workers < getConfiguration().maxWorkers) {
    workers++;
  } else {
    await new Promise((resolve2) => pendingEntries.push(resolve2));
  }
  try {
    return await addFile(zipWriter, name, reader, options);
  } catch (error) {
    zipWriter.filenames.delete(name);
    throw error;
  } finally {
    const pendingEntry = pendingEntries.shift();
    if (pendingEntry) {
      pendingEntry();
    } else {
      workers--;
    }
  }
}
async function addFile(zipWriter, name, reader, options) {
  const attributesInfo = resolveAttributes(zipWriter, name, options);
  ({ name } = attributesInfo);
  const metadataInfo = resolveMetadata(zipWriter, name, options);
  const { comment } = metadataInfo;
  const extraField = options[PROPERTY_NAME_EXTRA_FIELD];
  zipWriter.fileEntries.set(name, UNDEFINED_VALUE);
  const previousFileEntry = zipWriter.lastFileEntry;
  const pendingFileEntry = {};
  let releaseLockFileEntry;
  if (metadataInfo.resolvedOptions.keepOrder) {
    pendingFileEntry.lockFileEntry = new Promise((resolve2) => releaseLockFileEntry = resolve2);
  }
  zipWriter.lastFileEntry = pendingFileEntry;
  let fileEntry;
  try {
    const { resolvedOptions } = metadataInfo;
    if (resolvedOptions.level != 0 && resolvedOptions.compressionMethod === UNDEFINED_VALUE && !resolvedOptions.passThroughCompression && !await supportsDeflate(getConfiguration())) {
      resolvedOptions.level = 0;
      addWarning(zipWriter.warnings, WARNING_COMPRESSION_UNAVAILABLE, name);
    }
    const sizesInfo = await resolveSizes(zipWriter, reader, metadataInfo, options);
    ({ reader } = sizesInfo);
    const diskOffset = getDiskOffset2(zipWriter.writer);
    const diskNumber = getDiskNumber(zipWriter.writer);
    let crc322 = options.crc32 === UNDEFINED_VALUE ? options[PROPERTY_NAME_SIGNATURE] : options.crc32;
    const storesAE2 = sizesInfo.resolvedOptions.encrypted && !resolvedOptions.zipCrypto;
    if (resolvedOptions.passThroughCompression && !resolvedOptions.passThroughEncryption && storesAE2) {
      crc322 = UNDEFINED_VALUE;
    }
    if (resolvedOptions.passThroughCompression && reader && !storesAE2 && crc322 === UNDEFINED_VALUE) {
      throw new Error(ERR_UNDEFINED_CRC32);
    }
    options = Object.assign({}, options, attributesInfo.resolvedOptions, metadataInfo.resolvedOptions, sizesInfo.resolvedOptions, {
      signature: options[PROPERTY_NAME_SIGNATURE],
      crc32: crc322,
      offset: zipWriter.offset - diskOffset,
      diskNumberStart: diskNumber,
      [OPTION_USDZ]: zipWriter.options[OPTION_USDZ]
    });
    const headerInfo = getHeaderInfo(options);
    if (headerInfo.lastModDateClamped) {
      addWarning(zipWriter.warnings, WARNING_CLAMPED_LAST_MODIFICATION_DATE, name);
    }
    const dataDescriptorInfo = getDataDescriptorInfo(options);
    const metadataSize = getLength(headerInfo.localHeaderArray, dataDescriptorInfo.dataDescriptorArray);
    fileEntry = await getFileEntry(zipWriter, name, reader, {
      headerInfo,
      dataDescriptorInfo,
      metadataSize,
      fileEntry: pendingFileEntry,
      previousFileEntry,
      releaseLockFileEntry
    }, options);
  } catch (error) {
    zipWriter.fileEntries.delete(name);
    throw error;
  } finally {
    if (releaseLockFileEntry) {
      releaseLockFileEntry(previousFileEntry && previousFileEntry.lockFileEntry);
    }
  }
  Object.assign(fileEntry, {
    name,
    comment,
    extraField
  });
  return new Entry(fileEntry);
}
function getSourceEntryOptions(entry, passThrough, lastModDateOverride) {
  if (entry === null || typeof entry != OBJECT_TYPE || Array.isArray(entry)) {
    throw new Error(ERR_INVALID_ENTRY);
  }
  const {
    externalFileAttributes,
    versionMadeBy,
    comment,
    lastModDate,
    rawLastModDate,
    creationDate,
    lastAccessDate,
    uncompressedSize,
    encrypted,
    zipCrypto,
    crc32: crc322,
    compressionMethod,
    extraFieldAES,
    extraFieldUnix,
    internalFileAttributes,
    extraField,
    bitFlag,
    directory,
    uid,
    gid
  } = entry;
  const entryOptions = {
    externalFileAttributes,
    versionMadeBy,
    comment,
    lastModDate,
    creationDate,
    lastAccessDate,
    internalFileAttributes,
    directory
  };
  if (bitFlag && bitFlag.languageEncodingFlag) {
    entryOptions[OPTION_USE_UNICODE_FILE_NAMES] = true;
  }
  const userExtraField = getUserExtraField(extraField);
  if (userExtraField) {
    entryOptions[PROPERTY_NAME_EXTRA_FIELD] = userExtraField;
  }
  if (uid !== UNDEFINED_VALUE || gid !== UNDEFINED_VALUE) {
    Object.assign(entryOptions, {
      uid,
      gid,
      unixExtraFieldType: extraFieldUnix ? UNIX_EXTRA_FIELD_TYPE : INFOZIP_EXTRA_FIELD_TYPE
    });
  }
  const passThroughOptions = {};
  if (passThrough && !directory) {
    Object.assign(passThroughOptions, {
      uncompressedSize,
      crc32: crc322,
      compressionMethod
    });
    if (passThrough !== PASS_THROUGH_COMPRESSED) {
      Object.assign(passThroughOptions, {
        encrypted,
        zipCrypto,
        encryptionStrength: extraFieldAES ? extraFieldAES.strength : UNDEFINED_VALUE
      });
    }
    if (bitFlag) {
      passThroughOptions.dataDescriptor = bitFlag.dataDescriptor;
      passThroughOptions[OPTION_LEVEL] = LEVEL_BY_BITFLAG_LEVEL[bitFlag.level];
    }
    if (lastModDateOverride === UNDEFINED_VALUE) {
      passThroughOptions.rawLastModDate = rawLastModDate;
    } else if (passThrough !== PASS_THROUGH_COMPRESSED && zipCrypto && (!bitFlag || bitFlag.dataDescriptor) && lastModDateOverride instanceof Date && getDosTimeHighByte(lastModDateOverride) != (rawLastModDate >>> 8 & MAX_8_BITS)) {
      throw new Error(ERR_ZIP_CRYPTO_LAST_MOD_DATE);
    }
  }
  return { entryOptions, passThroughOptions };
}
function getDosTimeHighByte(lastModDate) {
  let dosLastModDate = new Date(Math.ceil(Math.floor(lastModDate.getTime() / 1e3) / 2) * 2e3);
  if (dosLastModDate < MIN_DATE) {
    dosLastModDate = MIN_DATE;
  } else if (dosLastModDate > MAX_DATE) {
    dosLastModDate = MAX_DATE;
  }
  return (dosLastModDate.getHours() << 3 | dosLastModDate.getMinutes() >> 3) & MAX_8_BITS;
}
function resolveAttributes(zipWriter, name, options) {
  let msDosCompatible = getOptionValue2(zipWriter, options, PROPERTY_NAME_MS_DOS_COMPATIBLE);
  let versionMadeBy = getOptionValue2(zipWriter, options, PROPERTY_NAME_VERSION_MADE_BY, msDosCompatible ? VERSION_MADE_BY_MSDOS : VERSION_MADE_BY_UNIX);
  const executable = getOptionValue2(zipWriter, options, PROPERTY_NAME_EXECUTABLE);
  const uid = getNumberOptionValue(zipWriter, options, PROPERTY_NAME_UID);
  const gid = getNumberOptionValue(zipWriter, options, PROPERTY_NAME_GID);
  let unixMode = getNumberOptionValue(zipWriter, options, PROPERTY_NAME_UNIX_MODE);
  let unixExtraFieldType = getOptionValue2(zipWriter, options, OPTION_UNIX_EXTRA_FIELD_TYPE);
  let setuid = getOptionValue2(zipWriter, options, PROPERTY_NAME_SETUID);
  let setgid = getOptionValue2(zipWriter, options, PROPERTY_NAME_SETGID);
  let sticky = getOptionValue2(zipWriter, options, PROPERTY_NAME_STICKY);
  checkIntegerOption(uid, MAX_32_BITS, ERR_INVALID_UID);
  checkIntegerOption(gid, MAX_32_BITS, ERR_INVALID_GID);
  checkIntegerOption(unixMode, MAX_16_BITS, ERR_INVALID_UNIX_MODE);
  if (unixExtraFieldType !== UNDEFINED_VALUE && unixExtraFieldType !== INFOZIP_EXTRA_FIELD_TYPE && unixExtraFieldType !== UNIX_EXTRA_FIELD_TYPE) {
    throw new Error(ERR_INVALID_UNIX_EXTRA_FIELD_TYPE);
  }
  if (unixExtraFieldType === UNIX_EXTRA_FIELD_TYPE && (uid !== UNDEFINED_VALUE && uid > MAX_16_BITS || gid !== UNDEFINED_VALUE && gid > MAX_16_BITS)) {
    throw new Error(ERR_INVALID_UNIX_ID_SIZE);
  }
  if (unixExtraFieldType === UNDEFINED_VALUE && (uid !== UNDEFINED_VALUE || gid !== UNDEFINED_VALUE)) {
    unixExtraFieldType = INFOZIP_EXTRA_FIELD_TYPE;
  }
  let msdosAttributesRaw = getNumberOptionValue(zipWriter, options, PROPERTY_NAME_MSDOS_ATTRIBUTES_RAW);
  let msdosAttributes = getOptionValue2(zipWriter, options, PROPERTY_NAME_MSDOS_ATTRIBUTES);
  const hasUnixMetadata = uid !== UNDEFINED_VALUE || gid !== UNDEFINED_VALUE || unixMode !== UNDEFINED_VALUE || unixExtraFieldType || executable;
  const hasMsDosProvided = msdosAttributesRaw !== UNDEFINED_VALUE || msdosAttributes !== UNDEFINED_VALUE;
  if (hasUnixMetadata) {
    msDosCompatible = false;
    versionMadeBy = versionMadeBy & MAX_8_BITS | VERSION_MADE_BY_UNIX;
  } else if (hasMsDosProvided) {
    msDosCompatible = true;
    versionMadeBy = versionMadeBy & MAX_8_BITS;
  }
  checkIntegerOption(msdosAttributesRaw, MAX_8_BITS, ERR_INVALID_MSDOS_ATTRIBUTES);
  if (msdosAttributes && (typeof msdosAttributes !== OBJECT_TYPE || Array.isArray(msdosAttributes))) {
    throw new Error(ERR_INVALID_MSDOS_DATA);
  }
  if (versionMadeBy > MAX_16_BITS) {
    throw new Error(ERR_INVALID_VERSION);
  }
  let externalFileAttributes = getOptionValue2(zipWriter, options, PROPERTY_NAME_EXTERNAL_FILE_ATTRIBUTES);
  const externalFileAttributesProvided = externalFileAttributes !== UNDEFINED_VALUE;
  if (!externalFileAttributesProvided) {
    externalFileAttributes = 0;
  }
  if (!options[PROPERTY_NAME_DIRECTORY] && name.endsWith(DIRECTORY_SIGNATURE)) {
    options[PROPERTY_NAME_DIRECTORY] = true;
  }
  const directory = getOptionValue2(zipWriter, options, PROPERTY_NAME_DIRECTORY);
  if (directory) {
    if (!name.endsWith(DIRECTORY_SIGNATURE)) {
      name += DIRECTORY_SIGNATURE;
    }
    if (!externalFileAttributesProvided) {
      externalFileAttributes = FILE_ATTR_MSDOS_DIR_MASK;
      if (!msDosCompatible) {
        externalFileAttributes |= (FILE_ATTR_UNIX_TYPE_DIR | FILE_ATTR_UNIX_EXECUTABLE_MASK | FILE_ATTR_UNIX_DEFAULT_MASK) << 16;
      }
    }
  } else if (!msDosCompatible && !externalFileAttributesProvided) {
    if (executable) {
      externalFileAttributes = (FILE_ATTR_UNIX_EXECUTABLE_MASK | FILE_ATTR_UNIX_DEFAULT_MASK) << 16;
    } else {
      externalFileAttributes = FILE_ATTR_UNIX_DEFAULT_MASK << 16;
    }
  }
  if (!msDosCompatible) {
    const unixModeProvided = unixMode !== UNDEFINED_VALUE || Boolean(setuid || setgid || sticky);
    const defaultUnixMode = externalFileAttributes >> 16 & MAX_16_BITS;
    unixMode = unixMode === UNDEFINED_VALUE ? defaultUnixMode : unixMode & MAX_16_BITS;
    if (setuid) {
      unixMode |= FILE_ATTR_UNIX_SETUID_MASK;
    } else {
      setuid = Boolean(unixMode & FILE_ATTR_UNIX_SETUID_MASK);
    }
    if (setgid) {
      unixMode |= FILE_ATTR_UNIX_SETGID_MASK;
    } else {
      setgid = Boolean(unixMode & FILE_ATTR_UNIX_SETGID_MASK);
    }
    if (sticky) {
      unixMode |= FILE_ATTR_UNIX_STICKY_MASK;
    } else {
      sticky = Boolean(unixMode & FILE_ATTR_UNIX_STICKY_MASK);
    }
    if (!externalFileAttributesProvided || unixModeProvided) {
      if (directory) {
        unixMode = unixMode & ~FILE_ATTR_UNIX_TYPE_MASK | FILE_ATTR_UNIX_TYPE_DIR;
      } else if (!(unixMode & FILE_ATTR_UNIX_TYPE_MASK)) {
        unixMode |= FILE_ATTR_UNIX_TYPE_FILE;
      }
      externalFileAttributes = (unixMode & MAX_16_BITS) << 16 | externalFileAttributes & MAX_16_BITS;
    }
  }
  ({ msdosAttributesRaw, msdosAttributes } = normalizeMsdosAttributes(msdosAttributesRaw, msdosAttributes));
  if (hasMsDosProvided) {
    externalFileAttributes = externalFileAttributes & MAX_32_BITS | msdosAttributesRaw & MAX_8_BITS;
  }
  const unixExternalUpper = externalFileAttributes >> 16 & MAX_16_BITS;
  const symlink = unixMode !== UNDEFINED_VALUE && (unixMode & FILE_ATTR_UNIX_TYPE_MASK) == FILE_ATTR_UNIX_TYPE_SYMLINK;
  return {
    name,
    resolvedOptions: {
      versionMadeBy,
      msDosCompatible: Boolean(msDosCompatible),
      externalFileAttributes,
      unixExternalUpper,
      uid,
      gid,
      unixMode,
      unixExtraFieldType,
      symlink,
      setuid,
      setgid,
      sticky,
      msdosAttributesRaw,
      msdosAttributes
    }
  };
}
function resolveMetadata(zipWriter, name, options) {
  const encode = getFunctionOptionValue2(zipWriter, options, OPTION_ENCODE_TEXT) || encodeText;
  let rawFilename = encode(name, TEXT_TYPE_FILENAME);
  if (rawFilename === UNDEFINED_VALUE) {
    rawFilename = encodeText(name);
  }
  if (getLength(rawFilename) > MAX_16_BITS) {
    throw new Error(ERR_INVALID_ENTRY_NAME);
  }
  const comment = options[PROPERTY_NAME_COMMENT] || "";
  if (typeof comment != STRING_TYPE) {
    throw new Error(ERR_INVALID_ENTRY_COMMENT_TYPE);
  }
  let rawComment = encode(comment, TEXT_TYPE_COMMENT);
  if (rawComment === UNDEFINED_VALUE) {
    rawComment = encodeText(comment);
  }
  if (getLength(rawComment) > MAX_16_BITS) {
    throw new Error(ERR_INVALID_ENTRY_COMMENT);
  }
  const version = getOptionValue2(zipWriter, options, PROPERTY_NAME_VERSION);
  if (version !== UNDEFINED_VALUE && version > MAX_16_BITS) {
    throw new Error(ERR_INVALID_VERSION);
  }
  const lastModDate = getDateOptionValue(zipWriter, options, PROPERTY_NAME_LAST_MODIFICATION_DATE, /* @__PURE__ */ new Date());
  const rawLastModDate = getOptionValue2(zipWriter, options, PROPERTY_NAME_RAW_LAST_MODIFICATION_DATE);
  const lastAccessDate = getDateOptionValue(zipWriter, options, PROPERTY_NAME_LAST_ACCESS_DATE);
  const creationDate = getDateOptionValue(zipWriter, options, PROPERTY_NAME_CREATION_DATE);
  const internalFileAttributes = getOptionValue2(zipWriter, options, PROPERTY_NAME_INTERNAL_FILE_ATTRIBUTES, 0);
  const passThrough = checkPassThroughOption(getOptionValue2(zipWriter, options, OPTION_PASS_THROUGH));
  const passThroughCompression = Boolean(passThrough);
  const passThroughEncryption = passThrough === true;
  let password = getOptionValue2(zipWriter, options, OPTION_PASSWORD);
  let rawPassword = getOptionValue2(zipWriter, options, OPTION_RAW_PASSWORD);
  checkPasswordOption(password, rawPassword);
  password = password && password.length ? password : UNDEFINED_VALUE;
  rawPassword = rawPassword && rawPassword.length ? rawPassword : UNDEFINED_VALUE;
  const encryptionStrength = getNumberOptionValue(zipWriter, options, OPTION_ENCRYPTION_STRENGTH, 3);
  const zipCrypto = getOptionValue2(zipWriter, options, PROPERTY_NAME_ZIPCRYPTO);
  const extendedTimestamp = getOptionValue2(zipWriter, options, OPTION_EXTENDED_TIMESTAMP, true);
  const ntfsTimestamp = getOptionValue2(zipWriter, options, OPTION_NTFS_TIMESTAMP);
  const keepOrder = getOptionValue2(zipWriter, options, OPTION_KEEP_ORDER, true);
  const useWebWorkers = getOptionValue2(zipWriter, options, OPTION_USE_WEB_WORKERS);
  const bufferedWrite = getOptionValue2(zipWriter, options, OPTION_BUFFERED_WRITE);
  const createTempStream = getFunctionOptionValue2(zipWriter, options, OPTION_CREATE_TEMP_STREAM);
  const dataDescriptorSignature = getOptionValue2(zipWriter, options, OPTION_DATA_DESCRIPTOR_SIGNATURE, true);
  const signal = checkSignalOption(getOptionValue2(zipWriter, options, OPTION_SIGNAL));
  throwIfAborted(signal);
  const useUnicodeFileNames = getOptionValue2(
    zipWriter,
    options,
    OPTION_USE_UNICODE_FILE_NAMES,
    !isPrintableASCIIText(rawFilename) || !isPrintableASCIIText(rawComment)
  );
  const compressionMethod = getOptionValue2(zipWriter, options, PROPERTY_NAME_COMPRESSION_METHOD);
  const registeredCodec = passThroughCompression || compressionMethod === UNDEFINED_VALUE ? UNDEFINED_VALUE : getRegisteredCodec(compressionMethod);
  if (!passThroughCompression && compressionMethod !== UNDEFINED_VALUE && compressionMethod !== COMPRESSION_METHOD_STORE && compressionMethod !== COMPRESSION_METHOD_DEFLATE && !registeredCodec) {
    throw new Error(ERR_UNSUPPORTED_COMPRESSION);
  }
  let level = getNumberOptionValue(zipWriter, options, OPTION_LEVEL);
  checkIntegerOption(level, MAX_LEVEL, ERR_INVALID_LEVEL);
  if (zipWriter.options[OPTION_USDZ]) {
    if (password !== UNDEFINED_VALUE || rawPassword !== UNDEFINED_VALUE) {
      throw new Error(ERR_UNSUPPORTED_ENCRYPTION_USDZ);
    }
    if (level === UNDEFINED_VALUE && compressionMethod === UNDEFINED_VALUE) {
      level = 0;
    }
  }
  if (passThroughCompression) {
    level = toNumber(options[OPTION_LEVEL]);
  }
  let useCompressionStream = getOptionValue2(zipWriter, options, OPTION_USE_COMPRESSION_STREAM);
  let dataDescriptor = getOptionValue2(zipWriter, options, OPTION_DATA_DESCRIPTOR);
  if (bufferedWrite && dataDescriptor === UNDEFINED_VALUE) {
    dataDescriptor = false;
  }
  if (dataDescriptor === UNDEFINED_VALUE || zipCrypto && !passThroughEncryption) {
    dataDescriptor = true;
  }
  if (level !== UNDEFINED_VALUE && level != 6) {
    useCompressionStream = false;
  }
  const zip64 = getOptionValue2(zipWriter, options, PROPERTY_NAME_ZIP64);
  if (!zipCrypto && (password !== UNDEFINED_VALUE || rawPassword !== UNDEFINED_VALUE) && !(Number.isInteger(encryptionStrength) && encryptionStrength >= 1 && encryptionStrength <= 3)) {
    throw new Error(ERR_INVALID_ENCRYPTION_STRENGTH);
  }
  const rawExtraField = serializeExtraField(options[PROPERTY_NAME_EXTRA_FIELD]);
  const rawLocalExtraField = serializeExtraField(options[OPTION_LOCAL_EXTRA_FIELD]);
  const rawCentralExtraField = serializeExtraField(options[OPTION_CENTRAL_EXTRA_FIELD]);
  return {
    comment,
    resolvedOptions: {
      rawFilename,
      rawComment,
      version,
      lastModDate,
      rawLastModDate,
      lastAccessDate,
      creationDate,
      internalFileAttributes,
      passThroughCompression,
      passThroughEncryption,
      password,
      rawPassword,
      encryptionStrength,
      zipCrypto,
      extendedTimestamp,
      ntfsTimestamp,
      keepOrder,
      useWebWorkers,
      bufferedWrite,
      createTempStream,
      dataDescriptorSignature,
      signal,
      useUnicodeFileNames,
      compressionMethod,
      format: registeredCodec ? registeredCodec.format : UNDEFINED_VALUE,
      codecURI: registeredCodec ? registeredCodec.codecURI : UNDEFINED_VALUE,
      codecVersionNeeded: registeredCodec ? registeredCodec.versionNeeded : UNDEFINED_VALUE,
      level,
      useCompressionStream,
      dataDescriptor,
      zip64,
      rawExtraField,
      rawLocalExtraField,
      rawCentralExtraField
    }
  };
}
function serializeExtraField(extraField) {
  if (!extraField) {
    return EMPTY_UINT8_ARRAY;
  }
  if (!(extraField instanceof Map)) {
    throw new Error(ERR_INVALID_EXTRAFIELD);
  }
  let extraFieldSize = 0;
  let offset = 0;
  extraField.forEach((data, type) => {
    checkInteger(type, MAX_16_BITS, ERR_INVALID_EXTRAFIELD_TYPE);
    if (!(data instanceof Uint8Array)) {
      throw new Error(ERR_INVALID_EXTRAFIELD_DATA_TYPE);
    }
    if (getLength(data) > MAX_16_BITS) {
      throw new Error(ERR_INVALID_EXTRAFIELD_DATA);
    }
    extraFieldSize += 4 + getLength(data);
  });
  const rawExtraField = new Uint8Array(extraFieldSize);
  const rawExtraFieldView = getDataView(rawExtraField);
  extraField.forEach((data, type) => {
    setUint16(rawExtraFieldView, offset, type);
    setUint16(rawExtraFieldView, offset + 2, getLength(data));
    arraySet(rawExtraField, data, offset + 4);
    offset += 4 + getLength(data);
  });
  return rawExtraField;
}
async function resolveSizes(zipWriter, reader, { resolvedOptions: metadata }, options) {
  if (metadata.passThroughCompression && !reader && !getOptionValue2(zipWriter, options, PROPERTY_NAME_DIRECTORY)) {
    throw new Error(ERR_UNDEFINED_READER);
  }
  let contentSize;
  if (reader) {
    reader = new GenericReader(reader);
    await initStream(reader);
    if (!reader.readUint8Array && !reader.readable) {
      throw new Error(ERR_INVALID_READER);
    }
    ({ size: contentSize } = reader);
  }
  return Object.assign({ reader }, resolveEntrySizes(zipWriter, Boolean(reader), contentSize, metadata, options));
}
function resolveEntrySizes(zipWriter, hasContent, contentSize, metadata, options) {
  const { passThroughCompression, passThroughEncryption, zipCrypto, password, rawPassword, encryptionStrength } = metadata;
  let { dataDescriptor, zip64, level, compressionMethod } = metadata;
  let maximumCompressedSize = 0;
  let uncompressedSize = 0;
  let unknownSize = false;
  const uncompressedSizeOption = toNumber(options[PROPERTY_NAME_UNCOMPRESSED_SIZE]);
  checkIntegerOption(uncompressedSizeOption, Number.MAX_SAFE_INTEGER, ERR_INVALID_UNCOMPRESSED_SIZE_OPTION);
  if (passThroughCompression && hasContent) {
    uncompressedSize = uncompressedSizeOption;
    if (uncompressedSize === UNDEFINED_VALUE) {
      throw new Error(ERR_UNDEFINED_UNCOMPRESSED_SIZE);
    }
    if (compressionMethod === UNDEFINED_VALUE) {
      throw new Error(ERR_UNDEFINED_COMPRESSION_METHOD);
    }
  }
  const zip64Enabled = zip64 === true;
  const encrypted = getOptionValue2(zipWriter, options, PROPERTY_NAME_ENCRYPTED);
  if (hasContent && passThroughEncryption && !encrypted && getLength(password, rawPassword)) {
    throw new Error(ERR_UNSUPPORTED_ENCRYPTION_PASS_THROUGH);
  }
  const encryptedEntry = hasContent && (Boolean(password && getLength(password) || rawPassword && getLength(rawPassword)) || passThroughEncryption && encrypted);
  if (!hasContent) {
    level = 0;
    compressionMethod = COMPRESSION_METHOD_STORE;
  }
  const encryptionOverhead = getEncryptionOverhead(encryptedEntry, zipCrypto, encryptionStrength);
  if (hasContent) {
    if (!passThroughCompression) {
      const expectedSize = contentSize === UNDEFINED_VALUE ? uncompressedSizeOption : contentSize;
      if (expectedSize === UNDEFINED_VALUE) {
        if (zip64 || zip64 === UNDEFINED_VALUE) {
          zip64 = unknownSize = true;
          maximumCompressedSize = MAX_32_BITS + 1;
        }
      } else {
        options.uncompressedSize = uncompressedSize = expectedSize;
        maximumCompressedSize = (isCompressed(compressionMethod, level) ? getMaximumCompressedSize(uncompressedSize) : uncompressedSize) + encryptionOverhead;
      }
    } else {
      options.uncompressedSize = uncompressedSize;
      maximumCompressedSize = contentSize === UNDEFINED_VALUE ? getMaximumCompressedSize(uncompressedSize) + encryptionOverhead : contentSize + (passThroughEncryption ? 0 : encryptionOverhead);
    }
  }
  const emptyEntry = !encryptedEntry && (!hasContent || contentSize === 0 && !passThroughCompression) && !isCompressed(compressionMethod, level);
  const crc32Provided = options.crc32 !== UNDEFINED_VALUE || options[PROPERTY_NAME_SIGNATURE] !== UNDEFINED_VALUE;
  const completeHeader = passThroughCompression && hasContent && contentSize !== UNDEFINED_VALUE && !(encryptedEntry && zipCrypto) && (crc32Provided || encryptedEntry && !zipCrypto);
  if ((emptyEntry || completeHeader) && getOptionValue2(zipWriter, options, OPTION_DATA_DESCRIPTOR) === UNDEFINED_VALUE) {
    dataDescriptor = false;
  }
  const zip64UncompressedSize = zip64Enabled || unknownSize || uncompressedSize >= MAX_32_BITS;
  const zip64CompressedSize = zip64Enabled || maximumCompressedSize >= MAX_32_BITS;
  if (zip64UncompressedSize || zip64CompressedSize) {
    if (zip64 === false) {
      throw new Error(ERR_UNSUPPORTED_FORMAT);
    } else {
      zip64 = true;
    }
  }
  zip64 = zip64 || false;
  return {
    maximumCompressedSize,
    resolvedOptions: {
      dataDescriptor,
      emptyEntry,
      completeHeader,
      knownCompressedSize: completeHeader ? maximumCompressedSize : UNDEFINED_VALUE,
      zip64,
      zip64Enabled,
      unknownSize,
      zip64UncompressedSize,
      zip64CompressedSize,
      uncompressedSize,
      level,
      compressionMethod,
      encrypted: encryptedEntry
    }
  };
}
async function getFileEntry(zipWriter, name, reader, entryInfo, options) {
  const {
    fileEntries,
    writer
  } = zipWriter;
  const {
    keepOrder,
    dataDescriptor,
    emptyEntry,
    completeHeader,
    signal
  } = options;
  const {
    headerInfo,
    fileEntry: pendingFileEntry,
    previousFileEntry,
    releaseLockFileEntry
  } = entryInfo;
  const usdz = zipWriter.options[OPTION_USDZ];
  let fileEntry = pendingFileEntry;
  let bufferedWrite;
  let directWrite;
  let releaseLockWriter;
  let writingBufferedEntryData;
  let writingEntryData;
  let writerSizeBeforeEntry;
  let flushedBufferedSize = 0;
  let fileWriter;
  const lockPreviousFileEntry = keepOrder && previousFileEntry ? previousFileEntry.lockFileEntry : UNDEFINED_VALUE;
  fileEntries.set(name, fileEntry);
  try {
    if (options.bufferedWrite || !keepOrder || zipWriter.writerLocked || zipWriter.bufferedWrites || zipWriter.directWrites || !dataDescriptor && !emptyEntry && !completeHeader) {
      bufferedWrite = true;
      zipWriter.bufferedWrites++;
      if (options.createTempStream) {
        fileWriter = await options.createTempStream();
      } else {
        fileWriter = new TransformStream(UNDEFINED_VALUE, UNDEFINED_VALUE, { highWaterMark: INFINITY_VALUE });
      }
      fileWriter.size = 0;
      await initStream(writer);
    } else {
      directWrite = true;
      zipWriter.directWrites++;
      fileWriter = writer;
      await lockPreviousFileEntry;
      await requestLockWriter();
    }
    await initStream(fileWriter);
    const diskOffset = getDiskOffset2(writer);
    if (zipWriter.addSplitZipSignature && !bufferedWrite) {
      await writeSplitZipSignature(zipWriter, writer);
    }
    if (usdz && !bufferedWrite) {
      appendExtraFieldUSDZ(entryInfo, zipWriter.offset - diskOffset);
    }
    const { localHeaderArray } = headerInfo;
    if (!bufferedWrite) {
      await skipDiskIfNeeded();
    }
    const diskNumberStart = getDiskNumber(writer);
    const entryOffset = getSegmentOffset(zipWriter, writer);
    fileEntry.diskNumberStart = diskNumberStart;
    if (!bufferedWrite) {
      writingEntryData = true;
      writerSizeBeforeEntry = writer.size;
      await writeData(fileWriter, localHeaderArray);
    }
    fileEntry = await createFileEntry(reader, fileWriter, fileEntry, entryInfo, getConfiguration(), options);
    if (!bufferedWrite) {
      writingEntryData = false;
    }
    fileEntries.set(name, fileEntry);
    fileEntry.filename = name;
    if (bufferedWrite) {
      await Promise.all([fileWriter.writable.getWriter().close(), lockPreviousFileEntry]);
      await requestLockWriter();
      if (zipWriter.addSplitZipSignature) {
        await writeSplitZipSignature(zipWriter, writer);
      }
      writingBufferedEntryData = true;
      writerSizeBeforeEntry = writer.size;
      await skipDiskIfNeeded();
      fileEntry.diskNumberStart = getDiskNumber(writer);
      fileEntry.offset = getSegmentOffset(zipWriter, writer);
      if (usdz) {
        const previousMetadataSize = entryInfo.metadataSize;
        appendExtraFieldUSDZ(entryInfo, zipWriter.offset - getDiskOffset2(writer));
        fileEntry.size += entryInfo.metadataSize - previousMetadataSize;
      }
      updateLocalHeader(fileEntry, headerInfo.localHeaderView, options);
      await writeData(writer, headerInfo.localHeaderArray);
      await flushBufferedData(fileWriter.readable, writer, signal, (chunkLength) => flushedBufferedSize += chunkLength);
      writer.size += fileWriter.size;
      writingBufferedEntryData = false;
    } else {
      fileEntry.diskNumberStart = diskNumberStart;
      fileEntry.offset = entryOffset;
    }
    zipWriter.offset += fileEntry.size;
    return fileEntry;
  } catch (error) {
    if (writingBufferedEntryData || writingEntryData) {
      zipWriter.hasCorruptedEntries = true;
      if (error) {
        try {
          error.corruptedEntry = true;
        } catch {
        }
      }
      zipWriter.offset += writer.size - writerSizeBeforeEntry;
      if (bufferedWrite) {
        zipWriter.offset += flushedBufferedSize;
      }
    }
    fileEntries.delete(name);
    throw error;
  } finally {
    if (bufferedWrite) {
      zipWriter.bufferedWrites--;
    }
    if (directWrite) {
      zipWriter.directWrites--;
    }
    if (releaseLockFileEntry) {
      releaseLockFileEntry(lockPreviousFileEntry);
    }
    if (releaseLockWriter) {
      releaseLockWriter();
    }
    if (bufferedWrite && fileWriter && fileWriter.dispose) {
      try {
        await fileWriter.dispose();
      } catch {
      }
    }
  }
  async function requestLockWriter() {
    zipWriter.writerLocked = true;
    const { lockWriter } = zipWriter;
    zipWriter.lockWriter = new Promise((resolve2) => releaseLockWriter = () => {
      zipWriter.writerLocked = false;
      resolve2();
    });
    await lockWriter;
  }
  async function skipDiskIfNeeded() {
    if (exceedsAvailableSize(writer, getLength(headerInfo.localHeaderArray))) {
      await writer.closeDisk();
    }
  }
}
async function createFileEntry(reader, writer, { diskNumberStart, lockFileEntry }, entryInfo, config2, options) {
  const {
    headerInfo,
    dataDescriptorInfo,
    metadataSize
  } = entryInfo;
  const {
    headerArray,
    headerView,
    lastModDate,
    rawLastModDate,
    encrypted,
    compressed,
    version,
    compressionMethod,
    rawExtraFieldZip64,
    localExtraFieldZip64Length,
    rawExtraFieldExtendedTimestamp,
    extraFieldExtendedTimestampFlag,
    extraFieldExtendedTimestampTime,
    rawExtraFieldNTFS,
    rawExtraFieldUnix,
    rawCentralExtraFieldUnix,
    rawExtraFieldAES
  } = headerInfo;
  const { dataDescriptorArray } = dataDescriptorInfo;
  const {
    rawFilename,
    lastAccessDate,
    creationDate,
    password,
    rawPassword,
    level,
    useUnicodeFileNames,
    zip64,
    zip64Enabled,
    zip64UncompressedSize,
    zip64CompressedSize,
    zipCrypto,
    dataDescriptor,
    directory,
    executable,
    versionMadeBy,
    rawComment,
    rawExtraField,
    rawCentralExtraField,
    useWebWorkers,
    onstart,
    onprogress,
    onend,
    signal,
    encryptionStrength,
    extendedTimestamp,
    msDosCompatible,
    internalFileAttributes,
    externalFileAttributes,
    uid,
    gid,
    unixMode,
    symlink,
    setuid,
    setgid,
    sticky,
    unixExternalUpper,
    msdosAttributesRaw,
    msdosAttributes,
    useCompressionStream,
    passThroughCompression,
    passThroughEncryption,
    format,
    codecURI
  } = options;
  const fileEntry = {
    lockFileEntry,
    versionMadeBy,
    zip64,
    zip64Enabled,
    directory: Boolean(directory),
    executable: Boolean(executable),
    filenameUTF8: Boolean(useUnicodeFileNames),
    rawFilename,
    commentUTF8: Boolean(useUnicodeFileNames),
    rawComment,
    rawExtraFieldZip64,
    localExtraFieldZip64Length,
    rawExtraFieldExtendedTimestamp,
    rawExtraFieldNTFS,
    rawExtraFieldUnix,
    rawCentralExtraFieldUnix,
    rawExtraFieldAES,
    rawExtraField,
    rawCentralExtraField,
    extendedTimestamp,
    msDosCompatible,
    internalFileAttributes,
    externalFileAttributes,
    diskNumberStart,
    uid,
    gid,
    unixMode,
    symlink: Boolean(symlink),
    setuid,
    setgid,
    sticky,
    unixExternalUpper,
    msdosAttributesRaw,
    msdosAttributes
  };
  let {
    crc32: crc322,
    uncompressedSize
  } = options;
  let compressedSize = 0;
  if (!passThroughCompression) {
    uncompressedSize = 0;
  }
  const { writable } = writer;
  if (reader) {
    const size = reader.size;
    const readable = toCompatibleReadable(createReadable(reader, { size }));
    const workerOptions = {
      options: {
        codecType: CODEC_DEFLATE,
        inputSize: size,
        level,
        rawPassword,
        password,
        encryptionStrength,
        zipCrypto: encrypted && zipCrypto,
        passwordVerification: encrypted && zipCrypto && rawLastModDate >> 8 & MAX_8_BITS,
        computeCrc32: !passThroughCompression,
        compressed: compressed && !passThroughCompression,
        encrypted: encrypted && !passThroughEncryption,
        useWebWorkers,
        useCompressionStream,
        format,
        codecURI,
        compressionMethod
      },
      config: config2,
      streamOptions: { signal, size, onstart, onprogress, onend }
    };
    try {
      const result = await runWorker2({ readable, writable }, workerOptions);
      compressedSize = result.outputSize;
      writer.size += compressedSize;
      throwIfAborted(signal);
      if (!passThroughCompression) {
        uncompressedSize = result.inputSize;
        if (!encrypted || zipCrypto) {
          crc322 = result.crc32;
        }
      }
      if (!zip64CompressedSize && compressedSize >= MAX_32_BITS || !zip64UncompressedSize && uncompressedSize >= MAX_32_BITS) {
        throw new Error(ERR_UNSUPPORTED_FORMAT);
      }
    } catch (error) {
      const { outputSize: failedOutputSize } = workerOptions;
      if (failedOutputSize !== UNDEFINED_VALUE) {
        writer.size += failedOutputSize;
      } else if (isErrorObject(error) && error.outputSize !== UNDEFINED_VALUE) {
        writer.size += error.outputSize;
      }
      throw error;
    }
  }
  setEntryInfo({
    crc32: crc322,
    compressedSize,
    uncompressedSize,
    headerInfo,
    dataDescriptorInfo
  }, options);
  if (dataDescriptor) {
    await writeData(writer, dataDescriptorArray);
  }
  Object.assign(fileEntry, {
    uncompressedSize,
    compressedSize,
    lastModDate,
    rawLastModDate,
    creationDate,
    lastAccessDate,
    encrypted: Boolean(encrypted),
    zipCrypto: Boolean(zipCrypto),
    size: metadataSize + compressedSize,
    compressionMethod,
    version,
    headerArray,
    headerView,
    signature: crc322,
    crc32: encrypted && !zipCrypto && !passThroughCompression ? UNDEFINED_VALUE : crc322,
    extraFieldExtendedTimestampFlag,
    extraFieldExtendedTimestampTime,
    zip64UncompressedSize,
    zip64CompressedSize
  });
  return fileEntry;
}
function getHeaderInfo(options) {
  const {
    rawFilename,
    lastModDate,
    rawLastModDate: rawLastModDateOption,
    lastAccessDate,
    creationDate,
    level,
    zip64,
    zipCrypto,
    useUnicodeFileNames,
    dataDescriptor,
    directory,
    rawExtraField,
    rawLocalExtraField,
    encryptionStrength,
    extendedTimestamp,
    ntfsTimestamp,
    passThroughCompression,
    encrypted,
    zip64UncompressedSize,
    zip64CompressedSize,
    uncompressedSize,
    knownCompressedSize,
    unknownSize,
    crc32: crc322
  } = options;
  let { version, compressionMethod } = options;
  const compressedSize = dataDescriptor ? UNDEFINED_VALUE : knownCompressedSize;
  const compressed = !directory && isCompressed(compressionMethod, level);
  let rawLocalExtraFieldZip64;
  const uncompressedFile = passThroughCompression || !compressed;
  const zip64ExtraFieldComplete = zip64 && (options.bufferedWrite || !dataDescriptor || (!zip64UncompressedSize && !zip64CompressedSize || uncompressedFile && !unknownSize));
  const writeLocalExtraFieldZip64 = zip64ExtraFieldComplete || zip64 && dataDescriptor && (zip64UncompressedSize || zip64CompressedSize);
  if (zip64 && (zip64UncompressedSize || zip64CompressedSize)) {
    const length = 4 + 16;
    const extraFieldZip64 = createRecordWriter(length);
    extraFieldZip64.writeUint16(EXTRAFIELD_TYPE_ZIP64);
    extraFieldZip64.writeUint16(length - 4);
    rawLocalExtraFieldZip64 = extraFieldZip64.array;
    if (zip64ExtraFieldComplete) {
      extraFieldZip64.writeUint64(uncompressedSize);
      if (uncompressedFile) {
        const encryptionOverhead = getEncryptionOverhead(encrypted, zipCrypto, encryptionStrength);
        extraFieldZip64.writeUint64(passThroughCompression ? compressedSize === UNDEFINED_VALUE ? 0 : compressedSize : uncompressedSize + encryptionOverhead);
      }
    }
  } else {
    rawLocalExtraFieldZip64 = EMPTY_UINT8_ARRAY;
  }
  let rawExtraFieldAES;
  if (encrypted && !zipCrypto) {
    const extraFieldAES = createRecordWriter(getLength(EXTRAFIELD_DATA_AES) + 2);
    extraFieldAES.writeUint16(EXTRAFIELD_TYPE_AES);
    extraFieldAES.writeBytes(EXTRAFIELD_DATA_AES);
    rawExtraFieldAES = extraFieldAES.array;
    rawExtraFieldAES[8] = encryptionStrength;
  } else {
    rawExtraFieldAES = EMPTY_UINT8_ARRAY;
  }
  let rawExtraFieldNTFS;
  let rawExtraFieldExtendedTimestamp;
  let extraFieldExtendedTimestampFlag;
  let extraFieldExtendedTimestampTime;
  if (extendedTimestamp) {
    const lastModTimeUnix = getTimeUnix(lastModDate);
    const lastModTimeUnixInRange = inUnixTimeRange(lastModTimeUnix);
    if (lastModTimeUnixInRange) {
      const extraFieldTimestampLength = 9 + (lastAccessDate ? 4 : 0) + (creationDate ? 4 : 0);
      const extraFieldTimestamp = createRecordWriter(extraFieldTimestampLength);
      extraFieldExtendedTimestampFlag = 1 + (lastAccessDate ? 2 : 0) + (creationDate ? 4 : 0);
      extraFieldExtendedTimestampTime = lastModTimeUnix;
      extraFieldTimestamp.writeUint16(EXTRAFIELD_TYPE_EXTENDED_TIMESTAMP);
      extraFieldTimestamp.writeUint16(extraFieldTimestampLength - 4);
      extraFieldTimestamp.writeUint8(extraFieldExtendedTimestampFlag);
      extraFieldTimestamp.writeUint32(lastModTimeUnix);
      if (lastAccessDate) {
        extraFieldTimestamp.writeUint32(clampUnixTime(getTimeUnix(lastAccessDate)));
      }
      if (creationDate) {
        extraFieldTimestamp.writeUint32(clampUnixTime(getTimeUnix(creationDate)));
      }
      rawExtraFieldExtendedTimestamp = extraFieldTimestamp.array;
    } else {
      rawExtraFieldExtendedTimestamp = EMPTY_UINT8_ARRAY;
    }
    const writeExtraFieldNTFS = ntfsTimestamp === UNDEFINED_VALUE ? !lastModTimeUnixInRange || Boolean(lastAccessDate || creationDate) : ntfsTimestamp;
    if (writeExtraFieldNTFS) {
      try {
        const lastModTimeNTFS = getTimeNTFS(lastModDate);
        const extraFieldNTFS = createRecordWriter(36);
        extraFieldNTFS.writeUint16(EXTRAFIELD_TYPE_NTFS);
        extraFieldNTFS.writeUint16(32);
        extraFieldNTFS.skip(4);
        extraFieldNTFS.writeUint16(EXTRAFIELD_TYPE_NTFS_TAG1);
        extraFieldNTFS.writeUint16(24);
        extraFieldNTFS.writeUint64(lastModTimeNTFS);
        extraFieldNTFS.writeUint64(lastAccessDate ? getTimeNTFS(lastAccessDate) : lastModTimeNTFS);
        extraFieldNTFS.writeUint64(creationDate ? getTimeNTFS(creationDate) : lastModTimeNTFS);
        rawExtraFieldNTFS = extraFieldNTFS.array;
      } catch {
        rawExtraFieldNTFS = EMPTY_UINT8_ARRAY;
      }
    } else {
      rawExtraFieldNTFS = EMPTY_UINT8_ARRAY;
    }
  } else {
    rawExtraFieldNTFS = rawExtraFieldExtendedTimestamp = EMPTY_UINT8_ARRAY;
  }
  let rawExtraFieldUnix;
  let rawCentralExtraFieldUnix;
  try {
    const { uid, gid, unixExtraFieldType } = options;
    if (unixExtraFieldType == INFOZIP_EXTRA_FIELD_TYPE && (uid !== UNDEFINED_VALUE || gid !== UNDEFINED_VALUE)) {
      const uidBytes = packUnixId(uid === UNDEFINED_VALUE ? 0 : uid);
      const gidBytes = packUnixId(gid === UNDEFINED_VALUE ? 0 : gid);
      const payloadLength = 3 + uidBytes.length + gidBytes.length;
      const extraFieldUnix = createRecordWriter(4 + payloadLength);
      extraFieldUnix.writeUint16(EXTRAFIELD_TYPE_INFOZIP);
      extraFieldUnix.writeUint16(payloadLength);
      extraFieldUnix.writeUint8(1);
      extraFieldUnix.writeUint8(uidBytes.length);
      extraFieldUnix.writeBytes(uidBytes);
      extraFieldUnix.writeUint8(gidBytes.length);
      extraFieldUnix.writeBytes(gidBytes);
      rawExtraFieldUnix = rawCentralExtraFieldUnix = extraFieldUnix.array;
    } else if (unixExtraFieldType == UNIX_EXTRA_FIELD_TYPE && (uid !== UNDEFINED_VALUE || gid !== UNDEFINED_VALUE)) {
      const extraFieldUnix = createRecordWriter(8);
      extraFieldUnix.writeUint16(EXTRAFIELD_TYPE_UNIX);
      extraFieldUnix.writeUint16(4);
      extraFieldUnix.writeUint16((uid === UNDEFINED_VALUE ? 0 : uid) & MAX_16_BITS);
      extraFieldUnix.writeUint16((gid === UNDEFINED_VALUE ? 0 : gid) & MAX_16_BITS);
      rawExtraFieldUnix = extraFieldUnix.array;
      const centralExtraFieldUnix = createRecordWriter(4);
      centralExtraFieldUnix.writeUint16(EXTRAFIELD_TYPE_UNIX);
      centralExtraFieldUnix.writeUint16(0);
      rawCentralExtraFieldUnix = centralExtraFieldUnix.array;
    } else {
      rawExtraFieldUnix = rawCentralExtraFieldUnix = EMPTY_UINT8_ARRAY;
    }
  } catch {
    rawExtraFieldUnix = rawCentralExtraFieldUnix = EMPTY_UINT8_ARRAY;
  }
  if (compressionMethod === UNDEFINED_VALUE) {
    compressionMethod = compressed ? COMPRESSION_METHOD_DEFLATE : COMPRESSION_METHOD_STORE;
  }
  if (version === UNDEFINED_VALUE) {
    version = compressionMethod == COMPRESSION_METHOD_STORE && !directory && !encrypted ? VERSION_STORE : VERSION_DEFLATE;
  }
  const { codecVersionNeeded } = options;
  if (compressed && codecVersionNeeded !== UNDEFINED_VALUE) {
    version = version > codecVersionNeeded ? version : codecVersionNeeded;
  }
  if (zip64) {
    version = version > VERSION_ZIP64 ? version : VERSION_ZIP64;
  }
  if (encrypted && !zipCrypto) {
    version = version > VERSION_AES ? version : VERSION_AES;
    if (passThroughCompression && crc322 !== UNDEFINED_VALUE) {
      rawExtraFieldAES[EXTRAFIELD_OFFSET_AES_VENDOR_VERSION] = VENDOR_VERSION_AE_12;
    }
    setUint16(getDataView(rawExtraFieldAES), EXTRAFIELD_OFFSET_AES_COMPRESSION_METHOD, compressionMethod);
    compressionMethod = COMPRESSION_METHOD_AES;
  }
  const localExtraFieldZip64Length = writeLocalExtraFieldZip64 ? getLength(rawLocalExtraFieldZip64) : 0;
  const extraFieldLength = localExtraFieldZip64Length + getLength(rawExtraFieldAES, rawExtraFieldExtendedTimestamp, rawExtraFieldNTFS, rawExtraFieldUnix, rawExtraField, rawLocalExtraField);
  const maximumUsdzExtraFieldLength = options[OPTION_USDZ] ? EXTRAFIELD_USDZ_MAX_LENGTH : 0;
  if (extraFieldLength + maximumUsdzExtraFieldLength > MAX_16_BITS) {
    throw new Error(ERR_INVALID_EXTRAFIELD_DATA);
  }
  const dosLastModDate = new Date(Math.ceil(Math.floor(lastModDate.getTime() / 1e3) / 2) * 2e3);
  const clampedLastModDate = dosLastModDate < MIN_DATE ? MIN_DATE : dosLastModDate > MAX_DATE ? MAX_DATE : dosLastModDate;
  const storedLastModDate = getLength(rawExtraFieldExtendedTimestamp) ? new Date(getTimeUnix(lastModDate) * 1e3) : getLength(rawExtraFieldNTFS) ? lastModDate : clampedLastModDate;
  const {
    headerArray,
    headerView,
    rawLastModDate
  } = getHeaderArrayData({
    version,
    bitFlag: getBitFlag(level, useUnicodeFileNames, dataDescriptor, encrypted, compressionMethod),
    compressionMethod,
    uncompressedSize,
    compressedSize,
    lastModDate: clampedLastModDate,
    rawLastModDate: rawLastModDateOption,
    rawFilename,
    zip64CompressedSize,
    zip64UncompressedSize,
    extraFieldLength
  });
  if (compressedSize !== UNDEFINED_VALUE && passThroughCompression && crc322 !== UNDEFINED_VALUE) {
    setUint32(headerView, HEADER_OFFSET_SIGNATURE, crc322);
  }
  const localHeader = createRecordWriter(HEADER_SIZE + getLength(rawFilename) + extraFieldLength);
  const localHeaderArray = localHeader.array;
  const localHeaderView = getDataView(localHeaderArray);
  localHeader.writeUint32(LOCAL_FILE_HEADER_SIGNATURE);
  localHeader.writeBytes(headerArray);
  localHeader.writeBytes(rawFilename);
  if (writeLocalExtraFieldZip64) {
    localHeader.writeBytes(rawLocalExtraFieldZip64);
  }
  localHeader.writeBytes(rawExtraFieldAES);
  localHeader.writeBytes(rawExtraFieldExtendedTimestamp);
  localHeader.writeBytes(rawExtraFieldNTFS);
  localHeader.writeBytes(rawExtraFieldUnix);
  localHeader.writeBytes(rawExtraField);
  localHeader.writeBytes(rawLocalExtraField);
  if (dataDescriptor) {
    if (!zip64CompressedSize) {
      setUint32(localHeaderView, HEADER_OFFSET_COMPRESSED_SIZE + LOCAL_HEADER_COMMON_OFFSET, 0);
    }
    if (!zip64UncompressedSize) {
      setUint32(localHeaderView, HEADER_OFFSET_UNCOMPRESSED_SIZE + LOCAL_HEADER_COMMON_OFFSET, 0);
    }
  }
  return {
    localHeaderArray,
    localHeaderView,
    headerArray,
    headerView,
    lastModDate: storedLastModDate,
    lastModDateClamped: storedLastModDate === clampedLastModDate && dosLastModDate.getTime() != clampedLastModDate.getTime(),
    rawLastModDate,
    encrypted,
    compressed,
    version,
    compressionMethod,
    extraFieldExtendedTimestampFlag,
    extraFieldExtendedTimestampTime,
    rawExtraFieldZip64: EMPTY_UINT8_ARRAY,
    localExtraFieldZip64Length,
    rawExtraFieldExtendedTimestamp,
    rawExtraFieldNTFS,
    rawExtraFieldUnix,
    rawCentralExtraFieldUnix,
    rawExtraFieldAES,
    extraFieldLength
  };
}
function appendExtraFieldUSDZ(entryInfo, zipWriterOffset) {
  const { headerInfo } = entryInfo;
  let { localHeaderArray, extraFieldLength } = headerInfo;
  let extraBytesLength = 64 - (zipWriterOffset + getLength(localHeaderArray)) % 64;
  if (extraBytesLength < 4) {
    extraBytesLength += 64;
  }
  const rawExtraFieldUSDZ = new Uint8Array(extraBytesLength);
  const extraFieldUSDZView = getDataView(rawExtraFieldUSDZ);
  setUint16(extraFieldUSDZView, 0, EXTRAFIELD_TYPE_USDZ);
  setUint16(extraFieldUSDZView, 2, extraBytesLength - 4);
  const previousLocalHeaderArray = localHeaderArray;
  headerInfo.localHeaderArray = localHeaderArray = new Uint8Array(getLength(previousLocalHeaderArray) + extraBytesLength);
  arraySet(localHeaderArray, previousLocalHeaderArray);
  arraySet(localHeaderArray, rawExtraFieldUSDZ, getLength(previousLocalHeaderArray));
  const localHeaderArrayView = getDataView(localHeaderArray);
  setUint16(localHeaderArrayView, 28, extraFieldLength + extraBytesLength);
  headerInfo.localHeaderView = localHeaderArrayView;
  entryInfo.metadataSize += extraBytesLength;
}
function packUnixId(id) {
  const dataArray = new Uint8Array(4);
  const dataView = getDataView(dataArray);
  dataView.setUint32(0, id, true);
  let length = 4;
  while (length > 1 && dataArray[length - 1] === 0) {
    length--;
  }
  return dataArray.subarray(0, length);
}
function normalizeMsdosAttributes(msdosAttributesRaw, msdosAttributes) {
  if (msdosAttributesRaw !== UNDEFINED_VALUE) {
    msdosAttributesRaw = msdosAttributesRaw & MAX_8_BITS;
  } else if (msdosAttributes !== UNDEFINED_VALUE) {
    const { readOnly, hidden, system, directory: msdDir, archive } = msdosAttributes;
    let raw = 0;
    if (readOnly) raw |= FILE_ATTR_MSDOS_READONLY_MASK;
    if (hidden) raw |= FILE_ATTR_MSDOS_HIDDEN_MASK;
    if (system) raw |= FILE_ATTR_MSDOS_SYSTEM_MASK;
    if (msdDir) raw |= FILE_ATTR_MSDOS_DIR_MASK;
    if (archive) raw |= FILE_ATTR_MSDOS_ARCHIVE_MASK;
    msdosAttributesRaw = raw & MAX_8_BITS;
  }
  if (msdosAttributes === UNDEFINED_VALUE) {
    msdosAttributes = {
      readOnly: Boolean(msdosAttributesRaw & FILE_ATTR_MSDOS_READONLY_MASK),
      hidden: Boolean(msdosAttributesRaw & FILE_ATTR_MSDOS_HIDDEN_MASK),
      system: Boolean(msdosAttributesRaw & FILE_ATTR_MSDOS_SYSTEM_MASK),
      directory: Boolean(msdosAttributesRaw & FILE_ATTR_MSDOS_DIR_MASK),
      archive: Boolean(msdosAttributesRaw & FILE_ATTR_MSDOS_ARCHIVE_MASK)
    };
  }
  return { msdosAttributesRaw, msdosAttributes };
}
function getDataDescriptorInfo({
  zip64,
  dataDescriptor,
  dataDescriptorSignature
}) {
  let dataDescriptorArray = EMPTY_UINT8_ARRAY;
  let dataDescriptorView, dataDescriptorOffset = 0;
  let dataDescriptorLength = zip64 ? DATA_DESCRIPTOR_RECORD_ZIP_64_LENGTH : DATA_DESCRIPTOR_RECORD_LENGTH;
  if (dataDescriptorSignature) {
    dataDescriptorLength += DATA_DESCRIPTOR_RECORD_SIGNATURE_LENGTH;
  }
  if (dataDescriptor) {
    dataDescriptorArray = new Uint8Array(dataDescriptorLength);
    dataDescriptorView = getDataView(dataDescriptorArray);
    if (dataDescriptorSignature) {
      dataDescriptorOffset = DATA_DESCRIPTOR_RECORD_SIGNATURE_LENGTH;
      setUint32(dataDescriptorView, 0, DATA_DESCRIPTOR_RECORD_SIGNATURE);
    }
  }
  return {
    dataDescriptorArray,
    dataDescriptorView,
    dataDescriptorOffset
  };
}
function setEntryInfo({
  crc32: crc322,
  compressedSize,
  uncompressedSize,
  headerInfo,
  dataDescriptorInfo
}, {
  zip64,
  zipCrypto,
  passThroughCompression,
  dataDescriptor
}) {
  const {
    headerView,
    encrypted
  } = headerInfo;
  const {
    dataDescriptorView,
    dataDescriptorOffset
  } = dataDescriptorInfo;
  if ((!encrypted || zipCrypto || passThroughCompression) && crc322 !== UNDEFINED_VALUE) {
    setUint32(headerView, HEADER_OFFSET_SIGNATURE, crc322);
    if (dataDescriptor) {
      setUint32(dataDescriptorView, dataDescriptorOffset, crc322);
    }
  }
  if (zip64) {
    if (dataDescriptor) {
      setBigUint64(dataDescriptorView, dataDescriptorOffset + 4, BigInt(compressedSize));
      setBigUint64(dataDescriptorView, dataDescriptorOffset + 12, BigInt(uncompressedSize));
    }
  } else {
    setUint32(headerView, HEADER_OFFSET_COMPRESSED_SIZE, compressedSize);
    setUint32(headerView, HEADER_OFFSET_UNCOMPRESSED_SIZE, uncompressedSize);
    if (dataDescriptor) {
      setUint32(dataDescriptorView, dataDescriptorOffset + 4, compressedSize);
      setUint32(dataDescriptorView, dataDescriptorOffset + 8, uncompressedSize);
    }
  }
}
function updateLocalHeader({
  rawFilename,
  encrypted,
  zip64,
  localExtraFieldZip64Length,
  crc32: crc322,
  compressedSize,
  uncompressedSize,
  zip64UncompressedSize,
  zip64CompressedSize
}, localHeaderView, { dataDescriptor, passThroughCompression }) {
  if (!dataDescriptor) {
    if (!encrypted || passThroughCompression && crc322 !== UNDEFINED_VALUE) {
      setUint32(localHeaderView, HEADER_OFFSET_SIGNATURE + LOCAL_HEADER_COMMON_OFFSET, crc322);
    }
    if (!zip64CompressedSize) {
      setUint32(localHeaderView, HEADER_OFFSET_COMPRESSED_SIZE + LOCAL_HEADER_COMMON_OFFSET, compressedSize);
    }
    if (!zip64UncompressedSize) {
      setUint32(localHeaderView, HEADER_OFFSET_UNCOMPRESSED_SIZE + LOCAL_HEADER_COMMON_OFFSET, uncompressedSize);
    }
  }
  if (zip64 && localExtraFieldZip64Length) {
    const localHeaderOffset = HEADER_SIZE + getLength(rawFilename) + 4;
    setBigUint64(localHeaderView, localHeaderOffset, BigInt(uncompressedSize));
    setBigUint64(localHeaderView, localHeaderOffset + 8, BigInt(compressedSize));
  }
}
async function closeFile(zipWriter, comment, options) {
  const { directoryDataLength, zip64Entries } = createDirectoryRecords(zipWriter.fileEntries);
  const { directoryStart, directoryEnd, directoryArray } = await writeDirectoryRecords(zipWriter, directoryDataLength, options);
  const signatureLength = await writeDigitalSignatureRecord(zipWriter, directoryArray, options);
  await writeEndOfDirectoryRecord(zipWriter, comment, options, { directoryStart, directoryEnd, directoryDataLength, signatureLength, zip64Entries });
}
function createDirectoryRecords(files) {
  let directoryDataLength = 0;
  let zip64Entries = false;
  for (const [, fileEntry] of files) {
    const {
      rawFilename,
      rawExtraFieldAES,
      rawComment,
      rawExtraFieldNTFS,
      rawCentralExtraFieldUnix,
      rawExtraField,
      rawCentralExtraField,
      extraFieldExtendedTimestampFlag,
      extraFieldExtendedTimestampTime,
      zip64Enabled,
      uncompressedSize,
      compressedSize
    } = fileEntry;
    let { zip64UncompressedSize, zip64CompressedSize } = fileEntry;
    if (!zip64Enabled) {
      if (zip64UncompressedSize && uncompressedSize < MAX_32_BITS) {
        zip64UncompressedSize = fileEntry.zip64UncompressedSize = false;
      }
      if (zip64CompressedSize && compressedSize < MAX_32_BITS) {
        zip64CompressedSize = fileEntry.zip64CompressedSize = false;
      }
    }
    zip64Entries = zip64Entries || zip64UncompressedSize || zip64CompressedSize;
    const zip64Offset = fileEntry.offset >= MAX_32_BITS;
    const zip64DiskNumberStart = fileEntry.diskNumberStart >= MAX_16_BITS;
    let rawExtraFieldZip64;
    if (zip64Offset || zip64DiskNumberStart || zip64UncompressedSize || zip64CompressedSize) {
      const length = 4 + (zip64UncompressedSize ? 8 : 0) + (zip64CompressedSize ? 8 : 0) + (zip64Offset ? 8 : 0) + (zip64DiskNumberStart ? 4 : 0);
      const extraFieldZip64 = createRecordWriter(length);
      extraFieldZip64.writeUint16(EXTRAFIELD_TYPE_ZIP64);
      extraFieldZip64.writeUint16(length - 4);
      if (zip64UncompressedSize) {
        extraFieldZip64.writeUint64(uncompressedSize);
      }
      if (zip64CompressedSize) {
        extraFieldZip64.writeUint64(compressedSize);
      }
      if (zip64Offset) {
        extraFieldZip64.writeUint64(fileEntry.offset);
      }
      if (zip64DiskNumberStart) {
        extraFieldZip64.writeUint32(fileEntry.diskNumberStart);
      }
      rawExtraFieldZip64 = extraFieldZip64.array;
    } else {
      rawExtraFieldZip64 = EMPTY_UINT8_ARRAY;
    }
    fileEntry.rawExtraFieldZip64 = rawExtraFieldZip64;
    fileEntry.zip64Offset = zip64Offset;
    fileEntry.zip64DiskNumberStart = zip64DiskNumberStart;
    let rawExtraFieldTimestamp;
    if (extraFieldExtendedTimestampTime === UNDEFINED_VALUE) {
      rawExtraFieldTimestamp = EMPTY_UINT8_ARRAY;
    } else {
      const extraFieldTimestamp = createRecordWriter(9);
      extraFieldTimestamp.writeUint16(EXTRAFIELD_TYPE_EXTENDED_TIMESTAMP);
      extraFieldTimestamp.writeUint16(5);
      extraFieldTimestamp.writeUint8(extraFieldExtendedTimestampFlag);
      extraFieldTimestamp.writeUint32(extraFieldExtendedTimestampTime);
      rawExtraFieldTimestamp = extraFieldTimestamp.array;
    }
    fileEntry.rawExtraFieldExtendedTimestamp = rawExtraFieldTimestamp;
    const extraFieldLength = getLength(
      rawExtraFieldZip64,
      rawExtraFieldAES,
      rawExtraFieldNTFS,
      rawCentralExtraFieldUnix,
      rawExtraFieldTimestamp,
      rawExtraField,
      rawCentralExtraField
    );
    if (extraFieldLength > MAX_16_BITS) {
      throw new Error(ERR_INVALID_EXTRAFIELD_DATA);
    }
    directoryDataLength += CENTRAL_FILE_HEADER_LENGTH + getLength(rawFilename, rawComment) + extraFieldLength;
  }
  return { directoryDataLength, zip64Entries };
}
async function writeDirectoryRecords(zipWriter, directoryDataLength, options) {
  const { fileEntries, writer } = zipWriter;
  const directoryArray = new Uint8Array(directoryDataLength);
  await initStream(writer);
  let offset = 0;
  let directoryDiskOffset = 0;
  let directoryStartDiskNumber = getDiskNumber(writer);
  let directoryStartDiskOffset = getDiskOffset2(writer);
  let directoryEndDiskEntriesLength = 0;
  for (const [indexFileEntry, fileEntry] of Array.from(fileEntries.values()).entries()) {
    const {
      offset: fileEntryOffset,
      rawFilename,
      rawExtraFieldZip64,
      rawExtraFieldAES,
      rawExtraFieldExtendedTimestamp,
      rawExtraFieldNTFS,
      rawCentralExtraFieldUnix,
      rawExtraField,
      rawCentralExtraField,
      rawComment,
      versionMadeBy,
      headerArray,
      headerView,
      zip64UncompressedSize,
      zip64CompressedSize,
      zip64DiskNumberStart,
      zip64Offset,
      internalFileAttributes,
      externalFileAttributes,
      diskNumberStart,
      uncompressedSize,
      compressedSize
    } = fileEntry;
    const extraFieldLength = getLength(rawExtraFieldZip64, rawExtraFieldAES, rawExtraFieldExtendedTimestamp, rawExtraFieldNTFS, rawCentralExtraFieldUnix, rawExtraField, rawCentralExtraField);
    const directoryRecordLength = CENTRAL_FILE_HEADER_LENGTH + getLength(rawFilename, rawComment) + extraFieldLength;
    if (exceedsAvailableSize(writer, offset + directoryRecordLength - directoryDiskOffset)) {
      await writeData(writer, directoryArray.slice(directoryDiskOffset, offset));
      directoryDiskOffset = offset;
      directoryEndDiskEntriesLength = 0;
      await writer.closeDisk();
    }
    if (indexFileEntry == 0) {
      directoryStartDiskNumber = getDiskNumber(writer);
      directoryStartDiskOffset = getDiskOffset2(writer);
    }
    if (!zip64UncompressedSize) {
      setUint32(headerView, HEADER_OFFSET_UNCOMPRESSED_SIZE, uncompressedSize);
    }
    if (!zip64CompressedSize) {
      setUint32(headerView, HEADER_OFFSET_COMPRESSED_SIZE, compressedSize);
    }
    if ((zip64Offset || zip64DiskNumberStart) && fileEntry.version < VERSION_ZIP64) {
      setUint16(headerView, HEADER_OFFSET_VERSION, VERSION_ZIP64);
    }
    const directoryRecord = createRecordWriter(directoryRecordLength);
    directoryRecord.writeUint32(CENTRAL_FILE_HEADER_SIGNATURE);
    directoryRecord.writeUint16(versionMadeBy);
    directoryRecord.writeBytes(headerArray.subarray(0, HEADER_SIZE - 4 - 2));
    directoryRecord.writeUint16(extraFieldLength);
    directoryRecord.writeUint16(getLength(rawComment));
    directoryRecord.writeUint16(zip64DiskNumberStart ? MAX_16_BITS : diskNumberStart);
    directoryRecord.writeUint16(internalFileAttributes);
    directoryRecord.writeUint32(externalFileAttributes);
    directoryRecord.writeUint32(zip64Offset ? MAX_32_BITS : fileEntryOffset);
    directoryRecord.writeBytes(rawFilename);
    directoryRecord.writeBytes(rawExtraFieldZip64);
    directoryRecord.writeBytes(rawExtraFieldAES);
    directoryRecord.writeBytes(rawExtraFieldExtendedTimestamp);
    directoryRecord.writeBytes(rawExtraFieldNTFS);
    directoryRecord.writeBytes(rawCentralExtraFieldUnix);
    directoryRecord.writeBytes(rawExtraField);
    directoryRecord.writeBytes(rawCentralExtraField);
    directoryRecord.writeBytes(rawComment);
    arraySet(directoryArray, directoryRecord.array, offset);
    offset += directoryRecordLength;
    directoryEndDiskEntriesLength++;
    if (options.onprogress) {
      try {
        await options.onprogress(indexFileEntry + 1, fileEntries.size, new Entry(fileEntry));
      } catch {
      }
    }
  }
  await writeData(writer, directoryDiskOffset ? directoryArray.slice(directoryDiskOffset) : directoryArray);
  return {
    directoryStart: { diskNumber: directoryStartDiskNumber, diskOffset: directoryStartDiskOffset },
    directoryEnd: { diskNumber: getDiskNumber(writer), entriesLength: directoryEndDiskEntriesLength },
    directoryArray
  };
}
async function writeDigitalSignatureRecord(zipWriter, directoryArray, options) {
  const signCentralDirectory = getFunctionOptionValue2(zipWriter, options, OPTION_SIGN_CENTRAL_DIRECTORY);
  if (signCentralDirectory) {
    const signatureData = await signCentralDirectory(directoryArray);
    const signatureDataLength = getLength(signatureData);
    if (signatureDataLength > MAX_16_BITS) {
      throw new Error(ERR_INVALID_SIGNATURE_DATA);
    }
    const signatureRecord = createRecordWriter(6 + signatureDataLength);
    signatureRecord.writeUint32(DIGITAL_SIGNATURE_RECORD_SIGNATURE);
    signatureRecord.writeUint16(signatureDataLength);
    signatureRecord.writeBytes(signatureData);
    const { writer } = zipWriter;
    if (exceedsAvailableSize(writer, getLength(signatureRecord.array))) {
      await writer.closeDisk();
    }
    await writeData(writer, signatureRecord.array);
    return 6 + signatureDataLength;
  }
  return 0;
}
async function writeEndOfDirectoryRecord(zipWriter, comment, options, cdInfo) {
  const { writer } = zipWriter;
  const { directoryStart, directoryEnd, signatureLength, zip64Entries } = cdInfo;
  let { directoryDataLength } = cdInfo;
  let fileEntriesLength = zipWriter.fileEntries.size;
  let diskNumber = directoryStart.diskNumber;
  let directoryOffset = getSegmentOffset(zipWriter, directoryStart);
  const commentLength = getLength(comment);
  if (commentLength > MAX_16_BITS) {
    throw new Error(ERR_INVALID_COMMENT);
  }
  let zip64 = getOptionValue2(zipWriter, options, PROPERTY_NAME_ZIP64);
  let lastDiskNumber = getDiskNumber(writer);
  if (exceedsAvailableSize(writer, (zip64 ? ZIP64_END_OF_CENTRAL_DIR_TOTAL_LENGTH : END_OF_CENTRAL_DIR_LENGTH) + commentLength)) {
    lastDiskNumber++;
  }
  if (directoryOffset >= MAX_32_BITS || directoryDataLength >= MAX_32_BITS || fileEntriesLength >= MAX_16_BITS || lastDiskNumber >= MAX_16_BITS) {
    if (zip64 === false) {
      throw new Error(ERR_UNSUPPORTED_FORMAT);
    } else {
      zip64 = true;
    }
  } else if (zip64 === UNDEFINED_VALUE && zip64Entries) {
    zip64 = true;
  }
  const endOfdirectoryRecord = createRecordWriter(zip64 ? ZIP64_END_OF_CENTRAL_DIR_TOTAL_LENGTH : END_OF_CENTRAL_DIR_LENGTH);
  if (exceedsAvailableSize(writer, getLength(endOfdirectoryRecord.array) + commentLength)) {
    await writer.closeDisk();
  }
  lastDiskNumber = getDiskNumber(writer);
  let diskFileEntriesLength = lastDiskNumber == directoryEnd.diskNumber ? directoryEnd.entriesLength : 0;
  if (zip64) {
    endOfdirectoryRecord.writeUint32(ZIP64_END_OF_CENTRAL_DIR_SIGNATURE);
    endOfdirectoryRecord.writeUint64(44);
    endOfdirectoryRecord.writeUint16(45);
    endOfdirectoryRecord.writeUint16(45);
    endOfdirectoryRecord.writeUint32(lastDiskNumber);
    endOfdirectoryRecord.writeUint32(diskNumber);
    endOfdirectoryRecord.writeUint64(diskFileEntriesLength);
    endOfdirectoryRecord.writeUint64(fileEntriesLength);
    endOfdirectoryRecord.writeUint64(directoryDataLength);
    endOfdirectoryRecord.writeUint64(directoryOffset);
    endOfdirectoryRecord.writeUint32(ZIP64_END_OF_CENTRAL_DIR_LOCATOR_SIGNATURE);
    endOfdirectoryRecord.writeUint32(lastDiskNumber);
    endOfdirectoryRecord.writeUint64(BigInt(getSegmentOffset(zipWriter, writer)) + BigInt(directoryDataLength) + BigInt(signatureLength));
    endOfdirectoryRecord.writeUint32(lastDiskNumber + 1);
    const supportZip64SplitFile = getOptionValue2(zipWriter, options, OPTION_SUPPORT_ZIP64_SPLIT_FILE, true);
    if (supportZip64SplitFile) {
      lastDiskNumber = MAX_16_BITS;
      diskNumber = MAX_16_BITS;
    }
    diskFileEntriesLength = MAX_16_BITS;
    fileEntriesLength = MAX_16_BITS;
    directoryOffset = MAX_32_BITS;
    directoryDataLength = MAX_32_BITS;
  }
  endOfdirectoryRecord.writeUint32(END_OF_CENTRAL_DIR_SIGNATURE);
  endOfdirectoryRecord.writeUint16(lastDiskNumber);
  endOfdirectoryRecord.writeUint16(diskNumber);
  endOfdirectoryRecord.writeUint16(diskFileEntriesLength);
  endOfdirectoryRecord.writeUint16(fileEntriesLength);
  endOfdirectoryRecord.writeUint32(directoryDataLength);
  endOfdirectoryRecord.writeUint32(directoryOffset);
  endOfdirectoryRecord.writeUint16(commentLength);
  await writeData(writer, endOfdirectoryRecord.array);
  if (commentLength) {
    await writeData(writer, comment);
  }
}
function createRecordWriter(length) {
  const array = new Uint8Array(length);
  const view = getDataView(array);
  let offset = 0;
  return {
    array,
    writeUint8: (value) => {
      setUint8(view, offset, value);
      offset += 1;
    },
    writeUint16: (value) => {
      setUint16(view, offset, value);
      offset += 2;
    },
    writeUint32: (value) => {
      setUint32(view, offset, value);
      offset += 4;
    },
    writeUint64: (value) => {
      setBigUint64(view, offset, BigInt(value));
      offset += 8;
    },
    writeBytes: (value) => {
      arraySet(array, value, offset);
      offset += getLength(value);
    },
    skip: (count) => offset += count
  };
}
function getDiskNumber(writer) {
  const { diskNumber = 0 } = writer;
  return diskNumber;
}
function getDiskOffset2(writer) {
  const { diskOffset = 0 } = writer;
  return diskOffset;
}
function exceedsAvailableSize(writer, length) {
  const { availableSize = INFINITY_VALUE } = writer;
  return length > availableSize;
}
function getSegmentOffset(zipWriter, { diskNumber = 0, diskOffset = 0 }) {
  return zipWriter.offset - diskOffset - (diskNumber ? zipWriter.initialOffset : 0);
}
async function startsWithSplitZipSignature2(reader) {
  const signatureArray = await readUint8Array(reader, 0, SPLIT_ZIP_FILE_SIGNATURE_LENGTH);
  return getUint322(getDataView(signatureArray), 0) == SPLIT_ZIP_FILE_SIGNATURE;
}
function removeExtraFieldZip64(rawExtraField) {
  const rawExtraFieldView = getDataView(rawExtraField);
  let offsetExtraField = 0;
  while (offsetExtraField + 4 <= getLength(rawExtraField)) {
    const size = 4 + getUint162(rawExtraFieldView, offsetExtraField + 2);
    if (getUint162(rawExtraFieldView, offsetExtraField) == EXTRAFIELD_TYPE_ZIP64) {
      return removeExtraFieldZip64(concat(
        rawExtraField.subarray(0, offsetExtraField),
        rawExtraField.subarray(Math.min(offsetExtraField + size, getLength(rawExtraField)))
      ));
    }
    offsetExtraField += size;
  }
  return rawExtraField;
}
async function copyZipData(zipWriter, reader, entries, keptEntries, directoryOffset, compact, getEntryDataDescriptorLength2) {
  const { writer } = zipWriter;
  const entryPositions = /* @__PURE__ */ new Map();
  if (writer.closeDisk || compact) {
    const sortedEntries = Array.from(entries).sort((firstEntry, secondEntry) => getSourceOffset(reader, firstEntry) - getSourceOffset(reader, secondEntry));
    const regionEnds = getRegionEnds(reader, sortedEntries, directoryOffset);
    const keptEntrySet = new Set(keptEntries);
    const localHeaderLengths = /* @__PURE__ */ new Map();
    for (let indexEntry = 0; indexEntry < sortedEntries.length; indexEntry++) {
      const entry = sortedEntries[indexEntry];
      if (keptEntrySet.has(entry)) {
        const sourceOffset = getSourceOffset(reader, entry);
        const localHeaderLength = await getLocalHeaderLength(reader, sourceOffset);
        if (localHeaderLength === UNDEFINED_VALUE) {
          throw new Error(ERR_LOCAL_FILE_HEADER_NOT_FOUND);
        }
        let entryEnd = sourceOffset + localHeaderLength + entry.compressedSize;
        if (entry.bitFlag.dataDescriptor) {
          const dataDescriptorLength = await getEntryDataDescriptorLength2(reader, entryEnd, entry);
          entryEnd = dataDescriptorLength === UNDEFINED_VALUE ? Math.max(entryEnd, regionEnds[indexEntry]) : entryEnd + dataDescriptorLength;
        }
        if (entryEnd > regionEnds[indexEntry]) {
          throw new Error(ERR_OVERLAPPING_ENTRY);
        }
        regionEnds[indexEntry] = entryEnd;
        localHeaderLengths.set(entry, localHeaderLength);
      }
    }
    let copiedOffset = 0;
    let lastPosition;
    for (let indexEntry = 0; indexEntry < sortedEntries.length; indexEntry++) {
      const entry = sortedEntries[indexEntry];
      if (keptEntrySet.has(entry)) {
        const sourceOffset = getSourceOffset(reader, entry);
        if (sourceOffset < copiedOffset) {
          entryPositions.set(entry, lastPosition);
        } else {
          if (!compact) {
            await copyData(zipWriter, reader, copiedOffset, sourceOffset - copiedOffset);
          }
          if (writer.closeDisk && exceedsAvailableSize(writer, localHeaderLengths.get(entry))) {
            await writer.closeDisk();
          }
          lastPosition = {
            offset: getSegmentOffset(zipWriter, writer),
            diskNumberStart: getDiskNumber(writer)
          };
          entryPositions.set(entry, lastPosition);
          await copyData(zipWriter, reader, sourceOffset, regionEnds[indexEntry] - sourceOffset);
          copiedOffset = regionEnds[indexEntry];
        }
      }
    }
    if (!compact) {
      await copyData(zipWriter, reader, copiedOffset, directoryOffset - copiedOffset);
    }
  } else {
    const baseOffset = zipWriter.offset;
    await copyData(zipWriter, reader, 0, directoryOffset);
    entries.forEach((entry) => entryPositions.set(entry, {
      offset: baseOffset + getSourceOffset(reader, entry),
      diskNumberStart: 0
    }));
  }
  return entryPositions;
}
function getRegionEnds(reader, sortedEntries, directoryOffset) {
  const regionEnds = new Array(sortedEntries.length);
  let regionEnd = directoryOffset;
  for (let indexEntry = sortedEntries.length - 1; indexEntry >= 0; indexEntry--) {
    const sourceOffset = getSourceOffset(reader, sortedEntries[indexEntry]);
    const nextEntry = sortedEntries[indexEntry + 1];
    if (nextEntry && getSourceOffset(reader, nextEntry) > sourceOffset) {
      regionEnd = Math.min(getSourceOffset(reader, nextEntry), directoryOffset);
    }
    regionEnds[indexEntry] = regionEnd;
  }
  return regionEnds;
}
async function copyData(zipWriter, reader, offset, size) {
  if (size > 0) {
    const { writer } = zipWriter;
    let copiedLength = 0;
    try {
      await flushBufferedData(createReadable(reader, { offset, size }), writer, UNDEFINED_VALUE, (chunkLength) => copiedLength += chunkLength);
    } catch (error) {
      if (copiedLength) {
        zipWriter.hasCorruptedEntries = true;
        try {
          error.corruptedEntry = true;
        } catch {
        }
      }
      throw error;
    } finally {
      writer.size += copiedLength;
      zipWriter.offset += copiedLength;
    }
  }
}
async function getLocalHeaderLength(reader, offset) {
  const headerArray = offset >= 0 && offset + HEADER_SIZE <= reader.size ? await readUint8Array(reader, offset, HEADER_SIZE) : EMPTY_UINT8_ARRAY;
  if (getLength(headerArray) < HEADER_SIZE) {
    return UNDEFINED_VALUE;
  }
  const headerView = getDataView(headerArray);
  if (getUint322(headerView, 0) != LOCAL_FILE_HEADER_SIGNATURE) {
    return UNDEFINED_VALUE;
  }
  return HEADER_SIZE + getUint162(headerView, HEADER_OFFSET_FILENAME_LENGTH + LOCAL_HEADER_COMMON_OFFSET) + getUint162(headerView, HEADER_OFFSET_EXTRAFIELD_LENGTH + LOCAL_HEADER_COMMON_OFFSET);
}
function getSourceOffset(reader, { offset, diskNumberStart }) {
  return offset + (reader.getDiskOffset ? reader.getDiskOffset(diskNumberStart) : 0);
}
function getSplitZipSignatureArray() {
  const signatureArray = new Uint8Array(SPLIT_ZIP_FILE_SIGNATURE_LENGTH);
  setUint32(getDataView(signatureArray), 0, SPLIT_ZIP_FILE_SIGNATURE);
  return signatureArray;
}
async function writeSplitZipSignature(zipWriter, writer) {
  delete zipWriter.addSplitZipSignature;
  await writeData(writer, getSplitZipSignatureArray());
  zipWriter.offset += SPLIT_ZIP_FILE_SIGNATURE_LENGTH;
}
async function writeData(writer, array) {
  const { writable } = writer;
  const streamWriter = writable.getWriter();
  try {
    await streamWriter.ready;
    writer.size += getLength(array);
    await streamWriter.write(array);
  } finally {
    streamWriter.releaseLock();
  }
}
async function flushBufferedData(readable, writer, signal, onChunkWritten) {
  const streamWriter = writer.writable.getWriter();
  try {
    await readable.pipeTo(new WritableStream({
      async write(chunk) {
        await streamWriter.ready;
        await streamWriter.write(chunk);
        onChunkWritten(getLength(chunk));
      }
    }), { preventClose: true, preventAbort: true, signal });
  } finally {
    streamWriter.releaseLock();
  }
}
function getTimeNTFS(date) {
  if (date) {
    const timeNTFS = (BigInt(date.getTime()) + BigInt(116444736e5)) * BigInt(1e4);
    return timeNTFS < MIN_NTFS_TIME ? MIN_NTFS_TIME : timeNTFS > MAX_NTFS_TIME ? MAX_NTFS_TIME : timeNTFS;
  }
}
function getTimeUnix(date) {
  return Math.floor(date.getTime() / 1e3);
}
function inUnixTimeRange(timeUnix) {
  return timeUnix >= MIN_UNIX_TIME && timeUnix <= MAX_UNIX_TIME;
}
function clampUnixTime(timeUnix) {
  return Math.min(MAX_UNIX_TIME, Math.max(MIN_UNIX_TIME, timeUnix));
}
function getOptionValue2(zipWriter, options, name, defaultValue) {
  const result = options[name] === UNDEFINED_VALUE ? zipWriter.options[name] : options[name];
  return result === UNDEFINED_VALUE ? defaultValue : result;
}
function getDateOptionValue(zipWriter, options, name, defaultValue) {
  const date = getOptionValue2(zipWriter, options, name, defaultValue);
  if (date === null) {
    return defaultValue;
  }
  if (date !== UNDEFINED_VALUE && (typeof date.getTime != FUNCTION_TYPE || Number.isNaN(date.getTime()))) {
    throw new Error(ERR_INVALID_DATE);
  }
  return date;
}
function getFunctionOptionValue2(zipWriter, options, name) {
  return checkFunctionOption(getOptionValue2(zipWriter, options, name));
}
function getNumberOptionValue(zipWriter, options, name, defaultValue) {
  return toNumber(getOptionValue2(zipWriter, options, name, defaultValue));
}
function getMaximumCompressedSize(uncompressedSize) {
  return uncompressedSize + 5 * (Math.floor(uncompressedSize / 16383) + 1);
}
function isCompressed(compressionMethod, level) {
  return compressionMethod === UNDEFINED_VALUE ? level === UNDEFINED_VALUE || level > 0 : compressionMethod !== COMPRESSION_METHOD_STORE;
}
function getUint162(view, offset) {
  return view.getUint16(offset, true);
}
function getUint322(view, offset) {
  return view.getUint32(offset, true);
}
function setUint8(view, offset, value) {
  view.setUint8(offset, value);
}
function setUint16(view, offset, value) {
  view.setUint16(offset, value, true);
}
function setUint32(view, offset, value) {
  view.setUint32(offset, value, true);
}
function setBigUint64(view, offset, value) {
  view.setBigUint64(offset, value, true);
}
function arraySet(array, typedArray, offset) {
  array.set(typedArray, offset);
}
function getLength(...arrayLikes) {
  let result = 0;
  arrayLikes.forEach((arrayLike) => arrayLike && (result += arrayLike.length));
  return result;
}
function getHeaderArrayData({
  version,
  bitFlag,
  compressionMethod,
  uncompressedSize,
  compressedSize,
  lastModDate,
  rawLastModDate,
  rawFilename,
  zip64CompressedSize,
  zip64UncompressedSize,
  extraFieldLength
}) {
  const headerRecord = createRecordWriter(HEADER_SIZE - 4);
  const headerArray = headerRecord.array;
  const headerView = getDataView(headerArray);
  headerRecord.writeUint16(version);
  headerRecord.writeUint16(bitFlag);
  headerRecord.writeUint16(compressionMethod);
  if (rawLastModDate === UNDEFINED_VALUE) {
    const dateArray = new Uint32Array(1);
    const dateView = getDataView(dateArray);
    setUint16(dateView, 0, (lastModDate.getHours() << 6 | lastModDate.getMinutes()) << 5 | lastModDate.getSeconds() / 2);
    setUint16(dateView, 2, (lastModDate.getFullYear() - 1980 << 4 | lastModDate.getMonth() + 1) << 5 | lastModDate.getDate());
    rawLastModDate = dateArray[0];
  }
  headerRecord.writeUint32(rawLastModDate);
  headerRecord.skip(4);
  if (zip64CompressedSize || compressedSize !== UNDEFINED_VALUE) {
    headerRecord.writeUint32(zip64CompressedSize ? MAX_32_BITS : compressedSize);
  } else {
    headerRecord.skip(4);
  }
  if (zip64UncompressedSize || uncompressedSize !== UNDEFINED_VALUE) {
    headerRecord.writeUint32(zip64UncompressedSize ? MAX_32_BITS : uncompressedSize);
  } else {
    headerRecord.skip(4);
  }
  headerRecord.writeUint16(getLength(rawFilename));
  headerRecord.writeUint16(extraFieldLength);
  return {
    headerArray,
    headerView,
    rawLastModDate
  };
}
function isPrintableASCIIText(rawText) {
  return rawText.every((characterCode) => characterCode >= MIN_PRINTABLE_ASCII_CHARACTER_CODE && characterCode <= MAX_PRINTABLE_ASCII_CHARACTER_CODE);
}
function getBitFlag(level, useUnicodeFileNames, dataDescriptor, encrypted, compressionMethod) {
  let bitFlag = 0;
  if (useUnicodeFileNames) {
    bitFlag = bitFlag | BITFLAG_LANG_ENCODING_FLAG;
  }
  if (dataDescriptor) {
    bitFlag = bitFlag | BITFLAG_DATA_DESCRIPTOR;
  }
  if (compressionMethod == COMPRESSION_METHOD_DEFLATE || compressionMethod == COMPRESSION_METHOD_DEFLATE_64) {
    if (level >= 0 && level <= 3) {
      bitFlag = bitFlag | BITFLAG_LEVEL_SUPER_FAST_MASK;
    }
    if (level > 3 && level <= 5) {
      bitFlag = bitFlag | BITFLAG_LEVEL_FAST_MASK;
    }
    if (level == 9) {
      bitFlag = bitFlag | BITFLAG_LEVEL_MAX_MASK;
    }
  }
  if (encrypted) {
    bitFlag = bitFlag | BITFLAG_ENCRYPTED;
  }
  return bitFlag;
}

// node_modules/@zip.js/zip.js/lib/zip-core-base.js
init_io();
init_options();
init_configuration();
init_codec_registry();

// node_modules/@zip.js/zip.js/lib/core/compression-methods.js
init_constants();
init_configuration();
init_codec_registry();
init_zip_entry_stream();

// node_modules/@zip.js/zip.js/lib/core/util/opfs-temp-stream.js
var DEFAULT_THRESHOLD = 1024 * 1024;

// node_modules/@zip.js/zip.js/lib/core/util/blob-temp-stream.js
init_compatible_streams();
var DEFAULT_THRESHOLD2 = 1024 * 1024;

// node_modules/@zip.js/zip.js/lib/core/util/sync-access-handle-temp-stream.js
var DEFAULT_THRESHOLD3 = 1024 * 1024;
var READ_CHUNK_SIZE = 512 * 1024;

// node_modules/@zip.js/zip.js/lib/zip-core-base.js
try {
  setDefaultConfiguration({ baseURI: import.meta.url });
} catch {
}

// node_modules/@zip.js/zip.js/lib/zip-module-wasm.js
init_configuration();

// node_modules/@zip.js/zip.js/lib/core/zlib-streams-inline.js
var n2 = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258];
var t2 = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
var r = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577];
var e2 = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
var o = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
var f = new Uint8Array(288);
f.fill(8, 0, 144), f.fill(9, 144, 256), f.fill(7, 256, 280), f.fill(8, 280, 288);
var b = new Uint8Array(30).fill(5);
function l(n3) {
  const t3 = new Uint16Array(16);
  for (const r3 of n3) t3[r3]++;
  t3[0] = 0;
  const r2 = new Uint16Array(17);
  for (let n4 = 1; n4 <= 15; n4++) r2[n4 + 1] = r2[n4] + t3[n4];
  const e3 = new Uint16Array(n3.length);
  for (let t4 = 0; t4 < n3.length; t4++) n3[t4] && (e3[r2[n3[t4]]++] = t4);
  return { lengthCounts: t3, symbols: e3 };
}
var p = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
function s(s2) {
  let X;
  s2({ wasmURI: () => (X || (X = "data:application/wasm;base64," + (function(n3) {
    let t3 = "";
    const r2 = n3.length;
    let e3 = 0;
    for (; e3 + 2 < r2; e3 += 3) {
      const r3 = n3[e3] << 16 | n3[e3 + 1] << 8 | n3[e3 + 2];
      t3 += p[r3 >> 18 & 63] + p[r3 >> 12 & 63] + p[r3 >> 6 & 63] + p[63 & r3];
    }
    const o2 = r2 - e3;
    if (1 === o2) {
      const r3 = n3[e3] << 16;
      t3 += p[r3 >> 18 & 63] + p[r3 >> 12 & 63] + "==";
    } else if (2 === o2) {
      const r3 = n3[e3] << 16 | n3[e3 + 1] << 8;
      t3 += p[r3 >> 18 & 63] + p[r3 >> 12 & 63] + p[r3 >> 6 & 63] + "=";
    }
    return t3;
  })((function(p2) {
    let s3 = 0, X2 = 0, x2 = 0, Y = new Uint8Array(1024), a = 0, w = 0;
    for (; !w; ) {
      w = U(1);
      const n3 = U(2);
      if (0 == n3) h();
      else if (1 == n3) P(l(f), l(b));
      else {
        if (2 != n3) throw new Error("invalid deflate block type");
        P(...B());
      }
    }
    return Y.subarray(0, a);
    function c() {
      if (s3 >= p2.length) throw new Error("unexpected end of deflate data");
      return p2[s3++];
    }
    function U(n3) {
      for (; x2 < n3; ) X2 |= c() << x2, x2 += 8;
      const t3 = X2 & (1 << n3) - 1;
      return X2 >>>= n3, x2 -= n3, t3;
    }
    function h() {
      X2 = 0, x2 = 0;
      const n3 = c() | c() << 8;
      s3 += 2, R(a + n3);
      for (let t3 = 0; t3 < n3; t3++) Y[a++] = c();
    }
    function P(o2, f2) {
      let b2 = i2(o2);
      for (; 256 != b2; ) {
        if (b2 < 256) R(a + 1), Y[a++] = b2;
        else {
          const o3 = b2 - 257, l2 = n2[o3] + U(t2[o3]), p3 = i2(f2), s4 = r[p3] + U(e2[p3]);
          R(a + l2);
          const X3 = a - s4;
          for (let n3 = 0; n3 < l2; n3++) Y[a++] = Y[X3 + n3];
        }
        b2 = i2(o2);
      }
    }
    function B() {
      const n3 = U(5) + 257, t3 = U(5) + 1, r2 = U(4) + 4, e3 = new Uint8Array(19);
      for (let n4 = 0; n4 < r2; n4++) e3[o[n4]] = U(3);
      const f2 = l(e3), b2 = new Uint8Array(n3 + t3);
      let p3 = 0;
      for (; p3 < b2.length; ) {
        const n4 = i2(f2);
        if (n4 < 16) b2[p3++] = n4;
        else if (16 == n4) {
          const n5 = b2[p3 - 1];
          let t4 = U(2) + 3;
          for (; t4--; ) b2[p3++] = n5;
        } else p3 += 17 == n4 ? U(3) + 3 : U(7) + 11;
      }
      return [l(b2.subarray(0, n3)), l(b2.subarray(n3))];
    }
    function i2(n3) {
      const { lengthCounts: t3, symbols: r2 } = n3;
      let e3 = 0, o2 = 0, f2 = 0;
      for (let n4 = 1; n4 <= 15; n4++) {
        e3 |= U(1);
        const b2 = t3[n4];
        if (e3 - o2 < b2) return r2[f2 + (e3 - o2)];
        f2 += b2, o2 = o2 + b2 << 1, e3 <<= 1;
      }
      throw new Error("invalid huffman code");
    }
    function R(n3) {
      if (Y.length < n3) {
        let t3 = 2 * Y.length;
        for (; t3 < n3; ) t3 *= 2;
        const r2 = new Uint8Array(t3);
        r2.set(Y.subarray(0, a)), Y = r2;
      }
    }
  })((function(n3) {
    const t3 = (n3 = String(n3).replace(/[^A-Za-z0-9+/=]/g, "")).length, r2 = [];
    for (let e3 = 0; e3 < t3; e3 += 4) {
      const t4 = p.indexOf(n3[e3]) << 18 | p.indexOf(n3[e3 + 1]) << 12 | (63 & p.indexOf(n3[e3 + 2])) << 6 | 63 & p.indexOf(n3[e3 + 3]);
      r2.push(t4 >> 16 & 255), "=" !== n3[e3 + 2] && r2.push(t4 >> 8 & 255), "=" !== n3[e3 + 3] && r2.push(255 & t4);
    }
    return new Uint8Array(r2);
  })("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")))), X) });
}

// node_modules/@zip.js/zip.js/lib/zip-module-wasm-base.js
init_constants();
init_configuration();
init_codec_worker();
init_codec_pool();
init_aes_crypto_stream();

// node_modules/@zip.js/zip.js/lib/core/streams/zlib-wasm/zlib-streams.js
var FORMAT_DEFLATE = "deflate";
var FORMAT_DEFLATE_RAW2 = "deflate-raw";
var FORMAT_DEFLATE64_RAW2 = "deflate64-raw";
var FORMAT_GZIP2 = "gzip";
var Z_MEM_ERROR = -4;
var Z_MEM_ERROR_CODE2 = "Z_MEM_ERROR";
var COMPRESSION_FORMATS = [FORMAT_DEFLATE, FORMAT_DEFLATE_RAW2, FORMAT_GZIP2];
var DECOMPRESSION_FORMATS = [FORMAT_DEFLATE, FORMAT_DEFLATE_RAW2, FORMAT_GZIP2, FORMAT_DEFLATE64_RAW2];
var wasm;
var malloc;
var free;
var memory;
var initError;
function setWasmExports(wasmAPI) {
  wasm = wasmAPI;
  ({ malloc, free, memory } = wasm);
  if (typeof malloc !== "function" || typeof free !== "function" || !memory) {
    wasm = malloc = free = memory = null;
    throw new Error("Invalid WASM module");
  }
}
function setInitError(error) {
  initError = error;
}
function setZlibCode(error, result) {
  if (result === Z_MEM_ERROR) {
    error.code = Z_MEM_ERROR_CODE2;
  }
  return error;
}
function _make(isCompress, type, options = {}) {
  if (!(isCompress ? COMPRESSION_FORMATS : DECOMPRESSION_FORMATS).includes(type)) {
    throw new TypeError("Unsupported format: " + type);
  }
  if (!wasm) {
    const error = new Error("WASM module not loaded");
    error.cause = initError;
    throw error;
  }
  const level = typeof options.level === "number" ? options.level : -1;
  const outBufferSize = typeof options.outBuffer === "number" ? options.outBuffer : 64 * 1024;
  const inBufferSize = typeof options.inBufferSize === "number" ? options.inBufferSize : 64 * 1024;
  const state = { out: 0, in: 0, inBufferSize: 0, streamHandle: 0, streamEnded: false };
  let readableController, writableController, resolveWrite, cancelReason;
  let backpressure = true;
  let cancelled = false;
  initStream2();
  const readable = new ReadableStream({
    start(controller) {
      readableController = controller;
    },
    pull() {
      backpressure = false;
      resumeWrite();
    },
    cancel(reason) {
      cancelled = true;
      cancelReason = reason;
      disposeStream(state);
      writableController.error(reason);
      resumeWrite();
    }
  }, { highWaterMark: 0 });
  const writable = new WritableStream({
    start(controller) {
      writableController = controller;
    },
    async write(chunk) {
      if (backpressure) {
        await new Promise((resolve2) => resolveWrite = resolve2);
      }
      if (cancelled) {
        throw cancelReason;
      }
      try {
        processChunk(chunk);
      } catch (error) {
        disposeStream(state);
        readableController.error(error);
        throw error;
      }
    },
    close() {
      if (cancelled) {
        return;
      }
      try {
        flushStream();
      } catch (error) {
        disposeStream(state);
        readableController.error(error);
        throw error;
      }
      const result = disposeStream(state);
      if (result !== 0) {
        const error = setZlibCode(new Error("end error:" + result), result);
        readableController.error(error);
        throw error;
      }
      readableController.close();
    },
    abort(reason) {
      disposeStream(state);
      readableController.error(reason);
    }
  }, { highWaterMark: 1 });
  return { readable, writable };
  function initStream2() {
    try {
      let result;
      state.out = malloc(outBufferSize);
      state.in = malloc(inBufferSize);
      state.inBufferSize = inBufferSize;
      if (!state.out || !state.in) {
        throw setZlibCode(new Error("allocation failed"), Z_MEM_ERROR);
      }
      if (isCompress) {
        state._process = wasm.deflate_process;
        state._last_consumed = wasm.deflate_last_consumed;
        state._end = wasm.deflate_end;
        state.streamHandle = wasm.deflate_new();
        if (type === FORMAT_GZIP2) {
          result = wasm.deflate_init_gzip(state.streamHandle, level);
        } else if (type === FORMAT_DEFLATE_RAW2) {
          result = wasm.deflate_init_raw(state.streamHandle, level);
        } else {
          result = wasm.deflate_init(state.streamHandle, level);
        }
      } else {
        if (type === FORMAT_DEFLATE64_RAW2) {
          state._process = wasm.inflate9_process;
          state._last_consumed = wasm.inflate9_last_consumed;
          state._end = wasm.inflate9_end;
          state.streamHandle = wasm.inflate9_new();
          result = wasm.inflate9_init_raw(state.streamHandle);
        } else {
          state._process = wasm.inflate_process;
          state._last_consumed = wasm.inflate_last_consumed;
          state._end = wasm.inflate_end;
          state.streamHandle = wasm.inflate_new();
          if (type === FORMAT_DEFLATE_RAW2) {
            result = wasm.inflate_init_raw(state.streamHandle);
          } else if (type === FORMAT_GZIP2) {
            result = wasm.inflate_init_gzip(state.streamHandle);
          } else {
            result = wasm.inflate_init(state.streamHandle);
          }
        }
      }
      if (result !== 0) {
        throw setZlibCode(new Error("init failed:" + result), result);
      }
    } catch (error) {
      disposeStream(state);
      throw error;
    }
  }
  function processChunk(chunk) {
    const heap = new Uint8Array(memory.buffer);
    const process3 = state._process;
    const last_consumed = state._last_consumed;
    const out = state.out;
    let offset = 0;
    while (offset < chunk.length) {
      if (state.streamEnded) {
        throw new Error("trailing data after the end of the stream");
      }
      const toRead = Math.min(chunk.length - offset, 32 * 1024);
      if (!state.in || state.inBufferSize < toRead) {
        if (state.in && free) {
          free(state.in);
          state.in = 0;
        }
        state.in = malloc(toRead);
        state.inBufferSize = toRead;
        if (!state.in) {
          throw setZlibCode(new Error("allocation failed"), Z_MEM_ERROR);
        }
      }
      heap.set(chunk.subarray(offset, offset + toRead), state.in);
      const result = process3(state.streamHandle, state.in, toRead, out, outBufferSize, 0);
      const code = result >> 24 & 255;
      const signedCode = code & 128 ? code - 256 : code;
      if (signedCode < 0) {
        throw setZlibCode(new Error("process error:" + signedCode), signedCode);
      }
      const prod = result & 16777215;
      if (prod) {
        enqueue(heap.slice(out, out + prod));
      }
      const consumed = last_consumed(state.streamHandle);
      if (code === 1) {
        state.streamEnded = true;
      } else if (consumed === 0 && prod === 0) {
        break;
      }
      offset += consumed;
    }
  }
  function flushStream() {
    const heap = new Uint8Array(memory.buffer);
    const process3 = state._process;
    const out = state.out;
    while (true) {
      const result = process3(state.streamHandle, 0, 0, out, outBufferSize, 4);
      const code = result >> 24 & 255;
      const signedCode = code & 128 ? code - 256 : code;
      if (signedCode < 0) {
        throw setZlibCode(new Error("process error:" + signedCode), signedCode);
      }
      const produced = result & 16777215;
      if (produced) {
        enqueue(heap.slice(out, out + produced));
      }
      if (code === 1 || produced === 0) {
        break;
      }
    }
  }
  function enqueue(chunk) {
    backpressure = true;
    readableController.enqueue(chunk);
  }
  function resumeWrite() {
    if (resolveWrite) {
      const resolve2 = resolveWrite;
      resolveWrite = null;
      resolve2();
    }
  }
  function disposeStream(state2) {
    let endResult = 0;
    if (state2.streamHandle && state2._end) {
      endResult = state2._end(state2.streamHandle);
    }
    state2.streamHandle = 0;
    if (state2.in && free) {
      free(state2.in);
    }
    state2.in = 0;
    if (state2.out && free) {
      free(state2.out);
    }
    state2.out = 0;
    return endResult;
  }
}
var CompressionStreamZlib = class {
  constructor(type = FORMAT_DEFLATE, options) {
    return _make(true, type, options);
  }
};
var DecompressionStreamZlib = class {
  constructor(type = FORMAT_DEFLATE, options) {
    return _make(false, type, options);
  }
};
CompressionStreamZlib.requiresModule = true;
DecompressionStreamZlib.requiresModule = true;
CompressionStreamZlib.supportedFormats = COMPRESSION_FORMATS;
DecompressionStreamZlib.supportedFormats = DECOMPRESSION_FORMATS;

// node_modules/@zip.js/zip.js/lib/core/streams/zlib-wasm/aes-hmac-sha1-wasm.js
init_constants();
init_aes_hmac_sha1();
var BUFFER_LENGTH = 64 * 1024;
var DIGEST_LENGTH = 20;
var wasm2;
var buffer;
function setWasmExports2(wasmAPI) {
  if (typeof wasmAPI.aes_hmac_new == FUNCTION_TYPE) {
    wasm2 = wasmAPI;
    buffer = 0;
  }
}
function createEngine3(key, authenticationKey) {
  const exports = wasm2;
  let context = exports ? createContext(exports, key, authenticationKey) : 0;
  if (!context) {
    return createEngine(key, authenticationKey);
  }
  const scratch = buffer;
  return {
    process(data, decrypt2) {
      for (let offset = 0; offset < data.length; offset += BUFFER_LENGTH) {
        const chunk = data.subarray(offset, offset + BUFFER_LENGTH);
        const heap = getHeap(exports);
        heap.set(chunk, scratch);
        exports.aes_hmac_process(context, scratch, chunk.length, decrypt2 ? 1 : 0);
        chunk.set(heap.subarray(scratch, scratch + chunk.length));
      }
    },
    digest() {
      exports.aes_hmac_end(context, scratch);
      context = 0;
      return getHeap(exports).slice(scratch, scratch + DIGEST_LENGTH);
    },
    dispose() {
      if (context) {
        exports.aes_hmac_end(context, 0);
        context = 0;
      }
    }
  };
}
function createContext(exports, key, authenticationKey) {
  if (!buffer) {
    buffer = exports.malloc(BUFFER_LENGTH);
  }
  const context = buffer ? exports.aes_hmac_new() : 0;
  if (context) {
    const heap = getHeap(exports);
    heap.set(key, buffer);
    heap.set(authenticationKey, buffer + key.length);
    if (exports.aes_hmac_init(context, buffer, key.length, buffer + key.length, authenticationKey.length)) {
      exports.aes_hmac_end(context, 0);
      return 0;
    }
  }
  return context;
}
function getHeap(exports) {
  return new Uint8Array(exports.memory.buffer);
}

// node_modules/@zip.js/zip.js/lib/core/streams/zlib-wasm/zlib-streams-loader.js
var initializedModule = false;
async function initModule2(wasmURI, { baseURI }) {
  if (!initializedModule) {
    try {
      await instantiateModule(wasmURI, baseURI);
      initializedModule = true;
    } catch (error) {
      setInitError(error);
      throw error;
    }
  }
}
async function instantiateModule(wasmURI, baseURI) {
  let arrayBuffer, uri;
  try {
    try {
      uri = new URL(wasmURI, baseURI);
    } catch {
    }
    const response2 = await fetch(uri);
    arrayBuffer = await response2.arrayBuffer();
  } catch (error) {
    if (wasmURI.startsWith("data:application/wasm;base64,")) {
      arrayBuffer = arrayBufferFromDataURI(wasmURI);
    } else {
      throw error;
    }
  }
  const wasmInstance = await WebAssembly.instantiate(arrayBuffer);
  setWasmExports(wasmInstance.instance.exports);
  setWasmExports2(wasmInstance.instance.exports);
}
function arrayBufferFromDataURI(dataURI) {
  const base64 = dataURI.split(",")[1];
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i2 = 0; i2 < len; ++i2) {
    bytes[i2] = binary.charCodeAt(i2);
  }
  return bytes.buffer;
}

// node_modules/@zip.js/zip.js/lib/zip-module-wasm-base.js
var modulePromise;
setAESEngine(createEngine3);
configureWorker({
  initModule: (config2) => {
    if (!modulePromise) {
      let { wasmURI } = config2;
      if (typeof wasmURI == FUNCTION_TYPE) {
        wasmURI = wasmURI();
      }
      modulePromise = initModule2(wasmURI, config2).catch((error) => {
        modulePromise = null;
        throw error;
      });
    }
    return modulePromise;
  }
});
setDefaultConfiguration({
  CompressionStreamFallback: CompressionStreamZlib,
  DecompressionStreamFallback: DecompressionStreamZlib
});

// node_modules/@zip.js/zip.js/lib/zip-module-wasm.js
s(setDefaultConfiguration);

// node_modules/@zip.js/zip.js/lib/core/zip-fs.js
init_io();
init_zip_reader();
init_zip_entry();
init_options();
init_codec_worker();
init_constants();
init_array();
init_compatible_streams();
init_error();
var EMPTY_RAW_PASSWORD = new Uint8Array(0);

// node_modules/@zip.js/zip.js/lib/zip-fs-wasm.js
e(setDefaultConfiguration);

// src/core/zip.ts
var ENCRYPTION_LABELS = {
  none: "\u65E0\u52A0\u5BC6",
  zipCrypto: "ZipCrypto\uFF08\u4F20\u7EDF\u52A0\u5BC6\uFF09",
  aes128: "WinZip AES-128",
  aes192: "WinZip AES-192",
  aes256: "WinZip AES-256",
  unknown: "\u672A\u77E5\u52A0\u5BC6\u65B9\u5F0F"
};
var ENCRYPTION_ORDER = [
  "none",
  "zipCrypto",
  "aes128",
  "aes192",
  "aes256",
  "unknown"
];
var COMPRESSION_METHOD_AES2 = 99;
var EXTRA_FIELD_ZIP64 = 1;
var EXTRA_FIELD_AES = 39169;
var LOCAL_FILE_HEADER_SIGNATURE2 = 67324752;
var ENCRYPTED_FLAG = 1 << 0;
var DATA_DESCRIPTOR_FLAG = 1 << 3;
var STRONG_ENCRYPTION_FLAG = 1 << 6;
var AES_PASSWORD_VERIFY_LENGTH = 2;
var AES_AUTH_CODE_LENGTH = 10;
var AES_VENDOR_ID = 17729;
var ZIP64_SENTINEL32 = 4294967295;
var ZIPCRYPTO_HASHCAT_MAX_ENCRYPTED_DATA_BYTES = 320 * 1024;
var WINZIP_AES_HASHCAT_MAX_ENCRYPTED_PAYLOAD_BYTES = 8 * 1024 * 1024;
var ZIPCRYPTO_BROWSER_MAX_ENCRYPTED_PAYLOAD_BYTES = 32 * 1024 * 1024;
var ZIPCRYPTO_BROWSER_MAX_UNCOMPRESSED_BYTES = 64 * 1024 * 1024;
var WINZIP_AES_BROWSER_MAX_ENCRYPTED_PAYLOAD_BYTES = 64 * 1024 * 1024;
var ZipInspectionError = class extends Error {
  constructor(message, options) {
    super(message, options);
    this.name = "ZipInspectionError";
  }
};
var ZIP_ERROR_MESSAGES = {
  "File format is not recognized": "\u6587\u4EF6\u4E0D\u662F\u6709\u6548\u7684 ZIP \u683C\u5F0F",
  "Encrypted central directory is not supported": "\u6682\u4E0D\u652F\u6301\u4E2D\u592E\u76EE\u5F55\u52A0\u5BC6\u7684 ZIP \u6587\u4EF6",
  "Invalid signature": "ZIP \u6587\u4EF6\u7B7E\u540D\u65E0\u6548\uFF0C\u6587\u4EF6\u53EF\u80FD\u5DF2\u635F\u574F",
  "End of central directory not found": "\u627E\u4E0D\u5230 ZIP \u4E2D\u592E\u76EE\u5F55\u7ED3\u5C3E\u8BB0\u5F55\uFF0C\u6587\u4EF6\u53EF\u80FD\u4E0D\u5B8C\u6574\u6216\u5DF2\u635F\u574F",
  "End of Zip64 central directory not found": "\u627E\u4E0D\u5230 Zip64 \u4E2D\u592E\u76EE\u5F55\u8BB0\u5F55\uFF0C\u6587\u4EF6\u53EF\u80FD\u4E0D\u5B8C\u6574",
  "End of Zip64 central directory locator not found": "\u627E\u4E0D\u5230 Zip64 \u4E2D\u592E\u76EE\u5F55\u5B9A\u4F4D\u8BB0\u5F55\uFF0C\u6587\u4EF6\u53EF\u80FD\u4E0D\u5B8C\u6574",
  "Central directory header not found": "\u627E\u4E0D\u5230 ZIP \u4E2D\u592E\u76EE\u5F55\u5934\uFF0C\u6587\u4EF6\u53EF\u80FD\u5DF2\u635F\u574F",
  "Local file header not found": "\u627E\u4E0D\u5230\u672C\u5730\u6587\u4EF6\u5934\uFF0C\u6587\u4EF6\u53EF\u80FD\u5DF2\u635F\u574F",
  "Zip64 extra field not found": "\u7F3A\u5C11 Zip64 \u6269\u5C55\u5B57\u6BB5\uFF0C\u6587\u4EF6\u53EF\u80FD\u5DF2\u635F\u574F",
  "Overlapping entry": "ZIP \u6761\u76EE\u6570\u636E\u91CD\u53E0\uFF0C\u6587\u4EF6\u53EF\u80FD\u5DF2\u635F\u574F",
  "Entry encrypted": "\u6761\u76EE\u5DF2\u52A0\u5BC6\uFF0C\u65E0\u6CD5\u8BFB\u53D6",
  "Encryption not supported": "\u4F7F\u7528\u4E86\u4E0D\u652F\u6301\u7684\u52A0\u5BC6\u65B9\u5F0F",
  "Compression method not supported": "\u4F7F\u7528\u4E86\u4E0D\u652F\u6301\u7684\u538B\u7F29\u65B9\u6CD5"
};
function toInspectionError(error) {
  const raw = error instanceof Error ? error.message : String(error);
  const message = ZIP_ERROR_MESSAGES[raw] ?? `\u65E0\u6CD5\u89E3\u6790 ZIP \u6587\u4EF6\uFF1A${raw}`;
  return new ZipInspectionError(message, { cause: error });
}
function isEncryptedCentralDirectoryError(error) {
  return error instanceof Error && error.message === "Encrypted central directory is not supported";
}
var HEX_BYTE_TABLE = Array.from({ length: 256 }, (_, value) => value.toString(16).padStart(2, "0"));
function hex2(bytes) {
  const out = new Array(bytes.length);
  for (let index = 0; index < bytes.length; index += 1) out[index] = HEX_BYTE_TABLE[bytes[index]];
  return out.join("");
}
function hexNumber(value, width = 0) {
  return Math.trunc(value).toString(16).padStart(width, "0");
}
function readUint16(view, offset) {
  if (offset + 2 > view.byteLength) throw new ZipInspectionError("ZIP \u672C\u5730\u6587\u4EF6\u5934\u4E0D\u5B8C\u6574\uFF0C\u6587\u4EF6\u53EF\u80FD\u5DF2\u635F\u574F");
  return view.getUint16(offset, true);
}
function readUint32(view, offset) {
  if (offset + 4 > view.byteLength) throw new ZipInspectionError("ZIP \u672C\u5730\u6587\u4EF6\u5934\u4E0D\u5B8C\u6574\uFF0C\u6587\u4EF6\u53EF\u80FD\u5DF2\u635F\u574F");
  return view.getUint32(offset, true);
}
function readUint64AsNumber(view, offset) {
  if (offset + 8 > view.byteLength) throw new ZipInspectionError("ZIP64 \u6269\u5C55\u5B57\u6BB5\u4E0D\u5B8C\u6574\uFF0C\u6587\u4EF6\u53EF\u80FD\u5DF2\u635F\u574F");
  const value = view.getBigUint64(offset, true);
  if (value > BigInt(Number.MAX_SAFE_INTEGER)) {
    throw new ZipInspectionError("ZIP64 \u6761\u76EE\u8FC7\u5927\uFF0C\u5F53\u524D\u6D4F\u89C8\u5668\u7248\u672C\u65E0\u6CD5\u5B89\u5168\u89E3\u6790");
  }
  return Number(value);
}
function parseExtraFields(data) {
  const fields = /* @__PURE__ */ new Map();
  let offset = 0;
  while (offset < data.length) {
    if (offset + 4 > data.length) {
      throw new ZipInspectionError("ZIP \u6269\u5C55\u5B57\u6BB5\u5934\u4E0D\u5B8C\u6574\uFF0C\u6587\u4EF6\u53EF\u80FD\u5DF2\u635F\u574F");
    }
    const type = data[offset] | data[offset + 1] << 8;
    const size = data[offset + 2] | data[offset + 3] << 8;
    offset += 4;
    if (offset + size > data.length) {
      throw new ZipInspectionError("ZIP \u6269\u5C55\u5B57\u6BB5\u8BB0\u5F55\u4E0D\u5B8C\u6574\uFF0C\u6587\u4EF6\u53EF\u80FD\u5DF2\u635F\u574F");
    }
    if ((type === EXTRA_FIELD_ZIP64 || type === EXTRA_FIELD_AES) && fields.has(type)) {
      throw new ZipInspectionError(
        type === EXTRA_FIELD_ZIP64 ? "ZIP64 \u6269\u5C55\u5B57\u6BB5\u91CD\u590D\u51FA\u73B0\uFF0C\u6587\u4EF6\u53EF\u80FD\u5DF2\u635F\u574F" : "WinZip AES \u6269\u5C55\u5B57\u6BB5\u91CD\u590D\u51FA\u73B0\uFF0C\u6587\u4EF6\u53EF\u80FD\u5DF2\u635F\u574F"
      );
    }
    const values = fields.get(type) ?? [];
    values.push(data.slice(offset, offset + size));
    fields.set(type, values);
    offset += size;
  }
  return fields;
}
function parseAesExtraField(data) {
  if (!data) return null;
  if (data.length !== 7) {
    throw new ZipInspectionError("WinZip AES \u6269\u5C55\u5B57\u6BB5\u957F\u5EA6\u5FC5\u987B\u6070\u597D\u4E3A 7 \u5B57\u8282\uFF0C\u6587\u4EF6\u53EF\u80FD\u5DF2\u635F\u574F");
  }
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
  const vendorVersion = view.getUint16(0, true);
  const vendorId = view.getUint16(2, true);
  if (vendorId !== AES_VENDOR_ID) {
    throw new ZipInspectionError("WinZip AES \u6269\u5C55\u5B57\u6BB5\u7684\u5382\u5546\u6807\u8BC6\u65E0\u6548\uFF0C\u6587\u4EF6\u53EF\u80FD\u5DF2\u635F\u574F");
  }
  if (vendorVersion !== 1 && vendorVersion !== 2) {
    throw new ZipInspectionError("\u4EC5\u652F\u6301 AE-1 \u6216 AE-2 \u683C\u5F0F\u7684 WinZip AES \u6761\u76EE");
  }
  const strength = data[4];
  if (strength !== 1 && strength !== 2 && strength !== 3) {
    throw new ZipInspectionError("WinZip AES \u6269\u5C55\u5B57\u6BB5\u7684\u52A0\u5BC6\u5F3A\u5EA6\u65E0\u6548\uFF0C\u6587\u4EF6\u53EF\u80FD\u5DF2\u635F\u574F");
  }
  return {
    vendorVersion,
    vendorId,
    strength,
    compressionMethod: view.getUint16(5, true)
  };
}
function resolveZip64LocalSizes(zip64, compressedSize, uncompressedSize) {
  const needsUncompressed = uncompressedSize === ZIP64_SENTINEL32;
  const needsCompressed = compressedSize === ZIP64_SENTINEL32;
  if (!needsUncompressed && !needsCompressed) {
    if (zip64 && zip64.length !== 0) {
      throw new ZipInspectionError("ZIP64 \u6269\u5C55\u5B57\u6BB5\u5305\u542B\u6CA1\u6709\u5BF9\u5E94\u54E8\u5175\u503C\u7684\u610F\u5916\u6570\u636E\uFF0C\u6587\u4EF6\u53EF\u80FD\u5DF2\u635F\u574F");
    }
    return { compressedSize, uncompressedSize };
  }
  if (!zip64) {
    throw new ZipInspectionError("ZIP64 \u957F\u5EA6\u54E8\u5175\u503C\u7F3A\u5C11\u5BF9\u5E94\u7684 ZIP64 \u6269\u5C55\u5B57\u6BB5\uFF0C\u6587\u4EF6\u53EF\u80FD\u5DF2\u635F\u574F");
  }
  const expectedLength = (needsUncompressed ? 8 : 0) + (needsCompressed ? 8 : 0);
  if (zip64.length < expectedLength) {
    throw new ZipInspectionError(
      needsUncompressed ? "ZIP64 \u6269\u5C55\u5B57\u6BB5\u7F3A\u5C11\u672A\u538B\u7F29\u957F\u5EA6\uFF0C\u6587\u4EF6\u53EF\u80FD\u5DF2\u635F\u574F" : "ZIP64 \u6269\u5C55\u5B57\u6BB5\u7F3A\u5C11\u538B\u7F29\u957F\u5EA6\uFF0C\u6587\u4EF6\u53EF\u80FD\u5DF2\u635F\u574F"
    );
  }
  if (zip64.length !== expectedLength) {
    throw new ZipInspectionError("ZIP64 \u6269\u5C55\u5B57\u6BB5\u5305\u542B\u610F\u5916\u7684\u5C3E\u90E8\u5B57\u8282\uFF0C\u6587\u4EF6\u53EF\u80FD\u5DF2\u635F\u574F");
  }
  const zip64View = new DataView(zip64.buffer, zip64.byteOffset, zip64.byteLength);
  let cursor = 0;
  let resolvedUncompressed = uncompressedSize;
  let resolvedCompressed = compressedSize;
  if (needsUncompressed) {
    resolvedUncompressed = readUint64AsNumber(zip64View, cursor);
    cursor += 8;
  }
  if (needsCompressed) {
    resolvedCompressed = readUint64AsNumber(zip64View, cursor);
  }
  return { compressedSize: resolvedCompressed, uncompressedSize: resolvedUncompressed };
}
function validateCentralZip64ExtraField(entry, zip64) {
  if (!zip64) return;
  const resolved = entry.extraFieldZip64;
  let expectedLength = 0;
  if (resolved?.uncompressedSize !== void 0) expectedLength += 8;
  if (resolved?.compressedSize !== void 0) expectedLength += 8;
  if (resolved?.offset !== void 0) expectedLength += 8;
  if (resolved?.diskNumberStart !== void 0) expectedLength += 4;
  if (zip64.length !== expectedLength) {
    throw new ZipInspectionError("\u4E2D\u592E\u76EE\u5F55 ZIP64 \u6269\u5C55\u5B57\u6BB5\u957F\u5EA6\u65E0\u6548\u6216\u5305\u542B\u5C3E\u90E8\u5B57\u8282\uFF0C\u6587\u4EF6\u53EF\u80FD\u5DF2\u635F\u574F");
  }
}
function checkedOffsetSum(...values) {
  let total = 0;
  for (const value of values) {
    if (!Number.isSafeInteger(value) || value < 0 || !Number.isSafeInteger(total + value)) {
      throw new ZipInspectionError("ZIP \u504F\u79FB\u91CF\u8D85\u51FA\u5F53\u524D\u6D4F\u89C8\u5668\u53EF\u5B89\u5168\u8868\u793A\u7684\u8303\u56F4");
    }
    total += value;
  }
  return total;
}
async function readBlobSlice(blob, offset, length, errorMessage2) {
  if (!Number.isSafeInteger(offset) || !Number.isSafeInteger(length) || offset < 0 || length < 0 || length > blob.size - offset) {
    throw new ZipInspectionError(errorMessage2);
  }
  const end = checkedOffsetSum(offset, length);
  const bytes = new Uint8Array(await blob.slice(offset, end).arrayBuffer());
  if (bytes.length !== length) throw new ZipInspectionError(errorMessage2);
  return bytes;
}
function parseLocalFixedHeader(bytes) {
  if (bytes.length !== 30) {
    throw new ZipInspectionError("\u627E\u4E0D\u5230\u672C\u5730\u6587\u4EF6\u5934\uFF0C\u6587\u4EF6\u53EF\u80FD\u5DF2\u635F\u574F");
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (readUint32(view, 0) !== LOCAL_FILE_HEADER_SIGNATURE2) {
    throw new ZipInspectionError("\u672C\u5730\u6587\u4EF6\u5934\u7B7E\u540D\u65E0\u6548\uFF0C\u6587\u4EF6\u53EF\u80FD\u5DF2\u635F\u574F");
  }
  return {
    versionNeeded: readUint16(view, 4),
    rawBitFlag: readUint16(view, 6),
    compressionMethod: readUint16(view, 8),
    dosModTime: readUint16(view, 10),
    dosModDate: readUint16(view, 12),
    crc32: readUint32(view, 14),
    compressedSize32: readUint32(view, 18),
    uncompressedSize32: readUint32(view, 22),
    filenameLength: readUint16(view, 26),
    extraFieldLength: readUint16(view, 28)
  };
}
async function readLocalHeader(blob, entryOffset) {
  if (!Number.isSafeInteger(entryOffset) || entryOffset < 0) {
    throw new ZipInspectionError("\u627E\u4E0D\u5230\u672C\u5730\u6587\u4EF6\u5934\uFF0C\u6587\u4EF6\u53EF\u80FD\u5DF2\u635F\u574F");
  }
  const fixedBytes = await readBlobSlice(
    blob,
    entryOffset,
    30,
    "\u627E\u4E0D\u5230\u672C\u5730\u6587\u4EF6\u5934\uFF0C\u6587\u4EF6\u53EF\u80FD\u5DF2\u635F\u574F"
  );
  const fixed = parseLocalFixedHeader(fixedBytes);
  const extraStart = checkedOffsetSum(entryOffset, 30, fixed.filenameLength);
  const dataOffset = checkedOffsetSum(extraStart, fixed.extraFieldLength);
  const extraBytes = fixed.extraFieldLength === 0 ? new Uint8Array(0) : await readBlobSlice(
    blob,
    extraStart,
    fixed.extraFieldLength,
    "ZIP \u672C\u5730\u6587\u4EF6\u540D\u6216\u6269\u5C55\u5B57\u6BB5\u8D85\u51FA\u6587\u4EF6\u8303\u56F4\uFF0C\u6587\u4EF6\u53EF\u80FD\u5DF2\u635F\u574F"
  );
  const extraFields = parseExtraFields(extraBytes);
  const zip64 = extraFields.get(EXTRA_FIELD_ZIP64)?.[0];
  const { compressedSize, uncompressedSize } = resolveZip64LocalSizes(
    zip64,
    fixed.compressedSize32,
    fixed.uncompressedSize32
  );
  return {
    versionNeeded: fixed.versionNeeded,
    rawBitFlag: fixed.rawBitFlag,
    compressionMethod: fixed.compressionMethod,
    dosModTime: fixed.dosModTime,
    dosModDate: fixed.dosModDate,
    crc32: fixed.crc32,
    compressedSize,
    uncompressedSize,
    filenameLength: fixed.filenameLength,
    extraFieldLength: fixed.extraFieldLength,
    dataOffset,
    extraFields,
    aesExtraField: parseAesExtraField(extraFields.get(EXTRA_FIELD_AES)?.[0])
  };
}
function aesKind(strength) {
  if (strength === 1) return "aes128";
  if (strength === 2) return "aes192";
  if (strength === 3) return "aes256";
  return "unknown";
}
function centralExtraFields(entry) {
  return parseExtraFields(entry.rawExtraField ?? new Uint8Array(0));
}
function centralAesExtraField(extraFields) {
  return parseAesExtraField(extraFields.get(EXTRA_FIELD_AES)?.[0]);
}
function classifyEntry(entry, local, centralAes) {
  const rawBitFlag = local.rawBitFlag ?? entry.rawBitFlag ?? 0;
  if (!entry.encrypted && (rawBitFlag & ENCRYPTED_FLAG) === 0) return "none";
  if (rawBitFlag & STRONG_ENCRYPTION_FLAG) return "unknown";
  const aes = local.aesExtraField ?? centralAes;
  if (local.compressionMethod === COMPRESSION_METHOD_AES2 || aes) {
    return aesKind(aes?.strength);
  }
  if (entry.zipCrypto || (rawBitFlag & ENCRYPTED_FLAG) !== 0) return "zipCrypto";
  return "unknown";
}
function validateCentralEntryMetadata(entry) {
  if (entry.offset === ZIP64_SENTINEL32 || entry.compressedSize === ZIP64_SENTINEL32 || entry.uncompressedSize === ZIP64_SENTINEL32) {
    throw new ZipInspectionError("ZIP64 \u54E8\u5175\u503C\u672A\u7531\u6709\u6548\u7684 ZIP64 \u6269\u5C55\u5B57\u6BB5\u89E3\u6790\uFF0C\u6587\u4EF6\u53EF\u80FD\u5DF2\u635F\u574F");
  }
  if (!Number.isSafeInteger(entry.offset) || !Number.isSafeInteger(entry.compressedSize) || !Number.isSafeInteger(entry.uncompressedSize) || entry.offset < 0 || entry.compressedSize < 0 || entry.uncompressedSize < 0) {
    throw new ZipInspectionError(`\u6761\u76EE\u300C${entry.filename}\u300D\u7684 ZIP \u5143\u6570\u636E\u957F\u5EA6\u6216\u504F\u79FB\u65E0\u6548`);
  }
}
function buildAesTargetMetadata(entry, local, centralAes) {
  const aes = local.aesExtraField ?? centralAes;
  const strength = aes?.strength;
  if (strength !== 1 && strength !== 2 && strength !== 3) return null;
  const saltLength = 4 + strength * 4;
  const compressedSize = entry.compressedSize;
  const minimumSize = saltLength + AES_PASSWORD_VERIFY_LENGTH + AES_AUTH_CODE_LENGTH;
  if (!Number.isSafeInteger(compressedSize) || compressedSize < minimumSize) return null;
  return {
    kind: "winzipAes",
    aesStrength: strength,
    compressionMethod: aes?.compressionMethod ?? entry.compressionMethod,
    compressedSize,
    saltLength,
    encryptedDataLength: compressedSize - minimumSize
  };
}
function buildZipCryptoTargetMetadata(entry, local) {
  if (entry.compressionMethod !== 0 && entry.compressionMethod !== 8) return null;
  if (entry.crc32 === void 0 || !Number.isSafeInteger(entry.compressedSize) || !Number.isSafeInteger(entry.uncompressedSize) || entry.uncompressedSize < 0 || entry.compressedSize < 12) {
    return null;
  }
  const rawBitFlag = local.rawBitFlag ?? entry.rawBitFlag ?? 0;
  const usesModTimeCheck = Boolean(rawBitFlag & DATA_DESCRIPTOR_FLAG);
  const crc322 = entry.crc32 >>> 0;
  const dosModTime = local.dosModTime & 65535;
  const checkByte = usesModTimeCheck ? dosModTime >>> 8 & 255 : crc322 >>> 24 & 255;
  return {
    kind: "zipCrypto",
    compressionMethod: entry.compressionMethod,
    compressedSize: entry.compressedSize,
    uncompressedSize: entry.uncompressedSize,
    crc32: crc322,
    checkByte,
    usesModTimeCheck,
    dosModTime
  };
}
function encryptedDataLength(target) {
  return target.kind === "winzipAes" ? target.encryptedDataLength : target.compressedSize;
}
function encryptedPayloadLength(target) {
  return target.kind === "winzipAes" ? target.encryptedDataLength : Math.max(0, target.compressedSize - 12);
}
function zipCryptoHashcatExportable(encryptedDataLength2) {
  if (encryptedDataLength2 <= ZIPCRYPTO_HASHCAT_MAX_ENCRYPTED_DATA_BYTES) {
    return { exportable: true };
  }
  return {
    exportable: false,
    notice: `ZipCrypto \u7684 hashcat 17200/17210 \u5185\u8054\u52A0\u5BC6\u6570\u636E\u4E0A\u9650\u4E3A 320 KiB\uFF08327,680 \u5B57\u8282\uFF09\uFF0C\u800C\u76EE\u6807\u6761\u76EE\u4E3A ${encryptedDataLength2.toLocaleString("zh-CN")} \u5B57\u8282\u3002\u4E3A\u907F\u514D\u751F\u6210 hashcat \u4F1A\u62D2\u7EDD\u7684\u65E0\u6548\u54C8\u5E0C\uFF0C\u672A\u5BFC\u51FA $pkzip2$ \u5B57\u7B26\u4E32\uFF1B\u6D4F\u89C8\u5668\u672C\u5730\u78B0\u649E\u662F\u5426\u53EF\u7528\u4ECD\u4F1A\u6309\u5B89\u5168\u5185\u5B58\u4E0A\u9650\u53E6\u884C\u5224\u65AD\u3002`
  };
}
function aesHashcatExportable(encryptedDataLength2) {
  if (encryptedDataLength2 <= WINZIP_AES_HASHCAT_MAX_ENCRYPTED_PAYLOAD_BYTES) {
    return { exportable: true };
  }
  return {
    exportable: false,
    notice: `WinZip AES \u7684 hashcat 13600 \u5185\u8054\u5BC6\u6587\u4E0A\u9650\u4E3A 8 MiB\uFF088,388,608 \u5B57\u8282\uFF0C\u5341\u516D\u8FDB\u5236 token \u7EA6 16 MiB\uFF09\uFF0C\u800C\u76EE\u6807\u6761\u76EE\u5BC6\u6587\u4E3A ${encryptedDataLength2.toLocaleString("zh-CN")} \u5B57\u8282\u3002\u4E3A\u907F\u514D\u751F\u6210 hashcat \u4F1A\u62D2\u7EDD\u7684\u65E0\u6548\u54C8\u5E0C\uFF0C\u672A\u5BFC\u51FA $zip2$ \u5B57\u7B26\u4E32\uFF1B\u6D4F\u89C8\u5668\u672C\u5730\u78B0\u649E\u662F\u5426\u53EF\u7528\u4ECD\u4F1A\u6309\u5B89\u5168\u5185\u5B58\u4E0A\u9650\u53E6\u884C\u5224\u65AD\u3002`
  };
}
function hashcatExportPolicyForMetadata(target) {
  return target.kind === "winzipAes" ? aesHashcatExportable(target.encryptedDataLength) : zipCryptoHashcatExportable(target.compressedSize);
}
function browserCrackabilityReasonForMetadata(target) {
  if (target.kind === "zipCrypto") {
    const payloadLength = encryptedPayloadLength(target);
    if (payloadLength > ZIPCRYPTO_BROWSER_MAX_ENCRYPTED_PAYLOAD_BYTES) {
      return `\u76EE\u6807 ZipCrypto \u6761\u76EE\u7684\u52A0\u5BC6\u6570\u636E\u8D85\u8FC7 32 MiB \u6D4F\u89C8\u5668\u5B89\u5168\u4E0A\u9650\uFF0C\u4E3A\u907F\u514D\u5185\u5B58\u6EA2\u51FA\u6682\u4E0D\u652F\u6301\u5728\u6D4F\u89C8\u5668\u5185\u78B0\u649E\u3002`;
    }
    if (target.uncompressedSize > ZIPCRYPTO_BROWSER_MAX_UNCOMPRESSED_BYTES) {
      return `\u76EE\u6807 ZipCrypto \u6761\u76EE\u58F0\u660E\u7684\u89E3\u538B\u5927\u5C0F\u8D85\u8FC7 64 MiB \u6D4F\u89C8\u5668\u5B89\u5168\u4E0A\u9650\uFF0C\u4E3A\u907F\u514D ZIP \u70B8\u5F39\u6216\u5185\u5B58\u6EA2\u51FA\u6682\u4E0D\u652F\u6301\u5728\u6D4F\u89C8\u5668\u5185\u78B0\u649E\u3002`;
    }
    return void 0;
  }
  if (target.encryptedDataLength > WINZIP_AES_BROWSER_MAX_ENCRYPTED_PAYLOAD_BYTES) {
    return "\u76EE\u6807 WinZip AES \u6761\u76EE\u7684\u5BC6\u6587\u8D85\u8FC7 64 MiB \u6D4F\u89C8\u5668\u5B89\u5168\u4E0A\u9650\uFF0C\u4E3A\u907F\u514D\u5185\u5B58\u6EA2\u51FA\u6682\u4E0D\u652F\u6301\u5728\u6D4F\u89C8\u5668\u5185\u78B0\u649E\u3002";
  }
  return void 0;
}
function makeAesHash(target, targetEntrySize) {
  const exportPolicy = aesHashcatExportable(target.encryptedData.length);
  return {
    format: "zip2",
    hashcatMode: 13600,
    hashString: exportPolicy.exportable ? `$zip2$*0*${target.aesStrength}*0*${hex2(target.salt)}*${hex2(target.pwdVerify)}*${hexNumber(target.encryptedData.length)}*${hex2(target.encryptedData)}*${hex2(target.authCode)}*$/zip2$` : null,
    hashcatExportable: exportPolicy.exportable,
    hashcatExportNotice: exportPolicy.notice,
    targetEntryName: target.entryName,
    targetEntrySize,
    target
  };
}
function makeZipCryptoHash(target, versionNeeded, archiveOffset) {
  const checksumBytes = versionNeeded < 20 ? 2 : 1;
  const checksumFromCrc = target.crc32 >>> 16 & 65535;
  const checksumFromTimestamp = target.dosModTime & 65535;
  const hashcatMode = target.compressionMethod === 8 ? 17200 : 17210;
  const exportPolicy = zipCryptoHashcatExportable(target.encryptedData.length);
  return {
    format: "pkzip2",
    hashcatMode,
    hashString: exportPolicy.exportable ? `$pkzip2$1*${checksumBytes}*2*0*${hexNumber(target.compressedSize)}*${hexNumber(target.uncompressedSize)}*${hexNumber(target.crc32, 8)}*${hexNumber(archiveOffset)}*0*${target.compressionMethod}*${hexNumber(target.encryptedData.length)}*${hexNumber(checksumFromCrc, 4)}*${hexNumber(checksumFromTimestamp, 4)}*${hex2(target.encryptedData)}*$/pkzip2$` : null,
    hashcatExportable: exportPolicy.exportable,
    hashcatExportNotice: exportPolicy.notice,
    targetEntryName: target.entryName,
    targetEntrySize: target.uncompressedSize,
    target
  };
}
async function parseEntry(entry, blob) {
  validateCentralEntryMetadata(entry);
  const centralFields = centralExtraFields(entry);
  validateCentralZip64ExtraField(entry, centralFields.get(EXTRA_FIELD_ZIP64)?.[0]);
  const centralAes = centralAesExtraField(centralFields);
  const local = await readLocalHeader(blob, entry.offset);
  const kind = classifyEntry(entry, local, centralAes);
  let target = null;
  if (kind === "aes128" || kind === "aes192" || kind === "aes256") {
    target = buildAesTargetMetadata(entry, local, centralAes);
  } else if (kind === "zipCrypto") {
    target = buildZipCryptoTargetMetadata(entry, local);
  }
  const exportPolicy = target ? hashcatExportPolicyForMetadata(target) : { exportable: false };
  return {
    entry,
    local,
    kind,
    target,
    encryptedPayloadSize: target ? encryptedPayloadLength(target) : 0,
    encryptedDataLength: target ? encryptedDataLength(target) : 0,
    hashcatExportable: exportPolicy.exportable,
    browserCrackabilityReason: target ? browserCrackabilityReasonForMetadata(target) : void 0
  };
}
function encryptedCentralDirectoryInspection() {
  return {
    entries: 0,
    directories: 0,
    encryptedEntries: 0,
    encryption: [ENCRYPTION_LABELS.unknown],
    primaryEncryption: "unknown",
    primaryEncryptionLabel: ENCRYPTION_LABELS.unknown,
    hash: null,
    crackable: false,
    unrecoverableReason: "\u8BE5 ZIP \u4F7F\u7528\u4E86\u52A0\u5BC6\u4E2D\u592E\u76EE\u5F55\u6216\u5F3A\u52A0\u5BC6\u3002v0.1 \u4EC5\u652F\u6301\u9010\u6761\u76EE\u7684 ZipCrypto \u4E0E WinZip AES \u52A0\u5BC6\uFF0C\u65E0\u6CD5\u8BFB\u53D6\u5176\u6761\u76EE\u5143\u6570\u636E\u3002"
  };
}
function emptyInspection(entries, directories) {
  return {
    entries,
    directories,
    encryptedEntries: 0,
    encryption: [],
    primaryEncryption: "none",
    primaryEncryptionLabel: ENCRYPTION_LABELS.none,
    hash: null,
    crackable: false,
    unrecoverableReason: "ZIP \u4E2D\u6CA1\u6709\u53EF\u78B0\u649E\u7684\u6587\u4EF6\u6761\u76EE\u3002"
  };
}
function compareTargetContexts(a, b2) {
  const aBrowserCrackable = a.browserCrackabilityReason === void 0 ? 1 : 0;
  const bBrowserCrackable = b2.browserCrackabilityReason === void 0 ? 1 : 0;
  if (aBrowserCrackable !== bBrowserCrackable) return bBrowserCrackable - aBrowserCrackable;
  if (a.hashcatExportable !== b2.hashcatExportable) return a.hashcatExportable ? -1 : 1;
  if (a.encryptedPayloadSize !== b2.encryptedPayloadSize) {
    return a.encryptedPayloadSize - b2.encryptedPayloadSize;
  }
  if (a.encryptedDataLength !== b2.encryptedDataLength) {
    return a.encryptedDataLength - b2.encryptedDataLength;
  }
  return a.entry.offset - b2.entry.offset;
}
async function readEntryPayload(blob, dataOffset, compressedSize, entryName) {
  if (!Number.isSafeInteger(compressedSize) || compressedSize < 0) {
    throw new ZipInspectionError(`\u6761\u76EE\u300C${entryName}\u300D\u7684\u538B\u7F29\u957F\u5EA6\u65E0\u6548`);
  }
  if (!Number.isSafeInteger(dataOffset) || dataOffset < 0 || compressedSize > blob.size - dataOffset) {
    throw new ZipInspectionError(`\u6761\u76EE\u300C${entryName}\u300D\u7684\u6570\u636E\u8D85\u51FA\u6587\u4EF6\u8303\u56F4\uFF0CZIP \u53EF\u80FD\u5DF2\u635F\u574F`);
  }
  return readBlobSlice(
    blob,
    dataOffset,
    compressedSize,
    `\u6761\u76EE\u300C${entryName}\u300D\u7684\u6570\u636E\u8D85\u51FA\u6587\u4EF6\u8303\u56F4\uFF0CZIP \u53EF\u80FD\u5DF2\u635F\u574F`
  );
}
function materializeAesTarget(entry, metadata, raw) {
  const encryptedPayloadEnd = raw.length - AES_AUTH_CODE_LENGTH;
  return {
    kind: "winzipAes",
    entryName: entry.filename,
    aesStrength: metadata.aesStrength,
    compressionMethod: metadata.compressionMethod,
    salt: raw.slice(0, metadata.saltLength),
    pwdVerify: raw.slice(metadata.saltLength, metadata.saltLength + AES_PASSWORD_VERIFY_LENGTH),
    encryptedData: raw.slice(metadata.saltLength + AES_PASSWORD_VERIFY_LENGTH, encryptedPayloadEnd),
    authCode: raw.slice(encryptedPayloadEnd)
  };
}
function materializeZipCryptoTarget(entry, metadata, raw) {
  return {
    kind: "zipCrypto",
    entryName: entry.filename,
    compressionMethod: metadata.compressionMethod,
    compressedSize: metadata.compressedSize,
    uncompressedSize: metadata.uncompressedSize,
    crc32: metadata.crc32,
    checkByte: metadata.checkByte,
    usesModTimeCheck: metadata.usesModTimeCheck,
    dosModTime: metadata.dosModTime,
    encryptedData: raw.slice()
  };
}
function materializeTarget(context, raw) {
  if (!context.target) return null;
  return context.target.kind === "winzipAes" ? materializeAesTarget(context.entry, context.target, raw) : materializeZipCryptoTarget(context.entry, context.target, raw);
}
async function inspectZip(blob) {
  const reader = new ZipReader(new BlobReader(blob));
  try {
    const entries = await reader.getEntries();
    const files = entries.filter((entry) => !entry.directory);
    const directories = entries.length - files.length;
    if (files.length === 0) return emptyInspection(0, directories);
    const contexts = [];
    for (const entry of files) {
      contexts.push(await parseEntry(entry, blob));
    }
    const kinds = /* @__PURE__ */ new Set();
    let encryptedEntries = 0;
    for (const context of contexts) {
      kinds.add(context.kind);
      if (context.kind !== "none") encryptedEntries += 1;
    }
    const encryption = ENCRYPTION_ORDER.filter((kind) => kinds.has(kind)).map(
      (kind) => ENCRYPTION_LABELS[kind]
    );
    const usableContexts = contexts.filter((context) => context.target !== null).sort(compareTargetContexts);
    const chosen = usableContexts[0];
    let chosenTarget = null;
    if (chosen?.target && chosen.browserCrackabilityReason === void 0) {
      const payload = await readEntryPayload(
        blob,
        chosen.local.dataOffset,
        chosen.target.compressedSize,
        chosen.entry.filename
      );
      chosenTarget = materializeTarget(chosen, payload);
    }
    let hash = null;
    if (chosenTarget?.kind === "winzipAes" && chosen) {
      hash = makeAesHash(chosenTarget, chosen.entry.uncompressedSize);
    } else if (chosenTarget?.kind === "zipCrypto" && chosen) {
      hash = makeZipCryptoHash(
        chosenTarget,
        chosen.local.versionNeeded & 255,
        chosen.entry.offset
      );
    }
    const encryptedContexts = contexts.filter((context) => context.kind !== "none");
    const primaryEncryption = chosen?.kind ?? (encryptedContexts.some((context) => context.kind === "unknown") ? "unknown" : encryptedContexts[0]?.kind ?? "none");
    const browserReason = chosen?.browserCrackabilityReason;
    let unrecoverableReason;
    if (!chosen) {
      if (encryptedContexts.length === 0) {
        unrecoverableReason = "\u8BE5 ZIP \u672A\u4F7F\u7528\u5BC6\u7801\u52A0\u5BC6\uFF0C\u65E0\u9700\u8FDB\u884C\u5BC6\u7801\u627E\u56DE\u3002";
      } else if (encryptedContexts.some((context) => context.kind === "unknown")) {
        unrecoverableReason = "\u68C0\u6D4B\u5230\u5F3A\u52A0\u5BC6\u3001\u52A0\u5BC6\u4E2D\u592E\u76EE\u5F55\u6216\u65E0\u6CD5\u8BC6\u522B\u7684\u52A0\u5BC6\u65B9\u5F0F\u3002v0.1 \u4EC5\u652F\u6301 ZipCrypto \u4E0E WinZip AES\u3002";
      } else if (encryptedContexts.every((context) => !context.target)) {
        unrecoverableReason = "\u52A0\u5BC6\u6761\u76EE\u4F7F\u7528\u4E86 v0.1 \u4E0D\u652F\u6301\u7684\u538B\u7F29\u65B9\u5F0F\u6216\u5173\u952E\u5143\u6570\u636E\u7F3A\u5931\uFF1BZipCrypto \u76EE\u524D\u652F\u6301 Store \u4E0E Deflate\u3002";
      } else {
        unrecoverableReason = "\u6CA1\u6709\u627E\u5230\u7ED3\u6784\u5B8C\u6574\u3001\u53EF\u7528\u4E8E\u5BC6\u7801\u627E\u56DE\u7684\u52A0\u5BC6\u6761\u76EE\u3002";
      }
    } else if (browserReason) {
      unrecoverableReason = browserReason;
    } else if (!hash || !chosenTarget) {
      unrecoverableReason = "\u6CA1\u6709\u627E\u5230\u7ED3\u6784\u5B8C\u6574\u3001\u53EF\u7528\u4E8E\u5BC6\u7801\u627E\u56DE\u7684\u52A0\u5BC6\u6761\u76EE\u3002";
    }
    return {
      entries: files.length,
      directories,
      encryptedEntries,
      encryption,
      primaryEncryption,
      primaryEncryptionLabel: ENCRYPTION_LABELS[primaryEncryption],
      hash,
      crackable: hash !== null && chosenTarget !== null && !browserReason,
      unrecoverableReason
    };
  } catch (error) {
    if (isEncryptedCentralDirectoryError(error)) return encryptedCentralDirectoryInspection();
    if (error instanceof ZipInspectionError) throw error;
    throw toInspectionError(error);
  } finally {
    await reader.close().catch(() => void 0);
  }
}

// src/core/archive.ts
var ArchiveInspectionError = class extends Error {
  constructor(message) {
    super(message);
    this.name = "ArchiveInspectionError";
  }
};
var RAR5 = [82, 97, 114, 33, 26, 7, 1, 0];
var RAR4 = [82, 97, 114, 33, 26, 7, 0];
var SEVENZ = [55, 122, 188, 175, 39, 28];
function ext(name) {
  return name.toLowerCase().match(/\.[^.]+$/)?.[0] ?? "";
}
function isZipMagic(head) {
  return head.length >= 4 && head[0] === 80 && head[1] === 75 && [3, 5, 7].includes(head[2]) && [4, 6, 8].includes(head[3]);
}
async function inspectArchive(blob, fileName) {
  let head = new Uint8Array();
  if (blob.size > 0) head = new Uint8Array(await blob.slice(0, Math.min(8, blob.size)).arrayBuffer());
  const extension = ext(fileName);
  try {
    if (isZipMagic(head) || extension === ".zip") {
      const result = await inspectZip(blob);
      return { ...result, archiveFormat: "zip" };
    }
    if (SEVENZ.every((b2, i2) => head[i2] === b2) || extension === ".7z") return inspectSevenZip(blob);
    if (RAR5.every((b2, i2) => head[i2] === b2) || extension === ".rar") return inspectRar5(blob);
    if (RAR4.every((b2, i2) => head[i2] === b2)) throw new ArchiveInspectionError("\u6682\u4E0D\u652F\u6301\u65E7\u7248 RAR3/RAR4 \u683C\u5F0F\uFF0C\u5F53\u524D\u4EC5\u652F\u6301 RAR5\u3002");
    throw new ArchiveInspectionError("\u6682\u4E0D\u652F\u6301\u8BE5\u538B\u7F29\u5305\u683C\u5F0F\uFF1B\u5F53\u524D\u652F\u6301 ZIP\u3001RAR5 \u4E0E 7z\u3002");
  } catch (error) {
    if (error instanceof ZipInspectionError || error instanceof Rar5InspectionError || error instanceof SevenZipInspectionError || error instanceof ArchiveInspectionError) {
      throw error instanceof ArchiveInspectionError ? error : new ArchiveInspectionError(error.message);
    }
    throw new ArchiveInspectionError(error instanceof Error ? error.message : "\u65E0\u6CD5\u68C0\u67E5\u8BE5\u538B\u7F29\u5305\u3002");
  }
}

// src/core/crack/rar5.ts
var encoder = new TextEncoder();
function rar5PasswordCheckMaterial(derived32) {
  const out = new Uint8Array(8);
  for (let i2 = 0; i2 < 32; i2 += 1) out[i2 % 8] ^= derived32[i2];
  return out;
}
function equal(a, b2) {
  if (a.length !== b2.length) return false;
  let diff = 0;
  for (let i2 = 0; i2 < a.length; i2 += 1) diff |= a[i2] ^ b2[i2];
  return diff === 0;
}
async function rar5Pbkdf2(password, target) {
  if (target.kdfCount < 1 || target.kdfCount > 20) throw new Error("RAR5 KDF \u8FED\u4EE3\u6307\u6570\u65E0\u6548\u6216\u8D85\u8FC7\u6D4F\u89C8\u5668\u5B89\u5168\u4E0A\u9650 20\u3002");
  return pbkdf2HmacSha256(encoder.encode(password), target.salt, (1 << target.kdfCount) + 32, 32);
}
async function verifyRar5Candidate(target, password) {
  if (!target.hasPswCheck || target.pswCheck.length !== 8 || target.pswCheck.every((byte) => byte === 0) || target.kdfCount < 1 || target.kdfCount > 20) return false;
  const derived = await rar5Pbkdf2(password, target);
  return equal(rar5PasswordCheckMaterial(derived), target.pswCheck);
}

// src/core/crack/aes.ts
var SBOX = new Uint8Array([
  99,
  124,
  119,
  123,
  242,
  107,
  111,
  197,
  48,
  1,
  103,
  43,
  254,
  215,
  171,
  118,
  202,
  130,
  201,
  125,
  250,
  89,
  71,
  240,
  173,
  212,
  162,
  175,
  156,
  164,
  114,
  192,
  183,
  253,
  147,
  38,
  54,
  63,
  247,
  204,
  52,
  165,
  229,
  241,
  113,
  216,
  49,
  21,
  4,
  199,
  35,
  195,
  24,
  150,
  5,
  154,
  7,
  18,
  128,
  226,
  235,
  39,
  178,
  117,
  9,
  131,
  44,
  26,
  27,
  110,
  90,
  160,
  82,
  59,
  214,
  179,
  41,
  227,
  47,
  132,
  83,
  209,
  0,
  237,
  32,
  252,
  177,
  91,
  106,
  203,
  190,
  57,
  74,
  76,
  88,
  207,
  208,
  239,
  170,
  251,
  67,
  77,
  51,
  133,
  69,
  249,
  2,
  127,
  80,
  60,
  159,
  168,
  81,
  163,
  64,
  143,
  146,
  157,
  56,
  245,
  188,
  182,
  218,
  33,
  16,
  255,
  243,
  210,
  205,
  12,
  19,
  236,
  95,
  151,
  68,
  23,
  196,
  167,
  126,
  61,
  100,
  93,
  25,
  115,
  96,
  129,
  79,
  220,
  34,
  42,
  144,
  136,
  70,
  238,
  184,
  20,
  222,
  94,
  11,
  219,
  224,
  50,
  58,
  10,
  73,
  6,
  36,
  92,
  194,
  211,
  172,
  98,
  145,
  149,
  228,
  121,
  231,
  200,
  55,
  109,
  141,
  213,
  78,
  169,
  108,
  86,
  244,
  234,
  101,
  122,
  174,
  8,
  186,
  120,
  37,
  46,
  28,
  166,
  180,
  198,
  232,
  221,
  116,
  31,
  75,
  189,
  139,
  138,
  112,
  62,
  181,
  102,
  72,
  3,
  246,
  14,
  97,
  53,
  87,
  185,
  134,
  193,
  29,
  158,
  225,
  248,
  152,
  17,
  105,
  217,
  142,
  148,
  155,
  30,
  135,
  233,
  206,
  85,
  40,
  223,
  140,
  161,
  137,
  13,
  191,
  230,
  66,
  104,
  65,
  153,
  45,
  15,
  176,
  84,
  187,
  22
]);
var INV_SBOX = new Uint8Array([
  82,
  9,
  106,
  213,
  48,
  54,
  165,
  56,
  191,
  64,
  163,
  158,
  129,
  243,
  215,
  251,
  124,
  227,
  57,
  130,
  155,
  47,
  255,
  135,
  52,
  142,
  67,
  68,
  196,
  222,
  233,
  203,
  84,
  123,
  148,
  50,
  166,
  194,
  35,
  61,
  238,
  76,
  149,
  11,
  66,
  250,
  195,
  78,
  8,
  46,
  161,
  102,
  40,
  217,
  36,
  178,
  118,
  91,
  162,
  73,
  109,
  139,
  209,
  37,
  114,
  248,
  246,
  100,
  134,
  104,
  152,
  22,
  212,
  164,
  92,
  204,
  93,
  101,
  182,
  146,
  108,
  112,
  72,
  80,
  253,
  237,
  185,
  218,
  94,
  21,
  70,
  87,
  167,
  141,
  157,
  132,
  144,
  216,
  171,
  0,
  140,
  188,
  211,
  10,
  247,
  228,
  88,
  5,
  184,
  179,
  69,
  6,
  208,
  44,
  30,
  143,
  202,
  63,
  15,
  2,
  193,
  175,
  189,
  3,
  1,
  19,
  138,
  107,
  58,
  145,
  17,
  65,
  79,
  103,
  220,
  234,
  151,
  242,
  207,
  206,
  240,
  180,
  230,
  115,
  150,
  172,
  116,
  34,
  231,
  173,
  53,
  133,
  226,
  249,
  55,
  232,
  28,
  117,
  223,
  110,
  71,
  241,
  26,
  113,
  29,
  41,
  197,
  137,
  111,
  183,
  98,
  14,
  170,
  24,
  190,
  27,
  252,
  86,
  62,
  75,
  198,
  210,
  121,
  32,
  154,
  219,
  192,
  254,
  120,
  205,
  90,
  244,
  31,
  221,
  168,
  51,
  136,
  7,
  199,
  49,
  177,
  18,
  16,
  89,
  39,
  128,
  236,
  95,
  96,
  81,
  127,
  169,
  25,
  181,
  74,
  13,
  45,
  229,
  122,
  159,
  147,
  201,
  156,
  239,
  160,
  224,
  59,
  77,
  174,
  42,
  245,
  176,
  200,
  235,
  187,
  60,
  131,
  83,
  153,
  97,
  23,
  43,
  4,
  126,
  186,
  119,
  214,
  38,
  225,
  105,
  20,
  99,
  85,
  33,
  12,
  125
]);
var RCON = [0, 1, 2, 4, 8, 16, 32, 64, 128, 27, 54];
function xtime(x2) {
  return (x2 << 1 ^ (x2 & 128 ? 27 : 0)) & 255;
}
function mul(x2, y) {
  let out = 0;
  while (y) {
    if (y & 1) out ^= x2;
    x2 = xtime(x2);
    y >>>= 1;
  }
  return out;
}
var Aes256 = class {
  roundKeys = new Uint8Array(240);
  constructor(key) {
    if (key.length !== 32) throw new Error("AES-256 key must be 32 bytes");
    this.roundKeys.set(key);
    let bytesGenerated = 32;
    let rcon = 1;
    const t3 = new Uint8Array(4);
    while (bytesGenerated < 240) {
      t3.set(this.roundKeys.subarray(bytesGenerated - 4, bytesGenerated));
      if (bytesGenerated % 32 === 0) {
        const first = t3[0];
        t3[0] = SBOX[t3[1]] ^ RCON[rcon++];
        t3[1] = SBOX[t3[2]];
        t3[2] = SBOX[t3[3]];
        t3[3] = SBOX[first];
      } else if (bytesGenerated % 32 === 16) {
        for (let i2 = 0; i2 < 4; i2 += 1) t3[i2] = SBOX[t3[i2]];
      }
      for (let i2 = 0; i2 < 4; i2 += 1) {
        this.roundKeys[bytesGenerated] = this.roundKeys[bytesGenerated - 32] ^ t3[i2];
        bytesGenerated += 1;
      }
    }
  }
  decryptBlock(input, output, offset = 0) {
    const s2 = new Uint8Array(16);
    s2.set(input.subarray(offset, offset + 16));
    this.addRoundKey(s2, 14);
    for (let round = 13; round >= 1; round -= 1) {
      invShiftRows(s2);
      invSubBytes(s2);
      this.addRoundKey(s2, round);
      invMixColumns(s2);
    }
    invShiftRows(s2);
    invSubBytes(s2);
    this.addRoundKey(s2, 0);
    output.set(s2, offset);
  }
  addRoundKey(s2, round) {
    const start = round * 16;
    for (let i2 = 0; i2 < 16; i2 += 1) s2[i2] ^= this.roundKeys[start + i2];
  }
};
function invSubBytes(s2) {
  for (let i2 = 0; i2 < 16; i2 += 1) s2[i2] = INV_SBOX[s2[i2]];
}
function invShiftRows(s2) {
  let t3 = s2[1];
  s2[1] = s2[13];
  s2[13] = s2[9];
  s2[9] = s2[5];
  s2[5] = t3;
  t3 = s2[2];
  s2[2] = s2[10];
  s2[10] = t3;
  t3 = s2[6];
  s2[6] = s2[14];
  s2[14] = t3;
  t3 = s2[3];
  s2[3] = s2[7];
  s2[7] = s2[11];
  s2[11] = s2[15];
  s2[15] = t3;
}
function invMixColumns(s2) {
  for (let c = 0; c < 4; c += 1) {
    const i2 = c * 4;
    const a0 = s2[i2], a1 = s2[i2 + 1], a2 = s2[i2 + 2], a3 = s2[i2 + 3];
    s2[i2] = mul(a0, 14) ^ mul(a1, 11) ^ mul(a2, 13) ^ mul(a3, 9);
    s2[i2 + 1] = mul(a0, 9) ^ mul(a1, 14) ^ mul(a2, 11) ^ mul(a3, 13);
    s2[i2 + 2] = mul(a0, 13) ^ mul(a1, 9) ^ mul(a2, 14) ^ mul(a3, 11);
    s2[i2 + 3] = mul(a0, 11) ^ mul(a1, 13) ^ mul(a2, 9) ^ mul(a3, 14);
  }
}
function decryptAes256CbcNoPadding(key, iv, data) {
  if (data.length % 16 !== 0) throw new Error("AES-CBC \u5BC6\u6587\u957F\u5EA6\u4E0D\u662F 16 \u7684\u500D\u6570");
  if (iv.length !== 16) throw new Error("AES-CBC IV \u5FC5\u987B\u662F 16 \u5B57\u8282");
  const cipher = new Aes256(key);
  const out = new Uint8Array(data.length);
  const previous = new Uint8Array(iv);
  const block = new Uint8Array(16);
  for (let offset = 0; offset < data.length; offset += 16) {
    const encrypted = data.subarray(offset, offset + 16);
    cipher.decryptBlock(encrypted, block);
    for (let i2 = 0; i2 < 16; i2 += 1) {
      out[offset + i2] = block[i2] ^ previous[i2];
      previous[i2] = encrypted[i2];
    }
  }
  return out;
}

// src/core/crack/sevenZip.ts
var SEVENZIP_VERIFY_MAX_ENCRYPTED_BYTES = 16 * 1024 * 1024;
var SEVENZIP_VERIFY_MAX_OUTPUT_BYTES = 16 * 1024 * 1024;
function utf16le(password) {
  const out = new Uint8Array(password.length * 2);
  for (let i2 = 0; i2 < password.length; i2 += 1) {
    const code = password.charCodeAt(i2);
    out[i2 * 2] = code & 255;
    out[i2 * 2 + 1] = code >>> 8;
  }
  return out;
}
function sevenZipKey(password, salt, numCyclesPower) {
  const passwordBytes = utf16le(password);
  if (numCyclesPower === 63) {
    const key = new Uint8Array(32);
    key.set(salt.subarray(0, Math.min(32, salt.length)));
    let offset = Math.min(32, salt.length);
    key.set(passwordBytes.subarray(0, 32 - offset), offset);
    return key;
  }
  if (numCyclesPower > 24) throw new Error("7z KDF \u8FED\u4EE3\u6307\u6570\u8D85\u8FC7\u672C\u5730\u9A8C\u8BC1\u5B89\u5168\u4E0A\u9650\u3002");
  const rounds = 1 << numCyclesPower;
  const item = new Uint8Array(salt.length + passwordBytes.length + 8);
  item.set(salt);
  item.set(passwordBytes, salt.length);
  const counterAt = salt.length + passwordBytes.length;
  const sha = new Sha256();
  for (let counter = 0; counter < rounds; counter += 1) {
    item[counterAt] = counter & 255;
    item[counterAt + 1] = counter >>> 8 & 255;
    item[counterAt + 2] = counter >>> 16 & 255;
    item[counterAt + 3] = counter >>> 24 & 255;
    sha.update(item);
  }
  return sha.digest();
}
function inflatePrefixBounded(input, prefixSize) {
  if (prefixSize > SEVENZIP_VERIFY_MAX_OUTPUT_BYTES) throw new Error("Deflate \u8F93\u51FA\u8D85\u8FC7\u5B89\u5168\u4E0A\u9650");
  const out = new Uint8Array(prefixSize);
  let stored = 0;
  let produced = 0;
  let failed = false;
  const inflate = new Inflate((chunk) => {
    produced += chunk.length;
    const needed = prefixSize - stored;
    if (needed > 0) {
      const kept = chunk.subarray(0, Math.min(needed, chunk.length));
      out.set(kept, stored);
      stored += kept.length;
    }
  });
  try {
    const inputChunkSize = 64 * 1024;
    for (let offset = 0; offset < input.length && produced < prefixSize; offset += inputChunkSize) {
      const end = Math.min(input.length, offset + inputChunkSize);
      inflate.push(input.subarray(offset, end), end === input.length);
    }
    if (input.length === 0) inflate.push(new Uint8Array(), true);
  } catch {
    failed = true;
  }
  if (failed || produced < prefixSize || stored !== prefixSize) throw new Error("Deflate \u89E3\u538B\u5931\u8D25\u6216\u5927\u5C0F\u4E0D\u7B26");
  return out;
}
function substreamOffset(target) {
  return target.substreamOffset ?? 0;
}
function folderUnpackedPrefixSize(target) {
  return target.folderUnpackedPrefixSize ?? substreamOffset(target) + target.uncompressedSize;
}
function folderOutputSize2(target) {
  return target.folderUncompressedSize ?? folderUnpackedPrefixSize(target);
}
function validSubstreamGeometry(target) {
  const offset = substreamOffset(target);
  const prefix = folderUnpackedPrefixSize(target);
  return Number.isSafeInteger(offset) && offset >= 0 && Number.isSafeInteger(prefix) && prefix === offset + target.uncompressedSize && prefix <= folderOutputSize2(target);
}
function decompress(target, packed) {
  const prefixSize = folderUnpackedPrefixSize(target);
  if (target.innerCodec === "copy" || target.innerCodec === "none") {
    if (packed.length < prefixSize) throw new Error("Copy \u6D41\u5927\u5C0F\u4E0D\u7B26");
    return packed.slice(0, prefixSize);
  }
  if (target.innerCodec === "lzma") return decodeLzma1Prefix(packed, target.innerCodecProps ?? new Uint8Array(), prefixSize, folderOutputSize2(target), LZMA_BROWSER_MAX_OUTPUT_BYTES);
  if (target.innerCodec === "lzma2") return decodeLzma2Prefix(packed, target.innerCodecProps ?? new Uint8Array(), prefixSize, LZMA_BROWSER_MAX_OUTPUT_BYTES);
  if (target.innerCodec === "deflate") return inflatePrefixBounded(packed, prefixSize);
  throw new Error("\u4E0D\u652F\u6301\u7684 7z \u5185\u5C42\u538B\u7F29\u7F16\u7801\u3002");
}
async function verifySevenZipCandidate(target, password) {
  try {
    if (target.encryptedData.length === 0 || target.unpackedSize === 0 || target.uncompressedSize === 0) return false;
    if (target.crc32 === null && target.decryptedCrc32 == null) return false;
    if (target.encryptedData.length > SEVENZIP_VERIFY_MAX_ENCRYPTED_BYTES) return false;
    if (!validSubstreamGeometry(target)) return false;
    const prefixSize = folderUnpackedPrefixSize(target);
    if (prefixSize > SEVENZIP_VERIFY_MAX_OUTPUT_BYTES) return false;
    if (target.numCyclesPower > 22 && target.numCyclesPower !== 63) return false;
    if (target.encryptedData.length % 16 !== 0 || target.unpackedSize > target.encryptedData.length) return false;
    const key = sevenZipKey(password, target.salt, target.numCyclesPower);
    const decryptedPadded = decryptAes256CbcNoPadding(key, target.iv, target.encryptedData);
    const packed = decryptedPadded.subarray(0, target.unpackedSize);
    if (target.decryptedCrc32 != null && crc32(packed) !== target.decryptedCrc32 >>> 0) return false;
    const plain = decompress(target, packed);
    if (plain.length !== prefixSize) return false;
    const offset = substreamOffset(target);
    if (target.crc32 !== null && crc32(plain.subarray(offset, offset + target.uncompressedSize)) !== target.crc32 >>> 0) return false;
    if (target.headerEncrypted && !validateDecryptedSevenZipHeader(plain)) return false;
    return true;
  } catch {
    return false;
  }
}

// src/core/crack/winzipAes.ts
var PBKDF2_ITERATIONS2 = 1e3;
var SHA1_BLOCK_SIZE = 64;
var HMAC_STREAM_CHUNK_SIZE = 64 * 1024;
var WINZIP_AES_VERIFY_MAX_ENCRYPTED_PAYLOAD_BYTES = 64 * 1024 * 1024;
var encoder2 = new TextEncoder();
function rotateLeft(value, bits3) {
  return (value << bits3 | value >>> 32 - bits3) >>> 0;
}
function writeSha1Digest(state) {
  const digest = new Uint8Array(20);
  const out = new DataView(digest.buffer);
  for (let index = 0; index < 5; index += 1) out.setUint32(index * 4, state[index], false);
  return digest;
}
var Sha1Digest = class {
  state = [1732584193, 4023233417, 2562383102, 271733878, 3285377520];
  pending = new Uint8Array(SHA1_BLOCK_SIZE);
  pendingLength = 0;
  totalBytes = 0;
  update(message) {
    this.totalBytes += message.length;
    let offset = 0;
    if (this.pendingLength > 0) {
      const needed = SHA1_BLOCK_SIZE - this.pendingLength;
      const copied = Math.min(needed, message.length);
      this.pending.set(message.slice(0, copied), this.pendingLength);
      this.pendingLength += copied;
      offset += copied;
      if (this.pendingLength === SHA1_BLOCK_SIZE) {
        this.compress(this.pending, 0);
        this.pendingLength = 0;
      }
    }
    while (offset + SHA1_BLOCK_SIZE <= message.length) {
      this.compress(message, offset);
      offset += SHA1_BLOCK_SIZE;
    }
    if (offset < message.length) {
      const rest = message.length - offset;
      this.pending.set(message.slice(offset), 0);
      this.pendingLength = rest;
    }
  }
  digest() {
    const bitLengthLow = this.totalBytes << 3 >>> 0;
    const bitLengthHigh = Math.floor(this.totalBytes / 536870912) >>> 0;
    const finalLength = this.pendingLength < 56 ? SHA1_BLOCK_SIZE : SHA1_BLOCK_SIZE * 2;
    const finalBlocks = new Uint8Array(finalLength);
    finalBlocks.set(this.pending.slice(0, this.pendingLength));
    finalBlocks[this.pendingLength] = 128;
    const view = new DataView(finalBlocks.buffer);
    view.setUint32(finalLength - 4, bitLengthLow, false);
    view.setUint32(finalLength - 8, bitLengthHigh, false);
    for (let offset = 0; offset < finalLength; offset += SHA1_BLOCK_SIZE) {
      this.compress(finalBlocks, offset);
    }
    return writeSha1Digest(this.state);
  }
  compress(block, blockOffset) {
    const words = new Uint32Array(80);
    for (let index = 0; index < 16; index += 1) {
      const at = blockOffset + index * 4;
      words[index] = (block[at] << 24 | block[at + 1] << 16 | block[at + 2] << 8 | block[at + 3]) >>> 0;
    }
    for (let index = 16; index < 80; index += 1) {
      words[index] = rotateLeft(words[index - 3] ^ words[index - 8] ^ words[index - 14] ^ words[index - 16], 1);
    }
    let [h0, h1, h2, h3, h4] = this.state;
    let a = h0;
    let b2 = h1;
    let c = h2;
    let d = h3;
    let e3 = h4;
    for (let index = 0; index < 80; index += 1) {
      let f2;
      let k;
      if (index < 20) {
        f2 = b2 & c | ~b2 & d;
        k = 1518500249;
      } else if (index < 40) {
        f2 = b2 ^ c ^ d;
        k = 1859775393;
      } else if (index < 60) {
        f2 = b2 & c | b2 & d | c & d;
        k = 2400959708;
      } else {
        f2 = b2 ^ c ^ d;
        k = 3395469782;
      }
      const temp = rotateLeft(a, 5) + f2 + e3 + k + words[index] >>> 0;
      e3 = d;
      d = c;
      c = rotateLeft(b2, 30);
      b2 = a;
      a = temp;
    }
    h0 = h0 + a >>> 0;
    h1 = h1 + b2 >>> 0;
    h2 = h2 + c >>> 0;
    h3 = h3 + d >>> 0;
    h4 = h4 + e3 >>> 0;
    this.state = [h0, h1, h2, h3, h4];
  }
};
function sha1Bytes(message) {
  const digest = new Sha1Digest();
  digest.update(message);
  return digest.digest();
}
var HmacSha1Stream = class {
  inner = new Sha1Digest();
  outerPrefix = new Uint8Array(SHA1_BLOCK_SIZE);
  constructor(key) {
    let effectiveKey = key;
    if (effectiveKey.length > SHA1_BLOCK_SIZE) effectiveKey = sha1Bytes(effectiveKey);
    const paddedKey = new Uint8Array(SHA1_BLOCK_SIZE);
    paddedKey.set(effectiveKey);
    const innerPrefix = new Uint8Array(SHA1_BLOCK_SIZE);
    for (let index = 0; index < SHA1_BLOCK_SIZE; index += 1) {
      innerPrefix[index] = paddedKey[index] ^ 54;
      this.outerPrefix[index] = paddedKey[index] ^ 92;
    }
    this.inner.update(innerPrefix);
  }
  update(message) {
    this.inner.update(message);
  }
  digest() {
    const innerDigest = this.inner.digest();
    const outer = new Sha1Digest();
    outer.update(this.outerPrefix);
    outer.update(innerDigest);
    return outer.digest();
  }
};
function hmacSha1Pure(key, message) {
  const hmac = new HmacSha1Stream(key);
  hmac.update(message);
  return hmac.digest();
}
function hmacSha1PureStreaming(key, message) {
  const hmac = new HmacSha1Stream(key);
  for (let offset = 0; offset < message.length; offset += HMAC_STREAM_CHUNK_SIZE) {
    hmac.update(message.subarray(offset, offset + HMAC_STREAM_CHUNK_SIZE));
  }
  return hmac.digest();
}
function pbkdf2HmacSha1Pure(password, salt, iterations, derivedLength) {
  const blockCount = Math.ceil(derivedLength / 20);
  const derived = new Uint8Array(blockCount * 20);
  const blockSalt = new Uint8Array(salt.length + 4);
  blockSalt.set(salt);
  for (let block = 1; block <= blockCount; block += 1) {
    new DataView(blockSalt.buffer).setUint32(salt.length, block, false);
    let u = hmacSha1Pure(password, blockSalt);
    const result = u.slice();
    for (let iteration = 1; iteration < iterations; iteration += 1) {
      u = hmacSha1Pure(password, u);
      for (let index = 0; index < 20; index += 1) result[index] ^= u[index];
    }
    derived.set(result, (block - 1) * 20);
  }
  return derived.slice(0, derivedLength);
}
function exactArrayBuffer2(data) {
  return data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength);
}
function webCrypto() {
  return typeof globalThis.crypto !== "undefined" && globalThis.crypto.subtle ? globalThis.crypto : null;
}
async function pbkdf2HmacSha1(password, salt, iterations, derivedLength) {
  const cryptoApi = webCrypto();
  if (!cryptoApi) return pbkdf2HmacSha1Pure(password, salt, iterations, derivedLength);
  try {
    const key = await cryptoApi.subtle.importKey("raw", exactArrayBuffer2(password), "PBKDF2", false, [
      "deriveBits"
    ]);
    const bits3 = await cryptoApi.subtle.deriveBits(
      {
        name: "PBKDF2",
        hash: "SHA-1",
        salt: exactArrayBuffer2(salt),
        iterations
      },
      key,
      derivedLength * 8
    );
    return new Uint8Array(bits3);
  } catch {
    return pbkdf2HmacSha1Pure(password, salt, iterations, derivedLength);
  }
}
function bytesEqual(a, b2) {
  if (a.length !== b2.length) return false;
  let difference = 0;
  for (let index = 0; index < a.length; index += 1) difference |= a[index] ^ b2[index];
  return difference === 0;
}
async function verifyWinZipAesCandidate(target, password) {
  if (target.encryptedData.length > WINZIP_AES_VERIFY_MAX_ENCRYPTED_PAYLOAD_BYTES) return false;
  const keyLength = 8 * (target.aesStrength + 1);
  const derivedLength = keyLength * 2 + 2;
  const derived = await pbkdf2HmacSha1(
    encoder2.encode(password),
    target.salt,
    PBKDF2_ITERATIONS2,
    derivedLength
  );
  const verification = derived.slice(keyLength * 2, keyLength * 2 + 2);
  if (!bytesEqual(verification, target.pwdVerify)) return false;
  const authenticationKey = derived.slice(keyLength, keyLength * 2);
  const authentication = hmacSha1PureStreaming(authenticationKey, target.encryptedData);
  return bytesEqual(authentication.slice(0, target.authCode.length), target.authCode);
}

// src/core/crack/zipCrypto.ts
var STREAM_CHUNK_SIZE = 64 * 1024;
var ZIPCRYPTO_VERIFY_MAX_ENCRYPTED_PAYLOAD_BYTES = 32 * 1024 * 1024;
var ZIPCRYPTO_VERIFY_MAX_UNCOMPRESSED_BYTES = 64 * 1024 * 1024;
function finalizeCrc32(internalState) {
  return (internalState ^ 4294967295) >>> 0;
}
function createKeys3(password) {
  const keys = [305419896, 591751049, 878082192];
  for (const byte of password) updateKeys2(keys, byte);
  return keys;
}
function updateKeys2(keys, plainByte) {
  keys[0] = crc32UpdateByte(keys[0], plainByte);
  keys[1] = keys[1] + (keys[0] & 255) >>> 0;
  keys[1] = Math.imul(keys[1], 134775813) + 1 >>> 0;
  keys[2] = crc32UpdateByte(keys[2], keys[1] >>> 24 & 255);
}
function decryptByte(keys) {
  const temp = (keys[2] | 2) >>> 0;
  return Math.imul(temp, temp ^ 1) >>> 8 & 255;
}
function createDecryptor(password) {
  return { keys: createKeys3(new TextEncoder().encode(password)) };
}
function decryptChunk(decryptor, encrypted) {
  const plain = new Uint8Array(encrypted.length);
  for (let index = 0; index < encrypted.length; index += 1) {
    const plainByte = encrypted[index] ^ decryptByte(decryptor.keys);
    plain[index] = plainByte;
    updateKeys2(decryptor.keys, plainByte);
  }
  return plain;
}
var InflatedSizeLimitError = class extends Error {
  constructor() {
    super("inflated payload exceeds declared size");
    this.name = "InflatedSizeLimitError";
  }
};
function encryptedPayload(target) {
  return target.encryptedData.subarray(12);
}
function verifyStoredPayload(decryptor, payload, target) {
  if (payload.length !== target.uncompressedSize) return false;
  let crcState = 4294967295;
  for (let offset = 0; offset < payload.length; offset += STREAM_CHUNK_SIZE) {
    const plainChunk = decryptChunk(decryptor, payload.slice(offset, offset + STREAM_CHUNK_SIZE));
    crcState = crc32UpdateBytes(crcState, plainChunk);
  }
  return finalizeCrc32(crcState) === target.crc32 >>> 0;
}
function verifyDeflatePayload(decryptor, payload, target) {
  if (payload.length === 0) {
    return target.uncompressedSize === 0 && target.crc32 >>> 0 === 0;
  }
  let emittedBytes = 0;
  let crcState = 4294967295;
  let reachedFinalBlock = false;
  const inflater = new Inflate((chunk, final) => {
    emittedBytes += chunk.length;
    if (emittedBytes > target.uncompressedSize) throw new InflatedSizeLimitError();
    crcState = crc32UpdateBytes(crcState, chunk);
    if (final) reachedFinalBlock = true;
  });
  try {
    for (let offset = 0; offset < payload.length; offset += STREAM_CHUNK_SIZE) {
      const end = Math.min(payload.length, offset + STREAM_CHUNK_SIZE);
      const plainChunk = decryptChunk(decryptor, payload.slice(offset, end));
      inflater.push(plainChunk, end === payload.length);
    }
  } catch {
    return false;
  }
  return reachedFinalBlock && emittedBytes === target.uncompressedSize && finalizeCrc32(crcState) === target.crc32 >>> 0;
}
function verifyZipCryptoCandidate(target, password) {
  if (target.encryptedData.length < 12 || !Number.isSafeInteger(target.uncompressedSize) || target.uncompressedSize < 0 || target.uncompressedSize > ZIPCRYPTO_VERIFY_MAX_UNCOMPRESSED_BYTES) {
    return false;
  }
  const payload = encryptedPayload(target);
  if (payload.length > ZIPCRYPTO_VERIFY_MAX_ENCRYPTED_PAYLOAD_BYTES) return false;
  const decryptor = createDecryptor(password);
  const header = decryptChunk(decryptor, target.encryptedData.slice(0, 12));
  if (header[11] !== target.checkByte) return false;
  if (target.compressionMethod === 0) return verifyStoredPayload(decryptor, payload, target);
  if (target.compressionMethod === 8) return verifyDeflatePayload(decryptor, payload, target);
  return false;
}

// src/core/crack/verify.ts
async function verifyCandidate(target, password) {
  if (target?.kind === "winzipAes") return verifyWinZipAesCandidate(target, password);
  if (target?.kind === "zipCrypto") return verifyZipCryptoCandidate(target, password);
  if (target?.kind === "rar5") return verifyRar5Candidate(target, password);
  if (target?.kind === "sevenZip") return verifySevenZipCandidate(target, password);
  throw new Error("\u78B0\u649E\u76EE\u6807\u7C7B\u578B\u65E0\u6548\u6216\u4E0D\u53D7\u652F\u6301\u3002");
}

// src/core/crack/generators.ts
var DIGITS = "0123456789";
var LOWER = "abcdefghijklmnopqrstuvwxyz";
var UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
var MASK_SYMBOL_CHARSET = " !\"#$%&'()*+,-./:;<=>?@[\\]^_`{|}~";
var PRINTABLE_ASCII_CHARSET = (() => {
  let output = "";
  for (let code = 32; code <= 126; code += 1) output += String.fromCharCode(code);
  return output;
})();
var PREVIEW_COUNT = 12;
var MAX_MASK_LENGTH = 64;
function codePoints(value) {
  return Array.from(value);
}
function uniqueOrdered(value) {
  return Array.from(new Set(codePoints(value))).join("");
}
function maskCharset(token, config2) {
  switch (token) {
    case "d":
      return DIGITS;
    case "l":
      return LOWER;
    case "u":
      return UPPER;
    case "s":
      return MASK_SYMBOL_CHARSET;
    case "a":
      return PRINTABLE_ASCII_CHARSET;
    case "1":
      return config2.custom1;
    case "2":
      return config2.custom2;
    case "3":
      return config2.custom3;
    case "4":
      return config2.custom4;
    default:
      return null;
  }
}
function parseMask(config2) {
  const chars = codePoints(config2.mask);
  const tokens = [];
  let error = null;
  if (chars.length > MAX_MASK_LENGTH) {
    error = `\u63A9\u7801\u957F\u5EA6\u4E0D\u80FD\u8D85\u8FC7 ${MAX_MASK_LENGTH} \u4E2A\u5B57\u7B26\uFF0C\u4EE5\u514D\u751F\u6210\u5931\u63A7\u7684\u5019\u9009\u7A7A\u95F4\u3002`;
  }
  for (let index = 0; index < chars.length; index += 1) {
    const char = chars[index];
    if (char !== "?") {
      tokens.push({ literal: char });
      continue;
    }
    if (index + 1 >= chars.length) {
      error ??= "\u63A9\u7801\u672B\u5C3E\u5B58\u5728\u672A\u5B8C\u6210\u7684 ? \u5360\u4F4D\u7B26\uFF1B\u5982\u9700\u5B57\u9762\u95EE\u53F7\u8BF7\u4F7F\u7528 ??\u3002";
      break;
    }
    const token = chars[++index];
    if (token === "?") {
      tokens.push({ literal: "?" });
      continue;
    }
    const charset = maskCharset(token, config2);
    if (charset === null) {
      error ??= `\u4E0D\u652F\u6301\u7684\u63A9\u7801\u5360\u4F4D\u7B26 ?${token}\uFF1B\u652F\u6301 ?d ?l ?u ?s ?a ?1 ?2 ?3 ?4 \u4EE5\u53CA ??\u3002`;
      continue;
    }
    if (charset === void 0 || codePoints(charset).length === 0) {
      error ??= `\u63A9\u7801\u5F15\u7528\u4E86\u81EA\u5B9A\u4E49\u5B57\u7B26\u96C6 ?${token}\uFF0C\u4F46\u5BF9\u5E94\u5B57\u7B26\u96C6\u4E3A\u7A7A\u3002`;
      continue;
    }
    tokens.push({ charset });
  }
  let keyspace = error ? 0n : 1n;
  for (const token of tokens) keyspace *= BigInt(codePoints(token.charset ?? "x").length);
  if (error) keyspace = 0n;
  return { tokens, keyspace, preview: [...takeStrings(iterateTokens(tokens), PREVIEW_COUNT)], error };
}
function* takeStrings(iterator, count) {
  let yielded = 0;
  for (const value of iterator) {
    if (yielded++ >= count) return;
    yield value;
  }
}
function* iterateTokens(tokens) {
  if (tokens.length === 0) {
    yield "";
    return;
  }
  const positions = tokens.map((token) => codePoints(token.charset ?? token.literal ?? ""));
  const indices = new Uint32Array(positions.length);
  for (; ; ) {
    let output = "";
    for (let index = 0; index < positions.length; index += 1) output += positions[index][indices[index]];
    yield output;
    let position = positions.length - 1;
    while (position >= 0) {
      indices[position] += 1;
      if (indices[position] < positions[position].length) break;
      indices[position] = 0;
      position -= 1;
    }
    if (position < 0) return;
  }
}
function* iterateMask(config2) {
  const analysis = parseMask(config2);
  if (analysis.error) throw new Error(analysis.error);
  yield* iterateTokens(analysis.tokens);
}
function bruteForceCharset(config2) {
  let charset = "";
  if (config2.digits) charset += DIGITS;
  if (config2.lower) charset += LOWER;
  if (config2.upper) charset += UPPER;
  if (config2.symbols) charset += MASK_SYMBOL_CHARSET;
  charset += config2.customChars;
  return uniqueOrdered(charset);
}
function analyzeBruteForce(config2) {
  const charset = bruteForceCharset(config2);
  const charsetChars = codePoints(charset);
  let error = null;
  if (!Number.isInteger(config2.minLength) || !Number.isInteger(config2.maxLength)) {
    error = "\u66B4\u529B\u679A\u4E3E\u957F\u5EA6\u5FC5\u987B\u662F\u6574\u6570\u3002";
  } else if (config2.minLength < 1 || config2.maxLength > 8 || config2.minLength > config2.maxLength) {
    error = "\u66B4\u529B\u679A\u4E3E\u957F\u5EA6\u9700\u6EE1\u8DB3 1 \u2264 \u6700\u5C0F\u957F\u5EA6 \u2264 \u6700\u5927\u957F\u5EA6 \u2264 8\u3002";
  } else if (charsetChars.length === 0) {
    error = "\u66B4\u529B\u679A\u4E3E\u81F3\u5C11\u9700\u8981 1 \u4E2A\u5019\u9009\u5B57\u7B26\u3002";
  }
  return { charset, charsetChars, error };
}
function estimateBruteForce(config2) {
  const analysis = analyzeBruteForce(config2);
  let keyspace = 0n;
  if (!analysis.error) {
    const size = BigInt(analysis.charsetChars.length);
    for (let length = config2.minLength; length <= config2.maxLength; length += 1) {
      keyspace += size ** BigInt(length);
    }
  }
  const preview = [];
  if (!analysis.error) {
    for (let length = config2.minLength; length <= config2.maxLength && preview.length < PREVIEW_COUNT; length += 1) {
      preview.push(...takeStrings(enumerateLength(analysis.charsetChars, length), PREVIEW_COUNT - preview.length));
    }
  }
  return { charset: analysis.charset, charsetSize: analysis.charsetChars.length, keyspace, preview, error: analysis.error };
}
function* enumerateLength(charset, length) {
  if (length === 0) {
    yield "";
    return;
  }
  const indices = new Uint32Array(length);
  for (; ; ) {
    let output = "";
    for (let index = 0; index < length; index += 1) output += charset[indices[index]];
    yield output;
    let position = length - 1;
    while (position >= 0) {
      indices[position] += 1;
      if (indices[position] < charset.length) break;
      indices[position] = 0;
      position -= 1;
    }
    if (position < 0) return;
  }
}
function* iterateBruteForce(config2) {
  const analysis = analyzeBruteForce(config2);
  if (analysis.error) throw new Error(analysis.error);
  for (let length = config2.minLength; length <= config2.maxLength; length += 1) {
    yield* enumerateLength(analysis.charsetChars, length);
  }
}
var RULE_ORDER = [
  "capitalize",
  "upper",
  "lower",
  "reverse",
  "duplicate",
  "appendDigits",
  "appendYears",
  "appendSymbols",
  "leet"
];
var DIGIT_SUFFIXES = ["1", "123", "1234", "666", "888"];
var YEAR_SUFFIXES = ["2020", "2021", "2022", "2023", "2024", "2025", "2026", "99", "00"];
var SYMBOL_SUFFIXES = ["!", "@", "#", "?", "123!"];
function* ruleVariants(base, config2) {
  if (config2.includeOriginal) yield base;
  const enabled = new Set(config2.enabledRules);
  for (const rule of RULE_ORDER) {
    if (!enabled.has(rule)) continue;
    switch (rule) {
      case "capitalize":
        yield base ? base.charAt(0).toUpperCase() + base.slice(1).toLowerCase() : base;
        break;
      case "upper":
        yield base.toUpperCase();
        break;
      case "lower":
        yield base.toLowerCase();
        break;
      case "reverse":
        yield codePoints(base).reverse().join("");
        break;
      case "duplicate":
        yield base + base;
        break;
      case "appendDigits":
        for (const suffix of DIGIT_SUFFIXES) yield base + suffix;
        break;
      case "appendYears":
        for (const suffix of YEAR_SUFFIXES) yield base + suffix;
        break;
      case "appendSymbols":
        for (const suffix of SYMBOL_SUFFIXES) yield base + suffix;
        break;
      case "leet":
        yield base.replace(/a/giu, "4").replace(/e/giu, "3").replace(/i/giu, "1").replace(/o/giu, "0").replace(/s/giu, "5");
        break;
    }
  }
}
function* dedupedRuleVariants(base, config2) {
  const seen = /* @__PURE__ */ new Set();
  for (const candidate of ruleVariants(base, config2)) {
    if (seen.has(candidate)) continue;
    seen.add(candidate);
    yield candidate;
  }
}
var RULES_GLOBAL_DEDUPE_CAP = 2e5;
function acceptGloballyUnique(seen, candidate) {
  if (seen.has(candidate)) return false;
  if (seen.size < RULES_GLOBAL_DEDUPE_CAP) seen.add(candidate);
  return true;
}
function* iterateRules(baseWords, config2) {
  const globalSeen = /* @__PURE__ */ new Set();
  for (const base of baseWords) {
    for (const candidate of dedupedRuleVariants(base, config2)) {
      if (acceptGloballyUnique(globalSeen, candidate)) yield candidate;
    }
  }
}
function estimateRules(baseWords, config2) {
  let estimatedTotal = 0n;
  const globalSeen = /* @__PURE__ */ new Set();
  const previewRows = [];
  for (const base of baseWords) {
    const samples = [];
    let count = 0n;
    for (const candidate of dedupedRuleVariants(base, config2)) {
      if (!acceptGloballyUnique(globalSeen, candidate)) continue;
      count += 1n;
      if (previewRows.length < 3 && samples.length < 6) samples.push(candidate);
    }
    estimatedTotal += count;
    if (previewRows.length < 3 && samples.length > 0) previewRows.push({ base, samples });
  }
  return { estimatedTotal, previewRows };
}
function* iterateAttackCandidates(attack) {
  switch (attack.mode) {
    case "dictionary":
      yield* attack.candidates;
      return;
    case "mask":
      yield* iterateMask(attack.config);
      return;
    case "bruteforce":
      yield* iterateBruteForce(attack.config);
      return;
    case "rules":
      yield* iterateRules(attack.baseWords, attack.config);
      return;
    default:
      throw new Error("\u4E0D\u652F\u6301\u7684\u653B\u51FB\u6A21\u5F0F");
  }
}
function estimateAttackKeyspace(attack) {
  switch (attack.mode) {
    case "dictionary":
      return BigInt(attack.candidates.length);
    case "mask": {
      const analysis = parseMask(attack.config);
      if (analysis.error) throw new Error(analysis.error);
      return analysis.keyspace;
    }
    case "bruteforce": {
      const estimate = estimateBruteForce(attack.config);
      if (estimate.error) throw new Error(estimate.error);
      return estimate.keyspace;
    }
    case "rules":
      return estimateRules(attack.baseWords, attack.config).estimatedTotal;
    default:
      throw new Error("\u4E0D\u652F\u6301\u7684\u653B\u51FB\u6A21\u5F0F");
  }
}

// src/core/crack/hashcatRunner.ts
import { execFile, spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { chmodSync, closeSync, existsSync, mkdirSync, openSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
var MAX_WORDLIST_BYTES = 64 * 1024 * 1024;
var MAX_MASK_LENGTH2 = 64;
var RULE_ORDER2 = [
  "capitalize",
  "upper",
  "lower",
  "reverse",
  "duplicate",
  "appendDigits",
  "appendYears",
  "appendSymbols",
  "leet"
];
function parseHashcatDevices(output) {
  const devices = [];
  const seen = /* @__PURE__ */ new Set();
  const seenIds = /* @__PURE__ */ new Set();
  let sectionDefaultType = null;
  let currentId = null;
  let currentAliasId = null;
  let currentType = null;
  let currentName = null;
  const flush = () => {
    if (currentId !== null && currentName) {
      if (currentAliasId !== null && seenIds.has(currentAliasId)) {
      } else {
        const type = currentType ?? sectionDefaultType ?? inferDeviceType(currentName);
        const dedupeKey = `${currentId}:${type}:${currentName}`;
        if (!seen.has(dedupeKey)) {
          seen.add(dedupeKey);
          seenIds.add(currentId);
          devices.push({ id: currentId, name: currentName, type });
        }
      }
    }
    currentId = null;
    currentAliasId = null;
    currentType = null;
    currentName = null;
  };
  for (const rawLine of output.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) {
      flush();
      continue;
    }
    if (/^(?:CUDA|HIP|Metal)\s+Info:/i.test(line)) {
      flush();
      sectionDefaultType = "gpu";
      continue;
    }
    if (/^OpenCL\s+Info:/i.test(line)) {
      flush();
      sectionDefaultType = null;
      continue;
    }
    if (/^OpenCL\s+Platform\s+ID\b/i.test(line) || /^=+$/.test(line)) {
      flush();
      continue;
    }
    const idMatch = line.match(/^Backend Device ID #(\d+)/i) ?? line.match(/^Device #(\d+)/i);
    if (idMatch) {
      flush();
      currentId = Number.parseInt(idMatch[1], 10);
      const aliasMatch = line.match(/\(Alias:\s*#(\d+)\)/i);
      if (aliasMatch) currentAliasId = Number.parseInt(aliasMatch[1], 10);
      const inlineName = line.match(/^Device #\d+:\s*(.+)$/i);
      if (inlineName) currentName = inlineName[1].trim();
      continue;
    }
    if (currentId === null) continue;
    const typeMatch = line.match(/^Type\.+:\s*(.+)$/i);
    if (typeMatch) {
      const value = typeMatch[1].trim().toLowerCase();
      if (value.includes("gpu")) currentType = "gpu";
      else if (value.includes("cpu")) currentType = "cpu";
      else currentType = "other";
      continue;
    }
    const nameMatch = line.match(/^Name\.+:\s*(.+)$/i);
    if (nameMatch) {
      currentName = nameMatch[1].trim();
      continue;
    }
  }
  flush();
  return devices;
}
function inferDeviceType(name) {
  const lower = name.toLowerCase();
  if (lower.includes("nvidia") || lower.includes("geforce") || lower.includes("rtx") || lower.includes("gtx") || lower.includes("tesla") || lower.includes("quadro") || lower.includes("a100") || lower.includes("h100") || lower.includes("h200") || lower.includes("l40") || lower.includes("v100") || lower.includes("radeon") || lower.includes("amd") || lower.includes("arc") || lower.includes("apple m") || lower.includes("gpu")) {
    return "gpu";
  }
  if (lower.includes("cpu") || lower.includes("xeon") || lower.includes("ryzen") || lower.includes("core(tm)")) {
    return "cpu";
  }
  return "other";
}
function execFileOutput(bin, args, timeoutMs = 8e3) {
  return new Promise((resolve2) => {
    execFile(bin, args, { timeout: timeoutMs, maxBuffer: 2 * 1024 * 1024 }, (error, stdout, stderr) => {
      resolve2({
        ok: !error,
        stdout: typeof stdout === "string" ? stdout : String(stdout ?? ""),
        stderr: typeof stderr === "string" ? stderr : String(stderr ?? "")
      });
    });
  });
}
async function detectHashcat(hashcatBin = "hashcat") {
  const ver = await execFileOutput(hashcatBin, ["--version"]);
  if (!ver.ok) {
    return { available: false, version: null, devices: [], gpuAvailable: false };
  }
  const versionLine = ver.stdout.trim().split(/\r?\n/)[0]?.trim() || null;
  const info = await execFileOutput(hashcatBin, ["-I"]);
  const combined = `${info.stdout}
${info.stderr}`;
  const devices = parseHashcatDevices(combined);
  const gpuAvailable = devices.some((d) => d.type === "gpu");
  return {
    available: true,
    version: versionLine,
    devices,
    gpuAvailable
  };
}
function hashcatAppendRule(suffix) {
  return Array.from(suffix).map((ch) => `$${ch}`).join(" ");
}
function hashcatRuleLines(config2) {
  if (!config2 || !Array.isArray(config2.enabledRules)) {
    throw new Error("\u89C4\u5219\u653B\u51FB\u7F3A\u5C11\u6709\u6548\u914D\u7F6E\u3002");
  }
  for (const rule of config2.enabledRules) {
    if (!RULE_ORDER2.includes(rule)) {
      throw new Error(`\u4E0D\u652F\u6301\u7684\u89C4\u5219\u9884\u8BBE\uFF1A${String(rule)}`);
    }
  }
  const lines = [];
  if (config2.includeOriginal) lines.push(":");
  for (const rule of RULE_ORDER2) {
    if (!config2.enabledRules.includes(rule)) continue;
    switch (rule) {
      case "capitalize":
        lines.push("c");
        break;
      case "upper":
        lines.push("u");
        break;
      case "lower":
        lines.push("l");
        break;
      case "reverse":
        lines.push("r");
        break;
      case "duplicate":
        lines.push("d");
        break;
      case "appendDigits":
        for (const suffix of ["1", "123", "1234", "666", "888"]) lines.push(hashcatAppendRule(suffix));
        break;
      case "appendYears":
        for (const suffix of ["2020", "2021", "2022", "2023", "2024", "2025", "2026", "99", "00"]) {
          lines.push(hashcatAppendRule(suffix));
        }
        break;
      case "appendSymbols":
        for (const suffix of ["!", "@", "#", "?", "123!"]) lines.push(hashcatAppendRule(suffix));
        break;
      case "leet":
        lines.push("sa4 sA4 se3 sE3 si1 sI1 so0 sO0 ss5 sS5");
        break;
    }
  }
  if (lines.length === 0) {
    throw new Error("\u89C4\u5219\u653B\u51FB\u81F3\u5C11\u9700\u8981\u542F\u7528\u4E00\u6761\u89C4\u5219\u6216\u5305\u542B\u539F\u8BCD\u3002");
  }
  return lines;
}
function buildBruteMask(config2) {
  if (!config2 || !Number.isInteger(config2.minLength) || !Number.isInteger(config2.maxLength) || config2.minLength < 1 || config2.maxLength > 8 || config2.minLength > config2.maxLength) {
    throw new Error("\u66B4\u529B\u679A\u4E3E\u957F\u5EA6\u9700\u6EE1\u8DB3 1 \u2264 \u6700\u5C0F\u957F\u5EA6 \u2264 \u6700\u5927\u957F\u5EA6 \u2264 8\u3002");
  }
  const standard = [
    [Boolean(config2.digits), "?d", "0123456789"],
    [Boolean(config2.lower), "?l", "abcdefghijklmnopqrstuvwxyz"],
    [Boolean(config2.upper), "?u", "ABCDEFGHIJKLMNOPQRSTUVWXYZ"],
    [Boolean(config2.symbols), "?s", " !\"#$%&'()*+,-./:;<=>?@[\\]^_`{|}~"]
  ];
  const selected = standard.filter(([enabled]) => enabled);
  const customChars = typeof config2.customChars === "string" ? config2.customChars : "";
  if (selected.length === 1 && customChars.length === 0) {
    return { customCharset: null, mask: selected[0][1].repeat(config2.maxLength) };
  }
  const unique2 = [];
  const seen = /* @__PURE__ */ new Set();
  for (const [, , chars] of selected) {
    for (const ch of Array.from(chars)) {
      if (!seen.has(ch)) {
        seen.add(ch);
        unique2.push(ch);
      }
    }
  }
  for (const ch of Array.from(customChars)) {
    if (!seen.has(ch)) {
      seen.add(ch);
      unique2.push(ch);
    }
  }
  if (unique2.length === 0) {
    throw new Error("\u66B4\u529B\u679A\u4E3E\u81F3\u5C11\u9700\u8981 1 \u4E2A\u5019\u9009\u5B57\u7B26\u3002");
  }
  const escaped = unique2.map((ch) => ch === "?" ? "??" : ch).join("");
  return { customCharset: escaped, mask: "?1".repeat(config2.maxLength) };
}
function buildRemoteHashcatArgs(options) {
  const {
    hashFile,
    outFile,
    wordlistFile,
    ruleFile,
    hashcatMode,
    attack,
    deviceMode,
    workloadProfile,
    gpuAvailable,
    limit
  } = options;
  if (!Number.isInteger(hashcatMode) || hashcatMode <= 0) {
    throw new Error("\u7F3A\u5C11\u6709\u6548\u7684 Hashcat \u6A21\u5F0F\u7F16\u53F7\u3002");
  }
  if (![1, 2, 3, 4].includes(workloadProfile)) {
    throw new Error("Hashcat \u8D1F\u8F7D\u6863\u4F4D\u5FC5\u987B\u4E3A 1 \u5230 4\u3002");
  }
  const args = [
    "-m",
    String(hashcatMode),
    "--status",
    "--status-json",
    "--quiet",
    "--potfile-disable",
    "--outfile",
    outFile,
    "--outfile-format",
    "2",
    "-w",
    String(workloadProfile)
  ];
  if (limit !== void 0) {
    if (!Number.isInteger(limit) || limit <= 0) {
      throw new Error("limit \u5FC5\u987B\u4E3A\u6B63\u6574\u6570\u3002");
    }
    args.push("--limit", String(limit));
  }
  if (deviceMode === "gpu") {
    if (!gpuAvailable) {
      throw new Error("\u672A\u68C0\u6D4B\u5230\u53EF\u7528 GPU \u8BBE\u5907\u3002\u8BF7\u5728\u8BBE\u7F6E\u4E2D\u5207\u6362\u4E3A\u300C\u81EA\u52A8\u56DE\u9000 CPU\u300D\u6216\u68C0\u67E5\u663E\u5361\u9A71\u52A8 / OpenCL / CUDA\u3002");
    }
    args.push("-D", "2");
  } else if (deviceMode === "auto") {
    if (gpuAvailable) {
      args.push("-D", "2");
    }
  } else if (deviceMode === "cpu") {
    args.push("-D", "1");
  } else {
    throw new Error(`\u4E0D\u652F\u6301\u7684\u8BBE\u5907\u6A21\u5F0F\uFF1A${String(deviceMode)}`);
  }
  switch (attack.mode) {
    case "dictionary":
      if (!wordlistFile) throw new Error("\u5B57\u5178\u653B\u51FB\u7F3A\u5C11\u5019\u9009\u8BCD\u8868\u6587\u4EF6\u3002");
      args.push("-a", "0", hashFile, wordlistFile);
      break;
    case "mask": {
      const mask = attack.config?.mask ?? "";
      const maskLen = Array.from(mask).length;
      if (maskLen === 0 || maskLen > MAX_MASK_LENGTH2) {
        throw new Error(`\u63A9\u7801\u4E3A\u7A7A\u6216\u8D85\u8FC7 ${MAX_MASK_LENGTH2} \u5B57\u7B26\u4E0A\u9650\u3002`);
      }
      args.push("-a", "3");
      if (attack.config.custom1) args.push("-1", attack.config.custom1);
      if (attack.config.custom2) args.push("-2", attack.config.custom2);
      if (attack.config.custom3) args.push("-3", attack.config.custom3);
      if (attack.config.custom4) args.push("-4", attack.config.custom4);
      args.push(hashFile, mask);
      break;
    }
    case "bruteforce": {
      const { customCharset, mask } = buildBruteMask(attack.config);
      args.push(
        "-a",
        "3",
        "--increment",
        `--increment-min=${attack.config.minLength}`,
        `--increment-max=${attack.config.maxLength}`
      );
      if (customCharset !== null) args.push("-1", customCharset);
      args.push(hashFile, mask);
      break;
    }
    case "rules":
      if (!wordlistFile || !ruleFile) throw new Error("\u89C4\u5219\u653B\u51FB\u7F3A\u5C11\u8BCD\u8868\u6216\u89C4\u5219\u6587\u4EF6\u3002");
      args.push("-a", "0", "-r", ruleFile, hashFile, wordlistFile);
      break;
    default:
      throw new Error("\u4E0D\u652F\u6301\u7684\u653B\u51FB\u6A21\u5F0F\u3002");
  }
  return args;
}
function createPrivateTempDir() {
  const unique2 = `naiwahashkey-remote-${process.pid}-${Date.now()}-${randomBytes(4).toString("hex")}`;
  const dir = path.join(os.tmpdir(), unique2);
  mkdirSync(dir, { recursive: true, mode: 448 });
  try {
    chmodSync(dir, 448);
  } catch {
  }
  return dir;
}
function writePrivateFile(filePath, content) {
  const fd2 = openSync(filePath, "wx", 384);
  try {
    writeFileSync(fd2, content, "utf8");
  } finally {
    closeSync(fd2);
  }
  try {
    chmodSync(filePath, 384);
  } catch {
  }
}
function writeCandidateLines(filePath, candidates) {
  if (!Array.isArray(candidates) || candidates.length === 0) {
    throw new Error("\u653B\u51FB\u6A21\u5F0F\u6CA1\u6709\u751F\u6210\u4EFB\u4F55\u5019\u9009\u5BC6\u7801\u3002");
  }
  let totalBytes = 0;
  const chunks = [];
  for (const candidate of candidates) {
    if (typeof candidate !== "string") {
      throw new Error("\u5019\u9009\u5BC6\u7801\u5217\u8868\u5305\u542B\u65E0\u6548\u6761\u76EE\u3002");
    }
    if (candidate.includes("\n") || candidate.includes("\r")) {
      throw new Error("\u5019\u9009\u5BC6\u7801\u5305\u542B\u6362\u884C\u7B26\uFF0C\u65E0\u6CD5\u5B89\u5168\u5199\u5165 Hashcat \u884C\u5F0F\u8BCD\u8868\u3002");
    }
    totalBytes += Buffer.byteLength(candidate, "utf8") + 1;
    if (totalBytes > MAX_WORDLIST_BYTES) {
      throw new Error("\u8BCD\u8868\u4F53\u79EF\u8D85\u8FC7\u5B89\u5168\u4E0A\u9650\u3002");
    }
    chunks.push(candidate);
  }
  writePrivateFile(filePath, `${chunks.join("\n")}
`);
}
function safeRemoveDir(dir) {
  if (!dir) return;
  try {
    rmSync(dir, { recursive: true, force: true });
  } catch {
  }
}
function numberAt(value, index) {
  if (!Array.isArray(value)) return 0;
  const item = value[index];
  if (typeof item === "number" && Number.isFinite(item)) return item;
  if (typeof item === "string") {
    const parsed = Number(item);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}
function extractStatusDevices(json, detectedDevices) {
  const devices = Array.isArray(json.devices) ? json.devices : [];
  const out = [];
  for (const rawDev of devices) {
    if (!rawDev || typeof rawDev !== "object") continue;
    const dev = rawDev;
    const id = typeof dev.device_id === "number" ? dev.device_id : null;
    if (id === null) continue;
    const matched = detectedDevices.find((d) => d.id === id);
    const rawName = typeof dev.device_name === "string" && dev.device_name.trim() ? dev.device_name.trim() : matched?.name ?? `Device #${id}`;
    const tempC = typeof dev.temp === "number" && dev.temp > 0 ? dev.temp : null;
    const utilPercent = typeof dev.util === "number" && dev.util >= 0 ? dev.util : null;
    out.push({ id, name: rawName, tempC, utilPercent });
  }
  return out;
}
function summarizeStatusDevices(json, detectedDevices) {
  const devices = Array.isArray(json.devices) ? json.devices : [];
  if (devices.length === 0) return void 0;
  const parts = [];
  for (const rawDev of devices) {
    if (!rawDev || typeof rawDev !== "object") continue;
    const dev = rawDev;
    const id = typeof dev.device_id === "number" ? dev.device_id : null;
    const matched = id !== null ? detectedDevices.find((d) => d.id === id) : void 0;
    const rawName = typeof dev.device_name === "string" && dev.device_name.trim() ? dev.device_name.trim() : matched?.name ?? (id !== null ? `Device #${id}` : "GPU");
    const temp = typeof dev.temp === "number" && dev.temp > 0 ? `${dev.temp}\xB0C` : null;
    const util = typeof dev.util === "number" && dev.util >= 0 ? `${dev.util}%` : null;
    const metrics = [util, temp].filter(Boolean).join(" \xB7 ");
    parts.push(metrics ? `${rawName} (${metrics})` : rawName);
  }
  return parts.length > 0 ? parts.join(" | ") : void 0;
}
function runHashcatJob(opts) {
  const { hashcatBin, hashString, hashcatMode, attack, deviceMode, workloadProfile, gpuAvailable, detectedDevices, limit, onProgress } = opts;
  if (typeof hashString !== "string" || hashString.trim().length === 0 || hashString.includes("\n") || hashString.includes("\r")) {
    throw new Error("hashString \u5FC5\u987B\u4E3A\u975E\u7A7A\u5355\u884C\u5B57\u7B26\u4E32\u3002");
  }
  const tempDir = createPrivateTempDir();
  let tempDirRemoved = false;
  const cleanupTempDir = () => {
    if (tempDirRemoved) return;
    tempDirRemoved = true;
    safeRemoveDir(tempDir);
  };
  const hashFile = path.join(tempDir, "target.hash");
  const wordlistFile = path.join(tempDir, "candidates.txt");
  const ruleFile = path.join(tempDir, "naiwahashkey.rule");
  const outFile = path.join(tempDir, "recovered.txt");
  let args;
  try {
    writePrivateFile(hashFile, `${hashString.trim()}
`);
    if (attack.mode === "dictionary") {
      writeCandidateLines(wordlistFile, attack.candidates);
    } else if (attack.mode === "rules") {
      writeCandidateLines(wordlistFile, attack.baseWords);
      const rules = hashcatRuleLines(attack.config);
      writePrivateFile(ruleFile, `${rules.join("\n")}
`);
    }
    args = buildRemoteHashcatArgs({
      hashFile,
      outFile,
      wordlistFile,
      ruleFile,
      hashcatMode,
      attack,
      deviceMode,
      workloadProfile,
      gpuAvailable,
      limit
    });
  } catch (validationError) {
    cleanupTempDir();
    throw validationError;
  }
  let child;
  try {
    child = spawn(hashcatBin, args, { stdio: ["pipe", "pipe", "pipe"] });
  } catch (spawnErr) {
    cleanupTempDir();
    throw spawnErr;
  }
  const startedAt = Date.now();
  let progress = { tried: 0, total: 0, speed: 0, elapsedMs: 0, etaSeconds: null };
  let cancelled = false;
  let settled = false;
  let resolveResult;
  const resultPromise = new Promise((resolve2) => {
    resolveResult = resolve2;
  });
  const settle = (result) => {
    if (settled) return;
    settled = true;
    cleanupTempDir();
    resolveResult(result);
  };
  let stdoutBuf = "";
  const stderrLines = [];
  child.stdout.on("data", (chunk) => {
    stdoutBuf += chunk.toString("utf8");
    let newlineIdx = stdoutBuf.indexOf("\n");
    while (newlineIdx !== -1) {
      const line = stdoutBuf.slice(0, newlineIdx).trim();
      stdoutBuf = stdoutBuf.slice(newlineIdx + 1);
      newlineIdx = stdoutBuf.indexOf("\n");
      if (!line) continue;
      try {
        const json = JSON.parse(line);
        const tried = numberAt(json.progress, 0);
        const total = numberAt(json.progress, 1);
        const speed = Array.isArray(json.devices) ? json.devices.reduce((sum, dev) => {
          if (dev && typeof dev === "object" && typeof dev.speed === "number") {
            return sum + dev.speed;
          }
          return sum;
        }, 0) : 0;
        const elapsedMs = Date.now() - startedAt;
        const etaSeconds = speed > 0 && total > tried ? Math.max(0, (total - tried) / speed) : null;
        const deviceSummary = summarizeStatusDevices(json, detectedDevices);
        const devices = extractStatusDevices(json, detectedDevices);
        progress = { tried, total, speed, elapsedMs, etaSeconds, deviceSummary, devices };
        onProgress?.(progress);
      } catch {
      }
    }
  });
  child.stderr.on("data", (chunk) => {
    for (const line of chunk.toString("utf8").split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      stderrLines.push(trimmed);
      if (stderrLines.length > 6) stderrLines.shift();
    }
  });
  child.on("error", (err2) => {
    const elapsedMs = Date.now() - startedAt;
    settle({
      status: "error",
      tried: progress.tried,
      total: progress.total,
      elapsedMs,
      avgSpeed: 0,
      errorMessage: `hashcat \u8FDB\u7A0B\u542F\u52A8\u5931\u8D25\uFF1A${err2.message}`
    });
  });
  child.on("close", (code, signal) => {
    if (settled) return;
    const elapsedMs = Date.now() - startedAt;
    let recoveredPassword;
    if (existsSync(outFile)) {
      try {
        const outText = readFileSync(outFile, "utf8");
        const firstLine = outText.split(/\r?\n/)[0];
        if (firstLine !== void 0 && (firstLine.length > 0 || outText.includes("\n"))) {
          recoveredPassword = firstLine;
        }
      } catch {
      }
    }
    const avgSpeed = elapsedMs > 0 ? progress.tried / elapsedMs * 1e3 : 0;
    if (cancelled) {
      settle({ status: "cancelled", tried: progress.tried, total: progress.total, elapsedMs, avgSpeed });
    } else if (recoveredPassword !== void 0) {
      const tried = Math.max(1, progress.tried);
      settle({
        status: "found",
        password: recoveredPassword,
        tried,
        total: progress.total,
        elapsedMs,
        avgSpeed: elapsedMs > 0 ? tried / elapsedMs * 1e3 : 0
      });
    } else if (code === 0 || code === 1) {
      settle({ status: "exhausted", tried: progress.tried, total: progress.total, elapsedMs, avgSpeed });
    } else {
      const detail = stderrLines.length > 0 ? stderrLines.join("\uFF1B") : `hashcat \u5F02\u5E38\u9000\u51FA\uFF08code=${String(code)}, signal=${String(signal)}\uFF09\u3002`;
      settle({ status: "error", tried: progress.tried, total: progress.total, elapsedMs, avgSpeed: 0, errorMessage: detail });
    }
  });
  return {
    result: resultPromise,
    cancel: () => {
      if (settled) return;
      cancelled = true;
      if (!child.killed) {
        try {
          child.kill("SIGKILL");
        } catch {
        }
      }
      const elapsedMs = Date.now() - startedAt;
      const avgSpeed = elapsedMs > 0 ? progress.tried / elapsedMs * 1e3 : 0;
      settle({ status: "cancelled", tried: progress.tried, total: progress.total, elapsedMs, avgSpeed });
    },
    pause: () => {
      if (settled || child.stdin.destroyed) return false;
      child.stdin.write("p");
      return true;
    },
    resume: () => {
      if (settled || child.stdin.destroyed) return false;
      child.stdin.write("r");
      return true;
    }
  };
}

// src/core/crack/remoteEngine.ts
function isLoopbackHost(hostname) {
  const lower = hostname.toLowerCase();
  return lower === "127.0.0.1" || lower === "localhost" || lower === "::1" || lower === "[::1]";
}
function normalizeRemoteEndpoint(input) {
  const trimmed = input.trim();
  if (!trimmed) {
    return { ok: false, error: "\u8BF7\u5148\u586B\u5199\u8FDC\u7A0B GPU \u8282\u70B9\u7AEF\u53E3\u6216\u5730\u5740\uFF08\u5982 127.0.0.1:8787\uFF09\u3002" };
  }
  let candidate = trimmed;
  if (/^\d{1,5}$/.test(trimmed)) {
    const port = Number.parseInt(trimmed, 10);
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
      return { ok: false, error: "\u7AEF\u53E3\u53F7\u5FC5\u987B\u5728 1 \u5230 65535 \u4E4B\u95F4\u3002" };
    }
    candidate = `http://127.0.0.1:${port}`;
  } else if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(trimmed)) {
    candidate = `http://${trimmed}`;
  }
  let parsed;
  try {
    parsed = new URL(candidate);
  } catch {
    return { ok: false, error: "\u8FDC\u7A0B\u8282\u70B9\u5730\u5740\u683C\u5F0F\u65E0\u6548\uFF0C\u8BF7\u586B\u5199\u5982 127.0.0.1:8787 \u6216 https://host:port\u3002" };
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return { ok: false, error: "\u8FDC\u7A0B\u8282\u70B9\u4EC5\u652F\u6301 http://\uFF08\u4EC5\u672C\u673A\u56DE\u73AF\uFF09\u6216 https:// \u534F\u8BAE\u3002" };
  }
  if (parsed.protocol === "http:" && !isLoopbackHost(parsed.hostname)) {
    return {
      ok: false,
      error: "\u4E3A\u4FDD\u62A4\u8BBF\u95EE\u5BC6\u94A5\u4E0E\u54C8\u5E0C\u5B89\u5168\uFF0C\u975E\u672C\u673A\u5730\u5740\u5FC5\u987B\u4F7F\u7528 https://\uFF0C\u6216\u901A\u8FC7 SSH \u7AEF\u53E3\u8F6C\u53D1\u8FDE\u63A5 127.0.0.1\u3002"
    };
  }
  if (parsed.username || parsed.password) {
    return { ok: false, error: "\u8BF7\u52FF\u5728\u5730\u5740\u4E2D\u5D4C\u5165\u7528\u6237\u540D\u6216\u5BC6\u7801\uFF0C\u8BF7\u4F7F\u7528\u72EC\u7ACB\u7684\u8BBF\u95EE\u5BC6\u94A5\uFF08Token\uFF09\u3002" };
  }
  if (parsed.search || parsed.hash) {
    return { ok: false, error: "\u8FDC\u7A0B\u8282\u70B9\u5730\u5740\u4E0D\u80FD\u5305\u542B\u67E5\u8BE2\u53C2\u6570\u6216\u951A\u70B9\u3002" };
  }
  if (!parsed.hostname) {
    return { ok: false, error: "\u8FDC\u7A0B\u8282\u70B9\u7F3A\u5C11\u4E3B\u673A\u540D\u3002" };
  }
  if (parsed.port) {
    const port = Number.parseInt(parsed.port, 10);
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
      return { ok: false, error: "\u8FDC\u7A0B\u8282\u70B9\u7AEF\u53E3\u53F7\u65E0\u6548\u3002" };
    }
  }
  const normalizedPath = parsed.pathname.replace(/\/+$/, "");
  return {
    ok: true,
    url: `${parsed.protocol}//${parsed.host}${normalizedPath}`
  };
}

// src/core/storage.ts
var memoryBacking = /* @__PURE__ */ new Map();
var MemoryStorage = class {
  get length() {
    return memoryBacking.size;
  }
  clear() {
    memoryBacking.clear();
  }
  getItem(key) {
    return memoryBacking.has(key) ? memoryBacking.get(key) : null;
  }
  key(index) {
    return [...memoryBacking.keys()][index] ?? null;
  }
  removeItem(key) {
    memoryBacking.delete(key);
  }
  setItem(key, value) {
    memoryBacking.set(key, String(value));
  }
};
var fallbackStorage = new MemoryStorage();

// src/core/wordlist.ts
var WORDLIST_MAX_FILE_BYTES = 5 * 1024 * 1024;
function unique(values) {
  const seen = /* @__PURE__ */ new Set();
  const output = [];
  for (const value of values) {
    if (!seen.has(value)) {
      seen.add(value);
      output.push(value);
    }
  }
  return output;
}
function generatedNumericBirthdayEntries() {
  const entries = [
    "123456",
    "123456789",
    "12345678",
    "111111",
    "000000",
    "112233",
    "121212",
    "123123",
    "1314520",
    "5201314",
    "7758521",
    "0101",
    "0202",
    "0303",
    "0404",
    "0505",
    "0606",
    "0707",
    "0808",
    "0909",
    "1010",
    "1111",
    "1212",
    "0520",
    "0715",
    "1001",
    "1024",
    "1224",
    "1225"
  ];
  for (let year = 1950; year <= 2030; year += 1) entries.push(String(year));
  for (const year of ["80", "85", "90", "91", "92", "93", "94", "95", "96", "97", "98", "99", "00", "01", "02", "03", "04", "05"]) {
    for (const day of ["0101", "0520", "1001", "1212"]) entries.push(`${year}${day}`);
  }
  return unique(entries);
}
function generatedYearWordEntries() {
  const bases = [
    "password",
    "admin",
    "welcome",
    "hello",
    "login",
    "master",
    "woaini",
    "nihao",
    "zhangsan",
    "lisi",
    "wangwu",
    "xiaoming",
    "xiaohong",
    "baobei",
    "mima",
    "shouji",
    "diannao",
    "pengyou",
    "aiguo",
    "xingfu"
  ];
  const suffixes = ["123", "520", "1314", "2023", "2024", "2025", "2026", "!"];
  return unique(bases.flatMap((base) => [base, ...suffixes.map((suffix) => `${base}${suffix}`)]));
}
var BUILTIN_WORDLISTS = [
  {
    id: "builtin-top100",
    name: "\u5E38\u89C1\u5F31\u53E3\u4EE4 Top 100",
    source: "builtin",
    count: 100,
    createdAt: 0,
    readonly: true,
    description: "\u6700\u5E38\u89C1\u7684 100 \u4E2A\u5F31\u53E3\u4EE4\uFF0C\u9002\u5408\u7B2C\u4E00\u8F6E\u5FEB\u901F\u6392\u67E5",
    entries: [
      "123456",
      "123456789",
      "12345",
      "qwerty",
      "password",
      "12345678",
      "111111",
      "123123",
      "1234567890",
      "1234567",
      "qwerty123",
      "000000",
      "1q2w3e",
      "aa123456",
      "abc123",
      "password1",
      "1234",
      "qwertyuiop",
      "123321",
      "password123",
      "iloveyou",
      "654321",
      "666666",
      "987654321",
      "123qwe",
      "qazwsx",
      "admin",
      "root",
      "letmein",
      "welcome",
      "dragon",
      "monkey",
      "football",
      "sunshine",
      "master",
      "shadow",
      "superman",
      "batman",
      "login",
      "starwars",
      "hello",
      "freedom",
      "whatever",
      "trustno1",
      "ninja",
      "chelsea",
      "liverpool",
      "soccer",
      "baseball",
      "basketball",
      "qaz123",
      "wsx123",
      "zxcvbnm",
      "asdfgh",
      "asdfghjkl",
      "passw0rd",
      "p@ssw0rd",
      "admin123",
      "root123",
      "test123",
      "user123",
      "demo123",
      "love123",
      "a123456",
      "a123456789",
      "qwerty123456",
      "123456a",
      "123456789a",
      "5201314",
      "woaini",
      "woaini520",
      "woaini1314",
      "zhangsan",
      "wanglei",
      "liuyang",
      "xiaoming",
      "password2024",
      "admin2024",
      "welcome2024",
      "hello123",
      "abc123456",
      "a1b2c3",
      "1qaz2wsx",
      "qwe123",
      "qwe123456",
      "zxc123",
      "asd123",
      "asd123456",
      "q1w2e3",
      "q1w2e3r4",
      "zaq12wsx",
      "xsw23edc",
      "147258369",
      "12345678910",
      "112233",
      "121212",
      "12344321",
      "1314520",
      "7758521",
      "888888"
    ]
  },
  {
    id: "builtin-numbers-birthdays",
    name: "\u5E38\u89C1\u6570\u5B57\u4E0E\u751F\u65E5\u7EC4\u5408",
    source: "builtin",
    count: generatedNumericBirthdayEntries().length,
    createdAt: 0,
    readonly: true,
    description: "\u5E74\u4EFD\u3001\u65E5\u671F\u3001\u7EAA\u5FF5\u65E5\u4E0E\u5E38\u89C1\u6570\u5B57\u4E32\u7EC4\u5408",
    entries: generatedNumericBirthdayEntries()
  },
  {
    id: "builtin-years-pinyin-english",
    name: "\u5E38\u89C1\u5E74\u4EFD\u4E0E\u62FC\u97F3/\u82F1\u6587\u7EC4\u5408",
    source: "builtin",
    count: generatedYearWordEntries().length,
    createdAt: 0,
    readonly: true,
    description: "\u5E38\u89C1\u82F1\u6587\u8BCD\u3001\u62FC\u97F3\u8BCD\u4E0E\u5E74\u4EFD/\u6570\u5B57\u540E\u7F00\u7EC4\u5408",
    entries: generatedYearWordEntries()
  }
];

// src/mcp/server.ts
var PROTOCOL_VERSION = "2024-11-05";
var MAX_JOBS = 4;
var ENGINES = ["cpu", "gpu-local", "gpu-remote"];
var MAX_STORED_JOBS = 100;
var MAX_INLINE_CANDIDATES = 2e5;
var MAX_HISTORY = 100;
var MAX_ARCHIVE_BYTES = 2 * 1024 * 1024 * 1024;
var MAX_RPC_LINE_BYTES = 1024 * 1024;
var MAX_CANDIDATE_CHARS = 4096;
var jobs = /* @__PURE__ */ new Map();
var history = [];
var nextJob = 1;
function rawErrorMessage(error) {
  return error instanceof Error ? error.message : String(error);
}
function sanitizeMcpErrorMessage(message) {
  return message.replaceAll(process2.cwd(), "<\u5DE5\u4F5C\u76EE\u5F55>").replace(/\\\\[^\s"'`()]+/g, "<\u8DEF\u5F84>").replace(/\b[A-Za-z]:[\\/][^\s"'`()]+/g, "<\u8DEF\u5F84>").replace(/(?<!https?:)(?<!https?:\/)\/[^\s"'`()]+/g, "<\u8DEF\u5F84>");
}
function errorMessage(error) {
  return sanitizeMcpErrorMessage(rawErrorMessage(error));
}
function isRecord(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}
function asString(value) {
  return typeof value === "string" && value ? value : null;
}
var BoundedFileSlice = class _BoundedFileSlice {
  type = "";
  handle;
  offset;
  size;
  constructor(handle, offset, size) {
    this.handle = handle;
    this.offset = offset;
    this.size = size;
  }
  slice(start = 0, end = this.size) {
    const from = start < 0 ? Math.max(this.size + start, 0) : Math.min(start, this.size);
    const to = end < 0 ? Math.max(this.size + end, from) : Math.min(end, this.size);
    return new _BoundedFileSlice(this.handle, this.offset + from, Math.max(0, to - from));
  }
  async arrayBuffer() {
    const out = new Uint8Array(this.size);
    let done = 0;
    while (done < this.size) {
      const { bytesRead } = await this.handle.read(out, done, this.size - done, this.offset + done);
      if (bytesRead === 0) throw new Error("\u6587\u4EF6\u8BFB\u53D6\u4E0D\u5B8C\u6574\u3002");
      done += bytesRead;
    }
    return out.buffer;
  }
  async bytes() {
    return new Uint8Array(await this.arrayBuffer());
  }
  async text() {
    return new TextDecoder().decode(await this.arrayBuffer());
  }
  stream() {
    const promise = this.arrayBuffer();
    return new ReadableStream({ async start(controller) {
      controller.enqueue(new Uint8Array(await promise));
      controller.close();
    } });
  }
};
function pathInside(root, candidate) {
  const rel = relative(root, candidate);
  return rel === "" || rel !== ".." && !rel.startsWith(`..${sep}`) && !isAbsolute(rel);
}
async function openArchiveFile(path2, context) {
  if (!path2 || path2.includes("\0")) throw new Error("file_path \u65E0\u6548\u3002");
  const root = resolve(context.allowedRoot);
  const candidate = resolve(root, path2);
  if (!pathInside(root, candidate)) throw new Error("file_path \u8D85\u51FA\u5141\u8BB8\u7684\u5DE5\u4F5C\u76EE\u5F55\u8303\u56F4\u3002");
  let handle = null;
  try {
    const realRoot = await realpath(root);
    const before = await lstat(candidate);
    if (before.isSymbolicLink() || !before.isFile()) throw new Error("file_path \u5FC5\u987B\u6307\u5411\u666E\u901A\u6587\u4EF6\uFF0C\u4E0D\u5141\u8BB8\u7B26\u53F7\u94FE\u63A5\u3001\u76EE\u5F55\u6216\u8BBE\u5907\u6587\u4EF6\u3002");
    const canonical = await realpath(candidate);
    if (!pathInside(realRoot, canonical)) throw new Error("file_path \u8D85\u51FA\u5141\u8BB8\u7684\u5DE5\u4F5C\u76EE\u5F55\u8303\u56F4\u3002");
    const noFollow = fsConstants.O_NOFOLLOW ?? 0;
    handle = await open(candidate, fsConstants.O_RDONLY | noFollow);
    const stat = await handle.stat();
    if (!stat.isFile()) throw new Error("file_path \u5FC5\u987B\u6307\u5411\u666E\u901A\u6587\u4EF6\uFF0C\u4E0D\u5141\u8BB8\u7B26\u53F7\u94FE\u63A5\u3001\u76EE\u5F55\u6216\u8BBE\u5907\u6587\u4EF6\u3002");
    if (stat.dev !== before.dev || stat.ino !== before.ino) throw new Error("file_path \u5728\u8BFB\u53D6\u524D\u53D1\u751F\u4E86\u53D8\u5316\u3002");
    if (stat.size > MAX_ARCHIVE_BYTES) throw new Error("\u538B\u7F29\u5305\u8D85\u8FC7 2 GiB MCP \u5B89\u5168\u4E0A\u9650\u3002");
    const openedHandle = handle;
    return {
      blob: new BoundedFileSlice(openedHandle, 0, stat.size),
      close: async () => {
        await openedHandle.close();
      }
    };
  } catch (error) {
    if (handle) await handle.close().catch(() => void 0);
    if (error instanceof Error && (error.message.includes("file_path") || error.message.includes("\u538B\u7F29\u5305\u8D85\u8FC7"))) throw error;
    throw new Error("\u65E0\u6CD5\u8BFB\u53D6 file_path \u6307\u5B9A\u7684\u666E\u901A\u6587\u4EF6\u3002");
  }
}
async function inspectFileArchive(path2, context) {
  const opened = await openArchiveFile(path2, context);
  try {
    return await context.inspectArchive(opened.blob, basename(path2));
  } finally {
    await opened.close().catch(() => void 0);
  }
}
async function extractHash(args, context) {
  if (!isRecord(args)) throw new Error("extract_hash \u53C2\u6570\u5FC5\u987B\u662F\u5BF9\u8C61\u3002");
  const path2 = asString(args.file_path);
  if (!path2) throw new Error("extract_hash \u7F3A\u5C11\u6709\u6548\u7684 file_path\u3002");
  const inspection = await inspectFileArchive(path2, context);
  return {
    archiveFormat: inspection.archiveFormat,
    entries: inspection.entries,
    directories: inspection.directories,
    encryptedEntries: inspection.encryptedEntries,
    encryption: inspection.primaryEncryptionLabel,
    crackable: inspection.crackable,
    unrecoverableReason: inspection.unrecoverableReason ?? null,
    hashcatMode: inspection.hash?.hashcatMode ?? null,
    hashcatExportable: inspection.hash?.hashcatExportable ?? false,
    hashString: inspection.hash?.hashString ?? null,
    targetEntryName: inspection.hash?.targetEntryName ?? null
  };
}
function boundedStrings(value, field) {
  if (!Array.isArray(value)) return [];
  if (value.length > MAX_INLINE_CANDIDATES) throw new Error(`${field} \u8D85\u8FC7 ${MAX_INLINE_CANDIDATES} \u6761\u4E0A\u9650\u3002`);
  const out = [];
  for (const item of value) {
    if (typeof item !== "string" || item.length > MAX_CANDIDATE_CHARS) throw new Error(`${field} \u5305\u542B\u65E0\u6548\u6216\u8FC7\u957F\u7684\u5019\u9009\u5B57\u7B26\u4E32\u3002`);
    out.push(item);
  }
  return out;
}
function maxAttempts(value) {
  if (value === void 0) return null;
  if (typeof value !== "number" || !Number.isInteger(value) || value < 1) throw new Error("max_attempts \u5FC5\u987B\u662F\u6B63\u6574\u6570\u3002");
  return Math.min(value, MAX_INLINE_CANDIDATES);
}
function engineFromArgs(args) {
  const raw = asString(args.engine) ?? "cpu";
  if (!ENGINES.includes(raw)) throw new Error(`\u4E0D\u652F\u6301\u7684 engine\uFF1A${raw}\uFF0C\u53EF\u9009\u503C\u4E3A ${ENGINES.join(", ")}\u3002`);
  return raw;
}
function engineDeviceModeFromArgs(args) {
  const raw = asString(args.device_mode);
  if (raw === "gpu" || raw === "auto" || raw === "cpu") return raw;
  return "gpu";
}
function engineWorkloadProfileFromArgs(args) {
  const raw = args.workload_profile;
  if (raw === 1 || raw === 2 || raw === 3 || raw === 4) return raw;
  return 3;
}
function gpuLimitFromRequest(request) {
  if (request.cap !== null) return request.cap;
  const keyspace = estimateAttackKeyspace(request.attack);
  if (keyspace <= BigInt(MAX_INLINE_CANDIDATES)) return Number(keyspace);
  throw new Error("gpu-local / gpu-remote \u5F15\u64CE\u7684\u4EFB\u52A1\u5FC5\u987B\u6307\u5B9A max_attempts\uFF0C\u6216\u653B\u51FB\u7684\u5019\u9009\u7A7A\u95F4\u4E0D\u8D85\u8FC7\u4E0A\u9650\u3002");
}
async function remoteRequest(context, path2, init) {
  if (!context.remoteEndpoint) throw new Error("engine \u4E3A gpu-remote \u65F6\u5FC5\u987B\u914D\u7F6E NAIWAHASHKEY_MCP_REMOTE_ENDPOINT \u73AF\u5883\u53D8\u91CF\u3002");
  const normalized = normalizeRemoteEndpoint(context.remoteEndpoint);
  if (!normalized.ok) throw new Error(normalized.error);
  const base = normalized.url;
  const headers = { "Content-Type": "application/json" };
  if (context.remoteToken) headers.Authorization = `Bearer ${context.remoteToken}`;
  let httpResponse;
  try {
    httpResponse = await context.fetchFn(`${base}${path2}`, {
      method: init.method,
      headers,
      body: init.body !== void 0 ? JSON.stringify(init.body) : void 0
    });
  } catch (error) {
    throw new Error(`\u65E0\u6CD5\u8FDE\u63A5\u8FDC\u7A0B\u8282\u70B9\uFF1A${rawErrorMessage(error)}`);
  }
  const text = await httpResponse.text();
  let parsed = {};
  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      throw new Error("\u8FDC\u7A0B\u8282\u70B9\u8FD4\u56DE\u4E86\u65E0\u6548\u7684\u54CD\u5E94\u3002");
    }
  }
  if (!httpResponse.ok) {
    const msg = isRecord(parsed) && typeof parsed.error === "string" ? parsed.error : `\u8FDC\u7A0B\u8282\u70B9\u8BF7\u6C42\u5931\u8D25\uFF08HTTP ${httpResponse.status}\uFF09\u3002`;
    throw new Error(msg);
  }
  return isRecord(parsed) ? parsed : {};
}
async function detectOneEngine(engine, context) {
  if (engine === "cpu") return { available: true };
  if (engine === "gpu-local") {
    try {
      const detection = await context.detectHashcat(context.hashcatBin);
      return { available: detection.available, version: detection.version, gpuAvailable: detection.gpuAvailable, devices: detection.devices };
    } catch (error) {
      return { available: false, errorMessage: errorMessage(error) };
    }
  }
  if (!context.remoteEndpoint) return { available: false, errorMessage: "\u672A\u914D\u7F6E NAIWAHASHKEY_MCP_REMOTE_ENDPOINT\u3002" };
  try {
    const health = await remoteRequest(context, "/api/health", { method: "GET" });
    return {
      available: Boolean(health.hashcatAvailable),
      version: typeof health.hashcatVersion === "string" ? health.hashcatVersion : null,
      gpuAvailable: Boolean(health.gpuAvailable),
      devices: Array.isArray(health.devices) ? health.devices : []
    };
  } catch (error) {
    return { available: false, errorMessage: errorMessage(error) };
  }
}
async function detectEngine(args, context) {
  const requested = isRecord(args) && args.engine !== void 0 ? engineFromArgs(args) : null;
  if (requested) return { [requested]: await detectOneEngine(requested, context) };
  const [gpuLocal, gpuRemote] = await Promise.all([
    detectOneEngine("gpu-local", context),
    detectOneEngine("gpu-remote", context)
  ]);
  return { cpu: { available: true }, "gpu-local": gpuLocal, "gpu-remote": gpuRemote };
}
async function refreshRemoteJob(job, context) {
  if (!job.remoteJobId) return;
  try {
    const data = await remoteRequest(context, `/api/jobs/${encodeURIComponent(job.remoteJobId)}`, { method: "GET" });
    const status = asString(data.status);
    const progress = isRecord(data.progress) ? data.progress : null;
    if (progress) {
      if (typeof progress.tried === "number") job.tried = progress.tried;
      if (typeof progress.total === "number") job.total = progress.total;
    }
    const result = isRecord(data.result) ? data.result : null;
    if (result) {
      if (typeof result.tried === "number") job.tried = result.tried;
      if (typeof result.total === "number") job.total = result.total;
      if (typeof result.password === "string") job.password = result.password;
      if (typeof result.errorMessage === "string") job.errorMessage = result.errorMessage;
    }
    if (status === "found" || status === "exhausted" || status === "cancelled" || status === "error") {
      job.status = status;
      finishJob(job);
    } else if (status === "running" || status === "paused") {
      job.status = "running";
    }
  } catch (error) {
    job.errorMessage = errorMessage(error);
  }
}
function attackFromArgs(args) {
  const mode = asString(args.attack_mode) ?? "dictionary";
  const cap = maxAttempts(args.max_attempts);
  const engine = engineFromArgs(args);
  if (mode === "mask") {
    const mask = asString(args.mask);
    if (!mask || mask.length > 256) throw new Error("mask \u653B\u51FB\u6A21\u5F0F\u7F3A\u5C11\u6709\u6548 mask\u3002");
    const custom1 = typeof args.custom1 === "string" ? args.custom1 : "";
    const custom2 = typeof args.custom2 === "string" ? args.custom2 : "";
    const custom3 = typeof args.custom3 === "string" ? args.custom3 : "";
    const custom4 = typeof args.custom4 === "string" ? args.custom4 : "";
    if (custom1.length > 1024 || custom2.length > 1024 || custom3.length > 1024 || custom4.length > 1024) throw new Error("mask \u81EA\u5B9A\u4E49\u5B57\u7B26\u96C6\u8FC7\u957F\u3002");
    const parsed = parseMask({ mask, custom1, custom2, custom3, custom4 });
    if (parsed.error) throw new Error(parsed.error);
    return { attack: { mode, config: { mask, custom1, custom2, custom3, custom4 } }, cap, engine };
  }
  if (mode === "bruteforce") {
    const raw = isRecord(args.bruteforce) ? args.bruteforce : {};
    const bool = (name, fallback) => typeof raw[name] === "boolean" ? raw[name] : fallback;
    const num = (name, fallback) => typeof raw[name] === "number" ? raw[name] : fallback;
    const config2 = { digits: bool("digits", true), lower: bool("lower", true), upper: bool("upper", false), symbols: bool("symbols", false), customChars: typeof raw.customChars === "string" ? raw.customChars : "", minLength: num("minLength", 1), maxLength: num("maxLength", 4) };
    const estimate = estimateBruteForce(config2);
    if (estimate.error) throw new Error(estimate.error);
    return { attack: { mode, config: config2 }, cap, engine };
  }
  if (mode === "rules") {
    const words = boundedStrings(args.candidates, "candidates");
    if (!words.length) throw new Error("rules \u653B\u51FB\u6A21\u5F0F\u9700\u8981 candidates \u4F5C\u4E3A\u57FA\u7840\u8BCD\u3002");
    const raw = isRecord(args.rules) ? args.rules : {};
    const presets = /* @__PURE__ */ new Set(["capitalize", "upper", "lower", "reverse", "duplicate", "appendDigits", "appendYears", "appendSymbols", "leet"]);
    const enabled = Array.isArray(raw.enabledRules) ? raw.enabledRules.filter((x2) => typeof x2 === "string" && presets.has(x2)) : [...presets];
    if (!enabled.length) throw new Error("rules \u653B\u51FB\u6A21\u5F0F\u81F3\u5C11\u9700\u8981\u542F\u7528\u4E00\u6761\u89C4\u5219\u3002");
    return { attack: { mode, baseWords: words, config: { enabledRules: enabled, includeOriginal: raw.includeOriginal !== false } }, cap, engine };
  }
  if (mode !== "dictionary") throw new Error(`\u4E0D\u652F\u6301\u7684 attack_mode\uFF1A${mode}`);
  let candidates = [];
  candidates.push(...boundedStrings(args.candidates, "candidates"));
  if (Array.isArray(args.wordlist_ids)) {
    if (args.wordlist_ids.length > 32) throw new Error("wordlist_ids \u6570\u91CF\u8FC7\u591A\u3002");
    for (const id of args.wordlist_ids) {
      const list = BUILTIN_WORDLISTS.find((item) => item.id === id);
      if (!list) throw new Error(`\u672A\u77E5\u5185\u7F6E\u8BCD\u8868\uFF1A${String(id)}`);
      candidates.push(...list.entries);
    }
  }
  candidates = [...new Set(candidates)];
  if (!candidates.length) throw new Error("dictionary \u653B\u51FB\u6A21\u5F0F\u9700\u8981 candidates \u6216 wordlist_ids\u3002");
  if (candidates.length > MAX_INLINE_CANDIDATES) candidates = candidates.slice(0, MAX_INLINE_CANDIDATES);
  if (cap !== null) candidates = candidates.slice(0, cap);
  return { attack: { mode, candidates }, cap, engine };
}
function pruneJobs() {
  const finished = [...jobs.values()].filter((job) => job.finished);
  let excess = jobs.size - MAX_STORED_JOBS;
  for (const job of finished) {
    if (excess <= 0) break;
    jobs.delete(job.id);
    excess -= 1;
  }
}
function finishJob(job) {
  if (job.finished) return;
  job.finished = true;
  const elapsedMs = Date.now() - job.startedAt;
  history.unshift({ jobId: job.id, fileName: job.fileName, engine: job.engine, status: job.status, tried: job.tried, total: job.total, elapsedMs, password: job.password });
  history.length = Math.min(history.length, MAX_HISTORY);
  pruneJobs();
}
function cancellationWon(job) {
  return job.cancelRequested || job.status === "cancelled";
}
async function runJob(job, target, attack, cap, verify) {
  let sinceYield = 0;
  try {
    for (const candidate of iterateAttackCandidates(attack)) {
      if (cancellationWon(job)) {
        job.status = "cancelled";
        finishJob(job);
        return;
      }
      if (cap !== null && job.tried >= cap) {
        job.status = "exhausted";
        finishJob(job);
        return;
      }
      const matched = await verify(target, candidate);
      if (cancellationWon(job)) {
        job.status = "cancelled";
        finishJob(job);
        return;
      }
      if (matched) {
        job.tried += 1;
        job.password = candidate;
        job.status = "found";
        finishJob(job);
        return;
      }
      job.tried += 1;
      if (++sinceYield >= 32) {
        sinceYield = 0;
        await new Promise((resolvePromise) => setImmediate(resolvePromise));
      }
    }
    job.status = "exhausted";
  } catch (error) {
    job.status = "error";
    job.errorMessage = errorMessage(error);
  }
  finishJob(job);
}
async function startCrack(args, context) {
  if (!isRecord(args)) throw new Error("crack \u53C2\u6570\u5FC5\u987B\u662F\u5BF9\u8C61\u3002");
  const active = [...jobs.values()].filter((job2) => job2.status === "running" || job2.status === "cancelling").length;
  if (active >= MAX_JOBS) throw new Error(`MCP \u5E76\u53D1\u4EFB\u52A1\u6570\u5DF2\u8FBE ${MAX_JOBS} \u4E0A\u9650\u3002`);
  const path2 = asString(args.file_path);
  if (!path2) throw new Error("crack \u7F3A\u5C11\u6709\u6548\u7684 file_path\u3002");
  const request = attackFromArgs(args);
  const id = `mcp-job-${nextJob++}`;
  const job = { id, engine: request.engine, status: "running", tried: 0, total: 0, startedAt: Date.now(), fileName: basename(path2), cancelRequested: false, finished: false };
  jobs.set(id, job);
  try {
    const inspection = await inspectFileArchive(path2, context);
    if (!inspection.crackable || !inspection.hash) throw new Error(inspection.unrecoverableReason ?? "\u8BE5\u538B\u7F29\u5305\u5F53\u524D\u4E0D\u53EF\u5728\u672C\u5730\u78B0\u649E\u3002");
    if (request.engine === "cpu") {
      const keyspace = estimateAttackKeyspace(request.attack);
      const capped = request.cap === null ? keyspace : keyspace < BigInt(request.cap) ? keyspace : BigInt(request.cap);
      job.total = capped > BigInt(Number.MAX_SAFE_INTEGER) ? Number.MAX_SAFE_INTEGER : Number(capped);
      void runJob(job, inspection.hash.target, request.attack, request.cap, context.verifyCandidate);
      return { job_id: id, status: "running", total: job.total };
    }
    if (!inspection.hash.hashcatExportable || !inspection.hash.hashString) {
      throw new Error("\u8BE5\u538B\u7F29\u5305\u7684\u54C8\u5E0C\u65E0\u6CD5\u5BFC\u51FA\u4E3A hashcat \u683C\u5F0F\uFF0C\u6682\u4E0D\u652F\u6301 gpu-local/gpu-remote \u5F15\u64CE\u3002");
    }
    const hashString = inspection.hash.hashString;
    const hashcatMode = inspection.hash.hashcatMode;
    const limit = gpuLimitFromRequest(request);
    const deviceMode = engineDeviceModeFromArgs(args);
    const workloadProfile = engineWorkloadProfileFromArgs(args);
    job.total = limit;
    if (request.engine === "gpu-local") {
      const detection = await context.detectHashcat(context.hashcatBin);
      if (!detection.available) throw new Error("\u672C\u673A\u672A\u68C0\u6D4B\u5230\u53EF\u7528\u7684 hashcat \u53EF\u6267\u884C\u6587\u4EF6\uFF0C\u8BF7\u68C0\u67E5 NAIWAHASHKEY_MCP_HASHCAT_BIN \u6216\u5148\u5B89\u88C5 hashcat\u3002");
      const handle = context.runHashcatJob({
        hashcatBin: context.hashcatBin,
        hashString,
        hashcatMode,
        attack: request.attack,
        deviceMode,
        workloadProfile,
        gpuAvailable: detection.gpuAvailable,
        detectedDevices: detection.devices,
        limit,
        onProgress: (progress) => {
          job.tried = progress.tried;
          if (progress.total) job.total = progress.total;
        }
      });
      job.gpuHandle = handle;
      void handle.result.then((result) => {
        job.tried = result.tried;
        if (result.total) job.total = result.total;
        job.status = result.status;
        if (result.status === "found") job.password = result.password;
        if (result.status === "error") job.errorMessage = result.errorMessage;
        finishJob(job);
      });
      return { job_id: id, status: "running", total: job.total };
    }
    const started = await remoteRequest(context, "/api/jobs", {
      method: "POST",
      body: {
        hashString,
        hashcatMode,
        attack: request.attack,
        deviceMode,
        workloadProfile,
        limit
      }
    });
    const remoteJobId = asString(started.jobId);
    if (!remoteJobId) throw new Error("\u8FDC\u7A0B\u8282\u70B9\u672A\u8FD4\u56DE\u6709\u6548\u7684 jobId\u3002");
    job.remoteJobId = remoteJobId;
    return { job_id: id, status: "running", total: job.total };
  } catch (error) {
    jobs.delete(id);
    throw error;
  }
}
async function jobResult(args, context) {
  if (!isRecord(args)) throw new Error("\u53C2\u6570\u5FC5\u987B\u662F\u5BF9\u8C61\u3002");
  const id = asString(args.job_id);
  const job = id ? jobs.get(id) : void 0;
  if (!job) throw new Error("\u672A\u627E\u5230\u6307\u5B9A job_id\u3002");
  if (job.engine === "gpu-remote" && job.remoteJobId && !job.finished) {
    await refreshRemoteJob(job, context);
  }
  const elapsedMs = Date.now() - job.startedAt;
  return {
    job_id: job.id,
    status: job.status,
    tried: job.tried,
    total: job.total,
    speed: elapsedMs > 0 ? job.tried / elapsedMs * 1e3 : 0,
    elapsedMs,
    ...job.password !== void 0 ? { password: job.password } : {},
    ...job.errorMessage ? { errorMessage: job.errorMessage } : {}
  };
}
async function cancelJob(args, context) {
  if (!isRecord(args)) throw new Error("cancel_job \u53C2\u6570\u5FC5\u987B\u662F\u5BF9\u8C61\u3002");
  const id = asString(args.job_id);
  const job = id ? jobs.get(id) : void 0;
  if (!job) throw new Error("\u672A\u627E\u5230\u6307\u5B9A job_id\u3002");
  if (!job.finished) {
    if (job.engine === "cpu") {
      if (job.status === "running") {
        job.cancelRequested = true;
        job.status = "cancelling";
      }
    } else if (job.engine === "gpu-local") {
      const handle = job.gpuHandle;
      handle?.cancel();
      if (handle) await handle.result;
    } else if (job.engine === "gpu-remote" && job.remoteJobId) {
      try {
        await remoteRequest(context, `/api/jobs/${encodeURIComponent(job.remoteJobId)}/cancel`, { method: "POST" });
      } catch (error) {
        job.errorMessage = errorMessage(error);
      }
      await refreshRemoteJob(job, context);
    }
  }
  return { job_id: id, status: job.status };
}
var crackProperties = {
  file_path: { type: "string" },
  engine: { type: "string", enum: [...ENGINES] },
  device_mode: { type: "string", enum: ["gpu", "auto", "cpu"] },
  workload_profile: { type: "integer", minimum: 1, maximum: 4 },
  attack_mode: { type: "string", enum: ["dictionary", "mask", "bruteforce", "rules"] },
  candidates: { type: "array", items: { type: "string" }, maxItems: MAX_INLINE_CANDIDATES },
  wordlist_ids: { type: "array", items: { type: "string" }, maxItems: 32 },
  mask: { type: "string" },
  custom1: { type: "string" },
  custom2: { type: "string" },
  custom3: { type: "string" },
  custom4: { type: "string" },
  bruteforce: {
    type: "object",
    properties: {
      digits: { type: "boolean" },
      lower: { type: "boolean" },
      upper: { type: "boolean" },
      symbols: { type: "boolean" },
      customChars: { type: "string" },
      minLength: { type: "integer", minimum: 1, maximum: 8 },
      maxLength: { type: "integer", minimum: 1, maximum: 8 }
    }
  },
  rules: {
    type: "object",
    properties: {
      enabledRules: { type: "array", items: { type: "string", enum: ["capitalize", "upper", "lower", "reverse", "duplicate", "appendDigits", "appendYears", "appendSymbols", "leet"] } },
      includeOriginal: { type: "boolean" }
    }
  },
  max_attempts: { type: "integer", minimum: 1, maximum: MAX_INLINE_CANDIDATES }
};
var TOOLS = [
  { name: "extract_hash", description: "Inspect a local ZIP/RAR5/7z archive and extract its hashcat-compatible hash", inputSchema: { type: "object", properties: { file_path: { type: "string" } }, required: ["file_path"] } },
  { name: "crack", description: "Start a bounded archive password recovery job on the CPU sandbox, a local GPU (hashcat), or a remote GPU worker", inputSchema: { type: "object", properties: crackProperties, required: ["file_path"] } },
  { name: "get_job", description: "Get recovery job status and result", inputSchema: { type: "object", properties: { job_id: { type: "string" } }, required: ["job_id"] } },
  { name: "cancel_job", description: "Cancel a running recovery job", inputSchema: { type: "object", properties: { job_id: { type: "string" } }, required: ["job_id"] } },
  { name: "list_history", description: "List recent MCP recovery history", inputSchema: { type: "object", properties: {} } },
  { name: "list_wordlists", description: "List built-in wordlists", inputSchema: { type: "object", properties: {} } },
  { name: "detect_engine", description: "Detect which crack engines (cpu / gpu-local / gpu-remote) are currently available", inputSchema: { type: "object", properties: { engine: { type: "string", enum: [...ENGINES] } } } }
];
async function callTool(name, args, context) {
  switch (name) {
    case "extract_hash":
      return extractHash(args, context);
    case "crack":
      return startCrack(args, context);
    case "get_job":
      return jobResult(args, context);
    case "cancel_job":
      return cancelJob(args, context);
    case "list_history":
      return { history: history.map(({ password, ...record }) => record) };
    case "list_wordlists":
      return { wordlists: BUILTIN_WORDLISTS.map((list) => ({ id: list.id, name: list.name, count: list.count, description: list.description })) };
    case "detect_engine":
      return detectEngine(args, context);
    default:
      throw new Error(`\u672A\u77E5 MCP \u5DE5\u5177\uFF1A${name}`);
  }
}
function response(id, result, error) {
  if (id === void 0) return null;
  return error ? { jsonrpc: "2.0", id, error } : { jsonrpc: "2.0", id, result };
}
function validId(value) {
  return value === null || typeof value === "string" || typeof value === "number" && Number.isFinite(value);
}
function validateRequest(value) {
  if (!isRecord(value)) return null;
  if (value.jsonrpc !== "2.0" || typeof value.method !== "string" || value.method.length === 0) return null;
  if ("id" in value && !validId(value.id)) return null;
  return { jsonrpc: "2.0", id: value.id, method: value.method, params: value.params };
}
async function handleJsonRpc(value, context) {
  const request = validateRequest(value);
  if (!request) {
    const id = isRecord(value) && "id" in value && validId(value.id) ? value.id : null;
    return response(id, void 0, { code: -32600, message: "Invalid Request" });
  }
  try {
    switch (request.method) {
      case "initialize":
        return response(request.id, { protocolVersion: PROTOCOL_VERSION, capabilities: { tools: {} }, serverInfo: { name: "naiwahashkey-mcp", version: "0.3.0" } });
      case "notifications/initialized":
        return null;
      case "ping":
        return response(request.id, {});
      case "tools/list":
        return response(request.id, { tools: TOOLS });
      case "tools/call": {
        if (!isRecord(request.params)) throw new Error("tools/call \u7F3A\u5C11\u53C2\u6570\u5BF9\u8C61\u3002");
        const name = asString(request.params.name);
        if (!name) throw new Error("tools/call \u7F3A\u5C11\u5DE5\u5177\u540D\u79F0\u3002");
        const result = await callTool(name, request.params.arguments ?? {}, context);
        return response(request.id, { content: [{ type: "text", text: JSON.stringify(result) }], structuredContent: result });
      }
      default:
        throw new Error(`\u4E0D\u652F\u6301\u7684 MCP \u65B9\u6CD5\uFF1A${request.method}`);
    }
  } catch (error) {
    return response(request.id, void 0, { code: -32e3, message: errorMessage(error) });
  }
}
function createMcpServer(options = {}) {
  const context = {
    allowedRoot: resolve(options.allowedRoot ?? process2.env.NAIWAHASHKEY_MCP_ROOT ?? process2.cwd()),
    verifyCandidate: options.verifyCandidate ?? verifyCandidate,
    inspectArchive: options.inspectArchive ?? inspectArchive,
    hashcatBin: options.hashcatBin ?? process2.env.NAIWAHASHKEY_MCP_HASHCAT_BIN ?? "hashcat",
    remoteEndpoint: options.remoteEndpoint ?? process2.env.NAIWAHASHKEY_MCP_REMOTE_ENDPOINT ?? null,
    remoteToken: options.remoteToken ?? process2.env.NAIWAHASHKEY_MCP_REMOTE_TOKEN ?? null,
    detectHashcat: options.detectHashcat ?? detectHashcat,
    runHashcatJob: options.runHashcatJob ?? runHashcatJob,
    fetchFn: options.fetchFn ?? fetch
  };
  return { handle: (value) => handleJsonRpc(value, context) };
}
async function runStdioServer(input = process2.stdin, output = process2.stdout) {
  const server = createMcpServer();
  let buffer2 = Buffer.alloc(0);
  let discarding = false;
  for await (const chunk of input) {
    buffer2 = Buffer.concat([buffer2, Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)]);
    let newline;
    while ((newline = buffer2.indexOf(10)) >= 0) {
      const line = buffer2.subarray(0, newline);
      buffer2 = buffer2.subarray(newline + 1);
      const oversized = discarding || line.length > MAX_RPC_LINE_BYTES;
      discarding = false;
      if (line.length === 0 || line.length === 1 && line[0] === 13) continue;
      if (oversized) {
        output.write(`${JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32600, message: "JSON-RPC request line exceeds 1 MiB" } })}
`);
        continue;
      }
      let parsed;
      try {
        parsed = JSON.parse(line.toString("utf8"));
      } catch {
        output.write(`${JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } })}
`);
        continue;
      }
      const reply = await server.handle(parsed);
      if (reply) output.write(`${JSON.stringify(reply)}
`);
    }
    if (buffer2.length > MAX_RPC_LINE_BYTES) {
      output.write(`${JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32600, message: "JSON-RPC request line exceeds 1 MiB" } })}
`);
      buffer2 = Buffer.alloc(0);
      discarding = true;
    }
  }
}
function isDirectCliExecution(metaUrl, argv1) {
  if (!argv1) return false;
  const modulePath = fileURLToPath(metaUrl);
  try {
    return realpathSync(modulePath) === realpathSync(argv1);
  } catch {
    return resolve(modulePath) === resolve(argv1);
  }
}
if (isDirectCliExecution(import.meta.url, process2.argv[1])) {
  runStdioServer().catch((error) => {
    console.error(errorMessage(error));
    process2.exitCode = 1;
  });
}
export {
  createMcpServer,
  isDirectCliExecution,
  runStdioServer,
  sanitizeMcpErrorMessage
};

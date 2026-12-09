/**
 * Bounded pure-TypeScript LZMA1/LZMA2 decoder used for local 7z verification.
 * The range-coder and LZ decoder core is adapted from the MIT/Apache-2.0
 * `lzma1` TypeScript port of XZ for Java (itself 0BSD, by Lasse Collin and
 * Igor Pavlov). The public entry points at the bottom add strict input and
 * output bounds required for hostile archive inputs in a browser.
 */

// ---- range-coder.ts ----
/**
 * Constants shared by the range encoder and decoder.
 *
 * Ported from XZ for Java (0BSD), `src/org/tukaani/xz/rangecoder/RangeCoder.java`,
 * by Lasse Collin and Igor Pavlov. The Java code's `(range & TOP_MASK) == 0`
 * test appears here as the unsigned comparison `range < TOP_VALUE`.
 *
 * LZMA's entropy coder is a binary range coder: every coded bit has an
 * adaptive probability (an 11-bit integer, the chance that the bit is 0)
 * that is updated after each use.
 */

/** When the range drops below this value, one byte is shifted in or out. */
export const TOP_VALUE = 1 << 24;

export const BIT_MODEL_TOTAL_BITS = 11;
export const BIT_MODEL_TOTAL = 1 << BIT_MODEL_TOTAL_BITS;

/** Initial probability: 0 and 1 are equally likely. */
export const PROB_INIT = BIT_MODEL_TOTAL / 2;

/** Adaptation speed of the probabilities. */
export const MOVE_BITS = 5;

/** Probability array. Each entry is an 11-bit probability of a 0 bit. */
export type Probs = Uint16Array;

export function initProbs(probs: Probs): void {
	probs.fill(PROB_INIT);
}

// ---- lz-decoder.ts ----
/**
 * Decoder-side LZ window: a circular buffer holding the most recent output
 * (the dictionary), which matches copy from.
 *
 * The buffer starts small and doubles until it reaches the dictionary size,
 * so small outputs don't allocate the whole dictionary up front, unless
 * `preallocate` is set. Bytes are passed to `sink` before they get
 * overwritten.
 *
 * Ported from XZ for Java (0BSD), `src/org/tukaani/xz/lz/LZDecoder.java`,
 * by Lasse Collin and Igor Pavlov; the fixed dictionary buffer flushed by
 * the caller became this growing buffer with a sink, and the Java code's
 * mid-match output limit (`pendingLen`) is not needed, because
 * `LzmaDecoder` enforces its output limit, the declared size or the end of
 * an LZMA2 chunk, before each match.
 */
export class LzDecoder {
	// Not private: `copyUncompressed` and `resetDictionary` in
	// lzma2-decoder.ts use them. As methods here they would ship in every
	// bundle, and as a subclass they make LZMA2 decoding about 10% slower on
	// Node.
	buf: Uint8Array;
	private readonly maxSize: number;
	private readonly sink: (chunk: Uint8Array) => void;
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
	constructor(dictSize: number, sink: (chunk: Uint8Array) => void, preallocate = false) {
		this.maxSize = dictSize;
		this.buf = new Uint8Array(preallocate ? dictSize : Math.min(dictSize, 1 << 16));
		this.sink = sink;
	}

	/** Returns the byte `dist + 1` positions back. */
	getByte(dist: number): number {
		let offset = this.pos - dist - 1;
		if (offset < 0) {
			offset += this.buf.length;
		}
		return this.buf[offset];
	}

	putByte(byte: number): void {
		this.buf[this.pos++] = byte;

		if (this.pos === this.buf.length) {
			this.onBufferEnd();
		}
	}

	/** Copies `len` bytes starting `dist + 1` positions back. */
	repeat(dist: number, len: number): void {
		const history = this.wrapped ? this.buf.length : this.pos;
		if (dist < 0 || dist >= history) {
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
				// Source and destination don't overlap.
				buf.copyWithin(this.pos, back, back + count);
				this.pos += count;
			} else {
				// A forward byte copy repeats short distances correctly.
				for (let i = 0; i < count; ++i) {
					buf[this.pos++] = buf[back + i];
				}
			}

			len -= count;

			if (this.pos === buf.length) {
				this.onBufferEnd();
			}
		}
	}

	/** Passes all pending bytes to the sink. */
	flush(): void {
		if (this.pos > this.start) {
			this.sink(this.buf.subarray(this.start, this.pos));
		}
		this.start = this.pos;
	}

	/** Grows the buffer, or passes its bytes to the sink and wraps around. */
	onBufferEnd(): void {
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
}

// ---- range-decoder.ts ----
/**
 * Range decoder reading from an in-memory byte array.
 *
 * Ported from XZ for Java (0BSD), `src/org/tukaani/xz/rangecoder/RangeDecoder.java`
 * and `RangeDecoderFromStream.java`, by Lasse Collin and Igor Pavlov.
 *
 * Integer adaptations: `range` and `code` are unsigned 32-bit values in
 * regular numbers (`<<` followed by `>>> 0`), so `Integer.compareUnsigned`
 * becomes a plain `<`, and `(range & TOP_MASK) == 0` becomes `range <
 * TOP_VALUE`. In `decodeDirectBits`, `(code - range) >>> 31` wraps to the
 * same 32-bit pattern as Java's int subtraction.
 *
 * Contract adaptations: instead of an input stream, the input arrives in
 * chunks (`setInput`) and running out of it throws, so a truncated stream
 * is detected like the Java code's read past the end of the stream. An
 * LZMA2 chunk is a buffer with spare bytes after its data, and a read into
 * them makes the chunk fail, at the latest at its end check in
 * `lzma2-decoder.ts`.
 */


/** Number of bytes the range decoder reads on initialization. */
export const RANGE_DECODER_INIT_SIZE = 5;

/**
 * Upper bound of input bytes a single symbol can consume. The range decoder
 * reads at most one byte per bit, and the longest symbol (a match with the
 * largest distance) is 48 bits.
 *
 * XZ for Java has no such constant, because it reads from a stream. It lives
 * here rather than in `alone-decoder.ts`, so that a bundle that decodes only
 * LZMA2 doesn't pull in the `.lzma` decoder.
 */
export const INPUT_MARGIN = 64;

export class RangeDecoder {
	range = 0;
	code = 0;
	input: Uint8Array = new Uint8Array(0);
	/** Position of the next unread input byte. */
	pos = 0;

	/** Reads the initial bytes from `input` starting at `pos`. */
	init(input: Uint8Array, pos: number): void {
		this.setInput(input, pos);

		if (this.readByte() !== 0x00) {
			throw new Error("Corrupted input: invalid range coder header");
		}

		this.range = 0xFFFFFFFF;
		this.code = 0;
		for (let i = 1; i < RANGE_DECODER_INIT_SIZE; ++i) {
			this.code = ((this.code << 8) | this.readByte()) >>> 0;
		}

		if (this.code === this.range) {
			throw new Error("Corrupted input: invalid range coder header");
		}
	}

	/** Continues decoding from a different buffer (used when streaming). */
	setInput(input: Uint8Array, pos: number): void {
		this.input = input;
		this.pos = pos;
	}

	/** True when the encoder's flush bytes have been consumed exactly. */
	isFinished(): boolean {
		return this.code === 0;
	}

	private readByte(): number {
		if (this.pos >= this.input.length) {
			throw new Error("Truncated input");
		}
		return this.input[this.pos++];
	}

	normalize(): void {
		if (this.range < TOP_VALUE) {
			this.code = ((this.code << 8) | this.readByte()) >>> 0;
			this.range = (this.range << 8) >>> 0;
		}
	}

	decodeBit(probs: Probs, index: number): number {
		this.normalize();

		const prob = probs[index];
		const bound = (this.range >>> BIT_MODEL_TOTAL_BITS) * prob;
		let bit: number;

		if (this.code < bound) {
			this.range = bound;
			probs[index] = prob + ((BIT_MODEL_TOTAL - prob) >>> MOVE_BITS);
			bit = 0;
		} else {
			this.range -= bound;
			this.code -= bound;
			probs[index] = prob - (prob >>> MOVE_BITS);
			bit = 1;
		}

		return bit;
	}

	decodeBitTree(probs: Probs, offset: number, bits: number): number {
		let symbol = 1;

		do {
			symbol = (symbol << 1) | this.decodeBit(probs, offset + symbol);
		} while (symbol < 1 << bits);

		return symbol - (1 << bits);
	}

	decodeReverseBitTree(probs: Probs, offset: number, bits: number): number {
		let symbol = 1;
		let i = 0;
		let result = 0;

		do {
			const bit = this.decodeBit(probs, offset + symbol);
			symbol = (symbol << 1) | bit;
			result |= bit << i++;
		} while (symbol < 1 << bits);

		return result;
	}

	decodeDirectBits(count: number): number {
		let result = 0;

		do {
			this.normalize();

			this.range >>>= 1;
			// 1 when code < range as 32-bit values (the subtraction wraps
			// to the same bit pattern as Java's int arithmetic).
			const t = (this.code - this.range) >>> 31;
			this.code = (this.code - (this.range & (t - 1))) >>> 0;
			result = (result << 1) | (1 - t);
		} while (--count !== 0);

		return result;
	}
}

// ---- lzma-coder.ts ----
/**
 * Probability models and state machine shared by the LZMA encoder and decoder.
 *
 * Ported from XZ for Java (0BSD), `src/org/tukaani/xz/lzma/LZMACoder.java`
 * and `State.java`, by Lasse Collin and Igor Pavlov.
 *
 * The nested coder classes of the Java code (`LiteralCoder.LiteralSubcoder`,
 * `LengthCoder`) are top-level classes here, because TypeScript has no inner
 * classes; subclasses in the encoder and decoder files pass their outer
 * coder explicitly where Java captures it implicitly.
 */


export const POS_STATES_MAX = 1 << 4;

export const MATCH_LEN_MIN = 2;
export const LOW_SYMBOLS = 1 << 3;
export const MID_SYMBOLS = 1 << 3;
export const HIGH_SYMBOLS = 1 << 8;
export const MATCH_LEN_MAX = MATCH_LEN_MIN + LOW_SYMBOLS + MID_SYMBOLS + HIGH_SYMBOLS - 1; // 273

/**
 * Layout of a length coder, relative to its offset. Lengths 2-9 use a
 * `low` tree, 10-17 a `mid` tree (both per position state), and 18-273 the
 * `high` tree.
 */
export const LEN_CHOICE = 0;
export const LEN_CHOICE2 = 1;
export const LEN_LOW = 2; // [posState][LOW_SYMBOLS]
export const LEN_MID = LEN_LOW + POS_STATES_MAX * LOW_SYMBOLS; // [posState][MID_SYMBOLS]
export const LEN_HIGH = LEN_MID + POS_STATES_MAX * MID_SYMBOLS;
export const LEN_SIZE = LEN_HIGH + HIGH_SYMBOLS;

export const DIST_STATES = 4;
export const DIST_SLOTS = 1 << 6;
/** Bits of a distance slot: the depth of the slot bit trees. */
export const DIST_SLOT_BITS = 6;
export const DIST_MODEL_START = 4;
export const DIST_MODEL_END = 14;
export const FULL_DISTANCES = 1 << (DIST_MODEL_END / 2);

export const ALIGN_BITS = 4;
export const ALIGN_SIZE = 1 << ALIGN_BITS;
export const ALIGN_MASK = ALIGN_SIZE - 1;

/** Number of recent match distances ("reps") that can be reused cheaply. */
export const REPS = 4;

/** Distances are coded with different probabilities for lengths 2, 3, 4 and 5+. */
export function getDistState(len: number): number {
	return len < DIST_STATES + MATCH_LEN_MIN
		? len - MATCH_LEN_MIN
		: DIST_STATES - 1;
}

/** Number of probabilities of a coder with `lc` and `lp` literal bits. */
export function probsSize(lc: number, lp: number): number {
	return LITERAL + (0x300 << (lc + lp));
}

/**
 * The coder state remembers the kinds of the most recent symbols
 * (literal, match, long rep, short rep). It selects which probabilities
 * are used for the next symbol.
 */
export class State {
	static readonly STATES = 12;

	private state = 0;

	constructor(other?: State) {
		if (other !== undefined) {
			this.state = other.state;
		}
	}

	reset(): void {
		this.state = LIT_LIT;
	}

	get(): number {
		return this.state;
	}

	set(other: State): void {
		this.state = other.state;
	}

	updateLiteral(): void {
		this.state = stateAfterLiteral(this.state);
	}

	updateMatch(): void {
		this.state = stateAfterMatch(this.state);
	}

	updateLongRep(): void {
		this.state = stateAfterLongRep(this.state);
	}

	updateShortRep(): void {
		this.state = stateAfterShortRep(this.state);
	}

	isLiteral(): boolean {
		return isLiteralState(this.state);
	}
}

export const STATES = State.STATES;

const LIT_STATES = 7;

const LIT_LIT = 0;
const SHORTREP_LIT_LIT = 3;
const LIT_MATCH = 7;
const LIT_LONGREP = 8;
const LIT_SHORTREP = 9;
const NONLIT_MATCH = 10;
const NONLIT_REP = 11;

/*
 * The transitions of `State` on a plain state value, so that the optimum
 * search can keep its per-position states as numbers. `State`'s methods
 * call these, so the state machine is written once.
 */

export function stateAfterLiteral(state: number): number {
	if (state <= SHORTREP_LIT_LIT) {
		return LIT_LIT;
	} else if (state <= LIT_SHORTREP) {
		return state - 3;
	} else {
		return state - 6;
	}
}

export function stateAfterMatch(state: number): number {
	return state < LIT_STATES ? LIT_MATCH : NONLIT_MATCH;
}

export function stateAfterLongRep(state: number): number {
	return state < LIT_STATES ? LIT_LONGREP : NONLIT_REP;
}

export function stateAfterShortRep(state: number): number {
	return state < LIT_STATES ? LIT_SHORTREP : NONLIT_REP;
}

export function isLiteralState(state: number): boolean {
	return state < LIT_STATES;
}

/**
 * Layout of the probability array. All probabilities of a coder live in one
 * `Uint16Array`, like in the LZMA SDK and liblzma, instead of the
 * Java code's per-model arrays: one allocation, and the hot loops index a
 * single array.
 *
 * Bit trees of `2^n` leaves occupy `2^n` entries starting at their offset;
 * index 0 of a tree is unused.
 */
export const IS_MATCH = 0; // [state][posState]
export const IS_REP = IS_MATCH + STATES * POS_STATES_MAX; // [state]
export const IS_REP0 = IS_REP + STATES; // [state]
export const IS_REP1 = IS_REP0 + STATES; // [state]
export const IS_REP2 = IS_REP1 + STATES; // [state]
export const IS_REP0_LONG = IS_REP2 + STATES; // [state][posState]
/** Bit trees of 6 bits per distance state. */
export const DIST_SLOT_OFFSET = IS_REP0_LONG + STATES * POS_STATES_MAX;
/** Reverse bit trees for the low bits of distances in slots 4-13. */
export const DIST_SPECIAL = DIST_SLOT_OFFSET + DIST_STATES * DIST_SLOTS;
/** Reverse bit tree for the lowest 4 bits of distances in slots 14+. */
export const DIST_ALIGN = DIST_SPECIAL + FULL_DISTANCES - DIST_MODEL_END;
export const MATCH_LEN = DIST_ALIGN + ALIGN_SIZE;
export const REP_LEN = MATCH_LEN + LEN_SIZE;
/** `2^(lc + lp)` literal coders of 0x300 probabilities each. */
export const LITERAL = REP_LEN + LEN_SIZE;

/**
 * Offset of the reverse bit tree for the footer bits of `distSlot` (4-13).
 * The trees are packed like in the LZMA SDK: the tree of a slot starts at
 * `base - distSlot - 1` where `base` is the slot's lowest distance, so the
 * trees of all slots fill `FULL_DISTANCES - DIST_MODEL_END` entries.
 */
export function distSpecialOffset(distSlot: number, base: number): number {
	return DIST_SPECIAL + base - distSlot - 1;
}

export abstract class LzmaCoder {
	readonly posMask: number;

	readonly reps = new Int32Array(REPS);
	readonly state = new State();

	readonly probs: Probs;

	/**
	 * @param probs Probability array to reuse, of `probsSize(lc, lp)` entries.
	 *        Its contents are overwritten by `reset()`.
	 */
	constructor(lc: number, lp: number, pb: number, probs?: Probs) {
		this.posMask = (1 << pb) - 1;
		this.probs = probs ?? new Uint16Array(probsSize(lc, lp));
	}

	reset(): void {
		this.reps[0] = 0;
		this.reps[1] = 0;
		this.reps[2] = 0;
		this.reps[3] = 0;
		this.state.reset();

		initProbs(this.probs);
	}
}

export abstract class LiteralCoder {
	private readonly lc: number;
	private readonly literalPosMask: number;

	constructor(lc: number, lp: number) {
		this.lc = lc;
		this.literalPosMask = (1 << lp) - 1;
	}

	getSubcoderIndex(prevByte: number, pos: number): number {
		const low = prevByte >> (8 - this.lc);
		const high = (pos & this.literalPosMask) << this.lc;
		return low + high;
	}
}

export abstract class LiteralSubcoder {
	readonly probs: Probs;
	/** Offset of this subcoder's 0x300 probabilities in `probs`. */
	readonly literalOffset: number;

	constructor(probs: Probs, literalOffset: number) {
		this.probs = probs;
		this.literalOffset = literalOffset;
	}
}

export abstract class LengthCoder {
	readonly probs: Probs;
	/** Offset of this length coder in `probs`. */
	readonly coder: number;

	constructor(probs: Probs, coder: number) {
		this.probs = probs;
		this.coder = coder;
	}
}

// ---- lzma-decoder.ts ----
/**
 * LZMA decoder: turns range-coded symbols back into literals and matches.
 *
 * Ported from XZ for Java (0BSD), `src/org/tukaani/xz/lzma/LZMADecoder.java`,
 * by Lasse Collin and Igor Pavlov.
 *
 * Contract adaptations, pinned by the recorded malformed-stream
 * expectations in `fixtures/malformed.json` and
 * `fixtures/raw-malformed.json`:
 * - `decode(outLimit, inLimit)` drives the loop by the number of bytes
 *   produced (`outPos`) and the input position, instead of the Java code's
 *   `LZDecoder` window limit, because the input arrives in chunks and the
 *   output goes to a sink. `outPos` also provides the position bits
 *   (`posState` and the literal subcoder index). The Java code reads them
 *   from `LZDecoder.getPos()`, its position in a circular dictionary
 *   buffer that `LZMAInputStream.getDictSize` and
 *   `LZMA2InputStream.getDictSize` round up to a multiple of 16 for exactly
 *   this purpose, so that position equals `outPos` modulo 16. LZMA2 sets
 *   `outPos` to the bytes since the last dictionary reset, where
 *   `LZDecoder.reset` puts the Java position back to 0. The position masks
 *   keep at most the low 4 bits (`pb`, `lp` <= 4), so the two agree for
 *   every dictionary size.
 * - The end marker returns `true` instead of surfacing as the error the
 *   Java code's `lz.repeat` raises for it; a match that would cross the
 *   output limit, the declared size or the end of an LZMA2 chunk, is an
 *   error.
 * - `decode` can also stop at the first symbol boundary at or after
 *   `pauseAt`, so that the async functions can call back while decoding.
 *   The Java code stops exactly at its window limit, in the middle of a
 *   match if need be (`LZDecoder.pendingLen`); nothing here needs that.
 */


/** Distance value that marks the end of the stream (0xFFFFFFFF as int32). */
const END_MARKER_DIST = -1;

export class LzmaDecoder extends LzmaCoder {
	// Package-private in Java: the literal subdecoders read these.
	readonly lz: LzDecoder;
	readonly rc: RangeDecoder;
	private readonly literalDecoder: LiteralDecoder;
	private readonly matchLenDecoder = new LengthDecoder(this.probs, MATCH_LEN);
	private readonly repLenDecoder = new LengthDecoder(this.probs, REP_LEN);

	/** Bytes decoded so far; for LZMA2, since the last dictionary reset. */
	outPos = 0;

	/**
	 * @param probs Probability array of an earlier decoder to reuse, of
	 *        `probsSize(lc, lp)` entries; a new one is allocated without it.
	 */
	constructor(lz: LzDecoder, rc: RangeDecoder, lc: number, lp: number, pb: number, probs?: Uint16Array) {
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
	private endMarkerDetected(): boolean {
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
	decode(outLimit: number, inLimit: number, pauseAt = outLimit): boolean {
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
				const len = rc.decodeBit(this.probs, IS_REP + this.state.get()) === 0
					? this.decodeMatch(posState)
					: this.decodeRepMatch(posState);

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

	private decodeMatch(posState: number): number {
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
			this.reps[0] = (2 | (distSlot & 1)) << limit;

			if (distSlot < DIST_MODEL_END) {
				this.reps[0] |= this.rc.decodeReverseBitTree(this.probs, distSpecialOffset(distSlot, this.reps[0]), limit);
			} else {
				this.reps[0] |= this.rc.decodeDirectBits(limit - ALIGN_BITS) << ALIGN_BITS;
				this.reps[0] |= this.rc.decodeReverseBitTree(this.probs, DIST_ALIGN, ALIGN_BITS);
			}
		}

		return len;
	}

	private decodeRepMatch(posState: number): number {
		if (this.rc.decodeBit(this.probs, IS_REP0 + this.state.get()) === 0) {
			if (this.rc.decodeBit(this.probs, IS_REP0_LONG + (this.state.get() << 4) + posState) === 0) {
				this.state.updateShortRep();
				return 1;
			}
		} else {
			let tmp: number;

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
}

class LiteralDecoder extends LiteralCoder {
	private readonly decoder: LzmaDecoder;
	private readonly subdecoders: LiteralSubdecoder[];

	constructor(decoder: LzmaDecoder, lc: number, lp: number) {
		super(lc, lp);
		this.decoder = decoder;

		this.subdecoders = Array.from(
			{ length: 1 << (lc + lp) },
			(_, i) => new LiteralSubdecoder(decoder, LITERAL + 0x300 * i),
		);
	}

	decode(): void {
		const decoder = this.decoder;
		// The Java code reads the position bits from the dictionary
		// position; `outPos` is equivalent (see the module comment).
		const i = this.getSubcoderIndex(decoder.lz.getByte(0), decoder.outPos);
		this.subdecoders[i].decode();
	}
}

class LiteralSubdecoder extends LiteralSubcoder {
	private readonly decoder: LzmaDecoder;

	constructor(decoder: LzmaDecoder, literalOffset: number) {
		super(decoder.probs, literalOffset);
		this.decoder = decoder;
	}

	decode(): void {
		const decoder = this.decoder;
		const rc = decoder.rc;
		const probs = this.probs;
		let symbol = 1;

		if (decoder.state.isLiteral()) {
			do {
				symbol = (symbol << 1) | rc.decodeBit(probs, this.literalOffset + symbol);
			} while (symbol < 0x100);
		} else {
			let matchByte = decoder.lz.getByte(decoder.reps[0]);
			let offset = 0x100;
			let matchBit: number;
			let bit: number;

			do {
				matchByte <<= 1;
				matchBit = matchByte & offset;
				bit = rc.decodeBit(probs, this.literalOffset + offset + matchBit + symbol);
				symbol = (symbol << 1) | bit;
				offset &= (0 - bit) ^ ~matchBit;
			} while (symbol < 0x100);
		}

		decoder.lz.putByte(symbol & 0xFF);
		decoder.state.updateLiteral();
	}
}

class LengthDecoder extends LengthCoder {
	decode(rc: RangeDecoder, posState: number): number {
		if (rc.decodeBit(this.probs, this.coder + LEN_CHOICE) === 0) {
			return rc.decodeBitTree(this.probs, this.coder + LEN_LOW + posState * LOW_SYMBOLS, 3) + MATCH_LEN_MIN;
		}

		if (rc.decodeBit(this.probs, this.coder + LEN_CHOICE2) === 0) {
			return rc.decodeBitTree(this.probs, this.coder + LEN_MID + posState * MID_SYMBOLS, 3) + MATCH_LEN_MIN + LOW_SYMBOLS;
		}

		return rc.decodeBitTree(this.probs, this.coder + LEN_HIGH, 8) + MATCH_LEN_MIN + LOW_SYMBOLS + MID_SYMBOLS;
	}
}

// ---- lzma2-decoder.ts ----
/**
 * Decoder for raw LZMA2 data, the chunked format inside `.xz` blocks and
 * 7z LZMA2 entries. LZMA2 has no header of its own. The container stores
 * the dictionary size.
 *
 * Each chunk starts with a control byte:
 *
 * | control   | chunk                                                  |
 * | --------- | ------------------------------------------------------ |
 * | 0x00      | end of the data                                        |
 * | 0x01      | uncompressed, dictionary reset                         |
 * | 0x02      | uncompressed, no reset                                 |
 * | 0x80-0x9F | LZMA, no reset                                         |
 * | 0xA0-0xBF | LZMA, state reset                                      |
 * | 0xC0-0xDF | LZMA, state reset and new properties                   |
 * | 0xE0-0xFF | LZMA, dictionary reset, state reset and new properties |
 *
 * The sizes follow as big-endian values minus one, then the data:
 *
 * | bytes | uncompressed chunk | LZMA chunk                                 |
 * | ----- | ------------------ | ------------------------------------------ |
 * | 1-2   | size               | uncompressed size, bits 0-15; bits 16-20   |
 * |       |                    | are the low 5 bits of the control byte     |
 * | 3-4   |                    | compressed size                            |
 * | 5     |                    | `(pb * 5 + lp) * 9 + lc`, 0xC0 and up      |
 *
 * The first chunk has to reset the dictionary, and after a dictionary reset
 * the next LZMA chunk has to set properties. Every LZMA chunk starts a new
 * range coder, and LZMA2 doesn't use the end marker of the LZMA layer.
 *
 * Input may arrive in pieces. The decoder copies uncompressed chunks as
 * they arrive and decodes an LZMA chunk once its compressed data, at most
 * 64 KiB, is complete.
 *
 * Ported from XZ for Java (0BSD), `src/org/tukaani/xz/LZMA2InputStream.java`,
 * with `rangecoder/RangeDecoderFromBuffer.java` and the LZMA2-only methods of
 * `lz/LZDecoder.java` as functions, by Lasse Collin and Igor Pavlov.
 */


const COMPRESSED_SIZE_MAX = 1 << 16;

/** Largest chunk header: control byte, two sizes and the properties. */
const CHUNK_HEADER_SIZE_MAX = 6;

export class Lzma2Decoder {
	private readonly lz: LzDecoder;
	private readonly rc = new RangeDecoder();
	private lzma: LzmaDecoder | null = null;

	private uncompressedSize = 0;
	private compressedSize = 0;
	private isLzmaChunk = false;

	private needDictReset = true;
	private needProps = true;
	private endReached = false;

	/**
	 * Bytes decoded since the last dictionary reset. LZMA's position bits
	 * come from it. XZ for Java reads it from the dictionary
	 * (`lz.getPos()`); `LzmaDecoder` counts it in `outPos`.
	 */
	private outPos = 0;
	/** Header of the next chunk, collected until it is complete. */
	private readonly header = new Uint8Array(CHUNK_HEADER_SIZE_MAX);
	private headerPos = 0;
	/**
	 * Compressed data of the current LZMA chunk, collected until it is
	 * complete. `INPUT_MARGIN` bytes after the data leave room for corrupt
	 * input, which can make the decoder read past it.
	 */
	private readonly inBuf = new Uint8Array(COMPRESSED_SIZE_MAX + INPUT_MARGIN);
	private inPos = 0;

	private _outputLength = 0;
	private _inputPos = 0;

	/**
	 * @param dictSize Dictionary size in bytes
	 * @param sink Receives decompressed data. The chunk is only valid during
	 *        the call.
	 */
	constructor(dictSize: number, sink: (chunk: Uint8Array) => void) {
		this.lz = new LzDecoder(dictSize, sink);
	}

	/**
	 * Approximate memory needed to decode, in KiB, as XZ for Java's
	 * `LZMA2InputStream.getMemoryUsage` computes it.
	 */
	static getMemoryUsageKb(dictSize: number): number {
		// The base state is around 30-40 KiB (probabilities etc.), the range
		// decoder needs COMPRESSED_SIZE_MAX bytes for buffering, and the LZ
		// decoder needs a dictionary buffer.
		return 40 + COMPRESSED_SIZE_MAX / 1024 + Math.floor(getDictSize(dictSize) / 1024);
	}

	/** Bytes of output decoded so far, which `decodeInMemory` pauses on. */
	get outputLength(): number {
		return this._outputLength;
	}

	/** Bytes of input consumed so far by `decodeInMemory`. */
	get inputPos(): number {
		return this._inputPos;
	}

	/** Decodes as much of `input` as possible. */
	write(input: Uint8Array): void {
		this.decode(input, 0, Infinity);
	}

	/** Throws if the data ended before its end marker. */
	end(): void {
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
	decodeInMemory(input: Uint8Array, pauseAt: number): boolean {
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
	private decode(input: Uint8Array, pos: number, pauseAt: number): number {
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
	private readChunkHeader(input: Uint8Array, pos: number): number {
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

	private decodeChunkHeader(): void {
		const header = this.header;
		const control = header[0];

		if (control === 0x00) {
			this.endReached = true;
			return;
		}

		if (control >= 0xE0 || control === 0x01) {
			this.needProps = true;
			this.needDictReset = false;
			resetDictionary(this.lz);
			this.outPos = 0;
		} else if (this.needDictReset) {
			throw new Error("Corrupted input: the first LZMA2 chunk doesn't reset the dictionary");
		}

		if (control >= 0x80) {
			this.isLzmaChunk = true;

			this.uncompressedSize = (control & 0x1F) << 16;
			this.uncompressedSize += readUnsignedShort(header, 1) + 1;

			// XZ for Java reads the compressed data here; `decode` collects
			// it instead.
			this.compressedSize = readUnsignedShort(header, 3) + 1;
			this.inPos = 0;

			if (control >= 0xC0) {
				this.needProps = false;
				this.decodeProps(header[5]);
			} else if (this.needProps) {
				throw new Error("Corrupted input: LZMA2 chunk without properties");
			} else if (control >= 0xA0) {
				this.lzma!.reset();
			}
		} else if (control > 0x02) {
			throw new Error("Corrupted input: invalid LZMA2 control byte");
		} else {
			this.isLzmaChunk = false;
			this.uncompressedSize = readUnsignedShort(header, 1) + 1;
		}
	}

	private decodeProps(props: number): void {
		if (props > (4 * 5 + 4) * 9 + 8) {
			throw new Error("Corrupted input: invalid LZMA2 properties");
		}

		const pb = (props / (9 * 5)) | 0;
		props -= pb * 9 * 5;
		const lp = (props / 9) | 0;
		const lc = props - lp * 9;

		if (lc + lp > 4) {
			throw new Error("Corrupted input: invalid LZMA2 properties");
		}

		this.lzma = new LzmaDecoder(this.lz, this.rc, lc, lp, pb);
	}

	private decodeLzmaChunk(): void {
		const lzma = this.lzma!;
		const outLimit = this.outPos + this.uncompressedSize;

		prepareInputBuffer(this.rc, this.inBuf, this.compressedSize);
		lzma.outPos = this.outPos;
		lzma.decode(outLimit, this.compressedSize);

		// Decoding stops before the chunk's size when it reads past the
		// chunk's data or decodes an end marker. XZ for Java throws in both
		// cases. A match that would cross the chunk's end throws in
		// `decode`, which XZ for Java detects with `lz.hasPending()`.
		if (lzma.outPos !== outLimit || !isChunkFinished(this.rc, this.compressedSize)) {
			throw new Error("Corrupted input: LZMA2 chunk doesn't match its sizes");
		}

		this.outPos = outLimit;
		this._outputLength += this.uncompressedSize;
		this.uncompressedSize = 0;
	}
}

/**
 * Copies `len` bytes of uncompressed data from `input` at `inPos` into the
 * dictionary: `LZDecoder.copyUncompressed`. XZ for Java copies up to the end
 * of the buffer and leaves the rest to its caller; this copy continues past
 * the end like `repeat`.
 */
export function copyUncompressed(lz: LzDecoder, input: Uint8Array, inPos: number, len: number): void {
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

/**
 * Empties the dictionary, so matches can't reach back before this point:
 * `LZDecoder.reset`.
 */
export function resetDictionary(lz: LzDecoder): void {
	// In XZ for Java the caller flushes first. Here the sink has to get the
	// pending bytes before the positions restart, or they are lost.
	lz.flush();
	lz.start = 0;
	lz.pos = 0;
	lz.wrapped = false;
	// getByte(0) has to return 0x00 when nothing has been decoded.
	lz.buf[lz.buf.length - 1] = 0x00;
}

/**
 * Starts decoding the `len` bytes of chunk data at the start of `input`:
 * `RangeDecoderFromBuffer.prepareInputBuffer`. Every LZMA chunk starts a new
 * range coder.
 */
function prepareInputBuffer(rc: RangeDecoder, input: Uint8Array, len: number): void {
	if (len < RANGE_DECODER_INIT_SIZE) {
		throw new Error("Corrupted input: LZMA2 chunk is too short");
	}

	rc.init(input, 0);
}

/**
 * True when the chunk's `len` bytes have been consumed exactly and the range
 * coder is finished: `RangeDecoderFromBuffer.isFinished`.
 */
function isChunkFinished(rc: RangeDecoder, len: number): boolean {
	return rc.pos === len && rc.code === 0;
}

/** Size of the chunk header that starts with `control`. */
function chunkHeaderSize(control: number): number {
	if (control >= 0xC0) {
		return 6;
	}
	if (control >= 0x80) {
		return 5;
	}
	if (control === 0x01 || control === 0x02) {
		return 3;
	}

	// The end marker, or an invalid control byte, which throws
	return 1;
}

function readUnsignedShort(bytes: Uint8Array, pos: number): number {
	return (bytes[pos] << 8) | bytes[pos + 1];
}

/**
 * Dictionary size rounded up to a multiple of 16, as XZ for Java allocates
 * it, so the memory needed matches its numbers.
 */
function getDictSize(dictSize: number): number {
	// Not `(dictSize + 15) & ~15`, which turns sizes of 2 GiB and up negative.
	return Math.ceil(dictSize / 16) * 16;
}

// ---- bounded one-shot API ----
export const LZMA_BROWSER_MAX_OUTPUT_BYTES = 16 * 1024 * 1024;

function decodeLzmaProperties(props: Uint8Array): { lc: number; lp: number; pb: number; dictSize: number } {
  if (props.length !== 5) throw new Error("LZMA 属性必须是 5 字节");
  let encoded = props[0];
  if (encoded >= 9 * 5 * 5) throw new Error("LZMA 属性编码无效");
  const lc = encoded % 9;
  encoded = Math.floor(encoded / 9);
  const lp = encoded % 5;
  const pb = Math.floor(encoded / 5);
  if (lc + lp > 4) throw new Error("LZMA literal 属性无效");
  const view = new DataView(props.buffer, props.byteOffset, props.byteLength);
  const dictSize = view.getUint32(1, true);
  return { lc, lp, pb, dictSize };
}

function collectOutput(expectedSize: number, maxOutput: number): {
  sink: (chunk: Uint8Array) => void;
  finish: () => Uint8Array;
} {
  if (!Number.isSafeInteger(expectedSize) || expectedSize < 0) throw new Error("解压声明大小无效");
  if (expectedSize > Math.min(maxOutput, LZMA_BROWSER_MAX_OUTPUT_BYTES)) {
    throw new Error(`解压输出超过 ${Math.floor(Math.min(maxOutput, LZMA_BROWSER_MAX_OUTPUT_BYTES) / 1024 / 1024)} MiB 浏览器安全上限`);
  }
  const output = new Uint8Array(expectedSize);
  let written = 0;
  return {
    sink(chunk) {
      if (written + chunk.length > expectedSize) throw new Error("LZMA 输出超过声明大小");
      output.set(chunk, written);
      written += chunk.length;
    },
    finish() {
      if (written !== expectedSize) throw new Error("LZMA 输出大小与声明不符");
      return output;
    },
  };
}

function collectPrefixOutput(prefixSize: number, maxOutput: number): {
  sink: (chunk: Uint8Array) => void;
  finish: () => Uint8Array;
} {
  if (!Number.isSafeInteger(prefixSize) || prefixSize < 0) throw new Error("解压声明大小无效");
  if (prefixSize > Math.min(maxOutput, LZMA_BROWSER_MAX_OUTPUT_BYTES)) {
    throw new Error(`解压输出超过 ${Math.floor(Math.min(maxOutput, LZMA_BROWSER_MAX_OUTPUT_BYTES) / 1024 / 1024)} MiB 浏览器安全上限`);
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
      if (produced < prefixSize) throw new Error("LZMA 输出大小与声明不符");
      return output;
    },
  };
}

/** Decode raw LZMA1 data using 7z's 5-byte coder properties and a known output size. */
export function decodeLzma1(input: Uint8Array, props: Uint8Array, expectedSize: number, maxOutput = LZMA_BROWSER_MAX_OUTPUT_BYTES): Uint8Array {
  const { lc, lp, pb, dictSize } = decodeLzmaProperties(props);
  const collector = collectOutput(expectedSize, maxOutput);
  const effectiveDict = Math.max(1, Math.min(dictSize, expectedSize + 1));
  const lz = new LzDecoder(effectiveDict, collector.sink);
  const rc = new RangeDecoder();
  rc.init(input, 0);
  const decoder = new LzmaDecoder(lz, rc, lc, lp, pb);
  const endMarker = decoder.decode(expectedSize, Infinity);
  if (!endMarker && decoder.outPos !== expectedSize) throw new Error("LZMA 输入截断或损坏");
  lz.flush();
  return collector.finish();
}

function lzma2DictionarySize(prop: number): number {
  if (prop > 40) throw new Error("LZMA2 字典属性无效");
  if (prop === 40) return 0xffffffff;
  return (2 | (prop & 1)) << (Math.floor(prop / 2) + 11);
}

/** Decode raw LZMA2 data using 7z's single dictionary-size property byte. */
export function decodeLzma2(input: Uint8Array, props: Uint8Array, expectedSize: number, maxOutput = LZMA_BROWSER_MAX_OUTPUT_BYTES): Uint8Array {
  if (props.length !== 1) throw new Error("LZMA2 属性必须是 1 字节");
  const collector = collectOutput(expectedSize, maxOutput);
  const dictSize = Math.min(lzma2DictionarySize(props[0]), Math.max(1, expectedSize + 1));
  const decoder = new Lzma2Decoder(dictSize, collector.sink);
  decoder.decodeInMemory(input, Infinity);
  return collector.finish();
}

/**
 * Decode only the first `prefixSize` bytes of a raw LZMA1 stream. Matches may
 * cross that boundary, so the underlying decoder is allowed to overshoot by
 * one symbol; the collector stores only the bounded prefix.
 */
export function decodeLzma1Prefix(
  input: Uint8Array,
  props: Uint8Array,
  prefixSize: number,
  totalUncompressedSize: number,
  maxOutput = LZMA_BROWSER_MAX_OUTPUT_BYTES,
): Uint8Array {
  if (!Number.isSafeInteger(totalUncompressedSize) || totalUncompressedSize < prefixSize) throw new Error("LZMA 解压声明大小无效");
  const { lc, lp, pb, dictSize } = decodeLzmaProperties(props);
  const collector = collectPrefixOutput(prefixSize, maxOutput);
  const effectiveDict = Math.max(1, Math.min(dictSize, prefixSize + 274));
  const lz = new LzDecoder(effectiveDict, collector.sink);
  const rc = new RangeDecoder();
  rc.init(input, 0);
  const decoder = new LzmaDecoder(lz, rc, lc, lp, pb);
  decoder.decode(totalUncompressedSize, Infinity, prefixSize);
  lz.flush();
  return collector.finish();
}

/** Decode and retain only the first `prefixSize` bytes of a raw LZMA2 stream. */
export function decodeLzma2Prefix(
  input: Uint8Array,
  props: Uint8Array,
  prefixSize: number,
  maxOutput = LZMA_BROWSER_MAX_OUTPUT_BYTES,
): Uint8Array {
  if (props.length !== 1) throw new Error("LZMA2 属性必须是 1 字节");
  const collector = collectPrefixOutput(prefixSize, maxOutput);
  const maxOvershootOutput = prefixSize + 2 * 1024 * 1024 + 1;
  const dictSize = Math.min(lzma2DictionarySize(props[0]), Math.max(1, maxOvershootOutput));
  const decoder = new Lzma2Decoder(dictSize, collector.sink);
  decoder.decodeInMemory(input, prefixSize);
  return collector.finish();
}

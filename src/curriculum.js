/**
 * Structured 6-module Bitcoin & Applied Cryptography curriculum.
 * Pure ES Module with zero external dependencies.
 */

export const MODULES = Object.freeze([
  Object.freeze({
    id: '01',
    title: 'Cryptographic Hashing',
    durationMinutes: 35,
    summary:
      'Covers SHA-256, double-SHA-256 (HASH256), and RIPEMD-160 (HASH160) as used across Bitcoin transaction IDs, block headers, and address generation. Explores preimage resistance, second-preimage resistance, and collision resistance.',
    keyConcepts: Object.freeze([
      'SHA-256 compression function and avalanche effect',
      'HASH256 (SHA256(SHA256(x))) for block headers and txids',
      'HASH160 (RIPEMD160(SHA256(x))) for compact public key hashes',
      'Collision, preimage, and second-preimage resistance bounds'
    ]),
    sections: Object.freeze([
      Object.freeze({
        heading: '1.1 SHA-256 Internals: Merkle–Damgård & 64 Compression Rounds',
        body:
          'SHA-256 (FIPS 180-4) processes arbitrary-length messages using the Merkle–Damgård construction. First, the input is padded with a single 1-bit, enough 0-bits to reach 448 mod 512 bits, and a 64-bit big-endian integer encoding the original message bit-length. Each 512-bit block is expanded into sixty-four 32-bit message schedule words W[0..63] and fed into 64 compression rounds using eight 32-bit working registers (a..h), initialized from the fractional parts of the square roots of the first 8 primes (0x6a09e667 .. 0x5be0cd19), and 64 round constants K[0..63] from the cube roots of the first 64 primes. Every round computes two temporary words with bitwise rotations (Σ0, Σ1) and boolean mixing functions (Ch, Maj), producing a strong avalanche effect: flipping a single input bit flips ~50% of output bits.',
        codeExample:
          'Ch(e,f,g)  = (e & f) ^ (~e & g)\nMaj(a,b,c) = (a & b) ^ (a & c) ^ (b & c)\nΣ0(a)      = ROTR(a,2)  ^ ROTR(a,13) ^ ROTR(a,22)\nΣ1(e)      = ROTR(e,6)  ^ ROTR(e,11) ^ ROTR(e,25)\nT1 = h + Σ1(e) + Ch(e,f,g) + K[t] + W[t]  (mod 2^32)\nT2 = Σ0(a) + Maj(a,b,c)                   (mod 2^32)'
      }),
      Object.freeze({
        heading: '1.2 Double-SHA-256 (HASH256) vs. HASH160',
        body:
          'Bitcoin rarely invokes raw SHA-256 once. For block headers, transaction IDs (txids), and Merkle tree internal nodes, Bitcoin applies HASH256(x) = SHA256(SHA256(x)), mitigating length-extension attacks inherent to Merkle–Damgård hashes. For P2PKH and P2WPKH public key hashes, Bitcoin applies HASH160(x) = RIPEMD160(SHA256(x)), composing two independent compression designs while shrinking the digest from 32 bytes (256 bits) to 20 bytes (160 bits) to keep on-chain scripts and human-facing addresses compact.',
        codeExample:
          'HASH256(x) = SHA-256( SHA-256(x) )      // 32 bytes (256 bits): txids, block hashes, Merkle nodes\nHASH160(x) = RIPEMD-160( SHA-256(x) )   // 20 bytes (160 bits): P2PKH / P2WPKH pubkey hashes'
      }),
      Object.freeze({
        heading: '1.3 Security Properties & Birthday Bounds',
        body:
          'A cryptographic hash of output length n bits aims for three distinct properties: (1) Preimage resistance — given h, finding x with H(x) = h takes ~2^n work (~2^256 for SHA-256); (2) Second-preimage resistance — given x1, finding x2 ≠ x1 with H(x2) = H(x1) takes ~2^n work; (3) Collision resistance — finding any pair x1 ≠ x2 with H(x1) = H(x2) takes ~2^(n/2) work due to the birthday paradox (~2^128 for SHA-256 and ~2^80 for RIPEMD-160). Bitcoin relies on collision resistance for commitments such as P2SH script hashes and txids, and on preimage resistance for Proof-of-Work and hashlocks (HTLCs).'
      })
    ]),
    labCommand: 'node ../bitcoin-cryptography-verifier/src/cli.js hash "bitcoin"',
    quiz: Object.freeze({
      question: 'Why does Bitcoin apply HASH160 instead of raw SHA-256 when creating P2PKH and P2WPKH pubkey hashes?',
      options: Object.freeze([
        'To shorten the digest from 32 bytes to 20 bytes while keeping a strong hash commitment',
        'To make the digest decryptable using a secp256k1 private key',
        'To bypass the need for checksums in legacy addresses',
        'To increase block header size for miners'
      ]),
      answerIndex: 0,
      explanation:
        'HASH160 computes RIPEMD160(SHA256(pubkey)), reducing the hash output from 256 bits (32 bytes) to 160 bits (20 bytes) for smaller outputs and addresses.'
    })
  }),
  Object.freeze({
    id: '02',
    title: 'Keys & secp256k1 Signatures',
    durationMinutes: 45,
    summary:
      'Introduces elliptic curve scalar multiplication on secp256k1, compressed vs uncompressed public keys, ECDSA signature verification, and BIP-340 Schnorr signatures used by Taproot.',
    keyConcepts: Object.freeze([
      'secp256k1 curve equation y^2 = x^3 + 7 over F_p',
      'Private scalar d and public point Q = d * G',
      'Compressed (33-byte) vs uncompressed (65-byte) public keys',
      'ECDSA nonce hygiene and BIP-340 Schnorr linearity'
    ]),
    sections: Object.freeze([
      Object.freeze({
        heading: '2.1 The secp256k1 Curve & Public Key Compression',
        body:
          'Bitcoin uses the Koblitz elliptic curve secp256k1 defined over the prime field F_p by y^2 = x^3 + 7 (mod p), where p = 2^256 - 2^32 - 977. A private key is a uniformly random scalar d in [1, n - 1], where n is the prime order of the base point G. The public key is the point Q = d · G computed via double-and-add scalar multiplication; recovering d from Q is the Elliptic Curve Discrete Logarithm Problem (ECDLP). Because the curve equation yields at most two y values (even or odd) for each x, a compressed public key drops the full 32-byte y-coordinate and stores a 1-byte parity prefix (0x02 for even y, 0x03 for odd y) plus the 32-byte x-coordinate (33 bytes total, versus 65 bytes uncompressed with prefix 0x04).',
        codeExample:
          'Curve: y^2 ≡ x^3 + 7 (mod p)\np = 0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEFFFFFC2F\nn = 0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141\nUncompressed pubkey: 0x04 || x (32B) || y (32B)  = 65 bytes\nCompressed pubkey:   (0x02 | 0x03) || x (32B)    = 33 bytes'
      }),
      Object.freeze({
        heading: '2.2 ECDSA Signing, Verification & the Nonce-Reuse Catastrophe',
        body:
          'An ECDSA signature (r, s) on message hash z selects an ephemeral secret nonce k in [1, n - 1], computes R = k · G with r = R.x mod n, and sets s = k^-1 (z + r·d) mod n. If the SAME nonce k is ever reused across two distinct messages z1 and z2 with the same private key d, both signatures share the same r value, allowing anyone to algebraically recover k and immediately extract the private key d. Modern wallets eliminate this catastrophic failure mode by deriving k deterministically via RFC 6979 (HMAC-SHA256 over d and z).',
        codeExample:
          '// Nonce reuse recovery (if r is identical for z1 != z2):\nk = (z1 - z2) * (s1 - s2)^(-1) mod n\nd = (s1 * k - z1) * r^(-1)    mod n'
      }),
      Object.freeze({
        heading: '2.3 BIP-340 Schnorr Signatures & Linearity',
        body:
          'Activated with Taproot (BIP-340 / BIP-341 / BIP-342), Schnorr signatures replace ECDSA with a simpler, provably secure construction using 32-byte x-only public keys (implicitly even y) and 64-byte signatures (R.x, s). Because s = k + e·d (mod n) is strictly linear in k and d, multiple signers can aggregate their public keys and signatures into a single 64-byte signature (e.g., MuSig2) that is indistinguishable on-chain from a single-key spend, improving both privacy and block-space efficiency. Verifiers can also batch-verify multiple Schnorr signatures faster than verifying each individually.'
      })
    ]),
    labCommand: 'node ../bitcoin-cryptography-verifier/src/cli.js verify-key',
    quiz: Object.freeze({
      question: 'What is the byte length of a compressed secp256k1 public key?',
      options: Object.freeze([
        '20 bytes',
        '32 bytes',
        '33 bytes',
        '65 bytes'
      ]),
      answerIndex: 2,
      explanation:
        'A compressed public key stores a 1-byte parity prefix (0x02 for even y, 0x03 for odd y) followed by the 32-byte x-coordinate, totaling 33 bytes.'
    })
  }),
  Object.freeze({
    id: '03',
    title: 'Addresses & Checksums (Base58Check / BIP-173 / BIP-350)',
    durationMinutes: 40,
    summary:
      'Compares human-facing Bitcoin address encodings: legacy Base58Check (P2PKH/P2SH), Bech32 (BIP-173, SegWit v0), and Bech32m (BIP-350, Taproot v1+). Demonstrates how error-detecting checksums prevent typos.',
    keyConcepts: Object.freeze([
      'Base58Check alphabet and 4-byte double-SHA-256 checksum',
      'Bech32 (BIP-173) BCH error-detecting code for witness v0',
      'Bech32m (BIP-350) constant adjustment fixing the length-extension mutation',
      'Human-readable part (HRP) separation for mainnet vs testnet'
    ]),
    sections: Object.freeze([
      Object.freeze({
        heading: '3.1 Base58Check: Legacy P2PKH & P2SH Addresses',
        body:
          'Legacy Bitcoin addresses encode a 1-byte version prefix (0x00 for mainnet P2PKH starting with "1", 0x05 for P2SH starting with "3") concatenated with a 20-byte HASH160 payload and a 4-byte checksum taken from the first four bytes of HASH256(version || payload). The Base58 alphabet removes visually ambiguous characters (0, O, I, l) as well as punctuation (+, /) so double-clicking selects the entire address. While the 32-bit checksum catches ~99.99999998% of random typos, Base58Check is case-sensitive, inefficient in QR codes, and provides no algebraic guarantee for locating where an error occurred.',
        codeExample:
          'payload   = version (1B) || hash160 (20B)\nchecksum  = HASH256(payload)[0..3]       // first 4 bytes\naddress   = Base58Encode(payload || checksum)'
      }),
      Object.freeze({
        heading: '3.2 Bech32 (BIP-173): BCH Codes & Human-Readable Prefixes',
        body:
          'Bech32 (BIP-173) encodes native SegWit v0 outputs (P2WPKH and P2WSH) using a 32-character lowercase-only alphabet ("qpzry9x8gf2tvdw0s3jn54khce6mua7l") that is more compact in alphanumeric QR codes. Each address consists of a human-readable part (HRP: "bc" for mainnet, "tb" for testnet, "bcrt" for regtest), the separator "1", a 5-bit witness version, 5-bit-grouped witness program data, and a 6-character BCH checksum computed with the polymod polynomial over GF(32). Bech32 guarantees detection of up to 4 substitution errors anywhere in the address and can even pinpoint errors in software.',
        codeExample:
          'hrp       = "bc" (mainnet) | "tb" (testnet)\nformat    = <hrp> + "1" + <witness_version> + <5-bit data> + <6-char BCH checksum>\nBIP-173   : polymod(...) == 1           // SegWit v0 only\nBIP-350   : polymod(...) == 0x2bc830a3  // SegWit v1+ (Taproot)'
      }),
      Object.freeze({
        heading: '3.3 BIP-350 Bech32m & the Length-Extension Mutation',
        body:
          'Security researchers discovered a subtle flaw in BIP-173 Bech32: if a valid address ends in the character "p", inserting or deleting one or more "q" characters immediately before it produces another valid checksum for witness versions whose program length is not strictly constrained. BIP-350 solves this cleanly without changing the BCH generator or alphabet—it simply changes the final checksum XOR constant from 1 (Bech32) to 0x2bc830a3 (Bech32m). Today, wallets MUST use Bech32 for witness v0 (bc1q...) and Bech32m for witness v1+ including Taproot (bc1p...).'
      })
    ]),
    labCommand: 'node ../bitcoin-cryptography-verifier/src/cli.js address tb1qw508d6qejxtdg4y5r3zarvary0c5xw7kxpjzsx',
    quiz: Object.freeze({
      question: 'Which encoding standard is required for SegWit version 1 (Taproot) addresses?',
      options: Object.freeze([
        'Base58Check',
        'Bech32 (BIP-173)',
        'Bech32m (BIP-350)',
        'Raw hexadecimal'
      ]),
      answerIndex: 2,
      explanation:
        'BIP-350 defines Bech32m, which updates the BCH checksum constant to avoid the Bech32 length-extension weakness for witness versions 1 and higher, including Taproot (v1).'
    })
  }),
  Object.freeze({
    id: '04',
    title: 'Blocks, Merkle Trees & SPV Proofs',
    durationMinutes: 40,
    summary:
      'Examines the 80-byte block header, binary Merkle tree construction with double-SHA-256 internal nodes, and how Simplified Payment Verification (SPV) clients validate transaction inclusion in logarithmic space.',
    keyConcepts: Object.freeze([
      '80-byte block header fields and Merkle root commitment',
      'Binary Merkle tree hashing and odd-leaf duplication',
      'O(log n) Merkle inclusion proofs for SPV clients',
      'Transaction malleability and BIP-141 witness commitment'
    ]),
    sections: Object.freeze([
      Object.freeze({
        heading: '4.1 The 80-Byte Block Header',
        body:
          'Every Bitcoin block header is exactly 80 bytes: version (4 bytes), hashPrevBlock (32 bytes), hashMerkleRoot (32 bytes), timestamp (4 bytes), compact target nBits (4 bytes), and nonce (4 bytes). Because the header is fixed-size and commits to all transactions solely via the 32-byte Merkle root, light clients can sync the entire chain of headers in tens of megabytes rather than downloading hundreds of gigabytes of full blocks.',
        codeExample:
          'Header (80B) = version (4B) | prevBlock (32B) | merkleRoot (32B)\n             | timestamp (4B) | nBits (4B) | nonce (4B)'
      }),
      Object.freeze({
        heading: '4.2 Merkle Tree Construction & CVE-2012-2459',
        body:
          'A Bitcoin Merkle tree hashes pairs of child nodes using HASH256(left || right). Whenever a level has an odd number of nodes, the final node is duplicated and hashed with itself: HASH256(last || last). This odd-leaf duplication introduced CVE-2012-2459: two different transaction lists—such as [A, B, C] and [A, B, C, C]—yield the exact same Merkle root. If a node cached an invalid mutated block hash before rejecting the duplicate txid, it could permanently reject the valid block. Modern full nodes defend against this by never caching block hashes solely as invalid without checking the exact transaction list.'
      }),
      Object.freeze({
        heading: '4.3 O(log n) SPV Proofs & BIP-141 Witness Commitment',
        body:
          'Simplified Payment Verification (SPV) clients verify that a transaction is included in a block by downloading only the 80-byte header and the O(log2 n) sibling hashes along the branch from the leaf txid to the Merkle root—for 1,024 transactions, only 10 sibling hashes (320 bytes). With SegWit (BIP-141), witness data is excluded from the txid to prevent third-party transaction malleability, and a separate witness Merkle root (using wtxids, with the coinbase wtxid set to 32 zero bytes) is committed inside an OP_RETURN output in the coinbase transaction.'
      })
    ]),
    labCommand: 'node ../bitcoin-cryptography-verifier/src/cli.js merkle',
    quiz: Object.freeze({
      question: 'In a Merkle tree with 1,024 transactions, how many sibling hashes are needed in an inclusion proof for one transaction?',
      options: Object.freeze([
        '10',
        '32',
        '512',
        '1,024'
      ]),
      answerIndex: 0,
      explanation:
        'Because log2(1,024) = 10, a verifier only needs 10 sibling hashes along the path from the leaf to the Merkle root.'
    })
  }),
  Object.freeze({
    id: '05',
    title: 'Consensus, Proof-of-Work & Full-Node Verification',
    durationMinutes: 50,
    summary:
      'Details how Bitcoin full nodes independently enforce consensus rules without trusting miners: difficulty target encoding (nBits), chain work accumulation, block validation order, and the UTXO set.',
    keyConcepts: Object.freeze([
      'Compact target representation (nBits) and SHA-256d PoW inequality',
      'Accumulated chain work vs raw block height',
      'Independent full-node validation vs SPV assumptions',
      'Difficulty retargeting every 2,016 blocks'
    ]),
    sections: Object.freeze([
      Object.freeze({
        heading: '5.1 Compact Target (nBits) & the PoW Inequality',
        body:
          'A block header satisfies Proof-of-Work when its HASH256 digest, interpreted as a 256-bit little-endian unsigned integer, is less than or equal to the 256-bit target T decoded from the 4-byte compact field nBits (1-byte exponent E, 3-byte mantissa M). The expected number of hashes required to find a valid block is approximately 2^256 / (T + 1).',
        codeExample:
          'target = M * 2^(8 * (E - 3))\nvalid  = HASH256(header_80B) <= target'
      }),
      Object.freeze({
        heading: '5.2 Difficulty Retargeting Every 2,016 Blocks',
        body:
          'To maintain an average block interval of 10 minutes regardless of global hash rate, every 2,016 blocks (nominally 2 weeks = 1,209,600 seconds) every full node deterministically computes the actual elapsed time between the first and last block of the epoch, clamps it to [1/4, 4] of the expected timespan to prevent extreme swings, and scales the target proportionally: new_target = old_target * (actual_timespan / 1,209,600), capped at the genesis powLimit.'
      }),
      Object.freeze({
        heading: '5.3 Chainwork & Full-Node Sovereignty',
        body:
          'When competing valid chains exist, Bitcoin full nodes do NOT pick the chain with the most blocks; they pick the valid chain with the greatest cumulative Proof-of-Work (chainwork = sum of floor(2^256 / (T_i + 1)) across all blocks). Unlike SPV clients—which must assume miners follow monetary and script rules—full nodes independently verify every transaction input against the UTXO set, enforce the 21M BTC supply schedule, and execute every Script / Tapscript opcode locally.'
      })
    ]),
    labCommand: 'node ../bitcoin-cryptography-verifier/src/cli.js pow-target',
    quiz: Object.freeze({
      question: 'Which rule do Bitcoin full nodes use to choose between two valid competing chains?',
      options: Object.freeze([
        'The chain with the highest number of blocks regardless of difficulty',
        'The chain with the most accumulated Proof-of-Work',
        'The chain with the largest total transaction fee volume',
        'The chain mined by the oldest known pool'
      ]),
      answerIndex: 1,
      explanation:
        'Consensus selects the valid chain with the greatest cumulative Proof-of-Work (chainwork), not simply the longest block count.'
    })
  }),
  Object.freeze({
    id: '06',
    title: 'Post-Quantum Readiness (Shor / Grover / BIP-360)',
    durationMinutes: 45,
    summary:
      'Evaluates quantum threats to Bitcoin primitives: Shor’s algorithm against elliptic-curve signatures vs Grover’s quadratic speedup against SHA-256. Reviews P2QRH / BIP-360 migration strategies and hash-based signatures.',
    keyConcepts: Object.freeze([
      'Shor’s algorithm impact on ECDLP (secp256k1) and exposed pubkeys',
      'Grover’s algorithm quadratic speedup on SHA-256 preimage search',
      'Key-exposure hygiene (avoiding address reuse)',
      'BIP-360 / Pay-to-Quantum-Resistant-Hash (P2QRH) concepts'
    ]),
    sections: Object.freeze([
      Object.freeze({
        heading: '6.1 Shor’s Algorithm vs. secp256k1 (Exponential Break)',
        body:
          'A sufficiently large, fault-tolerant quantum computer running Shor’s algorithm can solve the Elliptic Curve Discrete Logarithm Problem (ECDLP) in polynomial time. This completely breaks both ECDSA and BIP-340 Schnorr signatures whenever a raw public key Q is exposed on-chain—such as in legacy P2PK outputs, Taproot (P2TR) outputs (which embed the x-only key directly in the scriptPubKey), or any reused P2PKH/P2WPKH address. Avoiding address reuse keeps unspent funds behind a HASH160 commitment until spend time.'
      }),
      Object.freeze({
        heading: '6.2 Grover’s Algorithm vs. SHA-256 (Quadratic Speedup)',
        body:
          'By contrast, Grover’s quantum search algorithm provides only a quadratic speedup for unstructured preimage search, reducing work from O(2^n) to O(2^(n/2)). For SHA-256, this lowers effective preimage security from 256 bits to roughly 128 bits—still astronomically infeasible to brute-force. Therefore, Bitcoin’s Proof-of-Work and hash commitments are far more resilient to quantum computing than its elliptic-curve signature layer.',
        codeExample:
          'Classical SHA-256 preimage: O(2^256) operations\nGrover    SHA-256 preimage: O(2^128) operations  (~128-bit effective security)'
      }),
      Object.freeze({
        heading: '6.3 BIP-360 (P2QRH) & NIST FIPS 204/205 Migration',
        body:
          'BIP-360 proposes Pay-to-Quantum-Resistant-Hash (P2QRH), a new SegWit output type that commits to quantum-resistant public keys using standardized post-quantum signature schemes—such as lattice-based ML-DSA (NIST FIPS 204, formerly Dilithium) or stateless hash-based SLH-DSA (NIST FIPS 205, formerly SPHINCS+). Because post-quantum signatures are substantially larger than 64-byte Schnorr signatures (often 2.4–17 KB), careful witness weighting, phased soft-fork activation, and user key-migration hygiene are central to long-term protocol planning.'
      })
    ]),
    labCommand: 'node ../bitcoin-cryptography-verifier/src/cli.js pq-info',
    quiz: Object.freeze({
      question: 'How does Grover’s algorithm affect the theoretical security strength of SHA-256?',
      options: Object.freeze([
        'It completely breaks SHA-256 in polynomial time',
        'It provides a quadratic speedup, roughly halving effective bit security for preimage search',
        'It only affects Base58Check encoding and not hashing',
        'It makes SHA-256 output twice as long'
      ]),
      answerIndex: 1,
      explanation:
        'Grover’s algorithm reduces unstructured brute-force search from O(2^n) to O(2^(n/2)), halving effective bit security (e.g., 256-bit to ~128-bit) rather than breaking it exponentially like Shor’s algorithm breaks ECDSA/Schnorr.'
    })
  }),
  Object.freeze({
    id: '07',
    title: 'Lightning Network: HTLCs & Sphinx Onion Routing',
    durationMinutes: 40,
    summary:
      'How Layer 2 payment channels use 2-of-2 multisig funding, Hash Time-Locked Contracts (HTLCs), revocation keys, and Sphinx onion encryption to route instant off-chain payments.',
    keyConcepts: Object.freeze([
      '2-of-2 Funding Output & Commitment Transactions',
      'Hash Time-Locked Contracts (HTLC) Preimage & CLTV',
      'Revocation Keys & Breach Remedy Penalties',
      'Sphinx Onion Routing & Per-Hop Shared Secrets'
    ]),
    sections: Object.freeze([
      Object.freeze({
        heading: '1. Payment Channels & Commitment Transactions',
        body:
          'A Lightning channel locks funds on-chain in a 2-of-2 funding output (P2WSH or Taproot). Both peers exchange signed commitment transactions off-chain that represent the latest balance split; only opening, closing, or disputing a channel touches the Bitcoin base layer.',
        codeExample:
          'funding_outpoint (2-of-2 multisig)\n  ├─ commitment_tx_n (Alice: 0.60 BTC, Bob: 0.40 BTC)\n  └─ old state n-1 invalidated via revocation key'
      }),
      Object.freeze({
        heading: '2. Hash Time-Locked Contracts (HTLCs)',
        body:
          'Multi-hop payments stay atomic without trusting intermediate nodes. The receiver generates a secret preimage R and shares H = SHA-256(R). Each hop locks funds until either R is revealed (claim path) or a decreasing CLTV timelock expires (refund path).',
        codeExample:
          'OP_IF\n  OP_SHA256 <H> OP_EQUALVERIFY <receiver_pubkey> OP_CHECKSIG\nOP_ELSE\n  <cltv_expiry> OP_CHECKLOCKTIMEVERIFY OP_DROP <sender_pubkey> OP_CHECKSIG\nOP_ENDIF'
      }),
      Object.freeze({
        heading: '3. Sphinx Onion Routing',
        body:
          'Each routing hop only decrypts its own fixed-size layer using an ephemeral secp256k1 ECDH shared secret, learning solely the previous hop, next hop, amount, and CLTV delta—never the sender, final recipient, or total route length.'
      })
    ]),
    labCommand: 'node src/cli.js module 07',
    quiz: Object.freeze({
      question:
        'Why do HTLC timelocks (CLTV) decrease at each hop from sender to receiver along a Lightning route?',
      options: Object.freeze([
        'To give intermediate nodes time to claim upstream funds after learning the preimage R before their own timeout expires',
        'To make the final receiver wait longer than intermediate nodes',
        'To reduce the size of the SHA-256 preimage hash',
        'To eliminate the need for a 2-of-2 funding transaction'
      ]),
      answerIndex: 0,
      explanation:
        'Each intermediate node must have a safe time window (cltv_expiry_delta) to claim its incoming HTLC after the outgoing hop settles with preimage R.'
    })
  }),
  Object.freeze({
    id: '08',
    title: 'Miniscript & Output Descriptors',
    durationMinutes: 40,
    summary:
      'How modern Bitcoin wallets describe exact spending conditions using human-readable Output Descriptors (BIP-380–386) and composable Miniscript policies with static safety guarantees.',
    keyConcepts: Object.freeze([
      'Output Descriptors (wpkh, wsh, tr)',
      'Miniscript Policy Compilation & Static Analysis',
      'Multisig & Timelocked Recovery Inheritance',
      'Checksums & Wallet Backup Portability'
    ]),
    sections: Object.freeze([
      Object.freeze({
        heading: '1. Why Seed Phrases Alone Are Not Enough',
        body:
          'A BIP-39 mnemonic generates private keys, but it does not record which script template or derivation path created your addresses. Output descriptors (BIP-380 through BIP-386) encode both the keys and the exact spending script with an 8-character error-detecting checksum.',
        codeExample:
          'wpkh([deadbeef/84h/0h/0h]xpub.../0/*)#checksum'
      }),
      Object.freeze({
        heading: '2. Composable Miniscript Spending Policies',
        body:
          'Miniscript compiles high-level policies—such as 2-of-3 multisig falling back to a 1-of-2 recovery path after 1 year—into safe, non-malleable Bitcoin Script with verifiable worst-case witness weight and fee bounds.',
        codeExample:
          'or_d(\n  multi(2, A, B, C),\n  and_v(v:older(52560), pk(Recovery))\n)'
      }),
      Object.freeze({
        heading: '3. Taproot Script Trees (BIP-386 tr())',
        body:
          'Under Taproot, complex Miniscript fallback branches sit inside a MAST Merkle tree. Cooperative spends use the compact key-path, keeping unspent recovery conditions completely private until needed.'
      })
    ]),
    labCommand: 'node src/cli.js module 08',
    quiz: Object.freeze({
      question: 'What critical piece of information does a BIP-380 Output Descriptor capture that a raw BIP-39 seed phrase does not?',
      options: Object.freeze([
        'The exact script template, derivation path, and multisig/timelock policy needed to reconstruct wallet addresses',
        'The current Bitcoin mempool fee rate',
        'The IP address of a Lightning routing node',
        'The plaintext password of the hardware wallet'
      ]),
      answerIndex: 0,
      explanation:
        'A seed phrase derives keys only; output descriptors record the script type, derivation paths, participating cosigners, and spending policy required for unambiguous recovery.'
    })
  })
]);

/**
 * Find a curriculum module by its two-digit string ID (e.g. '01').
 * Returns null if no module matches.
 */
export function getModuleById(id) {
  if (typeof id !== 'string') return null;
  const normalized = id.trim();
  return MODULES.find((mod) => mod.id === normalized) ?? null;
}

/**
 * Score a single-question module quiz.
 */
export function scoreQuiz({ moduleId, selectedIndex }) {
  const mod = getModuleById(moduleId);
  if (!mod) {
    throw new RangeError(`Unknown module ID: ${String(moduleId)}`);
  }
  if (!Number.isInteger(selectedIndex) || selectedIndex < 0 || selectedIndex >= mod.quiz.options.length) {
    throw new RangeError(`Invalid option index for module ${mod.id}: ${String(selectedIndex)}`);
  }
  const correct = selectedIndex === mod.quiz.answerIndex;
  return {
    moduleId: mod.id,
    selectedIndex,
    answerIndex: mod.quiz.answerIndex,
    correct,
    explanation: mod.quiz.explanation
  };
}

/**
 * Compute overall course completion progress from an array of completed module IDs.
 */
export function getCourseProgress(completedIds = []) {
  const validIds = new Set(MODULES.map((m) => m.id));
  const uniqueCompleted = new Set();
  for (const id of completedIds) {
    if (typeof id === 'string' && validIds.has(id.trim())) {
      uniqueCompleted.add(id.trim());
    }
  }
  const totalModules = MODULES.length;
  const completedCount = uniqueCompleted.size;
  const remainingCount = totalModules - completedCount;
  const percent = totalModules === 0 ? 0 : Math.round((completedCount / totalModules) * 100);
  const completedMinutes = MODULES.filter((m) => uniqueCompleted.has(m.id)).reduce(
    (sum, m) => sum + m.durationMinutes,
    0
  );
  const totalMinutes = MODULES.reduce((sum, m) => sum + m.durationMinutes, 0);

  return {
    completedIds: Array.from(uniqueCompleted).sort(),
    completedCount,
    totalModules,
    remainingCount,
    percent,
    completedMinutes,
    totalMinutes
  };
}

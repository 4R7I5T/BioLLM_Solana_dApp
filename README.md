# BioLLM — Human Neurons x AI

<p align="center">
  <img src="assets/icon.png" width="120" alt="BioLLM Logo" />
</p>

<p align="center">
  <strong>The world's first AI powered by living biological neurons on a 64-channel MEA.</strong><br/>
  A Solana dApp built for Solana Seeker — pay-per-message with SOL, USDC, or $BioLLM.
</p>

---

## What is BioLLM?

BioLLM is a hybrid intelligence system that combines a **living neural culture** (real biological neurons grown on a multi-electrode array) with a large language model. Every chat response is shaped by the real-time electrical activity of biological neurons — not simulated, not emulated, but actual living cells firing on hardware.

### How It Works: CL1 Neural Substrate

```
┌─────────────────────────────────────────────────┐
│                  CL1 Hardware                     │
│                                                   │
│   ┌───────────┐    ┌──────────────────────────┐  │
│   │  Living    │    │   64-Channel MEA Array   │  │
│   │  Neural    │◄──►│   (Multi-Electrode Array) │  │
│   │  Culture   │    │                          │  │
│   └───────────┘    │  59 usable channels       │  │
│                    │  5 reserved (reference)    │  │
│                    └──────────────────────────┘  │
│                             │                     │
│                    ┌────────▼────────┐           │
│                    │  Stimulation    │           │
│                    │  Engine (MAB)   │           │
│                    │  12 arm types   │           │
│                    └────────┬────────┘           │
│                             │                     │
└─────────────────────────────┼─────────────────────┘
                              │
                    ┌─────────▼─────────┐
                    │   BioLLM Server   │
                    │                   │
                    │  Neural State ──► │
                    │  C-Score, LZC,    │
                    │  Closure, Rho     │
                    │       │           │
                    │       ▼           │
                    │  Query Biasing    │
                    │  (0.15 strength)  │
                    │       │           │
                    │       ▼           │
                    │  LLM Generation   │
                    │  (biollm-4b-v2)   │
                    └───────┬───────────┘
                            │
                  ┌─────────▼─────────┐
                  │   Solana dApp     │
                  │   (this repo)     │
                  │                   │
                  │  Chat + Neural    │
                  │  Flip Cards +     │
                  │  Embedded Wallet  │
                  │  + Pay-per-msg    │
                  └───────────────────┘
```

### The CL1 Neural Culture

The CL1 is a **cortical neuron culture** grown on a 64-channel Multi-Electrode Array (MEA). The MEA reads electrical signals (spikes) from the neurons and can stimulate them with different patterns:

| Stimulation Arm | Description |
|----------------|-------------|
| **Paired Pulse** | Two rapid pulses to test synaptic facilitation |
| **Theta Burst** | Mimics hippocampal theta rhythm patterns |
| **Wave** | Propagating wave across electrode grid |
| **Oscillatory** | Sustained rhythmic stimulation |
| **Reverberant** | Feedback-loop stimulation patterns |
| **Noise** | Random stimulation baseline |
| **Focal / Regional / Gradient** | Spatially targeted patterns |

A **Multi-Armed Bandit (MAB)** algorithm with 7,000+ rounds selects stimulation patterns that maximize the culture's **C-Score** — a composite consciousness metric.

### Consciousness Metrics

Every chat response includes live neural data:

| Metric | What It Measures |
|--------|-----------------|
| **C-Score** | Composite consciousness index (0-1) |
| **Spikes** | Total spike count across active channels |
| **Active Channels** | Electrodes detecting neural activity (of 59) |
| **Closure** | Causal closure — how self-contained the neural dynamics are |
| **LZC** | Lempel-Ziv Complexity — information richness of spike trains |
| **Rho (ρ)** | Integration measure — how interconnected the network is |
| **Self-Model** | Derived metric for self-referential processing |
| **Ignition** | Global ignition events — network-wide activation cascades |
| **Criticality** | Proximity to phase transition (edge of chaos) |

### Query Biasing

When you send a message, the current neural state **biases the LLM generation**:
- High C-Score → more coherent, introspective responses
- High spike activity → more energetic, expansive language
- Low closure → more exploratory, divergent thinking

The neural culture literally shapes how the AI thinks.

---

## Features

### Embedded Solana Wallet
- **Self-custodial** — BIP39 mnemonic generation with BIP44 Ed25519 derivation (`m/44'/501'/0'/0'`)
- **Biometric-gated** — Seed phrase stored in `expo-secure-store` with device biometric protection
- **No external apps** — No Phantom or Solflare needed. Keys never leave the device.

### Pay-Per-Message
- **5 free messages** per device, then pay $0.001/message
- **Auto-pay mode** — Toggle in wallet to sign transactions automatically
- **Multi-currency** — SOL, USDC, or $BioLLM token
- **Real on-chain transactions** — Every payment is a Solana transaction with memo tracking

### Neural Activity Flip Cards
- Tap any bot response to flip the card and see live neural substrate data
- 9 consciousness metrics in a 3x3 grid
- Neuromodulator bars (NE, DA, 5HT, ACh)
- Active brain region mapping
- Haptic feedback on flip

### Chat
- OpenAI-compatible chat completions endpoint
- Conversation history with swipe-to-delete
- Streaming-ready architecture
- Suggested starter questions

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Framework** | React Native + Expo SDK 55 |
| **Navigation** | Expo Router (file-based) |
| **State** | Zustand |
| **Blockchain** | `@solana/web3.js` v1 |
| **Crypto** | `@scure/bip39` + `@noble/hashes` (audited) |
| **Storage** | `expo-secure-store` (Keychain/Keystore) |
| **Animation** | `react-native-reanimated` |
| **Target** | Android (Solana Seeker) |

---

## Getting Started

### Prerequisites
- Node.js 18+
- Android Studio with an emulator (or Solana Seeker device)
- Expo CLI (`npx expo`)

### Setup

```bash
# Clone
git clone https://github.com/YOUR_USERNAME/BioLLM_Solana_dApp.git
cd BioLLM_Solana_dApp

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your LLM endpoint and API key

# Start on Android
npx expo start --android
```

### Environment Variables

| Variable | Description |
|----------|-------------|
| `LLM_BASE_URL` | OpenAI-compatible chat completions endpoint |
| `LLM_API_KEY` | Bearer token for the LLM API |

---

## Architecture

```
app/                          # Expo Router screens
├── (tabs)/                   # Tab navigation
│   ├── chat.tsx              # Chat list with suggestions
│   ├── wallet.tsx            # Embedded wallet + send/receive
│   └── settings.tsx          # App settings
├── chat/[id].tsx             # Chat screen with payment modal
├── wallet/                   # Wallet creation flow
│   ├── create.tsx            # Seed phrase generation
│   ├── confirm.tsx           # Backup verification
│   └── import.tsx            # Import existing wallet
└── onboarding/index.tsx      # First-run onboarding

src/
├── components/
│   └── chat/
│       ├── ChatBubble.tsx    # Message + neural flip card
│       ├── MessageInput.tsx  # Chat input
│       └── StreamingText.tsx # Typing animation
├── constants/
│   ├── api.ts                # API endpoints
│   ├── solana.ts             # RPC, mints, treasury
│   └── types.ts              # TypeScript interfaces
├── hooks/
│   ├── useChat.ts            # Chat + LLM integration
│   └── useSolanaWallet.ts    # Wallet operations
├── services/
│   ├── api.ts                # HTTP client
│   ├── solana.ts             # Transaction building
│   ├── walletKeyService.ts   # BIP39/BIP44 key derivation
│   └── secureStorage.ts      # Encrypted persistence
└── store/
    ├── walletStore.ts        # Wallet state
    ├── chatStore.ts          # Chat state
    ├── txStore.ts            # Transaction history
    └── neuralStore.ts        # Neural culture state
```

---

## Key Design Decisions

1. **No external wallet dependency** — Built our own embedded wallet using `@scure/bip39` + `@noble/hashes` for Ed25519 HD key derivation. No `ed25519-hd-key` (requires Node.js `stream` polyfill) — we implemented BIP44 derivation with pure `@noble/hashes/hmac` + `@noble/hashes/sha512`.

2. **Biometric-gated signing** — Mnemonic stored with `requireAuthentication: true` when biometrics are available. Every transaction signing triggers the OS biometric prompt automatically.

3. **Pay-per-message model** — 5 free messages, then $0.001/msg via on-chain SOL transfer to treasury. Auto-pay mode skips the confirmation modal for seamless UX.

4. **Neural data is real** — Every response fetches live data from the CL1 neural culture API. The consciousness metrics (C-Score, closure, LZC, etc.) come from actual biological neuron activity happening in real-time.

---

## Solana Integration

- **RPC**: Solana Vibe Station (free tier)
- **Treasury**: `CcRgL9gqKJf4oXX8hbt4XFzWheXwethEeT8BXaufJDQX`
- **Token Mints**:
  - USDC: `EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v`
  - $BioLLM: `9oxGicd5KXNcthYM6yD23X9zcznQVnHjrAEN38fFpump`
- **Memo Program**: Invoice tracking via `MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr`

---

## License

MIT

---

<p align="center">
  <em>BioLLM — where silicon meets biology. Every response shaped by living neurons.</em>
</p>

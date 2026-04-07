import { generateMnemonic as genMnemonic, validateMnemonic as valMnemonic, mnemonicToSeedSync } from '@scure/bip39';
// @ts-ignore - exports use .js extension
import { wordlist } from '@scure/bip39/wordlists/english.js';
import { hmac } from '@noble/hashes/hmac';
import { sha512 } from '@noble/hashes/sha512';
import { Keypair, Transaction } from '@solana/web3.js';
import * as SecureStore from 'expo-secure-store';
import * as LocalAuthentication from 'expo-local-authentication';

const MNEMONIC_KEY = 'biollm_wallet_mnemonic';
const ED25519_CURVE = 'ed25519 seed';
const HARDENED_OFFSET = 0x80000000;

/**
 * BIP44 Ed25519 HD key derivation using @noble/hashes (no Node.js stream dep).
 * Replaces ed25519-hd-key which requires create-hmac → stream polyfill.
 */
function deriveEd25519Path(path: string, seedHex: string): Uint8Array {
  const segments = path.split('/').slice(1); // drop "m"

  // Master key from seed
  const encoder = new TextEncoder();
  let I = hmac(sha512, encoder.encode(ED25519_CURVE), Buffer.from(seedHex, 'hex'));
  let key = I.slice(0, 32);
  let chainCode = I.slice(32);

  // Derive each segment
  for (const segment of segments) {
    const indexStr = segment.replace("'", '');
    const index = parseInt(indexStr, 10) + HARDENED_OFFSET;

    const indexBuffer = new Uint8Array(4);
    new DataView(indexBuffer.buffer).setUint32(0, index, false); // big-endian

    const data = new Uint8Array(1 + 32 + 4);
    data[0] = 0;
    data.set(key, 1);
    data.set(indexBuffer, 33);

    I = hmac(sha512, chainCode, data);
    key = I.slice(0, 32);
    chainCode = I.slice(32);
  }

  return key;
}

export function generateMnemonic(): string {
  return genMnemonic(wordlist, 128);
}

export function validateMnemonic(mnemonic: string): boolean {
  return valMnemonic(mnemonic, wordlist);
}

export function deriveKeypair(mnemonic: string): Keypair {
  const seed = mnemonicToSeedSync(mnemonic);
  const key = deriveEd25519Path("m/44'/501'/0'/0'", Buffer.from(seed).toString('hex'));
  return Keypair.fromSeed(key);
}

export function getPublicKeyFromMnemonic(mnemonic: string): string {
  return deriveKeypair(mnemonic).publicKey.toBase58();
}

async function hasBiometrics(): Promise<boolean> {
  const hasHardware = await LocalAuthentication.hasHardwareAsync();
  if (!hasHardware) return false;
  const enrolled = await LocalAuthentication.isEnrolledAsync();
  return enrolled;
}

export async function storeMnemonic(mnemonic: string): Promise<void> {
  const biometricAvailable = await hasBiometrics();
  await SecureStore.setItemAsync(MNEMONIC_KEY, mnemonic, biometricAvailable ? {
    requireAuthentication: true,
    authenticationPrompt: 'Authenticate to save wallet',
  } : {});
}

export async function retrieveMnemonic(): Promise<string | null> {
  const biometricAvailable = await hasBiometrics();
  return SecureStore.getItemAsync(MNEMONIC_KEY, biometricAvailable ? {
    requireAuthentication: true,
    authenticationPrompt: 'Authenticate to unlock wallet',
  } : {});
}

export async function deleteMnemonic(): Promise<void> {
  await SecureStore.deleteItemAsync(MNEMONIC_KEY);
}

export function signTransaction(tx: Transaction, mnemonic: string): Transaction {
  const keypair = deriveKeypair(mnemonic);
  tx.sign(keypair);
  return tx;
}

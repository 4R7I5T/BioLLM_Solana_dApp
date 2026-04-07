import {
  Connection,
  PublicKey,
  Transaction,
  SystemProgram,
  TransactionInstruction,
  LAMPORTS_PER_SOL,
} from '@solana/web3.js';
import {
  TREASURY_WALLET,
  BIOLLM_MINT,
  USDC_MINT,
  TOKEN_PROGRAM_ID,
  ASSOC_TOKEN_PROGRAM_ID,
  MEMO_PROGRAM_ID,
  SOLANA_RPC_ENDPOINT,
} from '../constants/solana';
import type { Currency } from '../constants/solana';
import type { PaymentParams } from '../constants/types';

const connection = new Connection(SOLANA_RPC_ENDPOINT, 'confirmed');

const TOKEN_PROGRAM = new PublicKey(TOKEN_PROGRAM_ID);
const ASSOC_TOKEN_PROGRAM = new PublicKey(ASSOC_TOKEN_PROGRAM_ID);
const MEMO_PROGRAM = new PublicKey(MEMO_PROGRAM_ID);
const TREASURY = new PublicKey(TREASURY_WALLET);

function getMintPublicKey(currency: string): PublicKey {
  if (currency === 'USDC') return new PublicKey(USDC_MINT);
  if (currency === 'BIOLLM') return new PublicKey(BIOLLM_MINT);
  throw new Error(`No mint for currency: ${currency}`);
}

/**
 * Derive the Associated Token Account (ATA) for a given mint + owner.
 */
function getAssociatedTokenAddress(mint: PublicKey, owner: PublicKey): PublicKey {
  const [ata] = PublicKey.findProgramAddressSync(
    [owner.toBuffer(), TOKEN_PROGRAM.toBuffer(), mint.toBuffer()],
    ASSOC_TOKEN_PROGRAM,
  );
  return ata;
}

/**
 * Create an idempotent instruction to create an ATA if it doesn't exist.
 */
function createAssociatedTokenAccountIdempotentInstruction(
  payer: PublicKey,
  ata: PublicKey,
  owner: PublicKey,
  mint: PublicKey,
): TransactionInstruction {
  return new TransactionInstruction({
    keys: [
      { pubkey: payer, isSigner: true, isWritable: true },
      { pubkey: ata, isSigner: false, isWritable: true },
      { pubkey: owner, isSigner: false, isWritable: false },
      { pubkey: mint, isSigner: false, isWritable: false },
      { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
      { pubkey: TOKEN_PROGRAM, isSigner: false, isWritable: false },
    ],
    programId: ASSOC_TOKEN_PROGRAM,
    data: Buffer.from([1]), // CreateIdempotent
  });
}

/**
 * Create an SPL Token transfer instruction.
 */
function createSPLTransferInstruction(
  source: PublicKey,
  destination: PublicKey,
  owner: PublicKey,
  amount: bigint,
): TransactionInstruction {
  const data = Buffer.alloc(9);
  data.writeUInt8(3, 0); // Transfer opcode
  data.writeBigUInt64LE(amount, 1);
  return new TransactionInstruction({
    keys: [
      { pubkey: source, isSigner: false, isWritable: true },
      { pubkey: destination, isSigner: false, isWritable: true },
      { pubkey: owner, isSigner: true, isWritable: false },
    ],
    programId: TOKEN_PROGRAM,
    data,
  });
}

/**
 * Build a payment transaction for the given currency.
 * Returns the serialized transaction ready for wallet signing.
 */
export async function buildPaymentTransaction(
  walletAddress: string,
  paymentParams: PaymentParams,
  currency: Currency,
): Promise<Transaction> {
  const payer = new PublicKey(walletAddress);
  const tx = new Transaction();

  if (currency === 'SOL') {
    tx.add(
      SystemProgram.transfer({
        fromPubkey: payer,
        toPubkey: TREASURY,
        lamports: paymentParams.amount,
      }),
    );
  } else if (currency === 'USDC' || currency === 'BIOLLM') {
    const mint = getMintPublicKey(currency);
    const sourceAta = getAssociatedTokenAddress(mint, payer);
    const destAta = getAssociatedTokenAddress(mint, TREASURY);

    // Create treasury ATA if needed (idempotent)
    tx.add(createAssociatedTokenAccountIdempotentInstruction(payer, destAta, TREASURY, mint));

    // SPL Transfer
    tx.add(createSPLTransferInstruction(sourceAta, destAta, payer, BigInt(paymentParams.amount)));
  }

  // Add memo with invoice ID
  tx.add(
    new TransactionInstruction({
      keys: [{ pubkey: payer, isSigner: true, isWritable: false }],
      programId: MEMO_PROGRAM,
      data: Buffer.from(`biollm:${paymentParams.invoiceId}`),
    }),
  );

  // Get recent blockhash
  const { blockhash, lastValidBlockHeight } = await connection.getLatestBlockhash('confirmed');
  tx.recentBlockhash = blockhash;
  tx.lastValidBlockHeight = lastValidBlockHeight;
  tx.feePayer = payer;

  return tx;
}

/**
 * Send a signed transaction and confirm it.
 */
export async function sendAndConfirmTransaction(
  signedTx: Transaction,
): Promise<string> {
  const rawTx = signedTx.serialize();
  const signature = await connection.sendRawTransaction(rawTx, {
    skipPreflight: false,
    preflightCommitment: 'processed',
  });
  return signature;
}

/**
 * Get SOL balance for a wallet.
 */
export async function getSolBalance(walletAddress: string): Promise<number> {
  const pubkey = new PublicKey(walletAddress);
  const lamports = await connection.getBalance(pubkey);
  return lamports / LAMPORTS_PER_SOL;
}

/**
 * Get SPL token balance for a wallet.
 */
export async function getTokenBalance(walletAddress: string, mintAddress: string): Promise<number> {
  try {
    const owner = new PublicKey(walletAddress);
    const mint = new PublicKey(mintAddress);
    const ata = getAssociatedTokenAddress(mint, owner);
    const balance = await connection.getTokenAccountBalance(ata);
    return balance.value.uiAmount ?? 0;
  } catch {
    return 0;
  }
}

/**
 * Format a wallet address for display (first 4 + last 4).
 */
export function formatAddress(address: string): string {
  if (address.length <= 8) return address;
  return `${address.slice(0, 4)}...${address.slice(-4)}`;
}

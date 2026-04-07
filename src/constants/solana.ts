export const TREASURY_WALLET = 'CcRgL9gqKJf4oXX8hbt4XFzWheXwethEeT8BXaufJDQX';
export const BIOLLM_MINT = '9oxGicd5KXNcthYM6yD23X9zcznQVnHjrAEN38fFpump';
export const USDC_MINT = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';

export const TOKEN_PROGRAM_ID = 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA';
export const ASSOC_TOKEN_PROGRAM_ID = 'ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL';
export const MEMO_PROGRAM_ID = 'MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr';

export const SOLANA_RPC_ENDPOINT = 'https://public.rpc.solanavibestation.com';
export const SOLANA_CLUSTER = 'mainnet-beta' as const;

export type Currency = 'SOL' | 'USDC' | 'BIOLLM' | 'USD';

export const CURRENCY_DECIMALS: Record<string, number> = {
  SOL: 9,
  USDC: 6,
  BIOLLM: 6,
};

export const CURRENCY_LABELS: Record<Currency, string> = {
  SOL: 'SOL',
  USDC: 'USDC',
  BIOLLM: '$BioLLM',
  USD: 'USD Credits',
};

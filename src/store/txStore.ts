import { create } from 'zustand';

export interface TxRecord {
  signature: string;
  currency: string;
  amount: number;
  timestamp: number;
  status: 'sent' | 'confirmed' | 'failed';
}

interface TxState {
  history: TxRecord[];
  addTx: (tx: TxRecord) => void;
  updateTxStatus: (signature: string, status: TxRecord['status']) => void;
  clearHistory: () => void;
}

export const useTxStore = create<TxState>((set) => ({
  history: [],
  addTx: (tx) => set((state) => ({ history: [tx, ...state.history].slice(0, 50) })),
  updateTxStatus: (signature, status) =>
    set((state) => ({
      history: state.history.map((t) => (t.signature === signature ? { ...t, status } : t)),
    })),
  clearHistory: () => set({ history: [] }),
}));

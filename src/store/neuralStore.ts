import { create } from 'zustand';
import type { NeuralData, CultureStatus, MachineStatus } from '../constants/types';

const emptyMachine: MachineStatus = {
  id: '',
  connected: false,
  channelActivity: {},
  avgSpikes: 0,
  cScore: 0,
  responsiveChannels: [],
  lastStimTime: 0,
};

interface NeuralState {
  latestNeural: NeuralData | null;
  culture: CultureStatus;
  isPolling: boolean;

  setLatestNeural: (data: NeuralData | null) => void;
  setCulture: (culture: CultureStatus) => void;
  updateMachineA: (data: Partial<MachineStatus>) => void;
  updateMachineB: (data: Partial<MachineStatus>) => void;
  setPolling: (polling: boolean) => void;
}

export const useNeuralStore = create<NeuralState>((set) => ({
  latestNeural: null,
  culture: {
    machineA: { ...emptyMachine, id: 'cl1-2544-149' },
    machineB: { ...emptyMachine, id: 'cl1-2544-144' },
    crossStimActive: false,
  },
  isPolling: false,

  setLatestNeural: (latestNeural) => set({ latestNeural }),
  setCulture: (culture) => set({ culture }),
  updateMachineA: (data) =>
    set((state) => ({
      culture: {
        ...state.culture,
        machineA: { ...state.culture.machineA, ...data },
      },
    })),
  updateMachineB: (data) =>
    set((state) => ({
      culture: {
        ...state.culture,
        machineB: { ...state.culture.machineB, ...data },
      },
    })),
  setPolling: (isPolling) => set({ isPolling }),
}));

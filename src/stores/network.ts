import { create } from 'zustand';

export const ALL_NETWORKS_ID = '__all__';

interface NetworkState {
  selectedNetwork: string;

  setSelectedNetwork: (id: string) => void;
}

export const useNetworkStore = create<NetworkState>((set) => ({
  selectedNetwork: ALL_NETWORKS_ID,

  setSelectedNetwork: (id) => set({ selectedNetwork: id }),
}));

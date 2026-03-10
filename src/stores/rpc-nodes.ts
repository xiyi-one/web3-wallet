import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const RPC_NODES_STORAGE_KEY = 'wallet-rpc-nodes';

export interface CustomRpcNode {
  id: string;
  name: string;
  url: string;
}

interface RpcNodesState {
  /** custom nodes per chain id */
  customNodes: Record<string, CustomRpcNode[]>;
  /** selected RPC URL per chain id (empty = use default from chain config) */
  selectedRpcUrl: Record<string, string>;

  addCustomNode: (chainId: string, node: Omit<CustomRpcNode, 'id'>) => void;
  removeCustomNode: (chainId: string, nodeId: string) => void;
  setSelectedRpc: (chainId: string, url: string) => void;
}

export const useRpcNodesStore = create<RpcNodesState>()(
  persist(
    (set) => ({
      customNodes: {},
      selectedRpcUrl: {},

      addCustomNode: (chainId, node) =>
        set((s) => {
          const list = s.customNodes[chainId] ?? [];
          const id = `custom-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
          return {
            customNodes: {
              ...s.customNodes,
              [chainId]: [...list, { ...node, id }],
            },
          };
        }),

      removeCustomNode: (chainId, nodeId) =>
        set((s) => {
          const list = (s.customNodes[chainId] ?? []).filter((n) => n.id !== nodeId);
          const selected = s.selectedRpcUrl[chainId];
          const removed = (s.customNodes[chainId] ?? []).find((n) => n.id === nodeId);
          const newSelected =
            removed && selected === removed.url ? '' : s.selectedRpcUrl[chainId];
          return {
            customNodes: { ...s.customNodes, [chainId]: list },
            selectedRpcUrl: { ...s.selectedRpcUrl, [chainId]: newSelected },
          };
        }),

      setSelectedRpc: (chainId, url) =>
        set((s) => ({
          selectedRpcUrl: { ...s.selectedRpcUrl, [chainId]: url },
        })),
    }),
    { name: RPC_NODES_STORAGE_KEY },
  ),
);

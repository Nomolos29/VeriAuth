'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { ContractService } from '@/lib/contract';
import { WalletState, connectWallet, checkConnection, onAccountsChanged, onChainChanged, removeWalletListeners } from '@/utils/wallet';
import { translateContractError } from '@/utils/errors';
import { UserRole } from '@/types/contracts';

interface Web3ContextType {
  // Wallet state
  walletState: WalletState | null;
  isConnecting: boolean;

  // Actions
  connect: () => Promise<void>;
  disconnect: () => void;

  // Contract service
  contractService: ContractService | null;

  // Error handling
  error: string | null;
  clearError: () => void;

  // Network status
  isCorrectNetwork: boolean;
}

const Web3Context = createContext<Web3ContextType | null>(null);

export function useWeb3() {
  const context = useContext(Web3Context);
  if (!context) {
    throw new Error('useWeb3 must be used within Web3Provider');
  }
  return context;
}

interface Web3ProviderProps {
  children: React.ReactNode;
}

export function Web3Provider({ children }: Web3ProviderProps) {
  const [walletState, setWalletState] = useState<WalletState | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [contractService, setContractService] = useState<ContractService | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Check if connected to Arbitrum Sepolia
  const isCorrectNetwork = walletState?.chainId === '0x66eee';

  // Debug: Log current network details
  React.useEffect(() => {
    if (walletState?.chainId) {
      console.log('🔗 Current Network Details:');
      console.log('Chain ID (hex):', walletState.chainId);
      console.log('Chain ID (decimal):', parseInt(walletState.chainId, 16));
      console.log('Expected: 421614 (0x66eec) - Arbitrum Sepolia');
      console.log('Is correct network?', isCorrectNetwork);

      // Show which network user is actually on
      const chainId = parseInt(walletState.chainId, 16);
      if (chainId === 11155111) {
        console.log('❌ You are on ETHEREUM Sepolia, need ARBITRUM Sepolia');
      } else if (chainId === 421614) {
        console.log('✅ Correctly on Arbitrum Sepolia');
      } else {
        console.log('❓ Unknown network:', chainId);
      }
    }
  }, [walletState?.chainId, isCorrectNetwork]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const handleError = useCallback((err: any) => {
    const message = translateContractError(err?.message || err?.toString() || 'Unknown error');
    setError(message);
    console.error('Web3 Error:', err);
  }, []);

  // Connect wallet
  const connect = useCallback(async () => {
    if (isConnecting) return;

    setIsConnecting(true);
    setError(null);

    try {
      const wallet = await connectWallet();
      setWalletState(wallet);

      // Initialize contract service
      if (wallet.provider) {
        const service = new ContractService(wallet.provider);
        setContractService(service);
      }
    } catch (err) {
      handleError(err);
    } finally {
      setIsConnecting(false);
    }
  }, [isConnecting, handleError]);

  // Disconnect wallet
  const disconnect = useCallback(() => {
    setWalletState(null);
    setContractService(null);
    setError(null);
    removeWalletListeners();
  }, []);

  // Handle account changes
  const handleAccountsChanged = useCallback((accounts: string[]) => {
    if (accounts.length === 0) {
      disconnect();
    } else {
      // Reconnect with new account
      connect();
    }
  }, [connect, disconnect]);

  // Handle network changes
  const handleChainChanged = useCallback(() => {
    // Refresh connection when network changes
    if (walletState) {
      connect();
    }
  }, [connect, walletState]);

  // Check for existing connection on mount
  useEffect(() => {
    const initializeConnection = async () => {
      try {
        const existingConnection = await checkConnection();
        if (existingConnection) {
          setWalletState(existingConnection);

          // Initialize contract service
          if (existingConnection.provider) {
            const service = new ContractService(existingConnection.provider);
            setContractService(service);
          }
        }
      } catch (err) {
        console.error('Failed to check existing connection:', err);
      }
    };

    initializeConnection();
  }, []);

  // Set up event listeners
  useEffect(() => {
    onAccountsChanged(handleAccountsChanged);
    onChainChanged(handleChainChanged);

    return () => {
      removeWalletListeners();
    };
  }, [handleAccountsChanged, handleChainChanged]);

  const contextValue: Web3ContextType = {
    walletState,
    isConnecting,
    connect,
    disconnect,
    contractService,
    error,
    clearError,
    isCorrectNetwork,
  };

  return (
    <Web3Context.Provider value={contextValue}>
      {children}
    </Web3Context.Provider>
  );
}
import { ethers } from 'ethers';
import { UserRole } from '@/types/contracts';

export interface WalletState {
  account: string | null;
  provider: ethers.BrowserProvider | null;
  isConnected: boolean;
  chainId: string | null;
  role: UserRole;
}

// TODO: Replace with actual contract owner address after deployment
const CONTRACT_OWNER_ADDRESS = '0xF2E7E2f51D7C9eEa9B0313C2eCa12f8e43bd1855';

// TODO: Add actual manufacturer addresses from your contract
const REGISTERED_MANUFACTURERS: string[] = [];

export async function connectWallet(): Promise<WalletState> {
  if (!window.ethereum) {
    throw new Error('MetaMask is not installed. Please install MetaMask to continue.');
  }

  try {
    // Request account access
    const accounts = await window.ethereum.request({
      method: 'eth_requestAccounts',
    });

    const provider = new ethers.BrowserProvider(window.ethereum);
    const account = accounts[0];
    const network = await provider.getNetwork();
    const chainId = `0x${network.chainId.toString(16)}`;

    return {
      account,
      provider,
      isConnected: true,
      chainId,
      role: determineUserRole(account),
    };
  } catch (error: any) {
    throw new Error(`Failed to connect wallet: ${error.message}`);
  }
}

export function determineUserRole(address: string): UserRole {
  if (address.toLowerCase() === CONTRACT_OWNER_ADDRESS.toLowerCase()) {
    return UserRole.OWNER;
  }

  if (REGISTERED_MANUFACTURERS.some(
    manufacturer => manufacturer.toLowerCase() === address.toLowerCase()
  )) {
    return UserRole.MANUFACTURER;
  }

  return UserRole.PUBLIC;
}

export async function checkConnection(): Promise<WalletState | null> {
  if (!window.ethereum) return null;

  try {
    const accounts = await window.ethereum.request({
      method: 'eth_accounts',
    });

    if (accounts.length === 0) return null;

    const provider = new ethers.BrowserProvider(window.ethereum);
    const account = accounts[0];
    const network = await provider.getNetwork();
    const chainId = `0x${network.chainId.toString(16)}`;

    return {
      account,
      provider,
      isConnected: true,
      chainId,
      role: determineUserRole(account),
    };
  } catch (error) {
    console.error('Failed to check connection:', error);
    return null;
  }
}

export async function disconnectWallet(): Promise<void> {
  // MetaMask doesn't have a programmatic disconnect,
  // so we just clear our app state
  if (window.ethereum && window.ethereum.selectedAddress) {
    // Clear any cached permissions if supported
    try {
      await window.ethereum.request({
        method: 'wallet_revokePermissions',
        params: [{
          eth_accounts: {}
        }]
      });
    } catch (error) {
      // Ignore if not supported
    }
  }
}

// Listen for account changes
export function onAccountsChanged(callback: (accounts: string[]) => void) {
  if (window.ethereum) {
    window.ethereum.on('accountsChanged', callback);
  }
}

// Listen for network changes
export function onChainChanged(callback: (chainId: string) => void) {
  if (window.ethereum) {
    window.ethereum.on('chainChanged', callback);
  }
}

// Cleanup event listeners
export function removeWalletListeners() {
  if (window.ethereum) {
    window.ethereum.removeAllListeners('accountsChanged');
    window.ethereum.removeAllListeners('chainChanged');
  }
}

// Type for window.ethereum
declare global {
  interface Window {
    ethereum?: {
      isMetaMask?: boolean;
      request: (args: { method: string; params?: any[] }) => Promise<any>;
      on: (event: string, callback: (...args: any[]) => void) => void;
      removeAllListeners: (event: string) => void;
      selectedAddress: string | null;
    };
  }
}
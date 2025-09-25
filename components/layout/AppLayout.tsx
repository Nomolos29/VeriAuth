'use client';

import { useWeb3 } from '@/components/Web3Provider';
import { RoleBasedNavigation } from '@/components/RoleBasedRouter';
import { switchToArbitrumSepolia } from '@/lib/contract';
import { AlertTriangle, Shield } from 'lucide-react';

interface AppLayoutProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
}

export function AppLayout({ children, title, subtitle }: AppLayoutProps) {
  const { walletState, error, clearError, isCorrectNetwork } = useWeb3();

  const handleSwitchNetwork = async () => {
    try {
      await switchToArbitrumSepolia();
    } catch (error) {
      console.error('Failed to switch network:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center space-x-3">
              <Shield className="w-8 h-8 text-blue-600" />
              <div>
                <h1 className="text-xl font-bold text-gray-900">VeriAuth</h1>
                <p className="text-xs text-gray-500">Product Authenticity</p>
              </div>
            </div>

            {/* Navigation */}
            <RoleBasedNavigation />
          </div>
        </div>
      </header>

      {/* Network warning */}
      {walletState && !isCorrectNetwork && (
        <div className="bg-yellow-50 border-b border-yellow-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="py-3 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <AlertTriangle className="w-5 h-5 text-yellow-600" />
                <span className="text-sm text-yellow-800">
                  Wrong network detected. Please switch to Arbitrum Sepolia (not Ethereum Sepolia).
                </span>
              </div>
              <button
                onClick={handleSwitchNetwork}
                className="text-sm bg-yellow-600 text-white px-3 py-1 rounded hover:bg-yellow-700"
              >
                Switch Network
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Error banner */}
      {error && (
        <div className="bg-red-50 border-b border-red-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="py-3 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <AlertTriangle className="w-5 h-5 text-red-600" />
                <span className="text-sm text-red-800">{error}</span>
              </div>
              <button
                onClick={clearError}
                className="text-sm text-red-600 hover:text-red-800"
              >
                ×
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {title && (
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">{title}</h1>
            {subtitle && (
              <p className="mt-2 text-lg text-gray-600">{subtitle}</p>
            )}
          </div>
        )}
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-8 text-center text-gray-500">
            <p className="text-sm">
              VeriAuth - Secure Product Authenticity Verification
            </p>
            <p className="text-xs mt-1">
              Powered by blockchain technology on Arbitrum Sepolia
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
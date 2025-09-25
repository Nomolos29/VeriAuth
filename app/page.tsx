'use client';

import { useWeb3 } from '@/components/Web3Provider';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Shield, Users, FileSignature, Search, CheckCircle, Lock, Globe } from 'lucide-react';

export default function Home() {
  const { walletState, connect, isConnecting } = useWeb3();
  const router = useRouter();

  // Redirect authenticated users to appropriate dashboard
  useEffect(() => {
    if (walletState) {
      switch (walletState.role) {
        case 'owner':
          router.push('/admin');
          break;
        case 'manufacturer':
          router.push('/manufacturer');
          break;
        default:
          router.push('/verify');
          break;
      }
    }
  }, [walletState, router]);

  if (walletState) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent mx-auto mb-4"></div>
          <p className="text-gray-600">Redirecting to your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <Shield className="w-8 h-8 text-blue-600" />
              <div>
                <h1 className="text-xl font-bold text-gray-900">VeriAuth</h1>
                <p className="text-xs text-gray-500">Product Authenticity</p>
              </div>
            </div>
            <button
              onClick={connect}
              disabled={isConnecting}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 font-medium"
            >
              {isConnecting ? 'Connecting...' : 'Connect Wallet'}
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16">
        <div className="text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
            Secure Product
            <span className="text-blue-600"> Authenticity</span>
            <br />
            Verification
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
            Powered by blockchain technology, VeriAuth provides tamper-proof product verification
            that protects brands and gives customers confidence in their purchases.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={connect}
              disabled={isConnecting}
              className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 font-semibold text-lg"
            >
              {isConnecting ? 'Connecting...' : 'Get Started'}
            </button>
            <button
              onClick={() => router.push('/verify')}
              className="border-2 border-gray-300 text-gray-700 px-8 py-3 rounded-lg hover:bg-gray-50 font-semibold text-lg"
            >
              Verify Product
            </button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            How VeriAuth Works
          </h2>
          <p className="text-lg text-gray-600">
            Three simple steps to secure product authenticity
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white p-8 rounded-xl shadow-sm border">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-6">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-4">
              1. Manufacturer Registration
            </h3>
            <p className="text-gray-600">
              Authorized manufacturers register on the blockchain with verified credentials
              and can authorize trusted retailers.
            </p>
          </div>

          <div className="bg-white p-8 rounded-xl shadow-sm border">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-6">
              <FileSignature className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-4">
              2. Product Signing
            </h3>
            <p className="text-gray-600">
              Manufacturers create cryptographic signatures for each product using their
              private keys, ensuring authenticity.
            </p>
          </div>

          <div className="bg-white p-8 rounded-xl shadow-sm border">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-6">
              <Search className="w-6 h-6 text-purple-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-4">
              3. Public Verification
            </h3>
            <p className="text-gray-600">
              Anyone can verify product authenticity by checking signatures against
              the blockchain without revealing sensitive data.
            </p>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="bg-gray-50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Why Choose VeriAuth?
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="flex items-start space-x-4">
              <CheckCircle className="w-6 h-6 text-green-500 mt-1 flex-shrink-0" />
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Tamper-Proof Security</h3>
                <p className="text-gray-600">Blockchain-based signatures cannot be forged or modified</p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <Lock className="w-6 h-6 text-blue-500 mt-1 flex-shrink-0" />
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Privacy Protected</h3>
                <p className="text-gray-600">Verification happens without exposing sensitive business data</p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <Globe className="w-6 h-6 text-purple-500 mt-1 flex-shrink-0" />
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Globally Accessible</h3>
                <p className="text-gray-600">Verify products anywhere in the world, instantly</p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <Shield className="w-6 h-6 text-blue-600 mt-1 flex-shrink-0" />
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Brand Protection</h3>
                <p className="text-gray-600">Protect your brand from counterfeiting and fraud</p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <Users className="w-6 h-6 text-green-600 mt-1 flex-shrink-0" />
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Customer Trust</h3>
                <p className="text-gray-600">Build confidence with transparent authenticity verification</p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <FileSignature className="w-6 h-6 text-purple-600 mt-1 flex-shrink-0" />
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Easy Integration</h3>
                <p className="text-gray-600">Simple APIs for seamless integration with existing systems</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-blue-600 rounded-2xl p-8 md:p-16 text-center text-white">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Secure Your Products?
          </h2>
          <p className="text-xl mb-8 text-blue-100">
            Join the future of product authenticity verification
          </p>
          <button
            onClick={connect}
            disabled={isConnecting}
            className="bg-white text-blue-600 px-8 py-3 rounded-lg hover:bg-gray-100 disabled:opacity-50 font-semibold text-lg"
          >
            {isConnecting ? 'Connecting...' : 'Connect Wallet to Begin'}
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex items-center justify-center space-x-3 mb-4">
            <Shield className="w-8 h-8 text-blue-400" />
            <span className="text-2xl font-bold">VeriAuth</span>
          </div>
          <p className="text-gray-400 mb-4">
            Secure Product Authenticity Verification on Arbitrum Sepolia
          </p>
          <p className="text-sm text-gray-500">
            Powered by blockchain technology for ultimate trust and security
          </p>
        </div>
      </footer>
    </div>
  );
}

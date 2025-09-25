'use client';

import { useState, useEffect } from 'react';
import { useWeb3 } from '@/components/Web3Provider';
import { translateContractError } from '@/utils/errors';
import { ethers } from 'ethers';
import { Loader, AlertCircle, CheckCircle, Store, Plus, X } from 'lucide-react';

interface AuthorizedRetailer {
  address: string;
  authorizedAt: number;
  transactionHash: string;
}

export function RetailerManagement() {
  const { contractService, walletState } = useWeb3();
  const [retailerAddress, setRetailerAddress] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [authorizedRetailers, setAuthorizedRetailers] = useState<AuthorizedRetailer[]>([]);
  const [isLoadingRetailers, setIsLoadingRetailers] = useState(true);

  // Fetch authorized retailers from contract events
  useEffect(() => {
    const fetchAuthorizedRetailers = async () => {
      if (!contractService?.contract || !walletState?.account) {
        setIsLoadingRetailers(false);
        return;
      }

      try {
        // Get AuthorizedRetailerAdded events for this manufacturer
        const filter = contractService.contract.filters.AuthorizedRetailerAdded(walletState.account);
        const events = await contractService.contract.queryFilter(filter);

        const retailersList = events.map(event => ({
          address: event.args[1], // retailer address is second parameter
          authorizedAt: 0, // Block timestamp would need separate fetch
          transactionHash: event.transactionHash
        }));

        setAuthorizedRetailers(retailersList);
      } catch (err) {
        console.error('Failed to fetch authorized retailers:', err);
      } finally {
        setIsLoadingRetailers(false);
      }
    };

    fetchAuthorizedRetailers();

    // Listen for new retailer authorizations
    if (contractService && walletState?.account) {
      contractService.onAuthorizedRetailerAdded((manufacturerAddress, retailerAddress) => {
        if (manufacturerAddress.toLowerCase() === walletState.account?.toLowerCase()) {
          setAuthorizedRetailers(prev => [...prev, {
            address: retailerAddress,
            authorizedAt: Date.now() / 1000,
            transactionHash: ''
          }]);
        }
      });
    }

    return () => {
      if (contractService) {
        contractService.removeAllListeners();
      }
    };
  }, [contractService, walletState]);

  const handleAuthorizeRetailer = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!contractService || !walletState) {
      setError('Please connect your wallet first');
      return;
    }

    if (walletState.role !== 'manufacturer') {
      setError('Only registered manufacturers can authorize retailers');
      return;
    }

    // Validate address
    if (!ethers.isAddress(retailerAddress)) {
      setError('Please enter a valid Ethereum address');
      return;
    }

    // Check if already authorized
    if (authorizedRetailers.some(r => r.address.toLowerCase() === retailerAddress.toLowerCase())) {
      setError('This retailer is already authorized');
      return;
    }

    setIsSubmitting(true);
    setError('');
    setSuccess(false);

    try {
      console.log('Authorizing retailer:', retailerAddress);

      const tx = await contractService.authorizeRetailer(retailerAddress);

      console.log('Transaction submitted:', tx);
      setSuccess(true);
      setRetailerAddress('');

    } catch (err: any) {
      console.error('Authorization failed:', err);
      setError(translateContractError(err.message || err.toString()));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (value: string) => {
    setRetailerAddress(value);
    // Clear errors when user starts typing
    if (error) setError('');
    if (success) setSuccess(false);
  };

  if (walletState?.role !== 'manufacturer') {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <div className="flex items-center space-x-2">
          <AlertCircle className="w-5 h-5 text-yellow-600" />
          <p className="text-yellow-800">
            Only registered manufacturers can manage authorized retailers.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border">
      <h2 className="text-xl font-semibold text-gray-900 mb-4">
        Retailer Management
      </h2>

      {/* Success Message */}
      {success && (
        <div className="mb-4 bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <CheckCircle className="w-5 h-5 text-green-600" />
            <p className="text-green-800">
              Retailer authorized successfully! They can now sell your products.
            </p>
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <AlertCircle className="w-5 h-5 text-red-600" />
            <p className="text-red-800">{error}</p>
          </div>
        </div>
      )}

      {/* Authorization Form */}
      <form onSubmit={handleAuthorizeRetailer} className="space-y-4 mb-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Retailer Address *
          </label>
          <div className="flex space-x-2">
            <input
              type="text"
              value={retailerAddress}
              onChange={(e) => handleChange(e.target.value)}
              placeholder="0x..."
              className={`flex-1 px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500 ${
                error && !ethers.isAddress(retailerAddress) && retailerAddress
                  ? 'border-red-300'
                  : 'border-gray-300'
              }`}
              disabled={isSubmitting}
              required
            />
            <button
              type="submit"
              disabled={isSubmitting || !ethers.isAddress(retailerAddress)}
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
            >
              {isSubmitting ? (
                <>
                  <Loader className="w-4 h-4 animate-spin" />
                  <span>Authorizing...</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  <span>Authorize</span>
                </>
              )}
            </button>
          </div>
          {retailerAddress && !ethers.isAddress(retailerAddress) && (
            <p className="mt-1 text-sm text-red-600">Please enter a valid Ethereum address</p>
          )}
        </div>
      </form>

      {/* Authorized Retailers List */}
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-3">
          Authorized Retailers ({authorizedRetailers.length})
        </h3>

        {isLoadingRetailers ? (
          <div className="text-center py-4">
            <div className="animate-spin rounded-full h-6 w-6 border-2 border-blue-600 border-t-transparent mx-auto mb-2"></div>
            <p className="text-sm text-gray-600">Loading retailers...</p>
          </div>
        ) : authorizedRetailers.length === 0 ? (
          <div className="text-center py-6 text-gray-500">
            <Store className="w-8 h-8 mx-auto mb-2 text-gray-300" />
            <p className="text-sm">No retailers authorized yet</p>
            <p className="text-xs text-gray-400">Authorize retailers to let them sell your products</p>
          </div>
        ) : (
          <div className="space-y-2">
            {authorizedRetailers.map((retailer, index) => (
              <div
                key={`${retailer.address}-${index}`}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <div className="flex items-center space-x-3">
                  <Store className="w-5 h-5 text-blue-600" />
                  <div>
                    <p className="font-mono text-sm text-gray-900">
                      {retailer.address.slice(0, 10)}...{retailer.address.slice(-8)}
                    </p>
                    <p className="text-xs text-gray-500">
                      Authorized {retailer.authorizedAt ? new Date(retailer.authorizedAt * 1000).toLocaleDateString() : 'recently'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {retailer.transactionHash && (
                    <a
                      href={`https://sepolia.arbiscan.io/tx/${retailer.transactionHash}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-blue-600 hover:text-blue-800"
                    >
                      View Tx
                    </a>
                  )}
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    Active
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
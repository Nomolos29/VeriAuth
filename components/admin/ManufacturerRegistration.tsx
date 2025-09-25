'use client';

import { useState } from 'react';
import { useWeb3 } from '@/components/Web3Provider';
import { translateContractError } from '@/utils/errors';
import { ethers } from 'ethers';
import { Loader, AlertCircle, CheckCircle } from 'lucide-react';

export function ManufacturerRegistration() {
  const { contractService, walletState } = useWeb3();
  const [formData, setFormData] = useState({
    address: '',
    name: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!contractService || !walletState) {
      setError('Please connect your wallet first');
      return;
    }

    if (walletState.role !== 'owner') {
      setError('Only the contract owner can register manufacturers');
      return;
    }

    // Validate inputs
    if (!ethers.isAddress(formData.address)) {
      setError('Please enter a valid Ethereum address');
      return;
    }

    if (formData.name.trim().length < 3 || formData.name.trim().length > 100) {
      setError('Manufacturer name must be between 3 and 100 characters');
      return;
    }

    setIsSubmitting(true);
    setError('');
    setSuccess(false);

    try {
      console.log('Registering manufacturer:', formData);

      const tx = await contractService.registerManufacturer(
        formData.address,
        formData.name.trim()
      );

      console.log('Transaction submitted:', tx);
      setSuccess(true);

      // Reset form
      setFormData({ address: '', name: '' });

    } catch (err: any) {
      console.error('Registration failed:', err);
      setError(translateContractError(err.message || err.toString()));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear errors when user starts typing
    if (error) setError('');
    if (success) setSuccess(false);
  };

  if (walletState?.role !== 'owner') {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <div className="flex items-center space-x-2">
          <AlertCircle className="w-5 h-5 text-yellow-600" />
          <p className="text-yellow-800">
            Only the contract owner can register new manufacturers.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border">
      <h2 className="text-xl font-semibold text-gray-900 mb-4">
        Register New Manufacturer
      </h2>

      {/* Success Message */}
      {success && (
        <div className="mb-4 bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <CheckCircle className="w-5 h-5 text-green-600" />
            <p className="text-green-800">
              Manufacturer registered successfully! Transaction has been submitted to the blockchain.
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

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Manufacturer Address *
          </label>
          <input
            type="text"
            value={formData.address}
            onChange={(e) => handleChange('address', e.target.value)}
            placeholder="0x..."
            className={`w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500 ${
              error && !ethers.isAddress(formData.address) && formData.address
                ? 'border-red-300'
                : 'border-gray-300'
            }`}
            disabled={isSubmitting}
            required
          />
          {formData.address && !ethers.isAddress(formData.address) && (
            <p className="mt-1 text-sm text-red-600">Please enter a valid Ethereum address</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Manufacturer Name *
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => handleChange('name', e.target.value)}
            placeholder="Company Name"
            className={`w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500 ${
              error && (formData.name.trim().length < 3 || formData.name.trim().length > 100)
                ? 'border-red-300'
                : 'border-gray-300'
            }`}
            disabled={isSubmitting}
            required
            minLength={3}
            maxLength={100}
          />
          <p className="mt-1 text-sm text-gray-500">
            {formData.name.length}/100 characters (minimum 3)
          </p>
        </div>

        <button
          type="submit"
          disabled={isSubmitting || !ethers.isAddress(formData.address) || formData.name.trim().length < 3}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
        >
          {isSubmitting ? (
            <>
              <Loader className="w-4 h-4 animate-spin" />
              <span>Registering...</span>
            </>
          ) : (
            <span>Register Manufacturer</span>
          )}
        </button>
      </form>
    </div>
  );
}
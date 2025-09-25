'use client';

import { VerificationResult } from '@/types/contracts';
import { ShieldCheck, ShieldX, ExternalLink, Calendar, Building, Hash, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

interface VerificationResultsProps {
  result: VerificationResult;
  onVerifyAnother: () => void;
}

export function VerificationResults({ result, onVerifyAnother }: VerificationResultsProps) {
  const isValid = result.isValid;
  const manufacturer = result.manufacturer;

  return (
    <div className={`p-6 rounded-lg border-2 ${
      isValid
        ? 'bg-green-50 border-green-200'
        : 'bg-red-50 border-red-200'
    }`}>
      {/* Main Result */}
      <div className="flex items-center space-x-4 mb-6">
        {isValid ? (
          <ShieldCheck className="w-12 h-12 text-green-600" />
        ) : (
          <ShieldX className="w-12 h-12 text-red-600" />
        )}

        <div>
          <h2 className={`text-2xl font-bold ${
            isValid ? 'text-green-900' : 'text-red-900'
          }`}>
            {isValid ? 'Product Verified ✓' : 'Verification Failed ✗'}
          </h2>
          <p className={`text-lg ${
            isValid ? 'text-green-700' : 'text-red-700'
          }`}>
            {isValid
              ? 'This product is authentic and verified on the blockchain'
              : result.error || 'This product signature could not be verified'
            }
          </p>
        </div>
      </div>

      {/* Detailed Information */}
      {isValid && manufacturer && (
        <div className="space-y-4 mb-6">
          <h3 className="text-lg font-semibold text-green-900 mb-3">
            Verification Details
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center space-x-3">
              <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-green-800">Signature Valid</p>
                <p className="text-xs text-green-600">Cryptographic signature verified</p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <Building className="w-5 h-5 text-green-600 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-green-800">Manufacturer</p>
                <p className="text-xs text-green-600 font-mono break-all">
                  {manufacturer.name}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <Hash className="w-5 h-5 text-green-600 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-green-800">Blockchain Verified</p>
                <p className="text-xs text-green-600">Verified on Arbitrum Sepolia</p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <Calendar className="w-5 h-5 text-green-600 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-green-800">Verification Time</p>
                <p className="text-xs text-green-600">{new Date().toLocaleString()}</p>
              </div>
            </div>
          </div>

          {/* Manufacturer Address */}
          <div className="p-3 bg-white rounded-lg border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-900">Manufacturer Address</p>
                <p className="text-xs font-mono text-gray-600 break-all">
                  {manufacturer.address}
                </p>
              </div>
              <a
                href={`https://sepolia.arbiscan.io/address/${manufacturer.address}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-800 flex items-center space-x-1"
              >
                <ExternalLink className="w-4 h-4" />
                <span className="text-sm">View on Explorer</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Error Details */}
      {!isValid && result.error && (
        <div className="mb-6 p-4 bg-white rounded-lg border">
          <div className="flex items-start space-x-2">
            <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-medium text-red-900 mb-1">Verification Failed</p>
              <p className="text-sm text-red-700">{result.error}</p>
            </div>
          </div>
        </div>
      )}

      {/* Trust Indicators */}
      <div className={`p-4 rounded-lg ${
        isValid ? 'bg-green-100' : 'bg-red-100'
      }`}>
        <h4 className={`text-sm font-semibold mb-2 ${
          isValid ? 'text-green-900' : 'text-red-900'
        }`}>
          {isValid ? 'What This Means' : 'Security Notice'}
        </h4>

        {isValid ? (
          <div className="space-y-2 text-sm text-green-800">
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-4 h-4" />
              <span>This product was signed by a registered manufacturer</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-4 h-4" />
              <span>The signature is cryptographically valid and hasn't been tampered with</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-4 h-4" />
              <span>The product authenticity is verified on the blockchain</span>
            </div>
          </div>
        ) : (
          <div className="space-y-2 text-sm text-red-800">
            <div className="flex items-center space-x-2">
              <XCircle className="w-4 h-4" />
              <span>This product could not be authenticated</span>
            </div>
            <div className="flex items-center space-x-2">
              <XCircle className="w-4 h-4" />
              <span>The signature may be invalid, forged, or from an unregistered manufacturer</span>
            </div>
            <div className="flex items-center space-x-2">
              <AlertCircle className="w-4 h-4" />
              <span>Exercise caution - this product may be counterfeit</span>
            </div>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="mt-6 flex flex-col sm:flex-row gap-3">
        <button
          onClick={onVerifyAnother}
          className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 font-medium"
        >
          Verify Another Product
        </button>

        {isValid && manufacturer && (
          <a
            href={`https://sepolia.arbiscan.io/address/${manufacturer.address}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 border border-gray-300 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-50 font-medium text-center flex items-center justify-center space-x-2"
          >
            <ExternalLink className="w-4 h-4" />
            <span>View Manufacturer</span>
          </a>
        )}
      </div>

      {/* Footer */}
      <div className="mt-6 pt-4 border-t border-gray-200">
        <p className="text-xs text-gray-500 text-center">
          Verification powered by blockchain technology on Arbitrum Sepolia
        </p>
      </div>
    </div>
  );
}
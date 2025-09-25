'use client';

import { useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { ProductVerificationForm } from '@/components/verify/ProductVerificationForm';
import { VerificationResults } from '@/components/verify/VerificationResults';
import { useWeb3 } from '@/components/Web3Provider';
import { VerificationResult } from '@/types/contracts';
import { Building, Search } from 'lucide-react';

export default function ProductVerification() {
  const { contractService } = useWeb3();
  const [verificationResult, setVerificationResult] = useState<VerificationResult | null>(null);
  const [manufacturerAddress, setManufacturerAddress] = useState('');
  const [manufacturerInfo, setManufacturerInfo] = useState<string | null>(null);
  const [isLookingUp, setIsLookingUp] = useState(false);

  const handleVerificationComplete = (result: VerificationResult) => {
    setVerificationResult(result);
  };

  const handleVerifyAnother = () => {
    setVerificationResult(null);
  };

  const handleManufacturerLookup = async () => {
    if (!contractService || !manufacturerAddress.trim()) return;

    setIsLookingUp(true);
    try {
      const manufacturer = await contractService.getManufacturer(manufacturerAddress.trim());
      setManufacturerInfo(manufacturer ? manufacturer.name : 'Manufacturer not found or not registered');
    } catch (error) {
      setManufacturerInfo('Error looking up manufacturer');
    } finally {
      setIsLookingUp(false);
    }
  };

  return (
    <AppLayout
      title="Product Verification"
      subtitle="Verify product authenticity using blockchain signatures"
    >
      <div className="max-w-6xl mx-auto">
        {!verificationResult ? (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
            {/* Verification Form */}
            <div className="xl:col-span-1">
              <ProductVerificationForm onVerificationComplete={handleVerificationComplete} />
            </div>

            {/* Info Panel */}
            <div className="space-y-6">
              {/* How it Works */}
              <div className="bg-white p-6 rounded-lg shadow-sm border">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  How Verification Works
                </h3>
                <div className="space-y-3 text-sm text-gray-600">
                  <div className="flex items-start space-x-3">
                    <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-semibold mt-0.5">1</div>
                    <p>Manufacturers create cryptographic signatures for each product using their private keys</p>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-semibold mt-0.5">2</div>
                    <p>Product signatures are verified against manufacturer registrations on the blockchain</p>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-semibold mt-0.5">3</div>
                    <p>Only signatures from registered manufacturers will pass verification</p>
                  </div>
                </div>
              </div>

              {/* Manufacturer Lookup */}
              <div className="bg-white p-6 rounded-lg shadow-sm border">
                <div className="flex items-center space-x-2 mb-4">
                  <Building className="w-5 h-5 text-blue-600" />
                  <h3 className="text-lg font-semibold text-gray-900">
                    Manufacturer Lookup
                  </h3>
                </div>
                <div className="space-y-3">
                  <input
                    type="text"
                    value={manufacturerAddress}
                    onChange={(e) => setManufacturerAddress(e.target.value)}
                    placeholder="Enter manufacturer address (0x...)"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  />
                  <button
                    onClick={handleManufacturerLookup}
                    disabled={!manufacturerAddress.trim() || isLookingUp}
                    className="w-full bg-gray-600 text-white py-2 px-4 rounded-md hover:bg-gray-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                  >
                    {isLookingUp ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                        <span>Looking up...</span>
                      </>
                    ) : (
                      <>
                        <Search className="w-4 h-4" />
                        <span>Lookup Manufacturer</span>
                      </>
                    )}
                  </button>

                  {manufacturerInfo && (
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-sm text-gray-700">
                        <span className="font-medium">Result:</span> {manufacturerInfo}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Security Notice */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="text-sm font-semibold text-blue-900 mb-2">Security Notice</h4>
                <p className="text-sm text-blue-800">
                  Always verify products from the manufacturer or authorized retailers.
                  Counterfeit products may have invalid or forged signatures.
                </p>
              </div>
            </div>
          </div>
        ) : (
          /* Verification Results */
          <div className="max-w-4xl mx-auto">
            <VerificationResults
              result={verificationResult}
              onVerifyAnother={handleVerifyAnother}
            />
          </div>
        )}
      </div>
    </AppLayout>
  );
}
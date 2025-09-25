'use client';

import { useState } from 'react';
import { useWeb3 } from '@/components/Web3Provider';
import { ProductSignature, VerificationResult } from '@/types/contracts';
import { translateContractError } from '@/utils/errors';
import { QRScanner } from '@/components/shared/QRScanner';
import { QRData } from '@/utils/qr';
import { ethers } from 'ethers';
import { ShieldCheck, Search, Upload, Loader, AlertTriangle, FileText, QrCode } from 'lucide-react';

interface VerificationFormData {
  productName: string;
  uniqueId: string;
  serialNumber: string;
  manufacturingDate: string;
  manufacturerAddress: string;
  metadataHash: string;
  signature: string;
}

interface VerificationFormProps {
  onVerificationComplete: (result: VerificationResult) => void;
}

export function ProductVerificationForm({ onVerificationComplete }: VerificationFormProps) {
  const { contractService } = useWeb3();
  const [formData, setFormData] = useState<VerificationFormData>({
    productName: '',
    uniqueId: '',
    serialNumber: '',
    manufacturingDate: '',
    manufacturerAddress: '',
    metadataHash: '',
    signature: ''
  });
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState('');
  const [showQRScanner, setShowQRScanner] = useState(false);

  const handleInputChange = (field: keyof VerificationFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (error) setError('');
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const data = JSON.parse(content);

        // Map from downloaded signature file format
        setFormData({
          productName: data.productName || '',
          uniqueId: data.uniqueId || '',
          serialNumber: data.serialNumber || '',
          manufacturingDate: data.manufacturingDate ? new Date(data.manufacturingDate * 1000).toISOString().split('T')[0] : '',
          manufacturerAddress: data.manufacturerAddress || '',
          metadataHash: data.metadataHash || '',
          signature: data.signature || ''
        });

        setError('');
      } catch (err) {
        setError('Invalid signature file format');
      }
    };

    reader.readAsText(file);
  };

  const handleQRDataScanned = (qrData: QRData) => {
    setFormData({
      productName: qrData.productName,
      uniqueId: qrData.uniqueId,
      serialNumber: qrData.serialNumber,
      manufacturingDate: new Date(qrData.manufacturingDate * 1000).toISOString().split('T')[0],
      manufacturerAddress: qrData.manufacturerAddress,
      metadataHash: qrData.metadataHash,
      signature: qrData.signature
    });
    setError('');
  };

  const validateForm = (): string | null => {
    if (!formData.productName.trim()) return 'Product name is required';
    if (!formData.uniqueId.trim()) return 'Unique ID is required';
    if (!formData.serialNumber.trim()) return 'Serial number is required';
    if (!formData.manufacturingDate) return 'Manufacturing date is required';
    if (!formData.manufacturerAddress.trim()) return 'Manufacturer address is required';
    if (!formData.metadataHash.trim()) return 'Metadata hash is required';
    if (!formData.signature.trim()) return 'Signature is required';

    if (!ethers.isAddress(formData.manufacturerAddress)) {
      return 'Invalid manufacturer address';
    }

    if (!formData.metadataHash.startsWith('0x') || formData.metadataHash.length !== 66) {
      return 'Invalid metadata hash format';
    }

    return null;
  };

  const handleVerification = async (e: React.FormEvent) => {
    e.preventDefault();

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    if (!contractService) {
      setError('Contract service not available. Please refresh and try again.');
      return;
    }

    setIsVerifying(true);
    setError('');

    try {
      const manufacturingTimestamp = Math.floor(new Date(formData.manufacturingDate).getTime() / 1000);

      const productSignature: ProductSignature = {
        productName: formData.productName.trim(),
        uniqueId: formData.uniqueId.trim(),
        serialNumber: formData.serialNumber.trim(),
        manufacturingDate: manufacturingTimestamp,
        manufacturerAddress: formData.manufacturerAddress.trim(),
        metadataHash: formData.metadataHash.trim(),
        signature: formData.signature.trim()
      };

      console.log('Verifying product:', productSignature);

      const result = await contractService.verifyProductSignature(productSignature);

      console.log('Verification result:', result);

      onVerificationComplete(result);

    } catch (err: any) {
      console.error('Verification failed:', err);
      const errorMessage = translateContractError(err.message || err.toString());
      setError(`Verification failed: ${errorMessage}`);
    } finally {
      setIsVerifying(false);
    }
  };

  const clearForm = () => {
    setFormData({
      productName: '',
      uniqueId: '',
      serialNumber: '',
      manufacturingDate: '',
      manufacturerAddress: '',
      metadataHash: '',
      signature: ''
    });
    setError('');
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          <ShieldCheck className="w-6 h-6 text-blue-600" />
          <h2 className="text-xl font-semibold text-gray-900">
            Verify Product Authenticity
          </h2>
        </div>

        <div className="flex space-x-2">
          <label className="cursor-pointer text-sm bg-gray-100 text-gray-700 px-3 py-2 rounded-md hover:bg-gray-200 flex items-center space-x-1">
            <Upload className="w-4 h-4" />
            <span>Upload File</span>
            <input
              type="file"
              accept=".json"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>

          <button
            onClick={() => setShowQRScanner(true)}
            className="text-sm bg-blue-100 text-blue-700 px-3 py-2 rounded-md hover:bg-blue-200 flex items-center space-x-1"
          >
            <QrCode className="w-4 h-4" />
            <span>Scan QR</span>
          </button>

          <button
            onClick={clearForm}
            className="text-sm text-gray-600 hover:text-gray-800 px-3 py-2"
          >
            Clear
          </button>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-5 h-5 text-red-600" />
            <p className="text-red-800">{error}</p>
          </div>
        </div>
      )}

      <form onSubmit={handleVerification} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Product Name *
            </label>
            <input
              type="text"
              value={formData.productName}
              onChange={(e) => handleInputChange('productName', e.target.value)}
              placeholder="Enter product name"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              disabled={isVerifying}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Unique ID *
            </label>
            <input
              type="text"
              value={formData.uniqueId}
              onChange={(e) => handleInputChange('uniqueId', e.target.value)}
              placeholder="Product unique identifier"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              disabled={isVerifying}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Serial Number *
            </label>
            <input
              type="text"
              value={formData.serialNumber}
              onChange={(e) => handleInputChange('serialNumber', e.target.value)}
              placeholder="Product serial number"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              disabled={isVerifying}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Manufacturing Date *
            </label>
            <input
              type="date"
              value={formData.manufacturingDate}
              onChange={(e) => handleInputChange('manufacturingDate', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              disabled={isVerifying}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Manufacturer Address *
            </label>
            <input
              type="text"
              value={formData.manufacturerAddress}
              onChange={(e) => handleInputChange('manufacturerAddress', e.target.value)}
              placeholder="0x..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              disabled={isVerifying}
              required
            />
            {formData.manufacturerAddress && !ethers.isAddress(formData.manufacturerAddress) && (
              <p className="mt-1 text-sm text-red-600">Invalid Ethereum address</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Metadata Hash *
            </label>
            <input
              type="text"
              value={formData.metadataHash}
              onChange={(e) => handleInputChange('metadataHash', e.target.value)}
              placeholder="0x..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              disabled={isVerifying}
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Product Signature *
          </label>
          <textarea
            rows={4}
            value={formData.signature}
            onChange={(e) => handleInputChange('signature', e.target.value)}
            placeholder="Enter the cryptographic signature provided by the manufacturer"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
            disabled={isVerifying}
            required
          />
        </div>

        <button
          type="submit"
          disabled={isVerifying}
          className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
        >
          {isVerifying ? (
            <>
              <Loader className="w-5 h-5 animate-spin" />
              <span>Verifying Product...</span>
            </>
          ) : (
            <>
              <Search className="w-5 h-5" />
              <span>Verify Product Authenticity</span>
            </>
          )}
        </button>
      </form>

      {/* Help Text */}
      <div className="mt-6 p-4 bg-blue-50 rounded-lg">
        <div className="flex items-start space-x-2">
          <FileText className="w-5 h-5 text-blue-600 mt-0.5" />
          <div className="text-sm text-blue-800">
            <p className="font-medium mb-1">How to verify a product:</p>
            <ul className="list-disc ml-4 space-y-1">
              <li>Get the product signature file from your manufacturer</li>
              <li>Upload the JSON file using the "Upload File" button, or</li>
              <li>Manually enter all the product details and signature</li>
              <li>Click "Verify Product Authenticity" to check against the blockchain</li>
            </ul>
          </div>
        </div>
      </div>

      {/* QR Scanner Modal */}
      <QRScanner
        isOpen={showQRScanner}
        onClose={() => setShowQRScanner(false)}
        onDataScanned={handleQRDataScanned}
      />
    </div>
  );
}
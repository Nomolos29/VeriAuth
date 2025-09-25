'use client';

import { useState } from 'react';
import { useWeb3 } from '@/components/Web3Provider';
import { signProductData, generateMetadataHash, dateToTimestamp } from '@/utils/signature';
import { QRCodeModal } from '@/components/shared/QRCodeModal';
import { QRData } from '@/utils/qr';
import { ethers } from 'ethers';
import { FileSignature, Copy, Download, AlertCircle, CheckCircle, Loader, QrCode } from 'lucide-react';

interface ProductFormData {
  name: string;
  uniqueId: string;
  serial: string;
  manufacturingDate: string;
  metadata: string[];
}

interface GeneratedSignature {
  signature: string;
  metadataHash: string;
  productData: ProductFormData & {
    manufacturerAddress: string;
    timestamp: number;
  };
}

export function ProductSigning() {
  const { contractService, walletState } = useWeb3();
  const [formData, setFormData] = useState<ProductFormData>({
    name: '',
    uniqueId: '',
    serial: '',
    manufacturingDate: '',
    metadata: ['']
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');
  const [generatedSignature, setGeneratedSignature] = useState<GeneratedSignature | null>(null);
  const [showQRModal, setShowQRModal] = useState(false);

  const handleInputChange = (field: keyof ProductFormData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    if (error) setError('');
    if (generatedSignature) setGeneratedSignature(null);
  };

  const handleMetadataChange = (index: number, value: string) => {
    const newMetadata = [...formData.metadata];
    newMetadata[index] = value;
    setFormData(prev => ({ ...prev, metadata: newMetadata }));
    if (error) setError('');
    if (generatedSignature) setGeneratedSignature(null);
  };

  const addMetadataField = () => {
    setFormData(prev => ({
      ...prev,
      metadata: [...prev.metadata, '']
    }));
  };

  const removeMetadataField = (index: number) => {
    if (formData.metadata.length > 1) {
      setFormData(prev => ({
        ...prev,
        metadata: prev.metadata.filter((_, i) => i !== index)
      }));
    }
  };

  const validateForm = (): string | null => {
    if (!formData.name.trim()) return 'Product name is required';
    if (!formData.uniqueId.trim()) return 'Unique ID is required';
    if (!formData.serial.trim()) return 'Serial number is required';
    if (!formData.manufacturingDate) return 'Manufacturing date is required';

    const date = new Date(formData.manufacturingDate);
    if (date > new Date()) return 'Manufacturing date cannot be in the future';

    return null;
  };

  const handleGenerateSignature = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!contractService || !walletState?.account) {
      setError('Please connect your wallet first');
      return;
    }

    if (walletState.role !== 'manufacturer') {
      setError('Only registered manufacturers can sign products');
      return;
    }

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsGenerating(true);
    setError('');

    try {
      const date = new Date(formData.manufacturingDate);
      const timestamp = dateToTimestamp(date);

      // Generate metadata hash
      const metadataHash = generateMetadataHash(
        formData.metadata.filter(m => m.trim() !== '')
      );

      // Create product data for signing
      const productData = {
        name: formData.name.trim(),
        uniqueId: formData.uniqueId.trim(),
        serial: formData.serial.trim(),
        date: timestamp,
        manufacturerAddress: walletState.account,
        metadataHash
      };

      console.log('Signing product data:', productData);

      // Get signer from provider
      const signer = contractService.signer;
      if (!signer) {
        throw new Error('Signer not available');
      }

      // Generate signature
      const signature = await signProductData(signer, productData);

      console.log('Generated signature:', signature);

      setGeneratedSignature({
        signature,
        metadataHash,
        productData: {
          ...formData,
          manufacturerAddress: walletState.account,
          timestamp
        }
      });

    } catch (err: any) {
      console.error('Signature generation failed:', err);
      setError(`Failed to generate signature: ${err.message}`);
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const downloadSignatureData = () => {
    if (!generatedSignature) return;

    const data = {
      productName: generatedSignature.productData.name,
      uniqueId: generatedSignature.productData.uniqueId,
      serialNumber: generatedSignature.productData.serial,
      manufacturingDate: generatedSignature.productData.timestamp,
      manufacturerAddress: generatedSignature.productData.manufacturerAddress,
      metadataHash: generatedSignature.metadataHash,
      signature: generatedSignature.signature,
      metadata: generatedSignature.productData.metadata,
      generatedAt: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `product-signature-${generatedSignature.productData.uniqueId}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      uniqueId: '',
      serial: '',
      manufacturingDate: '',
      metadata: ['']
    });
    setGeneratedSignature(null);
    setError('');
  };

  const handleShowQR = () => {
    setShowQRModal(true);
  };

  const getQRData = (): QRData | null => {
    if (!generatedSignature) return null;

    return {
      productName: generatedSignature.productData.name,
      uniqueId: generatedSignature.productData.uniqueId,
      serialNumber: generatedSignature.productData.serial,
      manufacturingDate: generatedSignature.productData.timestamp,
      manufacturerAddress: generatedSignature.productData.manufacturerAddress,
      metadataHash: generatedSignature.metadataHash,
      signature: generatedSignature.signature
    };
  };

  if (walletState?.role !== 'manufacturer') {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <div className="flex items-center space-x-2">
          <AlertCircle className="w-5 h-5 text-yellow-600" />
          <p className="text-yellow-800">
            Only registered manufacturers can sign products.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border">
      <div className="flex items-center space-x-2 mb-4">
        <FileSignature className="w-6 h-6 text-blue-600" />
        <h2 className="text-xl font-semibold text-gray-900">
          Product Signing
        </h2>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <AlertCircle className="w-5 h-5 text-red-600" />
            <p className="text-red-800">{error}</p>
          </div>
        </div>
      )}

      {/* Success Message */}
      {generatedSignature && (
        <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <p className="text-green-800 font-medium">Signature Generated Successfully!</p>
            </div>
            <div className="flex space-x-2">
              <button
                onClick={downloadSignatureData}
                className="text-green-700 hover:text-green-900 text-sm flex items-center space-x-1"
              >
                <Download className="w-4 h-4" />
                <span>Download</span>
              </button>
              <button
                onClick={handleShowQR}
                className="text-green-700 hover:text-green-900 text-sm flex items-center space-x-1"
              >
                <QrCode className="w-4 h-4" />
                <span>Show QR</span>
              </button>
              <button
                onClick={resetForm}
                className="text-green-700 hover:text-green-900 text-sm"
              >
                Sign Another
              </button>
            </div>
          </div>

          <div className="space-y-3 text-sm">
            <div>
              <label className="block text-green-700 font-medium mb-1">Product Signature:</label>
              <div className="bg-white p-2 rounded border font-mono text-xs break-all">
                {generatedSignature.signature}
                <button
                  onClick={() => copyToClipboard(generatedSignature.signature)}
                  className="ml-2 text-green-600 hover:text-green-800"
                >
                  <Copy className="w-4 h-4 inline" />
                </button>
              </div>
            </div>
            <div>
              <label className="block text-green-700 font-medium mb-1">Metadata Hash:</label>
              <div className="bg-white p-2 rounded border font-mono text-xs break-all">
                {generatedSignature.metadataHash}
                <button
                  onClick={() => copyToClipboard(generatedSignature.metadataHash)}
                  className="ml-2 text-green-600 hover:text-green-800"
                >
                  <Copy className="w-4 h-4 inline" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Product Form */}
      {!generatedSignature && (
        <form onSubmit={handleGenerateSignature} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Product Name *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                placeholder="Enter product name"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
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
                placeholder="SKU or Product ID"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Serial Number *
              </label>
              <input
                type="text"
                value={formData.serial}
                onChange={(e) => handleInputChange('serial', e.target.value)}
                placeholder="Serial Number"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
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
                max={new Date().toISOString().split('T')[0]}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>
          </div>

          {/* Metadata Fields */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Product Metadata
            </label>
            {formData.metadata.map((meta, index) => (
              <div key={index} className="flex space-x-2 mb-2">
                <input
                  type="text"
                  value={meta}
                  onChange={(e) => handleMetadataChange(index, e.target.value)}
                  placeholder={`Metadata ${index + 1}`}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                />
                {formData.metadata.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeMetadataField(index)}
                    className="text-red-600 hover:text-red-800 px-2"
                  >
                    ×
                  </button>
                )}
              </div>
            ))}
            <button
              type="button"
              onClick={addMetadataField}
              className="text-sm text-blue-600 hover:text-blue-800"
            >
              + Add Metadata Field
            </button>
          </div>

          <button
            type="submit"
            disabled={isGenerating}
            className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
          >
            {isGenerating ? (
              <>
                <Loader className="w-5 h-5 animate-spin" />
                <span>Generating Signature...</span>
              </>
            ) : (
              <>
                <FileSignature className="w-5 h-5" />
                <span>Generate Product Signature</span>
              </>
            )}
          </button>
        </form>
      )}

      {/* QR Code Modal */}
      {generatedSignature && (
        <QRCodeModal
          isOpen={showQRModal}
          onClose={() => setShowQRModal(false)}
          data={getQRData()!}
          title={`QR Code - ${generatedSignature.productData.name}`}
        />
      )}
    </div>
  );
}
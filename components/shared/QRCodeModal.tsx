'use client';

import { useState, useEffect } from 'react';
import { generateQRCode, QRData } from '@/utils/qr';
import { X, Download, Copy, Share, CheckCircle } from 'lucide-react';

interface QRCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: QRData;
  title?: string;
}

export function QRCodeModal({ isOpen, onClose, data, title = 'Product QR Code' }: QRCodeModalProps) {
  const [qrCodeDataURL, setQrCodeDataURL] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen && data) {
      generateQRCodeImage();
    }
  }, [isOpen, data]);

  const generateQRCodeImage = async () => {
    setIsGenerating(true);
    setError('');

    try {
      const qrCode = await generateQRCode(data);
      setQrCodeDataURL(qrCode);
    } catch (err) {
      setError('Failed to generate QR code');
      console.error('QR code generation error:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = () => {
    if (!qrCodeDataURL) return;

    const link = document.createElement('a');
    link.href = qrCodeDataURL;
    link.download = `qrcode-${data.uniqueId}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopyData = async () => {
    try {
      const dataString = JSON.stringify(data, null, 2);
      await navigator.clipboard.writeText(dataString);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy data:', err);
    }
  };

  const handleShare = async () => {
    if (navigator.share && qrCodeDataURL) {
      try {
        // Convert data URL to blob
        const response = await fetch(qrCodeDataURL);
        const blob = await response.blob();
        const file = new File([blob], `qrcode-${data.uniqueId}.png`, { type: 'image/png' });

        await navigator.share({
          title: `Product QR Code - ${data.productName}`,
          text: `Verification QR code for ${data.productName}`,
          files: [file]
        });
      } catch (err) {
        // Fallback to copying data
        handleCopyData();
      }
    } else {
      // Fallback to copying data
      handleCopyData();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* QR Code Display */}
          <div className="text-center mb-6">
            {isGenerating ? (
              <div className="w-64 h-64 mx-auto flex items-center justify-center bg-gray-100 rounded-lg">
                <div className="animate-spin rounded-full h-8 w-8 border-4 border-blue-600 border-t-transparent"></div>
              </div>
            ) : error ? (
              <div className="w-64 h-64 mx-auto flex items-center justify-center bg-red-50 rounded-lg border border-red-200">
                <p className="text-red-600 text-sm text-center">{error}</p>
              </div>
            ) : (
              <div className="w-64 h-64 mx-auto bg-white p-4 rounded-lg border shadow-sm">
                <img
                  src={qrCodeDataURL}
                  alt="Product QR Code"
                  className="w-full h-full object-contain"
                />
              </div>
            )}
          </div>

          {/* Product Information */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <h3 className="font-medium text-gray-900 mb-2">Product Details</h3>
            <div className="space-y-1 text-sm text-gray-600">
              <div><span className="font-medium">Name:</span> {data.productName}</div>
              <div><span className="font-medium">ID:</span> {data.uniqueId}</div>
              <div><span className="font-medium">Serial:</span> {data.serialNumber}</div>
              <div><span className="font-medium">Date:</span> {new Date(data.manufacturingDate * 1000).toLocaleDateString()}</div>
            </div>
          </div>

          {/* Instructions */}
          <div className="bg-blue-50 rounded-lg p-4 mb-6">
            <h4 className="font-medium text-blue-900 mb-2">How to Use</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Retailers can scan this QR code to verify the product</li>
              <li>• Customers can use any QR scanner to access verification data</li>
              <li>• Download or share the QR code with authorized retailers</li>
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-3 gap-3">
            <button
              onClick={handleDownload}
              disabled={!qrCodeDataURL}
              className="flex flex-col items-center justify-center p-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Download className="w-5 h-5 mb-1" />
              <span className="text-xs">Download</span>
            </button>

            <button
              onClick={handleCopyData}
              className="flex flex-col items-center justify-center p-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              {copied ? (
                <>
                  <CheckCircle className="w-5 h-5 mb-1" />
                  <span className="text-xs">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-5 h-5 mb-1" />
                  <span className="text-xs">Copy Data</span>
                </>
              )}
            </button>

            <button
              onClick={handleShare}
              disabled={!qrCodeDataURL}
              className="flex flex-col items-center justify-center p-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Share className="w-5 h-5 mb-1" />
              <span className="text-xs">Share</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
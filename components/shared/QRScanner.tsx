'use client';

import { useState, useRef } from 'react';
import { parseQRData, QRData } from '@/utils/qr';
import { Camera, Upload, X, AlertCircle } from 'lucide-react';

interface QRScannerProps {
  isOpen: boolean;
  onClose: () => void;
  onDataScanned: (data: QRData) => void;
}

export function QRScanner({ isOpen, onClose, onDataScanned }: QRScannerProps) {
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Check if it's a JSON file first
    if (file.type === 'application/json') {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const content = e.target?.result as string;
          const jsonData = JSON.parse(content);

          // Try to parse as signature file format
          const qrData: QRData = {
            productName: jsonData.productName || '',
            uniqueId: jsonData.uniqueId || '',
            serialNumber: jsonData.serialNumber || '',
            manufacturingDate: jsonData.manufacturingDate || 0,
            manufacturerAddress: jsonData.manufacturerAddress || '',
            metadataHash: jsonData.metadataHash || '',
            signature: jsonData.signature || ''
          };

          if (qrData.productName && qrData.signature) {
            onDataScanned(qrData);
            onClose();
          } else {
            setError('Invalid signature file format');
          }
        } catch (err) {
          setError('Failed to read signature file');
        }
      };
      reader.readAsText(file);
      return;
    }

    // Handle image files (for QR scanning)
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file or JSON signature file');
      return;
    }

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const imageData = e.target?.result as string;
        await processQRImage(imageData);
      } catch (err) {
        setError('Failed to process QR code from image');
      }
    };
    reader.readAsDataURL(file);
  };

  const processQRImage = async (imageData: string): Promise<void> => {
    try {
      // Create an image element
      const img = new Image();
      img.onload = () => {
        try {
          // Draw image to canvas
          const canvas = canvasRef.current;
          const ctx = canvas?.getContext('2d');
          if (!canvas || !ctx) {
            setError('Canvas not available');
            return;
          }

          canvas.width = img.width;
          canvas.height = img.height;
          ctx.drawImage(img, 0, 0);

          // Get image data
          const imageDataObj = ctx.getImageData(0, 0, canvas.width, canvas.height);

          // Try to decode QR code using a simple approach
          // Note: For production, you'd want to use a proper QR code library
          // For now, we'll show a placeholder message
          setError('QR code scanning from images requires a proper QR decoder library. Please use the file upload method with JSON files instead.');

        } catch (err) {
          setError('Failed to process QR code');
        }
      };
      img.src = imageData;
    } catch (err) {
      setError('Failed to load image');
    }
  };

  const startCamera = async () => {
    try {
      setIsScanning(true);
      setError('');

      // Note: Camera scanning would require a QR code scanning library
      // For this implementation, we'll show a placeholder
      setError('Camera QR scanning requires additional libraries. Please use file upload for now.');
      setIsScanning(false);

    } catch (err) {
      setError('Failed to access camera. Please check permissions.');
      setIsScanning(false);
    }
  };

  const stopScanning = () => {
    setIsScanning(false);
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
      tracks.forEach(track => track.stop());
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-lg w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-900">Scan QR Code</h2>
          <button
            onClick={() => {
              stopScanning();
              onClose();
            }}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Error Message */}
          {error && (
            <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-center space-x-2">
                <AlertCircle className="w-5 h-5 text-red-600" />
                <p className="text-red-800 text-sm">{error}</p>
              </div>
            </div>
          )}

          {/* Camera View */}
          {isScanning && (
            <div className="mb-6">
              <video
                ref={videoRef}
                className="w-full h-64 bg-gray-100 rounded-lg"
                autoPlay
                playsInline
              />
              <button
                onClick={stopScanning}
                className="mt-2 w-full bg-red-600 text-white py-2 px-4 rounded-md hover:bg-red-700"
              >
                Stop Scanning
              </button>
            </div>
          )}

          {/* Scanning Options */}
          {!isScanning && (
            <div className="space-y-4">
              {/* Camera Option */}
              <button
                onClick={startCamera}
                className="w-full flex items-center justify-center space-x-2 bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Camera className="w-5 h-5" />
                <span>Use Camera</span>
              </button>

              {/* File Upload Option */}
              <div className="relative">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,.json"
                  onChange={handleFileUpload}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <button className="w-full flex items-center justify-center space-x-2 bg-gray-600 text-white py-3 px-4 rounded-lg hover:bg-gray-700 transition-colors">
                  <Upload className="w-5 h-5" />
                  <span>Upload Image or JSON File</span>
                </button>
              </div>

              {/* Instructions */}
              <div className="bg-blue-50 rounded-lg p-4">
                <h4 className="font-medium text-blue-900 mb-2">Instructions</h4>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>• Use camera to scan QR codes directly</li>
                  <li>• Upload an image containing a QR code</li>
                  <li>• Upload a JSON signature file directly</li>
                  <li>• Make sure QR codes are clearly visible</li>
                </ul>
              </div>
            </div>
          )}

          {/* Hidden canvas for image processing */}
          <canvas
            ref={canvasRef}
            className="hidden"
          />
        </div>
      </div>
    </div>
  );
}
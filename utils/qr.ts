import QRCode from 'qrcode';

export interface QRData {
  productName: string;
  uniqueId: string;
  serialNumber: string;
  manufacturingDate: number;
  manufacturerAddress: string;
  metadataHash: string;
  signature: string;
}

// Generate QR code for product signature data
export async function generateQRCode(data: QRData): Promise<string> {
  try {
    const qrData = JSON.stringify(data);
    const qrCodeDataURL = await QRCode.toDataURL(qrData, {
      width: 300,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      },
      errorCorrectionLevel: 'M'
    });
    return qrCodeDataURL;
  } catch (error) {
    console.error('Failed to generate QR code:', error);
    throw new Error('Failed to generate QR code');
  }
}

// Generate QR code as SVG string
export async function generateQRCodeSVG(data: QRData): Promise<string> {
  try {
    const qrData = JSON.stringify(data);
    const qrCodeSVG = await QRCode.toString(qrData, {
      type: 'svg',
      width: 300,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      },
      errorCorrectionLevel: 'M'
    });
    return qrCodeSVG;
  } catch (error) {
    console.error('Failed to generate QR code SVG:', error);
    throw new Error('Failed to generate QR code SVG');
  }
}

// Parse QR code data
export function parseQRData(qrString: string): QRData | null {
  try {
    const parsed = JSON.parse(qrString);

    // Validate required fields
    if (!parsed.productName || !parsed.uniqueId || !parsed.serialNumber ||
        !parsed.manufacturingDate || !parsed.manufacturerAddress ||
        !parsed.metadataHash || !parsed.signature) {
      return null;
    }

    return {
      productName: parsed.productName,
      uniqueId: parsed.uniqueId,
      serialNumber: parsed.serialNumber,
      manufacturingDate: parsed.manufacturingDate,
      manufacturerAddress: parsed.manufacturerAddress,
      metadataHash: parsed.metadataHash,
      signature: parsed.signature
    };
  } catch (error) {
    console.error('Failed to parse QR data:', error);
    return null;
  }
}

// Generate QR code URL for sharing
export function generateQRShareURL(data: QRData): string {
  const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';
  const params = new URLSearchParams({
    productName: data.productName,
    uniqueId: data.uniqueId,
    serialNumber: data.serialNumber,
    manufacturingDate: data.manufacturingDate.toString(),
    manufacturerAddress: data.manufacturerAddress,
    metadataHash: data.metadataHash,
    signature: data.signature
  });

  return `${baseUrl}/verify?${params.toString()}`;
}
import { ethers } from 'ethers';

export interface ProductData {
  name: string;
  uniqueId: string;
  serial: string;
  date: number;
  manufacturerAddress: string;
  metadataHash: string;
}

// Create message hash for signing (matching contract implementation)
export function createMessageHash(product: ProductData): string {
  // Pack the data the same way the contract does
  const packed = ethers.solidityPacked(
    ['string', 'string', 'string', 'uint256', 'address', 'bytes32'],
    [
      product.name,
      product.uniqueId,
      product.serial,
      product.date,
      product.manufacturerAddress,
      product.metadataHash
    ]
  );

  return ethers.keccak256(packed);
}

// Sign product data using MetaMask
export async function signProductData(
  signer: ethers.Signer,
  product: ProductData
): Promise<string> {
  const messageHash = createMessageHash(product);

  // Sign with personal_sign (adds Ethereum prefix automatically)
  const signature = await signer.signMessage(ethers.getBytes(messageHash));

  return signature;
}

// Verify signature matches expected signer
export function verifySignature(
  product: ProductData,
  signature: string,
  expectedSigner: string
): boolean {
  try {
    const messageHash = createMessageHash(product);
    const recoveredAddress = ethers.verifyMessage(
      ethers.getBytes(messageHash),
      signature
    );

    return recoveredAddress.toLowerCase() === expectedSigner.toLowerCase();
  } catch (error) {
    console.error('Signature verification failed:', error);
    return false;
  }
}

// Generate metadata hash from product metadata
export function generateMetadataHash(metadata: string[]): string {
  const combined = metadata.join('');
  return ethers.keccak256(ethers.toUtf8Bytes(combined));
}

// Helper to convert date to Unix timestamp
export function dateToTimestamp(date: Date): number {
  return Math.floor(date.getTime() / 1000);
}

// Helper to convert timestamp to date
export function timestampToDate(timestamp: number): Date {
  return new Date(timestamp * 1000);
}
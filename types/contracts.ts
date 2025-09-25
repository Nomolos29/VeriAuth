export interface Manufacturer {
  address: string;
  name: string;
  registeredAt: number;
  authorizedRetailers: string[];
}

export interface ProductSignature {
  productName: string;
  uniqueId: string;
  serialNumber: string;
  manufacturingDate: number;
  manufacturerAddress: string;
  metadataHash: string;
  signature: string;
}

export interface VerificationResult {
  isValid: boolean;
  manufacturer: Manufacturer | null;
  error?: string;
}

export interface ContractEvents {
  ManufacturerRegistered: {
    manufacturerAddress: string;
    manufacturerName: string;
    timestamp: number;
  };
  AuthorizedRetailerAdded: {
    manufacturerAddress: string;
    retailerAddress: string;
    timestamp: number;
  };
}

export enum ContractErrors {
  ADDRESS_ZERO = 'ADDRESS_ZERO',
  ALREADY_REGISTERED = 'ALREADY_REGISTERED',
  INVALID_MANUFACTURER_NAME = 'INVALID_MANUFACTURER_NAME',
  NAME_NOT_AVAILABLE = 'NAME_NOT_AVAILABLE',
  NOT_REGISTERED = 'NOT_REGISTERED',
  INVALID_SIGNATURE = 'INVALID_SIGNATURE',
  ONLY_OWNER = 'ONLY_OWNER',
  ALREADY_AUTHORIZED = 'ALREADY_AUTHORIZED',
  DOES_NOT_EXIST = 'DOES_NOT_EXIST'
}

export enum UserRole {
  OWNER = 'owner',
  MANUFACTURER = 'manufacturer',
  PUBLIC = 'public'
}
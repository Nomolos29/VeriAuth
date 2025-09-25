import { ethers } from 'ethers';
import { ProductSignature, Manufacturer, VerificationResult } from '@/types/contracts';

// Arbitrum Sepolia configuration
export const NETWORK_CONFIG = {
  chainId: '0x66eee', // 421614 in hex
  chainName: 'Arbitrum Sepolia',
  nativeCurrency: {
    name: 'ETH',
    symbol: 'ETH',
    decimals: 18,
  },
  rpcUrls: ['https://endpoints.omniatech.io/v1/arbitrum/sepolia'],
  blockExplorerUrls: ['https://sepolia.arbiscan.io/'],
};

// TODO: Replace with actual deployed contract address
export const CONTRACT_ADDRESS = '0x5e2dfb648827026e3aaec2d1b9ec51594a03c0f4';

// TODO: Replace with actual ABI from cargo stylus export-abi
export const CONTRACT_ABI = [
  {
    inputs: [
      {
        internalType: "address",
        name: "manu_addr",
        type: "address",
      },
      {
        internalType: "string",
        name: "manu_name",
        type: "string",
      },
    ],
    name: "manufacturerRegisters",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "retailer",
        type: "address",
      },
    ],
    name: "setAuthorisedRetailers",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "_address",
        type: "address",
      },
    ],
    name: "getManufacturer",
    outputs: [
      {
        internalType: "string",
        name: "",
        type: "string",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "string",
        name: "name",
        type: "string",
      },
      {
        internalType: "string",
        name: "unique_id",
        type: "string",
      },
      {
        internalType: "string",
        name: "serial",
        type: "string",
      },
      {
        internalType: "uint256",
        name: "date",
        type: "uint256",
      },
      {
        internalType: "address",
        name: "owner",
        type: "address",
      },
      {
        internalType: "bytes32",
        name: "metadata_hash",
        type: "bytes32",
      },
      {
        internalType: "bytes",
        name: "signature",
        type: "bytes",
      },
    ],
    name: "verifySignature",
    outputs: [
      {
        internalType: "bool",
        name: "",
        type: "bool",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "string",
        name: "name",
        type: "string",
      },
      {
        internalType: "string",
        name: "unique_id",
        type: "string",
      },
      {
        internalType: "string",
        name: "serial",
        type: "string",
      },
      {
        internalType: "uint256",
        name: "date",
        type: "uint256",
      },
      {
        internalType: "address",
        name: "owner",
        type: "address",
      },
      {
        internalType: "bytes32",
        name: "metadata_hash",
        type: "bytes32",
      },
      {
        internalType: "bytes",
        name: "signature",
        type: "bytes",
      },
    ],
    name: "verifyAuthenticity",
    outputs: [
      {
        internalType: "bool",
        name: "",
        type: "bool",
      },
      {
        internalType: "string",
        name: "",
        type: "string",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "",
        type: "address",
      },
    ],
    name: "ADDRESS_ZERO",
    type: "error",
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "",
        type: "address",
      },
    ],
    name: "ALREADY_AUTHORIZED",
    type: "error",
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "",
        type: "address",
      },
    ],
    name: "ALREADY_REGISTERED",
    type: "error",
  },
  {
    inputs: [],
    name: "CLAIM_FAILED",
    type: "error",
  },
  {
    inputs: [],
    name: "DOES_NOT_EXIST",
    type: "error",
  },
  {
    inputs: [],
    name: "EC_RECOVER_CALL_ERROR",
    type: "error",
  },
  {
    inputs: [
      {
        internalType: "string",
        name: "",
        type: "string",
      },
    ],
    name: "INVALID_MANUFACTURER_NAME",
    type: "error",
  },
  {
    inputs: [],
    name: "INVALID_SIGNATURE",
    type: "error",
  },
  {
    inputs: [
      {
        internalType: "string",
        name: "",
        type: "string",
      },
    ],
    name: "NAME_NOT_AVAILABLE",
    type: "error",
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "",
        type: "address",
      },
    ],
    name: "NOT_REGISTERED",
    type: "error",
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "",
        type: "address",
      },
    ],
    name: "ONLY_OWNER",
    type: "error",
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "",
        type: "address",
      },
    ],
    name: "UNAUTHORISED",
    type: "error",
  },
];

export class ContractService {
  public contract: ethers.Contract | null = null;
  public signer: ethers.Signer | null = null;

  constructor(provider?: ethers.BrowserProvider) {
    if (provider) {
      this.initializeContract(provider);
    }
  }

  async initializeContract(provider: ethers.BrowserProvider) {
    try {
      this.signer = await provider.getSigner();
      this.contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, this.signer);
    } catch (error) {
      console.error('Failed to initialize contract:', error);
      throw error;
    }
  }

  // Admin functions
  async registerManufacturer(manufacturerAddress: string, manufacturerName: string) {
    if (!this.contract) throw new Error('Contract not initialized');

    const tx = await this.contract.manufacturerRegisters(manufacturerAddress, manufacturerName);
    return await tx.wait();
  }

  // Manufacturer functions
  async authorizeRetailer(retailerAddress: string) {
    if (!this.contract) throw new Error('Contract not initialized');

    const tx = await this.contract.setAuthorisedRetailers(retailerAddress);
    return await tx.wait();
  }

  // Public verification functions
  async verifyProductSignature(product: ProductSignature): Promise<VerificationResult> {
    if (!this.contract) throw new Error('Contract not initialized');

    try {
      const [isValid, manufacturerName] = await this.contract.verifyAuthenticity(
        product.productName,
        product.uniqueId,
        product.serialNumber,
        product.manufacturingDate,
        product.manufacturerAddress,
        product.metadataHash,
        product.signature
      );

      return {
        isValid,
        manufacturer: isValid ? {
          address: product.manufacturerAddress,
          name: manufacturerName,
          registeredAt: 0, // Not available from this function
          authorizedRetailers: []
        } : null
      };
    } catch (error: any) {
      return {
        isValid: false,
        manufacturer: null,
        error: error.message || 'Verification failed'
      };
    }
  }

  async getManufacturer(address: string): Promise<Manufacturer | null> {
    if (!this.contract) throw new Error('Contract not initialized');

    try {
      const name = await this.contract.getManufacturer(address);
      return {
        address,
        name,
        registeredAt: 0, // Not available from contract
        authorizedRetailers: [] // TODO: Implement fetching authorized retailers
      };
    } catch (error) {
      return null;
    }
  }

  // Event listeners
  onManufacturerRegistered(callback: (manufacturerAddress: string, manufacturerName: string) => void) {
    if (!this.contract) return;

    this.contract.on('ManufacturerRegistered', (manufacturerAddress, manufacturerName) => {
      callback(manufacturerAddress, manufacturerName);
    });
  }

  onAuthorizedRetailerAdded(callback: (manufacturerAddress: string, retailerAddress: string) => void) {
    if (!this.contract) return;

    this.contract.on('AuthorizedRetailerAdded', (manufacturer, retailer) => {
      callback(manufacturer, retailer);
    });
  }

  // Helper function to get contract owner (useful for role determination)
  async getContractOwner(): Promise<string | null> {
    if (!this.contract) return null;

    try {
      // We can get this from contract creation events or by calling a view function if available
      // For now, we'll need to implement this based on your contract's owner storage
      return null; // TODO: Implement based on contract design
    } catch (error) {
      return null;
    }
  }

  // Helper to check if an address is a registered manufacturer
  async isRegisteredManufacturer(address: string): Promise<boolean> {
    const manufacturer = await this.getManufacturer(address);
    return manufacturer !== null;
  }

  // Cleanup
  removeAllListeners() {
    if (this.contract) {
      this.contract.removeAllListeners();
    }
  }
}

// Utility function to switch to Arbitrum Sepolia
export async function switchToArbitrumSepolia() {
  if (!window.ethereum) throw new Error('MetaMask not found');

  try {
    await window.ethereum.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: NETWORK_CONFIG.chainId }],
    });
  } catch (switchError: any) {
    // Chain not added to MetaMask
    if (switchError.code === 4902) {
      await window.ethereum.request({
        method: 'wallet_addEthereumChain',
        params: [NETWORK_CONFIG],
      });
    } else {
      throw switchError;
    }
  }
}
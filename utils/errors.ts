import { ContractErrors } from '@/types/contracts';

export const ERROR_MESSAGES: Record<ContractErrors, string> = {
  [ContractErrors.ADDRESS_ZERO]: 'Invalid address provided',
  [ContractErrors.ALREADY_REGISTERED]: 'This manufacturer is already registered',
  [ContractErrors.INVALID_MANUFACTURER_NAME]: 'Manufacturer name must be 3-100 characters',
  [ContractErrors.NAME_NOT_AVAILABLE]: 'This manufacturer name is already taken',
  [ContractErrors.NOT_REGISTERED]: 'This manufacturer is not registered in the system',
  [ContractErrors.INVALID_SIGNATURE]: 'Product signature verification failed',
  [ContractErrors.ONLY_OWNER]: 'Only the contract owner can perform this action',
  [ContractErrors.ALREADY_AUTHORIZED]: 'This retailer is already authorized',
  [ContractErrors.DOES_NOT_EXIST]: 'The requested item does not exist'
};

export function translateContractError(error: string): string {
  // Check if error contains any known contract error codes
  for (const [code, message] of Object.entries(ERROR_MESSAGES)) {
    if (error.includes(code) || error.toLowerCase().includes(code.toLowerCase())) {
      return message;
    }
  }

  // Handle common Web3 errors
  if (error.includes('user rejected')) {
    return 'Transaction was cancelled by user';
  }

  if (error.includes('insufficient funds')) {
    return 'Insufficient funds for transaction';
  }

  if (error.includes('network changed')) {
    return 'Please switch to the correct network';
  }

  // Return original error if no translation found
  return error.length > 100 ? `${error.substring(0, 97)}...` : error;
}
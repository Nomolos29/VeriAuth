'use client';

import { useState, useEffect } from 'react';
import { useWeb3 } from '@/components/Web3Provider';
import { Manufacturer } from '@/types/contracts';
import { Users, Search, AlertCircle } from 'lucide-react';

interface ManufacturerEvent {
  address: string;
  name: string;
  blockNumber: number;
  transactionHash: string;
}

export function ManufacturersList() {
  const { contractService, walletState } = useWeb3();
  const [manufacturers, setManufacturers] = useState<ManufacturerEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // Fetch registered manufacturers from contract events
  useEffect(() => {
    const fetchManufacturers = async () => {
      if (!contractService?.contract) {
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError('');

        // Get ManufacturerRegistered events from the contract
        const filter = contractService.contract.filters.ManufacturerRegistered();
        const events = await contractService.contract.queryFilter(filter);

        console.log(events)

        const manufacturersList = events.map(event => {
          if ('args' in event && Array.isArray(event.args)) {
            return {
              address: event.args[0] as string,
              name: event.args[1] as string,
              blockNumber: event.blockNumber,
              transactionHash: event.transactionHash
            };
          }
          // fallback for Log type or unexpected structure
          return {
            address: '',
            name: '',
            blockNumber: event.blockNumber,
            transactionHash: event.transactionHash
          };
        });

        setManufacturers(manufacturersList);

      } catch (err: any) {
        console.error('Failed to fetch manufacturers:', err);
        setError('Failed to load registered manufacturers');
      } finally {
        setIsLoading(false);
      }
    };

    fetchManufacturers();

    // Listen for new manufacturer registrations
    if (contractService) {
      contractService.onManufacturerRegistered((address, name) => {
        setManufacturers(prev => [...prev, {
          address,
          name,
          blockNumber: 0, // Will be updated on next fetch
          transactionHash: ''
        }]);
      });
    }

    return () => {
      if (contractService) {
        contractService.removeAllListeners();
      }
    };
  }, [contractService]);

  // Filter manufacturers based on search term
  const filteredManufacturers = manufacturers.filter(
    manufacturer =>
      manufacturer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      manufacturer.address.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (walletState?.role !== 'owner') {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <div className="flex items-center space-x-2">
          <AlertCircle className="w-5 h-5 text-yellow-600" />
          <p className="text-yellow-800">
            Only the contract owner can view registered manufacturers.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-gray-900">
          Registered Manufacturers ({manufacturers.length})
        </h2>
      </div>

      {/* Search Bar */}
      {manufacturers.length > 0 && (
        <div className="mb-4 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search manufacturers..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <AlertCircle className="w-5 h-5 text-red-600" />
            <p className="text-red-800">{error}</p>
          </div>
        </div>
      )}

      {/* Loading State */}
      {isLoading ? (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-600 border-t-transparent mx-auto mb-4"></div>
          <p className="text-gray-600">Loading manufacturers...</p>
        </div>
      ) : filteredManufacturers.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <Users className="w-12 h-12 mx-auto mb-4 text-gray-300" />
          {searchTerm ? (
            <p>No manufacturers found matching "{searchTerm}"</p>
          ) : manufacturers.length === 0 ? (
            <>
              <p>No manufacturers registered yet</p>
              <p className="text-sm mt-1">Register your first manufacturer to get started</p>
            </>
          ) : (
            <p>No manufacturers match your search</p>
          )}
        </div>
      ) : (
        /* Manufacturers Table */
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Address
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Block
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredManufacturers.map((manufacturer, index) => (
                <tr key={`${manufacturer.address}-${index}`} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="font-medium text-gray-900">{manufacturer.name}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="font-mono text-sm text-gray-600">
                      {manufacturer.address.slice(0, 10)}...{manufacturer.address.slice(-8)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {manufacturer.blockNumber || 'Pending'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <a
                      href={`https://sepolia.arbiscan.io/address/${manufacturer.address}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-900"
                    >
                      View Details
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
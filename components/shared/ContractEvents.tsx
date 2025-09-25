'use client';

import { useState, useEffect } from 'react';
import { useWeb3 } from '@/components/Web3Provider';
import { Activity, Users, Store, Clock, ExternalLink } from 'lucide-react';

interface ContractEvent {
  id: string;
  type: 'ManufacturerRegistered' | 'AuthorizedRetailerAdded';
  blockNumber: number;
  transactionHash: string;
  timestamp: number;
  data: {
    manufacturerAddress?: string;
    manufacturerName?: string;
    retailerAddress?: string;
  };
}

interface ContractEventsProps {
  maxEvents?: number;
  showTitle?: boolean;
}

export function ContractEvents({ maxEvents = 10, showTitle = true }: ContractEventsProps) {
  const { contractService } = useWeb3();
  const [events, setEvents] = useState<ContractEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchRecentEvents = async () => {
      if (!contractService?.contract) {
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError('');

        const allEvents: ContractEvent[] = [];

        // Fetch ManufacturerRegistered events
        const manufacturerFilter = contractService.contract.filters.ManufacturerRegistered();
        const manufacturerEvents = await contractService.contract.queryFilter(manufacturerFilter);

        for (const event of manufacturerEvents) {
          allEvents.push({
            id: `${event.transactionHash}-${event.logIndex}`,
            type: 'ManufacturerRegistered',
            blockNumber: event.blockNumber,
            transactionHash: event.transactionHash,
            timestamp: 0, // Would need separate call to get block timestamp
            data: {
              manufacturerAddress: event.args[0],
              manufacturerName: event.args[1]
            }
          });
        }

        // Fetch AuthorizedRetailerAdded events
        const retailerFilter = contractService.contract.filters.AuthorizedRetailerAdded();
        const retailerEvents = await contractService.contract.queryFilter(retailerFilter);

        for (const event of retailerEvents) {
          allEvents.push({
            id: `${event.transactionHash}-${event.logIndex}`,
            type: 'AuthorizedRetailerAdded',
            blockNumber: event.blockNumber,
            transactionHash: event.transactionHash,
            timestamp: 0, // Would need separate call to get block timestamp
            data: {
              manufacturerAddress: event.args[0],
              retailerAddress: event.args[1]
            }
          });
        }

        // Sort by block number (most recent first) and limit
        const sortedEvents = allEvents
          .sort((a, b) => b.blockNumber - a.blockNumber)
          .slice(0, maxEvents);

        setEvents(sortedEvents);

      } catch (err: any) {
        console.error('Failed to fetch contract events:', err);
        setError('Failed to load recent activity');
      } finally {
        setIsLoading(false);
      }
    };

    fetchRecentEvents();

    // Set up real-time event listeners
    if (contractService) {
      contractService.onManufacturerRegistered((address, name) => {
        const newEvent: ContractEvent = {
          id: `${Date.now()}-manufacturer`,
          type: 'ManufacturerRegistered',
          blockNumber: 0, // Will be updated on next fetch
          transactionHash: '',
          timestamp: Date.now() / 1000,
          data: {
            manufacturerAddress: address,
            manufacturerName: name
          }
        };

        setEvents(prev => [newEvent, ...prev.slice(0, maxEvents - 1)]);
      });

      contractService.onAuthorizedRetailerAdded((manufacturerAddress, retailerAddress) => {
        const newEvent: ContractEvent = {
          id: `${Date.now()}-retailer`,
          type: 'AuthorizedRetailerAdded',
          blockNumber: 0,
          transactionHash: '',
          timestamp: Date.now() / 1000,
          data: {
            manufacturerAddress,
            retailerAddress
          }
        };

        setEvents(prev => [newEvent, ...prev.slice(0, maxEvents - 1)]);
      });
    }

    return () => {
      if (contractService) {
        contractService.removeAllListeners();
      }
    };
  }, [contractService, maxEvents]);

  const getEventIcon = (type: ContractEvent['type']) => {
    switch (type) {
      case 'ManufacturerRegistered':
        return <Users className="w-4 h-4 text-blue-600" />;
      case 'AuthorizedRetailerAdded':
        return <Store className="w-4 h-4 text-green-600" />;
      default:
        return <Activity className="w-4 h-4 text-gray-600" />;
    }
  };

  const getEventDescription = (event: ContractEvent) => {
    switch (event.type) {
      case 'ManufacturerRegistered':
        return {
          title: 'Manufacturer Registered',
          description: `${event.data.manufacturerName} registered`,
          details: event.data.manufacturerAddress
        };
      case 'AuthorizedRetailerAdded':
        return {
          title: 'Retailer Authorized',
          description: 'New retailer authorized',
          details: `by ${event.data.manufacturerAddress?.slice(0, 10)}...`
        };
      default:
        return {
          title: 'Contract Event',
          description: 'Unknown event',
          details: ''
        };
    }
  };

  const formatTimeAgo = (timestamp: number) => {
    if (!timestamp) return 'Recently';

    const now = Date.now() / 1000;
    const diff = now - timestamp;

    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  };

  if (isLoading) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        {showTitle && (
          <div className="flex items-center space-x-2 mb-4">
            <Activity className="w-5 h-5 text-blue-600" />
            <h3 className="text-lg font-semibold text-gray-900">Recent Activity</h3>
          </div>
        )}
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="flex items-center space-x-3 animate-pulse">
              <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
              <div className="flex-1">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-1"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border">
      {showTitle && (
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <Activity className="w-5 h-5 text-blue-600" />
            <h3 className="text-lg font-semibold text-gray-900">Recent Activity</h3>
          </div>
          <span className="text-sm text-gray-500">{events.length} events</span>
        </div>
      )}

      {error && (
        <div className="text-red-600 text-sm mb-4">{error}</div>
      )}

      {events.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <Activity className="w-8 h-8 mx-auto mb-2 text-gray-300" />
          <p className="text-sm">No recent activity</p>
        </div>
      ) : (
        <div className="space-y-3">
          {events.map((event) => {
            const eventInfo = getEventDescription(event);

            return (
              <div key={event.id} className="flex items-start space-x-3 p-3 hover:bg-gray-50 rounded-lg transition-colors">
                <div className="flex-shrink-0 w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                  {getEventIcon(event.type)}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-900">
                      {eventInfo.title}
                    </p>
                    <div className="flex items-center space-x-2 text-xs text-gray-500">
                      <Clock className="w-3 h-3" />
                      <span>{formatTimeAgo(event.timestamp)}</span>
                    </div>
                  </div>

                  <p className="text-sm text-gray-600 mt-1">
                    {eventInfo.description}
                  </p>

                  {eventInfo.details && (
                    <p className="text-xs text-gray-500 mt-1 font-mono">
                      {eventInfo.details}
                    </p>
                  )}

                  {event.transactionHash && (
                    <div className="mt-2">
                      <a
                        href={`https://sepolia.arbiscan.io/tx/${event.transactionHash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center space-x-1 text-xs text-blue-600 hover:text-blue-800"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>View Transaction</span>
                      </a>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
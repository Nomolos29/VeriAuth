'use client';

import { useWeb3 } from '@/components/Web3Provider';
import { UserRole } from '@/types/contracts';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

interface RoleBasedRouterProps {
  children: React.ReactNode;
  currentRole?: UserRole;
  allowedRoles: UserRole[];
}

export function RoleBasedRouter({ children, currentRole, allowedRoles }: RoleBasedRouterProps) {
  const { walletState } = useWeb3();
  const router = useRouter();

  const userRole = currentRole || walletState?.role || UserRole.PUBLIC;

  useEffect(() => {
    if (!allowedRoles.includes(userRole)) {
      // Redirect to appropriate page based on role
      switch (userRole) {
        case UserRole.OWNER:
          router.push('/admin');
          break;
        case UserRole.MANUFACTURER:
          router.push('/manufacturer');
          break;
        default:
          router.push('/verify');
          break;
      }
    }
  }, [userRole, allowedRoles, router]);

  // Show content only if user has correct role
  if (!allowedRoles.includes(userRole)) {
    return null;
  }

  return <>{children}</>;
}

// Navigation helper component
export function RoleBasedNavigation() {
  const { walletState, connect, disconnect, isConnecting } = useWeb3();
  const router = useRouter();

  const handleRoleNavigation = (role: UserRole) => {
    switch (role) {
      case UserRole.OWNER:
        router.push('/admin');
        break;
      case UserRole.MANUFACTURER:
        router.push('/manufacturer');
        break;
      default:
        router.push('/verify');
        break;
    }
  };

  if (!walletState) {
    return (
      <div className="flex items-center space-x-4">
        <button
          onClick={connect}
          disabled={isConnecting}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          {isConnecting ? 'Connecting...' : 'Connect Wallet'}
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between w-full">
      <nav className="flex space-x-4">
        {/* Always show public verification */}
        <button
          onClick={() => handleRoleNavigation(UserRole.PUBLIC)}
          className="text-gray-600 hover:text-blue-600 px-3 py-2 rounded-md"
        >
          Verify Products
        </button>

        {/* Show manufacturer portal if user is manufacturer */}
        {walletState.role === UserRole.MANUFACTURER && (
          <button
            onClick={() => handleRoleNavigation(UserRole.MANUFACTURER)}
            className="text-gray-600 hover:text-blue-600 px-3 py-2 rounded-md"
          >
            Manufacturer Portal
          </button>
        )}

        {/* Show admin panel if user is owner */}
        {walletState.role === UserRole.OWNER && (
          <button
            onClick={() => handleRoleNavigation(UserRole.OWNER)}
            className="text-gray-600 hover:text-blue-600 px-3 py-2 rounded-md"
          >
            Admin Dashboard
          </button>
        )}
      </nav>

      <div className="flex items-center space-x-4">
        <div className="flex flex-col items-end">
          <span className="text-sm text-gray-600">
            {walletState.account?.slice(0, 6)}...{walletState.account?.slice(-4)}
          </span>
          <span className="text-xs text-gray-400 capitalize">
            {walletState.role}
          </span>
        </div>
        <button
          onClick={disconnect}
          className="bg-gray-200 text-gray-700 px-3 py-1 rounded text-sm hover:bg-gray-300"
        >
          Disconnect
        </button>
      </div>
    </div>
  );
}
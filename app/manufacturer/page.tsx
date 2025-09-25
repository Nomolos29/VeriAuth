'use client';

import { AppLayout } from '@/components/layout/AppLayout';
import { RoleBasedRouter } from '@/components/RoleBasedRouter';
import { RetailerManagement } from '@/components/manufacturer/RetailerManagement';
import { ProductSigning } from '@/components/manufacturer/ProductSigning';
import { ContractEvents } from '@/components/shared/ContractEvents';
import { UserRole } from '@/types/contracts';
import { Store, FileSignature, Shield } from 'lucide-react';

export default function ManufacturerPortal() {
  return (
    <RoleBasedRouter allowedRoles={[UserRole.MANUFACTURER]}>
      <AppLayout
        title="Manufacturer Portal"
        subtitle="Manage retailers and sign products"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Stats Cards */}
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Your Role</p>
                <p className="text-lg font-bold text-blue-600">Registered Manufacturer</p>
              </div>
              <Shield className="w-8 h-8 text-blue-600" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Network</p>
                <p className="text-lg font-bold text-gray-900">Arbitrum Sepolia</p>
              </div>
              <Store className="w-8 h-8 text-green-600" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Status</p>
                <p className="text-lg font-bold text-green-600">Active</p>
              </div>
              <FileSignature className="w-8 h-8 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
            {/* Retailer Management */}
            <RetailerManagement />

            {/* Product Signing */}
            <ProductSigning />
          </div>

          {/* Recent Activity */}
          <ContractEvents maxEvents={6} />
        </div>
      </AppLayout>
    </RoleBasedRouter>
  );
}
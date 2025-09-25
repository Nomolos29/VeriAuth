'use client';

import { AppLayout } from '@/components/layout/AppLayout';
import { RoleBasedRouter } from '@/components/RoleBasedRouter';
import { ManufacturerRegistration } from '@/components/admin/ManufacturerRegistration';
import { ManufacturersList } from '@/components/admin/ManufacturersList';
import { ContractEvents } from '@/components/shared/ContractEvents';
import { UserRole } from '@/types/contracts';
import { Users, Activity, BarChart3 } from 'lucide-react';

export default function AdminDashboard() {
  return (
    <RoleBasedRouter allowedRoles={[UserRole.OWNER]}>
      <AppLayout
        title="Admin Dashboard"
        subtitle="Manage manufacturers and system overview"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Stats Cards */}
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Contract Address</p>
                <p className="text-sm font-mono text-gray-900 break-all">
                  0x5e2dfb648827026e3aaec2d1b9ec51594a03c0f4
                </p>
              </div>
              <Users className="w-8 h-8 text-blue-600" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Network</p>
                <p className="text-lg font-bold text-gray-900">Arbitrum Sepolia</p>
              </div>
              <Activity className="w-8 h-8 text-green-600" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">System Status</p>
                <p className="text-lg font-bold text-green-600">Active</p>
              </div>
              <BarChart3 className="w-8 h-8 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          {/* Manufacturer Registration */}
          <ManufacturerRegistration />

          {/* Registered Manufacturers */}
          <ManufacturersList />

          {/* Recent Activity */}
          <ContractEvents maxEvents={8} />
        </div>
      </AppLayout>
    </RoleBasedRouter>
  );
}
import React, { useState } from 'react';
import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard,
  Calendar,
  Users,
  MessageSquare,
  DollarSign,
  User,
  Settings,
  Bell,
  Menu,
  X,
  Shield,
  BarChart3,
  Clock
} from 'lucide-react';
import { cn } from '../utils';

interface LawyerLayoutProps {
  children: ReactNode;
}

const LawyerLayout: React.FC<LawyerLayoutProps> = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const location = useLocation();

  // Mock lawyer data for demo purposes
  const lawyer = {
    firstName: 'Demo',
    lastName: 'Lawyer',
    email: 'demo.lawyer@example.com',
    verificationStatus: 'verified' as const
  };

  const navigation = [
    { 
      name: 'Dashboard', 
      href: '/lawyer/dashboard', 
      icon: LayoutDashboard,
      description: 'Overview and analytics'
    },
    { 
      name: 'Availability', 
      href: '/lawyer/availability', 
      icon: Calendar,
      description: 'Manage your schedule'
    },
    { 
      name: 'Clients', 
      href: '/lawyer/clients', 
      icon: Users,
      description: 'Client management'
    },
    { 
      name: 'Consultations', 
      href: '/lawyer/consultations', 
      icon: Clock,
      description: 'Booking management'
    },
    { 
      name: 'Messages', 
      href: '/lawyer/messages', 
      icon: MessageSquare,
      description: 'Client communications'
    },
    { 
      name: 'Earnings', 
      href: '/lawyer/earnings', 
      icon: DollarSign,
      description: 'Financial dashboard'
    },
    { 
      name: 'Profile', 
      href: '/lawyer/profile', 
      icon: User,
      description: 'Profile management'
    },
    { 
      name: 'Reports', 
      href: '/lawyer/reports', 
      icon: BarChart3,
      description: 'Analytics & reports'
    },
  ];

  const getVerificationBadge = () => {
    const status = lawyer.verificationStatus;
    const colors = {
      verified: 'bg-green-100 text-green-800 border-green-200',
      pending: 'bg-amber-100 text-amber-800 border-amber-200',
      rejected: 'bg-red-100 text-red-800 border-red-200'
    };

    return (
      <div className={cn(
        'inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border',
        colors[status]
      )}>
        <Shield className="w-3 h-3 mr-1" />
        {status === 'verified' ? 'Verified' : status === 'pending' ? 'Pending' : 'Rejected'}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Sidebar */}
      <div className={cn(
        'fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-neutral-200 transform transition-transform duration-300 ease-in-out lg:translate-x-0',
        isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
      )}>
        {/* Sidebar Header */}
        <div className="flex items-center justify-between h-16 px-6 border-b border-neutral-200">
          <Link to="/lawyer/dashboard" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">LM</span>
            </div>
            <div>
              <span className="font-bold text-lg text-neutral-800">LegalMatch</span>
              <div className="text-xs text-neutral-500">Lawyer Portal</div>
            </div>
          </Link>
          
          <button
            className="lg:hidden p-1 rounded-md hover:bg-neutral-100"
            onClick={() => setIsSidebarOpen(false)}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Lawyer Info */}
        <div className="p-6 border-b border-neutral-200">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-primary-500 rounded-full flex items-center justify-center">
              <span className="text-white font-medium">
                {lawyer.firstName.charAt(0)}{lawyer.lastName.charAt(0)}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-neutral-900 truncate">
                {lawyer.firstName} {lawyer.lastName}
              </p>
              <p className="text-xs text-neutral-500 truncate">{lawyer.email}</p>
              <div className="mt-1">
                {getVerificationBadge()}
              </div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-1">
          {navigation.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.href;
            
            return (
              <Link
                key={item.name}
                to={item.href}
                className={cn(
                  'group flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors',
                  isActive
                    ? 'bg-primary-50 text-primary-600 border-r-2 border-primary-600'
                    : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-50'
                )}
                onClick={() => setIsSidebarOpen(false)}
              >
                <Icon className={cn(
                  'mr-3 h-5 w-5 flex-shrink-0',
                  isActive ? 'text-primary-600' : 'text-neutral-400 group-hover:text-neutral-500'
                )} />
                <div className="flex-1">
                  <div>{item.name}</div>
                  <div className="text-xs text-neutral-400 group-hover:text-neutral-500">
                    {item.description}
                  </div>
                </div>
              </Link>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-neutral-200">
          <div className="space-y-2">
            <Link
              to="/lawyer/settings"
              className="flex items-center px-3 py-2 text-sm font-medium text-neutral-600 rounded-lg hover:text-neutral-900 hover:bg-neutral-50"
            >
              <Settings className="mr-3 h-5 w-5 text-neutral-400" />
              Settings
            </Link>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="lg:pl-64">
        {/* Top Header */}
        <header className="bg-white border-b border-neutral-200 sticky top-0 z-40">
          <div className="flex items-center justify-between h-16 px-6">
            {/* Mobile menu button */}
            <button
              className="lg:hidden p-2 rounded-md text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100"
              onClick={() => setIsSidebarOpen(true)}
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Page Title */}
            <div className="flex-1 lg:flex-none">
              <h1 className="text-xl font-semibold text-neutral-900">
                {navigation.find(item => item.href === location.pathname)?.name || 'Lawyer Portal'}
              </h1>
            </div>

            {/* Right side actions */}
            <div className="flex items-center space-x-4">
              {/* Quick Stats */}
              <div className="hidden md:flex items-center space-x-6 text-sm">
                <div className="text-center">
                  <div className="font-semibold text-neutral-900">R12,450</div>
                  <div className="text-neutral-500">This Month</div>
                </div>
                <div className="text-center">
                  <div className="font-semibold text-neutral-900">4.8</div>
                  <div className="text-neutral-500">Rating</div>
                </div>
              </div>

              {/* Notifications */}
              <button className="relative p-2 text-neutral-600 hover:text-neutral-900 rounded-lg hover:bg-neutral-50">
                <Bell className="w-5 h-5" />
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  3
                </span>
              </button>

              {/* Profile Dropdown */}
              <div className="relative">
                <button className="flex items-center space-x-2 p-2 rounded-lg hover:bg-neutral-50">
                  <div className="w-8 h-8 bg-primary-500 rounded-full flex items-center justify-center">
                    <span className="text-white text-sm font-medium">
                      {lawyer.firstName.charAt(0)}{lawyer.lastName.charAt(0)}
                    </span>
                  </div>
                  <div className="hidden md:block text-left">
                    <div className="text-sm font-medium text-neutral-900">
                      {lawyer.firstName} {lawyer.lastName}
                    </div>
                    <div className="text-xs text-neutral-500">Lawyer</div>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-6">
          {children}
        </main>
      </div>

      {/* Mobile sidebar overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black bg-opacity-50 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}
    </div>
  );
};

export default LawyerLayout;
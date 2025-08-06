import React, { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { cn } from '../../utils';
import Button from '../ui/Button';
import { LoadingIndicator, ErrorDisplay } from './utils';
import type { UserRole } from '../../types/auth';
import { UserRole as UserRoles, hasRole, canSwitchToRole } from '../../types/auth';

interface RoleSwitcherProps {
  className?: string;
  variant?: 'dropdown' | 'buttons' | 'compact';
  showCurrentRole?: boolean;
  onRoleSwitch?: (newRole: UserRole) => void;
}

/**
 * Role switching interface for multi-role users
 */
export const RoleSwitcher: React.FC<RoleSwitcherProps> = ({
  className,
  variant = 'dropdown',
  showCurrentRole = true,
  onRoleSwitch
}) => {
  const { user, switchRole, isLoading, error, clearError } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [switchError, setSwitchError] = useState<string | null>(null);

  if (!user || !user.roles || user.roles.length <= 1) {
    return null; // Don't show if user has only one role
  }

  const availableRoles = user.roles.filter(role => role !== user.currentRole);

  const getRoleInfo = (role: UserRole) => {
    const roleInfo = {
      [UserRoles.CONSUMER]: {
        label: 'Consumer',
        description: 'Find and book legal services',
        icon: (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        ),
        color: 'text-blue-600 bg-blue-100'
      },
      [UserRoles.LAWYER]: {
        label: 'Lawyer',
        description: 'Provide legal services to clients',
        icon: (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
        ),
        color: 'text-green-600 bg-green-100'
      },
      [UserRoles.ADMIN]: {
        label: 'Admin',
        description: 'System administration',
        icon: (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        ),
        color: 'text-purple-600 bg-purple-100'
      },
      [UserRoles.MODERATOR]: {
        label: 'Moderator',
        description: 'Content moderation',
        icon: (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
          </svg>
        ),
        color: 'text-orange-600 bg-orange-100'
      }
    };

    return roleInfo[role] || {
      label: role,
      description: '',
      icon: null,
      color: 'text-gray-600 bg-gray-100'
    };
  };

  const handleRoleSwitch = async (targetRole: UserRole) => {
    if (!canSwitchToRole(user, targetRole)) {
      setSwitchError('You cannot switch to this role');
      return;
    }

    setSwitchError(null);
    clearError();
    setIsOpen(false);

    try {
      await switchRole(targetRole);
      
      if (onRoleSwitch) {
        onRoleSwitch(targetRole);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to switch role';
      setSwitchError(errorMessage);
    }
  };

  const currentRoleInfo = getRoleInfo(user.currentRole);

  if (variant === 'compact') {
    return (
      <div className={cn('relative', className)}>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsOpen(!isOpen)}
          disabled={isLoading}
          className="flex items-center space-x-2"
        >
          <div className={cn('p-1 rounded', currentRoleInfo.color)}>
            {currentRoleInfo.icon}
          </div>
          <span className="text-sm font-medium">{currentRoleInfo.label}</span>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </Button>

        {isOpen && (
          <div className="absolute top-full left-0 mt-1 w-48 bg-white border border-neutral-200 rounded-lg shadow-lg z-50">
            <div className="p-2 space-y-1">
              {availableRoles.map((role) => {
                const roleInfo = getRoleInfo(role);
                return (
                  <button
                    key={role}
                    onClick={() => handleRoleSwitch(role)}
                    disabled={isLoading}
                    className="w-full flex items-center space-x-3 p-2 text-left hover:bg-neutral-50 rounded transition-colors disabled:opacity-50"
                  >
                    <div className={cn('p-1 rounded', roleInfo.color)}>
                      {roleInfo.icon}
                    </div>
                    <div>
                      <div className="text-sm font-medium text-neutral-900">
                        {roleInfo.label}
                      </div>
                      <div className="text-xs text-neutral-500">
                        {roleInfo.description}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (variant === 'buttons') {
    return (
      <div className={cn('space-y-4', className)}>
        {showCurrentRole && (
          <div className="text-center">
            <p className="text-sm text-neutral-600 mb-2">Current Role</p>
            <div className="inline-flex items-center space-x-2 px-3 py-2 bg-neutral-100 rounded-lg">
              <div className={cn('p-1 rounded', currentRoleInfo.color)}>
                {currentRoleInfo.icon}
              </div>
              <span className="font-medium">{currentRoleInfo.label}</span>
            </div>
          </div>
        )}

        <ErrorDisplay error={switchError || error} variant="banner" />

        {availableRoles.length > 0 && (
          <div>
            <p className="text-sm text-neutral-600 mb-3">Switch to</p>
            <div className="space-y-2">
              {availableRoles.map((role) => {
                const roleInfo = getRoleInfo(role);
                return (
                  <Button
                    key={role}
                    variant="outline"
                    onClick={() => handleRoleSwitch(role)}
                    disabled={isLoading}
                    className="w-full justify-start"
                  >
                    <div className="flex items-center space-x-3">
                      <div className={cn('p-1 rounded', roleInfo.color)}>
                        {roleInfo.icon}
                      </div>
                      <div className="text-left">
                        <div className="font-medium">{roleInfo.label}</div>
                        <div className="text-xs text-neutral-500">
                          {roleInfo.description}
                        </div>
                      </div>
                    </div>
                  </Button>
                );
              })}
            </div>
          </div>
        )}

        {isLoading && (
          <div className="text-center">
            <LoadingIndicator text="Switching role..." />
          </div>
        )}
      </div>
    );
  }

  // Default dropdown variant
  return (
    <div className={cn('relative', className)}>
      {showCurrentRole && (
        <div className="mb-2">
          <label className="block text-sm font-medium text-neutral-700 mb-1">
            Current Role
          </label>
        </div>
      )}

      <div className="relative">
        <button
          onClick={() => setIsOpen(!isOpen)}
          disabled={isLoading}
          className={cn(
            'w-full flex items-center justify-between px-3 py-2 border border-neutral-300 rounded-lg bg-white hover:border-neutral-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors',
            isLoading && 'opacity-50 cursor-not-allowed'
          )}
        >
          <div className="flex items-center space-x-3">
            <div className={cn('p-1 rounded', currentRoleInfo.color)}>
              {currentRoleInfo.icon}
            </div>
            <div className="text-left">
              <div className="font-medium text-neutral-900">
                {currentRoleInfo.label}
              </div>
              <div className="text-xs text-neutral-500">
                {currentRoleInfo.description}
              </div>
            </div>
          </div>
          
          {isLoading ? (
            <LoadingIndicator size="sm" />
          ) : (
            <svg 
              className={cn('w-5 h-5 text-neutral-400 transition-transform', isOpen && 'rotate-180')} 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          )}
        </button>

        {isOpen && !isLoading && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-neutral-200 rounded-lg shadow-lg z-50">
            <div className="p-2">
              <div className="text-xs font-medium text-neutral-500 px-2 py-1 mb-1">
                Switch to
              </div>
              {availableRoles.map((role) => {
                const roleInfo = getRoleInfo(role);
                return (
                  <button
                    key={role}
                    onClick={() => handleRoleSwitch(role)}
                    className="w-full flex items-center space-x-3 p-2 text-left hover:bg-neutral-50 rounded transition-colors"
                  >
                    <div className={cn('p-1 rounded', roleInfo.color)}>
                      {roleInfo.icon}
                    </div>
                    <div>
                      <div className="font-medium text-neutral-900">
                        {roleInfo.label}
                      </div>
                      <div className="text-xs text-neutral-500">
                        {roleInfo.description}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <ErrorDisplay error={switchError || error} />

      {/* Click outside to close */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40" 
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  );
};

export default RoleSwitcher;
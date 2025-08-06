import React, { useState, useCallback } from 'react';
import { Wifi, WifiOff, Cloud, CloudOff, RotateCw, AlertCircle, CheckCircle, X, RefreshCw } from 'lucide-react';
import { useOfflineSync, useNetworkStatus } from '../../../hooks/useOfflineSync';
import Button from '../../ui/Button';

export interface OfflineIndicatorProps {
  className?: string;
  showDetails?: boolean;
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  compact?: boolean;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({
  className = '',
  showDetails = false,
  position = 'top-right',
  compact = false
}) => {
  const [showPanel, setShowPanel] = useState(false);
  const { isOnline, connectionType } = useNetworkStatus();
  const {
    offlineState,
    syncNow,
    clearQueue,
    retryItem,
    getQueueSize
  } = useOfflineSync();

  const queueSize = getQueueSize();
  const hasItems = queueSize > 0;

  const getPositionClasses = () => {
    switch (position) {
      case 'top-left': return 'top-4 left-4';
      case 'top-right': return 'top-4 right-4';
      case 'bottom-left': return 'bottom-4 left-4';
      case 'bottom-right': return 'bottom-4 right-4';
      default: return 'top-4 right-4';
    }
  };

  const getConnectionQuality = () => {
    if (!isOnline) return 'offline';
    
    switch (connectionType) {
      case 'slow-2g':
      case '2g': return 'poor';
      case '3g': return 'fair';
      case '4g': return 'good';
      default: return 'good';
    }
  };

  const getStatusColor = () => {
    if (!isOnline) return 'text-red-500';
    if (offlineState.isSyncing) return 'text-blue-500';
    if (hasItems) return 'text-yellow-500';
    return 'text-green-500';
  };

  const getStatusIcon = () => {
    if (!isOnline) return <WifiOff className="w-4 h-4" />;
    if (offlineState.isSyncing) return <RotateCw className="w-4 h-4 animate-spin" />;
    if (hasItems) return <CloudOff className="w-4 h-4" />;
    return <Cloud className="w-4 h-4" />;
  };

  const getStatusText = () => {
    if (!isOnline) return 'Offline';
    if (offlineState.isSyncing) return 'Syncing...';
    if (hasItems) return `${queueSize} pending`;
    return 'Online';
  };

  const handleRotateCwNow = useCallback(async () => {
    if (isOnline && !offlineState.isSyncing) {
      await syncNow();
    }
  }, [isOnline, offlineState.isSyncing, syncNow]);

  const handleClearQueue = useCallback(() => {
    clearQueue();
    setShowPanel(false);
  }, [clearQueue]);

  const formatTimestamp = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString();
  };

  const getItemTypeLabel = (type: string) => {
    switch (type) {
      case 'form_data': return 'Form Data';
      case 'document_upload': return 'Document';
      case 'step_completion': return 'Step Progress';
      default: return type;
    }
  };

  if (compact) {
    return (
      <div className={`inline-flex items-center space-x-1 ${className}`}>
        <div className={getStatusColor()}>
          {getStatusIcon()}
        </div>
        {hasItems && (
          <span className="text-xs text-neutral-600">
            {queueSize}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className={`fixed z-50 ${getPositionClasses()} ${className}`}>
      {/* Status Indicator */}
      <div
        className={`
          flex items-center space-x-2 px-3 py-2 bg-white border border-neutral-200 rounded-lg shadow-lg cursor-pointer
          ${showDetails ? 'hover:bg-neutral-50' : ''}
        `}
        onClick={showDetails ? () => setShowPanel(!showPanel) : undefined}
      >
        <div className={getStatusColor()}>
          {getStatusIcon()}
        </div>
        
        <div className="text-sm">
          <div className="font-medium text-neutral-900">
            {getStatusText()}
          </div>
          {connectionType !== 'unknown' && isOnline && (
            <div className="text-xs text-neutral-500">
              {connectionType.toUpperCase()}
            </div>
          )}
        </div>

        {hasItems && (
          <div className="bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded-full">
            {queueSize}
          </div>
        )}
      </div>

      {/* Detailed Panel */}
      {showDetails && showPanel && (
        <div className="absolute top-full mt-2 w-80 bg-white border border-neutral-200 rounded-lg shadow-lg">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-neutral-200">
            <h3 className="text-sm font-medium text-neutral-900">
              Connection Status
            </h3>
            <button
              type="button"
              onClick={() => setShowPanel(false)}
              className="text-neutral-400 hover:text-neutral-600"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Status Details */}
          <div className="p-4 space-y-3">
            {/* Connection Info */}
            <div className="flex items-center justify-between">
              <span className="text-sm text-neutral-600">Network:</span>
              <div className="flex items-center space-x-1">
                {isOnline ? (
                  <Wifi className="w-4 h-4 text-green-500" />
                ) : (
                  <WifiOff className="w-4 h-4 text-red-500" />
                )}
                <span className={`text-sm ${isOnline ? 'text-green-600' : 'text-red-600'}`}>
                  {isOnline ? 'Connected' : 'Disconnected'}
                </span>
              </div>
            </div>

            {/* Connection Quality */}
            {isOnline && connectionType !== 'unknown' && (
              <div className="flex items-center justify-between">
                <span className="text-sm text-neutral-600">Quality:</span>
                <span className="text-sm text-neutral-900">
                  {connectionType.toUpperCase()}
                </span>
              </div>
            )}

            {/* Last RotateCw */}
            {offlineState.lastSyncTime && (
              <div className="flex items-center justify-between">
                <span className="text-sm text-neutral-600">Last sync:</span>
                <span className="text-sm text-neutral-900">
                  {formatTimestamp(offlineState.lastSyncTime)}
                </span>
              </div>
            )}

            {/* RotateCw Status */}
            <div className="flex items-center justify-between">
              <span className="text-sm text-neutral-600">RotateCw:</span>
              <div className="flex items-center space-x-1">
                {offlineState.isSyncing ? (
                  <>
                    <RotateCw className="w-4 h-4 text-blue-500 animate-spin" />
                    <span className="text-sm text-blue-600">Syncing...</span>
                  </>
                ) : hasItems ? (
                  <>
                    <AlertCircle className="w-4 h-4 text-yellow-500" />
                    <span className="text-sm text-yellow-600">
                      {queueSize} pending
                    </span>
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm text-green-600">Up to date</span>
                  </>
                )}
              </div>
            </div>

            {/* RotateCw Error */}
            {offlineState.syncError && (
              <div className="p-2 bg-red-50 border border-red-200 rounded text-sm text-red-700">
                {offlineState.syncError}
              </div>
            )}
          </div>

          {/* Pending Items */}
          {hasItems && (
            <div className="border-t border-neutral-200">
              <div className="p-4">
                <h4 className="text-sm font-medium text-neutral-900 mb-3">
                  Pending Items ({queueSize})
                </h4>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {offlineState.pendingItems.map(item => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between p-2 bg-neutral-50 rounded"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-neutral-900 truncate">
                          {getItemTypeLabel(item.type)}
                        </div>
                        <div className="text-xs text-neutral-500">
                          {formatTimestamp(item.timestamp)}
                          {item.stepNumber && ` • Step ${item.stepNumber}`}
                          {item.retryCount > 0 && ` • Retry ${item.retryCount}/${item.maxRetries}`}
                        </div>
                      </div>
                      
                      {isOnline && !offlineState.isSyncing && (
                        <button
                          type="button"
                          onClick={() => retryItem(item.id)}
                          className="text-blue-600 hover:text-blue-700 ml-2"
                          title="Retry sync"
                        >
                          <RefreshCw className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="p-4 border-t border-neutral-200 space-y-2">
            {isOnline && hasItems && !offlineState.isSyncing && (
              <Button
                onClick={handleRotateCwNow}
                size="sm"
                className="w-full"
              >
                <RotateCw className="w-4 h-4 mr-2" />
                RotateCw Now
              </Button>
            )}
            
            {hasItems && (
              <Button
                onClick={handleClearQueue}
                variant="outline"
                size="sm"
                className="w-full"
              >
                Clear Queue
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// Simple network status indicator
export interface NetworkStatusProps {
  className?: string;
  showText?: boolean;
}

export const NetworkStatus: React.FC<NetworkStatusProps> = ({
  className = '',
  showText = true
}) => {
  const { isOnline, connectionType } = useNetworkStatus();

  return (
    <div className={`flex items-center space-x-1 ${className}`}>
      {isOnline ? (
        <Wifi className="w-4 h-4 text-green-500" />
      ) : (
        <WifiOff className="w-4 h-4 text-red-500" />
      )}
      
      {showText && (
        <span className={`text-sm ${isOnline ? 'text-green-600' : 'text-red-600'}`}>
          {isOnline ? 'Online' : 'Offline'}
          {isOnline && connectionType !== 'unknown' && ` (${connectionType.toUpperCase()})`}
        </span>
      )}
    </div>
  );
};

// RotateCw status badge
export interface RotateCwStatusProps {
  isSyncing: boolean;
  pendingCount: number;
  lastSyncTime?: number;
  className?: string;
}

export const RotateCwStatus: React.FC<RotateCwStatusProps> = ({
  isSyncing,
  pendingCount,
  lastSyncTime,
  className = ''
}) => {
  const getStatusColor = () => {
    if (isSyncing) return 'bg-blue-100 text-blue-800';
    if (pendingCount > 0) return 'bg-yellow-100 text-yellow-800';
    return 'bg-green-100 text-green-800';
  };

  const getStatusText = () => {
    if (isSyncing) return 'Syncing...';
    if (pendingCount > 0) return `${pendingCount} pending`;
    return 'RotateCwed';
  };

  const getStatusIcon = () => {
    if (isSyncing) return <RotateCw className="w-3 h-3 animate-spin" />;
    if (pendingCount > 0) return <AlertCircle className="w-3 h-3" />;
    return <CheckCircle className="w-3 h-3" />;
  };

  return (
    <div className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor()} ${className}`}>
      {getStatusIcon()}
      <span>{getStatusText()}</span>
    </div>
  );
};

// Auto-save indicator
export interface AutoSaveIndicatorProps {
  isSaving: boolean;
  lastSaved?: Date;
  saveError?: string;
  className?: string;
}

export const AutoSaveIndicator: React.FC<AutoSaveIndicatorProps> = ({
  isSaving,
  lastSaved,
  saveError,
  className = ''
}) => {
  const formatLastSaved = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    
    return date.toLocaleDateString();
  };

  if (saveError) {
    return (
      <div className={`flex items-center space-x-1 text-red-600 ${className}`}>
        <AlertCircle className="w-3 h-3" />
        <span className="text-xs">Save failed</span>
      </div>
    );
  }

  if (isSaving) {
    return (
      <div className={`flex items-center space-x-1 text-blue-600 ${className}`}>
        <RotateCw className="w-3 h-3 animate-spin" />
        <span className="text-xs">Saving...</span>
      </div>
    );
  }

  if (lastSaved) {
    return (
      <div className={`flex items-center space-x-1 text-green-600 ${className}`}>
        <CheckCircle className="w-3 h-3" />
        <span className="text-xs">Saved {formatLastSaved(lastSaved)}</span>
      </div>
    );
  }

  return null;
};

// Connection quality indicator
export interface ConnectionQualityProps {
  connectionType: string;
  className?: string;
}

export const ConnectionQuality: React.FC<ConnectionQualityProps> = ({
  connectionType,
  className = ''
}) => {
  const getQualityInfo = () => {
    switch (connectionType) {
      case 'slow-2g':
      case '2g':
        return { color: 'text-red-500', label: 'Slow', bars: 1 };
      case '3g':
        return { color: 'text-yellow-500', label: 'Fair', bars: 2 };
      case '4g':
        return { color: 'text-green-500', label: 'Good', bars: 3 };
      default:
        return { color: 'text-neutral-500', label: 'Unknown', bars: 0 };
    }
  };

  const { color, label, bars } = getQualityInfo();

  return (
    <div className={`flex items-center space-x-2 ${className}`}>
      <div className="flex items-end space-x-0.5">
        {[1, 2, 3].map(bar => (
          <div
            key={bar}
            className={`w-1 rounded-sm ${
              bar <= bars ? color.replace('text-', 'bg-') : 'bg-neutral-300'
            }`}
            style={{ height: `${bar * 4 + 4}px` }}
          />
        ))}
      </div>
      <span className={`text-xs ${color}`}>{label}</span>
    </div>
  );
};
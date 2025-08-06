import { useState, useEffect, useCallback, useRef } from 'react';
import { toast } from 'react-hot-toast';

export interface OfflineData {
  id: string;
  type: 'form_data' | 'document_upload' | 'step_completion';
  data: any;
  timestamp: number;
  stepNumber?: number;
  retryCount: number;
  maxRetries: number;
}

export interface OfflineState {
  isOnline: boolean;
  isSyncing: boolean;
  pendingItems: OfflineData[];
  lastSyncTime: number | null;
  syncError: string | null;
}

export interface UseOfflineSyncOptions {
  autoSync?: boolean;
  syncInterval?: number; // milliseconds
  maxRetries?: number;
  storageKey?: string;
  onSyncSuccess?: (item: OfflineData) => void;
  onSyncError?: (item: OfflineData, error: string) => void;
  onOnlineStatusChange?: (isOnline: boolean) => void;
}

export interface UseOfflineSyncReturn {
  offlineState: OfflineState;
  addToQueue: (data: Omit<OfflineData, 'id' | 'timestamp' | 'retryCount'>) => void;
  removeFromQueue: (id: string) => void;
  syncNow: () => Promise<void>;
  clearQueue: () => void;
  retryItem: (id: string) => Promise<void>;
  getQueueSize: () => number;
  isItemPending: (type: string, stepNumber?: number) => boolean;
}

export const useOfflineSync = (options: UseOfflineSyncOptions = {}): UseOfflineSyncReturn => {
  const {
    autoSync = true,
    syncInterval = 30000, // 30 seconds
    maxRetries = 3,
    storageKey = 'onboarding_offline_queue',
    onSyncSuccess,
    onSyncError,
    onOnlineStatusChange
  } = options;

  const [offlineState, setOfflineState] = useState<OfflineState>({
    isOnline: navigator.onLine,
    isSyncing: false,
    pendingItems: [],
    lastSyncTime: null,
    syncError: null
  });

  const syncIntervalRef = useRef<NodeJS.Timeout>();
  const isInitializedRef = useRef(false);

  // Load pending items from localStorage on mount
  useEffect(() => {
    if (!isInitializedRef.current) {
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        try {
          const pendingItems = JSON.parse(stored);
          setOfflineState(prev => ({ ...prev, pendingItems }));
        } catch (error) {
          console.error('Failed to load offline queue:', error);
          localStorage.removeItem(storageKey);
        }
      }
      isInitializedRef.current = true;
    }
  }, [storageKey]);

  // Save pending items to localStorage whenever they change
  useEffect(() => {
    if (isInitializedRef.current) {
      localStorage.setItem(storageKey, JSON.stringify(offlineState.pendingItems));
    }
  }, [offlineState.pendingItems, storageKey]);

  // Monitor online/offline status
  useEffect(() => {
    const handleOnline = () => {
      setOfflineState(prev => ({ ...prev, isOnline: true, syncError: null }));
      onOnlineStatusChange?.(true);
      
      if (autoSync && offlineState.pendingItems.length > 0) {
        toast.success('Back online! Syncing pending changes...');
        syncNow();
      }
    };

    const handleOffline = () => {
      setOfflineState(prev => ({ ...prev, isOnline: false }));
      onOnlineStatusChange?.(false);
      toast('You\'re offline. Changes will be saved locally.', { icon: '📱' });
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [autoSync, offlineState.pendingItems.length, onOnlineStatusChange]);

  // Auto-sync interval
  useEffect(() => {
    if (autoSync && offlineState.isOnline && offlineState.pendingItems.length > 0) {
      syncIntervalRef.current = setInterval(() => {
        syncNow();
      }, syncInterval);

      return () => {
        if (syncIntervalRef.current) {
          clearInterval(syncIntervalRef.current);
        }
      };
    }
  }, [autoSync, offlineState.isOnline, offlineState.pendingItems.length, syncInterval]);

  // Add item to offline queue
  const addToQueue = useCallback((data: Omit<OfflineData, 'id' | 'timestamp' | 'retryCount'>) => {
    const item: OfflineData = {
      ...data,
      id: `${data.type}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: Date.now(),
      retryCount: 0,
      maxRetries
    };

    setOfflineState(prev => ({
      ...prev,
      pendingItems: [...prev.pendingItems, item]
    }));

    if (!offlineState.isOnline) {
      toast('Saved offline. Will sync when connection is restored.', { icon: '💾' });
    }
  }, [maxRetries, offlineState.isOnline]);

  // Remove item from queue
  const removeFromQueue = useCallback((id: string) => {
    setOfflineState(prev => ({
      ...prev,
      pendingItems: prev.pendingItems.filter(item => item.id !== id)
    }));
  }, []);

  // Sync a single item
  const syncItem = useCallback(async (item: OfflineData): Promise<boolean> => {
    try {
      // Simulate API call based on item type
      switch (item.type) {
        case 'form_data':
          await syncFormData(item);
          break;
        case 'document_upload':
          await syncDocumentUpload(item);
          break;
        case 'step_completion':
          await syncStepCompletion(item);
          break;
        default:
          throw new Error(`Unknown sync type: ${item.type}`);
      }

      onSyncSuccess?.(item);
      return true;
    } catch (error: any) {
      console.error(`Failed to sync item ${item.id}:`, error);
      onSyncError?.(item, error.message || 'Sync failed');
      return false;
    }
  }, [onSyncSuccess, onSyncError]);

  // Sync all pending items
  const syncNow = useCallback(async () => {
    if (!offlineState.isOnline || offlineState.isSyncing || offlineState.pendingItems.length === 0) {
      return;
    }

    setOfflineState(prev => ({ ...prev, isSyncing: true, syncError: null }));

    const itemsToSync = [...offlineState.pendingItems];
    const failedItems: OfflineData[] = [];
    let syncedCount = 0;

    for (const item of itemsToSync) {
      const success = await syncItem(item);
      
      if (success) {
        syncedCount++;
        removeFromQueue(item.id);
      } else {
        // Increment retry count
        const updatedItem = {
          ...item,
          retryCount: item.retryCount + 1
        };

        if (updatedItem.retryCount >= updatedItem.maxRetries) {
          // Max retries reached, remove from queue
          removeFromQueue(item.id);
          toast.error(`Failed to sync ${item.type} after ${item.maxRetries} attempts`);
        } else {
          // Keep in queue for retry
          failedItems.push(updatedItem);
        }
      }
    }

    // Update failed items with new retry counts
    if (failedItems.length > 0) {
      setOfflineState(prev => ({
        ...prev,
        pendingItems: prev.pendingItems.map(item => {
          const failedItem = failedItems.find(f => f.id === item.id);
          return failedItem || item;
        })
      }));
    }

    setOfflineState(prev => ({
      ...prev,
      isSyncing: false,
      lastSyncTime: Date.now(),
      syncError: failedItems.length > 0 ? `${failedItems.length} items failed to sync` : null
    }));

    if (syncedCount > 0) {
      toast.success(`Synced ${syncedCount} item${syncedCount !== 1 ? 's' : ''}`);
    }
  }, [offlineState.isOnline, offlineState.isSyncing, offlineState.pendingItems, syncItem, removeFromQueue]);

  // Retry a specific item
  const retryItem = useCallback(async (id: string) => {
    const item = offlineState.pendingItems.find(i => i.id === id);
    if (!item || !offlineState.isOnline) return;

    const success = await syncItem(item);
    if (success) {
      removeFromQueue(id);
      toast.success('Item synced successfully');
    } else {
      toast.error('Retry failed');
    }
  }, [offlineState.pendingItems, offlineState.isOnline, syncItem, removeFromQueue]);

  // Clear all pending items
  const clearQueue = useCallback(() => {
    setOfflineState(prev => ({ ...prev, pendingItems: [] }));
    toast.success('Offline queue cleared');
  }, []);

  // Get queue size
  const getQueueSize = useCallback(() => {
    return offlineState.pendingItems.length;
  }, [offlineState.pendingItems.length]);

  // Check if item is pending
  const isItemPending = useCallback((type: string, stepNumber?: number) => {
    return offlineState.pendingItems.some(item => 
      item.type === type && (stepNumber === undefined || item.stepNumber === stepNumber)
    );
  }, [offlineState.pendingItems]);

  return {
    offlineState,
    addToQueue,
    removeFromQueue,
    syncNow,
    clearQueue,
    retryItem,
    getQueueSize,
    isItemPending
  };
};

// Mock sync functions (replace with actual API calls)
const syncFormData = async (item: OfflineData): Promise<void> => {
  // Simulate API call
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (Math.random() > 0.1) { // 90% success rate
        resolve();
      } else {
        reject(new Error('Network error'));
      }
    }, 1000 + Math.random() * 2000);
  });
};

const syncDocumentUpload = async (item: OfflineData): Promise<void> => {
  // Simulate document upload
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (Math.random() > 0.2) { // 80% success rate (uploads are more likely to fail)
        resolve();
      } else {
        reject(new Error('Upload failed'));
      }
    }, 2000 + Math.random() * 3000);
  });
};

const syncStepCompletion = async (item: OfflineData): Promise<void> => {
  // Simulate step completion sync
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (Math.random() > 0.05) { // 95% success rate
        resolve();
      } else {
        reject(new Error('Server error'));
      }
    }, 500 + Math.random() * 1000);
  });
};

// Hook for detecting network status
export const useNetworkStatus = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [connectionType, setConnectionType] = useState<string>('unknown');

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Detect connection type if available
    if ('connection' in navigator) {
      const connection = (navigator as any).connection;
      setConnectionType(connection.effectiveType || 'unknown');

      const handleConnectionChange = () => {
        setConnectionType(connection.effectiveType || 'unknown');
      };

      connection.addEventListener('change', handleConnectionChange);

      return () => {
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
        connection.removeEventListener('change', handleConnectionChange);
      };
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return { isOnline, connectionType };
};

// Hook for auto-saving form data
export const useAutoSave = (
  data: any,
  saveFunction: (data: any) => Promise<void>,
  options: {
    delay?: number;
    enabled?: boolean;
    dependencies?: any[];
  } = {}
) => {
  const { delay = 2000, enabled = true, dependencies = [] } = options;
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout>();

  const save = useCallback(async () => {
    if (!enabled) return;

    setIsSaving(true);
    setSaveError(null);

    try {
      await saveFunction(data);
      setLastSaved(new Date());
    } catch (error: any) {
      setSaveError(error.message || 'Save failed');
    } finally {
      setIsSaving(false);
    }
  }, [data, saveFunction, enabled]);

  useEffect(() => {
    if (!enabled) return;

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(save, delay);

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [data, save, delay, enabled, ...dependencies]);

  return {
    isSaving,
    lastSaved,
    saveError,
    saveNow: save
  };
};
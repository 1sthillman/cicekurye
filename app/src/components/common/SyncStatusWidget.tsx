import { useEffect, useState } from 'react';
import { syncEngine, type SyncState } from '@/services/syncEngine';
import { Wifi, WifiOff, RefreshCw, CheckCircle2, AlertCircle, Clock } from 'lucide-react';
import { SyncDashboard } from './SyncDashboard';

export const SyncStatusWidget = () => {
  const [syncState, setSyncState] = useState<SyncState>(syncEngine.getState());
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [showDashboard, setShowDashboard] = useState(false);

  useEffect(() => {
    // Sync state değişikliklerini dinle
    const unsubscribe = syncEngine.onStateChange(setSyncState);

    // Online/offline durumunu dinle
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      unsubscribe();
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Hiç pending yoksa ve online ise gösterme
  if (isOnline && syncState.pendingCount === 0 && syncState.status === 'idle') {
    return null;
  }

  const getStatusIcon = () => {
    if (!isOnline) {
      return <WifiOff className="w-4 h-4 text-red-500" />;
    }

    switch (syncState.status) {
      case 'syncing':
        return <RefreshCw className="w-4 h-4 text-blue-500 animate-spin" />;
      case 'success':
        return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case 'error':
        return <AlertCircle className="w-4 h-4 text-orange-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusText = () => {
    if (!isOnline) {
      return `Çevrimdışı (${syncState.pendingCount} bekliyor)`;
    }

    switch (syncState.status) {
      case 'syncing':
        return `Senkronize ediliyor... (${syncState.pendingCount})`;
      case 'success':
        return syncState.pendingCount > 0 
          ? `${syncState.pendingCount} işlem bekliyor`
          : 'Senkronize';
      case 'error':
        return `Hata (${syncState.errorCount} başarısız)`;
      default:
        return syncState.pendingCount > 0 
          ? `${syncState.pendingCount} işlem bekliyor`
          : 'Hazır';
    }
  };

  const getStatusColor = () => {
    if (!isOnline) return 'bg-red-50 border-red-200';
    
    switch (syncState.status) {
      case 'syncing':
        return 'bg-blue-50 border-blue-200';
      case 'success':
        return syncState.pendingCount > 0 ? 'bg-yellow-50 border-yellow-200' : 'bg-green-50 border-green-200';
      case 'error':
        return 'bg-orange-50 border-orange-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  return (
    <>
      <button
        onClick={() => setShowDashboard(true)}
        className={`fixed bottom-4 right-4 z-50 px-3 py-2 rounded-lg border shadow-lg transition-all hover:shadow-xl cursor-pointer ${getStatusColor()}`}
      >
        <div className="flex items-center gap-2">
          {getStatusIcon()}
          <span className="text-sm font-medium text-gray-700">
            {getStatusText()}
          </span>
        </div>
      </button>

      {showDashboard && (
        <SyncDashboard onClose={() => setShowDashboard(false)} />
      )}
    </>
  );
};

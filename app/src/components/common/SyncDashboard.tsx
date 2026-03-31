import { useEffect, useState } from 'react';
import { syncEngine, type SyncState, type SyncItem } from '@/services/syncEngine';
import { getStorageUsage } from '@/services/hybridDataService';
import { X, RefreshCw, Trash2, Database, HardDrive, Wifi, WifiOff, Clock, CheckCircle2, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface SyncDashboardProps {
  onClose: () => void;
}

export const SyncDashboard = ({ onClose }: SyncDashboardProps) => {
  const [syncState, setSyncState] = useState<SyncState>(syncEngine.getState());
  const [queue, setQueue] = useState<SyncItem[]>([]);
  const [storage, setStorage] = useState({ used: 0, quota: 0, percentage: 0 });
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    // Load initial data
    loadData();

    // Subscribe to sync state changes
    const unsubscribe = syncEngine.onStateChange((state) => {
      setSyncState(state);
      setQueue(syncEngine.getQueue());
    });

    // Online/offline listener
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Refresh every 5 seconds
    const interval = setInterval(loadData, 5000);

    return () => {
      unsubscribe();
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      clearInterval(interval);
    };
  }, []);

  const loadData = async () => {
    setQueue(syncEngine.getQueue());
    const storageData = await getStorageUsage();
    setStorage(storageData);
  };

  const handleSync = async () => {
    await syncEngine.sync();
    loadData();
  };

  const handleClearQueue = async () => {
    if (confirm('Tüm bekleyen işlemleri silmek istediğinizden emin misiniz?')) {
      await syncEngine.clearQueue();
      loadData();
    }
  };

  const handleRemoveItem = async (id: string) => {
    await syncEngine.removeItem(id);
    loadData();
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString('tr-TR');
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'text-red-600 bg-red-50';
      case 'high': return 'text-orange-600 bg-orange-50';
      case 'normal': return 'text-blue-600 bg-blue-50';
      case 'low': return 'text-gray-600 bg-gray-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getStatusIcon = () => {
    if (!isOnline) return <WifiOff className="w-5 h-5 text-red-500" />;
    
    switch (syncState.status) {
      case 'syncing': return <RefreshCw className="w-5 h-5 text-blue-500 animate-spin" />;
      case 'success': return <CheckCircle2 className="w-5 h-5 text-green-500" />;
      case 'error': return <AlertCircle className="w-5 h-5 text-orange-500" />;
      default: return <Clock className="w-5 h-5 text-gray-500" />;
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-4 border-b flex items-center justify-between bg-gradient-to-r from-blue-50 to-purple-50">
          <div className="flex items-center gap-3">
            <Database className="w-6 h-6 text-blue-600" />
            <div>
              <h2 className="text-xl font-bold text-gray-900">Senkronizasyon Kontrol Paneli</h2>
              <p className="text-sm text-gray-600">Offline queue ve depolama yönetimi</p>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Stats */}
        <div className="p-4 grid grid-cols-2 md:grid-cols-4 gap-4 border-b bg-gray-50">
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 mb-1">
              {getStatusIcon()}
              <span className="text-sm font-medium text-gray-600">Durum</span>
            </div>
            <p className="text-lg font-bold text-gray-900">
              {isOnline ? 'Çevrimiçi' : 'Çevrimdışı'}
            </p>
          </div>

          <div className="text-center">
            <p className="text-sm font-medium text-gray-600 mb-1">Bekleyen</p>
            <p className="text-2xl font-bold text-blue-600">{syncState.pendingCount}</p>
          </div>

          <div className="text-center">
            <p className="text-sm font-medium text-gray-600 mb-1">Başarılı</p>
            <p className="text-2xl font-bold text-green-600">{syncState.successCount}</p>
          </div>

          <div className="text-center">
            <p className="text-sm font-medium text-gray-600 mb-1">Hatalı</p>
            <p className="text-2xl font-bold text-red-600">{syncState.errorCount}</p>
          </div>
        </div>

        {/* Storage Info */}
        <div className="p-4 border-b bg-gradient-to-r from-purple-50 to-pink-50">
          <div className="flex items-center gap-2 mb-2">
            <HardDrive className="w-5 h-5 text-purple-600" />
            <h3 className="font-semibold text-gray-900">Depolama Kullanımı</h3>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Kullanılan</span>
              <span className="font-medium">{(storage.used / 1024 / 1024).toFixed(2)} MB</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full transition-all"
                style={{ width: `${Math.min(storage.percentage, 100)}%` }}
              />
            </div>
            <div className="flex justify-between text-xs text-gray-500">
              <span>0 MB</span>
              <span>{(storage.quota / 1024 / 1024).toFixed(0)} MB</span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="p-4 border-b flex gap-2">
          <Button 
            onClick={handleSync} 
            disabled={!isOnline || syncState.status === 'syncing'}
            className="flex-1"
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${syncState.status === 'syncing' ? 'animate-spin' : ''}`} />
            Şimdi Senkronize Et
          </Button>
          <Button 
            onClick={handleClearQueue} 
            variant="destructive"
            disabled={queue.length === 0}
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Kuyruğu Temizle
          </Button>
        </div>

        {/* Queue List */}
        <div className="flex-1 overflow-y-auto p-4">
          <h3 className="font-semibold text-gray-900 mb-3">Bekleyen İşlemler ({queue.length})</h3>
          
          {queue.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <CheckCircle2 className="w-12 h-12 mx-auto mb-2 text-green-500" />
              <p>Bekleyen işlem yok</p>
            </div>
          ) : (
            <div className="space-y-2">
              {queue.map((item) => (
                <div 
                  key={item.id} 
                  className="p-3 border rounded-lg bg-white hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`px-2 py-0.5 rounded text-xs font-medium ${getPriorityColor(item.priority)}`}>
                          {item.priority}
                        </span>
                        <span className="text-sm font-medium text-gray-900">
                          {item.type} - {item.collection}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mb-1">
                        {formatDate(item.timestamp)}
                      </p>
                      {item.retries > 0 && (
                        <p className="text-xs text-orange-600">
                          {item.retries} deneme yapıldı
                        </p>
                      )}
                      {item.lastError && (
                        <p className="text-xs text-red-600 mt-1">
                          Hata: {item.lastError}
                        </p>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveItem(item.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t bg-gray-50 text-xs text-gray-500">
          <p>Son senkronizasyon: {syncState.lastSync ? formatDate(syncState.lastSync) : 'Henüz yapılmadı'}</p>
        </div>
      </Card>
    </div>
  );
};

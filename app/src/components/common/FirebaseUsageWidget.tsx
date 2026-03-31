import { useEffect, useState } from 'react';
import { firebaseMonitor, type FirebaseUsage } from '@/services/firebaseMonitor';
import { Database, TrendingDown, Zap } from 'lucide-react';

export const FirebaseUsageWidget = () => {
  const [usage, setUsage] = useState<FirebaseUsage>(firebaseMonitor.getUsage());
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    const unsubscribe = firebaseMonitor.onChange(setUsage);
    return unsubscribe;
  }, []);

  const cacheHitRate = firebaseMonitor.getCacheHitRate();
  const uptime = Math.floor(firebaseMonitor.getUptime() / 1000 / 60);

  return (
    <div className="fixed bottom-20 right-4 z-40">
      <button
        onClick={() => setShowDetails(!showDetails)}
        className="bg-gradient-to-r from-blue-500 to-purple-500 text-white px-3 py-2 rounded-lg shadow-lg hover:shadow-xl transition-all flex items-center gap-2"
      >
        <Database className="w-4 h-4" />
        <span className="text-sm font-medium">
          Firebase: {usage.reads}R / {usage.writes}W
        </span>
      </button>

      {showDetails && (
        <div className="absolute bottom-full right-0 mb-2 bg-white rounded-lg shadow-xl border p-4 w-80">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-gray-900 flex items-center gap-2">
              <Database className="w-5 h-5 text-blue-600" />
              Firebase Kullanımı
            </h3>
            <span className="text-xs text-gray-500">{uptime} dakika</span>
          </div>

          <div className="space-y-2 mb-3">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">📖 Okuma</span>
              <span className="font-medium text-blue-600">{usage.reads}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">✍️ Yazma</span>
              <span className="font-medium text-green-600">{usage.writes}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">🗑️ Silme</span>
              <span className="font-medium text-red-600">{usage.deletes}</span>
            </div>
          </div>

          <div className="border-t pt-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600 flex items-center gap-1">
                <Zap className="w-4 h-4 text-yellow-500" />
                Cache Hit Rate
              </span>
              <span className="text-sm font-bold text-green-600">
                {cacheHitRate.toFixed(1)}%
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-gradient-to-r from-green-500 to-emerald-500 h-2 rounded-full transition-all"
                style={{ width: `${cacheHitRate}%` }}
              />
            </div>
          </div>

          <div className="border-t pt-3 mt-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600 flex items-center gap-1">
                <TrendingDown className="w-4 h-4 text-green-500" />
                Tasarruf
              </span>
              <span className="text-sm font-bold text-green-600">
                %{(100 - (100 - cacheHitRate)).toFixed(0)}
              </span>
            </div>
          </div>

          <div className="mt-3 text-xs text-gray-500 text-center">
            ✅ Cache: {usage.cacheHits} | 💾 IndexedDB: {usage.indexedDBHits}
          </div>
        </div>
      )}
    </div>
  );
};

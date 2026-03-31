import type { CourierBid } from '@/types';
import { 
  db, 
  createDocument, 
  queryDocuments, 
  updateDocument,
  subscribeToCollection,
  convertTimestamp
} from '@/lib/firebase';
import {
  STORES,
  putData,
  putBulkData,
  getDataByIndex,
  getData,
  getAllData,
  setCache,
  getCache,
} from '@/lib/indexedDB';
import { firebaseMonitor } from './firebaseMonitor';
import { syncEngine } from './syncEngine';
import { notificationHelpers } from './notificationIntegration';

// Check if Firebase is configured
const isFirebaseConfigured = !!db;

// Cache durations
const CACHE_DURATIONS = {
  BIDS: 1 * 60 * 1000, // 1 dakika
};

// Mock bids storage (fallback)
const mockBids: CourierBid[] = [];

export const bidService = {
  // Create a bid
  async createBid(bidData: Omit<CourierBid, 'id' | 'createdAt' | 'status'>): Promise<string> {
    if (!isFirebaseConfigured) {
      // Mock mode
      const newBid: CourierBid = {
        id: `bid_${Date.now()}`,
        ...bidData,
        status: 'pending',
        createdAt: new Date(),
      };
      
      mockBids.push(newBid);
      return newBid.id;
    }

    // IMPORTANT: bidAmount is the NET amount courier will receive (after 20% commission)
    // The gross amount (what flowerist pays) will be calculated when accepting the bid
    const finalData = {
      ...bidData,
      status: 'pending',
      createdAt: new Date(),
      version: 1,
    };

    // Online ise direkt Firebase'e yaz
    if (navigator.onLine) {
      const bidId = await createDocument('bids', finalData);
      firebaseMonitor.trackWrite();
      
      // IndexedDB'ye de kaydet
      await putData(STORES.BIDS, { ...finalData, id: bidId });
      
      // Notify flowerist about new bid - get order data first
      try {
        const { getDocument } = await import('@/lib/firebase');
        const orderData = await getDocument('orders', bidData.orderId) as any;
        if (orderData && orderData.floweristId) {
          notificationHelpers.notifyNewBidToFlowerist(
            orderData.floweristId,
            orderData.orderNumber,
            bidData.courierName,
            bidData.bidAmount
          ).catch(console.error);
        }
      } catch (e) {
        console.warn('Could not send notification:', e);
      }
      
      return bidId;
    } else {
      // Offline ise sync engine'e ekle
      const tempId = `temp_bid_${Date.now()}`;
      await syncEngine.add('create', 'bids', { ...finalData, id: tempId }, 'high');
      return tempId;
    }
  },

  // Get bids for an order
  async getBidsForOrder(orderId: string): Promise<CourierBid[]> {
    if (!isFirebaseConfigured) {
      return mockBids.filter(bid => bid.orderId === orderId);
    }

    // 1. Cache'den dene
    const cacheKey = `bids_order_${orderId}`;
    const cached = await getCache<CourierBid[]>(cacheKey);
    if (cached) {
      firebaseMonitor.trackCacheHit();
      return cached;
    }
    firebaseMonitor.trackCacheMiss();

    // 2. IndexedDB'den al
    firebaseMonitor.trackIndexedDBHit();
    let bids = await getDataByIndex<CourierBid>(STORES.BIDS, 'orderId', orderId);
    
    if (bids.length > 0) {
      await setCache(cacheKey, bids, CACHE_DURATIONS.BIDS);
      return bids;
    }

    // 3. Firebase'den çek
    const firebaseBids = await queryDocuments(
      'bids',
      [{ field: 'orderId', operator: '==', value: orderId }],
      'bidAmount',
      'asc'
    );
    
    firebaseMonitor.trackRead(firebaseBids.length);

    const formattedBids = firebaseBids.map(bid => ({
      ...bid,
      createdAt: convertTimestamp(bid.createdAt) || new Date(),
    })) as CourierBid[];

    // IndexedDB ve cache'e kaydet
    await putBulkData(STORES.BIDS, formattedBids);
    await setCache(cacheKey, formattedBids, CACHE_DURATIONS.BIDS);

    return formattedBids;
  },

  // Get bids by courier
  async getBidsByCourier(courierId: string): Promise<CourierBid[]> {
    if (!isFirebaseConfigured) {
      return mockBids.filter(bid => bid.courierId === courierId);
    }

    // 1. Cache'den dene
    const cacheKey = `bids_courier_${courierId}`;
    const cached = await getCache<CourierBid[]>(cacheKey);
    if (cached) {
      firebaseMonitor.trackCacheHit();
      return cached;
    }
    firebaseMonitor.trackCacheMiss();

    // 2. IndexedDB'den al
    firebaseMonitor.trackIndexedDBHit();
    let bids = await getDataByIndex<CourierBid>(STORES.BIDS, 'courierId', courierId);
    
    if (bids.length > 0) {
      // Sort by date
      bids.sort((a, b) => {
        const dateA = a.createdAt instanceof Date ? a.createdAt : new Date(a.createdAt);
        const dateB = b.createdAt instanceof Date ? b.createdAt : new Date(b.createdAt);
        return dateB.getTime() - dateA.getTime();
      });
      
      await setCache(cacheKey, bids, CACHE_DURATIONS.BIDS);
      return bids;
    }

    // 3. Firebase'den çek
    const firebaseBids = await queryDocuments(
      'bids',
      [{ field: 'courierId', operator: '==', value: courierId }],
      'createdAt',
      'desc'
    );
    
    firebaseMonitor.trackRead(firebaseBids.length);

    const formattedBids = firebaseBids.map(bid => ({
      ...bid,
      createdAt: convertTimestamp(bid.createdAt) || new Date(),
    })) as CourierBid[];

    // IndexedDB ve cache'e kaydet
    await putBulkData(STORES.BIDS, formattedBids);
    await setCache(cacheKey, formattedBids, CACHE_DURATIONS.BIDS);

    return formattedBids;
  },

  // Accept a bid
  async acceptBid(bidId: string): Promise<void> {
    if (!isFirebaseConfigured) {
      const bid = mockBids.find(b => b.id === bidId);
      if (bid) {
        bid.status = 'accepted';
        // Reject other bids for the same order
        mockBids
          .filter(b => b.orderId === bid.orderId && b.id !== bidId)
          .forEach(b => b.status = 'rejected');
      }
      return;
    }

    // IndexedDB'den bid'i al - önce direkt getData ile dene
    let bid: CourierBid | null = null;
    try {
      bid = await getData<CourierBid>(STORES.BIDS, bidId);
    } catch (e) {
      const bids = await getDataByIndex<CourierBid>(STORES.BIDS, 'id', bidId);
      if (bids.length > 0) {
        bid = bids[0];
      }
    }
    
    if (!bid) {
      // Bid IndexedDB'de yok, Firebase'den çek
      try {
        const { getDocument } = await import('@/lib/firebase');
        const bidData = await getDocument('bids', bidId);
        if (!bidData) {
          throw new Error('Teklif bulunamadı. Lütfen sayfayı yenileyin ve tekrar deneyin.');
        }
        bid = { ...bidData, id: bidId } as CourierBid;
        // IndexedDB'ye kaydet
        await putData(STORES.BIDS, bid);
      } catch (error) {
        console.error('❌ Bid bulunamadı:', bidId, error);
        throw new Error('Teklif bulunamadı. Lütfen sayfayı yenileyin ve tekrar deneyin.');
      }
    }
    
    const orderId = bid.orderId;

    // CRITICAL: Online ise direkt Firebase'e yaz
    if (navigator.onLine) {
      try {
        // Bu bid'i kabul et
        await updateDocument('bids', bidId, { status: 'accepted' });
        
        // Diğer bids'leri reddet
        const allBids = await queryDocuments(
          'bids',
          [{ field: 'orderId', operator: '==', value: orderId }]
        );
        
        const rejectPromises = allBids
          .filter(b => b.id !== bidId && b.status === 'pending')
          .map(b => updateDocument('bids', b.id, { status: 'rejected' }));
        
        await Promise.all(rejectPromises);
        
        firebaseMonitor.trackWrite(1 + rejectPromises.length);
        
        // Notify courier about accepted bid - get order data first
        try {
          const { getDocument } = await import('@/lib/firebase');
          const orderData = await getDocument('orders', orderId) as any;
          if (orderData && orderData.floweristName) {
            notificationHelpers.notifyBidAcceptedToCourier(
              bid.courierId,
              orderData.orderNumber,
              orderData.floweristName
            ).catch(console.error);
          }
        } catch (e) {
          console.warn('Could not send notification:', e);
        }
        
        // IndexedDB'yi de güncelle
        const updatedBid = { ...bid, status: 'accepted' as const, version: (bid.version || 1) + 1 };
        await putData(STORES.BIDS, updatedBid);
        
        const cachedBids = await getDataByIndex<CourierBid>(STORES.BIDS, 'orderId', orderId);
        for (const otherBid of cachedBids) {
          if (otherBid.id !== bidId && otherBid.status === 'pending') {
            const rejectedBid = { ...otherBid, status: 'rejected' as const, version: (otherBid.version || 1) + 1 };
            await putData(STORES.BIDS, rejectedBid);
          }
        }
        
        return;
      } catch (error) {
        console.error('❌ Firebase yazma hatası, sync engine kullanılıyor:', error);
        // Hata varsa sync engine'e düş
      }
    }

    // Offline veya hata durumunda sync engine kullan
    // Bu bid'i kabul et
    const updatedBid = { ...bid, status: 'accepted' as const, version: (bid.version || 1) + 1 };
    await putData(STORES.BIDS, updatedBid);
    await syncEngine.add('update', 'bids', updatedBid, 'critical');
    
    // Diğer bids'leri reddet
    const allBids = await getDataByIndex<CourierBid>(STORES.BIDS, 'orderId', orderId);
    for (const otherBid of allBids) {
      if (otherBid.id !== bidId && otherBid.status === 'pending') {
        const rejectedBid = { ...otherBid, status: 'rejected' as const, version: (otherBid.version || 1) + 1 };
        await putData(STORES.BIDS, rejectedBid);
        await syncEngine.add('update', 'bids', rejectedBid, 'high');
      }
    }

    firebaseMonitor.trackWrite(1 + allBids.length - 1);
  },

  // Reject a bid
  async rejectBid(bidId: string): Promise<void> {
    if (!isFirebaseConfigured) {
      const bid = mockBids.find(b => b.id === bidId);
      if (bid) {
        bid.status = 'rejected';
      }
      return;
    }

    // IndexedDB'den bid'i al ve güncelle
    const bids = await getDataByIndex<CourierBid>(STORES.BIDS, 'id', bidId);
    if (bids.length > 0) {
      const updatedBid = { ...bids[0], status: 'rejected' as const, version: (bids[0].version || 1) + 1 };
      await putData(STORES.BIDS, updatedBid);
      await syncEngine.add('update', 'bids', updatedBid, 'normal');
      firebaseMonitor.trackWrite();
    }
  },

  // Subscribe to bids for an order (real-time)
  subscribeToBids(orderId: string, callback: (bids: CourierBid[]) => void) {
    if (!isFirebaseConfigured) {
      // Mock mode
      const bids = mockBids.filter(b => b.orderId === orderId);
      callback(bids);
      return () => {};
    }

    // Firebase mode
    return subscribeToCollection(
      'bids',
      (bids) => {
        const formattedBids = bids.map(bid => ({
          ...bid,
          createdAt: convertTimestamp(bid.createdAt) || new Date(),
        })) as CourierBid[];
        
        callback(formattedBids);
      },
      [{ field: 'orderId', operator: '==', value: orderId }]
    );
  },
};

import { 
  db,
  createDocument,
  updateDocument,
  deleteDocument,
  queryDocuments,
  getDocument,
  convertTimestamp
} from '@/lib/firebase';
import { collection, getDocs, Timestamp } from 'firebase/firestore';
import type { StoreProduct, StorePurchase } from '@/types';

const isFirebaseConfigured = !!db;

export const storeProductService = {
  // ==================== ÜRÜN YÖNETİMİ ====================

  async createProduct(data: Omit<StoreProduct, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    if (!isFirebaseConfigured) {
      throw new Error('Firebase yapılandırılmamış');
    }

    try {
      const productId = await createDocument('store_products', {
        ...data,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      console.log('✅ Mağaza ürünü oluşturuldu:', productId);
      return productId;
    } catch (error) {
      console.error('❌ Ürün oluşturma hatası:', error);
      throw error;
    }
  },

  async updateProduct(productId: string, data: Partial<StoreProduct>): Promise<void> {
    if (!isFirebaseConfigured) {
      throw new Error('Firebase yapılandırılmamış');
    }

    try {
      await updateDocument('store_products', productId, {
        ...data,
        updatedAt: new Date(),
      });

      console.log('✅ Ürün güncellendi:', productId);
    } catch (error) {
      console.error('❌ Ürün güncelleme hatası:', error);
      throw error;
    }
  },

  async deleteProduct(productId: string): Promise<void> {
    if (!isFirebaseConfigured) {
      throw new Error('Firebase yapılandırılmamış');
    }

    try {
      await deleteDocument('store_products', productId);
      console.log('✅ Ürün silindi:', productId);
    } catch (error) {
      console.error('❌ Ürün silme hatası:', error);
      throw error;
    }
  },

  async getProduct(productId: string): Promise<StoreProduct | null> {
    if (!isFirebaseConfigured) return null;

    try {
      const product = await getDocument('store_products', productId);
      if (!product) return null;

      return {
        ...product,
        createdAt: convertTimestamp((product as any).createdAt) || new Date(),
        updatedAt: convertTimestamp((product as any).updatedAt) || new Date(),
      } as StoreProduct;
    } catch (error) {
      console.error('❌ Ürün getirme hatası:', error);
      return null;
    }
  },

  async listProducts(targetAudience?: 'flowerist' | 'courier' | 'all'): Promise<StoreProduct[]> {
    if (!isFirebaseConfigured) return [];

    try {
      const productsRef = collection(db, 'store_products');
      const snapshot = await getDocs(productsRef);
      
      let products = snapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() } as any))
        .filter((p: any) => p.isActive)
        .sort((a: any, b: any) => {
          const aTime = a.createdAt instanceof Timestamp ? a.createdAt.toMillis() : new Date(a.createdAt).getTime();
          const bTime = b.createdAt instanceof Timestamp ? b.createdAt.toMillis() : new Date(b.createdAt).getTime();
          return bTime - aTime;
        });

      // Hedef kitleye göre filtrele
      if (targetAudience && targetAudience !== 'all') {
        products = products.filter((p: any) => 
          p.targetAudience === targetAudience || p.targetAudience === 'all'
        );
      }

      return products.map((product: any) => ({
        ...product,
        createdAt: convertTimestamp(product.createdAt) || new Date(),
        updatedAt: convertTimestamp(product.updatedAt) || new Date(),
      })) as StoreProduct[];
    } catch (error) {
      console.error('❌ Ürün listesi hatası:', error);
      return [];
    }
  },

  async listAllProducts(): Promise<StoreProduct[]> {
    if (!isFirebaseConfigured) return [];

    try {
      const productsRef = collection(db, 'store_products');
      const snapshot = await getDocs(productsRef);
      
      const products = snapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() } as any))
        .sort((a: any, b: any) => {
          const aTime = a.createdAt instanceof Timestamp ? a.createdAt.toMillis() : new Date(a.createdAt).getTime();
          const bTime = b.createdAt instanceof Timestamp ? b.createdAt.toMillis() : new Date(b.createdAt).getTime();
          return bTime - aTime;
        });

      return products.map((product: any) => ({
        ...product,
        createdAt: convertTimestamp(product.createdAt) || new Date(),
        updatedAt: convertTimestamp(product.updatedAt) || new Date(),
      })) as StoreProduct[];
    } catch (error) {
      console.error('❌ Tüm ürünler listesi hatası:', error);
      return [];
    }
  },

  // ==================== SATIN ALMA ====================

  async createPurchase(data: Omit<StorePurchase, 'id' | 'createdAt'>): Promise<string> {
    if (!isFirebaseConfigured) {
      throw new Error('Firebase yapılandırılmamış');
    }

    try {
      const purchaseId = await createDocument('store_purchases', {
        ...data,
        createdAt: new Date(),
      });

      console.log('✅ Satın alma kaydı oluşturuldu:', purchaseId);
      return purchaseId;
    } catch (error) {
      console.error('❌ Satın alma hatası:', error);
      throw error;
    }
  },

  async updatePurchaseStatus(
    purchaseId: string, 
    status: 'pending' | 'completed' | 'cancelled'
  ): Promise<void> {
    if (!isFirebaseConfigured) {
      throw new Error('Firebase yapılandırılmamış');
    }

    try {
      const updateData: any = { status };
      
      if (status === 'completed') {
        updateData.completedAt = new Date();
      }

      await updateDocument('store_purchases', purchaseId, updateData);
      console.log('✅ Satın alma durumu güncellendi:', purchaseId, status);
    } catch (error) {
      console.error('❌ Satın alma durumu güncelleme hatası:', error);
      throw error;
    }
  },

  async listPurchases(userId?: string): Promise<StorePurchase[]> {
    if (!isFirebaseConfigured) return [];

    try {
      const purchasesRef = collection(db, 'store_purchases');
      const snapshot = await getDocs(purchasesRef);
      
      let purchases = snapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() } as any))
        .sort((a: any, b: any) => {
          const aTime = a.createdAt instanceof Timestamp ? a.createdAt.toMillis() : new Date(a.createdAt).getTime();
          const bTime = b.createdAt instanceof Timestamp ? b.createdAt.toMillis() : new Date(b.createdAt).getTime();
          return bTime - aTime;
        });

      // Kullanıcıya göre filtrele
      if (userId) {
        purchases = purchases.filter((p: any) => p.userId === userId);
      }

      return purchases.map((purchase: any) => ({
        ...purchase,
        createdAt: convertTimestamp(purchase.createdAt) || new Date(),
        completedAt: purchase.completedAt ? convertTimestamp(purchase.completedAt) : undefined,
      })) as StorePurchase[];
    } catch (error) {
      console.error('❌ Satın alma listesi hatası:', error);
      return [];
    }
  },
};

export default storeProductService;

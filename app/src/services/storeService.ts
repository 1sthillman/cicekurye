import { 
  collection, 
  doc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  getDocs, 
  query, 
  where,
  orderBy,
  serverTimestamp,
  Timestamp
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { StoreProduct, StorePurchase } from '@/types';
import { notificationService } from './notificationService';

class StoreService {
  private productsCollection = collection(db, 'storeProducts');
  private purchasesCollection = collection(db, 'storePurchases');

  // Create a new product
  async createProduct(productData: Omit<StoreProduct, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    try {
      const docRef = await addDoc(this.productsCollection, {
        ...productData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      // Send notification to target audience
      await this.sendProductNotification(docRef.id, productData);

      return docRef.id;
    } catch (error) {
      console.error('Failed to create product:', error);
      throw error;
    }
  }

  // Update product
  async updateProduct(productId: string, productData: Partial<StoreProduct>): Promise<void> {
    try {
      const productRef = doc(this.productsCollection, productId);
      await updateDoc(productRef, {
        ...productData,
        updatedAt: serverTimestamp(),
      });

      // If product is being activated, send notification
      if (productData.isActive === true) {
        const fullProduct = await this.getProduct(productId);
        if (fullProduct) {
          await this.sendProductNotification(productId, fullProduct);
        }
      }
    } catch (error) {
      console.error('Failed to update product:', error);
      throw error;
    }
  }

  // Delete product
  async deleteProduct(productId: string): Promise<void> {
    try {
      const productRef = doc(this.productsCollection, productId);
      await deleteDoc(productRef);
    } catch (error) {
      console.error('Failed to delete product:', error);
      throw error;
    }
  }

  // Get single product
  async getProduct(productId: string): Promise<StoreProduct | null> {
    try {
      const productRef = doc(this.productsCollection, productId);
      const productSnap = await getDocs(query(this.productsCollection, where('__name__', '==', productId)));
      
      if (productSnap.empty) return null;
      
      const data = productSnap.docs[0].data();
      return {
        id: productSnap.docs[0].id,
        ...data,
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date(),
      } as StoreProduct;
    } catch (error) {
      console.error('Failed to get product:', error);
      return null;
    }
  }

  // Get all products (admin)
  async getAllProducts(): Promise<StoreProduct[]> {
    try {
      const q = query(this.productsCollection, orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate() || new Date(),
      })) as StoreProduct[];
    } catch (error) {
      console.error('Failed to get products:', error);
      return [];
    }
  }

  // Get products for user (based on role)
  async getProductsForUser(userRole: 'flowerist' | 'courier'): Promise<StoreProduct[]> {
    try {
      const q = query(
        this.productsCollection,
        where('isActive', '==', true),
        where('targetAudience', 'in', [userRole, 'all']),
        orderBy('createdAt', 'desc')
      );
      
      const snapshot = await getDocs(q);
      
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate() || new Date(),
      })) as StoreProduct[];
    } catch (error) {
      console.error('Failed to get products for user:', error);
      return [];
    }
  }

  // Toggle product status
  async toggleProductStatus(productId: string, isActive: boolean): Promise<void> {
    try {
      await this.updateProduct(productId, { isActive });
    } catch (error) {
      console.error('Failed to toggle product status:', error);
      throw error;
    }
  }

  // Upload product image
  // Upload product image (using base64 since storage is disabled)
  async uploadProductImage(file: File): Promise<string> {
    try {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          resolve(reader.result as string);
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
    } catch (error) {
      console.error('Failed to upload product image:', error);
      throw error;
    }
  }

  // Send notification to users about new product
  private async sendProductNotification(productId: string, product: Partial<StoreProduct>): Promise<void> {
    try {
      // Get target users
      const usersCollection = collection(db, 'users');
      let usersQuery;

      if (product.targetAudience === 'all') {
        usersQuery = query(
          usersCollection,
          where('role', 'in', ['flowerist', 'courier'])
        );
      } else {
        usersQuery = query(
          usersCollection,
          where('role', '==', product.targetAudience)
        );
      }

      const usersSnapshot = await getDocs(usersQuery);
      
      // Send notification to each user
      const notificationPromises = usersSnapshot.docs.map(userDoc => {
        return notificationService.sendNotification(
          userDoc.id,
          {
            title: 'Yeni Ürün Eklendi!',
            message: `${product.title} - Mağazamızda yeni bir ürün sizleri bekliyor!`,
            type: 'store',
            priority: 'normal',
            imageUrl: product.imageUrl,
            data: {
              productId,
              action: 'view_store',
            },
          }
        );
      });

      await Promise.all(notificationPromises);
    } catch (error) {
      console.error('Failed to send product notifications:', error);
      // Don't throw - notification failure shouldn't block product creation
    }
  }

  // Create purchase
  async createPurchase(
    productId: string,
    userId: string,
    userName: string,
    userRole: 'flowerist' | 'courier',
    quantity: number
  ): Promise<string> {
    try {
      const product = await this.getProduct(productId);
      if (!product) throw new Error('Product not found');

      // Check stock
      if (product.stock !== undefined && product.stock < quantity) {
        throw new Error('Insufficient stock');
      }

      const totalPrice = product.price * quantity;

      const docRef = await addDoc(this.purchasesCollection, {
        productId,
        userId,
        userName,
        userRole,
        quantity,
        totalPrice,
        status: 'pending',
        createdAt: serverTimestamp(),
      });

      // Update stock if applicable
      if (product.stock !== undefined) {
        await this.updateProduct(productId, {
          stock: product.stock - quantity,
        });
      }

      return docRef.id;
    } catch (error) {
      console.error('Failed to create purchase:', error);
      throw error;
    }
  }

  // Get user purchases
  async getUserPurchases(userId: string): Promise<StorePurchase[]> {
    try {
      const q = query(
        this.purchasesCollection,
        where('userId', '==', userId),
        orderBy('createdAt', 'desc')
      );
      
      const snapshot = await getDocs(q);
      
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        completedAt: doc.data().completedAt?.toDate(),
      })) as StorePurchase[];
    } catch (error) {
      console.error('Failed to get user purchases:', error);
      return [];
    }
  }
}

export const storeService = new StoreService();

import type { User, Flowerist, Courier } from '@/types';
import { 
  db, 
  getDocument, 
  updateDocument,
  uploadFile,
  convertTimestamp
} from '@/lib/firebase';

// Check if Firebase is configured
const isFirebaseConfigured = !!db;

export const userService = {
  // Get user by ID
  async getUserById(userId: string): Promise<User | Flowerist | Courier | null> {
    if (!isFirebaseConfigured) {
      return null;
    }

    const userData = await getDocument('users', userId);
    
    if (!userData) return null;

    return {
      ...userData,
      createdAt: convertTimestamp((userData as any).createdAt) || new Date(),
      updatedAt: (userData as any).updatedAt ? convertTimestamp((userData as any).updatedAt) : undefined,
    } as unknown as User | Flowerist | Courier;
  },

  // Get user by ID (alias)
  async getUser(userId: string): Promise<User | Flowerist | Courier | null> {
    return this.getUserById(userId);
  },

  // Create new user
  async createUser(userId: string, userData: User | Flowerist | Courier): Promise<void> {
    if (!isFirebaseConfigured) {
      return;
    }

    const { createDocument } = await import('@/lib/firebase');
    await createDocument('users', userData, userId);
  },

  // Update user profile
  async updateProfile(userId: string, data: Partial<User>): Promise<void> {
    if (!isFirebaseConfigured) {
      return;
    }

    await updateDocument('users', userId, data);
  },

  // Update user (alias for updateProfile)
  async updateUser(userId: string, data: Partial<User>): Promise<void> {
    return this.updateProfile(userId, data);
  },

  // Update user avatar
  async updateAvatar(userId: string, file: File): Promise<string> {
    if (!isFirebaseConfigured) {
      return 'https://via.placeholder.com/150';
    }

    const avatarUrl = await uploadFile(file, `avatars/${userId}`);
    await updateDocument('users', userId, { avatar: avatarUrl });
    
    return avatarUrl;
  },

  // Update flowerist location
  async updateFloweristLocation(
    userId: string,
    location: { lat: number; lng: number; address: string }
  ): Promise<void> {
    if (!isFirebaseConfigured) {
      return;
    }

    await updateDocument('users', userId, {
      shopLat: location.lat,
      shopLng: location.lng,
      shopAddress: location.address,
    });
  },

  // Update courier location
  async updateCourierLocation(
    userId: string,
    location: { lat: number; lng: number }
  ): Promise<void> {
    if (!isFirebaseConfigured) {
      return;
    }

    await updateDocument('users', userId, {
      currentLat: location.lat,
      currentLng: location.lng,
    });
  },

  // Toggle courier online status
  async toggleCourierOnline(userId: string, isOnline: boolean): Promise<void> {
    if (!isFirebaseConfigured) {
      return;
    }

    await updateDocument('users', userId, { isOnline });
  },
  // Update user settings
  async updateUserSettings(
    userId: string,
    settings: {
      notifications?: any;
      appearance?: any;
      privacy?: any;
    }
  ): Promise<void> {
    if (!isFirebaseConfigured) {
      return;
    }

    await updateDocument('users', userId, { settings });
  },
};


export default userService;

import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signInWithCredential
} from 'firebase/auth';
import { Capacitor } from '@capacitor/core';
import { GoogleAuth } from '@codetrix-studio/capacitor-google-auth';
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  updateDoc, 
  deleteDoc,
  query, 
  where, 
  orderBy, 
  limit,
  onSnapshot,
  addDoc,
  serverTimestamp,
  Timestamp
} from 'firebase/firestore';
// Storage devre dışı - ücretli olduğu için kullanılmıyor
// import { 
//   getStorage, 
//   ref, 
//   uploadBytes, 
//   getDownloadURL,
//   deleteObject
// } from 'firebase/storage';

// Firebase configuration - REPLACE WITH YOUR ACTUAL CONFIG
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "demo-api-key",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "demo.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "demo-project",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "demo.appspot.com",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "123456789",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:123456789:web:abcdef"
};

// Initialize Firebase only if real config is provided
let app: any;
let auth: any;
let db: any;
let isFirebaseConfigured = false;
// Storage devre dışı - ücretli olduğu için kullanılmıyor
// let storage: any;

try {
  if (import.meta.env.VITE_FIREBASE_API_KEY && import.meta.env.VITE_FIREBASE_API_KEY !== "YOUR_API_KEY") {
    console.log('🔥 Firebase başlatılıyor...');
    console.log('📝 API Key:', import.meta.env.VITE_FIREBASE_API_KEY?.substring(0, 10) + '...');
    console.log('📝 Project ID:', import.meta.env.VITE_FIREBASE_PROJECT_ID);
    
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
    isFirebaseConfigured = true;
    
    console.log('✅ Firebase başarıyla başlatıldı!');
    console.log('✅ isFirebaseConfigured:', isFirebaseConfigured);
    console.log('✅ db:', !!db);
    // storage = getStorage(app);
    
    // Initialize Google Auth for Capacitor
    if (Capacitor.isNativePlatform()) {
      GoogleAuth.initialize({
        clientId: '85120295095-ct7vruvr6lrjmt1tvhs6mnkhnesdrp6t.apps.googleusercontent.com',
        scopes: ['profile', 'email'],
        grantOfflineAccess: true,
      });
    }
  } else {
    console.error('❌ Firebase config eksik!');
    console.error('VITE_FIREBASE_API_KEY:', import.meta.env.VITE_FIREBASE_API_KEY);
    // Mock mode - Firebase not configured
    auth = null;
    db = null;
  }
} catch (error) {
  console.error('❌ Firebase başlatma hatası:', error);
  auth = null;
  db = null;
  isFirebaseConfigured = false;
}

export { auth, db, app, isFirebaseConfigured };

// Google Auth Provider
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account'
});

// Auth functions
export const registerUser = async (email: string, password: string, displayName: string) => {
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(userCredential.user, { displayName });
  return userCredential.user;
};

export const loginUser = async (email: string, password: string) => {
  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  return userCredential.user;
};

export const loginWithGoogle = async () => {
  try {
    if (Capacitor.isNativePlatform()) {
      // Native Android/iOS Google Sign-In
      console.log('Starting native Google Sign-In...');
      
      const googleUser = await GoogleAuth.signIn();
      console.log('Google Sign-In response:', googleUser);
      
      if (!googleUser) {
        throw new Error('Google Sign-In iptal edildi');
      }
      
      if (!googleUser.authentication) {
        throw new Error('Google authentication bilgisi alınamadı');
      }
      
      if (!googleUser.authentication.idToken) {
        throw new Error('Google ID token alınamadı');
      }
      
      console.log('Got ID token, signing in to Firebase...');
      
      // Firebase'e Google credential ile giriş yap
      const credential = GoogleAuthProvider.credential(googleUser.authentication.idToken);
      const result = await signInWithCredential(auth, credential);
      
      console.log('Firebase sign-in successful:', result.user.uid);
      return result.user;
    } else {
      // Web için popup kullan
      console.log('Starting web Google Sign-In...');
      const result = await signInWithPopup(auth, googleProvider);
      return result.user;
    }
  } catch (error: any) {
    console.error('Google login error:', error);
    console.error('Error code:', error.code);
    console.error('Error message:', error.message);
    
    // Daha anlamlı hata mesajları
    if (error.code === 'auth/popup-closed-by-user' || error.message?.includes('cancel')) {
      throw new Error('Google girişi iptal edildi');
    } else if (error.code === 'auth/network-request-failed') {
      throw new Error('İnternet bağlantısı yok');
    } else if (error.code === 'auth/invalid-credential') {
      throw new Error('Google kimlik doğrulama hatası');
    } else {
      throw new Error(error.message || 'Google girişi başarısız');
    }
  }
};

export const handleRedirectResult = async () => {
  try {
    const result = await getRedirectResult(auth);
    return result?.user || null;
  } catch (error) {
    console.error('Redirect result error:', error);
    return null;
  }
};

export const logoutUser = async () => {
  await signOut(auth);
};

// Helper function to convert Date objects to Firestore Timestamps
const convertDatesToTimestamps = (data: any): any => {
  if (data === null || data === undefined) return data;
  
  if (data instanceof Date) {
    return Timestamp.fromDate(data);
  }
  
  if (Array.isArray(data)) {
    return data.map(item => convertDatesToTimestamps(item));
  }
  
  if (typeof data === 'object') {
    const converted: any = {};
    for (const key in data) {
      converted[key] = convertDatesToTimestamps(data[key]);
    }
    return converted;
  }
  
  return data;
};

// Firestore functions
export const createDocument = async (collectionName: string, data: any, docId?: string) => {
  // Convert all Date objects to Timestamps
  const convertedData = convertDatesToTimestamps(data);
  
  if (docId) {
    await setDoc(doc(db, collectionName, docId), { ...convertedData, createdAt: serverTimestamp() });
    return docId;
  } else {
    const docRef = await addDoc(collection(db, collectionName), { ...convertedData, createdAt: serverTimestamp() });
    return docRef.id;
  }
};

export const getDocument = async (collectionName: string, docId: string) => {
  const docRef = doc(db, collectionName, docId);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() };
  }
  return null;
};

export const updateDocument = async (collectionName: string, docId: string, data: any) => {
  // Convert all Date objects to Timestamps
  const convertedData = convertDatesToTimestamps(data);
  
  const docRef = doc(db, collectionName, docId);
  await updateDoc(docRef, { ...convertedData, updatedAt: serverTimestamp() });
};

export const setDocument = async (collectionName: string, docId: string, data: any) => {
  const docRef = doc(db, collectionName, docId);
  await setDoc(docRef, { ...data, updatedAt: serverTimestamp() }, { merge: true });
};

export const deleteDocument = async (collectionName: string, docId: string) => {
  await deleteDoc(doc(db, collectionName, docId));
};

export const queryDocuments = async (
  collectionName: string, 
  conditions?: { field: string; operator: string; value: any }[],
  orderByField?: string,
  orderDirection?: 'asc' | 'desc',
  limitCount?: number
) => {
  let q: any = collection(db, collectionName);
  
  if (conditions) {
    conditions.forEach(cond => {
      q = query(q, where(cond.field, cond.operator as any, cond.value));
    });
  }
  
  if (orderByField) {
    q = query(q, orderBy(orderByField, orderDirection));
  }
  
  if (limitCount) {
    q = query(q, limit(limitCount));
  }
  
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map((doc: any) => ({ id: doc.id, ...doc.data() }));
};

// Real-time listener
export const subscribeToDocument = (collectionName: string, docId: string, callback: (data: any) => void) => {
  const docRef = doc(db, collectionName, docId);
  return onSnapshot(docRef, (docSnap) => {
    if (docSnap.exists()) {
      callback({ id: docSnap.id, ...docSnap.data() });
    } else {
      callback(null);
    }
  });
};

export const subscribeToCollection = (
  collectionName: string, 
  callback: (data: any[]) => void,
  conditions?: { field: string; operator: string; value: any }[]
) => {
  if (!db) {
    console.warn('Firebase not configured, real-time updates disabled');
    return () => {};
  }
  
  let q: any = collection(db, collectionName);
  
  if (conditions) {
    conditions.forEach(cond => {
      q = query(q, where(cond.field, cond.operator as any, cond.value));
    });
  }
  
  return onSnapshot(q, (querySnapshot: any) => {
    const data = querySnapshot.docs.map((doc: any) => ({ id: doc.id, ...doc.data() }));
    callback(data);
  }, (error) => {
    console.error('Real-time subscription error:', error);
  });
};

// Storage functions - Devre dışı (ücretli)
// Resimler için base64 kullanılacak (sıkıştırılmış)
export const uploadFile = async (file: File, path: string) => {
  console.warn('Storage devre dışı. Resim yükleme için alternatif çözüm kullanılıyor.');
  
  // Eğer görsel ise sıkıştır
  if (file.type.startsWith('image/')) {
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('Canvas context not available'));
            return;
          }

          // Max 800px for chat images
          const maxSize = 800;
          let width = img.width;
          let height = img.height;

          if (width > height && width > maxSize) {
            height = (height * maxSize) / width;
            width = maxSize;
          } else if (height > maxSize) {
            width = (width * maxSize) / height;
            height = maxSize;
          }

          canvas.width = width;
          canvas.height = height;
          ctx.drawImage(img, 0, 0, width, height);

          // Convert to base64 with compression
          const base64 = canvas.toDataURL('image/jpeg', 0.7);
          resolve(base64);
        };
        img.onerror = reject;
        img.src = e.target?.result as string;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  } else {
    // Diğer dosyalar için base64 (max 1MB)
    if (file.size > 1024 * 1024) {
      throw new Error('Dosya boyutu 1MB\'dan küçük olmalıdır');
    }
    
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        resolve(reader.result as string);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }
};

export const deleteFile = async (path: string) => {
  console.warn('Storage devre dışı. Dosya silme işlemi atlandı.');
  // No-op since we're not using storage
};

// Timestamp converter
export const convertTimestamp = (timestamp: any) => {
  if (!timestamp) return null;
  
  // Eğer zaten Date objesi ise, direkt döndür
  if (timestamp instanceof Date) return timestamp;
  
  // Eğer Firestore Timestamp ise, toDate() ile dönüştür
  if (timestamp && typeof timestamp.toDate === 'function') {
    return timestamp.toDate();
  }
  
  // Eğer string veya number ise, Date'e çevir
  if (typeof timestamp === 'string' || typeof timestamp === 'number') {
    return new Date(timestamp);
  }
  
  // Hiçbiri değilse null döndür
  return null;
};

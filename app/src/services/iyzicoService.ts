// iyzico Payment Service for ÇiçekKurye
// https://dev.iyzipay.com/

import { 
  PaymentIntent, 
  PaymentCard, 
  Transaction, 
  PaymentStatus,
  Payout 
} from '@/types/payment';
import { db } from '@/lib/firebase';
import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs,
  query, 
  where, 
  orderBy,
  Timestamp,
  updateDoc 
} from 'firebase/firestore';

// iyzico API Configuration
const IYZICO_CONFIG = {
  apiKey: import.meta.env.VITE_IYZICO_API_KEY || '',
  secretKey: import.meta.env.VITE_IYZICO_SECRET_KEY || '',
  baseUrl: import.meta.env.VITE_IYZICO_BASE_URL || 'https://sandbox-api.iyzipay.com', // sandbox or production
};

class IyzicoService {
  private apiKey: string;
  private secretKey: string;
  private baseUrl: string;

  constructor() {
    this.apiKey = IYZICO_CONFIG.apiKey;
    this.secretKey = IYZICO_CONFIG.secretKey;
    this.baseUrl = IYZICO_CONFIG.baseUrl;
  }

  // Generate authorization header for iyzico API
  private generateAuthString(randomString: string, requestBody: string): string {
    // iyzico uses HMAC SHA256 for authorization
    // Authorization: IYZWS {apiKey}:{randomString}:{signature}
    // signature = Base64(HMAC_SHA256(apiKey + randomString + secretKey + requestBody, secretKey))
    
    // Note: This should be done on backend for security
    // For now, we'll use Firebase Cloud Functions
    return `IYZWS ${this.apiKey}:${randomString}:signature`;
  }

  // Create payment with 3D Secure
  async createPayment(paymentData: {
    orderId: string;
    orderNumber: string;
    amount: number;
    customerId: string;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    cardHolderName: string;
    cardNumber: string;
    expireMonth: string;
    expireYear: string;
    cvc: string;
    billingAddress: {
      address: string;
      city: string;
      district: string;
      country: string;
    };
    shippingAddress: {
      address: string;
      city: string;
      district: string;
      country: string;
    };
    items: Array<{
      id: string;
      name: string;
      category: string;
      price: number;
    }>;
  }): Promise<{ success: boolean; paymentId?: string; error?: string; threeDSHtmlContent?: string }> {
    try {
      // Create payment intent in Firestore
      const paymentIntent: PaymentIntent = {
        id: `payment_${Date.now()}`,
        orderId: paymentData.orderId,
        orderNumber: paymentData.orderNumber,
        amount: paymentData.amount,
        currency: 'TRY',
        status: 'pending',
        paymentMethod: 'credit_card',
        customerId: paymentData.customerId,
        customerName: paymentData.customerName,
        customerEmail: paymentData.customerEmail,
        customerPhone: paymentData.customerPhone,
        description: `Sipariş #${paymentData.orderNumber} ödemesi`,
        metadata: {
          orderId: paymentData.orderId,
          floweristId: paymentData.customerId,
        },
        iyzicoConversationId: `conv_${Date.now()}`,
        createdAt: new Date(),
      };

      await setDoc(doc(db, 'payment_intents', paymentIntent.id), {
        ...paymentIntent,
        createdAt: Timestamp.now(),
      });

      // In production, this should call Firebase Cloud Function
      // which will call iyzico API securely
      
      // For now, return mock success
      // Real implementation requires backend
      console.log('💳 iyzico payment created:', paymentIntent.id);

      return {
        success: true,
        paymentId: paymentIntent.id,
        threeDSHtmlContent: '<html>3D Secure iframe content</html>',
      };
    } catch (error) {
      console.error('❌ iyzico payment error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Ödeme işlemi başarısız',
      };
    }
  }

  // Save card for future payments
  async saveCard(cardData: {
    userId: string;
    cardHolderName: string;
    cardNumber: string;
    expireMonth: string;
    expireYear: string;
    cardAlias: string;
  }): Promise<{ success: boolean; cardId?: string; error?: string }> {
    try {
      // In production, call iyzico card storage API via Cloud Function
      const cardId = `card_${Date.now()}`;
      const last4 = cardData.cardNumber.slice(-4);
      const brand = this.detectCardBrand(cardData.cardNumber);

      const card: PaymentCard = {
        id: cardId,
        userId: cardData.userId,
        cardAlias: cardData.cardAlias,
        cardToken: `token_${Date.now()}`, // iyzico will provide this
        last4,
        brand,
        expiryMonth: parseInt(cardData.expireMonth),
        expiryYear: parseInt(cardData.expireYear),
        cardHolderName: cardData.cardHolderName,
        isDefault: false,
        createdAt: new Date(),
      };

      await setDoc(doc(db, 'payment_cards', cardId), {
        ...card,
        createdAt: Timestamp.now(),
      });

      console.log('💳 Card saved:', cardId);

      return {
        success: true,
        cardId,
      };
    } catch (error) {
      console.error('❌ Save card error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Kart kaydedilemedi',
      };
    }
  }

  // Get user's saved cards
  async getUserCards(userId: string): Promise<PaymentCard[]> {
    try {
      const cardsRef = collection(db, 'payment_cards');
      const q = query(cardsRef, where('userId', '==', userId), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);

      return snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          ...data,
          createdAt: data.createdAt?.toDate() || new Date(),
        } as PaymentCard;
      });
    } catch (error) {
      console.error('❌ Get cards error:', error);
      return [];
    }
  }

  // Delete saved card
  async deleteCard(cardId: string): Promise<{ success: boolean; error?: string }> {
    try {
      // In production, call iyzico delete card API
      await updateDoc(doc(db, 'payment_cards', cardId), {
        isDeleted: true,
        deletedAt: Timestamp.now(),
      });

      console.log('🗑️ Card deleted:', cardId);

      return { success: true };
    } catch (error) {
      console.error('❌ Delete card error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Kart silinemedi',
      };
    }
  }

  // Create refund
  async createRefund(paymentId: string, amount: number, reason: string): Promise<{ success: boolean; refundId?: string; error?: string }> {
    try {
      const refundId = `refund_${Date.now()}`;

      const transaction: Partial<Transaction> = {
        id: refundId,
        type: 'refund',
        amount,
        currency: 'TRY',
        status: 'processing',
        paymentMethod: 'credit_card',
        description: reason,
        iyzicoPaymentId: paymentId,
        createdAt: new Date(),
      };

      await setDoc(doc(db, 'transactions', refundId), {
        ...transaction,
        createdAt: Timestamp.now(),
      });

      // In production, call iyzico refund API
      console.log('💸 Refund created:', refundId);

      return {
        success: true,
        refundId,
      };
    } catch (error) {
      console.error('❌ Refund error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'İade işlemi başarısız',
      };
    }
  }

  // Create payout to courier
  async createPayout(payoutData: {
    courierId: string;
    courierName: string;
    amount: number;
    orderIds: string[];
    iban: string;
    accountHolderName: string;
    bankName: string;
  }): Promise<{ success: boolean; payoutId?: string; error?: string }> {
    try {
      const payoutId = `payout_${Date.now()}`;

      const payout: Payout = {
        id: payoutId,
        courierId: payoutData.courierId,
        courierName: payoutData.courierName,
        amount: payoutData.amount,
        currency: 'TRY',
        status: 'processing',
        orderIds: payoutData.orderIds,
        orderCount: payoutData.orderIds.length,
        period: {
          start: new Date(),
          end: new Date(),
        },
        bankAccount: {
          accountHolderName: payoutData.accountHolderName,
          iban: payoutData.iban,
          bankName: payoutData.bankName,
        },
        createdAt: new Date(),
      };

      await setDoc(doc(db, 'payouts', payoutId), {
        ...payout,
        createdAt: Timestamp.now(),
        'period.start': Timestamp.now(),
        'period.end': Timestamp.now(),
      });

      // In production, call bank transfer API or manual process
      console.log('💰 Payout created:', payoutId);

      return {
        success: true,
        payoutId,
      };
    } catch (error) {
      console.error('❌ Payout error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Ödeme işlemi başarısız',
      };
    }
  }

  // Get payment status
  async getPaymentStatus(paymentId: string): Promise<PaymentStatus | null> {
    try {
      const paymentDoc = await getDoc(doc(db, 'payment_intents', paymentId));
      if (!paymentDoc.exists()) return null;

      return paymentDoc.data().status as PaymentStatus;
    } catch (error) {
      console.error('❌ Get payment status error:', error);
      return null;
    }
  }

  // Detect card brand from card number
  private detectCardBrand(cardNumber: string): string {
    const cleaned = cardNumber.replace(/\s/g, '');
    
    if (/^4/.test(cleaned)) return 'visa';
    if (/^5[1-5]/.test(cleaned)) return 'mastercard';
    if (/^9792/.test(cleaned)) return 'troy'; // Troy kart (Türkiye)
    if (/^3[47]/.test(cleaned)) return 'amex';
    
    return 'unknown';
  }

  // Validate card number (Luhn algorithm)
  validateCardNumber(cardNumber: string): boolean {
    const cleaned = cardNumber.replace(/\s/g, '');
    if (!/^\d+$/.test(cleaned)) return false;
    if (cleaned.length < 13 || cleaned.length > 19) return false;

    let sum = 0;
    let isEven = false;

    for (let i = cleaned.length - 1; i >= 0; i--) {
      let digit = parseInt(cleaned[i]);

      if (isEven) {
        digit *= 2;
        if (digit > 9) digit -= 9;
      }

      sum += digit;
      isEven = !isEven;
    }

    return sum % 10 === 0;
  }

  // Format card number
  formatCardNumber(cardNumber: string): string {
    const cleaned = cardNumber.replace(/\s/g, '');
    const groups = cleaned.match(/.{1,4}/g) || [];
    return groups.join(' ');
  }

  // Validate expiry date
  validateExpiryDate(month: string, year: string): boolean {
    const now = new Date();
    const currentYear = now.getFullYear() % 100; // Last 2 digits
    const currentMonth = now.getMonth() + 1;

    const expMonth = parseInt(month);
    const expYear = parseInt(year);

    if (expMonth < 1 || expMonth > 12) return false;
    if (expYear < currentYear) return false;
    if (expYear === currentYear && expMonth < currentMonth) return false;

    return true;
  }

  // Validate CVC
  validateCVC(cvc: string, cardBrand: string = 'visa'): boolean {
    const cleaned = cvc.replace(/\s/g, '');
    if (!/^\d+$/.test(cleaned)) return false;

    if (cardBrand === 'amex') {
      return cleaned.length === 4;
    }

    return cleaned.length === 3;
  }
}

export const iyzicoService = new IyzicoService();

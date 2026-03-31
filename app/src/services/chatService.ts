/**
 * Real-time Chat Service
 * Firebase Firestore real-time listeners ile canlı mesajlaşma
 */

import type { Message, Conversation, TypingIndicator, OnlineStatus } from '@/types/chat';
import { 
  createDocument, 
  queryDocuments, 
  updateDocument,
  getDocument,
  subscribeToCollection,
  subscribeToDocument,
  convertTimestamp,
  uploadFile,
} from '@/lib/firebase';
import {
  STORES,
  putData,
  getDataByIndex,
  getAllData,
} from '@/lib/indexedDB';
import { firebaseMonitor } from './firebaseMonitor';
import { syncEngine } from './syncEngine';

class ChatService {
  private activeListeners: Map<string, () => void> = new Map();
  private typingTimeouts: Map<string, ReturnType<typeof setTimeout>> = new Map();

  /**
   * Get or create conversation between two users
   */
  async getOrCreateConversation(
    user1Id: string,
    user1Name: string,
    user1Role: 'flowerist' | 'courier',
    user2Id: string,
    user2Name: string,
    user2Role: 'flowerist' | 'courier',
    orderId?: string,
    orderNumber?: string
  ): Promise<string> {
    try {
      // Check if conversation already exists
      const existingConversations = await queryDocuments(
        'conversations',
        [
          { field: 'participants', operator: 'array-contains', value: { id: user1Id, name: user1Name, role: user1Role } },
        ]
      );

      // Find conversation with both users
      const conversation = existingConversations.find(conv => 
        conv.participants.some((p: any) => p.id === user2Id)
      );

      if (conversation) {
        return conversation.id;
      }

      // Create new conversation - only include orderId/orderNumber if they exist
      const newConversation: any = {
        participants: [
          { id: user1Id, name: user1Name, role: user1Role },
          { id: user2Id, name: user2Name, role: user2Role },
        ],
        unreadCounts: {
          [user1Id]: 0,
          [user2Id]: 0,
        },
        typingUsers: {},
        createdAt: new Date(),
        updatedAt: new Date(),
        isActive: true,
        isMuted: {
          [user1Id]: false,
          [user2Id]: false,
        },
        version: 1,
      };

      // Only add orderId and orderNumber if they are provided
      if (orderId !== undefined) {
        newConversation.orderId = orderId;
      }
      if (orderNumber !== undefined) {
        newConversation.orderNumber = orderNumber;
      }

      const conversationId = await createDocument('conversations', newConversation);
      firebaseMonitor.trackWrite();

      return conversationId;
    } catch (error) {
      console.error('❌ Get or create conversation error:', error);
      throw error;
    }
  }

  /**
   * Send message
   */
  async sendMessage(
    conversationId: string,
    senderId: string,
    senderName: string,
    senderRole: 'flowerist' | 'courier',
    content: string,
    type: 'text' | 'image' | 'file' | 'location' | 'system' = 'text',
    attachments?: File[],
    location?: { lat: number; lng: number; address?: string }
  ): Promise<string> {
    try {
      // Upload attachments if any
      let uploadedAttachments: any[] = [];
      if (attachments && attachments.length > 0) {
        const uploadPromises = attachments.map(async (file) => {
          const base64Data = await uploadFile(file, `chat/${conversationId}/${Date.now()}_${file.name}`);
          return {
            type: file.type.startsWith('image/') ? 'image' : 'file',
            url: base64Data, // This is now a base64 string
            name: file.name,
            size: file.size,
          };
        });
        uploadedAttachments = await Promise.all(uploadPromises);
      }

      const message: any = {
        conversationId,
        senderId,
        senderName,
        senderRole,
        type,
        content,
        createdAt: new Date(),
        isRead: false,
        isDelivered: false,
        isEdited: false,
        isDeleted: false,
        version: 1,
      };

      // Only add optional fields if they exist
      if (uploadedAttachments.length > 0) {
        // Convert to plain objects to avoid Firebase nested entity error
        message.attachments = uploadedAttachments.map(att => ({
          type: att.type,
          url: att.url,
          name: att.name,
          size: att.size,
        }));
      }
      if (location) {
        message.location = location;
      }

      // Online ise direkt Firebase'e yaz
      if (navigator.onLine) {
        const messageId = await createDocument('messages', message);
        firebaseMonitor.trackWrite();

        // Update conversation
        await this.updateConversationLastMessage(conversationId, message, senderId);

        // IndexedDB'ye kaydet
        await putData(STORES.MESSAGES, { ...message, id: messageId });

        return messageId;
      } else {
        // Offline ise sync engine'e ekle
        const tempId = `temp_msg_${Date.now()}`;
        await syncEngine.add('create', 'messages', { ...message, id: tempId }, 'high');
        return tempId;
      }
    } catch (error) {
      console.error('❌ Send message error:', error);
      throw error;
    }
  }

  /**
   * Update conversation last message
   */
  private async updateConversationLastMessage(
    conversationId: string,
    message: Omit<Message, 'id'>,
    senderId: string
  ): Promise<void> {
    try {
      const conversation = await getDocument('conversations', conversationId) as any;
      
      if (!conversation) return;

      // Increment unread count for other participants
      const unreadCounts = { ...conversation.unreadCounts };
      conversation.participants.forEach((p: any) => {
        if (p.id !== senderId) {
          unreadCounts[p.id] = (unreadCounts[p.id] || 0) + 1;
        }
      });

      await updateDocument('conversations', conversationId, {
        lastMessage: {
          content: message.content,
          senderId: message.senderId,
          createdAt: message.createdAt,
          type: message.type,
        },
        unreadCounts,
        updatedAt: new Date(),
      });

      firebaseMonitor.trackWrite();
    } catch (error) {
      console.error('❌ Update conversation error:', error);
    }
  }

  /**
   * Mark messages as read
   */
  async markAsRead(conversationId: string, userId: string): Promise<void> {
    try {
      // Get all messages in conversation
      const messages = await queryDocuments(
        'messages',
        [
          { field: 'conversationId', operator: '==', value: conversationId },
        ]
      );

      // Filter unread messages not sent by current user (client-side)
      const unreadMessages = messages.filter(msg => 
        msg.senderId !== userId && msg.isRead === false
      );

      // Mark as read
      const updatePromises = unreadMessages.map(msg => 
        updateDocument('messages', msg.id, {
          isRead: true,
          readAt: new Date(),
        })
      );

      await Promise.all(updatePromises);

      // Reset unread count
      await updateDocument('conversations', conversationId, {
        [`unreadCounts.${userId}`]: 0,
      });

      firebaseMonitor.trackWrite(unreadMessages.length + 1);
    } catch (error) {
      console.error('❌ Mark as read error:', error);
    }
  }

  /**
   * Set typing indicator
   */
  async setTyping(conversationId: string, userId: string, userName: string, isTyping: boolean): Promise<void> {
    try {
      // Clear existing timeout
      const timeoutKey = `${conversationId}_${userId}`;
      if (this.typingTimeouts.has(timeoutKey)) {
        clearTimeout(this.typingTimeouts.get(timeoutKey)!);
      }

      await updateDocument('conversations', conversationId, {
        [`typingUsers.${userId}`]: {
          isTyping,
          lastTypingAt: new Date(),
        },
      });

      // Auto-clear typing after 3 seconds
      if (isTyping) {
        const timeout = setTimeout(() => {
          this.setTyping(conversationId, userId, userName, false);
        }, 3000);
        this.typingTimeouts.set(timeoutKey, timeout);
      }
    } catch (error) {
      console.error('❌ Set typing error:', error);
    }
  }

  /**
   * Subscribe to messages (real-time)
   */
  subscribeToMessages(
    conversationId: string,
    callback: (messages: Message[]) => void
  ): () => void {
    const unsubscribe = subscribeToCollection(
      'messages',
      (messages) => {
        const formattedMessages = messages
          .map(msg => ({
            ...msg,
            createdAt: convertTimestamp(msg.createdAt) || new Date(),
            updatedAt: msg.updatedAt ? convertTimestamp(msg.updatedAt) : undefined,
            readAt: msg.readAt ? convertTimestamp(msg.readAt) : undefined,
            deliveredAt: msg.deliveredAt ? convertTimestamp(msg.deliveredAt) : undefined,
          }))
          .sort((a, b) => {
            const dateA = a.createdAt instanceof Date ? a.createdAt : new Date(a.createdAt);
            const dateB = b.createdAt instanceof Date ? b.createdAt : new Date(b.createdAt);
            return dateA.getTime() - dateB.getTime();
          }) as Message[];

        // Cache to IndexedDB
        formattedMessages.forEach(msg => putData(STORES.MESSAGES, msg));

        callback(formattedMessages);
      },
      [
        { field: 'conversationId', operator: '==', value: conversationId },
      ]
    );

    this.activeListeners.set(`messages_${conversationId}`, unsubscribe);
    return unsubscribe;
  }

  /**
   * Subscribe to conversation (real-time)
   */
  subscribeToConversation(
    conversationId: string,
    callback: (conversation: Conversation) => void
  ): () => void {
    const unsubscribe = subscribeToDocument(
      'conversations',
      conversationId,
      (data) => {
        if (!data) return;

        const conversation = {
          ...data,
          id: conversationId,
          createdAt: convertTimestamp(data.createdAt) || new Date(),
          updatedAt: convertTimestamp(data.updatedAt) || new Date(),
          lastMessage: data.lastMessage ? {
            ...data.lastMessage,
            createdAt: convertTimestamp(data.lastMessage.createdAt) || new Date(),
          } : undefined,
        } as Conversation;

        callback(conversation);
      }
    );

    this.activeListeners.set(`conversation_${conversationId}`, unsubscribe);
    return unsubscribe;
  }

  /**
   * Get user conversations
   */
  async getUserConversations(userId: string): Promise<Conversation[]> {
    try {
      // Get all conversations and filter in memory (no complex index needed)
      const { collection, getDocs } = await import('firebase/firestore');
      const { db } = await import('@/lib/firebase');
      
      if (!db) return [];

      const conversationsRef = collection(db, 'conversations');
      const snapshot = await getDocs(conversationsRef);
      
      // Filter conversations where user is a participant
      const conversations = snapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() }))
        .filter((conv: any) => {
          // Check if userId is in participants array
          return conv.participants?.some((p: any) => 
            typeof p === 'string' ? p === userId : p.id === userId
          ) && conv.isActive === true;
        })
        .sort((a: any, b: any) => {
          const aTime = a.updatedAt?.toMillis?.() || new Date(a.updatedAt).getTime();
          const bTime = b.updatedAt?.toMillis?.() || new Date(b.updatedAt).getTime();
          return bTime - aTime;
        });

      firebaseMonitor.trackRead(conversations.length);

      // Format conversations
      const userConversations = conversations.map((conv: any) => ({
        ...conv,
        createdAt: convertTimestamp(conv.createdAt) || new Date(),
        updatedAt: convertTimestamp(conv.updatedAt) || new Date(),
        lastMessage: conv.lastMessage ? {
          ...conv.lastMessage,
          createdAt: convertTimestamp(conv.lastMessage.createdAt) || new Date(),
        } : undefined,
        unreadCounts: conv.unreadCounts || {},
      })) as Conversation[];

      return userConversations;
    } catch (error) {
      console.error('❌ Get user conversations error:', error);
      return [];
    }
  }

  /**
   * Delete message
   */
  async deleteMessage(messageId: string): Promise<void> {
    try {
      await updateDocument('messages', messageId, {
        isDeleted: true,
        deletedAt: new Date(),
        content: 'Bu mesaj silindi',
      });

      firebaseMonitor.trackWrite();
    } catch (error) {
      console.error('❌ Delete message error:', error);
      throw error;
    }
  }

  /**
   * Edit message
   */
  async editMessage(messageId: string, newContent: string): Promise<void> {
    try {
      await updateDocument('messages', messageId, {
        content: newContent,
        isEdited: true,
        editedAt: new Date(),
        updatedAt: new Date(),
      });

      firebaseMonitor.trackWrite();
    } catch (error) {
      console.error('❌ Edit message error:', error);
      throw error;
    }
  }

  /**
   * Cleanup listeners
   */
  cleanup(): void {
    this.activeListeners.forEach(unsubscribe => unsubscribe());
    this.activeListeners.clear();
    this.typingTimeouts.forEach(timeout => clearTimeout(timeout));
    this.typingTimeouts.clear();
  }
}

export const chatService = new ChatService();

/**
 * Chat and Messaging Types
 */

export interface Message {
  id: string;
  conversationId: string;
  
  // Sender
  senderId: string;
  senderName: string;
  senderRole: 'flowerist' | 'courier';
  
  // Content
  type: 'text' | 'image' | 'file' | 'location' | 'system';
  content: string;
  
  // Attachments
  attachments?: {
    type: 'image' | 'file';
    url: string;
    name: string;
    size: number;
  }[];
  
  // Location (for location sharing)
  location?: {
    lat: number;
    lng: number;
    address?: string;
  };
  
  // Metadata
  createdAt: Date;
  updatedAt?: Date;
  
  // Status
  isRead: boolean;
  readAt?: Date;
  isDelivered: boolean;
  deliveredAt?: Date;
  
  // Editing
  isEdited: boolean;
  editedAt?: Date;
  
  // Deletion
  isDeleted: boolean;
  deletedAt?: Date;
  
  version?: number;
}

export interface Conversation {
  id: string;
  
  // Participants
  participants: {
    id: string;
    name: string;
    role: 'flowerist' | 'courier';
    avatar?: string;
  }[];
  
  // Related order
  orderId?: string;
  orderNumber?: string;
  
  // Last message
  lastMessage?: {
    content: string;
    senderId: string;
    createdAt: Date;
    type: 'text' | 'image' | 'file' | 'location' | 'system';
  };
  
  // Unread counts (per user)
  unreadCounts: {
    [userId: string]: number;
  };
  
  // Typing indicators
  typingUsers: {
    [userId: string]: {
      isTyping: boolean;
      lastTypingAt: Date;
    };
  };
  
  // Metadata
  createdAt: Date;
  updatedAt: Date;
  
  // Status
  isActive: boolean;
  isMuted: {
    [userId: string]: boolean;
  };
  
  version?: number;
}

export interface TypingIndicator {
  conversationId: string;
  userId: string;
  userName: string;
  isTyping: boolean;
  timestamp: Date;
}

export interface OnlineStatus {
  userId: string;
  isOnline: boolean;
  lastSeen: Date;
}

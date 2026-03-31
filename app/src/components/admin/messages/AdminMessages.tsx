import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { chatService } from '@/services/chatService';
import { notificationService } from '@/services/notificationService';
import type { Conversation, Message } from '@/types/chat';
import { 
  MessageSquare, Send, Image as ImageIcon, X, Plus, 
  Search, Filter, Flower2, Bike, Mail, Phone, ArrowLeft
} from 'lucide-react';
import { toast } from 'sonner';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';

interface UserInfo {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  role: 'flowerist' | 'courier';
}

export function AdminMessages() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [messageInput, setMessageInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showNewChatModal, setShowNewChatModal] = useState(false);
  const [users, setUsers] = useState<UserInfo[]>([]);
  const [selectedUser, setSelectedUser] = useState<string | null>(null);
  const [userSearchTerm, setUserSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'flowerist' | 'courier'>('all');
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [showConversationList, setShowConversationList] = useState(true);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const adminId = 'admin';

  // Check if mobile
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Load conversations
  useEffect(() => {
    loadConversations();
  }, []);

  // Load messages when conversation is selected
  useEffect(() => {
    if (!selectedConversation) return;

    const unsubscribe = chatService.subscribeToMessages(
      selectedConversation,
      (newMessages) => {
        setMessages(newMessages);
        scrollToBottom();
        
        // Mark as read
        chatService.markAsRead(selectedConversation, adminId);
      }
    );

    return () => unsubscribe();
  }, [selectedConversation]);

  // Scroll to bottom
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadConversations = async () => {
    try {
      setLoading(true);
      const convs = await chatService.getUserConversations(adminId);
      setConversations(convs.filter(c => c.isActive));
    } catch (error) {
      console.error('❌ Load conversations error:', error);
      toast.error('Konuşmalar yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async () => {
    try {
      if (!db) return;
      
      const usersRef = collection(db, 'users');
      const snapshot = await getDocs(usersRef);
      
      const usersList: UserInfo[] = snapshot.docs
        .map(doc => ({
          id: doc.id,
          name: doc.data().name || 'İsimsiz',
          email: doc.data().email,
          phone: doc.data().phone,
          role: doc.data().role as 'flowerist' | 'courier',
        }))
        .filter(user => user.role === 'flowerist' || user.role === 'courier');
      
      setUsers(usersList);
    } catch (error) {
      console.error('❌ Load users error:', error);
      toast.error('Kullanıcılar yüklenemedi');
    }
  };

  const handleSendMessage = async () => {
    if ((!messageInput.trim() && !selectedImage) || !selectedConversation) return;

    try {
      const conversation = conversations.find(c => c.id === selectedConversation);
      if (!conversation) return;

      const otherParticipant = conversation.participants.find(p => p.id !== adminId);
      if (!otherParticipant) return;

      let attachments: File[] | undefined;
      if (selectedImage) {
        attachments = [selectedImage];
      }

      await chatService.sendMessage(
        selectedConversation,
        adminId,
        'Admin',
        'flowerist',
        messageInput.trim() || 'Görsel gönderdi',
        selectedImage ? 'image' : 'text',
        attachments
      );

      // Send notification
      await notificationService.sendNotification(otherParticipant.id, {
        title: '💬 Yeni Mesaj - Admin',
        message: messageInput.trim() || 'Görsel gönderdi',
        type: 'system',
        priority: 'high',
      });

      setMessageInput('');
      setSelectedImage(null);
      setImagePreview(null);
    } catch (error) {
      console.error('❌ Send message error:', error);
      toast.error('Mesaj gönderilemedi');
    }
  };

  const handleStartNewChat = async () => {
    if (!selectedUser) {
      toast.error('Lütfen bir kullanıcı seçin');
      return;
    }

    try {
      const user = users.find(u => u.id === selectedUser);
      if (!user) return;

      // Check if conversation already exists
      const existingConv = conversations.find(conv =>
        conv.participants.some(p => p.id === selectedUser)
      );

      if (existingConv) {
        setSelectedConversation(existingConv.id);
        setShowNewChatModal(false);
        setSelectedUser(null);
        setUserSearchTerm('');
        if (isMobile) setShowConversationList(false);
        toast.info('Mevcut sohbet açıldı');
        return;
      }

      // Create new conversation - pass undefined for orderId and orderNumber
      const conversationId = await chatService.getOrCreateConversation(
        adminId,
        'Admin',
        'flowerist',
        user.id,
        user.name,
        user.role,
        undefined,
        undefined
      );

      // Send notification
      await notificationService.sendNotification(user.id, {
        title: '💬 Admin Sohbet Başlattı',
        message: 'Admin sizinle bir sohbet başlattı',
        type: 'system',
        priority: 'high',
      });

      await loadConversations();
      setSelectedConversation(conversationId);
      setShowNewChatModal(false);
      setSelectedUser(null);
      setUserSearchTerm('');
      if (isMobile) setShowConversationList(false);
      toast.success('Sohbet başlatıldı');
    } catch (error) {
      console.error('Sohbet başlatılamadı:', error);
      toast.error('Sohbet başlatılamadı');
    }
  };

  const handleEndChat = async () => {
    if (!selectedConversation) return;

    if (!confirm('Bu sohbeti sonlandırmak istediğinizden emin misiniz?')) return;

    try {
      const { updateDocument } = await import('@/lib/firebase');
      await updateDocument('conversations', selectedConversation, {
        isActive: false,
        endedAt: new Date(),
        endedBy: adminId,
      });

      await loadConversations();
      setSelectedConversation(null);
      if (isMobile) setShowConversationList(true);
      toast.success('Sohbet sonlandırıldı');
    } catch (error) {
      console.error('❌ End chat error:', error);
      toast.error('Sohbet sonlandırılamadı');
    }
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Görsel boyutu 5MB\'dan küçük olmalıdır');
      return;
    }

    // Compress image
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const maxSize = 1200;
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

        canvas.toBlob(
          (blob) => {
            if (blob) {
              const compressedFile = new File([blob], file.name, {
                type: 'image/jpeg',
                lastModified: Date.now(),
              });
              setSelectedImage(compressedFile);
              setImagePreview(canvas.toDataURL('image/jpeg', 0.7));
            }
          },
          'image/jpeg',
          0.7
        );
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const getUserDetails = (userId: string): UserInfo | undefined => {
    return users.find(u => u.id === userId);
  };

  // Filter conversations
  const filteredConversations = conversations.filter(conv => {
    const otherParticipant = conv.participants.find(p => p.id !== adminId);
    if (!otherParticipant) return false;

    // Role filter
    if (roleFilter !== 'all' && otherParticipant.role !== roleFilter) {
      return false;
    }

    // Search filter
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      const userDetails = getUserDetails(otherParticipant.id);
      const nameMatch = otherParticipant.name.toLowerCase().includes(searchLower);
      const emailMatch = userDetails?.email?.toLowerCase().includes(searchLower);
      const phoneMatch = userDetails?.phone?.includes(searchTerm);
      
      return nameMatch || emailMatch || phoneMatch;
    }

    return true;
  });

  // Filter users for new chat
  const filteredUsers = users.filter(user => {
    // Role filter
    if (roleFilter !== 'all' && user.role !== roleFilter) {
      return false;
    }

    // Search filter
    if (userSearchTerm) {
      const searchLower = userSearchTerm.toLowerCase();
      const nameMatch = user.name.toLowerCase().includes(searchLower);
      const emailMatch = user.email?.toLowerCase().includes(searchLower);
      const phoneMatch = user.phone?.includes(userSearchTerm);
      
      return nameMatch || emailMatch || phoneMatch;
    }

    return true;
  });

  const selectedConv = conversations.find(c => c.id === selectedConversation);
  const otherParticipant = selectedConv?.participants.find(p => p.id !== adminId);
  const otherUserDetails = otherParticipant ? getUserDetails(otherParticipant.id) : undefined;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-slate-400">Yükleniyor...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-slate-900 flex flex-col md:flex-row">
      {/* Conversations List */}
      {(!isMobile || showConversationList) && (
        <div className="w-full md:w-96 border-r border-slate-700 flex flex-col bg-slate-800">
          {/* Header */}
          <div className="p-4 border-b border-slate-700">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-6 h-6 text-blue-400" />
                <h2 className="text-xl font-bold text-white">Mesajlar</h2>
              </div>
              <div className="flex gap-2">
                <div className="relative">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setShowFilterMenu(!showFilterMenu)}
                    className={`${
                      roleFilter !== 'all' ? 'bg-blue-600 text-white' : 'text-slate-300'
                    }`}
                  >
                    <Filter className="w-4 h-4" />
                  </Button>
                  
                  {showFilterMenu && (
                    <div className="absolute right-0 mt-2 w-48 bg-slate-700 rounded-lg shadow-xl z-50 border border-slate-600">
                      <div className="p-2">
                        <button
                          onClick={() => {
                            setRoleFilter('all');
                            setShowFilterMenu(false);
                          }}
                          className={`w-full text-left px-3 py-2 rounded ${
                            roleFilter === 'all' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-600'
                          }`}
                        >
                          Tümü
                        </button>
                        <button
                          onClick={() => {
                            setRoleFilter('flowerist');
                            setShowFilterMenu(false);
                          }}
                          className={`w-full text-left px-3 py-2 rounded flex items-center gap-2 ${
                            roleFilter === 'flowerist' ? 'bg-pink-600 text-white' : 'text-slate-300 hover:bg-slate-600'
                          }`}
                        >
                          <Flower2 className="w-4 h-4" />
                          Çiçekçiler
                        </button>
                        <button
                          onClick={() => {
                            setRoleFilter('courier');
                            setShowFilterMenu(false);
                          }}
                          className={`w-full text-left px-3 py-2 rounded flex items-center gap-2 ${
                            roleFilter === 'courier' ? 'bg-purple-600 text-white' : 'text-slate-300 hover:bg-slate-600'
                          }`}
                        >
                          <Bike className="w-4 h-4" />
                          Kuryeler
                        </button>
                      </div>
                    </div>
                  )}
                </div>
                <Button
                  size="sm"
                  onClick={() => {
                    setShowNewChatModal(true);
                    loadUsers();
                  }}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                placeholder="Ad, email veya telefon ara..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-slate-700 border-slate-600 text-white"
              />
            </div>

            {/* Active Filter Badge */}
            {roleFilter !== 'all' && (
              <div className="mt-2 flex items-center gap-2">
                <span className="text-xs text-slate-400">Filtre:</span>
                <button
                  onClick={() => setRoleFilter('all')}
                  className={`px-2 py-1 rounded text-xs flex items-center gap-1 ${
                    roleFilter === 'flowerist' ? 'bg-pink-600 text-white' : 'bg-purple-600 text-white'
                  }`}
                >
                  {roleFilter === 'flowerist' ? <Flower2 className="w-3 h-3" /> : <Bike className="w-3 h-3" />}
                  {roleFilter === 'flowerist' ? 'Çiçekçiler' : 'Kuryeler'}
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>

          {/* Conversations */}
          <div className="flex-1 overflow-y-auto">
            {filteredConversations.length === 0 ? (
              <div className="p-8 text-center">
                <MessageSquare className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                <p className="text-slate-400">
                  {searchTerm || roleFilter !== 'all' ? 'Sonuç bulunamadı' : 'Henüz konuşma yok'}
                </p>
              </div>
            ) : (
              filteredConversations.map((conv) => {
                const participant = conv.participants.find(p => p.id !== adminId);
                if (!participant) return null;

                const userDetails = getUserDetails(participant.id);
                const unreadCount = conv.unreadCounts?.[adminId] || 0;
                const isSelected = selectedConversation === conv.id;

                return (
                  <button
                    key={conv.id}
                    onClick={() => {
                      setSelectedConversation(conv.id);
                      if (isMobile) setShowConversationList(false);
                    }}
                    className={`w-full p-4 border-b border-slate-700 hover:bg-slate-700 transition-colors text-left ${
                      isSelected ? 'bg-slate-700' : ''
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {/* Avatar */}
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                        participant.role === 'flowerist'
                          ? 'bg-gradient-to-br from-pink-500 to-rose-500'
                          : 'bg-gradient-to-br from-purple-500 to-indigo-500'
                      }`}>
                        {participant.role === 'flowerist' ? (
                          <Flower2 className="w-6 h-6 text-white" />
                        ) : (
                          <Bike className="w-6 h-6 text-white" />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-white truncate">
                              {participant.name}
                            </span>
                            <span className={`px-2 py-0.5 rounded text-xs ${
                              participant.role === 'flowerist'
                                ? 'bg-pink-900 text-pink-200'
                                : 'bg-purple-900 text-purple-200'
                            }`}>
                              {participant.role === 'flowerist' ? 'Çiçekçi' : 'Kurye'}
                            </span>
                          </div>
                          {unreadCount > 0 && (
                            <span className="bg-blue-600 text-white text-xs px-2 py-1 rounded-full">
                              {unreadCount}
                            </span>
                          )}
                        </div>

                        {userDetails && (
                          <div className="text-xs text-slate-400 mb-1">
                            {userDetails.email && (
                              <div className="flex items-center gap-1">
                                <Mail className="w-3 h-3" />
                                {userDetails.email}
                              </div>
                            )}
                          </div>
                        )}

                        {conv.lastMessage && (
                          <div className="flex items-center justify-between">
                            <p className="text-sm text-slate-400 truncate">
                              {conv.lastMessage.content}
                            </p>
                            <span className="text-xs text-slate-500 ml-2">
                              {new Date(conv.lastMessage.createdAt).toLocaleTimeString('tr-TR', {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Chat Area */}
      {(!isMobile || !showConversationList) && (
        <div className="flex-1 flex flex-col bg-slate-900">
          {selectedConversation && otherParticipant ? (
            <>
              {/* Chat Header */}
              <div className="p-4 border-b border-slate-700 bg-slate-800">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {isMobile && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setShowConversationList(true)}
                        className="text-slate-300"
                      >
                        <ArrowLeft className="w-5 h-5" />
                      </Button>
                    )}
                    
                    {/* Avatar */}
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                      otherParticipant.role === 'flowerist'
                        ? 'bg-gradient-to-br from-pink-500 to-rose-500'
                        : 'bg-gradient-to-br from-purple-500 to-indigo-500'
                    }`}>
                      {otherParticipant.role === 'flowerist' ? (
                        <Flower2 className="w-6 h-6 text-white" />
                      ) : (
                        <Bike className="w-6 h-6 text-white" />
                      )}
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-white">{otherParticipant.name}</h3>
                        <span className={`px-2 py-0.5 rounded text-xs ${
                          otherParticipant.role === 'flowerist'
                            ? 'bg-pink-900 text-pink-200'
                            : 'bg-purple-900 text-purple-200'
                        }`}>
                          {otherParticipant.role === 'flowerist' ? 'Çiçekçi' : 'Kurye'}
                        </span>
                      </div>
                      {otherUserDetails && (
                        <div className="text-xs text-slate-400 mt-1 space-y-0.5">
                          {otherUserDetails.email && (
                            <div className="flex items-center gap-1">
                              <Mail className="w-3 h-3" />
                              {otherUserDetails.email}
                            </div>
                          )}
                          {otherUserDetails.phone && (
                            <div className="flex items-center gap-1">
                              <Phone className="w-3 h-3" />
                              {otherUserDetails.phone}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={handleEndChat}
                  >
                    Sohbeti Sonlandır
                  </Button>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map((message) => {
                  const isAdmin = message.senderId === adminId;
                  
                  return (
                    <div
                      key={message.id}
                      className={`flex ${isAdmin ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`max-w-[70%] ${isAdmin ? 'bg-blue-600' : 'bg-slate-700'} rounded-lg p-3`}>
                        {message.type === 'image' && message.attachments?.[0] && (
                          <img
                            src={message.attachments[0].url}
                            alt="Görsel"
                            className="rounded-lg mb-2 max-w-full"
                          />
                        )}
                        <p className="text-white text-sm">{message.content}</p>
                        <div className="flex items-center justify-end gap-1 mt-1">
                          <span className="text-xs text-white/70">
                            {new Date(message.createdAt).toLocaleTimeString('tr-TR', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                          {isAdmin && (
                            <span className="text-xs text-white/70">
                              {message.isRead ? '✓✓' : '✓'}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Image Preview */}
              {imagePreview && (
                <div className="p-4 border-t border-slate-700 bg-slate-800">
                  <div className="relative inline-block">
                    <img
                      src={imagePreview}
                      alt="Önizleme"
                      className="max-h-32 rounded-lg"
                    />
                    <button
                      onClick={() => {
                        setImagePreview(null);
                        setSelectedImage(null);
                      }}
                      className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full p-1"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* Input */}
              <div className="p-4 border-t border-slate-700 bg-slate-800">
                <div className="flex gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageSelect}
                    className="hidden"
                  />
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => fileInputRef.current?.click()}
                    className="text-slate-300"
                  >
                    <ImageIcon className="w-5 h-5" />
                  </Button>
                  <Input
                    placeholder="Mesaj yazın..."
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                    className="flex-1 bg-slate-700 border-slate-600 text-white"
                  />
                  <Button
                    onClick={handleSendMessage}
                    disabled={!messageInput.trim() && !selectedImage}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    <Send className="w-5 h-5" />
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <MessageSquare className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                <p className="text-slate-400">Bir konuşma seçin</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* New Chat Modal */}
      {showNewChatModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-2xl bg-slate-800 border-slate-700 max-h-[80vh] flex flex-col">
            <CardHeader className="border-b border-slate-700">
              <div className="flex items-center justify-between">
                <CardTitle className="text-white">Yeni Sohbet</CardTitle>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setShowNewChatModal(false);
                    setSelectedUser(null);
                    setUserSearchTerm('');
                    setRoleFilter('all');
                  }}
                  className="text-slate-300"
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-4 flex-1 overflow-hidden flex flex-col">
              {/* Search */}
              <div className="relative mb-4">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  placeholder="Ad, email veya telefon ara..."
                  value={userSearchTerm}
                  onChange={(e) => setUserSearchTerm(e.target.value)}
                  className="pl-10 bg-slate-700 border-slate-600 text-white"
                />
              </div>

              {/* Role Filter Buttons */}
              <div className="flex gap-2 mb-4">
                <Button
                  size="sm"
                  variant={roleFilter === 'all' ? 'default' : 'ghost'}
                  onClick={() => setRoleFilter('all')}
                  className={roleFilter === 'all' ? 'bg-blue-600' : 'text-slate-300'}
                >
                  Tümü
                </Button>
                <Button
                  size="sm"
                  variant={roleFilter === 'flowerist' ? 'default' : 'ghost'}
                  onClick={() => setRoleFilter('flowerist')}
                  className={roleFilter === 'flowerist' ? 'bg-pink-600' : 'text-slate-300'}
                >
                  <Flower2 className="w-4 h-4 mr-1" />
                  Çiçekçi
                </Button>
                <Button
                  size="sm"
                  variant={roleFilter === 'courier' ? 'default' : 'ghost'}
                  onClick={() => setRoleFilter('courier')}
                  className={roleFilter === 'courier' ? 'bg-purple-600' : 'text-slate-300'}
                >
                  <Bike className="w-4 h-4 mr-1" />
                  Kurye
                </Button>
              </div>

              {/* Users List */}
              <div className="flex-1 overflow-y-auto space-y-2">
                {filteredUsers.length === 0 ? (
                  <p className="text-center text-slate-400 py-8">Kullanıcı bulunamadı</p>
                ) : (
                  filteredUsers.map((user) => (
                    <button
                      key={user.id}
                      onClick={() => setSelectedUser(user.id)}
                      className={`w-full p-3 rounded-lg border transition-colors text-left ${
                        selectedUser === user.id
                          ? 'border-blue-500 bg-blue-900/20'
                          : 'border-slate-600 hover:border-slate-500 bg-slate-700'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        {/* Avatar */}
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          user.role === 'flowerist'
                            ? 'bg-gradient-to-br from-pink-500 to-rose-500'
                            : 'bg-gradient-to-br from-purple-500 to-indigo-500'
                        }`}>
                          {user.role === 'flowerist' ? (
                            <Flower2 className="w-5 h-5 text-white" />
                          ) : (
                            <Bike className="w-5 h-5 text-white" />
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium text-white">{user.name}</span>
                            <span className={`px-2 py-0.5 rounded text-xs ${
                              user.role === 'flowerist'
                                ? 'bg-pink-900 text-pink-200'
                                : 'bg-purple-900 text-purple-200'
                            }`}>
                              {user.role === 'flowerist' ? 'Çiçekçi' : 'Kurye'}
                            </span>
                          </div>
                          {user.email && (
                            <div className="flex items-center gap-1 text-xs text-slate-400 mb-0.5">
                              <Mail className="w-3 h-3" />
                              {user.email}
                            </div>
                          )}
                          {user.phone && (
                            <div className="flex items-center gap-1 text-xs text-slate-400">
                              <Phone className="w-3 h-3" />
                              {user.phone}
                            </div>
                          )}
                        </div>
                      </div>
                    </button>
                  ))
                )}
              </div>

              {/* Actions */}
              <div className="flex gap-2 mt-4 pt-4 border-t border-slate-700">
                <Button
                  variant="ghost"
                  onClick={() => {
                    setShowNewChatModal(false);
                    setSelectedUser(null);
                    setUserSearchTerm('');
                    setRoleFilter('all');
                  }}
                  className="flex-1 text-slate-300"
                >
                  İptal
                </Button>
                <Button
                  onClick={handleStartNewChat}
                  disabled={!selectedUser}
                  className="flex-1 bg-blue-600 hover:bg-blue-700"
                >
                  Başlat
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

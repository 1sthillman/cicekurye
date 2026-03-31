import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Send, 
  Image as ImageIcon, 
  Paperclip, 
  MapPin, 
  X,
  Check,
  CheckCheck,
  MoreVertical,
  Smile
} from 'lucide-react';
import { chatService } from '@/services/chatService';
import { showToast } from '@/components/common/ToastProvider';
import { cn } from '@/lib/utils';
import type { Message, Conversation } from '@/types/chat';

interface ChatWindowProps {
  conversationId: string;
  currentUserId: string;
  currentUserName: string;
  onClose?: () => void;
}

export function ChatWindow({
  conversationId,
  currentUserId,
  currentUserName,
  onClose,
}: ChatWindowProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [newMessage, setNewMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [filePreviews, setFilePreviews] = useState<string[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Subscribe to messages
  useEffect(() => {
    const unsubscribe = chatService.subscribeToMessages(conversationId, (msgs) => {
      setMessages(msgs);
      scrollToBottom();
    });

    return () => unsubscribe();
  }, [conversationId]);

  // Subscribe to conversation
  useEffect(() => {
    const unsubscribe = chatService.subscribeToConversation(conversationId, (conv) => {
      setConversation(conv);
      
      // Check if other user is typing
      const otherUser = conv.participants.find(p => p.id !== currentUserId);
      if (otherUser && conv.typingUsers[otherUser.id]?.isTyping) {
        setIsTyping(true);
      } else {
        setIsTyping(false);
      }
    });

    return () => unsubscribe();
  }, [conversationId, currentUserId]);

  // Mark messages as read
  useEffect(() => {
    if (messages.length > 0) {
      chatService.markAsRead(conversationId, currentUserId);
    }
  }, [messages, conversationId, currentUserId]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSend = async () => {
    if ((!newMessage.trim() && selectedFiles.length === 0) || isSending) return;

    setIsSending(true);

    try {
      const currentUser = conversation?.participants.find(p => p.id === currentUserId);
      if (!currentUser) return;

      const messageType = selectedFiles.length > 0 
        ? (selectedFiles[0].type.startsWith('image/') ? 'image' : 'file')
        : 'text';

      await chatService.sendMessage(
        conversationId,
        currentUserId,
        currentUserName,
        currentUser.role,
        newMessage.trim() || (selectedFiles.length > 0 ? `${selectedFiles[0].name} gönderdi` : ''),
        messageType,
        selectedFiles.length > 0 ? selectedFiles : undefined
      );

      setNewMessage('');
      setSelectedFiles([]);
      setFilePreviews([]);
      inputRef.current?.focus();
    } catch (error: any) {
      console.error('Send message error:', error);
      showToast.error('Mesaj gönderilemedi', error.message);
    } finally {
      setIsSending(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    // Max 3 files
    if (files.length > 3) {
      showToast.error('En fazla 3 dosya seçebilirsiniz');
      return;
    }

    // Max 1MB per file (Firebase base64 limit)
    const maxSize = 1 * 1024 * 1024;
    const oversizedFiles = files.filter(f => f.size > maxSize);
    if (oversizedFiles.length > 0) {
      showToast.error('Dosya boyutu 1MB\'dan küçük olmalıdır');
      return;
    }

    setSelectedFiles(files);

    // Create previews for images
    const previews: string[] = [];
    files.forEach(file => {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => {
          previews.push(e.target?.result as string);
          if (previews.length === files.filter(f => f.type.startsWith('image/')).length) {
            setFilePreviews(previews);
          }
        };
        reader.readAsDataURL(file);
      }
    });
  };

  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
    setFilePreviews(prev => prev.filter((_, i) => i !== index));
  };

  const handleTyping = () => {
    const currentUser = conversation?.participants.find(p => p.id === currentUserId);
    if (!currentUser) return;

    // Set typing indicator
    chatService.setTyping(conversationId, currentUserId, currentUserName, true);

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Auto-clear after 2 seconds
    typingTimeoutRef.current = setTimeout(() => {
      chatService.setTyping(conversationId, currentUserId, currentUserName, false);
    }, 2000);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const formatTime = (date: Date) => {
    const d = date instanceof Date ? date : new Date(date);
    return d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (date: Date) => {
    const d = date instanceof Date ? date : new Date(date);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (d.toDateString() === today.toDateString()) {
      return 'Bugün';
    } else if (d.toDateString() === yesterday.toDateString()) {
      return 'Dün';
    } else {
      return d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' });
    }
  };

  const otherUser = conversation?.participants.find(p => p.id !== currentUserId);

  return (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-700 bg-gradient-to-r from-emerald-50 to-green-50 dark:from-slate-800 dark:to-slate-800">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center text-white font-semibold">
              {otherUser?.name.charAt(0).toUpperCase()}
            </div>
            {/* Online indicator */}
            <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white dark:border-slate-800" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-900 dark:text-white">
              {otherUser?.name}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isTyping ? 'yazıyor...' : 'çevrimiçi'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button className="p-2 hover:bg-white/50 dark:hover:bg-slate-700 rounded-lg transition-colors">
            <MoreVertical className="w-5 h-5 text-slate-600 dark:text-slate-400" />
          </button>
          {onClose && (
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/50 dark:hover:bg-slate-700 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-slate-600 dark:text-slate-400" />
            </button>
          )}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message, index) => {
          const isOwn = message.senderId === currentUserId;
          const showDate = index === 0 || 
            formatDate(messages[index - 1].createdAt) !== formatDate(message.createdAt);

          return (
            <div key={message.id}>
              {/* Date separator */}
              {showDate && (
                <div className="flex items-center justify-center my-4">
                  <div className="px-3 py-1 bg-slate-100 dark:bg-slate-800 rounded-full text-xs text-slate-600 dark:text-slate-400">
                    {formatDate(message.createdAt)}
                  </div>
                </div>
              )}

              {/* Message */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={cn(
                  'flex',
                  isOwn ? 'justify-end' : 'justify-start'
                )}
              >
                <div
                  className={cn(
                    'max-w-[70%] rounded-2xl px-4 py-2',
                    isOwn
                      ? 'bg-gradient-to-r from-emerald-500 to-green-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white'
                  )}
                >
                  {message.isDeleted ? (
                    <p className="text-sm italic opacity-70">{message.content}</p>
                  ) : (
                    <>
                      {/* Image attachments */}
                      {message.type === 'image' && message.attachments && message.attachments.length > 0 && (
                        <div className="mb-2 space-y-2">
                          {message.attachments.map((attachment, idx) => (
                            <img
                              key={idx}
                              src={attachment.url}
                              alt={attachment.name || 'Görsel'}
                              className="rounded-lg max-w-full cursor-pointer hover:opacity-90 transition-opacity"
                              onClick={() => window.open(attachment.url, '_blank')}
                            />
                          ))}
                        </div>
                      )}

                      {/* File attachments */}
                      {message.type === 'file' && message.attachments && message.attachments.length > 0 && (
                        <div className="mb-2 space-y-2">
                          {message.attachments.map((attachment, idx) => (
                            <a
                              key={idx}
                              href={attachment.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={cn(
                                'flex items-center gap-2 p-2 rounded-lg',
                                isOwn ? 'bg-white/20' : 'bg-slate-200 dark:bg-slate-700'
                              )}
                            >
                              <Paperclip className="w-4 h-4" />
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium truncate">{attachment.name}</p>
                                <p className="text-xs opacity-70">
                                  {(attachment.size / 1024).toFixed(1)} KB
                                </p>
                              </div>
                            </a>
                          ))}
                        </div>
                      )}

                      <p className="text-sm whitespace-pre-wrap break-words">
                        {message.content}
                      </p>
                      {message.isEdited && (
                        <p className="text-xs opacity-70 mt-1">düzenlendi</p>
                      )}
                    </>
                  )}
                  
                  <div className={cn(
                    'flex items-center justify-end gap-1 mt-1',
                    isOwn ? 'text-white/70' : 'text-slate-500 dark:text-slate-400'
                  )}>
                    <span className="text-xs">{formatTime(message.createdAt)}</span>
                    {isOwn && (
                      message.isRead ? (
                        <CheckCheck className="w-3 h-3" />
                      ) : message.isDelivered ? (
                        <CheckCheck className="w-3 h-3 opacity-50" />
                      ) : (
                        <Check className="w-3 h-3 opacity-50" />
                      )
                    )}
                  </div>
                </div>
              </motion.div>
            </div>
          );
        })}

        {/* Typing indicator */}
        <AnimatePresence>
          {isTyping && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex justify-start"
            >
              <div className="bg-slate-100 dark:bg-slate-800 rounded-2xl px-4 py-3">
                <div className="flex gap-1">
                  <motion.div
                    animate={{ y: [0, -5, 0] }}
                    transition={{ duration: 0.6, repeat: Infinity, delay: 0 }}
                    className="w-2 h-2 bg-slate-400 rounded-full"
                  />
                  <motion.div
                    animate={{ y: [0, -5, 0] }}
                    transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }}
                    className="w-2 h-2 bg-slate-400 rounded-full"
                  />
                  <motion.div
                    animate={{ y: [0, -5, 0] }}
                    transition={{ duration: 0.6, repeat: Infinity, delay: 0.4 }}
                    className="w-2 h-2 bg-slate-400 rounded-full"
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
        {/* File previews */}
        {(selectedFiles.length > 0 || filePreviews.length > 0) && (
          <div className="mb-3 flex flex-wrap gap-2">
            {selectedFiles.map((file, index) => (
              <div key={index} className="relative">
                {file.type.startsWith('image/') && filePreviews[index] ? (
                  <div className="relative">
                    <img
                      src={filePreviews[index]}
                      alt={file.name}
                      className="w-20 h-20 object-cover rounded-lg"
                    />
                    <button
                      onClick={() => removeFile(index)}
                      className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ) : (
                  <div className="relative p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg">
                    <div className="flex items-center gap-2">
                      <Paperclip className="w-4 h-4 text-slate-600 dark:text-slate-400" />
                      <div className="max-w-[100px]">
                        <p className="text-xs font-medium truncate">{file.name}</p>
                        <p className="text-xs text-slate-500">
                          {(file.size / 1024).toFixed(1)} KB
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => removeFile(index)}
                      className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        <div className="flex items-end gap-2">
          <div className="flex gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,application/pdf,.doc,.docx,.xls,.xlsx,.txt"
              multiple
              onChange={handleFileSelect}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors"
            >
              <ImageIcon className="w-5 h-5 text-slate-600 dark:text-slate-400" />
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors"
            >
              <Paperclip className="w-5 h-5 text-slate-600 dark:text-slate-400" />
            </button>
          </div>

          <div className="flex-1 relative">
            <textarea
              ref={inputRef}
              value={newMessage}
              onChange={(e) => {
                setNewMessage(e.target.value);
                handleTyping();
              }}
              onKeyPress={handleKeyPress}
              placeholder="Mesaj yazın..."
              rows={1}
              className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent resize-none text-slate-900 dark:text-white placeholder-slate-400"
              style={{ minHeight: '44px', maxHeight: '120px' }}
            />
          </div>

          <button
            onClick={handleSend}
            disabled={(!newMessage.trim() && selectedFiles.length === 0) || isSending}
            className="p-3 bg-gradient-to-r from-emerald-500 to-green-600 text-white rounded-xl hover:from-emerald-600 hover:to-green-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { useAuth } from '@/store';
import { ConversationsList } from '@/components/chat/ConversationsList';
import { ChatWindow } from '@/components/chat/ChatWindow';

export function MessagesPage() {
  const { user } = useAuth();
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);

  if (!user) return null;

  return (
    <div className="h-[calc(100vh-4rem)] md:h-[calc(100vh-5rem)] flex bg-white dark:bg-slate-900">
      {/* Conversations List - Hidden on mobile when chat is open */}
      <div className={`
        w-full md:w-96 border-r border-slate-200 dark:border-slate-700
        ${selectedConversationId ? 'hidden md:block' : 'block'}
      `}>
        <ConversationsList
          currentUserId={user.id}
          onSelectConversation={setSelectedConversationId}
          selectedConversationId={selectedConversationId || undefined}
        />
      </div>

      {/* Chat Window */}
      <div className={`
        flex-1
        ${selectedConversationId ? 'block' : 'hidden md:flex'}
      `}>
        {selectedConversationId ? (
          <ChatWindow
            conversationId={selectedConversationId}
            currentUserId={user.id}
            currentUserName={user.name}
            onClose={() => setSelectedConversationId(null)}
          />
        ) : (
          <div className="hidden md:flex flex-col items-center justify-center h-full bg-slate-50 dark:bg-slate-900">
            <MessageCircle className="w-20 h-20 text-slate-300 dark:text-slate-600 mb-4" />
            <p className="text-slate-600 dark:text-slate-400 text-lg">
              Bir sohbet seçin
            </p>
            <p className="text-slate-500 dark:text-slate-500 text-sm mt-2">
              Mesajlaşmaya başlamak için sol taraftan bir sohbet seçin
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

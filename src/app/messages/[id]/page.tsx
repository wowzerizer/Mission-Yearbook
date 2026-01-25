'use client';

import { useState, useEffect, useRef, use } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { getFullName, timeAgo } from '@/lib/utils';

interface Message {
  id: string;
  content: string;
  createdAt: string;
  isFromMe: boolean;
}

interface Conversation {
  id: string;
  otherProfile?: {
    id: string;
    firstName: string;
    lastName: string;
    preferredName?: string;
    photoUrl?: string;
  };
  otherUser?: {
    id: string;
    email: string;
  };
}

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function ConversationPage({ params }: PageProps) {
  const { id } = use(params);
  const { status } = useSession();
  const router = useRouter();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login?callbackUrl=/messages');
    }
  }, [status, router]);

  useEffect(() => {
    if (status === 'authenticated' && id) {
      fetchConversation();
    }
  }, [status, id]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchConversation = async () => {
    try {
      const res = await fetch(`/api/conversations/${id}`);
      if (!res.ok) {
        router.push('/messages');
        return;
      }
      const data = await res.json();
      setConversation(data.conversation);
      setMessages(data.messages || []);
    } catch (error) {
      console.error('Failed to fetch conversation:', error);
      router.push('/messages');
    } finally {
      setIsLoading(false);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || isSending) return;

    setIsSending(true);
    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conversationId: id,
          content: newMessage.trim(),
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setMessages((prev) => [...prev, data.message]);
        setNewMessage('');
      }
    } catch (error) {
      console.error('Failed to send message:', error);
    } finally {
      setIsSending(false);
    }
  };

  if (status === 'loading' || isLoading) {
    return (
      <div className="container-narrow py-8">
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
          <p className="mt-2 text-gray-500">Loading conversation...</p>
        </div>
      </div>
    );
  }

  if (!conversation) {
    return null;
  }

  const otherName = conversation.otherProfile
    ? getFullName(
        conversation.otherProfile.firstName,
        conversation.otherProfile.lastName,
        conversation.otherProfile.preferredName
      )
    : conversation.otherUser?.email || 'Unknown User';

  return (
    <div className="h-[calc(100vh-130px)] flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-3">
        <div className="container-narrow flex items-center gap-4">
          <Link href="/messages" className="text-gray-500 hover:text-gray-700">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </Link>
          <Avatar
            src={conversation.otherProfile?.photoUrl}
            name={otherName}
            size="sm"
          />
          <div className="flex-1">
            <h2 className="font-semibold text-gray-900">{otherName}</h2>
          </div>
          {conversation.otherProfile && (
            <Link
              href={`/profile/${conversation.otherProfile.id}`}
              className="text-primary-500 hover:text-primary-600 text-sm"
            >
              View Profile
            </Link>
          )}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto bg-gray-50">
        <div className="container-narrow py-4 space-y-4">
          {messages.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <p>No messages yet. Start the conversation!</p>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.isFromMe ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`${
                    msg.isFromMe ? 'message-sent' : 'message-received'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                  <p
                    className={`text-xs mt-1 ${
                      msg.isFromMe ? 'text-primary-100' : 'text-gray-400'
                    }`}
                  >
                    {timeAgo(msg.createdAt)}
                  </p>
                </div>
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input */}
      <div className="bg-white border-t border-gray-200 px-4 py-3">
        <form onSubmit={handleSendMessage} className="container-narrow flex gap-4">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 input"
            disabled={isSending}
          />
          <Button type="submit" disabled={!newMessage.trim() || isSending} isLoading={isSending}>
            Send
          </Button>
        </form>
      </div>
    </div>
  );
}

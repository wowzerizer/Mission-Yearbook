'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Avatar } from '@/components/ui/Avatar';
import { EmptyState } from '@/components/ui/EmptyState';
import { Button } from '@/components/ui/Button';
import { getFullName, timeAgo } from '@/lib/utils';

interface ConversationSummary {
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
  lastMessage?: {
    content: string;
    createdAt: string;
    isFromMe: boolean;
  };
  unreadCount: number;
  updatedAt: string;
}

export default function MessagesPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login?callbackUrl=/messages');
    }
  }, [status, router]);

  useEffect(() => {
    if (status === 'authenticated') {
      fetchConversations();
    }
  }, [status]);

  const fetchConversations = async () => {
    try {
      const res = await fetch('/api/conversations');
      const data = await res.json();
      setConversations(data.conversations || []);
    } catch (error) {
      console.error('Failed to fetch conversations:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (status === 'loading' || isLoading) {
    return (
      <div className="container-narrow py-8">
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
          <p className="mt-2 text-gray-500">Loading messages...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container-narrow py-8">
      <div className="page-header flex justify-between items-center">
        <div>
          <h1 className="page-title">Messages</h1>
          <p className="page-subtitle">Stay connected with your mission companions.</p>
        </div>
      </div>

      {conversations.length === 0 ? (
        <EmptyState
          icon={
            <svg
              className="h-12 w-12"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
              />
            </svg>
          }
          title="No messages yet"
          description="Find missionaries in the yearbook and start a conversation!"
          action={
            <Link href="/yearbook">
              <Button>Browse Yearbook</Button>
            </Link>
          }
        />
      ) : (
        <div className="card divide-y divide-gray-100">
          {conversations.map((conv) => {
            const name = conv.otherProfile
              ? getFullName(
                  conv.otherProfile.firstName,
                  conv.otherProfile.lastName,
                  conv.otherProfile.preferredName
                )
              : conv.otherUser?.email || 'Unknown User';

            return (
              <Link
                key={conv.id}
                href={`/messages/${conv.id}`}
                className="flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors"
              >
                <Avatar
                  src={conv.otherProfile?.photoUrl}
                  name={name}
                  size="md"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h3 className={`font-medium truncate ${conv.unreadCount > 0 ? 'text-gray-900' : 'text-gray-700'}`}>
                      {name}
                    </h3>
                    {conv.lastMessage && (
                      <span className="text-xs text-gray-500">
                        {timeAgo(conv.lastMessage.createdAt)}
                      </span>
                    )}
                  </div>
                  {conv.lastMessage && (
                    <p className={`text-sm truncate ${conv.unreadCount > 0 ? 'text-gray-900 font-medium' : 'text-gray-500'}`}>
                      {conv.lastMessage.isFromMe && <span className="text-gray-400">You: </span>}
                      {conv.lastMessage.content}
                    </p>
                  )}
                </div>
                {conv.unreadCount > 0 && (
                  <span className="flex-shrink-0 bg-primary-500 text-white text-xs font-medium px-2 py-1 rounded-full">
                    {conv.unreadCount}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

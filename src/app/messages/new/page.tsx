'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';

function NewMessageContent() {
  const { status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const toUserId = searchParams.get('to');
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login?callbackUrl=/messages');
      return;
    }

    if (status === 'authenticated' && toUserId && !isCreating) {
      createConversation();
    }
  }, [status, toUserId]);

  const createConversation = async () => {
    if (!toUserId || isCreating) return;

    setIsCreating(true);
    try {
      const res = await fetch('/api/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: toUserId }),
      });

      if (res.ok) {
        const data = await res.json();
        router.replace(`/messages/${data.conversation.id}`);
      } else {
        router.replace('/messages');
      }
    } catch (error) {
      console.error('Failed to create conversation:', error);
      router.replace('/messages');
    }
  };

  return (
    <div className="container-narrow py-8">
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
        <p className="mt-2 text-gray-500">Starting conversation...</p>
      </div>
    </div>
  );
}

export default function NewMessagePage() {
  return (
    <Suspense fallback={
      <div className="container-narrow py-8">
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
          <p className="mt-2 text-gray-500">Loading...</p>
        </div>
      </div>
    }>
      <NewMessageContent />
    </Suspense>
  );
}

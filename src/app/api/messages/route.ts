import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { db } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { conversationId, content } = body;

    if (!conversationId || !content) {
      return NextResponse.json(
        { error: 'Conversation ID and content are required' },
        { status: 400 }
      );
    }

    if (content.trim().length === 0) {
      return NextResponse.json({ error: 'Message cannot be empty' }, { status: 400 });
    }

    // Get conversation
    const conversation = db.conversations.findById(conversationId);

    if (!conversation) {
      return NextResponse.json({ error: 'Conversation not found' }, { status: 404 });
    }

    // Check if user is participant
    if (!conversation.participantIds.includes(session.user.id)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    // Get receiver ID
    const receiverId = conversation.participantIds.find((id) => id !== session.user.id);

    if (!receiverId) {
      return NextResponse.json({ error: 'Recipient not found' }, { status: 400 });
    }

    // Create message
    const message = db.messages.create({
      content: content.trim(),
      senderId: session.user.id,
      receiverId,
      conversationId,
    });

    // Update conversation timestamp
    db.conversations.update(conversationId, {});

    return NextResponse.json(
      {
        message: {
          ...message,
          isFromMe: true,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Send message error:', error);
    return NextResponse.json({ error: 'Failed to send message' }, { status: 500 });
  }
}

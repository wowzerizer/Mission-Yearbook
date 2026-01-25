import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { db } from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    const conversation = db.conversations.findById(id);

    if (!conversation) {
      return NextResponse.json({ error: 'Conversation not found' }, { status: 404 });
    }

    // Check if user is participant
    if (!conversation.participantIds.includes(session.user.id)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    // Get messages
    const messages = db.messages.findByConversationId(id);

    // Mark messages as read
    db.messages.markConversationAsRead(id, session.user.id);

    // Get other participant details
    const otherUserId = conversation.participantIds.find((pid) => pid !== session.user.id);
    const otherUser = otherUserId ? db.users.findById(otherUserId) : null;
    const otherProfile = otherUserId ? db.profiles.findByUserId(otherUserId) : null;

    return NextResponse.json({
      conversation: {
        ...conversation,
        otherUser: otherUser ? { id: otherUser.id, email: otherUser.email } : null,
        otherProfile: otherProfile
          ? {
              id: otherProfile.id,
              firstName: otherProfile.firstName,
              lastName: otherProfile.lastName,
              preferredName: otherProfile.preferredName,
              photoUrl: otherProfile.photoUrl,
            }
          : null,
      },
      messages: messages.map((m) => ({
        ...m,
        isFromMe: m.senderId === session.user.id,
      })),
    });
  } catch (error) {
    console.error('Get conversation error:', error);
    return NextResponse.json({ error: 'Failed to get conversation' }, { status: 500 });
  }
}

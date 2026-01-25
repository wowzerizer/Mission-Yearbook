import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get all conversations for this user
    const conversations = db.conversations.findByUserId(session.user.id);

    // Get details for each conversation
    const conversationsWithDetails = conversations.map((conv) => {
      // Get the other participant
      const otherUserId = conv.participantIds.find((id) => id !== session.user.id);
      const otherUser = otherUserId ? db.users.findById(otherUserId) : null;
      const otherProfile = otherUserId ? db.profiles.findByUserId(otherUserId) : null;

      // Get last message
      const messages = db.messages.findByConversationId(conv.id);
      const lastMessage = messages[messages.length - 1];

      // Count unread messages
      const unreadCount = messages.filter(
        (m) => m.receiverId === session.user.id && !m.isRead
      ).length;

      return {
        ...conv,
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
        lastMessage: lastMessage
          ? {
              content: lastMessage.content,
              createdAt: lastMessage.createdAt,
              isFromMe: lastMessage.senderId === session.user.id,
            }
          : null,
        unreadCount,
      };
    });

    // Sort by last message date (most recent first)
    conversationsWithDetails.sort((a, b) => {
      const dateA = a.lastMessage?.createdAt || a.createdAt;
      const dateB = b.lastMessage?.createdAt || b.createdAt;
      return new Date(dateB).getTime() - new Date(dateA).getTime();
    });

    return NextResponse.json({ conversations: conversationsWithDetails });
  } catch (error) {
    console.error('Get conversations error:', error);
    return NextResponse.json({ error: 'Failed to get conversations' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { userId } = body;

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    if (userId === session.user.id) {
      return NextResponse.json({ error: 'Cannot message yourself' }, { status: 400 });
    }

    // Check if other user exists
    const otherUser = db.users.findById(userId);
    if (!otherUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Check if conversation already exists
    let conversation = db.conversations.findByParticipants(session.user.id, userId);

    if (!conversation) {
      conversation = db.conversations.create([session.user.id, userId]);
    }

    return NextResponse.json({ conversation });
  } catch (error) {
    console.error('Create conversation error:', error);
    return NextResponse.json({ error: 'Failed to create conversation' }, { status: 500 });
  }
}

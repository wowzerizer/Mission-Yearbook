import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { join } from 'path';

const DATA_DIR = join(process.cwd(), 'data');

// Ensure data directory exists
if (!existsSync(DATA_DIR)) {
  mkdirSync(DATA_DIR, { recursive: true });
}

function getFilePath(collection: string): string {
  return join(DATA_DIR, `${collection}.json`);
}

function readCollection<T>(collection: string): T[] {
  const filePath = getFilePath(collection);
  if (!existsSync(filePath)) {
    return [];
  }
  try {
    const data = readFileSync(filePath, 'utf-8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}

function writeCollection<T>(collection: string, data: T[]): void {
  const filePath = getFilePath(collection);
  writeFileSync(filePath, JSON.stringify(data, null, 2));
}

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

// Types
export interface User {
  id: string;
  email: string;
  password: string;
  createdAt: string;
  updatedAt: string;
}

export interface Profile {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  maidenName?: string;
  preferredName?: string;
  photoUrl?: string;
  bio?: string;
  missionId?: string;
  startDate?: string;
  endDate?: string;
  currentCity?: string;
  currentState?: string;
  currentCountry?: string;
  linkedIn?: string;
  facebook?: string;
  instagram?: string;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Mission {
  id: string;
  name: string;
  country: string;
  language?: string;
  createdAt: string;
}

export interface MissionArea {
  id: string;
  name: string;
  city?: string;
  region?: string;
  missionId: string;
  createdAt: string;
}

export interface ServiceArea {
  id: string;
  profileId: string;
  missionAreaId: string;
  startDate?: string;
  endDate?: string;
  position?: string;
  createdAt: string;
}

export interface Conversation {
  id: string;
  participantIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  id: string;
  content: string;
  senderId: string;
  receiverId: string;
  conversationId: string;
  isRead: boolean;
  createdAt: string;
}

// Database operations
export const db = {
  // Users
  users: {
    findAll: (): User[] => readCollection<User>('users'),
    findById: (id: string): User | undefined =>
      readCollection<User>('users').find(u => u.id === id),
    findByEmail: (email: string): User | undefined =>
      readCollection<User>('users').find(u => u.email.toLowerCase() === email.toLowerCase()),
    create: (data: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): User => {
      const users = readCollection<User>('users');
      const newUser: User = {
        ...data,
        id: generateId(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      users.push(newUser);
      writeCollection('users', users);
      return newUser;
    },
    update: (id: string, data: Partial<User>): User | undefined => {
      const users = readCollection<User>('users');
      const index = users.findIndex(u => u.id === id);
      if (index === -1) return undefined;
      users[index] = { ...users[index], ...data, updatedAt: new Date().toISOString() };
      writeCollection('users', users);
      return users[index];
    },
  },

  // Profiles
  profiles: {
    findAll: (): Profile[] => readCollection<Profile>('profiles'),
    findById: (id: string): Profile | undefined =>
      readCollection<Profile>('profiles').find(p => p.id === id),
    findByUserId: (userId: string): Profile | undefined =>
      readCollection<Profile>('profiles').find(p => p.userId === userId),
    findByMissionId: (missionId: string): Profile[] =>
      readCollection<Profile>('profiles').filter(p => p.missionId === missionId && p.isPublic),
    findPublic: (): Profile[] =>
      readCollection<Profile>('profiles').filter(p => p.isPublic),
    create: (data: Omit<Profile, 'id' | 'createdAt' | 'updatedAt'>): Profile => {
      const profiles = readCollection<Profile>('profiles');
      const newProfile: Profile = {
        ...data,
        id: generateId(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      profiles.push(newProfile);
      writeCollection('profiles', profiles);
      return newProfile;
    },
    update: (id: string, data: Partial<Profile>): Profile | undefined => {
      const profiles = readCollection<Profile>('profiles');
      const index = profiles.findIndex(p => p.id === id);
      if (index === -1) return undefined;
      profiles[index] = { ...profiles[index], ...data, updatedAt: new Date().toISOString() };
      writeCollection('profiles', profiles);
      return profiles[index];
    },
    delete: (id: string): boolean => {
      const profiles = readCollection<Profile>('profiles');
      const index = profiles.findIndex(p => p.id === id);
      if (index === -1) return false;
      profiles.splice(index, 1);
      writeCollection('profiles', profiles);
      return true;
    },
  },

  // Missions
  missions: {
    findAll: (): Mission[] => readCollection<Mission>('missions'),
    findById: (id: string): Mission | undefined =>
      readCollection<Mission>('missions').find(m => m.id === id),
    findByName: (name: string): Mission | undefined =>
      readCollection<Mission>('missions').find(m => m.name.toLowerCase() === name.toLowerCase()),
    create: (data: Omit<Mission, 'id' | 'createdAt'>): Mission => {
      const missions = readCollection<Mission>('missions');
      const newMission: Mission = {
        ...data,
        id: generateId(),
        createdAt: new Date().toISOString(),
      };
      missions.push(newMission);
      writeCollection('missions', missions);
      return newMission;
    },
    update: (id: string, data: Partial<Mission>): Mission | undefined => {
      const missions = readCollection<Mission>('missions');
      const index = missions.findIndex(m => m.id === id);
      if (index === -1) return undefined;
      missions[index] = { ...missions[index], ...data };
      writeCollection('missions', missions);
      return missions[index];
    },
  },

  // Mission Areas
  missionAreas: {
    findAll: (): MissionArea[] => readCollection<MissionArea>('missionAreas'),
    findById: (id: string): MissionArea | undefined =>
      readCollection<MissionArea>('missionAreas').find(a => a.id === id),
    findByMissionId: (missionId: string): MissionArea[] =>
      readCollection<MissionArea>('missionAreas').filter(a => a.missionId === missionId),
    create: (data: Omit<MissionArea, 'id' | 'createdAt'>): MissionArea => {
      const areas = readCollection<MissionArea>('missionAreas');
      const newArea: MissionArea = {
        ...data,
        id: generateId(),
        createdAt: new Date().toISOString(),
      };
      areas.push(newArea);
      writeCollection('missionAreas', areas);
      return newArea;
    },
  },

  // Service Areas
  serviceAreas: {
    findAll: (): ServiceArea[] => readCollection<ServiceArea>('serviceAreas'),
    findByProfileId: (profileId: string): ServiceArea[] =>
      readCollection<ServiceArea>('serviceAreas').filter(s => s.profileId === profileId),
    findByMissionAreaId: (missionAreaId: string): ServiceArea[] =>
      readCollection<ServiceArea>('serviceAreas').filter(s => s.missionAreaId === missionAreaId),
    create: (data: Omit<ServiceArea, 'id' | 'createdAt'>): ServiceArea => {
      const areas = readCollection<ServiceArea>('serviceAreas');
      const newArea: ServiceArea = {
        ...data,
        id: generateId(),
        createdAt: new Date().toISOString(),
      };
      areas.push(newArea);
      writeCollection('serviceAreas', areas);
      return newArea;
    },
    delete: (id: string): boolean => {
      const areas = readCollection<ServiceArea>('serviceAreas');
      const index = areas.findIndex(a => a.id === id);
      if (index === -1) return false;
      areas.splice(index, 1);
      writeCollection('serviceAreas', areas);
      return true;
    },
    deleteByProfileId: (profileId: string): void => {
      const areas = readCollection<ServiceArea>('serviceAreas');
      const filtered = areas.filter(a => a.profileId !== profileId);
      writeCollection('serviceAreas', filtered);
    },
  },

  // Conversations
  conversations: {
    findAll: (): Conversation[] => readCollection<Conversation>('conversations'),
    findById: (id: string): Conversation | undefined =>
      readCollection<Conversation>('conversations').find(c => c.id === id),
    findByParticipants: (userId1: string, userId2: string): Conversation | undefined =>
      readCollection<Conversation>('conversations').find(c =>
        c.participantIds.includes(userId1) && c.participantIds.includes(userId2)
      ),
    findByUserId: (userId: string): Conversation[] =>
      readCollection<Conversation>('conversations').filter(c => c.participantIds.includes(userId)),
    create: (participantIds: string[]): Conversation => {
      const conversations = readCollection<Conversation>('conversations');
      const newConversation: Conversation = {
        id: generateId(),
        participantIds,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      conversations.push(newConversation);
      writeCollection('conversations', conversations);
      return newConversation;
    },
    update: (id: string, data: Partial<Conversation>): Conversation | undefined => {
      const conversations = readCollection<Conversation>('conversations');
      const index = conversations.findIndex(c => c.id === id);
      if (index === -1) return undefined;
      conversations[index] = { ...conversations[index], ...data, updatedAt: new Date().toISOString() };
      writeCollection('conversations', conversations);
      return conversations[index];
    },
  },

  // Messages
  messages: {
    findAll: (): Message[] => readCollection<Message>('messages'),
    findById: (id: string): Message | undefined =>
      readCollection<Message>('messages').find(m => m.id === id),
    findByConversationId: (conversationId: string): Message[] =>
      readCollection<Message>('messages')
        .filter(m => m.conversationId === conversationId)
        .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()),
    findUnreadByUserId: (userId: string): Message[] =>
      readCollection<Message>('messages').filter(m => m.receiverId === userId && !m.isRead),
    create: (data: Omit<Message, 'id' | 'isRead' | 'createdAt'>): Message => {
      const messages = readCollection<Message>('messages');
      const newMessage: Message = {
        ...data,
        id: generateId(),
        isRead: false,
        createdAt: new Date().toISOString(),
      };
      messages.push(newMessage);
      writeCollection('messages', messages);
      return newMessage;
    },
    markAsRead: (id: string): Message | undefined => {
      const messages = readCollection<Message>('messages');
      const index = messages.findIndex(m => m.id === id);
      if (index === -1) return undefined;
      messages[index].isRead = true;
      writeCollection('messages', messages);
      return messages[index];
    },
    markConversationAsRead: (conversationId: string, userId: string): void => {
      const messages = readCollection<Message>('messages');
      messages.forEach(m => {
        if (m.conversationId === conversationId && m.receiverId === userId) {
          m.isRead = true;
        }
      });
      writeCollection('messages', messages);
    },
  },
};

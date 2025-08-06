import type { Message, ChatSession, WebSocketMessage, TypingIndicator } from '../../types';
import { mockUsers, getUserById } from './users';
import { mockLawyers, getLawyerById } from './lawyers';
import { mockConsultations } from './consultations';

export const mockMessages: Message[] = [
  // Messages for consultation-1 (John Doe & Alexandra Smith)
  {
    id: 'msg-1',
    consultationId: 'consultation-1',
    senderId: 'user-1',
    senderType: 'user',
    content: 'Hello, I need help with a corporate merger. Can you guide me through the process?',
    messageType: 'text',
    isEncrypted: true,
    createdAt: '2024-05-10T15:00:00Z'
  },
  {
    id: 'msg-2',
    consultationId: 'consultation-1',
    senderId: 'lawyer-1',
    senderType: 'lawyer',
    content: 'Hello John! I\'d be happy to help you with your corporate merger. Let me start by understanding the structure of both companies involved.',
    messageType: 'text',
    isEncrypted: true,
    readAt: '2024-05-10T15:05:00Z',
    createdAt: '2024-05-10T15:02:00Z'
  },
  {
    id: 'msg-3',
    consultationId: 'consultation-1',
    senderId: 'user-1',
    senderType: 'user',
    content: 'I\'ve attached the company documents for both entities.',
    messageType: 'file',
    fileUrl: 'https://storage.legalmatch.co.za/documents/company-docs-merger.pdf',
    fileName: 'company-docs-merger.pdf',
    fileSize: 2048576,
    isEncrypted: true,
    readAt: '2024-05-10T15:10:00Z',
    createdAt: '2024-05-10T15:08:00Z'
  },
  {
    id: 'msg-4',
    consultationId: 'consultation-1',
    senderId: 'lawyer-1',
    senderType: 'lawyer',
    content: 'Thank you for the documents. I\'ve reviewed them and have some initial questions. Let\'s schedule our consultation to discuss the regulatory requirements and timeline.',
    messageType: 'text',
    isEncrypted: true,
    readAt: '2024-05-10T15:15:00Z',
    createdAt: '2024-05-10T15:12:00Z'
  },
  {
    id: 'msg-5',
    consultationId: 'consultation-1',
    senderId: 'lawyer-1',
    senderType: 'lawyer',
    content: 'Consultation has been scheduled for May 15th at 10:00 AM.',
    messageType: 'system',
    isEncrypted: false,
    createdAt: '2024-05-10T15:15:00Z'
  },

  // Messages for consultation-2 (Sarah Johnson & Thabo Mthembu)
  {
    id: 'msg-6',
    consultationId: 'consultation-2',
    senderId: 'user-2',
    senderType: 'user',
    content: 'I need urgent help with criminal charges that have been filed against me.',
    messageType: 'text',
    isEncrypted: true,
    createdAt: '2024-05-18T10:00:00Z'
  },
  {
    id: 'msg-7',
    consultationId: 'consultation-2',
    senderId: 'lawyer-2',
    senderType: 'lawyer',
    content: 'I understand this is a stressful situation. I\'m here to help. Can you tell me more about the charges and when you were notified?',
    messageType: 'text',
    isEncrypted: true,
    readAt: '2024-05-18T10:05:00Z',
    createdAt: '2024-05-18T10:02:00Z'
  },
  {
    id: 'msg-8',
    consultationId: 'consultation-2',
    senderId: 'user-2',
    senderType: 'user',
    content: 'I received the summons yesterday. The charges relate to a business dispute that escalated.',
    messageType: 'text',
    isEncrypted: true,
    readAt: '2024-05-18T10:10:00Z',
    createdAt: '2024-05-18T10:07:00Z'
  },
  {
    id: 'msg-9',
    consultationId: 'consultation-2',
    senderId: 'lawyer-2',
    senderType: 'lawyer',
    content: 'Please send me a copy of the summons and any related documents. We need to act quickly to prepare your defense.',
    messageType: 'text',
    isEncrypted: true,
    readAt: '2024-05-18T10:15:00Z',
    createdAt: '2024-05-18T10:12:00Z'
  },
  {
    id: 'msg-10',
    consultationId: 'consultation-2',
    senderId: 'user-2',
    senderType: 'user',
    content: 'Here is the summons document.',
    messageType: 'file',
    fileUrl: 'https://storage.legalmatch.co.za/documents/summons-sarah-johnson.pdf',
    fileName: 'summons-document.pdf',
    fileSize: 1024768,
    isEncrypted: true,
    readAt: '2024-05-18T10:20:00Z',
    createdAt: '2024-05-18T10:18:00Z'
  },

  // Messages for consultation-3 (Michael Brown & Priya Patel)
  {
    id: 'msg-11',
    consultationId: 'consultation-3',
    senderId: 'user-3',
    senderType: 'user',
    content: 'I need help with a custody arrangement for my children after divorce.',
    messageType: 'text',
    isEncrypted: true,
    createdAt: '2024-05-22T17:00:00Z'
  },
  {
    id: 'msg-12',
    consultationId: 'consultation-3',
    senderId: 'lawyer-3',
    senderType: 'lawyer',
    content: 'I understand how important this is for you and your children. Family law can be complex, but I\'m here to help you navigate this process.',
    messageType: 'text',
    isEncrypted: true,
    readAt: '2024-05-22T17:05:00Z',
    createdAt: '2024-05-22T17:02:00Z'
  },
  {
    id: 'msg-13',
    consultationId: 'consultation-3',
    senderId: 'user-3',
    senderType: 'user',
    content: 'What documents will I need to prepare for the custody hearing?',
    messageType: 'text',
    isEncrypted: true,
    readAt: '2024-05-22T17:10:00Z',
    createdAt: '2024-05-22T17:07:00Z'
  },
  {
    id: 'msg-14',
    consultationId: 'consultation-3',
    senderId: 'lawyer-3',
    senderType: 'lawyer',
    content: 'We\'ll need financial statements, proof of accommodation, character references, and a proposed parenting plan. I\'ll provide you with a detailed checklist during our consultation.',
    messageType: 'text',
    isEncrypted: true,
    readAt: '2024-05-22T17:15:00Z',
    createdAt: '2024-05-22T17:12:00Z'
  },

  // Messages for consultation-5 (David Taylor & Fatima Hassan) - In Progress
  {
    id: 'msg-15',
    consultationId: 'consultation-5',
    senderId: 'user-5',
    senderType: 'user',
    content: 'I was injured in a car accident and need to understand my legal options.',
    messageType: 'text',
    isEncrypted: true,
    createdAt: '2024-05-27T14:00:00Z'
  },
  {
    id: 'msg-16',
    consultationId: 'consultation-5',
    senderId: 'lawyer-5',
    senderType: 'lawyer',
    content: 'I\'m sorry to hear about your accident. Personal injury cases can be complex, but I\'m here to help you get the compensation you deserve.',
    messageType: 'text',
    isEncrypted: true,
    readAt: '2024-05-27T14:05:00Z',
    createdAt: '2024-05-27T14:02:00Z'
  },
  {
    id: 'msg-17',
    consultationId: 'consultation-5',
    senderId: 'user-5',
    senderType: 'user',
    content: 'The other driver was clearly at fault, but their insurance company is giving me trouble.',
    messageType: 'text',
    isEncrypted: true,
    readAt: '2024-05-27T14:10:00Z',
    createdAt: '2024-05-27T14:07:00Z'
  },
  {
    id: 'msg-18',
    consultationId: 'consultation-5',
    senderId: 'lawyer-5',
    senderType: 'lawyer',
    content: 'That\'s unfortunately common. Insurance companies often try to minimize payouts. Do you have the police report and medical records from the accident?',
    messageType: 'text',
    isEncrypted: true,
    readAt: '2024-05-27T14:15:00Z',
    createdAt: '2024-05-27T14:12:00Z'
  },
  {
    id: 'msg-19',
    consultationId: 'consultation-5',
    senderId: 'user-5',
    senderType: 'user',
    content: 'Yes, I have both. Let me upload them now.',
    messageType: 'text',
    isEncrypted: true,
    createdAt: '2024-05-30T14:45:00Z'
  },
  {
    id: 'msg-20',
    consultationId: 'consultation-5',
    senderId: 'user-5',
    senderType: 'user',
    content: 'Police report and medical records attached.',
    messageType: 'file',
    fileUrl: 'https://storage.legalmatch.co.za/documents/accident-report-medical.zip',
    fileName: 'accident-documents.zip',
    fileSize: 3145728,
    isEncrypted: true,
    createdAt: '2024-05-30T14:50:00Z'
  },

  // Messages for consultation-6 (Lisa Anderson & Andrew Jones)
  {
    id: 'msg-21',
    consultationId: 'consultation-6',
    senderId: 'user-6',
    senderType: 'user',
    content: 'I believe I was wrongfully terminated from my job and need legal advice.',
    messageType: 'text',
    isEncrypted: true,
    createdAt: '2024-05-29T09:00:00Z'
  },
  {
    id: 'msg-22',
    consultationId: 'consultation-6',
    senderId: 'lawyer-6',
    senderType: 'lawyer',
    content: 'I\'m sorry to hear about your situation. Employment law can be complex, but I\'ll help you understand your rights and options.',
    messageType: 'text',
    isEncrypted: true,
    readAt: '2024-05-29T09:05:00Z',
    createdAt: '2024-05-29T09:02:00Z'
  },
  {
    id: 'msg-23',
    consultationId: 'consultation-6',
    senderId: 'user-6',
    senderType: 'user',
    content: 'They said it was due to restructuring, but I suspect it\'s because I filed a complaint about workplace harassment.',
    messageType: 'text',
    isEncrypted: true,
    readAt: '2024-05-29T09:10:00Z',
    createdAt: '2024-05-29T09:07:00Z'
  },
  {
    id: 'msg-24',
    consultationId: 'consultation-6',
    senderId: 'lawyer-6',
    senderType: 'lawyer',
    content: 'That could constitute retaliation, which is illegal. Do you have documentation of your harassment complaint and the termination notice?',
    messageType: 'text',
    isEncrypted: true,
    readAt: '2024-05-29T09:15:00Z',
    createdAt: '2024-05-29T09:12:00Z'
  }
];

export const mockChatSessions: ChatSession[] = [
  {
    id: 'chat-1',
    consultationId: 'consultation-1',
    participants: {
      user: getUserById('user-1')!,
      lawyer: getLawyerById('lawyer-1')!
    },
    lastMessage: mockMessages.find(msg => msg.id === 'msg-5'),
    unreadCount: 0,
    isActive: false,
    createdAt: '2024-05-10T15:00:00Z',
    updatedAt: '2024-05-15T11:00:00Z'
  },
  {
    id: 'chat-2',
    consultationId: 'consultation-2',
    participants: {
      user: getUserById('user-2')!,
      lawyer: getLawyerById('lawyer-2')!
    },
    lastMessage: mockMessages.find(msg => msg.id === 'msg-10'),
    unreadCount: 0,
    isActive: false,
    createdAt: '2024-05-18T10:00:00Z',
    updatedAt: '2024-05-20T15:15:00Z'
  },
  {
    id: 'chat-3',
    consultationId: 'consultation-3',
    participants: {
      user: getUserById('user-3')!,
      lawyer: getLawyerById('lawyer-3')!
    },
    lastMessage: mockMessages.find(msg => msg.id === 'msg-14'),
    unreadCount: 1,
    isActive: true,
    createdAt: '2024-05-22T17:00:00Z',
    updatedAt: '2024-05-22T17:15:00Z'
  },
  {
    id: 'chat-5',
    consultationId: 'consultation-5',
    participants: {
      user: getUserById('user-5')!,
      lawyer: getLawyerById('lawyer-5')!
    },
    lastMessage: mockMessages.find(msg => msg.id === 'msg-20'),
    unreadCount: 2,
    isActive: true,
    createdAt: '2024-05-27T14:00:00Z',
    updatedAt: '2024-05-30T14:50:00Z'
  },
  {
    id: 'chat-6',
    consultationId: 'consultation-6',
    participants: {
      user: getUserById('user-6')!,
      lawyer: getLawyerById('lawyer-6')!
    },
    lastMessage: mockMessages.find(msg => msg.id === 'msg-24'),
    unreadCount: 3,
    isActive: true,
    createdAt: '2024-05-29T09:00:00Z',
    updatedAt: '2024-05-29T09:15:00Z'
  }
];

// Mock WebSocket messages for real-time chat
export const mockWebSocketMessages: WebSocketMessage[] = [
  {
    type: 'message',
    payload: {
      messageId: 'msg-20',
      consultationId: 'consultation-5',
      content: 'Police report and medical records attached.',
      senderId: 'user-5',
      senderType: 'user'
    },
    timestamp: '2024-05-30T14:50:00Z'
  },
  {
    type: 'typing',
    payload: {
      consultationId: 'consultation-5',
      userId: 'lawyer-5',
      isTyping: true
    },
    timestamp: '2024-05-30T14:52:00Z'
  },
  {
    type: 'user_joined',
    payload: {
      consultationId: 'consultation-3',
      userId: 'user-3',
      userName: 'Michael Brown'
    },
    timestamp: '2024-05-25T10:55:00Z'
  },
  {
    type: 'file_upload',
    payload: {
      consultationId: 'consultation-5',
      fileName: 'accident-documents.zip',
      fileSize: 3145728,
      uploadProgress: 100
    },
    timestamp: '2024-05-30T14:50:00Z'
  }
];

// Mock typing indicators
export const mockTypingIndicators: TypingIndicator[] = [
  {
    userId: 'lawyer-5',
    isTyping: true
  },
  {
    userId: 'user-3',
    isTyping: false
  }
];

// Helper functions
export const getMessagesByConsultationId = (consultationId: string): Message[] => {
  return mockMessages
    .filter(message => message.consultationId === consultationId)
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
};

export const getChatSessionByConsultationId = (consultationId: string): ChatSession | undefined => {
  return mockChatSessions.find(session => session.consultationId === consultationId);
};

export const getChatSessionsByUserId = (userId: string): ChatSession[] => {
  return mockChatSessions.filter(session => 
    session.participants.user.id === userId || session.participants.lawyer.userId === userId
  );
};

export const getActiveChatSessions = (): ChatSession[] => {
  return mockChatSessions.filter(session => session.isActive);
};

export const getUnreadMessagesCount = (userId: string): number => {
  return mockChatSessions
    .filter(session => 
      session.participants.user.id === userId || session.participants.lawyer.userId === userId
    )
    .reduce((total, session) => total + session.unreadCount, 0);
};

export const getMessageById = (messageId: string): Message | undefined => {
  return mockMessages.find(message => message.id === messageId);
};

export const getRecentMessages = (consultationId: string, limit: number = 10): Message[] => {
  return mockMessages
    .filter(message => message.consultationId === consultationId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, limit);
};

export const getFileMessages = (consultationId: string): Message[] => {
  return mockMessages.filter(message => 
    message.consultationId === consultationId && message.messageType === 'file'
  );
};
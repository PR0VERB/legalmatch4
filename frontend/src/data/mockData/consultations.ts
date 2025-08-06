import type { Consultation, TimeSlot, AvailabilitySlot, CalendarEvent, TimeSlotBooking } from '../../types';
import { mockLawyers } from './lawyers';
import { mockUsers } from './users';

export const mockConsultations: Consultation[] = [
  {
    id: 'consultation-1',
    userId: 'user-1',
    lawyerId: 'lawyer-1',
    lawyer: mockLawyers[0],
    queryId: 'query-1',
    scheduledAt: '2024-05-15T10:00:00Z',
    duration: 60,
    status: 'completed',
    meetingType: 'virtual',
    meetingLink: 'https://meet.legalmatch.co.za/room/consultation-1',
    notes: 'Discussed corporate merger documentation and regulatory compliance requirements.',
    fee: 750,
    paymentStatus: 'paid',
    createdAt: '2024-05-10T14:30:00Z',
    updatedAt: '2024-05-15T11:00:00Z'
  },
  {
    id: 'consultation-2',
    userId: 'user-2',
    lawyerId: 'lawyer-2',
    lawyer: mockLawyers[1],
    queryId: 'query-2',
    scheduledAt: '2024-05-20T14:30:00Z',
    duration: 45,
    status: 'completed',
    meetingType: 'in_person',
    notes: 'Criminal defense consultation regarding charges. Discussed defense strategy and next steps.',
    fee: 650,
    paymentStatus: 'paid',
    createdAt: '2024-05-18T09:15:00Z',
    updatedAt: '2024-05-20T15:15:00Z'
  },
  {
    id: 'consultation-3',
    userId: 'user-3',
    lawyerId: 'lawyer-3',
    lawyer: mockLawyers[2],
    queryId: 'query-3',
    scheduledAt: '2024-05-25T11:00:00Z',
    duration: 60,
    status: 'scheduled',
    meetingType: 'virtual',
    meetingLink: 'https://meet.legalmatch.co.za/room/consultation-3',
    notes: 'Family law consultation regarding custody arrangements.',
    fee: 500,
    paymentStatus: 'paid',
    createdAt: '2024-05-22T16:20:00Z',
    updatedAt: '2024-05-22T16:20:00Z'
  },
  {
    id: 'consultation-4',
    userId: 'user-4',
    lawyerId: 'lawyer-4',
    lawyer: mockLawyers[3],
    queryId: 'query-4',
    scheduledAt: '2024-05-28T09:30:00Z',
    duration: 90,
    status: 'scheduled',
    meetingType: 'in_person',
    notes: 'Real estate transaction consultation for commercial property purchase.',
    fee: 700,
    paymentStatus: 'paid',
    createdAt: '2024-05-24T11:45:00Z',
    updatedAt: '2024-05-24T11:45:00Z'
  },
  {
    id: 'consultation-5',
    userId: 'user-5',
    lawyerId: 'lawyer-5',
    lawyer: mockLawyers[4],
    queryId: 'query-5',
    scheduledAt: '2024-05-30T15:00:00Z',
    duration: 60,
    status: 'in_progress',
    meetingType: 'virtual',
    meetingLink: 'https://meet.legalmatch.co.za/room/consultation-5',
    notes: 'Personal injury case consultation - motor vehicle accident.',
    fee: 600,
    paymentStatus: 'paid',
    createdAt: '2024-05-27T13:10:00Z',
    updatedAt: '2024-05-30T15:00:00Z'
  },
  {
    id: 'consultation-6',
    userId: 'user-6',
    lawyerId: 'lawyer-6',
    lawyer: mockLawyers[5],
    queryId: 'query-6',
    scheduledAt: '2024-06-02T10:30:00Z',
    duration: 75,
    status: 'scheduled',
    meetingType: 'virtual',
    meetingLink: 'https://meet.legalmatch.co.za/room/consultation-6',
    notes: 'Employment law consultation regarding wrongful termination claim.',
    fee: 720,
    paymentStatus: 'pending',
    createdAt: '2024-05-29T08:25:00Z',
    updatedAt: '2024-05-29T08:25:00Z'
  },
  {
    id: 'consultation-7',
    userId: 'user-7',
    lawyerId: 'lawyer-7',
    lawyer: mockLawyers[6],
    queryId: 'query-7',
    scheduledAt: '2024-06-05T13:15:00Z',
    duration: 45,
    status: 'scheduled',
    meetingType: 'in_person',
    notes: 'Family law consultation regarding divorce proceedings.',
    fee: 450,
    paymentStatus: 'paid',
    createdAt: '2024-06-01T12:30:00Z',
    updatedAt: '2024-06-01T12:30:00Z'
  },
  {
    id: 'consultation-8',
    userId: 'user-8',
    lawyerId: 'lawyer-8',
    lawyer: mockLawyers[7],
    queryId: 'query-8',
    scheduledAt: '2024-05-18T16:00:00Z',
    duration: 60,
    status: 'cancelled',
    meetingType: 'virtual',
    meetingLink: 'https://meet.legalmatch.co.za/room/consultation-8',
    notes: 'Personal injury consultation - cancelled by client.',
    fee: 400,
    paymentStatus: 'refunded',
    createdAt: '2024-05-15T14:20:00Z',
    updatedAt: '2024-05-17T10:30:00Z'
  },
  {
    id: 'consultation-9',
    userId: 'user-9',
    lawyerId: 'lawyer-1',
    lawyer: mockLawyers[0],
    queryId: 'query-9',
    scheduledAt: '2024-06-08T11:30:00Z',
    duration: 120,
    status: 'scheduled',
    meetingType: 'in_person',
    notes: 'Complex corporate law consultation regarding international joint venture.',
    fee: 750,
    paymentStatus: 'paid',
    createdAt: '2024-06-03T09:45:00Z',
    updatedAt: '2024-06-03T09:45:00Z'
  },
  {
    id: 'consultation-10',
    userId: 'user-10',
    lawyerId: 'lawyer-2',
    lawyer: mockLawyers[1],
    queryId: 'query-10',
    scheduledAt: '2024-06-10T14:00:00Z',
    duration: 60,
    status: 'scheduled',
    meetingType: 'virtual',
    meetingLink: 'https://meet.legalmatch.co.za/room/consultation-10',
    notes: 'Criminal law consultation regarding appeal process.',
    fee: 650,
    paymentStatus: 'pending',
    createdAt: '2024-06-05T16:15:00Z',
    updatedAt: '2024-06-05T16:15:00Z'
  }
];

// Mock availability slots for lawyers
export const mockAvailabilitySlots: AvailabilitySlot[] = [
  {
    date: '2024-05-27',
    slots: [
      { start: '09:00', end: '10:00', available: true },
      { start: '10:00', end: '11:00', available: false },
      { start: '11:00', end: '12:00', available: true },
      { start: '14:00', end: '15:00', available: true },
      { start: '15:00', end: '16:00', available: true },
      { start: '16:00', end: '17:00', available: false }
    ]
  },
  {
    date: '2024-05-28',
    slots: [
      { start: '08:30', end: '09:30', available: false },
      { start: '09:30', end: '10:30', available: true },
      { start: '10:30', end: '11:30', available: true },
      { start: '13:00', end: '14:00', available: true },
      { start: '14:00', end: '15:00', available: false },
      { start: '15:00', end: '16:00', available: true }
    ]
  },
  {
    date: '2024-05-29',
    slots: [
      { start: '09:00', end: '10:00', available: true },
      { start: '10:00', end: '11:00', available: true },
      { start: '11:00', end: '12:00', available: false },
      { start: '14:30', end: '15:30', available: true },
      { start: '15:30', end: '16:30', available: true },
      { start: '16:30', end: '17:30', available: true }
    ]
  },
  {
    date: '2024-05-30',
    slots: [
      { start: '08:00', end: '09:00', available: true },
      { start: '09:00', end: '10:00', available: false },
      { start: '10:00', end: '11:00', available: true },
      { start: '13:30', end: '14:30', available: true },
      { start: '14:30', end: '15:30', available: false },
      { start: '15:30', end: '16:30', available: true }
    ]
  }
];

// Mock calendar events for lawyer dashboard
export const mockCalendarEvents: CalendarEvent[] = [
  {
    id: 'event-1',
    title: 'Consultation with John Doe',
    start: '2024-05-27T10:00:00Z',
    end: '2024-05-27T11:00:00Z',
    type: 'consultation',
    consultationId: 'consultation-1',
    clientName: 'John Doe',
    status: 'scheduled',
    meetingLink: 'https://meet.legalmatch.co.za/room/consultation-1',
    notes: 'Corporate merger consultation'
  },
  {
    id: 'event-2',
    title: 'Available for Consultations',
    start: '2024-05-27T14:00:00Z',
    end: '2024-05-27T17:00:00Z',
    type: 'availability',
    status: 'scheduled'
  },
  {
    id: 'event-3',
    title: 'Court Appearance',
    start: '2024-05-28T09:00:00Z',
    end: '2024-05-28T12:00:00Z',
    type: 'blocked',
    status: 'scheduled',
    notes: 'High Court appearance for criminal case'
  },
  {
    id: 'event-4',
    title: 'Consultation with Sarah Johnson',
    start: '2024-05-28T14:30:00Z',
    end: '2024-05-28T15:15:00Z',
    type: 'consultation',
    consultationId: 'consultation-2',
    clientName: 'Sarah Johnson',
    status: 'scheduled',
    notes: 'Criminal defense consultation'
  },
  {
    id: 'event-5',
    title: 'Consultation with Michael Brown',
    start: '2024-05-29T11:00:00Z',
    end: '2024-05-29T12:00:00Z',
    type: 'consultation',
    consultationId: 'consultation-3',
    clientName: 'Michael Brown',
    status: 'scheduled',
    meetingLink: 'https://meet.legalmatch.co.za/room/consultation-3',
    notes: 'Family law consultation'
  }
];

// Mock time slot bookings for availability management
export const mockTimeSlotBookings: TimeSlotBooking[] = [
  {
    date: '2024-05-27',
    startTime: '10:00',
    endTime: '11:00',
    isBooked: true,
    consultationId: 'consultation-1',
    clientName: 'John Doe'
  },
  {
    date: '2024-05-27',
    startTime: '16:00',
    endTime: '17:00',
    isBooked: true,
    consultationId: 'consultation-11',
    clientName: 'Jane Smith'
  },
  {
    date: '2024-05-28',
    startTime: '08:30',
    endTime: '09:30',
    isBooked: true,
    consultationId: 'consultation-4',
    clientName: 'Emma Wilson'
  },
  {
    date: '2024-05-28',
    startTime: '14:00',
    endTime: '15:00',
    isBooked: true,
    consultationId: 'consultation-2',
    clientName: 'Sarah Johnson'
  },
  {
    date: '2024-05-29',
    startTime: '11:00',
    endTime: '12:00',
    isBooked: true,
    consultationId: 'consultation-3',
    clientName: 'Michael Brown'
  },
  {
    date: '2024-05-30',
    startTime: '09:00',
    endTime: '10:00',
    isBooked: true,
    consultationId: 'consultation-5',
    clientName: 'David Taylor'
  },
  {
    date: '2024-05-30',
    startTime: '14:30',
    endTime: '15:30',
    isBooked: true,
    consultationId: 'consultation-12',
    clientName: 'Lisa Anderson'
  }
];

// Helper functions
export const getConsultationById = (id: string): Consultation | undefined => {
  return mockConsultations.find(consultation => consultation.id === id);
};

export const getConsultationsByUserId = (userId: string): Consultation[] => {
  return mockConsultations.filter(consultation => consultation.userId === userId);
};

export const getConsultationsByLawyerId = (lawyerId: string): Consultation[] => {
  return mockConsultations.filter(consultation => consultation.lawyerId === lawyerId);
};

export const getUpcomingConsultations = (lawyerId?: string): Consultation[] => {
  const now = new Date();
  let consultations = mockConsultations.filter(consultation => {
    const scheduledDate = new Date(consultation.scheduledAt);
    return scheduledDate > now && consultation.status === 'scheduled';
  });
  
  if (lawyerId) {
    consultations = consultations.filter(consultation => consultation.lawyerId === lawyerId);
  }
  
  return consultations.sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime());
};

export const getConsultationsByStatus = (status: Consultation['status'], lawyerId?: string): Consultation[] => {
  let consultations = mockConsultations.filter(consultation => consultation.status === status);
  
  if (lawyerId) {
    consultations = consultations.filter(consultation => consultation.lawyerId === lawyerId);
  }
  
  return consultations;
};

export const getAvailabilityForDate = (date: string): AvailabilitySlot | undefined => {
  return mockAvailabilitySlots.find(slot => slot.date === date);
};

export const getCalendarEventsForLawyer = (lawyerId: string, startDate?: string, endDate?: string): CalendarEvent[] => {
  // For this mock, we'll return all events
  // In a real implementation, you'd filter by lawyer and date range
  return mockCalendarEvents;
};

export const getBookedSlotsForDate = (date: string): TimeSlotBooking[] => {
  return mockTimeSlotBookings.filter(booking => booking.date === date);
};
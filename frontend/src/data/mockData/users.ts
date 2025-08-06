import type { User } from '../../types';

export const mockUsers: User[] = [
  {
    id: 'user-1',
    email: 'john.doe@email.com',
    firstName: 'John',
    lastName: 'Doe',
    phone: '+27 82 123 4567',
    createdAt: '2024-01-15T08:30:00Z',
    updatedAt: '2024-01-15T08:30:00Z'
  },
  {
    id: 'user-2',
    email: 'sarah.johnson@email.com',
    firstName: 'Sarah',
    lastName: 'Johnson',
    phone: '+27 83 234 5678',
    createdAt: '2024-02-10T14:20:00Z',
    updatedAt: '2024-02-10T14:20:00Z'
  },
  {
    id: 'user-3',
    email: 'michael.brown@email.com',
    firstName: 'Michael',
    lastName: 'Brown',
    phone: '+27 84 345 6789',
    createdAt: '2024-02-20T10:15:00Z',
    updatedAt: '2024-02-20T10:15:00Z'
  },
  {
    id: 'user-4',
    email: 'emma.wilson@email.com',
    firstName: 'Emma',
    lastName: 'Wilson',
    phone: '+27 85 456 7890',
    createdAt: '2024-03-05T16:45:00Z',
    updatedAt: '2024-03-05T16:45:00Z'
  },
  {
    id: 'user-5',
    email: 'david.taylor@email.com',
    firstName: 'David',
    lastName: 'Taylor',
    phone: '+27 86 567 8901',
    createdAt: '2024-03-12T09:30:00Z',
    updatedAt: '2024-03-12T09:30:00Z'
  },
  {
    id: 'user-6',
    email: 'lisa.anderson@email.com',
    firstName: 'Lisa',
    lastName: 'Anderson',
    phone: '+27 87 678 9012',
    createdAt: '2024-03-18T13:20:00Z',
    updatedAt: '2024-03-18T13:20:00Z'
  },
  {
    id: 'user-7',
    email: 'james.martinez@email.com',
    firstName: 'James',
    lastName: 'Martinez',
    phone: '+27 88 789 0123',
    createdAt: '2024-04-02T11:10:00Z',
    updatedAt: '2024-04-02T11:10:00Z'
  },
  {
    id: 'user-8',
    email: 'olivia.garcia@email.com',
    firstName: 'Olivia',
    lastName: 'Garcia',
    phone: '+27 89 890 1234',
    createdAt: '2024-04-08T15:25:00Z',
    updatedAt: '2024-04-08T15:25:00Z'
  },
  {
    id: 'user-9',
    email: 'robert.lee@email.com',
    firstName: 'Robert',
    lastName: 'Lee',
    phone: '+27 82 901 2345',
    createdAt: '2024-04-15T12:40:00Z',
    updatedAt: '2024-04-15T12:40:00Z'
  },
  {
    id: 'user-10',
    email: 'sophia.clark@email.com',
    firstName: 'Sophia',
    lastName: 'Clark',
    phone: '+27 83 012 3456',
    createdAt: '2024-04-22T08:55:00Z',
    updatedAt: '2024-04-22T08:55:00Z'
  },
  // Lawyer users
  {
    id: 'lawyer-user-1',
    email: 'alexandra.smith@lawfirm.co.za',
    firstName: 'Alexandra',
    lastName: 'Smith',
    phone: '+27 11 123 4567',
    createdAt: '2023-06-01T09:00:00Z',
    updatedAt: '2024-01-15T14:30:00Z'
  },
  {
    id: 'lawyer-user-2',
    email: 'thabo.mthembu@legal.co.za',
    firstName: 'Thabo',
    lastName: 'Mthembu',
    phone: '+27 21 234 5678',
    createdAt: '2023-07-15T10:30:00Z',
    updatedAt: '2024-02-10T16:20:00Z'
  },
  {
    id: 'lawyer-user-3',
    email: 'priya.patel@attorneys.co.za',
    firstName: 'Priya',
    lastName: 'Patel',
    phone: '+27 31 345 6789',
    createdAt: '2023-08-20T11:45:00Z',
    updatedAt: '2024-03-05T12:15:00Z'
  },
  {
    id: 'lawyer-user-4',
    email: 'johan.vandermerwe@law.co.za',
    firstName: 'Johan',
    lastName: 'van der Merwe',
    phone: '+27 12 456 7890',
    createdAt: '2023-09-10T13:20:00Z',
    updatedAt: '2024-03-20T09:45:00Z'
  },
  {
    id: 'lawyer-user-5',
    email: 'fatima.hassan@legal.co.za',
    firstName: 'Fatima',
    lastName: 'Hassan',
    phone: '+27 41 567 8901',
    createdAt: '2023-10-05T15:10:00Z',
    updatedAt: '2024-04-01T11:30:00Z'
  },
  {
    id: 'lawyer-user-6',
    email: 'andrew.jones@lawgroup.co.za',
    firstName: 'Andrew',
    lastName: 'Jones',
    phone: '+27 51 678 9012',
    createdAt: '2023-11-12T08:25:00Z',
    updatedAt: '2024-04-10T14:50:00Z'
  },
  {
    id: 'lawyer-user-7',
    email: 'nomsa.dlamini@attorneys.co.za',
    firstName: 'Nomsa',
    lastName: 'Dlamini',
    phone: '+27 33 789 0123',
    createdAt: '2023-12-01T12:40:00Z',
    updatedAt: '2024-04-18T10:20:00Z'
  },
  {
    id: 'lawyer-user-8',
    email: 'ryan.oconnor@legal.co.za',
    firstName: 'Ryan',
    lastName: "O'Connor",
    phone: '+27 44 890 1234',
    createdAt: '2024-01-08T14:15:00Z',
    updatedAt: '2024-04-25T16:35:00Z'
  }
];

// Helper function to get user by ID
export const getUserById = (id: string): User | undefined => {
  return mockUsers.find(user => user.id === id);
};

// Helper function to get users by type
export const getClientUsers = (): User[] => {
  return mockUsers.filter(user => user.id.startsWith('user-'));
};

export const getLawyerUsers = (): User[] => {
  return mockUsers.filter(user => user.id.startsWith('lawyer-user-'));
};
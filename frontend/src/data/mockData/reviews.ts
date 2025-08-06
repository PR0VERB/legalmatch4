import type { Review, Dispute } from '../../types';

export const mockReviews: Review[] = [
  // Reviews for Alexandra Smith (lawyer-1)
  {
    id: 'review-1',
    userId: 'user-1',
    lawyerId: 'lawyer-1',
    consultationId: 'consultation-1',
    rating: 5,
    comment: 'Exceptional legal expertise in corporate law. Alexandra guided us through a complex merger with professionalism and attention to detail. Her knowledge of both corporate and IP law was invaluable. Highly recommend for any business legal needs.',
    isAnonymous: false,
    createdAt: '2024-05-16T10:30:00Z',
    updatedAt: '2024-05-16T10:30:00Z'
  },
  {
    id: 'review-2',
    userId: 'user-9',
    lawyerId: 'lawyer-1',
    consultationId: 'consultation-9',
    rating: 5,
    comment: 'Outstanding service for our international joint venture. Alexandra\'s expertise in corporate law and her understanding of cross-border regulations made the entire process smooth. Worth every penny.',
    isAnonymous: false,
    createdAt: '2024-06-09T14:20:00Z',
    updatedAt: '2024-06-09T14:20:00Z'
  },
  {
    id: 'review-3',
    userId: 'user-4',
    lawyerId: 'lawyer-1',
    consultationId: 'consultation-15',
    rating: 4,
    comment: 'Very knowledgeable and professional. The consultation was thorough and I received excellent advice on intellectual property matters. Response time could be slightly better, but overall excellent service.',
    isAnonymous: true,
    createdAt: '2024-04-22T16:45:00Z',
    updatedAt: '2024-04-22T16:45:00Z'
  },

  // Reviews for Thabo Mthembu (lawyer-2)
  {
    id: 'review-4',
    userId: 'user-2',
    lawyerId: 'lawyer-2',
    consultationId: 'consultation-2',
    rating: 5,
    comment: 'Thabo is an exceptional criminal defense attorney. He fought tirelessly for my case and achieved an excellent outcome. His knowledge of the legal system and dedication to his clients is remarkable. I cannot thank him enough.',
    isAnonymous: false,
    createdAt: '2024-05-21T11:15:00Z',
    updatedAt: '2024-05-21T11:15:00Z'
  },
  {
    id: 'review-5',
    userId: 'user-7',
    lawyerId: 'lawyer-2',
    consultationId: 'consultation-16',
    rating: 5,
    comment: 'Outstanding criminal lawyer who knows the system inside and out. Provided excellent representation throughout my case. His multilingual abilities were also very helpful for my family.',
    isAnonymous: true,
    createdAt: '2024-03-18T09:30:00Z',
    updatedAt: '2024-03-18T09:30:00Z'
  },
  {
    id: 'review-6',
    userId: 'user-10',
    lawyerId: 'lawyer-2',
    consultationId: 'consultation-17',
    rating: 4,
    comment: 'Very experienced in criminal law. Helped me understand the appeal process clearly. Professional and responsive, though the consultation fee is on the higher side.',
    isAnonymous: false,
    createdAt: '2024-06-12T13:45:00Z',
    updatedAt: '2024-06-12T13:45:00Z'
  },

  // Reviews for Priya Patel (lawyer-3)
  {
    id: 'review-7',
    userId: 'user-3',
    lawyerId: 'lawyer-3',
    consultationId: 'consultation-3',
    rating: 5,
    comment: 'Priya was incredibly compassionate and understanding during my difficult divorce. Her expertise in family law and cultural sensitivity made all the difference. She helped me achieve a fair custody arrangement for my children.',
    isAnonymous: false,
    createdAt: '2024-05-26T15:20:00Z',
    updatedAt: '2024-05-26T15:20:00Z'
  },
  {
    id: 'review-8',
    userId: 'user-8',
    lawyerId: 'lawyer-3',
    consultationId: 'consultation-18',
    rating: 4,
    comment: 'Excellent family lawyer who really cares about her clients. Helped me with an international adoption process. Very thorough and patient in explaining complex procedures.',
    isAnonymous: true,
    createdAt: '2024-04-15T12:10:00Z',
    updatedAt: '2024-04-15T12:10:00Z'
  },
  {
    id: 'review-9',
    userId: 'user-5',
    lawyerId: 'lawyer-3',
    consultationId: 'consultation-19',
    rating: 5,
    comment: 'Outstanding immigration lawyer. Priya helped my family with a complex visa application. Her attention to detail and knowledge of immigration law is impressive. Highly recommended.',
    isAnonymous: false,
    createdAt: '2024-02-28T10:45:00Z',
    updatedAt: '2024-02-28T10:45:00Z'
  },

  // Reviews for Johan van der Merwe (lawyer-4)
  {
    id: 'review-10',
    userId: 'user-4',
    lawyerId: 'lawyer-4',
    consultationId: 'consultation-4',
    rating: 4,
    comment: 'Very experienced in real estate law. Johan helped me with a complex commercial property purchase. His knowledge of property law and conveyancing is excellent. Professional service throughout.',
    isAnonymous: false,
    createdAt: '2024-05-29T16:30:00Z',
    updatedAt: '2024-05-29T16:30:00Z'
  },
  {
    id: 'review-11',
    userId: 'user-6',
    lawyerId: 'lawyer-4',
    consultationId: 'consultation-20',
    rating: 5,
    comment: 'Exceptional estate planning services. Johan helped me set up a comprehensive estate plan including trusts and wills. His expertise and attention to detail gave me peace of mind.',
    isAnonymous: true,
    createdAt: '2024-03-12T14:15:00Z',
    updatedAt: '2024-03-12T14:15:00Z'
  },
  {
    id: 'review-12',
    userId: 'user-1',
    lawyerId: 'lawyer-4',
    consultationId: 'consultation-21',
    rating: 4,
    comment: 'Solid real estate lawyer with extensive experience. Helped with property investment legal matters. Sometimes takes a while to respond, but the quality of work is excellent.',
    isAnonymous: false,
    createdAt: '2024-01-20T11:25:00Z',
    updatedAt: '2024-01-20T11:25:00Z'
  },

  // Reviews for Fatima Hassan (lawyer-5)
  {
    id: 'review-13',
    userId: 'user-5',
    lawyerId: 'lawyer-5',
    consultationId: 'consultation-5',
    rating: 4,
    comment: 'Fatima is a dedicated personal injury lawyer who fought hard for my case. She helped me get a fair settlement from the insurance company. Very knowledgeable about personal injury law.',
    isAnonymous: false,
    createdAt: '2024-06-02T09:40:00Z',
    updatedAt: '2024-06-02T09:40:00Z'
  },
  {
    id: 'review-14',
    userId: 'user-9',
    lawyerId: 'lawyer-5',
    consultationId: 'consultation-22',
    rating: 5,
    comment: 'Excellent personal injury attorney. Fatima handled my workplace injury case with professionalism and achieved a great outcome. Her tax law knowledge was also helpful for settlement planning.',
    isAnonymous: true,
    createdAt: '2024-04-08T13:55:00Z',
    updatedAt: '2024-04-08T13:55:00Z'
  },
  {
    id: 'review-15',
    userId: 'user-2',
    lawyerId: 'lawyer-5',
    consultationId: 'consultation-23',
    rating: 4,
    comment: 'Good personal injury lawyer with reasonable rates. Helped me understand my options after a slip and fall accident. Professional and responsive service.',
    isAnonymous: false,
    createdAt: '2024-05-05T15:20:00Z',
    updatedAt: '2024-05-05T15:20:00Z'
  },

  // Reviews for Andrew Jones (lawyer-6)
  {
    id: 'review-16',
    userId: 'user-6',
    lawyerId: 'lawyer-6',
    consultationId: 'consultation-6',
    rating: 5,
    comment: 'Andrew is an outstanding employment lawyer. He helped me with my wrongful termination case and achieved an excellent settlement. His expertise in employment law is impressive.',
    isAnonymous: false,
    createdAt: '2024-06-05T12:10:00Z',
    updatedAt: '2024-06-05T12:10:00Z'
  },
  {
    id: 'review-17',
    userId: 'user-3',
    lawyerId: 'lawyer-6',
    consultationId: 'consultation-24',
    rating: 4,
    comment: 'Very knowledgeable corporate lawyer. Andrew helped our company with employment law compliance. Professional service and good understanding of business needs.',
    isAnonymous: true,
    createdAt: '2024-03-25T10:35:00Z',
    updatedAt: '2024-03-25T10:35:00Z'
  },
  {
    id: 'review-18',
    userId: 'user-8',
    lawyerId: 'lawyer-6',
    consultationId: 'consultation-25',
    rating: 5,
    comment: 'Excellent employment lawyer with strong advocacy skills. Andrew helped me with a workplace discrimination case. His Oxford education really shows in his legal analysis.',
    isAnonymous: false,
    createdAt: '2024-02-14T16:45:00Z',
    updatedAt: '2024-02-14T16:45:00Z'
  },

  // Reviews for Nomsa Dlamini (lawyer-7)
  {
    id: 'review-19',
    userId: 'user-7',
    lawyerId: 'lawyer-7',
    consultationId: 'consultation-7',
    rating: 4,
    comment: 'Nomsa is a compassionate family lawyer who really understands the emotional aspects of divorce. She helped me through a difficult time with patience and professionalism.',
    isAnonymous: false,
    createdAt: '2024-06-07T14:25:00Z',
    updatedAt: '2024-06-07T14:25:00Z'
  },
  {
    id: 'review-20',
    userId: 'user-10',
    lawyerId: 'lawyer-7',
    consultationId: 'consultation-26',
    rating: 4,
    comment: 'Good family lawyer with affordable rates. Nomsa helped me with child support matters. Her multilingual abilities were very helpful for my family.',
    isAnonymous: true,
    createdAt: '2024-04-30T11:50:00Z',
    updatedAt: '2024-04-30T11:50:00Z'
  },
  {
    id: 'review-21',
    userId: 'user-4',
    lawyerId: 'lawyer-7',
    consultationId: 'consultation-27',
    rating: 5,
    comment: 'Excellent criminal defense representation. Nomsa fought hard for my case and achieved a great outcome. Very dedicated and passionate about justice.',
    isAnonymous: false,
    createdAt: '2024-01-15T09:15:00Z',
    updatedAt: '2024-01-15T09:15:00Z'
  },

  // Reviews for Ryan O'Connor (lawyer-8)
  {
    id: 'review-22',
    userId: 'user-1',
    lawyerId: 'lawyer-8',
    consultationId: 'consultation-28',
    rating: 4,
    comment: 'Ryan is a dynamic young lawyer with fresh perspectives. He helped me with a personal injury case and was very responsive. Good value for money.',
    isAnonymous: false,
    createdAt: '2024-05-12T13:30:00Z',
    updatedAt: '2024-05-12T13:30:00Z'
  },
  {
    id: 'review-23',
    userId: 'user-9',
    lawyerId: 'lawyer-8',
    consultationId: 'consultation-29',
    rating: 4,
    comment: 'Good real estate lawyer for residential property matters. Ryan helped me with my home purchase. Professional service and competitive rates.',
    isAnonymous: true,
    createdAt: '2024-04-18T15:40:00Z',
    updatedAt: '2024-04-18T15:40:00Z'
  },
  {
    id: 'review-24',
    userId: 'user-6',
    lawyerId: 'lawyer-8',
    consultationId: 'consultation-30',
    rating: 3,
    comment: 'Decent service for basic legal matters. Ryan is still building his experience but shows promise. Affordable rates for new lawyers.',
    isAnonymous: false,
    createdAt: '2024-03-08T12:20:00Z',
    updatedAt: '2024-03-08T12:20:00Z'
  }
];

// Mock disputes
export const mockDisputes: Dispute[] = [
  {
    id: 'dispute-1',
    userId: 'user-8',
    consultationId: 'consultation-8',
    reason: 'Service not provided',
    description: 'The lawyer cancelled the consultation at the last minute without proper notice. I had already taken time off work and travelled to the location.',
    status: 'resolved',
    resolution: 'Full refund provided and additional compensation for travel expenses. Lawyer has been reminded of proper cancellation procedures.',
    createdAt: '2024-05-18T10:30:00Z',
    updatedAt: '2024-05-20T14:45:00Z'
  },
  {
    id: 'dispute-2',
    userId: 'user-3',
    consultationId: 'consultation-31',
    reason: 'Billing discrepancy',
    description: 'I was charged for 90 minutes but the consultation only lasted 60 minutes. The lawyer seemed unprepared and spent time looking up basic information.',
    status: 'investigating',
    createdAt: '2024-06-01T16:20:00Z',
    updatedAt: '2024-06-03T09:15:00Z'
  },
  {
    id: 'dispute-3',
    userId: 'user-5',
    consultationId: 'consultation-32',
    reason: 'Quality of service',
    description: 'The legal advice provided was incorrect and led to complications in my case. I had to hire another lawyer to fix the issues.',
    status: 'open',
    createdAt: '2024-06-05T11:45:00Z',
    updatedAt: '2024-06-05T11:45:00Z'
  },
  {
    id: 'dispute-4',
    userId: 'user-7',
    consultationId: 'consultation-33',
    reason: 'Communication issues',
    description: 'The lawyer was consistently late to respond to messages and missed important deadlines that affected my case timeline.',
    status: 'closed',
    resolution: 'Lawyer has been counseled on communication standards. Client received partial refund and priority scheduling for future consultations.',
    createdAt: '2024-05-25T14:10:00Z',
    updatedAt: '2024-05-30T16:30:00Z'
  }
];

// Helper functions
export const getReviewById = (id: string): Review | undefined => {
  return mockReviews.find(review => review.id === id);
};

export const getReviewsByLawyerId = (lawyerId: string): Review[] => {
  return mockReviews.filter(review => review.lawyerId === lawyerId);
};

export const getReviewsByUserId = (userId: string): Review[] => {
  return mockReviews.filter(review => review.userId === userId);
};

export const getReviewsByConsultationId = (consultationId: string): Review[] => {
  return mockReviews.filter(review => review.consultationId === consultationId);
};

export const getReviewsByRating = (rating: number): Review[] => {
  return mockReviews.filter(review => review.rating === rating);
};

export const getAverageRatingForLawyer = (lawyerId: string): number => {
  const lawyerReviews = getReviewsByLawyerId(lawyerId);
  if (lawyerReviews.length === 0) return 0;
  
  const totalRating = lawyerReviews.reduce((sum, review) => sum + review.rating, 0);
  return Math.round((totalRating / lawyerReviews.length) * 10) / 10;
};

export const getRecentReviews = (limit: number = 10): Review[] => {
  return mockReviews
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, limit);
};

export const getHighRatedReviews = (minRating: number = 4): Review[] => {
  return mockReviews.filter(review => review.rating >= minRating);
};

export const getAnonymousReviews = (): Review[] => {
  return mockReviews.filter(review => review.isAnonymous);
};

export const getPublicReviews = (): Review[] => {
  return mockReviews.filter(review => !review.isAnonymous);
};

export const getReviewsWithComments = (): Review[] => {
  return mockReviews.filter(review => review.comment && review.comment.trim().length > 0);
};

// Dispute helper functions
export const getDisputeById = (id: string): Dispute | undefined => {
  return mockDisputes.find(dispute => dispute.id === id);
};

export const getDisputesByUserId = (userId: string): Dispute[] => {
  return mockDisputes.filter(dispute => dispute.userId === userId);
};

export const getDisputesByStatus = (status: Dispute['status']): Dispute[] => {
  return mockDisputes.filter(dispute => dispute.status === status);
};

export const getOpenDisputes = (): Dispute[] => {
  return mockDisputes.filter(dispute => dispute.status === 'open' || dispute.status === 'investigating');
};

export const getResolvedDisputes = (): Dispute[] => {
  return mockDisputes.filter(dispute => dispute.status === 'resolved' || dispute.status === 'closed');
};

export const getDisputesByConsultationId = (consultationId: string): Dispute[] => {
  return mockDisputes.filter(dispute => dispute.consultationId === consultationId);
};

// Review statistics
export const getReviewStatistics = () => {
  const totalReviews = mockReviews.length;
  const averageRating = mockReviews.reduce((sum, review) => sum + review.rating, 0) / totalReviews;
  
  const ratingDistribution = {
    5: mockReviews.filter(r => r.rating === 5).length,
    4: mockReviews.filter(r => r.rating === 4).length,
    3: mockReviews.filter(r => r.rating === 3).length,
    2: mockReviews.filter(r => r.rating === 2).length,
    1: mockReviews.filter(r => r.rating === 1).length
  };
  
  return {
    totalReviews,
    averageRating: Math.round(averageRating * 10) / 10,
    ratingDistribution,
    anonymousReviews: mockReviews.filter(r => r.isAnonymous).length,
    reviewsWithComments: mockReviews.filter(r => r.comment && r.comment.trim().length > 0).length
  };
};
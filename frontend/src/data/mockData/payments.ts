import type { Payment, PaymentIntent, EarningTransaction, PayoutRequest } from '../../types';

export const mockPayments: Payment[] = [
  // Completed payments
  {
    id: 'payment-1',
    userId: 'user-1',
    consultationId: 'consultation-1',
    amount: 750,
    currency: 'ZAR',
    status: 'completed',
    paymentMethod: 'stripe',
    paymentIntentId: 'pi_1234567890abcdef',
    transactionId: 'txn_1234567890abcdef',
    createdAt: '2024-05-10T14:45:00Z',
    updatedAt: '2024-05-10T14:47:00Z'
  },
  {
    id: 'payment-2',
    userId: 'user-2',
    consultationId: 'consultation-2',
    amount: 650,
    currency: 'ZAR',
    status: 'completed',
    paymentMethod: 'ozow',
    transactionId: 'ozow_tx_987654321',
    createdAt: '2024-05-18T09:30:00Z',
    updatedAt: '2024-05-18T09:32:00Z'
  },
  {
    id: 'payment-3',
    userId: 'user-3',
    consultationId: 'consultation-3',
    amount: 500,
    currency: 'ZAR',
    status: 'completed',
    paymentMethod: 'stripe',
    paymentIntentId: 'pi_abcdef1234567890',
    transactionId: 'txn_abcdef1234567890',
    createdAt: '2024-05-22T16:25:00Z',
    updatedAt: '2024-05-22T16:27:00Z'
  },
  {
    id: 'payment-4',
    userId: 'user-4',
    consultationId: 'consultation-4',
    amount: 700,
    currency: 'ZAR',
    status: 'completed',
    paymentMethod: 'stripe',
    paymentIntentId: 'pi_fedcba0987654321',
    transactionId: 'txn_fedcba0987654321',
    createdAt: '2024-05-24T11:50:00Z',
    updatedAt: '2024-05-24T11:52:00Z'
  },
  {
    id: 'payment-5',
    userId: 'user-5',
    consultationId: 'consultation-5',
    amount: 600,
    currency: 'ZAR',
    status: 'completed',
    paymentMethod: 'ozow',
    transactionId: 'ozow_tx_456789123',
    createdAt: '2024-05-27T13:15:00Z',
    updatedAt: '2024-05-27T13:17:00Z'
  },

  // Pending payments
  {
    id: 'payment-6',
    userId: 'user-6',
    consultationId: 'consultation-6',
    amount: 720,
    currency: 'ZAR',
    status: 'pending',
    paymentMethod: 'stripe',
    paymentIntentId: 'pi_pending123456789',
    createdAt: '2024-05-29T08:30:00Z',
    updatedAt: '2024-05-29T08:30:00Z'
  },
  {
    id: 'payment-10',
    userId: 'user-10',
    consultationId: 'consultation-10',
    amount: 650,
    currency: 'ZAR',
    status: 'pending',
    paymentMethod: 'ozow',
    createdAt: '2024-06-05T16:20:00Z',
    updatedAt: '2024-06-05T16:20:00Z'
  },

  // Processing payments
  {
    id: 'payment-11',
    userId: 'user-1',
    consultationId: 'consultation-11',
    amount: 800,
    currency: 'ZAR',
    status: 'processing',
    paymentMethod: 'stripe',
    paymentIntentId: 'pi_processing789123',
    createdAt: '2024-06-08T10:15:00Z',
    updatedAt: '2024-06-08T10:16:00Z'
  },

  // Failed payments
  {
    id: 'payment-12',
    userId: 'user-3',
    consultationId: 'consultation-12',
    amount: 550,
    currency: 'ZAR',
    status: 'failed',
    paymentMethod: 'stripe',
    paymentIntentId: 'pi_failed456789123',
    createdAt: '2024-06-01T14:20:00Z',
    updatedAt: '2024-06-01T14:22:00Z'
  },
  {
    id: 'payment-13',
    userId: 'user-7',
    consultationId: 'consultation-13',
    amount: 480,
    currency: 'ZAR',
    status: 'failed',
    paymentMethod: 'ozow',
    createdAt: '2024-06-03T11:30:00Z',
    updatedAt: '2024-06-03T11:32:00Z'
  },

  // Refunded payments
  {
    id: 'payment-8',
    userId: 'user-8',
    consultationId: 'consultation-8',
    amount: 400,
    currency: 'ZAR',
    status: 'refunded',
    paymentMethod: 'stripe',
    paymentIntentId: 'pi_refunded123456',
    transactionId: 'txn_refunded123456',
    createdAt: '2024-05-15T14:25:00Z',
    updatedAt: '2024-05-17T10:35:00Z'
  },

  // Additional completed payments for statistics
  {
    id: 'payment-14',
    userId: 'user-9',
    consultationId: 'consultation-9',
    amount: 750,
    currency: 'ZAR',
    status: 'completed',
    paymentMethod: 'stripe',
    paymentIntentId: 'pi_completed789456',
    transactionId: 'txn_completed789456',
    createdAt: '2024-06-03T09:50:00Z',
    updatedAt: '2024-06-03T09:52:00Z'
  },
  {
    id: 'payment-15',
    userId: 'user-2',
    consultationId: 'consultation-15',
    amount: 900,
    currency: 'ZAR',
    status: 'completed',
    paymentMethod: 'ozow',
    transactionId: 'ozow_tx_159753468',
    createdAt: '2024-04-20T13:40:00Z',
    updatedAt: '2024-04-20T13:42:00Z'
  },
  {
    id: 'payment-16',
    userId: 'user-4',
    consultationId: 'consultation-16',
    amount: 1200,
    currency: 'ZAR',
    status: 'completed',
    paymentMethod: 'stripe',
    paymentIntentId: 'pi_large_payment123',
    transactionId: 'txn_large_payment123',
    createdAt: '2024-03-15T16:20:00Z',
    updatedAt: '2024-03-15T16:22:00Z'
  }
];

// Mock payment intents for Stripe integration
export const mockPaymentIntents: PaymentIntent[] = [
  {
    clientSecret: 'pi_1234567890abcdef_secret_xyz123',
    amount: 750,
    currency: 'ZAR'
  },
  {
    clientSecret: 'pi_pending123456789_secret_abc456',
    amount: 720,
    currency: 'ZAR'
  },
  {
    clientSecret: 'pi_processing789123_secret_def789',
    amount: 800,
    currency: 'ZAR'
  },
  {
    clientSecret: 'pi_new_consultation_secret_ghi012',
    amount: 650,
    currency: 'ZAR'
  }
];

// Mock earning transactions for lawyers
export const mockEarningTransactions: EarningTransaction[] = [
  // Alexandra Smith's earnings
  {
    id: 'earning-1',
    consultationId: 'consultation-1',
    clientName: 'John Doe',
    amount: 750,
    fee: 112.50, // 15% platform fee
    netAmount: 637.50,
    status: 'completed',
    payoutDate: '2024-05-17T10:00:00Z',
    createdAt: '2024-05-10T14:47:00Z'
  },
  {
    id: 'earning-2',
    consultationId: 'consultation-9',
    clientName: 'Robert Lee',
    amount: 750,
    fee: 112.50,
    netAmount: 637.50,
    status: 'completed',
    payoutDate: '2024-06-10T10:00:00Z',
    createdAt: '2024-06-03T09:52:00Z'
  },
  {
    id: 'earning-3',
    consultationId: 'consultation-17',
    clientName: 'Emma Wilson',
    amount: 1200,
    fee: 180.00,
    netAmount: 1020.00,
    status: 'pending',
    createdAt: '2024-03-15T16:22:00Z'
  },

  // Thabo Mthembu's earnings
  {
    id: 'earning-4',
    consultationId: 'consultation-2',
    clientName: 'Sarah Johnson',
    amount: 650,
    fee: 97.50,
    netAmount: 552.50,
    status: 'completed',
    payoutDate: '2024-05-25T10:00:00Z',
    createdAt: '2024-05-18T09:32:00Z'
  },
  {
    id: 'earning-5',
    consultationId: 'consultation-18',
    clientName: 'Michael Brown',
    amount: 900,
    fee: 135.00,
    netAmount: 765.00,
    status: 'completed',
    payoutDate: '2024-04-27T10:00:00Z',
    createdAt: '2024-04-20T13:42:00Z'
  },

  // Priya Patel's earnings
  {
    id: 'earning-6',
    consultationId: 'consultation-3',
    clientName: 'Michael Brown',
    amount: 500,
    fee: 75.00,
    netAmount: 425.00,
    status: 'completed',
    payoutDate: '2024-05-29T10:00:00Z',
    createdAt: '2024-05-22T16:27:00Z'
  },

  // Johan van der Merwe's earnings
  {
    id: 'earning-7',
    consultationId: 'consultation-4',
    clientName: 'Emma Wilson',
    amount: 700,
    fee: 105.00,
    netAmount: 595.00,
    status: 'completed',
    payoutDate: '2024-05-31T10:00:00Z',
    createdAt: '2024-05-24T11:52:00Z'
  },

  // Fatima Hassan's earnings
  {
    id: 'earning-8',
    consultationId: 'consultation-5',
    clientName: 'David Taylor',
    amount: 600,
    fee: 90.00,
    netAmount: 510.00,
    status: 'processing',
    createdAt: '2024-05-27T13:17:00Z'
  },

  // Andrew Jones's earnings
  {
    id: 'earning-9',
    consultationId: 'consultation-6',
    clientName: 'Lisa Anderson',
    amount: 720,
    fee: 108.00,
    netAmount: 612.00,
    status: 'pending',
    createdAt: '2024-05-29T08:30:00Z'
  },

  // Nomsa Dlamini's earnings
  {
    id: 'earning-10',
    consultationId: 'consultation-7',
    clientName: 'James Martinez',
    amount: 450,
    fee: 67.50,
    netAmount: 382.50,
    status: 'pending',
    createdAt: '2024-06-01T12:35:00Z'
  }
];

// Mock payout requests
export const mockPayoutRequests: PayoutRequest[] = [
  {
    id: 'payout-1',
    lawyerId: 'lawyer-1',
    amount: 1275.00, // Combined earnings from multiple consultations
    bankDetails: {
      accountHolder: 'Alexandra Smith',
      bankName: 'Standard Bank',
      accountNumber: '12345678901',
      branchCode: '051001'
    },
    status: 'completed',
    requestedAt: '2024-05-15T09:00:00Z',
    processedAt: '2024-05-17T10:00:00Z'
  },
  {
    id: 'payout-2',
    lawyerId: 'lawyer-2',
    amount: 1317.50,
    bankDetails: {
      accountHolder: 'Thabo Mthembu',
      bankName: 'FNB',
      accountNumber: '98765432109',
      branchCode: '250655'
    },
    status: 'completed',
    requestedAt: '2024-05-22T14:30:00Z',
    processedAt: '2024-05-25T10:00:00Z'
  },
  {
    id: 'payout-3',
    lawyerId: 'lawyer-3',
    amount: 425.00,
    bankDetails: {
      accountHolder: 'Priya Patel',
      bankName: 'ABSA',
      accountNumber: '55667788990',
      branchCode: '632005'
    },
    status: 'completed',
    requestedAt: '2024-05-27T11:15:00Z',
    processedAt: '2024-05-29T10:00:00Z'
  },
  {
    id: 'payout-4',
    lawyerId: 'lawyer-4',
    amount: 595.00,
    bankDetails: {
      accountHolder: 'Johan van der Merwe',
      bankName: 'Nedbank',
      accountNumber: '11223344556',
      branchCode: '198765'
    },
    status: 'completed',
    requestedAt: '2024-05-29T16:45:00Z',
    processedAt: '2024-05-31T10:00:00Z'
  },
  {
    id: 'payout-5',
    lawyerId: 'lawyer-5',
    amount: 510.00,
    bankDetails: {
      accountHolder: 'Fatima Hassan',
      bankName: 'Standard Bank',
      accountNumber: '77889900112',
      branchCode: '051001'
    },
    status: 'processing',
    requestedAt: '2024-06-05T13:20:00Z'
  },
  {
    id: 'payout-6',
    lawyerId: 'lawyer-6',
    amount: 612.00,
    bankDetails: {
      accountHolder: 'Andrew Jones',
      bankName: 'FNB',
      accountNumber: '33445566778',
      branchCode: '250655'
    },
    status: 'pending',
    requestedAt: '2024-06-08T15:30:00Z'
  },
  {
    id: 'payout-7',
    lawyerId: 'lawyer-7',
    amount: 382.50,
    bankDetails: {
      accountHolder: 'Nomsa Dlamini',
      bankName: 'ABSA',
      accountNumber: '99887766554',
      branchCode: '632005'
    },
    status: 'failed',
    requestedAt: '2024-06-06T12:00:00Z',
    processedAt: '2024-06-07T14:30:00Z',
    failureReason: 'Invalid bank account number. Please verify and resubmit.'
  }
];

// Helper functions
export const getPaymentById = (id: string): Payment | undefined => {
  return mockPayments.find(payment => payment.id === id);
};

export const getPaymentsByUserId = (userId: string): Payment[] => {
  return mockPayments.filter(payment => payment.userId === userId);
};

export const getPaymentsByConsultationId = (consultationId: string): Payment[] => {
  return mockPayments.filter(payment => payment.consultationId === consultationId);
};

export const getPaymentsByStatus = (status: Payment['status']): Payment[] => {
  return mockPayments.filter(payment => payment.status === status);
};

export const getPaymentsByMethod = (method: Payment['paymentMethod']): Payment[] => {
  return mockPayments.filter(payment => payment.paymentMethod === method);
};

export const getCompletedPayments = (): Payment[] => {
  return mockPayments.filter(payment => payment.status === 'completed');
};

export const getPendingPayments = (): Payment[] => {
  return mockPayments.filter(payment => payment.status === 'pending');
};

export const getFailedPayments = (): Payment[] => {
  return mockPayments.filter(payment => payment.status === 'failed');
};

export const getRefundedPayments = (): Payment[] => {
  return mockPayments.filter(payment => payment.status === 'refunded');
};

export const getRecentPayments = (limit: number = 10): Payment[] => {
  return mockPayments
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, limit);
};

// Earning transaction helper functions
export const getEarningTransactionById = (id: string): EarningTransaction | undefined => {
  return mockEarningTransactions.find(earning => earning.id === id);
};

export const getEarningTransactionsByConsultationId = (consultationId: string): EarningTransaction[] => {
  return mockEarningTransactions.filter(earning => earning.consultationId === consultationId);
};

export const getEarningTransactionsByStatus = (status: EarningTransaction['status']): EarningTransaction[] => {
  return mockEarningTransactions.filter(earning => earning.status === status);
};

export const getCompletedEarnings = (): EarningTransaction[] => {
  return mockEarningTransactions.filter(earning => earning.status === 'completed');
};

export const getPendingEarnings = (): EarningTransaction[] => {
  return mockEarningTransactions.filter(earning => earning.status === 'pending');
};

// Payout request helper functions
export const getPayoutRequestById = (id: string): PayoutRequest | undefined => {
  return mockPayoutRequests.find(payout => payout.id === id);
};

export const getPayoutRequestsByLawyerId = (lawyerId: string): PayoutRequest[] => {
  return mockPayoutRequests.filter(payout => payout.lawyerId === lawyerId);
};

export const getPayoutRequestsByStatus = (status: PayoutRequest['status']): PayoutRequest[] => {
  return mockPayoutRequests.filter(payout => payout.status === status);
};

export const getCompletedPayouts = (): PayoutRequest[] => {
  return mockPayoutRequests.filter(payout => payout.status === 'completed');
};

export const getPendingPayouts = (): PayoutRequest[] => {
  return mockPayoutRequests.filter(payout => payout.status === 'pending');
};

export const getFailedPayouts = (): PayoutRequest[] => {
  return mockPayoutRequests.filter(payout => payout.status === 'failed');
};

// Payment statistics
export const getPaymentStatistics = () => {
  const totalPayments = mockPayments.length;
  const completedPayments = getCompletedPayments().length;
  const totalRevenue = getCompletedPayments().reduce((sum, payment) => sum + payment.amount, 0);
  const averagePayment = totalRevenue / completedPayments;
  
  const paymentMethodDistribution = mockPayments.reduce((acc, payment) => {
    acc[payment.paymentMethod] = (acc[payment.paymentMethod] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  const statusDistribution = mockPayments.reduce((acc, payment) => {
    acc[payment.status] = (acc[payment.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  return {
    totalPayments,
    completedPayments,
    totalRevenue,
    averagePayment: Math.round(averagePayment * 100) / 100,
    successRate: Math.round((completedPayments / totalPayments) * 100),
    paymentMethodDistribution,
    statusDistribution
  };
};

export const getEarningStatistics = () => {
  const totalEarnings = mockEarningTransactions.length;
  const completedEarnings = getCompletedEarnings().length;
  const totalAmount = mockEarningTransactions.reduce((sum, earning) => sum + earning.amount, 0);
  const totalFees = mockEarningTransactions.reduce((sum, earning) => sum + earning.fee, 0);
  const totalNetAmount = mockEarningTransactions.reduce((sum, earning) => sum + earning.netAmount, 0);
  
  return {
    totalEarnings,
    completedEarnings,
    totalAmount,
    totalFees,
    totalNetAmount,
    averageFeeRate: Math.round((totalFees / totalAmount) * 100 * 100) / 100, // Percentage with 2 decimal places
    averageEarning: Math.round((totalNetAmount / totalEarnings) * 100) / 100
  };
};

export const getPayoutStatistics = () => {
  const totalPayouts = mockPayoutRequests.length;
  const completedPayouts = getCompletedPayouts().length;
  const pendingPayouts = getPendingPayouts().length;
  const failedPayouts = getFailedPayouts().length;
  const totalPayoutAmount = getCompletedPayouts().reduce((sum, payout) => sum + payout.amount, 0);
  
  return {
    totalPayouts,
    completedPayouts,
    pendingPayouts,
    failedPayouts,
    totalPayoutAmount,
    successRate: Math.round((completedPayouts / totalPayouts) * 100),
    averagePayoutAmount: Math.round((totalPayoutAmount / completedPayouts) * 100) / 100
  };
};

// Mock payment intent creation
export const createMockPaymentIntent = (amount: number, currency: string = 'ZAR'): PaymentIntent => {
  const randomId = Math.random().toString(36).substring(2, 15);
  return {
    clientSecret: `pi_${randomId}_secret_${Math.random().toString(36).substring(2, 8)}`,
    amount,
    currency
  };
};
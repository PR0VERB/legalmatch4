import type { LegalQuery, LawyerMatch, LegalIntakeForm } from '../../types';
import { mockPracticeAreas, mockLawyers } from './lawyers';

export const mockLegalQueries: LegalQuery[] = [
  {
    id: 'query-1',
    userId: 'user-1',
    description: 'I need assistance with a corporate merger between two technology companies. The transaction involves complex intellectual property transfers and regulatory compliance requirements.',
    practiceArea: mockPracticeAreas[0], // Corporate Law
    confidence: 0.95,
    status: 'completed',
    createdAt: '2024-05-10T14:30:00Z',
    updatedAt: '2024-05-15T11:00:00Z'
  },
  {
    id: 'query-2',
    userId: 'user-2',
    description: 'I have been charged with fraud in connection with a business dispute. I need experienced criminal defense representation to handle this serious matter.',
    practiceArea: mockPracticeAreas[2], // Criminal Law
    confidence: 0.92,
    status: 'completed',
    createdAt: '2024-05-18T09:15:00Z',
    updatedAt: '2024-05-20T15:15:00Z'
  },
  {
    id: 'query-3',
    userId: 'user-3',
    description: 'Going through a difficult divorce and need help establishing a fair custody arrangement for my two children. The situation involves international elements as my spouse wants to relocate.',
    practiceArea: mockPracticeAreas[1], // Family Law
    confidence: 0.88,
    status: 'matched',
    createdAt: '2024-05-22T16:20:00Z',
    updatedAt: '2024-05-22T16:25:00Z'
  },
  {
    id: 'query-4',
    userId: 'user-4',
    description: 'I am purchasing a commercial property for my business and need legal assistance with the transaction, due diligence, and ensuring all zoning requirements are met.',
    practiceArea: mockPracticeAreas[5], // Real Estate Law
    confidence: 0.90,
    status: 'matched',
    createdAt: '2024-05-24T11:45:00Z',
    updatedAt: '2024-05-24T11:50:00Z'
  },
  {
    id: 'query-5',
    userId: 'user-5',
    description: 'I was seriously injured in a motor vehicle accident caused by a drunk driver. The insurance company is offering a settlement that seems too low given my medical expenses and lost income.',
    practiceArea: mockPracticeAreas[3], // Personal Injury
    confidence: 0.94,
    status: 'matched',
    createdAt: '2024-05-27T13:10:00Z',
    updatedAt: '2024-05-27T13:15:00Z'
  },
  {
    id: 'query-6',
    userId: 'user-6',
    description: 'I believe I was wrongfully terminated from my job after filing a harassment complaint. I need help understanding my rights and pursuing legal action against my former employer.',
    practiceArea: mockPracticeAreas[4], // Employment Law
    confidence: 0.91,
    status: 'matched',
    createdAt: '2024-05-29T08:25:00Z',
    updatedAt: '2024-05-29T08:30:00Z'
  },
  {
    id: 'query-7',
    userId: 'user-7',
    description: 'My spouse and I are separating and we need help with divorce proceedings. We want to keep things amicable for our children but need legal guidance on asset division.',
    practiceArea: mockPracticeAreas[1], // Family Law
    confidence: 0.89,
    status: 'matched',
    createdAt: '2024-06-01T12:30:00Z',
    updatedAt: '2024-06-01T12:35:00Z'
  },
  {
    id: 'query-8',
    userId: 'user-8',
    description: 'I slipped and fell at a shopping center due to a wet floor with no warning signs. I sustained injuries and want to know if I have a valid personal injury claim.',
    practiceArea: mockPracticeAreas[3], // Personal Injury
    confidence: 0.87,
    status: 'pending',
    createdAt: '2024-05-15T14:20:00Z',
    updatedAt: '2024-05-15T14:20:00Z'
  },
  {
    id: 'query-9',
    userId: 'user-9',
    description: 'My company is entering into a joint venture with an international partner. We need legal assistance with structuring the agreement and ensuring compliance with both local and international regulations.',
    practiceArea: mockPracticeAreas[0], // Corporate Law
    confidence: 0.93,
    status: 'matched',
    createdAt: '2024-06-03T09:45:00Z',
    updatedAt: '2024-06-03T09:50:00Z'
  },
  {
    id: 'query-10',
    userId: 'user-10',
    description: 'I need help with an appeal for a criminal conviction. The original trial had several procedural issues that I believe affected the outcome.',
    practiceArea: mockPracticeAreas[2], // Criminal Law
    confidence: 0.85,
    status: 'pending',
    createdAt: '2024-06-05T16:15:00Z',
    updatedAt: '2024-06-05T16:15:00Z'
  },
  {
    id: 'query-11',
    userId: 'user-1',
    description: 'I need assistance with trademark registration for my new business and want to ensure I\'m not infringing on existing trademarks.',
    practiceArea: mockPracticeAreas[7], // Intellectual Property
    confidence: 0.92,
    status: 'pending',
    createdAt: '2024-06-07T10:30:00Z',
    updatedAt: '2024-06-07T10:30:00Z'
  },
  {
    id: 'query-12',
    userId: 'user-3',
    description: 'I need help with estate planning including setting up a will and trust for my family. I want to ensure my assets are protected and distributed according to my wishes.',
    practiceArea: mockPracticeAreas[9], // Estate Planning
    confidence: 0.96,
    status: 'pending',
    createdAt: '2024-06-08T14:15:00Z',
    updatedAt: '2024-06-08T14:15:00Z'
  }
];

// Mock lawyer matches for queries
export const mockLawyerMatches: Record<string, LawyerMatch[]> = {
  'query-1': [
    {
      lawyer: mockLawyers[0], // Alexandra Smith - Corporate Law, IP
      score: 0.95,
      reasons: [
        'Specializes in Corporate Law and Intellectual Property',
        '15 years of experience in mergers & acquisitions',
        'Harvard LLM in Corporate Law',
        'High client rating (4.8/5) with 127 reviews',
        'Excellent SLA compliance (98%)'
      ],
      estimatedFee: {
        min: 15000,
        max: 25000
      }
    },
    {
      lawyer: mockLawyers[5], // Andrew Jones - Corporate Law, Employment Law
      score: 0.88,
      reasons: [
        'Specializes in Corporate Law',
        '14 years of experience',
        'Oxford BCL degree',
        'Strong client rating (4.8/5)',
        'Corporate Governance Certified'
      ],
      estimatedFee: {
        min: 12000,
        max: 20000
      }
    }
  ],
  'query-2': [
    {
      lawyer: mockLawyers[1], // Thabo Mthembu - Criminal Law
      score: 0.92,
      reasons: [
        'Specializes in Criminal Defense',
        '12 years of criminal law experience',
        'LLM in Criminal Law',
        'Excellent client rating (4.9/5)',
        'Fluent in multiple languages'
      ],
      estimatedFee: {
        min: 8000,
        max: 15000
      }
    },
    {
      lawyer: mockLawyers[6], // Nomsa Dlamini - Family Law, Criminal Law
      score: 0.78,
      reasons: [
        'Experience in Criminal Law',
        'Family Mediator certification',
        'Good client rating (4.4/5)',
        'Affordable rates'
      ],
      estimatedFee: {
        min: 5000,
        max: 10000
      }
    }
  ],
  'query-3': [
    {
      lawyer: mockLawyers[2], // Priya Patel - Family Law, Immigration Law
      score: 0.88,
      reasons: [
        'Specializes in Family Law with international elements',
        'Immigration Law expertise for international cases',
        'LLM in Family Law',
        'Family Mediator certification',
        'Culturally sensitive approach'
      ],
      estimatedFee: {
        min: 6000,
        max: 12000
      }
    },
    {
      lawyer: mockLawyers[6], // Nomsa Dlamini - Family Law, Criminal Law
      score: 0.82,
      reasons: [
        'Specializes in Family Law',
        'Family Mediator certification',
        'Experience with custody cases',
        'Affordable consultation fees'
      ],
      estimatedFee: {
        min: 4500,
        max: 8000
      }
    }
  ],
  'query-4': [
    {
      lawyer: mockLawyers[3], // Johan van der Merwe - Real Estate Law, Estate Planning
      score: 0.90,
      reasons: [
        'Specializes in Real Estate Law',
        '18 years of property law experience',
        'LLM in Property Law',
        'Notary Public and Conveyancer',
        'Extensive commercial property experience'
      ],
      estimatedFee: {
        min: 8000,
        max: 15000
      }
    },
    {
      lawyer: mockLawyers[7], // Ryan O'Connor - Personal Injury, Real Estate Law
      score: 0.75,
      reasons: [
        'Experience in Real Estate Law',
        'Recent admission with competitive rates',
        'Good client rating (4.3/5)'
      ],
      estimatedFee: {
        min: 4000,
        max: 8000
      }
    }
  ],
  'query-5': [
    {
      lawyer: mockLawyers[4], // Fatima Hassan - Personal Injury, Tax Law
      score: 0.94,
      reasons: [
        'Specializes in Personal Injury Law',
        'Experience with motor vehicle accidents',
        'Strong track record with insurance companies',
        'LLM in Tax Law for complex settlements'
      ],
      estimatedFee: {
        min: 7000,
        max: 14000
      }
    },
    {
      lawyer: mockLawyers[7], // Ryan O'Connor - Personal Injury, Real Estate Law
      score: 0.85,
      reasons: [
        'Specializes in Personal Injury Law',
        'Competitive rates for new clients',
        'Dynamic approach to advocacy'
      ],
      estimatedFee: {
        min: 4500,
        max: 9000
      }
    }
  ],
  'query-6': [
    {
      lawyer: mockLawyers[5], // Andrew Jones - Corporate Law, Employment Law
      score: 0.91,
      reasons: [
        'Specializes in Employment Law',
        'Experience with workplace harassment cases',
        'Employment Law Specialist certification',
        'Strong track record with wrongful termination'
      ],
      estimatedFee: {
        min: 8000,
        max: 16000
      }
    },
    {
      lawyer: mockLawyers[1], // Thabo Mthembu - Criminal Law, Employment Law
      score: 0.83,
      reasons: [
        'Experience in Employment Law',
        'Strong advocacy skills',
        'Excellent client rating (4.9/5)'
      ],
      estimatedFee: {
        min: 6500,
        max: 12000
      }
    }
  ]
};

// Mock legal intake forms
export const mockLegalIntakeForms: LegalIntakeForm[] = [
  {
    description: 'Corporate merger between two technology companies with IP transfers',
    practiceArea: 'corporate-law',
    urgency: 'medium',
    budget: {
      min: 15000,
      max: 30000
    },
    preferredContactMethod: 'email',
    additionalInfo: 'Timeline is flexible but would prefer to complete within 3 months'
  },
  {
    description: 'Criminal defense for fraud charges related to business dispute',
    practiceArea: 'criminal-law',
    urgency: 'high',
    budget: {
      min: 10000,
      max: 20000
    },
    preferredContactMethod: 'phone',
    additionalInfo: 'Need immediate consultation as court date is approaching'
  },
  {
    description: 'Divorce and custody arrangement with international elements',
    practiceArea: 'family-law',
    urgency: 'medium',
    budget: {
      min: 8000,
      max: 15000
    },
    preferredContactMethod: 'chat',
    additionalInfo: 'Prefer mediation approach to keep things amicable for children'
  },
  {
    description: 'Commercial property purchase with zoning considerations',
    practiceArea: 'real-estate-law',
    urgency: 'medium',
    budget: {
      min: 5000,
      max: 12000
    },
    preferredContactMethod: 'email',
    additionalInfo: 'Property is in a mixed-use zone, need to verify business use compliance'
  },
  {
    description: 'Motor vehicle accident personal injury claim',
    practiceArea: 'personal-injury',
    urgency: 'high',
    budget: {
      min: 5000,
      max: 15000
    },
    preferredContactMethod: 'phone',
    additionalInfo: 'Insurance company is pressuring for quick settlement'
  }
];

// Helper functions
export const getQueryById = (id: string): LegalQuery | undefined => {
  return mockLegalQueries.find(query => query.id === id);
};

export const getQueriesByUserId = (userId: string): LegalQuery[] => {
  return mockLegalQueries.filter(query => query.userId === userId);
};

export const getQueriesByStatus = (status: LegalQuery['status']): LegalQuery[] => {
  return mockLegalQueries.filter(query => query.status === status);
};

export const getQueriesByPracticeArea = (practiceAreaId: string): LegalQuery[] => {
  return mockLegalQueries.filter(query => query.practiceArea?.id === practiceAreaId);
};

export const getLawyerMatchesForQuery = (queryId: string): LawyerMatch[] => {
  return mockLawyerMatches[queryId] || [];
};

export const getPendingQueries = (): LegalQuery[] => {
  return mockLegalQueries.filter(query => query.status === 'pending');
};

export const getMatchedQueries = (): LegalQuery[] => {
  return mockLegalQueries.filter(query => query.status === 'matched');
};

export const getCompletedQueries = (): LegalQuery[] => {
  return mockLegalQueries.filter(query => query.status === 'completed');
};

export const getRecentQueries = (limit: number = 5): LegalQuery[] => {
  return mockLegalQueries
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, limit);
};

export const getHighConfidenceQueries = (threshold: number = 0.9): LegalQuery[] => {
  return mockLegalQueries.filter(query => query.confidence >= threshold);
};

export const searchQueries = (searchTerm: string): LegalQuery[] => {
  const term = searchTerm.toLowerCase();
  return mockLegalQueries.filter(query => 
    query.description.toLowerCase().includes(term) ||
    query.practiceArea?.name.toLowerCase().includes(term)
  );
};

// Mock AI matching algorithm simulation
export const simulateAIMatching = (description: string, practiceAreaId?: string): {
  practiceArea: typeof mockPracticeAreas[0] | undefined;
  confidence: number;
  matches: LawyerMatch[];
} => {
  // Simple keyword-based matching simulation
  const keywords = description.toLowerCase();
  
  let detectedPracticeArea;
  let confidence = 0.5;
  
  if (keywords.includes('merger') || keywords.includes('corporate') || keywords.includes('business')) {
    detectedPracticeArea = mockPracticeAreas[0]; // Corporate Law
    confidence = 0.9;
  } else if (keywords.includes('criminal') || keywords.includes('charges') || keywords.includes('fraud')) {
    detectedPracticeArea = mockPracticeAreas[2]; // Criminal Law
    confidence = 0.92;
  } else if (keywords.includes('divorce') || keywords.includes('custody') || keywords.includes('family')) {
    detectedPracticeArea = mockPracticeAreas[1]; // Family Law
    confidence = 0.88;
  } else if (keywords.includes('property') || keywords.includes('real estate') || keywords.includes('purchase')) {
    detectedPracticeArea = mockPracticeAreas[5]; // Real Estate Law
    confidence = 0.85;
  } else if (keywords.includes('injury') || keywords.includes('accident') || keywords.includes('insurance')) {
    detectedPracticeArea = mockPracticeAreas[3]; // Personal Injury
    confidence = 0.87;
  } else if (keywords.includes('employment') || keywords.includes('wrongful') || keywords.includes('harassment')) {
    detectedPracticeArea = mockPracticeAreas[4]; // Employment Law
    confidence = 0.89;
  }
  
  // Get matching lawyers
  const matches: LawyerMatch[] = [];
  if (detectedPracticeArea) {
    const matchingLawyers = mockLawyers.filter(lawyer => 
      lawyer.practiceAreas.some(area => area.id === detectedPracticeArea!.id)
    );
    
    matchingLawyers.forEach(lawyer => {
      const score = Math.min(0.95, confidence + (lawyer.rating - 4) * 0.1);
      matches.push({
        lawyer,
        score,
        reasons: [
          `Specializes in ${detectedPracticeArea!.name}`,
          `${lawyer.experience} years of experience`,
          `Client rating: ${lawyer.rating}/5`,
          `${lawyer.reviewCount} client reviews`
        ],
        estimatedFee: {
          min: lawyer.consultationFee * 8,
          max: lawyer.consultationFee * 16
        }
      });
    });
    
    // Sort by score
    matches.sort((a, b) => b.score - a.score);
  }
  
  return {
    practiceArea: detectedPracticeArea,
    confidence,
    matches: matches.slice(0, 3) // Return top 3 matches
  };
};
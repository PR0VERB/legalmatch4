import type { Lawyer, PracticeArea, Education, LawyerProfile, PortfolioItem, Testimonial } from '../../types';

export const mockPracticeAreas: PracticeArea[] = [
  {
    id: 'pa-1',
    name: 'Corporate Law',
    description: 'Business formation, contracts, mergers and acquisitions',
    slug: 'corporate-law'
  },
  {
    id: 'pa-2',
    name: 'Family Law',
    description: 'Divorce, custody, adoption, domestic relations',
    slug: 'family-law'
  },
  {
    id: 'pa-3',
    name: 'Criminal Law',
    description: 'Criminal defense, DUI, white collar crime',
    slug: 'criminal-law'
  },
  {
    id: 'pa-4',
    name: 'Personal Injury',
    description: 'Motor vehicle accidents, medical malpractice, slip and fall',
    slug: 'personal-injury'
  },
  {
    id: 'pa-5',
    name: 'Employment Law',
    description: 'Workplace disputes, discrimination, wrongful termination',
    slug: 'employment-law'
  },
  {
    id: 'pa-6',
    name: 'Real Estate Law',
    description: 'Property transactions, landlord-tenant, zoning',
    slug: 'real-estate-law'
  },
  {
    id: 'pa-7',
    name: 'Immigration Law',
    description: 'Visa applications, citizenship, deportation defense',
    slug: 'immigration-law'
  },
  {
    id: 'pa-8',
    name: 'Intellectual Property',
    description: 'Patents, trademarks, copyrights, trade secrets',
    slug: 'intellectual-property'
  },
  {
    id: 'pa-9',
    name: 'Tax Law',
    description: 'Tax planning, disputes, compliance',
    slug: 'tax-law'
  },
  {
    id: 'pa-10',
    name: 'Estate Planning',
    description: 'Wills, trusts, probate, estate administration',
    slug: 'estate-planning'
  }
];

export const mockLawyers: Lawyer[] = [
  {
    id: 'lawyer-1',
    userId: 'lawyer-user-1',
    firstName: 'Alexandra',
    lastName: 'Smith',
    email: 'alexandra.smith@lawfirm.co.za',
    phone: '+27 11 123 4567',
    practiceAreas: [mockPracticeAreas[0], mockPracticeAreas[7]], // Corporate Law, IP
    bio: 'Experienced corporate lawyer with over 15 years specializing in mergers & acquisitions and intellectual property law. I help businesses navigate complex legal challenges with practical, results-driven solutions.',
    experience: 15,
    hourlyRate: 2500,
    consultationFee: 750,
    rating: 4.8,
    reviewCount: 127,
    isVerified: true,
    isAvailable: true,
    profileImage: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=400',
    location: 'Johannesburg, Gauteng',
    languages: ['English', 'Afrikaans'],
    education: [
      {
        institution: 'University of the Witwatersrand',
        degree: 'LLB',
        year: 2008
      },
      {
        institution: 'Harvard Law School',
        degree: 'LLM Corporate Law',
        year: 2010
      }
    ],
    certifications: ['Admitted Attorney of the High Court', 'Notary Public', 'Conveyancer'],
    slaCompliance: 98,
    responseTime: 45,
    createdAt: '2023-06-01T09:00:00Z',
    updatedAt: '2024-04-25T14:30:00Z'
  },
  {
    id: 'lawyer-2',
    userId: 'lawyer-user-2',
    firstName: 'Thabo',
    lastName: 'Mthembu',
    email: 'thabo.mthembu@legal.co.za',
    phone: '+27 21 234 5678',
    practiceAreas: [mockPracticeAreas[2], mockPracticeAreas[4]], // Criminal Law, Employment Law
    bio: 'Dedicated criminal defense attorney with a passion for justice. I provide aggressive representation while maintaining the highest ethical standards. Fluent in multiple South African languages.',
    experience: 12,
    hourlyRate: 2200,
    consultationFee: 650,
    rating: 4.9,
    reviewCount: 89,
    isVerified: true,
    isAvailable: true,
    profileImage: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400',
    location: 'Cape Town, Western Cape',
    languages: ['English', 'Zulu', 'Xhosa', 'Afrikaans'],
    education: [
      {
        institution: 'University of Cape Town',
        degree: 'LLB',
        year: 2011
      },
      {
        institution: 'University of Cape Town',
        degree: 'LLM Criminal Law',
        year: 2013
      }
    ],
    certifications: ['Admitted Attorney of the High Court', 'Criminal Law Specialist'],
    slaCompliance: 95,
    responseTime: 30,
    createdAt: '2023-07-15T10:30:00Z',
    updatedAt: '2024-04-20T16:20:00Z'
  },
  {
    id: 'lawyer-3',
    userId: 'lawyer-user-3',
    firstName: 'Priya',
    lastName: 'Patel',
    email: 'priya.patel@attorneys.co.za',
    phone: '+27 31 345 6789',
    practiceAreas: [mockPracticeAreas[1], mockPracticeAreas[6]], // Family Law, Immigration Law
    bio: 'Compassionate family law attorney who understands that legal issues often involve the most important aspects of your life. I provide personalized attention and culturally sensitive legal services.',
    experience: 10,
    hourlyRate: 1800,
    consultationFee: 500,
    rating: 4.7,
    reviewCount: 156,
    isVerified: true,
    isAvailable: true,
    profileImage: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400',
    location: 'Durban, KwaZulu-Natal',
    languages: ['English', 'Hindi', 'Gujarati', 'Tamil'],
    education: [
      {
        institution: 'University of KwaZulu-Natal',
        degree: 'LLB',
        year: 2013
      },
      {
        institution: 'University of London',
        degree: 'LLM Family Law',
        year: 2015
      }
    ],
    certifications: ['Admitted Attorney of the High Court', 'Family Mediator', 'Immigration Law Specialist'],
    slaCompliance: 92,
    responseTime: 60,
    createdAt: '2023-08-20T11:45:00Z',
    updatedAt: '2024-04-15T12:15:00Z'
  },
  {
    id: 'lawyer-4',
    userId: 'lawyer-user-4',
    firstName: 'Johan',
    lastName: 'van der Merwe',
    email: 'johan.vandermerwe@law.co.za',
    phone: '+27 12 456 7890',
    practiceAreas: [mockPracticeAreas[5], mockPracticeAreas[9]], // Real Estate Law, Estate Planning
    bio: 'Experienced property and estate planning attorney with deep knowledge of South African property law. I help clients with residential and commercial transactions, as well as comprehensive estate planning.',
    experience: 18,
    hourlyRate: 2300,
    consultationFee: 700,
    rating: 4.6,
    reviewCount: 203,
    isVerified: true,
    isAvailable: false,
    profileImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400',
    location: 'Pretoria, Gauteng',
    languages: ['Afrikaans', 'English'],
    education: [
      {
        institution: 'University of Pretoria',
        degree: 'LLB',
        year: 2005
      },
      {
        institution: 'University of Stellenbosch',
        degree: 'LLM Property Law',
        year: 2007
      }
    ],
    certifications: ['Admitted Attorney of the High Court', 'Notary Public', 'Conveyancer', 'Estate Planning Specialist'],
    slaCompliance: 96,
    responseTime: 40,
    createdAt: '2023-09-10T13:20:00Z',
    updatedAt: '2024-04-10T09:45:00Z'
  },
  {
    id: 'lawyer-5',
    userId: 'lawyer-user-5',
    firstName: 'Fatima',
    lastName: 'Hassan',
    email: 'fatima.hassan@legal.co.za',
    phone: '+27 41 567 8901',
    practiceAreas: [mockPracticeAreas[3], mockPracticeAreas[8]], // Personal Injury, Tax Law
    bio: 'Results-driven personal injury attorney who fights tirelessly for clients\' rights. I also provide comprehensive tax law services to individuals and businesses. No case is too complex.',
    experience: 8,
    hourlyRate: 2000,
    consultationFee: 600,
    rating: 4.5,
    reviewCount: 74,
    isVerified: true,
    isAvailable: true,
    profileImage: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400',
    location: 'Port Elizabeth, Eastern Cape',
    languages: ['English', 'Arabic', 'Afrikaans'],
    education: [
      {
        institution: 'Nelson Mandela University',
        degree: 'LLB',
        year: 2015
      },
      {
        institution: 'University of Cape Town',
        degree: 'LLM Tax Law',
        year: 2017
      }
    ],
    certifications: ['Admitted Attorney of the High Court', 'Tax Law Specialist'],
    slaCompliance: 89,
    responseTime: 75,
    createdAt: '2023-10-05T15:10:00Z',
    updatedAt: '2024-04-05T11:30:00Z'
  },
  {
    id: 'lawyer-6',
    userId: 'lawyer-user-6',
    firstName: 'Andrew',
    lastName: 'Jones',
    email: 'andrew.jones@lawgroup.co.za',
    phone: '+27 51 678 9012',
    practiceAreas: [mockPracticeAreas[0], mockPracticeAreas[4]], // Corporate Law, Employment Law
    bio: 'Corporate and employment law specialist helping businesses navigate regulatory compliance and workplace issues. I provide strategic legal advice that aligns with business objectives.',
    experience: 14,
    hourlyRate: 2400,
    consultationFee: 720,
    rating: 4.8,
    reviewCount: 112,
    isVerified: true,
    isAvailable: true,
    profileImage: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400',
    location: 'Bloemfontein, Free State',
    languages: ['English', 'Afrikaans'],
    education: [
      {
        institution: 'University of the Free State',
        degree: 'LLB',
        year: 2009
      },
      {
        institution: 'Oxford University',
        degree: 'BCL',
        year: 2011
      }
    ],
    certifications: ['Admitted Attorney of the High Court', 'Employment Law Specialist', 'Corporate Governance Certified'],
    slaCompliance: 97,
    responseTime: 35,
    createdAt: '2023-11-12T08:25:00Z',
    updatedAt: '2024-04-12T14:50:00Z'
  },
  {
    id: 'lawyer-7',
    userId: 'lawyer-user-7',
    firstName: 'Nomsa',
    lastName: 'Dlamini',
    email: 'nomsa.dlamini@attorneys.co.za',
    phone: '+27 33 789 0123',
    practiceAreas: [mockPracticeAreas[1], mockPracticeAreas[2]], // Family Law, Criminal Law
    bio: 'Passionate advocate for justice with extensive experience in family and criminal law. I believe everyone deserves quality legal representation regardless of their circumstances.',
    experience: 6,
    hourlyRate: 1600,
    consultationFee: 450,
    rating: 4.4,
    reviewCount: 67,
    isVerified: true,
    isAvailable: true,
    profileImage: 'https://images.unsplash.com/photo-1551836022-deb4988cc6c0?w=400',
    location: 'Pietermaritzburg, KwaZulu-Natal',
    languages: ['English', 'Zulu', 'Xhosa'],
    education: [
      {
        institution: 'University of KwaZulu-Natal',
        degree: 'LLB',
        year: 2017
      }
    ],
    certifications: ['Admitted Attorney of the High Court', 'Family Mediator'],
    slaCompliance: 88,
    responseTime: 90,
    createdAt: '2023-12-01T12:40:00Z',
    updatedAt: '2024-04-08T10:20:00Z'
  },
  {
    id: 'lawyer-8',
    userId: 'lawyer-user-8',
    firstName: 'Ryan',
    lastName: "O'Connor",
    email: 'ryan.oconnor@legal.co.za',
    phone: '+27 44 890 1234',
    practiceAreas: [mockPracticeAreas[3], mockPracticeAreas[5]], // Personal Injury, Real Estate Law
    bio: 'Dynamic attorney specializing in personal injury and real estate law. I combine aggressive advocacy with personalized service to achieve the best possible outcomes for my clients.',
    experience: 4,
    hourlyRate: 1500,
    consultationFee: 400,
    rating: 4.3,
    reviewCount: 45,
    isVerified: true,
    isAvailable: true,
    profileImage: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400',
    location: 'George, Western Cape',
    languages: ['English', 'Afrikaans'],
    education: [
      {
        institution: 'Stellenbosch University',
        degree: 'LLB',
        year: 2019
      }
    ],
    certifications: ['Admitted Attorney of the High Court'],
    slaCompliance: 85,
    responseTime: 120,
    createdAt: '2024-01-08T14:15:00Z',
    updatedAt: '2024-04-22T16:35:00Z'
  }
];

// Extended lawyer profiles with additional information
export const mockLawyerProfiles: LawyerProfile[] = mockLawyers.map(lawyer => ({
  ...lawyer,
  bankDetails: {
    accountHolder: `${lawyer.firstName} ${lawyer.lastName}`,
    bankName: ['Standard Bank', 'FNB', 'ABSA', 'Nedbank'][Math.floor(Math.random() * 4)],
    accountNumber: `${Math.floor(Math.random() * 90000000) + 10000000}`,
    branchCode: `${Math.floor(Math.random() * 900000) + 100000}`
  },
  taxNumber: `${Math.floor(Math.random() * 9000000000) + 1000000000}`,
  businessRegistration: lawyer.id.includes('1') || lawyer.id.includes('4') ? `${Math.floor(Math.random() * 900000000) + 100000000}/07` : undefined,
  portfolioItems: generatePortfolioItems(lawyer.id, lawyer.practiceAreas),
  testimonials: generateTestimonials(lawyer.id, lawyer.practiceAreas)
}));

function generatePortfolioItems(lawyerId: string, practiceAreas: PracticeArea[]): PortfolioItem[] {
  const items: PortfolioItem[] = [];
  const itemCount = Math.floor(Math.random() * 4) + 2; // 2-5 items
  
  for (let i = 0; i < itemCount; i++) {
    const practiceArea = practiceAreas[Math.floor(Math.random() * practiceAreas.length)];
    items.push({
      id: `portfolio-${lawyerId}-${i + 1}`,
      title: generatePortfolioTitle(practiceArea.name),
      description: generatePortfolioDescription(practiceArea.name),
      practiceArea: practiceArea.name,
      outcome: generatePortfolioOutcome(practiceArea.name),
      year: 2020 + Math.floor(Math.random() * 4),
      isPublic: Math.random() > 0.3
    });
  }
  
  return items;
}

function generateTestimonials(lawyerId: string, practiceAreas: PracticeArea[]): Testimonial[] {
  const testimonials: Testimonial[] = [];
  const testimonialCount = Math.floor(Math.random() * 3) + 1; // 1-3 testimonials
  
  const clientNames = ['John M.', 'Sarah K.', 'Michael B.', 'Emma W.', 'David T.', 'Lisa A.'];
  
  for (let i = 0; i < testimonialCount; i++) {
    const practiceArea = practiceAreas[Math.floor(Math.random() * practiceAreas.length)];
    testimonials.push({
      id: `testimonial-${lawyerId}-${i + 1}`,
      clientName: clientNames[Math.floor(Math.random() * clientNames.length)],
      content: generateTestimonialContent(practiceArea.name),
      rating: 4 + Math.floor(Math.random() * 2), // 4 or 5 stars
      practiceArea: practiceArea.name,
      isVerified: Math.random() > 0.2,
      createdAt: new Date(2024, Math.floor(Math.random() * 4), Math.floor(Math.random() * 28) + 1).toISOString()
    });
  }
  
  return testimonials;
}

function generatePortfolioTitle(practiceArea: string): string {
  const titles: Record<string, string[]> = {
    'Corporate Law': ['Major M&A Transaction', 'Corporate Restructuring', 'IPO Advisory', 'Joint Venture Agreement'],
    'Family Law': ['Complex Custody Case', 'High-Asset Divorce', 'International Adoption', 'Domestic Violence Protection'],
    'Criminal Law': ['White Collar Defense', 'DUI Acquittal', 'Fraud Case Defense', 'Appeal Victory'],
    'Personal Injury': ['Motor Vehicle Accident Settlement', 'Medical Malpractice Case', 'Workplace Injury Claim', 'Product Liability Case'],
    'Employment Law': ['Wrongful Termination Case', 'Discrimination Settlement', 'Workplace Harassment Case', 'Executive Contract Negotiation'],
    'Real Estate Law': ['Commercial Property Transaction', 'Residential Development', 'Zoning Dispute Resolution', 'Property Investment Advisory'],
    'Immigration Law': ['Successful Visa Application', 'Deportation Defense', 'Citizenship Application', 'Family Reunification'],
    'Intellectual Property': ['Patent Application Success', 'Trademark Dispute Resolution', 'Copyright Infringement Case', 'Trade Secret Protection'],
    'Tax Law': ['Tax Audit Defense', 'Corporate Tax Planning', 'International Tax Compliance', 'Tax Dispute Resolution'],
    'Estate Planning': ['Complex Estate Plan', 'Trust Administration', 'Probate Proceedings', 'Estate Tax Minimization']
  };
  
  const areaTitle = titles[practiceArea] || ['Legal Matter Resolution'];
  return areaTitle[Math.floor(Math.random() * areaTitle.length)];
}

function generatePortfolioDescription(practiceArea: string): string {
  const descriptions: Record<string, string[]> = {
    'Corporate Law': [
      'Successfully advised on a multi-million rand merger between two major South African companies.',
      'Structured complex corporate reorganization to optimize tax efficiency and operational effectiveness.',
      'Led legal team for IPO process, ensuring regulatory compliance and successful market listing.'
    ],
    'Family Law': [
      'Negotiated favorable custody arrangement in high-conflict divorce involving international elements.',
      'Secured substantial settlement in complex divorce case involving multiple business interests.',
      'Successfully completed international adoption process with full legal compliance.'
    ],
    'Criminal Law': [
      'Achieved complete acquittal in complex white-collar criminal case involving financial fraud allegations.',
      'Successfully defended client against serious criminal charges, resulting in reduced sentence.',
      'Won appeal in high-profile criminal case, overturning lower court conviction.'
    ]
  };
  
  const areaDescriptions = descriptions[practiceArea] || ['Successfully handled complex legal matter with favorable outcome for client.'];
  return areaDescriptions[Math.floor(Math.random() * areaDescriptions.length)];
}

function generatePortfolioOutcome(practiceArea: string): string {
  const outcomes = [
    'Favorable settlement achieved',
    'Case dismissed',
    'Successful negotiation',
    'Court victory',
    'Regulatory approval obtained',
    'Client objectives met'
  ];
  
  return outcomes[Math.floor(Math.random() * outcomes.length)];
}

function generateTestimonialContent(practiceArea: string): string {
  const testimonials: Record<string, string[]> = {
    'Corporate Law': [
      'Exceptional legal expertise and business acumen. Made our complex merger process smooth and efficient.',
      'Outstanding corporate lawyer who understands both legal and business implications. Highly recommended.',
      'Professional, knowledgeable, and results-oriented. Delivered exactly what we needed for our transaction.'
    ],
    'Family Law': [
      'Compassionate and understanding during a difficult time. Achieved the best possible outcome for my family.',
      'Excellent family lawyer who fought for my children\'s best interests. Could not have asked for better representation.',
      'Professional and caring approach to sensitive family matters. Highly recommend for any family law needs.'
    ],
    'Criminal Law': [
      'Outstanding criminal defense attorney. Fought tirelessly for my case and achieved an excellent result.',
      'Knowledgeable, experienced, and dedicated. Provided excellent defense representation throughout my case.',
      'Exceptional criminal lawyer who knows the system inside and out. Grateful for the outstanding representation.'
    ]
  };
  
  const areaTestimonials = testimonials[practiceArea] || ['Excellent legal representation. Professional, knowledgeable, and achieved great results.'];
  return areaTestimonials[Math.floor(Math.random() * areaTestimonials.length)];
}

// Helper functions
export const getLawyerById = (id: string): Lawyer | undefined => {
  return mockLawyers.find(lawyer => lawyer.id === id);
};

export const getLawyersByPracticeArea = (practiceAreaId: string): Lawyer[] => {
  return mockLawyers.filter(lawyer => 
    lawyer.practiceAreas.some(area => area.id === practiceAreaId)
  );
};

export const getAvailableLawyers = (): Lawyer[] => {
  return mockLawyers.filter(lawyer => lawyer.isAvailable);
};

export const getPracticeAreaById = (id: string): PracticeArea | undefined => {
  return mockPracticeAreas.find(area => area.id === id);
};
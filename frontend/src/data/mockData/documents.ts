import type { FileUpload, LawyerFileUpload, VerificationDocument } from '../../types';

export const mockFileUploads: FileUpload[] = [
  // Documents for consultation-1 (Corporate merger)
  {
    id: 'file-1',
    userId: 'user-1',
    consultationId: 'consultation-1',
    fileName: 'company-docs-merger-20240510.pdf',
    originalName: 'Company Documents - Merger.pdf',
    fileSize: 2048576, // 2MB
    mimeType: 'application/pdf',
    url: 'https://storage.legalmatch.co.za/documents/user-1/company-docs-merger-20240510.pdf',
    isEncrypted: true,
    uploadedAt: '2024-05-10T15:08:00Z'
  },
  {
    id: 'file-2',
    userId: 'user-1',
    consultationId: 'consultation-1',
    fileName: 'financial-statements-20240510.xlsx',
    originalName: 'Financial Statements Q1 2024.xlsx',
    fileSize: 1536000, // 1.5MB
    mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    url: 'https://storage.legalmatch.co.za/documents/user-1/financial-statements-20240510.xlsx',
    isEncrypted: true,
    uploadedAt: '2024-05-10T15:12:00Z'
  },
  {
    id: 'file-3',
    userId: 'user-1',
    consultationId: 'consultation-1',
    fileName: 'ip-portfolio-20240510.pdf',
    originalName: 'Intellectual Property Portfolio.pdf',
    fileSize: 3145728, // 3MB
    mimeType: 'application/pdf',
    url: 'https://storage.legalmatch.co.za/documents/user-1/ip-portfolio-20240510.pdf',
    isEncrypted: true,
    uploadedAt: '2024-05-11T09:30:00Z'
  },

  // Documents for consultation-2 (Criminal case)
  {
    id: 'file-4',
    userId: 'user-2',
    consultationId: 'consultation-2',
    fileName: 'summons-document-20240518.pdf',
    originalName: 'Summons Document.pdf',
    fileSize: 1024768, // 1MB
    mimeType: 'application/pdf',
    url: 'https://storage.legalmatch.co.za/documents/user-2/summons-document-20240518.pdf',
    isEncrypted: true,
    uploadedAt: '2024-05-18T10:18:00Z'
  },
  {
    id: 'file-5',
    userId: 'user-2',
    consultationId: 'consultation-2',
    fileName: 'business-correspondence-20240518.zip',
    originalName: 'Business Correspondence.zip',
    fileSize: 5242880, // 5MB
    mimeType: 'application/zip',
    url: 'https://storage.legalmatch.co.za/documents/user-2/business-correspondence-20240518.zip',
    isEncrypted: true,
    uploadedAt: '2024-05-18T14:25:00Z'
  },

  // Documents for consultation-3 (Family law)
  {
    id: 'file-6',
    userId: 'user-3',
    consultationId: 'consultation-3',
    fileName: 'marriage-certificate-20240522.pdf',
    originalName: 'Marriage Certificate.pdf',
    fileSize: 512000, // 500KB
    mimeType: 'application/pdf',
    url: 'https://storage.legalmatch.co.za/documents/user-3/marriage-certificate-20240522.pdf',
    isEncrypted: true,
    uploadedAt: '2024-05-22T17:30:00Z'
  },
  {
    id: 'file-7',
    userId: 'user-3',
    consultationId: 'consultation-3',
    fileName: 'children-birth-certificates-20240522.pdf',
    originalName: 'Children Birth Certificates.pdf',
    fileSize: 768000, // 750KB
    mimeType: 'application/pdf',
    url: 'https://storage.legalmatch.co.za/documents/user-3/children-birth-certificates-20240522.pdf',
    isEncrypted: true,
    uploadedAt: '2024-05-22T17:35:00Z'
  },
  {
    id: 'file-8',
    userId: 'user-3',
    consultationId: 'consultation-3',
    fileName: 'financial-disclosure-20240523.xlsx',
    originalName: 'Financial Disclosure Statement.xlsx',
    fileSize: 1024000, // 1MB
    mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    url: 'https://storage.legalmatch.co.za/documents/user-3/financial-disclosure-20240523.xlsx',
    isEncrypted: true,
    uploadedAt: '2024-05-23T11:20:00Z'
  },

  // Documents for consultation-5 (Personal injury)
  {
    id: 'file-9',
    userId: 'user-5',
    consultationId: 'consultation-5',
    fileName: 'police-report-20240530.pdf',
    originalName: 'Police Accident Report.pdf',
    fileSize: 1536000, // 1.5MB
    mimeType: 'application/pdf',
    url: 'https://storage.legalmatch.co.za/documents/user-5/police-report-20240530.pdf',
    isEncrypted: true,
    uploadedAt: '2024-05-30T14:48:00Z'
  },
  {
    id: 'file-10',
    userId: 'user-5',
    consultationId: 'consultation-5',
    fileName: 'medical-records-20240530.pdf',
    originalName: 'Medical Records and X-rays.pdf',
    fileSize: 4194304, // 4MB
    mimeType: 'application/pdf',
    url: 'https://storage.legalmatch.co.za/documents/user-5/medical-records-20240530.pdf',
    isEncrypted: true,
    uploadedAt: '2024-05-30T14:50:00Z'
  },
  {
    id: 'file-11',
    userId: 'user-5',
    consultationId: 'consultation-5',
    fileName: 'insurance-correspondence-20240530.zip',
    originalName: 'Insurance Company Correspondence.zip',
    fileSize: 2097152, // 2MB
    mimeType: 'application/zip',
    url: 'https://storage.legalmatch.co.za/documents/user-5/insurance-correspondence-20240530.zip',
    isEncrypted: true,
    uploadedAt: '2024-05-30T15:15:00Z'
  },
  {
    id: 'file-12',
    userId: 'user-5',
    consultationId: 'consultation-5',
    fileName: 'accident-photos-20240530.zip',
    originalName: 'Accident Scene Photos.zip',
    fileSize: 8388608, // 8MB
    mimeType: 'application/zip',
    url: 'https://storage.legalmatch.co.za/documents/user-5/accident-photos-20240530.zip',
    isEncrypted: true,
    uploadedAt: '2024-05-30T15:20:00Z'
  },

  // Documents for consultation-6 (Employment law)
  {
    id: 'file-13',
    userId: 'user-6',
    consultationId: 'consultation-6',
    fileName: 'employment-contract-20240529.pdf',
    originalName: 'Employment Contract.pdf',
    fileSize: 1024000, // 1MB
    mimeType: 'application/pdf',
    url: 'https://storage.legalmatch.co.za/documents/user-6/employment-contract-20240529.pdf',
    isEncrypted: true,
    uploadedAt: '2024-05-29T09:30:00Z'
  },
  {
    id: 'file-14',
    userId: 'user-6',
    consultationId: 'consultation-6',
    fileName: 'termination-letter-20240529.pdf',
    originalName: 'Termination Letter.pdf',
    fileSize: 256000, // 250KB
    mimeType: 'application/pdf',
    url: 'https://storage.legalmatch.co.za/documents/user-6/termination-letter-20240529.pdf',
    isEncrypted: true,
    uploadedAt: '2024-05-29T09:35:00Z'
  },
  {
    id: 'file-15',
    userId: 'user-6',
    consultationId: 'consultation-6',
    fileName: 'harassment-complaint-20240529.pdf',
    originalName: 'Harassment Complaint Documentation.pdf',
    fileSize: 2048000, // 2MB
    mimeType: 'application/pdf',
    url: 'https://storage.legalmatch.co.za/documents/user-6/harassment-complaint-20240529.pdf',
    isEncrypted: true,
    uploadedAt: '2024-05-29T09:40:00Z'
  },
  {
    id: 'file-16',
    userId: 'user-6',
    consultationId: 'consultation-6',
    fileName: 'witness-statements-20240529.docx',
    originalName: 'Witness Statements.docx',
    fileSize: 512000, // 500KB
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    url: 'https://storage.legalmatch.co.za/documents/user-6/witness-statements-20240529.docx',
    isEncrypted: true,
    uploadedAt: '2024-05-29T10:15:00Z'
  },

  // General user documents (not consultation-specific)
  {
    id: 'file-17',
    userId: 'user-4',
    fileName: 'id-document-20240524.pdf',
    originalName: 'ID Document.pdf',
    fileSize: 1024000, // 1MB
    mimeType: 'application/pdf',
    url: 'https://storage.legalmatch.co.za/documents/user-4/id-document-20240524.pdf',
    isEncrypted: true,
    uploadedAt: '2024-05-24T10:30:00Z'
  },
  {
    id: 'file-18',
    userId: 'user-7',
    fileName: 'proof-of-residence-20240601.pdf',
    originalName: 'Proof of Residence.pdf',
    fileSize: 768000, // 750KB
    mimeType: 'application/pdf',
    url: 'https://storage.legalmatch.co.za/documents/user-7/proof-of-residence-20240601.pdf',
    isEncrypted: true,
    uploadedAt: '2024-06-01T11:45:00Z'
  }
];

// Mock lawyer file uploads (for lawyer portal)
export const mockLawyerFileUploads: LawyerFileUpload[] = [
  // Alexandra Smith's files
  {
    id: 'lawyer-file-1',
    userId: 'lawyer-user-1',
    fileName: 'contract-template-corporate-20240401.docx',
    originalName: 'Corporate Contract Template.docx',
    fileSize: 1024000, // 1MB
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    url: 'https://storage.legalmatch.co.za/lawyer-documents/lawyer-1/contract-template-corporate-20240401.docx',
    isEncrypted: false,
    uploadedAt: '2024-04-01T09:00:00Z',
    category: 'templates',
    isPublic: false,
    description: 'Standard corporate contract template for M&A transactions'
  },
  {
    id: 'lawyer-file-2',
    userId: 'lawyer-user-1',
    fileName: 'lpc-certificate-20240101.pdf',
    originalName: 'LPC Certificate.pdf',
    fileSize: 512000, // 500KB
    mimeType: 'application/pdf',
    url: 'https://storage.legalmatch.co.za/lawyer-documents/lawyer-1/lpc-certificate-20240101.pdf',
    isEncrypted: true,
    uploadedAt: '2024-01-01T10:00:00Z',
    category: 'certificates',
    isPublic: false,
    description: 'Legal Practice Council Certificate'
  },
  {
    id: 'lawyer-file-3',
    userId: 'lawyer-user-1',
    fileName: 'portfolio-merger-case-20240315.pdf',
    originalName: 'Successful Merger Case Study.pdf',
    fileSize: 2048000, // 2MB
    mimeType: 'application/pdf',
    url: 'https://storage.legalmatch.co.za/lawyer-documents/lawyer-1/portfolio-merger-case-20240315.pdf',
    isEncrypted: false,
    uploadedAt: '2024-03-15T14:30:00Z',
    category: 'portfolio',
    isPublic: true,
    description: 'Case study of successful R50M corporate merger'
  },

  // Thabo Mthembu's files
  {
    id: 'lawyer-file-4',
    userId: 'lawyer-user-2',
    fileName: 'criminal-defense-checklist-20240201.pdf',
    originalName: 'Criminal Defense Checklist.pdf',
    fileSize: 256000, // 250KB
    mimeType: 'application/pdf',
    url: 'https://storage.legalmatch.co.za/lawyer-documents/lawyer-2/criminal-defense-checklist-20240201.pdf',
    isEncrypted: false,
    uploadedAt: '2024-02-01T11:15:00Z',
    category: 'templates',
    isPublic: false,
    description: 'Comprehensive checklist for criminal defense cases'
  },
  {
    id: 'lawyer-file-5',
    userId: 'lawyer-user-2',
    fileName: 'qualification-llm-criminal-20240101.pdf',
    originalName: 'LLM Criminal Law Certificate.pdf',
    fileSize: 768000, // 750KB
    mimeType: 'application/pdf',
    url: 'https://storage.legalmatch.co.za/lawyer-documents/lawyer-2/qualification-llm-criminal-20240101.pdf',
    isEncrypted: true,
    uploadedAt: '2024-01-01T10:30:00Z',
    category: 'certificates',
    isPublic: false,
    description: 'LLM in Criminal Law from University of Cape Town'
  },

  // Priya Patel's files
  {
    id: 'lawyer-file-6',
    userId: 'lawyer-user-3',
    fileName: 'family-mediation-guide-20240301.pdf',
    originalName: 'Family Mediation Guide.pdf',
    fileSize: 1536000, // 1.5MB
    mimeType: 'application/pdf',
    url: 'https://storage.legalmatch.co.za/lawyer-documents/lawyer-3/family-mediation-guide-20240301.pdf',
    isEncrypted: false,
    uploadedAt: '2024-03-01T13:20:00Z',
    category: 'templates',
    isPublic: true,
    description: 'Comprehensive guide to family mediation processes'
  },
  {
    id: 'lawyer-file-7',
    userId: 'lawyer-user-3',
    fileName: 'immigration-success-story-20240320.pdf',
    originalName: 'Immigration Success Story.pdf',
    fileSize: 1024000, // 1MB
    mimeType: 'application/pdf',
    url: 'https://storage.legalmatch.co.za/lawyer-documents/lawyer-3/immigration-success-story-20240320.pdf',
    isEncrypted: false,
    uploadedAt: '2024-03-20T16:45:00Z',
    category: 'portfolio',
    isPublic: true,
    description: 'Successful family reunification case'
  }
];

// Mock verification documents for lawyer onboarding
export const mockVerificationDocuments: VerificationDocument[] = [
  // Alexandra Smith's verification documents
  {
    id: 'verify-doc-1',
    lawyerId: 'lawyer-1',
    documentType: 'lpc_certificate',
    fileName: 'lpc-certificate-alexandra-smith.pdf',
    fileUrl: 'https://storage.legalmatch.co.za/verification/lawyer-1/lpc-certificate.pdf',
    status: 'approved',
    uploadedAt: '2023-06-01T09:00:00Z',
    reviewedAt: '2023-06-02T14:30:00Z',
    reviewNotes: 'Valid LPC certificate verified with Legal Practice Council'
  },
  {
    id: 'verify-doc-2',
    lawyerId: 'lawyer-1',
    documentType: 'id_document',
    fileName: 'id-document-alexandra-smith.pdf',
    fileUrl: 'https://storage.legalmatch.co.za/verification/lawyer-1/id-document.pdf',
    status: 'approved',
    uploadedAt: '2023-06-01T09:05:00Z',
    reviewedAt: '2023-06-02T14:35:00Z',
    reviewNotes: 'Valid South African ID document'
  },
  {
    id: 'verify-doc-3',
    lawyerId: 'lawyer-1',
    documentType: 'qualification',
    fileName: 'llb-degree-alexandra-smith.pdf',
    fileUrl: 'https://storage.legalmatch.co.za/verification/lawyer-1/llb-degree.pdf',
    status: 'approved',
    uploadedAt: '2023-06-01T09:10:00Z',
    reviewedAt: '2023-06-02T14:40:00Z',
    reviewNotes: 'LLB from University of the Witwatersrand verified'
  },

  // Thabo Mthembu's verification documents
  {
    id: 'verify-doc-4',
    lawyerId: 'lawyer-2',
    documentType: 'lpc_certificate',
    fileName: 'lpc-certificate-thabo-mthembu.pdf',
    fileUrl: 'https://storage.legalmatch.co.za/verification/lawyer-2/lpc-certificate.pdf',
    status: 'approved',
    uploadedAt: '2023-07-15T10:30:00Z',
    reviewedAt: '2023-07-16T15:20:00Z',
    reviewNotes: 'Valid LPC certificate with criminal law specialization'
  },
  {
    id: 'verify-doc-5',
    lawyerId: 'lawyer-2',
    documentType: 'id_document',
    fileName: 'id-document-thabo-mthembu.pdf',
    fileUrl: 'https://storage.legalmatch.co.za/verification/lawyer-2/id-document.pdf',
    status: 'approved',
    uploadedAt: '2023-07-15T10:35:00Z',
    reviewedAt: '2023-07-16T15:25:00Z'
  },

  // Ryan O'Connor's verification documents (pending)
  {
    id: 'verify-doc-6',
    lawyerId: 'lawyer-8',
    documentType: 'lpc_certificate',
    fileName: 'lpc-certificate-ryan-oconnor.pdf',
    fileUrl: 'https://storage.legalmatch.co.za/verification/lawyer-8/lpc-certificate.pdf',
    status: 'pending',
    uploadedAt: '2024-01-08T14:15:00Z'
  },
  {
    id: 'verify-doc-7',
    lawyerId: 'lawyer-8',
    documentType: 'id_document',
    fileName: 'id-document-ryan-oconnor.pdf',
    fileUrl: 'https://storage.legalmatch.co.za/verification/lawyer-8/id-document.pdf',
    status: 'pending',
    uploadedAt: '2024-01-08T14:20:00Z'
  },
  {
    id: 'verify-doc-8',
    lawyerId: 'lawyer-8',
    documentType: 'qualification',
    fileName: 'llb-degree-ryan-oconnor.pdf',
    fileUrl: 'https://storage.legalmatch.co.za/verification/lawyer-8/llb-degree.pdf',
    status: 'rejected',
    uploadedAt: '2024-01-08T14:25:00Z',
    reviewedAt: '2024-01-10T11:30:00Z',
    reviewNotes: 'Document quality too poor to verify. Please upload a clearer scan.'
  }
];

// Helper functions
export const getFileUploadById = (id: string): FileUpload | undefined => {
  return mockFileUploads.find(file => file.id === id);
};

export const getFileUploadsByUserId = (userId: string): FileUpload[] => {
  return mockFileUploads.filter(file => file.userId === userId);
};

export const getFileUploadsByConsultationId = (consultationId: string): FileUpload[] => {
  return mockFileUploads.filter(file => file.consultationId === consultationId);
};

export const getFileUploadsByMimeType = (mimeType: string): FileUpload[] => {
  return mockFileUploads.filter(file => file.mimeType === mimeType);
};

export const getLawyerFileUploadById = (id: string): LawyerFileUpload | undefined => {
  return mockLawyerFileUploads.find(file => file.id === id);
};

export const getLawyerFileUploadsByUserId = (userId: string): LawyerFileUpload[] => {
  return mockLawyerFileUploads.filter(file => file.userId === userId);
};

export const getLawyerFileUploadsByCategory = (category: LawyerFileUpload['category']): LawyerFileUpload[] => {
  return mockLawyerFileUploads.filter(file => file.category === category);
};

export const getPublicLawyerFiles = (): LawyerFileUpload[] => {
  return mockLawyerFileUploads.filter(file => file.isPublic);
};

export const getVerificationDocumentById = (id: string): VerificationDocument | undefined => {
  return mockVerificationDocuments.find(doc => doc.id === id);
};

export const getVerificationDocumentsByLawyerId = (lawyerId: string): VerificationDocument[] => {
  return mockVerificationDocuments.filter(doc => doc.lawyerId === lawyerId);
};

export const getVerificationDocumentsByStatus = (status: VerificationDocument['status']): VerificationDocument[] => {
  return mockVerificationDocuments.filter(doc => doc.status === status);
};

export const getVerificationDocumentsByType = (documentType: VerificationDocument['documentType']): VerificationDocument[] => {
  return mockVerificationDocuments.filter(doc => doc.documentType === documentType);
};

export const getPendingVerificationDocuments = (): VerificationDocument[] => {
  return mockVerificationDocuments.filter(doc => doc.status === 'pending');
};

export const getApprovedVerificationDocuments = (): VerificationDocument[] => {
  return mockVerificationDocuments.filter(doc => doc.status === 'approved');
};

export const getRejectedVerificationDocuments = (): VerificationDocument[] => {
  return mockVerificationDocuments.filter(doc => doc.status === 'rejected');
};

// File statistics
export const getFileStatistics = () => {
  const totalFiles = mockFileUploads.length;
  const totalSize = mockFileUploads.reduce((sum, file) => sum + file.fileSize, 0);
  const encryptedFiles = mockFileUploads.filter(file => file.isEncrypted).length;
  
  const fileTypeDistribution = mockFileUploads.reduce((acc, file) => {
    const extension = file.fileName.split('.').pop()?.toLowerCase() || 'unknown';
    acc[extension] = (acc[extension] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  return {
    totalFiles,
    totalSize,
    averageFileSize: Math.round(totalSize / totalFiles),
    encryptedFiles,
    encryptionRate: Math.round((encryptedFiles / totalFiles) * 100),
    fileTypeDistribution
  };
};

export const getLawyerFileStatistics = () => {
  const totalFiles = mockLawyerFileUploads.length;
  const publicFiles = mockLawyerFileUploads.filter(file => file.isPublic).length;
  
  const categoryDistribution = mockLawyerFileUploads.reduce((acc, file) => {
    acc[file.category] = (acc[file.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  return {
    totalFiles,
    publicFiles,
    privateFiles: totalFiles - publicFiles,
    categoryDistribution
  };
};

export const getVerificationStatistics = () => {
  const totalDocuments = mockVerificationDocuments.length;
  const approved = mockVerificationDocuments.filter(doc => doc.status === 'approved').length;
  const pending = mockVerificationDocuments.filter(doc => doc.status === 'pending').length;
  const rejected = mockVerificationDocuments.filter(doc => doc.status === 'rejected').length;
  
  return {
    totalDocuments,
    approved,
    pending,
    rejected,
    approvalRate: Math.round((approved / totalDocuments) * 100)
  };
};
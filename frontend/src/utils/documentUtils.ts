import type { DocumentType } from '../types/onboarding';

// File type validation
export const ALLOWED_FILE_TYPES = {
  documents: ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'],
  images: ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'],
  office: [
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  ]
};

export const ALL_ALLOWED_TYPES = [
  ...ALLOWED_FILE_TYPES.documents,
  ...ALLOWED_FILE_TYPES.images,
  ...ALLOWED_FILE_TYPES.office
];

// File size limits (in bytes)
export const MAX_FILE_SIZES = {
  document: 10 * 1024 * 1024, // 10MB
  image: 5 * 1024 * 1024, // 5MB
  resume: 5 * 1024 * 1024, // 5MB
  default: 10 * 1024 * 1024 // 10MB
};

// Document type configurations
export const DOCUMENT_CONFIGS: Record<DocumentType, {
  label: string;
  description: string;
  required: boolean;
  allowedTypes: string[];
  maxSize: number;
  icon: string;
  category: 'credential' | 'personal' | 'professional' | 'optional';
}> = {
  bar_certificate: {
    label: 'Bar Certificate',
    description: 'Your official bar admission certificate',
    required: true,
    allowedTypes: ALLOWED_FILE_TYPES.documents,
    maxSize: MAX_FILE_SIZES.document,
    icon: '📜',
    category: 'credential'
  },
  professional_license: {
    label: 'Professional License',
    description: 'Current professional license document',
    required: true,
    allowedTypes: ALLOWED_FILE_TYPES.documents,
    maxSize: MAX_FILE_SIZES.document,
    icon: '🏛️',
    category: 'credential'
  },
  malpractice_insurance: {
    label: 'Malpractice Insurance',
    description: 'Current malpractice insurance certificate',
    required: true,
    allowedTypes: ALLOWED_FILE_TYPES.documents,
    maxSize: MAX_FILE_SIZES.document,
    icon: '🛡️',
    category: 'credential'
  },
  law_degree: {
    label: 'Law Degree',
    description: 'Your law school diploma or degree certificate',
    required: true,
    allowedTypes: ALLOWED_FILE_TYPES.documents,
    maxSize: MAX_FILE_SIZES.document,
    icon: '🎓',
    category: 'credential'
  },
  professional_headshot: {
    label: 'Professional Headshot',
    description: 'Professional photo for your profile',
    required: true,
    allowedTypes: ALLOWED_FILE_TYPES.images,
    maxSize: MAX_FILE_SIZES.image,
    icon: '📸',
    category: 'personal'
  },
  resume_cv: {
    label: 'Resume/CV',
    description: 'Your current resume or curriculum vitae',
    required: false,
    allowedTypes: [...ALLOWED_FILE_TYPES.documents, ...ALLOWED_FILE_TYPES.office],
    maxSize: MAX_FILE_SIZES.resume,
    icon: '📄',
    category: 'professional'
  },
  office_photos: {
    label: 'Office Photos',
    description: 'Photos of your office or workspace',
    required: false,
    allowedTypes: ALLOWED_FILE_TYPES.images,
    maxSize: MAX_FILE_SIZES.image,
    icon: '🏢',
    category: 'optional'
  },
  additional_certifications: {
    label: 'Additional Certifications',
    description: 'Any additional professional certifications',
    required: false,
    allowedTypes: ALLOWED_FILE_TYPES.documents,
    maxSize: MAX_FILE_SIZES.document,
    icon: '🏆',
    category: 'optional'
  },
  sample_work: {
    label: 'Sample Work',
    description: 'Examples of your legal work (redacted)',
    required: false,
    allowedTypes: [...ALLOWED_FILE_TYPES.documents, ...ALLOWED_FILE_TYPES.office],
    maxSize: MAX_FILE_SIZES.document,
    icon: '📋',
    category: 'optional'
  }
};

// File validation functions
export const validateFileType = (file: File, allowedTypes: string[]): boolean => {
  return allowedTypes.includes(file.type);
};

export const validateFileSize = (file: File, maxSize: number): boolean => {
  return file.size <= maxSize;
};

export const validateFileName = (fileName: string): boolean => {
  // Check for valid characters and reasonable length
  const validNameRegex = /^[a-zA-Z0-9._\-\s()]+$/;
  return validNameRegex.test(fileName) && fileName.length <= 255;
};

// File utility functions
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export const getFileExtension = (fileName: string): string => {
  return fileName.split('.').pop()?.toLowerCase() || '';
};

export const getMimeTypeFromExtension = (extension: string): string => {
  const mimeTypes: Record<string, string> = {
    pdf: 'application/pdf',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    png: 'image/png',
    webp: 'image/webp',
    doc: 'application/msword',
    docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    xls: 'application/vnd.ms-excel',
    xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  };
  
  return mimeTypes[extension] || 'application/octet-stream';
};

// Image processing utilities
export const createImageThumbnail = (file: File, maxWidth: number = 200, maxHeight: number = 200): Promise<string> => {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    
    img.onload = () => {
      // Calculate new dimensions
      let { width, height } = img;
      
      if (width > height) {
        if (width > maxWidth) {
          height = (height * maxWidth) / width;
          width = maxWidth;
        }
      } else {
        if (height > maxHeight) {
          width = (width * maxHeight) / height;
          height = maxHeight;
        }
      }
      
      canvas.width = width;
      canvas.height = height;
      
      // Draw and convert to data URL
      ctx?.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', 0.8));
    };
    
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
};

// File compression utilities
export const compressImage = (file: File, quality: number = 0.8, maxWidth: number = 1920): Promise<File> => {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    
    img.onload = () => {
      // Calculate new dimensions
      let { width, height } = img;
      
      if (width > maxWidth) {
        height = (height * maxWidth) / width;
        width = maxWidth;
      }
      
      canvas.width = width;
      canvas.height = height;
      
      // Draw image
      ctx?.drawImage(img, 0, 0, width, height);
      
      // Convert to blob
      canvas.toBlob((blob) => {
        if (blob) {
          const compressedFile = new File([blob], file.name, {
            type: 'image/jpeg',
            lastModified: Date.now()
          });
          resolve(compressedFile);
        } else {
          reject(new Error('Failed to compress image'));
        }
      }, 'image/jpeg', quality);
    };
    
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
};

// Document validation
export interface DocumentValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export const validateDocument = (
  file: File,
  documentType: DocumentType
): DocumentValidationResult => {
  const config = DOCUMENT_CONFIGS[documentType];
  const errors: string[] = [];
  const warnings: string[] = [];
  
  // File type validation
  if (!validateFileType(file, config.allowedTypes)) {
    errors.push(`Invalid file type. Allowed types: ${config.allowedTypes.join(', ')}`);
  }
  
  // File size validation
  if (!validateFileSize(file, config.maxSize)) {
    errors.push(`File size exceeds limit of ${formatFileSize(config.maxSize)}`);
  }
  
  // File name validation
  if (!validateFileName(file.name)) {
    errors.push('Invalid file name. Use only letters, numbers, spaces, and basic punctuation');
  }
  
  // Specific validations by document type
  switch (documentType) {
    case 'professional_headshot':
      if (!file.type.startsWith('image/')) {
        errors.push('Professional headshot must be an image file');
      }
      if (file.size < 50 * 1024) { // Less than 50KB
        warnings.push('Image file seems very small. Please ensure it\'s high quality');
      }
      break;
      
    case 'bar_certificate':
    case 'professional_license':
    case 'law_degree':
      if (file.type !== 'application/pdf' && !file.type.startsWith('image/')) {
        warnings.push('PDF format is preferred for official documents');
      }
      break;
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    warnings
  };
};

// Upload progress tracking
export interface UploadProgress {
  loaded: number;
  total: number;
  percentage: number;
  speed?: number; // bytes per second
  timeRemaining?: number; // seconds
}

export const calculateUploadProgress = (
  loaded: number,
  total: number,
  startTime: number
): UploadProgress => {
  const percentage = Math.round((loaded / total) * 100);
  const elapsed = (Date.now() - startTime) / 1000; // seconds
  const speed = elapsed > 0 ? loaded / elapsed : 0;
  const remaining = total - loaded;
  const timeRemaining = speed > 0 ? remaining / speed : 0;
  
  return {
    loaded,
    total,
    percentage,
    speed,
    timeRemaining
  };
};

// Document categorization
export const getDocumentsByCategory = (documentTypes: DocumentType[]) => {
  const categories = {
    credential: [] as DocumentType[],
    personal: [] as DocumentType[],
    professional: [] as DocumentType[],
    optional: [] as DocumentType[]
  };
  
  documentTypes.forEach(type => {
    const category = DOCUMENT_CONFIGS[type].category;
    categories[category].push(type);
  });
  
  return categories;
};

// Required vs optional documents
export const getRequiredDocuments = (): DocumentType[] => {
  return Object.entries(DOCUMENT_CONFIGS)
    .filter(([_, config]) => config.required)
    .map(([type, _]) => type as DocumentType);
};

export const getOptionalDocuments = (): DocumentType[] => {
  return Object.entries(DOCUMENT_CONFIGS)
    .filter(([_, config]) => !config.required)
    .map(([type, _]) => type as DocumentType);
};

// File preview utilities
export const canPreviewFile = (file: File): boolean => {
  return file.type.startsWith('image/') || file.type === 'application/pdf';
};

export const generateFilePreviewUrl = (file: File): string => {
  return URL.createObjectURL(file);
};

// Cleanup utilities
export const revokeFileUrl = (url: string): void => {
  URL.revokeObjectURL(url);
};

// Security utilities
export const sanitizeFileName = (fileName: string): string => {
  // Remove potentially dangerous characters
  return fileName
    .replace(/[<>:"/\\|?*]/g, '_')
    .replace(/\s+/g, '_')
    .toLowerCase();
};

// OCR text extraction placeholder (would integrate with actual OCR service)
export const extractTextFromDocument = async (file: File): Promise<string> => {
  // Placeholder for OCR functionality
  // In a real implementation, this would send the file to an OCR service
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(`Extracted text from ${file.name} would appear here...`);
    }, 2000);
  });
};
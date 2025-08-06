import { useState, useCallback, useRef, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { 
  validateDocument, 
  formatFileSize, 
  calculateUploadProgress,
  compressImage,
  createImageThumbnail,
  DOCUMENT_CONFIGS
} from '../utils/documentUtils';
import type { DocumentType, DocumentUpload } from '../types/onboarding';
import type { UploadProgress } from '../utils/documentUtils';

export interface UploadState {
  isUploading: boolean;
  progress: UploadProgress | null;
  error: string | null;
  uploadedFiles: DocumentUpload[];
  pendingFiles: File[];
}

export interface UseDocumentUploadOptions {
  maxFiles?: number;
  autoUpload?: boolean;
  compressImages?: boolean;
  generateThumbnails?: boolean;
  onUploadComplete?: (upload: DocumentUpload) => void;
  onUploadError?: (error: string, file: File) => void;
  onUploadProgress?: (progress: UploadProgress) => void;
}

export interface UseDocumentUploadReturn {
  uploadState: UploadState;
  uploadFiles: (files: File[], documentType: DocumentType) => Promise<void>;
  uploadSingleFile: (file: File, documentType: DocumentType) => Promise<DocumentUpload | null>;
  removeFile: (fileId: string) => void;
  clearUploads: () => void;
  retryUpload: (file: File, documentType: DocumentType) => Promise<void>;
  cancelUpload: () => void;
  validateFiles: (files: File[], documentType: DocumentType) => { valid: File[]; invalid: Array<{ file: File; errors: string[] }> };
}

export const useDocumentUpload = (options: UseDocumentUploadOptions = {}): UseDocumentUploadReturn => {
  const {
    maxFiles = 10,
    autoUpload = true,
    compressImages = true,
    generateThumbnails = true,
    onUploadComplete,
    onUploadError,
    onUploadProgress
  } = options;

  const [uploadState, setUploadState] = useState<UploadState>({
    isUploading: false,
    progress: null,
    error: null,
    uploadedFiles: [],
    pendingFiles: []
  });

  const abortControllerRef = useRef<AbortController | null>(null);
  const uploadStartTimeRef = useRef<number>(0);

  // Validate files before upload
  const validateFiles = useCallback((files: File[], documentType: DocumentType) => {
    const valid: File[] = [];
    const invalid: Array<{ file: File; errors: string[] }> = [];

    files.forEach(file => {
      const validation = validateDocument(file, documentType);
      if (validation.isValid) {
        valid.push(file);
      } else {
        invalid.push({ file, errors: validation.errors });
      }
    });

    return { valid, invalid };
  }, []);

  // Simulate file upload (replace with actual API call)
  const uploadFileToServer = useCallback(async (
    file: File,
    documentType: DocumentType,
    onProgress: (progress: UploadProgress) => void
  ): Promise<DocumentUpload> => {
    return new Promise((resolve, reject) => {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('document_type', documentType);

      const xhr = new XMLHttpRequest();
      abortControllerRef.current = new AbortController();

      xhr.upload.addEventListener('progress', (event) => {
        if (event.lengthComputable) {
          const progress = calculateUploadProgress(
            event.loaded,
            event.total,
            uploadStartTimeRef.current
          );
          onProgress(progress);
        }
      });

      xhr.addEventListener('load', () => {
        if (xhr.status === 200) {
          try {
            const response = JSON.parse(xhr.responseText);
            resolve({
              document_type: documentType,
              file_id: response.file_id || `file_${Date.now()}`,
              file: file,
              metadata: {
                document_number: response.document_number,
                issuing_authority: response.issuing_authority,
                expiration_date: response.expiration_date
              }
            });
          } catch (error) {
            reject(new Error('Invalid response from server'));
          }
        } else {
          reject(new Error(`Upload failed with status ${xhr.status}`));
        }
      });

      xhr.addEventListener('error', () => {
        reject(new Error('Network error during upload'));
      });

      xhr.addEventListener('abort', () => {
        reject(new Error('Upload cancelled'));
      });

      // For demo purposes, simulate upload to a mock endpoint
      // In production, replace with your actual upload endpoint
      xhr.open('POST', '/api/v1/onboarding/documents/upload');
      
      // Add authentication headers if needed
      // xhr.setRequestHeader('Authorization', `Bearer ${token}`);
      
      xhr.send(formData);
    });
  }, []);

  // Upload a single file
  const uploadSingleFile = useCallback(async (
    file: File,
    documentType: DocumentType
  ): Promise<DocumentUpload | null> => {
    try {
      setUploadState(prev => ({ ...prev, isUploading: true, error: null }));
      uploadStartTimeRef.current = Date.now();

      // Validate file
      const validation = validateDocument(file, documentType);
      if (!validation.isValid) {
        throw new Error(validation.errors.join(', '));
      }

      // Show warnings if any
      if (validation.warnings.length > 0) {
        validation.warnings.forEach(warning => {
          toast(warning, { icon: '⚠️' });
        });
      }

      let processedFile = file;

      // Compress images if enabled
      if (compressImages && file.type.startsWith('image/')) {
        try {
          processedFile = await compressImage(file, 0.8, 1920);
          toast.success(`Image compressed: ${formatFileSize(file.size)} → ${formatFileSize(processedFile.size)}`);
        } catch (error) {
          console.warn('Image compression failed, using original file:', error);
        }
      }

      // Upload file
      const upload = await uploadFileToServer(
        processedFile,
        documentType,
        (progress) => {
          setUploadState(prev => ({ ...prev, progress }));
          onUploadProgress?.(progress);
        }
      );

      // Generate thumbnail for images
      if (generateThumbnails && processedFile.type.startsWith('image/')) {
        try {
          const thumbnail = await createImageThumbnail(processedFile);
          // Store thumbnail in upload metadata or separate state
          console.log('Generated thumbnail:', thumbnail);
        } catch (error) {
          console.warn('Thumbnail generation failed:', error);
        }
      }

      setUploadState(prev => ({
        ...prev,
        isUploading: false,
        progress: null,
        uploadedFiles: [...prev.uploadedFiles, upload]
      }));

      onUploadComplete?.(upload);
      toast.success(`${DOCUMENT_CONFIGS[documentType].label} uploaded successfully`);

      return upload;
    } catch (error: any) {
      const errorMessage = error.message || 'Upload failed';
      
      setUploadState(prev => ({
        ...prev,
        isUploading: false,
        progress: null,
        error: errorMessage
      }));

      onUploadError?.(errorMessage, file);
      toast.error(errorMessage);
      
      return null;
    }
  }, [compressImages, generateThumbnails, onUploadComplete, onUploadError, onUploadProgress, uploadFileToServer]);

  // Upload multiple files
  const uploadFiles = useCallback(async (files: File[], documentType: DocumentType) => {
    if (files.length === 0) return;

    // Check file limit
    if (uploadState.uploadedFiles.length + files.length > maxFiles) {
      toast.error(`Maximum ${maxFiles} files allowed`);
      return;
    }

    // Validate files
    const { valid, invalid } = validateFiles(files, documentType);

    // Show validation errors
    invalid.forEach(({ file, errors }) => {
      toast.error(`${file.name}: ${errors.join(', ')}`);
    });

    if (valid.length === 0) return;

    // Upload files sequentially to avoid overwhelming the server
    for (const file of valid) {
      await uploadSingleFile(file, documentType);
    }
  }, [uploadState.uploadedFiles.length, maxFiles, validateFiles, uploadSingleFile]);

  // Remove uploaded file
  const removeFile = useCallback((fileId: string) => {
    setUploadState(prev => ({
      ...prev,
      uploadedFiles: prev.uploadedFiles.filter(upload => upload.file_id !== fileId)
    }));
    toast.success('File removed');
  }, []);

  // Clear all uploads
  const clearUploads = useCallback(() => {
    setUploadState({
      isUploading: false,
      progress: null,
      error: null,
      uploadedFiles: [],
      pendingFiles: []
    });
  }, []);

  // Retry failed upload
  const retryUpload = useCallback(async (file: File, documentType: DocumentType) => {
    await uploadSingleFile(file, documentType);
  }, [uploadSingleFile]);

  // Cancel current upload
  const cancelUpload = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }

    setUploadState(prev => ({
      ...prev,
      isUploading: false,
      progress: null,
      error: 'Upload cancelled'
    }));

    toast('Upload cancelled', { icon: '⏹️' });
  }, []);

  return {
    uploadState,
    uploadFiles,
    uploadSingleFile,
    removeFile,
    clearUploads,
    retryUpload,
    cancelUpload,
    validateFiles
  };
};

// Hook for managing document uploads by type
export interface UseDocumentManagerOptions {
  requiredDocuments: DocumentType[];
  optionalDocuments?: DocumentType[];
  onAllRequiredUploaded?: () => void;
}

export const useDocumentManager = (options: UseDocumentManagerOptions) => {
  const { requiredDocuments, optionalDocuments = [], onAllRequiredUploaded } = options;
  
  const [documentUploads, setDocumentUploads] = useState<Record<DocumentType, DocumentUpload[]>>({} as Record<DocumentType, DocumentUpload[]>);

  const upload = useDocumentUpload({
    onUploadComplete: (upload) => {
      setDocumentUploads(prev => ({
        ...prev,
        [upload.document_type]: [...(prev[upload.document_type] || []), upload]
      }));
    }
  });

  // Check if all required documents are uploaded
  const allRequiredUploaded = requiredDocuments.every(
    docType => documentUploads[docType] && documentUploads[docType].length > 0
  );

  // Trigger callback when all required documents are uploaded
  useEffect(() => {
    if (allRequiredUploaded && onAllRequiredUploaded) {
      onAllRequiredUploaded();
    }
  }, [allRequiredUploaded, onAllRequiredUploaded]);

  const getUploadedDocuments = useCallback((documentType: DocumentType) => {
    return documentUploads[documentType] || [];
  }, [documentUploads]);

  const getUploadProgress = useCallback(() => {
    const totalRequired = requiredDocuments.length;
    const uploadedRequired = requiredDocuments.filter(
      docType => documentUploads[docType] && documentUploads[docType].length > 0
    ).length;

    return {
      required: {
        total: totalRequired,
        uploaded: uploadedRequired,
        percentage: totalRequired > 0 ? (uploadedRequired / totalRequired) * 100 : 0
      },
      optional: {
        total: optionalDocuments.length,
        uploaded: optionalDocuments.filter(
          docType => documentUploads[docType] && documentUploads[docType].length > 0
        ).length
      }
    };
  }, [requiredDocuments, optionalDocuments, documentUploads]);

  return {
    ...upload,
    documentUploads,
    allRequiredUploaded,
    getUploadedDocuments,
    getUploadProgress
  };
};
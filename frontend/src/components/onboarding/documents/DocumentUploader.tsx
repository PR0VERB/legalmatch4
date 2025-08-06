import React, { useCallback, useState, useRef } from 'react';
import { Upload, X, FileText, Image, AlertCircle, CheckCircle } from 'lucide-react';
import { useDocumentUpload } from '../../../hooks/useDocumentUpload';
import { DOCUMENT_CONFIGS, formatFileSize } from '../../../utils/documentUtils';
import { ValidationMessage } from '../validation/ValidationMessage';
import type { DocumentType } from '../../../types/onboarding';

export interface DocumentUploaderProps {
  documentType: DocumentType;
  onUploadComplete?: (fileId: string) => void;
  onUploadError?: (error: string) => void;
  maxFiles?: number;
  disabled?: boolean;
  className?: string;
  showPreview?: boolean;
  compact?: boolean;
}

export const DocumentUploader: React.FC<DocumentUploaderProps> = ({
  documentType,
  onUploadComplete,
  onUploadError,
  maxFiles = 1,
  disabled = false,
  className = '',
  showPreview = true,
  compact = false
}) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const config = DOCUMENT_CONFIGS[documentType];

  const {
    uploadState,
    uploadFiles,
    removeFile,
    validateFiles,
    cancelUpload
  } = useDocumentUpload({
    maxFiles,
    onUploadComplete: (upload) => {
      onUploadComplete?.(upload.file_id!);
      setValidationErrors([]);
    },
    onUploadError: (error) => {
      onUploadError?.(error);
      setValidationErrors([error]);
    }
  });

  // Handle file selection
  const handleFileSelect = useCallback((files: FileList | null) => {
    if (!files || files.length === 0) return;

    const fileArray = Array.from(files);
    const { valid, invalid } = validateFiles(fileArray, documentType);

    // Set validation errors
    const errors = invalid.flatMap(({ errors }) => errors);
    setValidationErrors(errors);

    // Upload valid files
    if (valid.length > 0) {
      uploadFiles(valid, documentType);
    }
  }, [validateFiles, uploadFiles, documentType]);

  // Drag and drop handlers
  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) {
      setIsDragOver(true);
    }
  }, [disabled]);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);

    if (disabled) return;

    const files = e.dataTransfer.files;
    handleFileSelect(files);
  }, [disabled, handleFileSelect]);

  // File input change handler
  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    handleFileSelect(e.target.files);
    // Reset input value to allow selecting the same file again
    e.target.value = '';
  }, [handleFileSelect]);

  // Open file dialog
  const openFileDialog = useCallback(() => {
    if (!disabled && fileInputRef.current) {
      fileInputRef.current.click();
    }
  }, [disabled]);

  const hasUploads = uploadState.uploadedFiles.length > 0;
  const canUploadMore = uploadState.uploadedFiles.length < maxFiles;
  const isUploading = uploadState.isUploading;

  if (compact) {
    return (
      <div className={`space-y-2 ${className}`}>
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-neutral-700">
            {config.label}
            {config.required && <span className="text-red-500 ml-1">*</span>}
          </span>
          {!hasUploads && canUploadMore && (
            <button
              type="button"
              onClick={openFileDialog}
              disabled={disabled || isUploading}
              className="text-sm text-primary-600 hover:text-primary-700 disabled:opacity-50"
            >
              Upload
            </button>
          )}
        </div>

        {hasUploads && (
          <div className="space-y-1">
            {uploadState.uploadedFiles.map((upload, index) => (
              <div key={upload.file_id || index} className="flex items-center justify-between text-sm">
                <span className="text-neutral-600 truncate">
                  {upload.file?.name || 'Uploaded file'}
                </span>
                <button
                  type="button"
                  onClick={() => removeFile(upload.file_id!)}
                  className="text-red-500 hover:text-red-700 ml-2"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept={config.allowedTypes.join(',')}
          multiple={maxFiles > 1}
          onChange={handleInputChange}
          className="hidden"
          disabled={disabled}
        />

        {validationErrors.length > 0 && (
          <div className="space-y-1">
            {validationErrors.map((error, index) => (
              <ValidationMessage
                key={index}
                message={error}
                severity="error"
                size="sm"
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Upload Area */}
      <div
        className={`
          relative border-2 border-dashed rounded-lg p-6 transition-colors
          ${isDragOver 
            ? 'border-primary-400 bg-primary-50' 
            : 'border-neutral-300 hover:border-neutral-400'
          }
          ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
          ${isUploading ? 'pointer-events-none' : ''}
        `}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onClick={openFileDialog}
      >
        <div className="text-center">
          <div className="mx-auto w-12 h-12 mb-4">
            {config.icon === '📸' ? (
              <Image className="w-full h-full text-neutral-400" />
            ) : (
              <FileText className="w-full h-full text-neutral-400" />
            )}
          </div>

          <h3 className="text-lg font-medium text-neutral-900 mb-2">
            {config.label}
            {config.required && <span className="text-red-500 ml-1">*</span>}
          </h3>

          <p className="text-sm text-neutral-600 mb-4">
            {config.description}
          </p>

          {canUploadMore && !isUploading && (
            <div className="space-y-2">
              <button
                type="button"
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                disabled={disabled}
              >
                <Upload className="w-4 h-4 mr-2" />
                Choose {maxFiles > 1 ? 'Files' : 'File'}
              </button>
              <p className="text-xs text-neutral-500">
                or drag and drop {maxFiles > 1 ? 'files' : 'a file'} here
              </p>
            </div>
          )}

          {isUploading && uploadState.progress && (
            <div className="space-y-2">
              <div className="flex items-center justify-center space-x-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary-600"></div>
                <span className="text-sm text-primary-600">
                  Uploading... {uploadState.progress.percentage}%
                </span>
              </div>
              <div className="w-full bg-neutral-200 rounded-full h-2">
                <div 
                  className="bg-primary-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${uploadState.progress.percentage}%` }}
                />
              </div>
              {uploadState.progress.timeRemaining && uploadState.progress.timeRemaining > 0 && (
                <p className="text-xs text-neutral-500">
                  {Math.ceil(uploadState.progress.timeRemaining)} seconds remaining
                </p>
              )}
              <button
                type="button"
                onClick={cancelUpload}
                className="text-xs text-red-600 hover:text-red-700"
              >
                Cancel
              </button>
            </div>
          )}

          <div className="mt-4 text-xs text-neutral-500">
            <p>Accepted formats: {config.allowedTypes.join(', ')}</p>
            <p>Maximum size: {formatFileSize(config.maxSize)}</p>
            {maxFiles > 1 && <p>Maximum files: {maxFiles}</p>}
          </div>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept={config.allowedTypes.join(',')}
          multiple={maxFiles > 1}
          onChange={handleInputChange}
          className="hidden"
          disabled={disabled}
        />
      </div>

      {/* Validation Errors */}
      {validationErrors.length > 0 && (
        <div className="space-y-2">
          {validationErrors.map((error, index) => (
            <ValidationMessage
              key={index}
              message={error}
              severity="error"
            />
          ))}
        </div>
      )}

      {/* Upload Error */}
      {uploadState.error && (
        <ValidationMessage
          message={uploadState.error}
          severity="error"
        />
      )}

      {/* Uploaded Files */}
      {hasUploads && showPreview && (
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-neutral-900">
            Uploaded Files ({uploadState.uploadedFiles.length})
          </h4>
          <div className="space-y-2">
            {uploadState.uploadedFiles.map((upload, index) => (
              <div
                key={upload.file_id || index}
                className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg"
              >
                <div className="flex items-center space-x-3">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  <div>
                    <p className="text-sm font-medium text-green-800">
                      {upload.file?.name || 'Uploaded file'}
                    </p>
                    {upload.file && (
                      <p className="text-xs text-green-600">
                        {formatFileSize(upload.file.size)}
                      </p>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeFile(upload.file_id!)}
                  className="text-green-600 hover:text-green-800"
                  title="Remove file"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Upload More Button */}
      {hasUploads && canUploadMore && !isUploading && (
        <button
          type="button"
          onClick={openFileDialog}
          disabled={disabled}
          className="w-full py-2 px-4 border border-neutral-300 rounded-md text-sm font-medium text-neutral-700 bg-white hover:bg-neutral-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50"
        >
          <Upload className="w-4 h-4 mr-2 inline" />
          Upload Another File
        </button>
      )}
    </div>
  );
};

// Multiple document uploader for handling different document types
export interface MultiDocumentUploaderProps {
  documentTypes: DocumentType[];
  onUploadComplete?: (documentType: DocumentType, fileId: string) => void;
  onUploadError?: (documentType: DocumentType, error: string) => void;
  className?: string;
  layout?: 'grid' | 'list';
  showProgress?: boolean;
}

export const MultiDocumentUploader: React.FC<MultiDocumentUploaderProps> = ({
  documentTypes,
  onUploadComplete,
  onUploadError,
  className = '',
  layout = 'grid',
  showProgress = true
}) => {
  const [uploadProgress, setUploadProgress] = useState<Record<DocumentType, boolean>>({} as Record<DocumentType, boolean>);

  const handleUploadComplete = useCallback((documentType: DocumentType, fileId: string) => {
    setUploadProgress(prev => ({ ...prev, [documentType]: true }));
    onUploadComplete?.(documentType, fileId);
  }, [onUploadComplete]);

  const totalDocuments = documentTypes.length;
  const completedDocuments = Object.values(uploadProgress).filter(Boolean).length;
  const progressPercentage = totalDocuments > 0 ? (completedDocuments / totalDocuments) * 100 : 0;

  return (
    <div className={`space-y-6 ${className}`}>
      {showProgress && (
        <div className="bg-white border border-neutral-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-neutral-900">Upload Progress</h3>
            <span className="text-sm text-neutral-600">
              {completedDocuments} of {totalDocuments} completed
            </span>
          </div>
          <div className="w-full bg-neutral-200 rounded-full h-2">
            <div 
              className="bg-primary-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
        </div>
      )}

      <div className={
        layout === 'grid' 
          ? 'grid grid-cols-1 md:grid-cols-2 gap-6'
          : 'space-y-6'
      }>
        {documentTypes.map(documentType => (
          <DocumentUploader
            key={documentType}
            documentType={documentType}
            onUploadComplete={(fileId) => handleUploadComplete(documentType, fileId)}
            onUploadError={(error) => onUploadError?.(documentType, error)}
            compact={layout === 'list'}
          />
        ))}
      </div>
    </div>
  );
};
import React, { useState, useCallback, useMemo } from 'react';
import { FileText, Upload, CheckCircle, AlertCircle, Eye, Download, Trash2 } from 'lucide-react';
import { DocumentUploader, MultiDocumentUploader } from './DocumentUploader';
import { DocumentGrid, DocumentList } from './DocumentPreview';
import { useDocumentManager } from '../../../hooks/useDocumentUpload';
import { DOCUMENT_CONFIGS, getRequiredDocuments, getOptionalDocuments, getDocumentsByCategory } from '../../../utils/documentUtils';
import Button from '../../ui/Button';
import type { DocumentType, DocumentUpload } from '../../../types/onboarding';

export interface DocumentManagerProps {
  onDocumentsChange?: (documents: Record<DocumentType, DocumentUpload[]>) => void;
  onValidationChange?: (isValid: boolean) => void;
  initialDocuments?: Record<DocumentType, DocumentUpload[]>;
  showCategories?: boolean;
  allowOptional?: boolean;
  layout?: 'grid' | 'list' | 'compact';
  className?: string;
}

export const DocumentManager: React.FC<DocumentManagerProps> = ({
  onDocumentsChange,
  onValidationChange,
  initialDocuments = {},
  showCategories = true,
  allowOptional = true,
  layout = 'grid',
  className = ''
}) => {
  const [activeTab, setActiveTab] = useState<'upload' | 'manage'>('upload');
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'credential' | 'personal' | 'professional' | 'optional'>('all');

  const requiredDocuments = getRequiredDocuments();
  const optionalDocuments = allowOptional ? getOptionalDocuments() : [];
  const allDocuments = [...requiredDocuments, ...optionalDocuments];

  const {
    documentUploads,
    allRequiredUploaded,
    uploadFiles,
    removeFile,
    getUploadedDocuments,
    getUploadProgress
  } = useDocumentManager({
    requiredDocuments,
    optionalDocuments,
    onAllRequiredUploaded: () => {
      onValidationChange?.(true);
    }
  });

  // Notify parent of document changes
  React.useEffect(() => {
    onDocumentsChange?.(documentUploads);
  }, [documentUploads, onDocumentsChange]);

  // Notify parent of validation changes
  React.useEffect(() => {
    onValidationChange?.(allRequiredUploaded);
  }, [allRequiredUploaded, onValidationChange]);

  const progress = getUploadProgress();
  const categorizedDocuments = getDocumentsByCategory(allDocuments);

  // Filter documents by category
  const filteredDocuments = useMemo(() => {
    if (selectedCategory === 'all') return allDocuments;
    return categorizedDocuments[selectedCategory] || [];
  }, [selectedCategory, allDocuments, categorizedDocuments]);

  // Get uploaded documents for display
  const uploadedDocumentsForDisplay = useMemo(() => {
    return filteredDocuments.reduce((acc, docType) => {
      const uploads = getUploadedDocuments(docType);
      if (uploads.length > 0) {
        acc[docType] = uploads;
      }
      return acc;
    }, {} as Record<DocumentType, DocumentUpload[]>);
  }, [filteredDocuments, getUploadedDocuments]);

  const handleDocumentUpload = useCallback((documentType: DocumentType, fileId: string) => {
    // Upload handling is managed by the hook
  }, []);

  const handleDocumentRemove = useCallback((documentType: DocumentType, uploadIndex: number) => {
    const uploads = getUploadedDocuments(documentType);
    const upload = uploads[uploadIndex];
    if (upload?.file_id) {
      removeFile(upload.file_id);
    }
  }, [getUploadedDocuments, removeFile]);

  const handleDownload = useCallback((documentType: DocumentType, uploadIndex: number) => {
    const uploads = getUploadedDocuments(documentType);
    const upload = uploads[uploadIndex];
    if (upload?.file) {
      const url = URL.createObjectURL(upload.file);
      const a = document.createElement('a');
      a.href = url;
      a.download = upload.file.name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  }, [getUploadedDocuments]);

  const categoryTabs = [
    { key: 'all', label: 'All Documents', count: allDocuments.length },
    { key: 'credential', label: 'Credentials', count: categorizedDocuments.credential.length },
    { key: 'personal', label: 'Personal', count: categorizedDocuments.personal.length },
    { key: 'professional', label: 'Professional', count: categorizedDocuments.professional.length },
    ...(allowOptional ? [{ key: 'optional', label: 'Optional', count: categorizedDocuments.optional.length }] : [])
  ];

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Progress Overview */}
      <div className="bg-white border border-neutral-200 rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-neutral-900">Document Upload Progress</h2>
          <div className="flex items-center space-x-2">
            {allRequiredUploaded ? (
              <div className="flex items-center space-x-1 text-green-600">
                <CheckCircle className="w-5 h-5" />
                <span className="text-sm font-medium">All Required Complete</span>
              </div>
            ) : (
              <div className="flex items-center space-x-1 text-amber-600">
                <AlertCircle className="w-5 h-5" />
                <span className="text-sm font-medium">
                  {progress.required.uploaded} of {progress.required.total} Required
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Progress Bars */}
        <div className="space-y-3">
          <div>
            <div className="flex justify-between text-sm text-neutral-600 mb-1">
              <span>Required Documents</span>
              <span>{progress.required.uploaded}/{progress.required.total}</span>
            </div>
            <div className="w-full bg-neutral-200 rounded-full h-2">
              <div 
                className="bg-primary-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${progress.required.percentage}%` }}
              />
            </div>
          </div>

          {allowOptional && (
            <div>
              <div className="flex justify-between text-sm text-neutral-600 mb-1">
                <span>Optional Documents</span>
                <span>{progress.optional.uploaded}/{progress.optional.total}</span>
              </div>
              <div className="w-full bg-neutral-200 rounded-full h-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ 
                    width: progress.optional.total > 0 
                      ? `${(progress.optional.uploaded / progress.optional.total) * 100}%` 
                      : '0%' 
                  }}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-neutral-200">
        <nav className="flex space-x-8">
          <button
            type="button"
            onClick={() => setActiveTab('upload')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'upload'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-neutral-500 hover:text-neutral-700 hover:border-neutral-300'
            }`}
          >
            <Upload className="w-4 h-4 inline mr-2" />
            Upload Documents
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('manage')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'manage'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-neutral-500 hover:text-neutral-700 hover:border-neutral-300'
            }`}
          >
            <FileText className="w-4 h-4 inline mr-2" />
            Manage Documents
          </button>
        </nav>
      </div>

      {/* Category Filter */}
      {showCategories && (
        <div className="flex flex-wrap gap-2">
          {categoryTabs.map(tab => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setSelectedCategory(tab.key as any)}
              className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                selectedCategory === tab.key
                  ? 'bg-primary-100 text-primary-700 border border-primary-200'
                  : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200 border border-neutral-200'
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>
      )}

      {/* Content */}
      {activeTab === 'upload' ? (
        <div className="space-y-6">
          {layout === 'compact' ? (
            <div className="space-y-4">
              {filteredDocuments.map(documentType => {
                const uploads = getUploadedDocuments(documentType);
                const hasUploads = uploads.length > 0;
                
                return (
                  <div key={documentType} className="border border-neutral-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <div className="text-2xl">{DOCUMENT_CONFIGS[documentType].icon}</div>
                        <div>
                          <h3 className="font-medium text-neutral-900">
                            {DOCUMENT_CONFIGS[documentType].label}
                            {DOCUMENT_CONFIGS[documentType].required && (
                              <span className="text-red-500 ml-1">*</span>
                            )}
                          </h3>
                          <p className="text-sm text-neutral-600">
                            {DOCUMENT_CONFIGS[documentType].description}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        {hasUploads ? (
                          <div className="flex items-center space-x-1 text-green-600">
                            <CheckCircle className="w-4 h-4" />
                            <span className="text-sm">Uploaded</span>
                          </div>
                        ) : (
                          <DocumentUploader
                            documentType={documentType}
                            onUploadComplete={(fileId) => handleDocumentUpload(documentType, fileId)}
                            compact={true}
                          />
                        )}
                      </div>
                    </div>

                    {hasUploads && (
                      <div className="space-y-2">
                        {uploads.map((upload, index) => (
                          <div key={upload.file_id || index} className="flex items-center justify-between text-sm bg-green-50 border border-green-200 rounded p-2">
                            <span className="text-green-800">{upload.file?.name}</span>
                            <div className="flex space-x-1">
                              <button
                                type="button"
                                onClick={() => handleDownload(documentType, index)}
                                className="text-green-600 hover:text-green-800"
                                title="Download"
                              >
                                <Download className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDocumentRemove(documentType, index)}
                                className="text-red-600 hover:text-red-800"
                                title="Remove"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <MultiDocumentUploader
              documentTypes={filteredDocuments}
              onUploadComplete={handleDocumentUpload}
              layout={layout}
            />
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {Object.keys(uploadedDocumentsForDisplay).length === 0 ? (
            <div className="text-center py-12 text-neutral-500">
              <FileText className="w-16 h-16 mx-auto mb-4 text-neutral-300" />
              <h3 className="text-lg font-medium mb-2">No Documents Uploaded</h3>
              <p className="text-sm">Upload some documents to manage them here.</p>
              <Button
                onClick={() => setActiveTab('upload')}
                className="mt-4"
              >
                <Upload className="w-4 h-4 mr-2" />
                Upload Documents
              </Button>
            </div>
          ) : (
            <div className="space-y-6">
              {Object.entries(uploadedDocumentsForDisplay).map(([documentType, uploads]) => (
                <div key={documentType} className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-medium text-neutral-900">
                      {DOCUMENT_CONFIGS[documentType as DocumentType].label}
                    </h3>
                    <span className="text-sm text-neutral-500">
                      {uploads.length} file{uploads.length !== 1 ? 's' : ''}
                    </span>
                  </div>

                  {layout === 'grid' ? (
                    <DocumentGrid
                      documents={uploads}
                      onRemove={(index) => handleDocumentRemove(documentType as DocumentType, index)}
                      onDownload={(index) => handleDownload(documentType as DocumentType, index)}
                    />
                  ) : (
                    <DocumentList
                      documents={uploads}
                      onRemove={(index) => handleDocumentRemove(documentType as DocumentType, index)}
                      onDownload={(index) => handleDownload(documentType as DocumentType, index)}
                    />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// Simplified document manager for specific document types
export interface SimpleDocumentManagerProps {
  documentTypes: DocumentType[];
  title?: string;
  description?: string;
  onComplete?: (documents: Record<DocumentType, DocumentUpload[]>) => void;
  className?: string;
}

export const SimpleDocumentManager: React.FC<SimpleDocumentManagerProps> = ({
  documentTypes,
  title = 'Upload Documents',
  description,
  onComplete,
  className = ''
}) => {
  const [isComplete, setIsComplete] = useState(false);

  const requiredTypes = documentTypes.filter(type => DOCUMENT_CONFIGS[type].required);
  const optionalTypes = documentTypes.filter(type => !DOCUMENT_CONFIGS[type].required);

  const {
    documentUploads,
    allRequiredUploaded
  } = useDocumentManager({
    requiredDocuments: requiredTypes,
    optionalDocuments: optionalTypes
  });

  React.useEffect(() => {
    if (allRequiredUploaded && !isComplete) {
      setIsComplete(true);
      onComplete?.(documentUploads);
    }
  }, [allRequiredUploaded, isComplete, documentUploads, onComplete]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="text-center">
        <h2 className="text-xl font-semibold text-neutral-900 mb-2">{title}</h2>
        {description && (
          <p className="text-neutral-600">{description}</p>
        )}
      </div>

      <MultiDocumentUploader
        documentTypes={documentTypes}
        layout="grid"
        showProgress={true}
      />

      {isComplete && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
          <CheckCircle className="w-8 h-8 text-green-500 mx-auto mb-2" />
          <h3 className="text-lg font-medium text-green-800 mb-1">
            All Required Documents Uploaded!
          </h3>
          <p className="text-sm text-green-600">
            You can continue to the next step or upload additional optional documents.
          </p>
        </div>
      )}
    </div>
  );
};
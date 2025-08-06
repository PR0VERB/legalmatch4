import React, { useState, useEffect, useCallback } from 'react';
import { Eye, Download, X, FileText, Image, File, Maximize2, Minimize2 } from 'lucide-react';
import { formatFileSize, canPreviewFile, generateFilePreviewUrl, revokeFileUrl } from '../../../utils/documentUtils';
import type { DocumentUpload } from '../../../types/onboarding';

export interface DocumentPreviewProps {
  document: DocumentUpload;
  onRemove?: () => void;
  onDownload?: () => void;
  className?: string;
  showActions?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const DocumentPreview: React.FC<DocumentPreviewProps> = ({
  document,
  onRemove,
  onDownload,
  className = '',
  showActions = true,
  size = 'md'
}) => {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [imageError, setImageError] = useState(false);

  const file = document.file;
  const canPreview = file && canPreviewFile(file);

  // Generate preview URL
  useEffect(() => {
    if (file && canPreview) {
      const url = generateFilePreviewUrl(file);
      setPreviewUrl(url);

      return () => {
        revokeFileUrl(url);
      };
    }
  }, [file, canPreview]);

  const handleImageError = useCallback(() => {
    setImageError(true);
  }, []);

  const toggleFullscreen = useCallback(() => {
    setIsFullscreen(!isFullscreen);
  }, [isFullscreen]);

  const getFileIcon = () => {
    if (!file) return <File className="w-8 h-8 text-neutral-400" />;

    if (file.type.startsWith('image/')) {
      return <Image className="w-8 h-8 text-blue-500" />;
    }
    if (file.type === 'application/pdf') {
      return <FileText className="w-8 h-8 text-red-500" />;
    }
    return <File className="w-8 h-8 text-neutral-400" />;
  };

  const sizeClasses = {
    sm: 'w-20 h-20',
    md: 'w-32 h-32',
    lg: 'w-48 h-48'
  };

  if (!file) {
    return (
      <div className={`border border-neutral-200 rounded-lg p-4 ${className}`}>
        <div className="text-center text-neutral-500">
          <File className="w-8 h-8 mx-auto mb-2" />
          <p className="text-sm">No file available</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className={`border border-neutral-200 rounded-lg overflow-hidden ${className}`}>
        {/* Preview Area */}
        <div className={`relative ${sizeClasses[size]} bg-neutral-50 flex items-center justify-center`}>
          {canPreview && previewUrl && !imageError ? (
            file.type.startsWith('image/') ? (
              <img
                src={previewUrl}
                alt={file.name}
                className="w-full h-full object-cover"
                onError={handleImageError}
              />
            ) : (
              <iframe
                src={previewUrl}
                title={file.name}
                className="w-full h-full border-0"
                onError={handleImageError}
              />
            )
          ) : (
            <div className="text-center">
              {getFileIcon()}
              <p className="text-xs text-neutral-500 mt-1 truncate px-2">
                {file.name.split('.').pop()?.toUpperCase()}
              </p>
            </div>
          )}

          {/* Overlay Actions */}
          {showActions && (
            <div className="absolute inset-0 bg-black bg-opacity-0 hover:bg-opacity-50 transition-all duration-200 flex items-center justify-center opacity-0 hover:opacity-100">
              <div className="flex space-x-2">
                {canPreview && (
                  <button
                    type="button"
                    onClick={toggleFullscreen}
                    className="p-2 bg-white rounded-full shadow-lg hover:bg-neutral-50"
                    title="Preview"
                  >
                    <Eye className="w-4 h-4 text-neutral-600" />
                  </button>
                )}
                
                {onDownload && (
                  <button
                    type="button"
                    onClick={onDownload}
                    className="p-2 bg-white rounded-full shadow-lg hover:bg-neutral-50"
                    title="Download"
                  >
                    <Download className="w-4 h-4 text-neutral-600" />
                  </button>
                )}
                
                {onRemove && (
                  <button
                    type="button"
                    onClick={onRemove}
                    className="p-2 bg-white rounded-full shadow-lg hover:bg-red-50"
                    title="Remove"
                  >
                    <X className="w-4 h-4 text-red-600" />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* File Info */}
        <div className="p-3 bg-white">
          <h4 className="text-sm font-medium text-neutral-900 truncate" title={file.name}>
            {file.name}
          </h4>
          <div className="flex items-center justify-between mt-1">
            <span className="text-xs text-neutral-500">
              {formatFileSize(file.size)}
            </span>
            <span className="text-xs text-neutral-500">
              {file.type.split('/')[1]?.toUpperCase()}
            </span>
          </div>
        </div>
      </div>

      {/* Fullscreen Modal */}
      {isFullscreen && canPreview && previewUrl && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-90 flex items-center justify-center p-4">
          <div className="relative max-w-full max-h-full">
            <button
              type="button"
              onClick={toggleFullscreen}
              className="absolute top-4 right-4 p-2 bg-white rounded-full shadow-lg hover:bg-neutral-50 z-10"
            >
              <Minimize2 className="w-5 h-5 text-neutral-600" />
            </button>

            {file.type.startsWith('image/') ? (
              <img
                src={previewUrl}
                alt={file.name}
                className="max-w-full max-h-full object-contain"
              />
            ) : (
              <iframe
                src={previewUrl}
                title={file.name}
                className="w-full h-full min-w-[80vw] min-h-[80vh] border-0 bg-white rounded-lg"
              />
            )}

            <div className="absolute bottom-4 left-4 right-4 bg-white bg-opacity-90 rounded-lg p-3">
              <h3 className="font-medium text-neutral-900">{file.name}</h3>
              <p className="text-sm text-neutral-600">
                {formatFileSize(file.size)} • {file.type}
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

// Document grid for multiple previews
export interface DocumentGridProps {
  documents: DocumentUpload[];
  onRemove?: (index: number) => void;
  onDownload?: (index: number) => void;
  className?: string;
  columns?: number;
  size?: 'sm' | 'md' | 'lg';
}

export const DocumentGrid: React.FC<DocumentGridProps> = ({
  documents,
  onRemove,
  onDownload,
  className = '',
  columns = 3,
  size = 'md'
}) => {
  if (documents.length === 0) {
    return (
      <div className={`text-center py-8 text-neutral-500 ${className}`}>
        <FileText className="w-12 h-12 mx-auto mb-3 text-neutral-300" />
        <p>No documents uploaded yet</p>
      </div>
    );
  }

  const gridCols = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
  };

  return (
    <div className={`grid ${gridCols[columns as keyof typeof gridCols]} gap-4 ${className}`}>
      {documents.map((document, index) => (
        <DocumentPreview
          key={document.file_id || index}
          document={document}
          onRemove={onRemove ? () => onRemove(index) : undefined}
          onDownload={onDownload ? () => onDownload(index) : undefined}
          size={size}
        />
      ))}
    </div>
  );
};

// Document list view
export interface DocumentListProps {
  documents: DocumentUpload[];
  onRemove?: (index: number) => void;
  onDownload?: (index: number) => void;
  onPreview?: (index: number) => void;
  className?: string;
  showThumbnails?: boolean;
}

export const DocumentList: React.FC<DocumentListProps> = ({
  documents,
  onRemove,
  onDownload,
  onPreview,
  className = '',
  showThumbnails = true
}) => {
  if (documents.length === 0) {
    return (
      <div className={`text-center py-8 text-neutral-500 ${className}`}>
        <FileText className="w-12 h-12 mx-auto mb-3 text-neutral-300" />
        <p>No documents uploaded yet</p>
      </div>
    );
  }

  return (
    <div className={`space-y-3 ${className}`}>
      {documents.map((document, index) => {
        const file = document.file;
        if (!file) return null;

        return (
          <div
            key={document.file_id || index}
            className="flex items-center space-x-4 p-4 border border-neutral-200 rounded-lg hover:bg-neutral-50"
          >
            {/* Thumbnail */}
            {showThumbnails && (
              <div className="flex-shrink-0">
                <DocumentPreview
                  document={document}
                  size="sm"
                  showActions={false}
                  className="w-16 h-16"
                />
              </div>
            )}

            {/* File Info */}
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-medium text-neutral-900 truncate">
                {file.name}
              </h4>
              <div className="flex items-center space-x-4 mt-1 text-xs text-neutral-500">
                <span>{formatFileSize(file.size)}</span>
                <span>{file.type.split('/')[1]?.toUpperCase()}</span>
                <span>Uploaded {new Date().toLocaleDateString()}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center space-x-2">
              {onPreview && canPreviewFile(file) && (
                <button
                  type="button"
                  onClick={() => onPreview(index)}
                  className="p-2 text-neutral-400 hover:text-neutral-600"
                  title="Preview"
                >
                  <Eye className="w-4 h-4" />
                </button>
              )}
              
              {onDownload && (
                <button
                  type="button"
                  onClick={() => onDownload(index)}
                  className="p-2 text-neutral-400 hover:text-neutral-600"
                  title="Download"
                >
                  <Download className="w-4 h-4" />
                </button>
              )}
              
              {onRemove && (
                <button
                  type="button"
                  onClick={() => onRemove(index)}
                  className="p-2 text-neutral-400 hover:text-red-600"
                  title="Remove"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

// Document thumbnail component
export interface DocumentThumbnailProps {
  document: DocumentUpload;
  size?: number;
  className?: string;
  onClick?: () => void;
}

export const DocumentThumbnail: React.FC<DocumentThumbnailProps> = ({
  document,
  size = 64,
  className = '',
  onClick
}) => {
  const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(null);
  const [error, setError] = useState(false);

  const file = document.file;

  useEffect(() => {
    if (file && file.type.startsWith('image/')) {
      const url = generateFilePreviewUrl(file);
      setThumbnailUrl(url);

      return () => {
        revokeFileUrl(url);
      };
    }
  }, [file]);

  const handleError = useCallback(() => {
    setError(true);
  }, []);

  const getFileIcon = () => {
    if (!file) return <File className="w-6 h-6 text-neutral-400" />;

    if (file.type.startsWith('image/')) {
      return <Image className="w-6 h-6 text-blue-500" />;
    }
    if (file.type === 'application/pdf') {
      return <FileText className="w-6 h-6 text-red-500" />;
    }
    return <File className="w-6 h-6 text-neutral-400" />;
  };

  return (
    <div
      className={`
        relative border border-neutral-200 rounded-lg overflow-hidden bg-neutral-50
        ${onClick ? 'cursor-pointer hover:border-neutral-300' : ''}
        ${className}
      `}
      style={{ width: size, height: size }}
      onClick={onClick}
    >
      {file && file.type.startsWith('image/') && thumbnailUrl && !error ? (
        <img
          src={thumbnailUrl}
          alt={file.name}
          className="w-full h-full object-cover"
          onError={handleError}
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center">
          {getFileIcon()}
        </div>
      )}

      {onClick && (
        <div className="absolute inset-0 bg-black bg-opacity-0 hover:bg-opacity-20 transition-all duration-200 flex items-center justify-center">
          <Maximize2 className="w-4 h-4 text-white opacity-0 hover:opacity-100" />
        </div>
      )}
    </div>
  );
};
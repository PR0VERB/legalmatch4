import React, { useState, useCallback } from 'react';
import { Bug, Send, X, AlertTriangle, CheckCircle, MessageSquare } from 'lucide-react';
import Button from '../../ui/Button';

export interface ErrorReport {
  id: string;
  type: 'bug' | 'feedback' | 'suggestion';
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  category: string;
  userAgent: string;
  url: string;
  timestamp: string;
  userId?: string;
  sessionId?: string;
  stackTrace?: string;
  reproductionSteps?: string[];
  expectedBehavior?: string;
  actualBehavior?: string;
  attachments?: File[];
}

export interface ErrorReportingProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (report: ErrorReport) => Promise<void>;
  initialError?: Error;
  initialContext?: Record<string, any>;
  className?: string;
}

export const ErrorReporting: React.FC<ErrorReportingProps> = ({
  isOpen,
  onClose,
  onSubmit,
  initialError,
  initialContext,
  className = ''
}) => {
  const [formData, setFormData] = useState({
    type: 'bug' as ErrorReport['type'],
    title: initialError?.message || '',
    description: '',
    severity: 'medium' as ErrorReport['severity'],
    category: 'onboarding',
    reproductionSteps: [''],
    expectedBehavior: '',
    actualBehavior: initialError?.message || '',
    userEmail: '',
    allowContact: false
  });

  const [attachments, setAttachments] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const handleInputChange = useCallback((field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  }, []);

  const handleStepChange = useCallback((index: number, value: string) => {
    setFormData(prev => ({
      ...prev,
      reproductionSteps: prev.reproductionSteps.map((step, i) => i === index ? value : step)
    }));
  }, []);

  const addReproductionStep = useCallback(() => {
    setFormData(prev => ({
      ...prev,
      reproductionSteps: [...prev.reproductionSteps, '']
    }));
  }, []);

  const removeReproductionStep = useCallback((index: number) => {
    setFormData(prev => ({
      ...prev,
      reproductionSteps: prev.reproductionSteps.filter((_, i) => i !== index)
    }));
  }, []);

  const handleFileUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    setAttachments(prev => [...prev, ...files]);
  }, []);

  const removeAttachment = useCallback((index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  }, []);

  const handleSubmit = useCallback(async (event: React.FormEvent) => {
    event.preventDefault();
    
    if (!formData.title.trim() || !formData.description.trim()) {
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus('idle');

    try {
      const report: ErrorReport = {
        id: `report_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        type: formData.type,
        title: formData.title.trim(),
        description: formData.description.trim(),
        severity: formData.severity,
        category: formData.category,
        userAgent: navigator.userAgent,
        url: window.location.href,
        timestamp: new Date().toISOString(),
        stackTrace: initialError?.stack,
        reproductionSteps: formData.reproductionSteps.filter(step => step.trim()),
        expectedBehavior: formData.expectedBehavior.trim() || undefined,
        actualBehavior: formData.actualBehavior.trim() || undefined,
        attachments: attachments.length > 0 ? attachments : undefined,
        sessionId: initialContext?.sessionId,
        userId: initialContext?.userId
      };

      await onSubmit(report);
      setSubmitStatus('success');
      
      // Auto-close after success
      setTimeout(() => {
        onClose();
        resetForm();
      }, 2000);
    } catch (error) {
      console.error('Failed to submit error report:', error);
      setSubmitStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  }, [formData, attachments, initialError, initialContext, onSubmit, onClose]);

  const resetForm = useCallback(() => {
    setFormData({
      type: 'bug',
      title: '',
      description: '',
      severity: 'medium',
      category: 'onboarding',
      reproductionSteps: [''],
      expectedBehavior: '',
      actualBehavior: '',
      userEmail: '',
      allowContact: false
    });
    setAttachments([]);
    setSubmitStatus('idle');
  }, []);

  const handleClose = useCallback(() => {
    onClose();
    resetForm();
  }, [onClose, resetForm]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        {/* Backdrop */}
        <div className="fixed inset-0 transition-opacity bg-neutral-500 bg-opacity-75" onClick={handleClose} />

        {/* Modal */}
        <div className={`inline-block w-full max-w-2xl p-6 my-8 overflow-hidden text-left align-middle transition-all transform bg-white shadow-xl rounded-lg ${className}`}>
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                <Bug className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h3 className="text-lg font-medium text-neutral-900">
                  Report an Issue
                </h3>
                <p className="text-sm text-neutral-600">
                  Help us improve by reporting bugs or sharing feedback
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleClose}
              className="text-neutral-400 hover:text-neutral-600"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Success/Error Status */}
          {submitStatus === 'success' && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-5 h-5 text-green-500" />
                <span className="text-sm font-medium text-green-800">
                  Thank you! Your report has been submitted successfully.
                </span>
              </div>
            </div>
          )}

          {submitStatus === 'error' && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-center space-x-2">
                <AlertTriangle className="w-5 h-5 text-red-500" />
                <span className="text-sm font-medium text-red-800">
                  Failed to submit report. Please try again.
                </span>
              </div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Report Type */}
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                Report Type
              </label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { value: 'bug', label: 'Bug Report', icon: Bug },
                  { value: 'feedback', label: 'Feedback', icon: MessageSquare },
                  { value: 'suggestion', label: 'Suggestion', icon: CheckCircle }
                ].map(({ value, label, icon: Icon }) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => handleInputChange('type', value)}
                    className={`p-3 border rounded-lg text-center transition-colors ${
                      formData.type === value
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-neutral-300 hover:border-neutral-400'
                    }`}
                  >
                    <Icon className="w-4 h-4 mx-auto mb-1" />
                    <div className="text-xs font-medium">{label}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Title */}
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-neutral-700 mb-2">
                Title <span className="text-red-500">*</span>
              </label>
              <input
                id="title"
                type="text"
                value={formData.title}
                onChange={(e) => handleInputChange('title', e.target.value)}
                placeholder="Brief description of the issue"
                className="w-full px-3 py-2 border border-neutral-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>

            {/* Severity */}
            <div>
              <label htmlFor="severity" className="block text-sm font-medium text-neutral-700 mb-2">
                Severity
              </label>
              <select
                id="severity"
                value={formData.severity}
                onChange={(e) => handleInputChange('severity', e.target.value)}
                className="w-full px-3 py-2 border border-neutral-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="low">Low - Minor issue</option>
                <option value="medium">Medium - Affects functionality</option>
                <option value="high">High - Blocks important features</option>
                <option value="critical">Critical - Prevents usage</option>
              </select>
            </div>

            {/* Description */}
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-neutral-700 mb-2">
                Description <span className="text-red-500">*</span>
              </label>
              <textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                placeholder="Detailed description of the issue or feedback"
                rows={4}
                className="w-full px-3 py-2 border border-neutral-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>

            {/* Reproduction Steps (for bugs) */}
            {formData.type === 'bug' && (
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Steps to Reproduce
                </label>
                <div className="space-y-2">
                  {formData.reproductionSteps.map((step, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <span className="text-sm text-neutral-500 w-6">{index + 1}.</span>
                      <input
                        type="text"
                        value={step}
                        onChange={(e) => handleStepChange(index, e.target.value)}
                        placeholder="Describe this step"
                        className="flex-1 px-3 py-2 border border-neutral-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                      />
                      {formData.reproductionSteps.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeReproductionStep(index)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={addReproductionStep}
                    className="text-sm text-blue-600 hover:text-blue-700"
                  >
                    + Add step
                  </button>
                </div>
              </div>
            )}

            {/* Expected vs Actual Behavior (for bugs) */}
            {formData.type === 'bug' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="expected" className="block text-sm font-medium text-neutral-700 mb-2">
                    Expected Behavior
                  </label>
                  <textarea
                    id="expected"
                    value={formData.expectedBehavior}
                    onChange={(e) => handleInputChange('expectedBehavior', e.target.value)}
                    placeholder="What should have happened?"
                    rows={3}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label htmlFor="actual" className="block text-sm font-medium text-neutral-700 mb-2">
                    Actual Behavior
                  </label>
                  <textarea
                    id="actual"
                    value={formData.actualBehavior}
                    onChange={(e) => handleInputChange('actualBehavior', e.target.value)}
                    placeholder="What actually happened?"
                    rows={3}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>
            )}

            {/* File Attachments */}
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                Attachments (Screenshots, logs, etc.)
              </label>
              <div className="space-y-2">
                <input
                  type="file"
                  multiple
                  accept="image/*,.txt,.log,.json"
                  onChange={handleFileUpload}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                />
                {attachments.length > 0 && (
                  <div className="space-y-1">
                    {attachments.map((file, index) => (
                      <div key={index} className="flex items-center justify-between p-2 bg-neutral-50 rounded">
                        <span className="text-sm text-neutral-700">{file.name}</span>
                        <button
                          type="button"
                          onClick={() => removeAttachment(index)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Contact Information */}
            <div className="space-y-3">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-neutral-700 mb-2">
                  Email (optional)
                </label>
                <input
                  id="email"
                  type="email"
                  value={formData.userEmail}
                  onChange={(e) => handleInputChange('userEmail', e.target.value)}
                  placeholder="your.email@example.com"
                  className="w-full px-3 py-2 border border-neutral-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div className="flex items-center">
                <input
                  id="allowContact"
                  type="checkbox"
                  checked={formData.allowContact}
                  onChange={(e) => handleInputChange('allowContact', e.target.checked)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-neutral-300 rounded"
                />
                <label htmlFor="allowContact" className="ml-2 text-sm text-neutral-700">
                  Allow us to contact you for follow-up questions
                </label>
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end space-x-3 pt-6 border-t border-neutral-200">
              <Button
                type="button"
                variant="outline"
                onClick={handleClose}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting || !formData.title.trim() || !formData.description.trim()}
              >
                {isSubmitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    Submit Report
                  </>
                )}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

// Hook for error reporting
export const useErrorReporting = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [reportContext, setReportContext] = useState<{
    error?: Error;
    context?: Record<string, any>;
  }>({});

  const openReportDialog = useCallback((error?: Error, context?: Record<string, any>) => {
    setReportContext({ error, context });
    setIsOpen(true);
  }, []);

  const closeReportDialog = useCallback(() => {
    setIsOpen(false);
    setReportContext({});
  }, []);

  const submitReport = useCallback(async (report: ErrorReport) => {
    // In a real application, send to error reporting service
    console.log('Error report submitted:', report);
    
    // Mock API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Example: await fetch('/api/error-reports', { method: 'POST', body: JSON.stringify(report) });
  }, []);

  return {
    isOpen,
    openReportDialog,
    closeReportDialog,
    submitReport,
    reportContext
  };
};

// Error reporting button component
export interface ErrorReportButtonProps {
  error?: Error;
  context?: Record<string, any>;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'primary' | 'outline' | 'ghost';
}

export const ErrorReportButton: React.FC<ErrorReportButtonProps> = ({
  error,
  context,
  className = '',
  size = 'sm',
  variant = 'outline'
}) => {
  const { isOpen, openReportDialog, closeReportDialog, submitReport, reportContext } = useErrorReporting();

  const handleClick = useCallback(() => {
    openReportDialog(error, context);
  }, [openReportDialog, error, context]);

  return (
    <>
      <Button
        onClick={handleClick}
        size={size}
        variant={variant}
        className={className}
      >
        <Bug className="w-4 h-4 mr-2" />
        Report Issue
      </Button>

      <ErrorReporting
        isOpen={isOpen}
        onClose={closeReportDialog}
        onSubmit={submitReport}
        initialError={reportContext.error}
        initialContext={reportContext.context}
      />
    </>
  );
};
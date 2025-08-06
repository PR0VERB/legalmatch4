import React, { useState, useCallback, useRef, useEffect } from 'react';
import { HelpCircle, X, ChevronRight, ExternalLink, Lightbulb, AlertTriangle, Info } from 'lucide-react';

export interface HelpContent {
  id: string;
  title: string;
  content: string;
  type: 'tip' | 'warning' | 'info' | 'example';
  category?: string;
  relatedFields?: string[];
  links?: Array<{
    text: string;
    url: string;
    external?: boolean;
  }>;
  videoUrl?: string;
  imageUrl?: string;
}

export interface ContextualHelpProps {
  content: HelpContent[];
  fieldName?: string;
  stepNumber?: number;
  className?: string;
  position?: 'top' | 'bottom' | 'left' | 'right';
  trigger?: 'hover' | 'click' | 'focus';
  showIcon?: boolean;
  iconSize?: 'sm' | 'md' | 'lg';
  maxWidth?: string;
}

export const ContextualHelp: React.FC<ContextualHelpProps> = ({
  content,
  fieldName,
  stepNumber,
  className = '',
  position = 'right',
  trigger = 'click',
  showIcon = true,
  iconSize = 'md',
  maxWidth = 'max-w-sm'
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeContentId, setActiveContentId] = useState<string | null>(null);
  const helpRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  // Filter content based on field name or step
  const relevantContent = content.filter(item => {
    if (fieldName && item.relatedFields?.includes(fieldName)) return true;
    if (stepNumber && item.category === `step-${stepNumber}`) return true;
    if (!fieldName && !stepNumber) return true;
    return false;
  });

  const handleToggle = useCallback(() => {
    setIsOpen(!isOpen);
    if (!isOpen && relevantContent.length > 0) {
      setActiveContentId(relevantContent[0].id);
    }
  }, [isOpen, relevantContent]);

  const handleMouseEnter = useCallback(() => {
    if (trigger === 'hover') {
      setIsOpen(true);
      if (relevantContent.length > 0) {
        setActiveContentId(relevantContent[0].id);
      }
    }
  }, [trigger, relevantContent]);

  const handleMouseLeave = useCallback(() => {
    if (trigger === 'hover') {
      setIsOpen(false);
    }
  }, [trigger]);

  const handleFocus = useCallback(() => {
    if (trigger === 'focus') {
      setIsOpen(true);
      if (relevantContent.length > 0) {
        setActiveContentId(relevantContent[0].id);
      }
    }
  }, [trigger, relevantContent]);

  const handleBlur = useCallback(() => {
    if (trigger === 'focus') {
      // Delay to allow clicking on help content
      setTimeout(() => setIsOpen(false), 150);
    }
  }, [trigger]);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        helpRef.current &&
        !helpRef.current.contains(event.target as Node) &&
        !triggerRef.current?.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  const getIconSize = () => {
    switch (iconSize) {
      case 'sm': return 'w-3 h-3';
      case 'lg': return 'w-5 h-5';
      default: return 'w-4 h-4';
    }
  };

  const getTypeIcon = (type: HelpContent['type']) => {
    switch (type) {
      case 'tip': return <Lightbulb className="w-4 h-4 text-yellow-500" />;
      case 'warning': return <AlertTriangle className="w-4 h-4 text-orange-500" />;
      case 'info': return <Info className="w-4 h-4 text-blue-500" />;
      case 'example': return <HelpCircle className="w-4 h-4 text-green-500" />;
      default: return <Info className="w-4 h-4 text-blue-500" />;
    }
  };

  const getTypeStyles = (type: HelpContent['type']) => {
    switch (type) {
      case 'tip': return 'bg-yellow-50 border-yellow-200 text-yellow-800';
      case 'warning': return 'bg-orange-50 border-orange-200 text-orange-800';
      case 'info': return 'bg-blue-50 border-blue-200 text-blue-800';
      case 'example': return 'bg-green-50 border-green-200 text-green-800';
      default: return 'bg-blue-50 border-blue-200 text-blue-800';
    }
  };

  const activeContent = relevantContent.find(item => item.id === activeContentId);

  if (relevantContent.length === 0) return null;

  return (
    <div className={`relative inline-block ${className}`}>
      {/* Trigger */}
      <button
        ref={triggerRef}
        type="button"
        onClick={trigger === 'click' ? handleToggle : undefined}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onFocus={handleFocus}
        onBlur={handleBlur}
        className="text-neutral-400 hover:text-neutral-600 focus:outline-none focus:text-neutral-600"
        aria-label="Show help"
      >
        {showIcon && <HelpCircle className={getIconSize()} />}
      </button>

      {/* Help Panel */}
      {isOpen && (
        <div
          ref={helpRef}
          className={`
            absolute z-50 ${maxWidth} bg-white border border-neutral-200 rounded-lg shadow-lg
            ${position === 'top' ? 'bottom-full mb-2' : ''}
            ${position === 'bottom' ? 'top-full mt-2' : ''}
            ${position === 'left' ? 'right-full mr-2' : ''}
            ${position === 'right' ? 'left-full ml-2' : ''}
          `}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-3 border-b border-neutral-200">
            <h3 className="text-sm font-medium text-neutral-900">
              {relevantContent.length === 1 ? 'Help' : 'Help Topics'}
            </h3>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-neutral-400 hover:text-neutral-600"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Content */}
          <div className="max-h-80 overflow-y-auto">
            {relevantContent.length === 1 ? (
              // Single content item
              <div className="p-4">
                <HelpContentDisplay content={relevantContent[0]} />
              </div>
            ) : (
              // Multiple content items with navigation
              <div className="flex">
                {/* Sidebar */}
                <div className="w-1/3 border-r border-neutral-200">
                  <div className="p-2 space-y-1">
                    {relevantContent.map(item => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveContentId(item.id)}
                        className={`
                          w-full text-left px-2 py-1 text-xs rounded transition-colors
                          ${activeContentId === item.id
                            ? 'bg-primary-50 text-primary-700'
                            : 'text-neutral-600 hover:bg-neutral-50'
                          }
                        `}
                      >
                        <div className="flex items-center space-x-1">
                          {getTypeIcon(item.type)}
                          <span className="truncate">{item.title}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Content */}
                <div className="flex-1 p-4">
                  {activeContent && <HelpContentDisplay content={activeContent} />}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// Component to display help content
interface HelpContentDisplayProps {
  content: HelpContent;
}

const HelpContentDisplay: React.FC<HelpContentDisplayProps> = ({ content }) => {
  const getTypeIcon = (type: HelpContent['type']) => {
    switch (type) {
      case 'tip': return <Lightbulb className="w-4 h-4 text-yellow-500" />;
      case 'warning': return <AlertTriangle className="w-4 h-4 text-orange-500" />;
      case 'info': return <Info className="w-4 h-4 text-blue-500" />;
      case 'example': return <HelpCircle className="w-4 h-4 text-green-500" />;
      default: return <Info className="w-4 h-4 text-blue-500" />;
    }
  };

  const getTypeStyles = (type: HelpContent['type']) => {
    switch (type) {
      case 'tip': return 'bg-yellow-50 border-yellow-200 text-yellow-800';
      case 'warning': return 'bg-orange-50 border-orange-200 text-orange-800';
      case 'info': return 'bg-blue-50 border-blue-200 text-blue-800';
      case 'example': return 'bg-green-50 border-green-200 text-green-800';
      default: return 'bg-blue-50 border-blue-200 text-blue-800';
    }
  };

  return (
    <div className="space-y-3">
      {/* Title */}
      <div className="flex items-center space-x-2">
        {getTypeIcon(content.type)}
        <h4 className="text-sm font-medium text-neutral-900">{content.title}</h4>
      </div>

      {/* Content */}
      <div className={`p-3 rounded-md border ${getTypeStyles(content.type)}`}>
        <div className="text-sm whitespace-pre-wrap">{content.content}</div>
      </div>

      {/* Image */}
      {content.imageUrl && (
        <div className="rounded-md overflow-hidden">
          <img
            src={content.imageUrl}
            alt={content.title}
            className="w-full h-auto"
          />
        </div>
      )}

      {/* Video */}
      {content.videoUrl && (
        <div className="rounded-md overflow-hidden">
          <video
            src={content.videoUrl}
            controls
            className="w-full h-auto"
          >
            Your browser does not support the video tag.
          </video>
        </div>
      )}

      {/* Links */}
      {content.links && content.links.length > 0 && (
        <div className="space-y-2">
          <h5 className="text-xs font-medium text-neutral-700">Related Links:</h5>
          <div className="space-y-1">
            {content.links.map((link, index) => (
              <a
                key={index}
                href={link.url}
                target={link.external ? '_blank' : undefined}
                rel={link.external ? 'noopener noreferrer' : undefined}
                className="flex items-center space-x-1 text-xs text-primary-600 hover:text-primary-700"
              >
                <span>{link.text}</span>
                {link.external && <ExternalLink className="w-3 h-3" />}
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// Inline help component for form fields
export interface InlineHelpProps {
  content: string;
  type?: 'tip' | 'warning' | 'info';
  className?: string;
}

export const InlineHelp: React.FC<InlineHelpProps> = ({
  content,
  type = 'info',
  className = ''
}) => {
  const getTypeIcon = () => {
    switch (type) {
      case 'tip': return <Lightbulb className="w-3 h-3 text-yellow-500" />;
      case 'warning': return <AlertTriangle className="w-3 h-3 text-orange-500" />;
      default: return <Info className="w-3 h-3 text-blue-500" />;
    }
  };

  const getTypeStyles = () => {
    switch (type) {
      case 'tip': return 'text-yellow-700 bg-yellow-50 border-yellow-200';
      case 'warning': return 'text-orange-700 bg-orange-50 border-orange-200';
      default: return 'text-blue-700 bg-blue-50 border-blue-200';
    }
  };

  return (
    <div className={`flex items-start space-x-2 p-2 rounded-md border text-xs ${getTypeStyles()} ${className}`}>
      <div className="flex-shrink-0 mt-0.5">
        {getTypeIcon()}
      </div>
      <div className="flex-1">{content}</div>
    </div>
  );
};

// Help tooltip component
export interface HelpTooltipProps {
  content: string;
  children: React.ReactNode;
  position?: 'top' | 'bottom' | 'left' | 'right';
  className?: string;
}

export const HelpTooltip: React.FC<HelpTooltipProps> = ({
  content,
  children,
  position = 'top',
  className = ''
}) => {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div
      className={`relative inline-block ${className}`}
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
    >
      {children}
      
      {isVisible && (
        <div
          className={`
            absolute z-50 px-2 py-1 text-xs text-white bg-neutral-900 rounded whitespace-nowrap
            ${position === 'top' ? 'bottom-full mb-1 left-1/2 transform -translate-x-1/2' : ''}
            ${position === 'bottom' ? 'top-full mt-1 left-1/2 transform -translate-x-1/2' : ''}
            ${position === 'left' ? 'right-full mr-1 top-1/2 transform -translate-y-1/2' : ''}
            ${position === 'right' ? 'left-full ml-1 top-1/2 transform -translate-y-1/2' : ''}
          `}
        >
          {content}
          
          {/* Arrow */}
          <div
            className={`
              absolute w-0 h-0 border-solid
              ${position === 'top' ? 'top-full left-1/2 transform -translate-x-1/2 border-t-neutral-900 border-l-transparent border-r-transparent border-b-transparent border-t-4 border-l-4 border-r-4' : ''}
              ${position === 'bottom' ? 'bottom-full left-1/2 transform -translate-x-1/2 border-b-neutral-900 border-l-transparent border-r-transparent border-t-transparent border-b-4 border-l-4 border-r-4' : ''}
              ${position === 'left' ? 'left-full top-1/2 transform -translate-y-1/2 border-l-neutral-900 border-t-transparent border-b-transparent border-r-transparent border-l-4 border-t-4 border-b-4' : ''}
              ${position === 'right' ? 'right-full top-1/2 transform -translate-y-1/2 border-r-neutral-900 border-t-transparent border-b-transparent border-l-transparent border-r-4 border-t-4 border-b-4' : ''}
            `}
          />
        </div>
      )}
    </div>
  );
};

// Step-specific help content
export const getStepHelpContent = (stepNumber: number): HelpContent[] => {
  const helpContent: Record<number, HelpContent[]> = {
    1: [
      {
        id: 'welcome-terms',
        title: 'Terms and Conditions',
        content: 'Please read and agree to our terms of service and privacy policy. These documents outline your rights and responsibilities as a lawyer on our platform.',
        type: 'info',
        category: 'step-1',
        links: [
          { text: 'View Terms of Service', url: '/terms', external: true },
          { text: 'View Privacy Policy', url: '/privacy', external: true }
        ]
      }
    ],
    2: [
      {
        id: 'bar-number',
        title: 'Bar Number Format',
        content: 'Enter your bar number exactly as it appears on your bar certificate. Different states have different formats:\n\n• California: 6 digits\n• New York: 7 digits\n• Texas: 8 digits\n\nIf you\'re unsure, check your bar certificate or contact your state bar.',
        type: 'tip',
        category: 'step-2',
        relatedFields: ['bar_number']
      },
      {
        id: 'admission-date',
        title: 'Bar Admission Date',
        content: 'This should be the date you were officially admitted to practice law in your primary state. This date appears on your bar certificate.',
        type: 'info',
        category: 'step-2',
        relatedFields: ['admission_date']
      },
      {
        id: 'law-school',
        title: 'Law School Information',
        content: 'Enter the full name of your law school as it appears on your diploma. If your school has changed names, use the name that was current when you graduated.',
        type: 'info',
        category: 'step-2',
        relatedFields: ['law_school']
      }
    ],
    6: [
      {
        id: 'document-requirements',
        title: 'Required Documents',
        content: 'You must upload the following documents to complete your profile:\n\n• Bar Certificate\n• Professional License\n• Malpractice Insurance\n• Law Degree\n• Professional Headshot\n\nAll documents should be clear, legible, and current.',
        type: 'info',
        category: 'step-6'
      },
      {
        id: 'document-formats',
        title: 'Accepted File Formats',
        content: 'We accept the following file formats:\n\n• PDF (preferred for documents)\n• JPEG/JPG (for photos)\n• PNG (for photos)\n\nMaximum file size is 10MB for documents and 5MB for images.',
        type: 'tip',
        category: 'step-6'
      },
      {
        id: 'document-quality',
        title: 'Document Quality Tips',
        content: 'For best results:\n\n• Scan documents at 300 DPI or higher\n• Ensure all text is clearly readable\n• Avoid shadows or glare\n• Use good lighting for photos\n• Crop out unnecessary background',
        type: 'tip',
        category: 'step-6'
      }
    ]
  };

  return helpContent[stepNumber] || [];
};
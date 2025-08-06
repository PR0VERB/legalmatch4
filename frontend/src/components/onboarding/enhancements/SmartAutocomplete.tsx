import React, { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import { Search, X, ChevronDown, Check } from 'lucide-react';
import { debounce } from '../../../utils/validationRules';

export interface AutocompleteOption {
  value: string;
  label: string;
  description?: string;
  category?: string;
  metadata?: Record<string, any>;
}

export interface SmartAutocompleteProps {
  value: string;
  onChange: (value: string, option?: AutocompleteOption) => void;
  onBlur?: () => void;
  options: AutocompleteOption[];
  placeholder?: string;
  disabled?: boolean;
  loading?: boolean;
  error?: string;
  className?: string;
  inputClassName?: string;
  dropdownClassName?: string;
  maxResults?: number;
  minSearchLength?: number;
  searchDelay?: number;
  allowCustomValue?: boolean;
  showCategories?: boolean;
  highlightMatches?: boolean;
  caseSensitive?: boolean;
  fuzzySearch?: boolean;
  onSearch?: (query: string) => void;
  renderOption?: (option: AutocompleteOption, isSelected: boolean) => React.ReactNode;
  renderNoResults?: () => React.ReactNode;
  renderLoading?: () => React.ReactNode;
}

export const SmartAutocomplete: React.FC<SmartAutocompleteProps> = ({
  value,
  onChange,
  onBlur,
  options,
  placeholder = 'Type to search...',
  disabled = false,
  loading = false,
  error,
  className = '',
  inputClassName = '',
  dropdownClassName = '',
  maxResults = 10,
  minSearchLength = 1,
  searchDelay = 300,
  allowCustomValue = true,
  showCategories = false,
  highlightMatches = true,
  caseSensitive = false,
  fuzzySearch = false,
  onSearch,
  renderOption,
  renderNoResults,
  renderLoading
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState(value);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [filteredOptions, setFilteredOptions] = useState<AutocompleteOption[]>([]);

  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const optionRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Debounced search function
  const debouncedSearch = useCallback(
    debounce((query: string) => {
      onSearch?.(query);
    }, searchDelay),
    [onSearch, searchDelay]
  );

  // Filter options based on search query
  const filterOptions = useCallback((query: string, allOptions: AutocompleteOption[]) => {
    if (!query || query.length < minSearchLength) {
      return allOptions.slice(0, maxResults);
    }

    const searchTerm = caseSensitive ? query : query.toLowerCase();
    
    let filtered = allOptions.filter(option => {
      const label = caseSensitive ? option.label : option.label.toLowerCase();
      const value = caseSensitive ? option.value : option.value.toLowerCase();
      const description = option.description 
        ? (caseSensitive ? option.description : option.description.toLowerCase())
        : '';

      if (fuzzySearch) {
        // Simple fuzzy search implementation
        const createFuzzyRegex = (term: string) => {
          const pattern = term.split('').join('.*');
          return new RegExp(pattern, caseSensitive ? '' : 'i');
        };
        
        const fuzzyRegex = createFuzzyRegex(searchTerm);
        return fuzzyRegex.test(label) || fuzzyRegex.test(value) || fuzzyRegex.test(description);
      } else {
        return label.includes(searchTerm) || 
               value.includes(searchTerm) || 
               description.includes(searchTerm);
      }
    });

    // Sort by relevance (exact matches first, then starts with, then contains)
    filtered.sort((a, b) => {
      const aLabel = caseSensitive ? a.label : a.label.toLowerCase();
      const bLabel = caseSensitive ? b.label : b.label.toLowerCase();
      
      const aExact = aLabel === searchTerm ? 0 : 1;
      const bExact = bLabel === searchTerm ? 0 : 1;
      
      if (aExact !== bExact) return aExact - bExact;
      
      const aStarts = aLabel.startsWith(searchTerm) ? 0 : 1;
      const bStarts = bLabel.startsWith(searchTerm) ? 0 : 1;
      
      if (aStarts !== bStarts) return aStarts - bStarts;
      
      return aLabel.localeCompare(bLabel);
    });

    return filtered.slice(0, maxResults);
  }, [minSearchLength, maxResults, caseSensitive, fuzzySearch]);

  // Group options by category
  const groupedOptions = useMemo(() => {
    if (!showCategories) return { '': filteredOptions };
    
    return filteredOptions.reduce((groups, option) => {
      const category = option.category || 'Other';
      if (!groups[category]) groups[category] = [];
      groups[category].push(option);
      return groups;
    }, {} as Record<string, AutocompleteOption[]>);
  }, [filteredOptions, showCategories]);

  // Update filtered options when search query or options change
  useEffect(() => {
    const filtered = filterOptions(searchQuery, options);
    setFilteredOptions(filtered);
    setSelectedIndex(-1);
  }, [searchQuery, options, filterOptions]);

  // Handle search query changes
  useEffect(() => {
    if (searchQuery !== value) {
      setSearchQuery(value);
    }
  }, [value]);

  // Trigger search callback
  useEffect(() => {
    if (searchQuery.length >= minSearchLength) {
      debouncedSearch(searchQuery);
    }
  }, [searchQuery, minSearchLength, debouncedSearch]);

  // Handle input change
  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setSearchQuery(newValue);
    setIsOpen(true);
    
    if (allowCustomValue) {
      onChange(newValue);
    }
  }, [onChange, allowCustomValue]);

  // Handle option selection
  const handleOptionSelect = useCallback((option: AutocompleteOption) => {
    setSearchQuery(option.label);
    setIsOpen(false);
    setSelectedIndex(-1);
    onChange(option.value, option);
    inputRef.current?.blur();
  }, [onChange]);

  // Handle keyboard navigation
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (!isOpen) {
      if (e.key === 'ArrowDown' || e.key === 'Enter') {
        setIsOpen(true);
        e.preventDefault();
      }
      return;
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev < filteredOptions.length - 1 ? prev + 1 : prev
        );
        break;
        
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => prev > 0 ? prev - 1 : -1);
        break;
        
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0 && filteredOptions[selectedIndex]) {
          handleOptionSelect(filteredOptions[selectedIndex]);
        } else if (allowCustomValue && searchQuery) {
          setIsOpen(false);
          onChange(searchQuery);
        }
        break;
        
      case 'Escape':
        setIsOpen(false);
        setSelectedIndex(-1);
        inputRef.current?.blur();
        break;
        
      case 'Tab':
        setIsOpen(false);
        break;
    }
  }, [isOpen, selectedIndex, filteredOptions, handleOptionSelect, allowCustomValue, searchQuery, onChange]);

  // Scroll selected option into view
  useEffect(() => {
    if (selectedIndex >= 0 && optionRefs.current[selectedIndex]) {
      optionRefs.current[selectedIndex]?.scrollIntoView({
        block: 'nearest',
        behavior: 'smooth'
      });
    }
  }, [selectedIndex]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        !inputRef.current?.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Highlight matching text
  const highlightText = useCallback((text: string, query: string) => {
    if (!highlightMatches || !query) return text;
    
    const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, caseSensitive ? 'g' : 'gi');
    const parts = text.split(regex);
    
    return parts.map((part, index) => 
      regex.test(part) ? (
        <mark key={index} className="bg-yellow-200 text-yellow-900 px-0.5 rounded">
          {part}
        </mark>
      ) : part
    );
  }, [highlightMatches, caseSensitive]);

  // Default option renderer
  const defaultRenderOption = useCallback((option: AutocompleteOption, isSelected: boolean) => (
    <div className={`px-3 py-2 cursor-pointer ${isSelected ? 'bg-primary-50 text-primary-700' : 'hover:bg-neutral-50'}`}>
      <div className="font-medium">
        {highlightText(option.label, searchQuery)}
      </div>
      {option.description && (
        <div className="text-sm text-neutral-500 mt-1">
          {highlightText(option.description, searchQuery)}
        </div>
      )}
    </div>
  ), [highlightText, searchQuery]);

  const renderOptionContent = renderOption || defaultRenderOption;

  return (
    <div className={`relative ${className}`}>
      {/* Input */}
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={searchQuery}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsOpen(true)}
          onBlur={onBlur}
          placeholder={placeholder}
          disabled={disabled}
          className={`
            w-full px-3 py-2 pr-8 border border-neutral-300 rounded-md
            focus:ring-primary-500 focus:border-primary-500
            disabled:bg-neutral-50 disabled:text-neutral-500
            ${error ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : ''}
            ${inputClassName}
          `}
        />
        
        <div className="absolute inset-y-0 right-0 flex items-center pr-2">
          {loading ? (
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary-600"></div>
          ) : (
            <ChevronDown className={`w-4 h-4 text-neutral-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
          )}
        </div>
      </div>

      {/* Error message */}
      {error && (
        <p className="mt-1 text-sm text-red-600">{error}</p>
      )}

      {/* Dropdown */}
      {isOpen && (
        <div
          ref={dropdownRef}
          className={`
            absolute z-50 w-full mt-1 bg-white border border-neutral-200 rounded-md shadow-lg
            max-h-60 overflow-auto
            ${dropdownClassName}
          `}
        >
          {loading && renderLoading ? (
            renderLoading()
          ) : loading ? (
            <div className="px-3 py-2 text-center text-neutral-500">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary-600 mx-auto mb-2"></div>
              Loading...
            </div>
          ) : filteredOptions.length === 0 ? (
            renderNoResults ? (
              renderNoResults()
            ) : (
              <div className="px-3 py-2 text-center text-neutral-500">
                No results found
              </div>
            )
          ) : showCategories ? (
            Object.entries(groupedOptions).map(([category, categoryOptions]) => (
              <div key={category}>
                {category && (
                  <div className="px-3 py-1 text-xs font-medium text-neutral-500 bg-neutral-50 border-b border-neutral-100">
                    {category}
                  </div>
                )}
                {categoryOptions.map((option, index) => {
                  const globalIndex = filteredOptions.indexOf(option);
                  return (
                    <div
                      key={option.value}
                      ref={el => optionRefs.current[globalIndex] = el}
                      onClick={() => handleOptionSelect(option)}
                      className="border-b border-neutral-100 last:border-b-0"
                    >
                      {renderOptionContent(option, selectedIndex === globalIndex)}
                    </div>
                  );
                })}
              </div>
            ))
          ) : (
            filteredOptions.map((option, index) => (
              <div
                key={option.value}
                ref={el => optionRefs.current[index] = el}
                onClick={() => handleOptionSelect(option)}
                className="border-b border-neutral-100 last:border-b-0"
              >
                {renderOptionContent(option, selectedIndex === index)}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

// Preset autocomplete components for common use cases
export interface LawSchoolAutocompleteProps {
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  error?: string;
  className?: string;
}

export const LawSchoolAutocomplete: React.FC<LawSchoolAutocompleteProps> = (props) => {
  const lawSchools: AutocompleteOption[] = [
    { value: 'harvard', label: 'Harvard Law School', category: 'T14' },
    { value: 'yale', label: 'Yale Law School', category: 'T14' },
    { value: 'stanford', label: 'Stanford Law School', category: 'T14' },
    { value: 'columbia', label: 'Columbia Law School', category: 'T14' },
    { value: 'chicago', label: 'University of Chicago Law School', category: 'T14' },
    { value: 'nyu', label: 'New York University School of Law', category: 'T14' },
    { value: 'penn', label: 'University of Pennsylvania Law School', category: 'T14' },
    { value: 'virginia', label: 'University of Virginia School of Law', category: 'T14' },
    { value: 'michigan', label: 'University of Michigan Law School', category: 'T14' },
    { value: 'duke', label: 'Duke University School of Law', category: 'T14' },
    { value: 'northwestern', label: 'Northwestern University School of Law', category: 'T14' },
    { value: 'georgetown', label: 'Georgetown University Law Center', category: 'T14' },
    { value: 'berkeley', label: 'University of California, Berkeley School of Law', category: 'T14' },
    { value: 'cornell', label: 'Cornell Law School', category: 'T14' },
    // Add more law schools as needed
  ];

  return (
    <SmartAutocomplete
      {...props}
      options={lawSchools}
      placeholder="Search for your law school..."
      showCategories={true}
      fuzzySearch={true}
      maxResults={15}
    />
  );
};

export interface PracticeAreaAutocompleteProps {
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  error?: string;
  className?: string;
}

export const PracticeAreaAutocomplete: React.FC<PracticeAreaAutocompleteProps> = (props) => {
  const practiceAreas: AutocompleteOption[] = [
    { value: 'corporate', label: 'Corporate Law', category: 'Business Law', description: 'Mergers, acquisitions, securities' },
    { value: 'litigation', label: 'Civil Litigation', category: 'Litigation', description: 'Commercial disputes, trials' },
    { value: 'criminal', label: 'Criminal Defense', category: 'Criminal Law', description: 'Criminal defense representation' },
    { value: 'family', label: 'Family Law', category: 'Personal Law', description: 'Divorce, custody, adoption' },
    { value: 'real-estate', label: 'Real Estate Law', category: 'Property Law', description: 'Property transactions, zoning' },
    { value: 'employment', label: 'Employment Law', category: 'Labor Law', description: 'Workplace disputes, discrimination' },
    { value: 'intellectual-property', label: 'Intellectual Property', category: 'IP Law', description: 'Patents, trademarks, copyrights' },
    { value: 'tax', label: 'Tax Law', category: 'Financial Law', description: 'Tax planning, compliance, disputes' },
    { value: 'immigration', label: 'Immigration Law', category: 'Federal Law', description: 'Visas, citizenship, deportation' },
    { value: 'personal-injury', label: 'Personal Injury', category: 'Tort Law', description: 'Accidents, medical malpractice' },
    // Add more practice areas as needed
  ];

  return (
    <SmartAutocomplete
      {...props}
      options={practiceAreas}
      placeholder="Search for practice areas..."
      showCategories={true}
      fuzzySearch={true}
      maxResults={20}
    />
  );
};
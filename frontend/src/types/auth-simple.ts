/**
 * Simplified Authentication Types with Supabase Integration
 *
 * This module provides TypeScript types for the simplified authentication system,
 * supporting both legacy JWT and Supabase authentication during migration.
 */

import type { User as SupabaseUser, Session as SupabaseSession } from '@supabase/supabase-js';

// Simplified user roles
export const UserRoleSimple = {
  CONSUMER: 'CONSUMER',
  LAWYER: 'LAWYER',
  ADMIN: 'ADMIN'
} as const;

export type UserRoleSimple = typeof UserRoleSimple[keyof typeof UserRoleSimple];

// Migration modes
export const MigrationMode = {
  LEGACY: 'legacy',
  DUAL: 'dual',
  SUPABASE: 'supabase'
} as const;

export type MigrationMode = typeof MigrationMode[keyof typeof MigrationMode];

// Simplified user interface (unified for both legacy and Supabase)
export interface UserSimple {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  role: UserRoleSimple;
  is_active: boolean;
  phone?: string;
  profile_image?: string;
  display_name: string;
  created_at: string;
  // Supabase-specific fields
  supabase_id?: string;
  email_confirmed?: boolean;
  phone_confirmed?: boolean;
  // Migration tracking
  migration_status?: 'legacy' | 'migrated' | 'supabase_native';
}

// Token interfaces (legacy)
export interface TokensSimple {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
}

// Supabase session interface
export interface SupabaseSessionSimple {
  access_token: string;
  refresh_token: string;
  expires_at: number;
  expires_in: number;
  token_type: string;
  user: SupabaseUser;
}

// Authentication state interface (enhanced for dual auth)
export interface AuthStateSimple {
  user: UserSimple | null;
  tokens: TokensSimple | null;
  supabaseSession: SupabaseSessionSimple | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  migrationMode: MigrationMode;
  authProvider: 'legacy' | 'supabase' | 'dual';
}

// Login request/response types
export interface LoginRequestSimple {
  email: string;
  password: string;
  provider?: 'legacy' | 'supabase' | 'auto'; // Auto tries both
}

export interface LoginResponseSimple {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
  user: UserSimple;
}

// Register request/response types
export interface RegisterRequestSimple {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  role?: UserRoleSimple;
  phone?: string;
  provider?: 'legacy' | 'supabase' | 'auto'; // Auto chooses based on migration mode
}

export interface RegisterResponseSimple {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
  user: UserSimple;
}

// Token refresh types
export interface RefreshTokenRequestSimple {
  refresh_token: string;
}

export interface RefreshTokenResponseSimple {
  access_token: string;
  token_type: string;
  expires_in: number;
}

// Logout request type
export interface LogoutRequestSimple {
  refresh_token?: string;
}

// API response wrapper
export interface ApiResponseSimple {
  success: boolean;
  message: string;
}

// Form validation types
export interface LoginFormData {
  email: string;
  password: string;
}

export interface RegisterFormData {
  email: string;
  password: string;
  confirmPassword: string;
  first_name: string;
  last_name: string;
  role: UserRoleSimple;
  phone?: string;
  acceptTerms: boolean;
}

// Form validation errors
export interface FormErrors {
  [key: string]: string | undefined;
}

// Auth context actions (enhanced for dual auth)
export type AuthActionSimple =
  | { type: 'LOGIN_START' }
  | { type: 'LOGIN_SUCCESS'; payload: { user: UserSimple; tokens?: TokensSimple; supabaseSession?: SupabaseSessionSimple; provider: 'legacy' | 'supabase' } }
  | { type: 'LOGIN_FAILURE'; payload: string }
  | { type: 'REGISTER_START' }
  | { type: 'REGISTER_SUCCESS'; payload: { user: UserSimple; tokens?: TokensSimple; supabaseSession?: SupabaseSessionSimple; provider: 'legacy' | 'supabase' } }
  | { type: 'REGISTER_FAILURE'; payload: string }
  | { type: 'LOGOUT' }
  | { type: 'REFRESH_TOKEN_SUCCESS'; payload: { tokens?: TokensSimple; supabaseSession?: SupabaseSessionSimple; provider: 'legacy' | 'supabase' } }
  | { type: 'REFRESH_TOKEN_FAILURE' }
  | { type: 'SET_ERROR'; payload: string }
  | { type: 'CLEAR_ERROR' }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_MIGRATION_MODE'; payload: MigrationMode }
  | { type: 'SUPABASE_SESSION_UPDATE'; payload: SupabaseSessionSimple | null };

// Auth service interface (enhanced for dual auth)
export interface AuthServiceSimple {
  login(credentials: LoginRequestSimple): Promise<LoginResponseSimple>;
  register(userData: RegisterRequestSimple): Promise<RegisterResponseSimple>;
  logout(data?: LogoutRequestSimple): Promise<ApiResponseSimple>;
  refreshToken(refreshToken: string, provider?: 'legacy' | 'supabase'): Promise<RefreshTokenResponseSimple>;
  getCurrentUser(provider?: 'legacy' | 'supabase'): Promise<UserSimple>;
  isTokenExpired(token: string): boolean;
  getStoredTokens(): TokensSimple | null;
  setStoredTokens(tokens: TokensSimple): void;
  clearStoredTokens(): void;
  // Supabase-specific methods
  getSupabaseSession(): SupabaseSessionSimple | null;
  setSupabaseSession(session: SupabaseSessionSimple | null): void;
  clearSupabaseSession(): void;
  switchRole(targetRole: UserRoleSimple): Promise<{ success: boolean; user?: UserSimple }>;
}

// Auth hook return type (enhanced for dual auth)
export interface UseAuthSimple {
  user: UserSimple | null;
  tokens: TokensSimple | null;
  supabaseSession: SupabaseSessionSimple | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  migrationMode: MigrationMode;
  authProvider: 'legacy' | 'supabase' | 'dual';
  login: (credentials: LoginRequestSimple) => Promise<void>;
  register: (userData: RegisterRequestSimple) => Promise<void>;
  logout: () => Promise<void>;
  refreshToken: () => Promise<void>;
  clearError: () => void;
  switchRole: (targetRole: UserRoleSimple) => Promise<void>;
  // Migration helpers
  migrateToSupabase: () => Promise<void>;
  checkMigrationStatus: () => Promise<{ canMigrate: boolean; reason?: string }>;
}

// Route protection types
export interface AuthGuardProps {
  children: React.ReactNode;
  requiredRole?: UserRoleSimple;
  fallback?: React.ReactNode;
  redirectTo?: string;
}

// Password validation
export interface PasswordValidation {
  minLength: boolean;
  hasUppercase: boolean;
  hasLowercase: boolean;
  hasNumber: boolean;
  isValid: boolean;
}

// API error response
export interface ApiError {
  detail: string;
  status?: number;
}

// Local storage keys (enhanced for dual auth)
export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'auth_simple_access_token',
  REFRESH_TOKEN: 'auth_simple_refresh_token',
  USER: 'auth_simple_user',
  SUPABASE_SESSION: 'auth_simple_supabase_session',
  MIGRATION_MODE: 'auth_simple_migration_mode',
  AUTH_PROVIDER: 'auth_simple_auth_provider'
} as const;

// API endpoints (enhanced for dual auth)
export const API_ENDPOINTS = {
  LOGIN: '/auth/login',
  REGISTER: '/auth/register',
  LOGOUT: '/auth/logout',
  REFRESH: '/auth/refresh',
  ME: '/auth/me',
  SWITCH_ROLE: '/auth/switch-role',
  // Migration endpoints
  MIGRATE_TO_SUPABASE: '/auth/migrate-to-supabase',
  CHECK_MIGRATION_STATUS: '/auth/migration-status'
} as const;

// Role display names
export const ROLE_DISPLAY_NAMES: Record<UserRoleSimple, string> = {
  [UserRoleSimple.CONSUMER]: 'Consumer',
  [UserRoleSimple.LAWYER]: 'Lawyer',
  [UserRoleSimple.ADMIN]: 'Administrator'
};

// Role permissions (simplified)
export const ROLE_PERMISSIONS: Record<UserRoleSimple, string[]> = {
  [UserRoleSimple.CONSUMER]: ['profile:read', 'profile:write', 'consultation:create'],
  [UserRoleSimple.LAWYER]: ['profile:read', 'profile:write', 'consultation:manage', 'client:read'],
  [UserRoleSimple.ADMIN]: ['*'] // Admin has all permissions
};

// Utility type for checking permissions
export type Permission = 
  | 'profile:read'
  | 'profile:write'
  | 'consultation:create'
  | 'consultation:manage'
  | 'client:read'
  | '*';

// Form field configurations
export interface FormFieldConfig {
  name: string;
  label: string;
  type: 'text' | 'email' | 'password' | 'tel' | 'select' | 'checkbox';
  required: boolean;
  placeholder?: string;
  options?: { value: string; label: string }[];
  validation?: {
    pattern?: RegExp;
    minLength?: number;
    maxLength?: number;
    custom?: (value: any) => string | undefined;
  };
}

// Auth form configurations
export const LOGIN_FORM_FIELDS: FormFieldConfig[] = [
  {
    name: 'email',
    label: 'Email',
    type: 'email',
    required: true,
    placeholder: 'Enter your email'
  },
  {
    name: 'password',
    label: 'Password',
    type: 'password',
    required: true,
    placeholder: 'Enter your password'
  }
];

// Migration configuration
export interface MigrationConfig {
  enabled: boolean;
  phase: number;
  dualWriteMode: boolean;
  fallbackToLegacy: boolean;
  supabaseFirst: boolean;
}

// Error types for dual authentication
export interface DualAuthError {
  code: string;
  message: string;
  provider: 'legacy' | 'supabase' | 'both';
  fallbackAvailable: boolean;
  details?: any;
}

// Session validation result
export interface SessionValidationResult {
  isValid: boolean;
  provider: 'legacy' | 'supabase';
  expiresAt?: Date;
  needsRefresh: boolean;
  user?: UserSimple;
}

// Role switching types
export interface RoleSwitchRequest {
  targetRole: UserRoleSimple;
  provider?: 'legacy' | 'supabase';
}

export interface RoleSwitchResponse {
  success: boolean;
  user: UserSimple;
  tokens?: TokensSimple;
  supabaseSession?: SupabaseSessionSimple;
  message?: string;
}

// Migration status types
export interface MigrationStatus {
  canMigrate: boolean;
  reason?: string;
  userExists: boolean;
  hasSupabaseAccount: boolean;
  migrationPhase: number;
  estimatedTime?: number;
}

// Utility types for authentication providers
export type AuthProvider = 'legacy' | 'supabase' | 'dual';
export type AuthMethod = 'email' | 'phone' | 'oauth';

// Enhanced form field configurations for dual auth (defined after the base fields)
export const DUAL_AUTH_LOGIN_FIELDS: FormFieldConfig[] = [
  {
    name: 'email',
    label: 'Email',
    type: 'email',
    required: true,
    placeholder: 'Enter your email'
  },
  {
    name: 'password',
    label: 'Password',
    type: 'password',
    required: true,
    placeholder: 'Enter your password'
  },
  {
    name: 'provider',
    label: 'Authentication Method',
    type: 'select',
    required: false,
    options: [
      { value: 'auto', label: 'Automatic (Recommended)' },
      { value: 'legacy', label: 'Legacy Authentication' },
      { value: 'supabase', label: 'Supabase Authentication' }
    ]
  }
];

export const DUAL_AUTH_REGISTER_FIELDS: FormFieldConfig[] = [
  {
    name: 'first_name',
    label: 'First Name',
    type: 'text',
    required: true,
    placeholder: 'Enter your first name',
    validation: { minLength: 1, maxLength: 100 }
  },
  {
    name: 'last_name',
    label: 'Last Name',
    type: 'text',
    required: true,
    placeholder: 'Enter your last name',
    validation: { minLength: 1, maxLength: 100 }
  },
  {
    name: 'email',
    label: 'Email',
    type: 'email',
    required: true,
    placeholder: 'Enter your email'
  },
  {
    name: 'password',
    label: 'Password',
    type: 'password',
    required: true,
    placeholder: 'Enter your password',
    validation: { minLength: 8 }
  },
  {
    name: 'confirmPassword',
    label: 'Confirm Password',
    type: 'password',
    required: true,
    placeholder: 'Confirm your password'
  },
  {
    name: 'role',
    label: 'Account Type',
    type: 'select',
    required: true,
    options: [
      { value: UserRoleSimple.CONSUMER, label: ROLE_DISPLAY_NAMES[UserRoleSimple.CONSUMER] },
      { value: UserRoleSimple.LAWYER, label: ROLE_DISPLAY_NAMES[UserRoleSimple.LAWYER] }
    ]
  },
  {
    name: 'phone',
    label: 'Phone Number',
    type: 'tel',
    required: false,
    placeholder: 'Enter your phone number (optional)'
  },
  {
    name: 'acceptTerms',
    label: 'I accept the Terms of Service and Privacy Policy',
    type: 'checkbox',
    required: true
  },
  {
    name: 'provider',
    label: 'Authentication Method',
    type: 'select',
    required: false,
    options: [
      { value: 'auto', label: 'Automatic (Recommended)' },
      { value: 'supabase', label: 'Modern Authentication (Supabase)' },
      { value: 'legacy', label: 'Legacy Authentication' }
    ]
  }
];

export const REGISTER_FORM_FIELDS: FormFieldConfig[] = [
  {
    name: 'first_name',
    label: 'First Name',
    type: 'text',
    required: true,
    placeholder: 'Enter your first name',
    validation: { minLength: 1, maxLength: 100 }
  },
  {
    name: 'last_name',
    label: 'Last Name',
    type: 'text',
    required: true,
    placeholder: 'Enter your last name',
    validation: { minLength: 1, maxLength: 100 }
  },
  {
    name: 'email',
    label: 'Email',
    type: 'email',
    required: true,
    placeholder: 'Enter your email'
  },
  {
    name: 'password',
    label: 'Password',
    type: 'password',
    required: true,
    placeholder: 'Enter your password',
    validation: { minLength: 8 }
  },
  {
    name: 'confirmPassword',
    label: 'Confirm Password',
    type: 'password',
    required: true,
    placeholder: 'Confirm your password'
  },
  {
    name: 'role',
    label: 'Account Type',
    type: 'select',
    required: true,
    options: [
      { value: UserRoleSimple.CONSUMER, label: ROLE_DISPLAY_NAMES[UserRoleSimple.CONSUMER] },
      { value: UserRoleSimple.LAWYER, label: ROLE_DISPLAY_NAMES[UserRoleSimple.LAWYER] }
    ]
  },
  {
    name: 'phone',
    label: 'Phone Number',
    type: 'tel',
    required: false,
    placeholder: 'Enter your phone number (optional)'
  },
  {
    name: 'acceptTerms',
    label: 'I accept the Terms of Service and Privacy Policy',
    type: 'checkbox',
    required: true
  }
];
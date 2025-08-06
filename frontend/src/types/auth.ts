// User roles as const assertion
export const UserRole = {
  CONSUMER: 'CONSUMER',
  LAWYER: 'LAWYER',
  ADMIN: 'ADMIN',
  MODERATOR: 'MODERATOR'
} as const;

export type UserRole = typeof UserRole[keyof typeof UserRole];

// User interface
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  roles: UserRole[];
  currentRole: UserRole;
  isActive: boolean;
  isVerified: boolean;
  createdAt: string;
  updatedAt: string;
  profilePicture?: string;
  phoneNumber?: string;
}

// JWT Token interfaces
export interface AccessToken {
  token: string;
  expiresAt: string;
  type: 'access';
}

export interface RefreshToken {
  token: string;
  expiresAt: string;
  type: 'refresh';
}

export interface TokenPair {
  accessToken: AccessToken;
  refreshToken: RefreshToken;
}

// Authentication state interface
export interface AuthState {
  user: User | null;
  tokens: TokenPair | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  lastActivity: string | null;
}

// Login request/response types
export interface LoginRequest {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface LoginResponse {
  user: User;
  tokens: TokenPair;
  message: string;
}

// Register request/response types
export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  phoneNumber?: string;
  acceptTerms: boolean;
}

export interface RegisterResponse {
  user: User;
  tokens: TokenPair;
  message: string;
}

// Token refresh types
export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface RefreshTokenResponse {
  tokens: TokenPair;
  user?: User; // Updated user info if needed
}

// Role switching types
export interface SwitchRoleRequest {
  targetRole: UserRole;
}

export interface SwitchRoleResponse {
  user: User;
  tokens: TokenPair;
  message: string;
}

// User profile response
export interface UserProfileResponse {
  user: User;
}

// Authentication error types
export interface AuthError {
  code: string;
  message: string;
  details?: Record<string, any>;
}

// Token validation result
export interface TokenValidationResult {
  isValid: boolean;
  isExpired: boolean;
  expiresIn: number; // seconds until expiration
  shouldRefresh: boolean; // true if token expires within refresh threshold
}

// Authentication context methods interface
export interface AuthContextMethods {
  login: (credentials: LoginRequest) => Promise<LoginResponse>;
  register: (userData: RegisterRequest) => Promise<RegisterResponse>;
  logout: () => Promise<void>;
  refreshTokens: () => Promise<TokenPair>;
  switchRole: (targetRole: UserRole) => Promise<SwitchRoleResponse>;
  updateProfile: (updates: Partial<User>) => Promise<User>;
  checkAuthStatus: () => Promise<boolean>;
  clearError: () => void;
}

// Combined authentication context interface
export interface AuthContextValue extends AuthState, AuthContextMethods {}

// Local storage keys
export const AUTH_STORAGE_KEYS = {
  ACCESS_TOKEN: 'legalmatch_access_token',
  REFRESH_TOKEN: 'legalmatch_refresh_token',
  USER_DATA: 'legalmatch_user_data',
  LAST_ACTIVITY: 'legalmatch_last_activity',
} as const;

// Authentication configuration
export const AUTH_CONFIG = {
  TOKEN_REFRESH_THRESHOLD: 5 * 60 * 1000, // 5 minutes in milliseconds
  SESSION_TIMEOUT: 24 * 60 * 60 * 1000, // 24 hours in milliseconds
  ACTIVITY_CHECK_INTERVAL: 60 * 1000, // 1 minute in milliseconds
  MAX_RETRY_ATTEMPTS: 3,
} as const;

// Role permissions mapping
export const ROLE_PERMISSIONS: Record<UserRole, readonly string[]> = {
  [UserRole.CONSUMER]: [
    'view_lawyers',
    'book_consultations',
    'send_messages',
    'view_own_profile',
    'edit_own_profile',
  ],
  [UserRole.LAWYER]: [
    'view_clients',
    'manage_availability',
    'send_messages',
    'view_own_profile',
    'edit_own_profile',
    'view_earnings',
    'manage_practice_areas',
  ],
  [UserRole.ADMIN]: [
    'manage_users',
    'manage_lawyers',
    'manage_consumers',
    'view_analytics',
    'manage_system_settings',
    'moderate_content',
  ],
  [UserRole.MODERATOR]: [
    'moderate_content',
    'view_reports',
    'manage_disputes',
    'send_messages',
  ],
} as const;

// Type guards
export const isUser = (obj: any): obj is User => {
  return obj && typeof obj === 'object' && 
         typeof obj.id === 'string' && 
         typeof obj.email === 'string' &&
         Array.isArray(obj.roles);
};

export const isTokenPair = (obj: any): obj is TokenPair => {
  return obj && typeof obj === 'object' &&
         obj.accessToken && typeof obj.accessToken.token === 'string' &&
         obj.refreshToken && typeof obj.refreshToken.token === 'string';
};

export const hasRole = (user: User | null, role: UserRole): boolean => {
  return user?.roles?.includes(role) ?? false;
};

export const canSwitchToRole = (user: User | null, targetRole: UserRole): boolean => {
  return hasRole(user, targetRole) && user?.currentRole !== targetRole;
};

export const hasPermission = (user: User | null, permission: string): boolean => {
  if (!user?.currentRole) return false;
  const rolePermissions = ROLE_PERMISSIONS[user.currentRole];
  return rolePermissions ? rolePermissions.includes(permission) : false;
};
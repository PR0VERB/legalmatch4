import type {
  User,
  TokenPair,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  RefreshTokenResponse,
  SwitchRoleRequest,
  SwitchRoleResponse,
  UserRole,
} from '../types/auth';

// Mock users data with auth properties
const mockAuthUsers: User[] = [
  // Consumer users
  {
    id: 'user-1',
    email: 'john.doe@email.com',
    firstName: 'John',
    lastName: 'Doe',
    roles: ['CONSUMER'],
    currentRole: 'CONSUMER',
    isActive: true,
    isVerified: true,
    createdAt: '2024-01-15T08:30:00Z',
    updatedAt: '2024-01-15T08:30:00Z',
    phoneNumber: '+27 82 123 4567',
  },
  {
    id: 'user-2',
    email: 'sarah.johnson@email.com',
    firstName: 'Sarah',
    lastName: 'Johnson',
    roles: ['CONSUMER'],
    currentRole: 'CONSUMER',
    isActive: true,
    isVerified: true,
    createdAt: '2024-02-10T14:20:00Z',
    updatedAt: '2024-02-10T14:20:00Z',
    phoneNumber: '+27 83 234 5678',
  },
  {
    id: 'user-3',
    email: 'michael.brown@email.com',
    firstName: 'Michael',
    lastName: 'Brown',
    roles: ['CONSUMER'],
    currentRole: 'CONSUMER',
    isActive: true,
    isVerified: true,
    createdAt: '2024-02-20T10:15:00Z',
    updatedAt: '2024-02-20T10:15:00Z',
    phoneNumber: '+27 84 345 6789',
  },
  // Lawyer users
  {
    id: 'lawyer-user-1',
    email: 'alexandra.smith@lawfirm.co.za',
    firstName: 'Alexandra',
    lastName: 'Smith',
    roles: ['LAWYER'],
    currentRole: 'LAWYER',
    isActive: true,
    isVerified: true,
    createdAt: '2023-06-01T09:00:00Z',
    updatedAt: '2024-01-15T14:30:00Z',
    phoneNumber: '+27 11 123 4567',
  },
  {
    id: 'lawyer-user-2',
    email: 'thabo.mthembu@legal.co.za',
    firstName: 'Thabo',
    lastName: 'Mthembu',
    roles: ['LAWYER'],
    currentRole: 'LAWYER',
    isActive: true,
    isVerified: true,
    createdAt: '2023-07-15T10:30:00Z',
    updatedAt: '2024-02-10T16:20:00Z',
    phoneNumber: '+27 21 234 5678',
  },
  {
    id: 'lawyer-user-3',
    email: 'priya.patel@attorneys.co.za',
    firstName: 'Priya',
    lastName: 'Patel',
    roles: ['LAWYER'],
    currentRole: 'LAWYER',
    isActive: true,
    isVerified: true,
    createdAt: '2023-08-20T11:45:00Z',
    updatedAt: '2024-03-05T12:15:00Z',
    phoneNumber: '+27 31 345 6789',
  },
  // Multi-role users (can switch between roles)
  {
    id: 'admin-user-1',
    email: 'admin@legalmatch.co.za',
    firstName: 'Admin',
    lastName: 'User',
    roles: ['ADMIN', 'MODERATOR'],
    currentRole: 'ADMIN',
    isActive: true,
    isVerified: true,
    createdAt: '2023-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    phoneNumber: '+27 11 000 0000',
  },
  {
    id: 'multi-role-user-1',
    email: 'multi.role@legalmatch.co.za',
    firstName: 'Multi',
    lastName: 'Role',
    roles: ['CONSUMER', 'LAWYER'],
    currentRole: 'CONSUMER',
    isActive: true,
    isVerified: true,
    createdAt: '2023-05-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    phoneNumber: '+27 11 111 1111',
  },
  {
    id: 'moderator-user-1',
    email: 'moderator@legalmatch.co.za',
    firstName: 'Moderator',
    lastName: 'User',
    roles: ['MODERATOR'],
    currentRole: 'MODERATOR',
    isActive: true,
    isVerified: true,
    createdAt: '2023-03-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    phoneNumber: '+27 11 222 2222',
  },
];

// Mock storage keys
const MOCK_AUTH_STORAGE_KEYS = {
  ACCESS_TOKEN: 'mock_legalmatch_access_token',
  REFRESH_TOKEN: 'mock_legalmatch_refresh_token',
  USER_DATA: 'mock_legalmatch_user_data',
  LAST_ACTIVITY: 'mock_legalmatch_last_activity',
  SESSION_ID: 'mock_legalmatch_session_id',
} as const;

// Helper function to generate mock tokens
const generateMockToken = (type: 'access' | 'refresh', userId: string): any => {
  const now = new Date();
  const expiresAt = new Date(now.getTime() + (type === 'access' ? 60 * 60 * 1000 : 7 * 24 * 60 * 60 * 1000)); // 1 hour for access, 7 days for refresh
  
  return {
    token: `mock_${type}_token_${userId}_${Date.now()}`,
    expiresAt: expiresAt.toISOString(),
    type,
  };
};

// Helper function to generate mock token pair
const generateMockTokenPair = (userId: string): TokenPair => {
  return {
    accessToken: generateMockToken('access', userId),
    refreshToken: generateMockToken('refresh', userId),
  };
};

// Helper function to simulate API delay
const simulateDelay = (ms: number = 500): Promise<void> => {
  return new Promise(resolve => setTimeout(resolve, ms));
};

// Mock authentication service
export class MockAuthService {
  // Find user by email
  private findUserByEmail(email: string): User | undefined {
    return mockAuthUsers.find(user => user.email.toLowerCase() === email.toLowerCase());
  }

  // Find user by ID
  private findUserById(id: string): User | undefined {
    return mockAuthUsers.find(user => user.id === id);
  }

  // Store auth data in localStorage
  private storeAuthData(user: User, tokens: TokenPair): void {
    localStorage.setItem(MOCK_AUTH_STORAGE_KEYS.USER_DATA, JSON.stringify(user));
    localStorage.setItem(MOCK_AUTH_STORAGE_KEYS.ACCESS_TOKEN, JSON.stringify(tokens.accessToken));
    localStorage.setItem(MOCK_AUTH_STORAGE_KEYS.REFRESH_TOKEN, JSON.stringify(tokens.refreshToken));
    localStorage.setItem(MOCK_AUTH_STORAGE_KEYS.LAST_ACTIVITY, new Date().toISOString());
    localStorage.setItem(MOCK_AUTH_STORAGE_KEYS.SESSION_ID, `session_${user.id}_${Date.now()}`);
  }

  // Clear auth data from localStorage
  private clearAuthData(): void {
    Object.values(MOCK_AUTH_STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key);
    });
  }

  // Get stored auth data
  getStoredAuthData(): { user: User | null; tokens: TokenPair | null; lastActivity: string | null } {
    try {
      const userStr = localStorage.getItem(MOCK_AUTH_STORAGE_KEYS.USER_DATA);
      const accessTokenStr = localStorage.getItem(MOCK_AUTH_STORAGE_KEYS.ACCESS_TOKEN);
      const refreshTokenStr = localStorage.getItem(MOCK_AUTH_STORAGE_KEYS.REFRESH_TOKEN);
      const lastActivity = localStorage.getItem(MOCK_AUTH_STORAGE_KEYS.LAST_ACTIVITY);

      if (!userStr || !accessTokenStr || !refreshTokenStr) {
        return { user: null, tokens: null, lastActivity: null };
      }

      const user = JSON.parse(userStr);
      const accessToken = JSON.parse(accessTokenStr);
      const refreshToken = JSON.parse(refreshTokenStr);

      return {
        user,
        tokens: { accessToken, refreshToken },
        lastActivity,
      };
    } catch (error) {
      console.error('Error retrieving stored auth data:', error);
      return { user: null, tokens: null, lastActivity: null };
    }
  }

  // Check if tokens are valid
  isTokenValid(token: any): boolean {
    if (!token || !token.expiresAt) return false;
    return new Date(token.expiresAt) > new Date();
  }

  // Mock login
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    await simulateDelay();

    const user = this.findUserByEmail(credentials.email);
    
    if (!user) {
      throw new Error('Invalid email or password');
    }

    if (!user.isActive) {
      throw new Error('Account is deactivated');
    }

    // In a real app, we'd verify the password here
    // For mock purposes, any password works
    
    const tokens = generateMockTokenPair(user.id);
    this.storeAuthData(user, tokens);

    return {
      user,
      tokens,
      message: 'Login successful',
    };
  }

  // Mock register
  async register(userData: RegisterRequest): Promise<RegisterResponse> {
    await simulateDelay();

    // Check if user already exists
    const existingUser = this.findUserByEmail(userData.email);
    if (existingUser) {
      throw new Error('User with this email already exists');
    }

    // Create new user
    const newUser: User = {
      id: `user-${Date.now()}`,
      email: userData.email,
      firstName: userData.firstName,
      lastName: userData.lastName,
      roles: [userData.role],
      currentRole: userData.role,
      isActive: true,
      isVerified: false, // Would need email verification in real app
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      phoneNumber: userData.phoneNumber,
    };

    // Add to mock users array
    mockAuthUsers.push(newUser);

    const tokens = generateMockTokenPair(newUser.id);
    this.storeAuthData(newUser, tokens);

    return {
      user: newUser,
      tokens,
      message: 'Registration successful',
    };
  }

  // Mock logout
  async logout(): Promise<void> {
    await simulateDelay(200);
    this.clearAuthData();
    
    // Dispatch custom event for cross-tab logout
    window.dispatchEvent(new CustomEvent('auth:logout'));
  }

  // Mock refresh tokens
  async refreshTokens(): Promise<RefreshTokenResponse> {
    await simulateDelay(300);

    const { user, tokens } = this.getStoredAuthData();
    
    if (!user || !tokens || !this.isTokenValid(tokens.refreshToken)) {
      throw new Error('Invalid refresh token');
    }

    const newTokens = generateMockTokenPair(user.id);
    this.storeAuthData(user, newTokens);

    return {
      tokens: newTokens,
      user, // Return updated user data if needed
    };
  }

  // Mock switch role
  async switchRole(request: SwitchRoleRequest): Promise<SwitchRoleResponse> {
    await simulateDelay();

    const { user } = this.getStoredAuthData();
    
    if (!user) {
      throw new Error('User not authenticated');
    }

    if (!user.roles.includes(request.targetRole)) {
      throw new Error('User does not have access to this role');
    }

    if (user.currentRole === request.targetRole) {
      throw new Error('Already in the target role');
    }

    // Update user's current role
    const updatedUser: User = {
      ...user,
      currentRole: request.targetRole,
      updatedAt: new Date().toISOString(),
    };

    // Update in mock users array
    const userIndex = mockAuthUsers.findIndex(u => u.id === user.id);
    if (userIndex !== -1) {
      mockAuthUsers[userIndex] = updatedUser;
    }

    const newTokens = generateMockTokenPair(user.id);
    this.storeAuthData(updatedUser, newTokens);

    return {
      user: updatedUser,
      tokens: newTokens,
      message: `Switched to ${request.targetRole} role`,
    };
  }

  // Mock update profile
  async updateProfile(updates: Partial<User>): Promise<User> {
    await simulateDelay();

    const { user } = this.getStoredAuthData();
    
    if (!user) {
      throw new Error('User not authenticated');
    }

    // Update user data
    const updatedUser: User = {
      ...user,
      ...updates,
      id: user.id, // Prevent ID changes
      updatedAt: new Date().toISOString(),
    };

    // Update in mock users array
    const userIndex = mockAuthUsers.findIndex(u => u.id === user.id);
    if (userIndex !== -1) {
      mockAuthUsers[userIndex] = updatedUser;
    }

    // Update stored user data
    const { tokens } = this.getStoredAuthData();
    if (tokens) {
      this.storeAuthData(updatedUser, tokens);
    }

    return updatedUser;
  }

  // Mock check auth status
  async checkAuthStatus(): Promise<{ isAuthenticated: boolean; user: User | null }> {
    await simulateDelay(200);

    const { user, tokens } = this.getStoredAuthData();
    
    if (!user || !tokens) {
      return { isAuthenticated: false, user: null };
    }

    // Check if access token is valid
    if (!this.isTokenValid(tokens.accessToken)) {
      // Try to refresh if refresh token is valid
      if (this.isTokenValid(tokens.refreshToken)) {
        try {
          await this.refreshTokens();
          return { isAuthenticated: true, user };
        } catch (error) {
          this.clearAuthData();
          return { isAuthenticated: false, user: null };
        }
      } else {
        this.clearAuthData();
        return { isAuthenticated: false, user: null };
      }
    }

    return { isAuthenticated: true, user };
  }

  // Update last activity
  updateLastActivity(): void {
    localStorage.setItem(MOCK_AUTH_STORAGE_KEYS.LAST_ACTIVITY, new Date().toISOString());
  }

  // Check if session is timed out
  isSessionTimedOut(): boolean {
    const lastActivity = localStorage.getItem(MOCK_AUTH_STORAGE_KEYS.LAST_ACTIVITY);
    if (!lastActivity) return true;

    const lastActivityTime = new Date(lastActivity).getTime();
    const now = new Date().getTime();
    const sessionTimeout = 24 * 60 * 60 * 1000; // 24 hours

    return (now - lastActivityTime) > sessionTimeout;
  }

  // Get all mock users (for development/testing)
  getAllMockUsers(): User[] {
    return [...mockAuthUsers];
  }

  // Get users by role (for development/testing)
  getUsersByRole(role: UserRole): User[] {
    return mockAuthUsers.filter(user => user.roles.includes(role));
  }
}

// Export singleton instance
export const mockAuthService = new MockAuthService();

// Export mock users for external use
export { mockAuthUsers };
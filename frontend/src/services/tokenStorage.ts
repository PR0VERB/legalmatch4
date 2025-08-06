import type {
  TokenPair,
  AccessToken,
  RefreshToken,
  User,
  TokenValidationResult,
} from '../types/auth';
import {
  AUTH_STORAGE_KEYS,
  AUTH_CONFIG,
  isTokenPair,
  isUser
} from '../types/auth';

/**
 * Secure token storage service using localStorage
 * Handles token storage, retrieval, validation, and cleanup
 */
export class TokenStorageService {
  private static instance: TokenStorageService;

  private constructor() {}

  /**
   * Get singleton instance
   */
  public static getInstance(): TokenStorageService {
    if (!TokenStorageService.instance) {
      TokenStorageService.instance = new TokenStorageService();
    }
    return TokenStorageService.instance;
  }

  /**
   * Store token pair securely
   */
  public storeTokens(tokens: TokenPair): void {
    try {
      localStorage.setItem(
        AUTH_STORAGE_KEYS.ACCESS_TOKEN,
        JSON.stringify(tokens.accessToken)
      );
      localStorage.setItem(
        AUTH_STORAGE_KEYS.REFRESH_TOKEN,
        JSON.stringify(tokens.refreshToken)
      );
      this.updateLastActivity();
    } catch (error) {
      console.error('Failed to store tokens:', error);
      throw new Error('Failed to store authentication tokens');
    }
  }

  /**
   * Retrieve stored tokens
   */
  public getTokens(): TokenPair | null {
    try {
      const accessTokenStr = localStorage.getItem(AUTH_STORAGE_KEYS.ACCESS_TOKEN);
      const refreshTokenStr = localStorage.getItem(AUTH_STORAGE_KEYS.REFRESH_TOKEN);

      if (!accessTokenStr || !refreshTokenStr) {
        return null;
      }

      const accessToken: AccessToken = JSON.parse(accessTokenStr);
      const refreshToken: RefreshToken = JSON.parse(refreshTokenStr);

      const tokens = { accessToken, refreshToken };

      // Validate token structure
      if (!isTokenPair(tokens)) {
        this.clearTokens();
        return null;
      }

      return tokens;
    } catch (error) {
      console.error('Failed to retrieve tokens:', error);
      this.clearTokens();
      return null;
    }
  }

  /**
   * Get access token only
   */
  public getAccessToken(): string | null {
    const tokens = this.getTokens();
    return tokens?.accessToken.token || null;
  }

  /**
   * Get refresh token only
   */
  public getRefreshToken(): string | null {
    const tokens = this.getTokens();
    return tokens?.refreshToken.token || null;
  }

  /**
   * Store user data
   */
  public storeUser(user: User): void {
    try {
      localStorage.setItem(AUTH_STORAGE_KEYS.USER_DATA, JSON.stringify(user));
    } catch (error) {
      console.error('Failed to store user data:', error);
      throw new Error('Failed to store user data');
    }
  }

  /**
   * Retrieve stored user data
   */
  public getUser(): User | null {
    try {
      const userStr = localStorage.getItem(AUTH_STORAGE_KEYS.USER_DATA);
      if (!userStr) {
        return null;
      }

      const user = JSON.parse(userStr);
      
      // Validate user structure
      if (!isUser(user)) {
        this.clearUser();
        return null;
      }

      return user;
    } catch (error) {
      console.error('Failed to retrieve user data:', error);
      this.clearUser();
      return null;
    }
  }

  /**
   * Validate token expiration and determine if refresh is needed
   */
  public validateToken(token: AccessToken | RefreshToken): TokenValidationResult {
    try {
      const now = new Date().getTime();
      const expiresAt = new Date(token.expiresAt).getTime();
      const expiresIn = Math.max(0, expiresAt - now);
      const isExpired = expiresIn <= 0;
      const shouldRefresh = expiresIn <= AUTH_CONFIG.TOKEN_REFRESH_THRESHOLD;

      return {
        isValid: !isExpired,
        isExpired,
        expiresIn: Math.floor(expiresIn / 1000), // Convert to seconds
        shouldRefresh: shouldRefresh && !isExpired
      };
    } catch (error) {
      console.error('Failed to validate token:', error);
      return {
        isValid: false,
        isExpired: true,
        expiresIn: 0,
        shouldRefresh: false
      };
    }
  }

  /**
   * Check if access token is valid and not expired
   */
  public isAccessTokenValid(): boolean {
    const tokens = this.getTokens();
    if (!tokens) return false;

    const validation = this.validateToken(tokens.accessToken);
    return validation.isValid;
  }

  /**
   * Check if refresh token is valid and not expired
   */
  public isRefreshTokenValid(): boolean {
    const tokens = this.getTokens();
    if (!tokens) return false;

    const validation = this.validateToken(tokens.refreshToken);
    return validation.isValid;
  }

  /**
   * Check if access token should be refreshed
   */
  public shouldRefreshAccessToken(): boolean {
    const tokens = this.getTokens();
    if (!tokens) return false;

    const validation = this.validateToken(tokens.accessToken);
    return validation.shouldRefresh;
  }

  /**
   * Update last activity timestamp
   */
  public updateLastActivity(): void {
    try {
      const timestamp = new Date().toISOString();
      localStorage.setItem(AUTH_STORAGE_KEYS.LAST_ACTIVITY, timestamp);
    } catch (error) {
      console.error('Failed to update last activity:', error);
    }
  }

  /**
   * Get last activity timestamp
   */
  public getLastActivity(): string | null {
    try {
      return localStorage.getItem(AUTH_STORAGE_KEYS.LAST_ACTIVITY);
    } catch (error) {
      console.error('Failed to get last activity:', error);
      return null;
    }
  }

  /**
   * Check if session has timed out
   */
  public isSessionTimedOut(): boolean {
    try {
      const lastActivity = this.getLastActivity();
      if (!lastActivity) return true;

      const lastActivityTime = new Date(lastActivity).getTime();
      const now = new Date().getTime();
      const timeSinceLastActivity = now - lastActivityTime;

      return timeSinceLastActivity > AUTH_CONFIG.SESSION_TIMEOUT;
    } catch (error) {
      console.error('Failed to check session timeout:', error);
      return true;
    }
  }

  /**
   * Clear stored tokens
   */
  public clearTokens(): void {
    try {
      localStorage.removeItem(AUTH_STORAGE_KEYS.ACCESS_TOKEN);
      localStorage.removeItem(AUTH_STORAGE_KEYS.REFRESH_TOKEN);
    } catch (error) {
      console.error('Failed to clear tokens:', error);
    }
  }

  /**
   * Clear stored user data
   */
  public clearUser(): void {
    try {
      localStorage.removeItem(AUTH_STORAGE_KEYS.USER_DATA);
    } catch (error) {
      console.error('Failed to clear user data:', error);
    }
  }

  /**
   * Clear last activity
   */
  public clearLastActivity(): void {
    try {
      localStorage.removeItem(AUTH_STORAGE_KEYS.LAST_ACTIVITY);
    } catch (error) {
      console.error('Failed to clear last activity:', error);
    }
  }

  /**
   * Clear all authentication data
   */
  public clearAll(): void {
    this.clearTokens();
    this.clearUser();
    this.clearLastActivity();
  }

  /**
   * Check if user is authenticated (has valid tokens)
   */
  public isAuthenticated(): boolean {
    const tokens = this.getTokens();
    const user = this.getUser();
    
    if (!tokens || !user) return false;
    
    // Check if session has timed out
    if (this.isSessionTimedOut()) {
      this.clearAll();
      return false;
    }

    // Check if refresh token is still valid
    if (!this.isRefreshTokenValid()) {
      this.clearAll();
      return false;
    }

    return true;
  }

  /**
   * Get authentication status with detailed information
   */
  public getAuthStatus(): {
    isAuthenticated: boolean;
    hasValidAccessToken: boolean;
    hasValidRefreshToken: boolean;
    shouldRefresh: boolean;
    isSessionTimedOut: boolean;
    user: User | null;
  } {
    const tokens = this.getTokens();
    const user = this.getUser();
    const isSessionTimedOut = this.isSessionTimedOut();
    
    if (!tokens || !user || isSessionTimedOut) {
      return {
        isAuthenticated: false,
        hasValidAccessToken: false,
        hasValidRefreshToken: false,
        shouldRefresh: false,
        isSessionTimedOut,
        user: null
      };
    }

    const hasValidAccessToken = this.isAccessTokenValid();
    const hasValidRefreshToken = this.isRefreshTokenValid();
    const shouldRefresh = this.shouldRefreshAccessToken();

    return {
      isAuthenticated: hasValidRefreshToken,
      hasValidAccessToken,
      hasValidRefreshToken,
      shouldRefresh,
      isSessionTimedOut,
      user
    };
  }

  /**
   * Create authorization header for API requests
   */
  public getAuthorizationHeader(): string | null {
    const accessToken = this.getAccessToken();
    return accessToken ? `Bearer ${accessToken}` : null;
  }

  /**
   * Handle storage events (for cross-tab synchronization)
   */
  public handleStorageEvent(event: StorageEvent): void {
    if (!event.key || !Object.values(AUTH_STORAGE_KEYS).includes(event.key as any)) {
      return;
    }

    // If tokens were cleared in another tab, clear local state
    if (event.key === AUTH_STORAGE_KEYS.ACCESS_TOKEN && !event.newValue) {
      this.clearAll();
      // Trigger a custom event for the auth context to handle
      window.dispatchEvent(new CustomEvent('auth:logout', { 
        detail: { reason: 'cross_tab_logout' } 
      }));
    }
  }

  /**
   * Initialize storage event listener for cross-tab synchronization
   */
  public initializeStorageListener(): void {
    window.addEventListener('storage', this.handleStorageEvent.bind(this));
  }

  /**
   * Remove storage event listener
   */
  public removeStorageListener(): void {
    window.removeEventListener('storage', this.handleStorageEvent.bind(this));
  }
}

// Export singleton instance
export const tokenStorage = TokenStorageService.getInstance();

// Export default
export default tokenStorage;
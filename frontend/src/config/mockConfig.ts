/**
 * Mock Configuration
 * 
 * This file centralizes the configuration for switching between mock and real services.
 * It uses environment variables to determine whether to use mock implementations.
 */

// Environment variable to control mock mode
const VITE_USE_MOCK_SERVICES = import.meta.env.VITE_USE_MOCK_SERVICES;

/**
 * Configuration object for mock services
 */
export const mockConfig = {
  // Enable mock mode based on environment variable or default to true for development
  useMockServices: VITE_USE_MOCK_SERVICES === 'true' || 
                   VITE_USE_MOCK_SERVICES === undefined || 
                   import.meta.env.DEV,
  
  // Individual service toggles (can be overridden for granular control)
  useMockAuth: VITE_USE_MOCK_SERVICES === 'true' || 
               VITE_USE_MOCK_SERVICES === undefined || 
               import.meta.env.DEV,
  
  useMockApi: VITE_USE_MOCK_SERVICES === 'true' || 
              VITE_USE_MOCK_SERVICES === undefined || 
              import.meta.env.DEV,
  
  // Mock data configuration
  mockDelay: {
    min: 200,  // Minimum delay in ms to simulate network latency
    max: 800   // Maximum delay in ms
  },
  
  // Mock user preferences
  defaultMockUser: {
    id: 'user-1',
    email: 'john.doe@example.com',
    role: 'client' as const
  },
  
  defaultMockLawyer: {
    id: 'lawyer-1',
    email: 'jane.smith@lawfirm.com',
    role: 'lawyer' as const
  }
};

/**
 * Helper function to check if mock services should be used
 */
export const shouldUseMockServices = (): boolean => {
  return mockConfig.useMockServices;
};

/**
 * Helper function to check if mock auth should be used
 */
export const shouldUseMockAuth = (): boolean => {
  return mockConfig.useMockAuth;
};

/**
 * Helper function to check if mock API should be used
 */
export const shouldUseMockApi = (): boolean => {
  return mockConfig.useMockApi;
};

/**
 * Get mock delay for simulating network requests
 */
export const getMockDelay = (): number => {
  const { min, max } = mockConfig.mockDelay;
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

/**
 * Environment configuration
 */
export const envConfig = {
  isDevelopment: import.meta.env.DEV,
  isProduction: import.meta.env.PROD,
  mode: import.meta.env.MODE,
  baseUrl: import.meta.env.BASE_URL
};

export default mockConfig;
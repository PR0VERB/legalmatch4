/**
 * Supabase configuration and client initialization
 * Now supports optional/mock mode for backend-agnostic operation
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js'

// Environment variables
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY
const supabaseEnabled = import.meta.env.VITE_ENABLE_SUPABASE === 'true'
const useMockServices = import.meta.env.VITE_USE_MOCK_SERVICES === 'true'

// Mock Supabase client for when Supabase is disabled
const createMockSupabaseClient = (): any => {
  const mockAuth = {
    signUp: () => Promise.resolve({ data: { user: null, session: null }, error: { message: 'Mock mode - Supabase disabled' } }),
    signInWithPassword: () => Promise.resolve({ data: { user: null, session: null }, error: { message: 'Mock mode - Supabase disabled' } }),
    signOut: () => Promise.resolve({ error: { message: 'Mock mode - Supabase disabled' } }),
    getUser: () => Promise.resolve({ data: { user: null }, error: { message: 'Mock mode - Supabase disabled' } }),
    getSession: () => Promise.resolve({ data: { session: null }, error: { message: 'Mock mode - Supabase disabled' } }),
    resetPasswordForEmail: () => Promise.resolve({ error: { message: 'Mock mode - Supabase disabled' } }),
    updateUser: () => Promise.resolve({ data: { user: null }, error: { message: 'Mock mode - Supabase disabled' } }),
    onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } })
  }

  const mockFrom = () => ({
    select: () => ({ eq: () => ({ single: () => Promise.resolve({ data: null, error: { message: 'Mock mode - Supabase disabled' } }) }) }),
    update: () => ({ eq: () => ({ select: () => ({ single: () => Promise.resolve({ data: null, error: { message: 'Mock mode - Supabase disabled' } }) }) }) }),
    insert: () => Promise.resolve({ data: null, error: { message: 'Mock mode - Supabase disabled' } }),
    delete: () => ({ eq: () => Promise.resolve({ data: null, error: { message: 'Mock mode - Supabase disabled' } }) })
  })

  const mockRpc = () => Promise.resolve({ data: null, error: { message: 'Mock mode - Supabase disabled' } })

  return {
    auth: mockAuth,
    from: mockFrom,
    rpc: mockRpc
  }
}

// Create Supabase client or mock client
let supabase: SupabaseClient | any

if (supabaseEnabled && !useMockServices && supabaseUrl && supabaseAnonKey) {
  // Real Supabase client
  try {
    supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
        flowType: 'pkce'
      },
      realtime: {
        params: {
          eventsPerSecond: 10
        }
      }
    })
  } catch (error) {
    console.warn('Failed to create Supabase client, falling back to mock mode:', error)
    supabase = createMockSupabaseClient()
  }
} else {
  // Mock client when Supabase is disabled or in mock mode
  console.info('Using mock Supabase client - backend services disabled')
  supabase = createMockSupabaseClient()
}

export { supabase }

// Configuration object
export const supabaseConfig = {
  url: supabaseUrl,
  anonKey: supabaseAnonKey,
  isEnabled: import.meta.env.VITE_ENABLE_SUPABASE === 'true',
  migrationPhase: parseInt(import.meta.env.VITE_MIGRATION_PHASE || '1'),
  dualWriteMode: import.meta.env.VITE_DUAL_WRITE_MODE === 'true'
}

// Helper function to check if Supabase is enabled
export const isSupabaseEnabled = (): boolean => {
  return supabaseConfig.isEnabled
}

// Helper function to get current migration phase
export const getMigrationPhase = (): number => {
  return supabaseConfig.migrationPhase
}

// Helper function to check if dual write mode is enabled
export const isDualWriteMode = (): boolean => {
  return supabaseConfig.dualWriteMode
}

// Export types for TypeScript
export type { SupabaseClient } from '@supabase/supabase-js'
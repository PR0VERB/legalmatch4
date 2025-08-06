/**
 * Supabase authentication service for React frontend
 * Now supports optional/mock mode for backend-agnostic operation
 */

import { supabase, isSupabaseEnabled } from '../config/supabase'
import type { User, Session, AuthError } from '@supabase/supabase-js'

// Check if we're in mock mode
const useMockServices = import.meta.env.VITE_USE_MOCK_SERVICES === 'true'
const supabaseEnabled = import.meta.env.VITE_ENABLE_SUPABASE === 'true'

export interface AuthResponse {
  success: boolean
  user?: User | null
  session?: Session | null
  error?: string
}

export interface UserProfile {
  id: string
  first_name?: string
  last_name?: string
  email: string
  phone?: string
  primary_role: string
  current_role?: string
  available_roles: string[]
  account_status: string
  created_at: string
  updated_at: string
}

class SupabaseAuthService {
  /**
   * Sign up a new user
   */
  async signUp(
    email: string,
    password: string,
    metadata?: Record<string, any>
  ): Promise<AuthResponse> {
    if (!isSupabaseEnabled() || useMockServices || !supabaseEnabled) {
      return {
        success: false,
        error: 'Supabase authentication is not enabled - using mock services'
      }
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: metadata || {}
        }
      })

      if (error) {
        return {
          success: false,
          error: error.message
        }
      }

      return {
        success: true,
        user: data.user,
        session: data.session
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Sign up failed'
      }
    }
  }

  /**
   * Sign in with email and password
   */
  async signIn(email: string, password: string): Promise<AuthResponse> {
    if (!isSupabaseEnabled() || useMockServices || !supabaseEnabled) {
      return {
        success: false,
        error: 'Supabase authentication is not enabled - using mock services'
      }
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      })

      if (error) {
        return {
          success: false,
          error: error.message
        }
      }

      return {
        success: true,
        user: data.user,
        session: data.session
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Sign in failed'
      }
    }
  }

  /**
   * Sign out current user
   */
  async signOut(): Promise<AuthResponse> {
    if (!isSupabaseEnabled() || useMockServices || !supabaseEnabled) {
      return {
        success: true,
        error: undefined
      }
    }

    try {
      const { error } = await supabase.auth.signOut()

      if (error) {
        return {
          success: false,
          error: error.message
        }
      }

      return {
        success: true
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Sign out failed'
      }
    }
  }

  /**
   * Get current user
   */
  async getCurrentUser(): Promise<User | null> {
    if (!isSupabaseEnabled() || useMockServices || !supabaseEnabled) {
      return null
    }

    try {
      const { data: { user } } = await supabase.auth.getUser()
      return user
    } catch (error) {
      console.error('Error getting current user:', error)
      return null
    }
  }

  /**
   * Get current session
   */
  async getCurrentSession(): Promise<Session | null> {
    if (!isSupabaseEnabled() || useMockServices || !supabaseEnabled) {
      return null
    }

    try {
      const { data: { session } } = await supabase.auth.getSession()
      return session
    } catch (error) {
      console.error('Error getting current session:', error)
      return null
    }
  }

  /**
   * Reset password
   */
  async resetPassword(email: string): Promise<AuthResponse> {
    if (!isSupabaseEnabled() || useMockServices || !supabaseEnabled) {
      return {
        success: false,
        error: 'Supabase authentication is not enabled - using mock services'
      }
    }

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`
      })

      if (error) {
        return {
          success: false,
          error: error.message
        }
      }

      return {
        success: true
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Password reset failed'
      }
    }
  }

  /**
   * Update user password
   */
  async updatePassword(newPassword: string): Promise<AuthResponse> {
    if (!isSupabaseEnabled() || useMockServices || !supabaseEnabled) {
      return {
        success: false,
        error: 'Supabase authentication is not enabled - using mock services'
      }
    }

    try {
      const { data, error } = await supabase.auth.updateUser({
        password: newPassword
      })

      if (error) {
        return {
          success: false,
          error: error.message
        }
      }

      return {
        success: true,
        user: data.user
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Password update failed'
      }
    }
  }

  /**
   * Get user profile from custom table
   */
  async getUserProfile(userId: string): Promise<UserProfile | null> {
    if (!isSupabaseEnabled() || useMockServices || !supabaseEnabled) {
      return null
    }

    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', userId)
        .single()

      if (error) {
        console.error('Error fetching user profile:', error)
        return null
      }

      return data
    } catch (error) {
      console.error('Error fetching user profile:', error)
      return null
    }
  }

  /**
   * Update user profile
   */
  async updateUserProfile(
    userId: string,
    updates: Partial<UserProfile>
  ): Promise<UserProfile | null> {
    if (!isSupabaseEnabled() || useMockServices || !supabaseEnabled) {
      return null
    }

    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .update(updates)
        .eq('id', userId)
        .select()
        .single()

      if (error) {
        console.error('Error updating user profile:', error)
        return null
      }

      return data
    } catch (error) {
      console.error('Error updating user profile:', error)
      return null
    }
  }

  /**
   * Switch user role
   */
  async switchRole(newRole: string): Promise<AuthResponse> {
    if (!isSupabaseEnabled() || useMockServices || !supabaseEnabled) {
      return {
        success: false,
        error: 'Supabase authentication is not enabled - using mock services'
      }
    }

    try {
      const { data, error } = await supabase.rpc('switch_user_role', {
        target_role: newRole
      })

      if (error) {
        return {
          success: false,
          error: error.message
        }
      }

      return {
        success: true
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Role switch failed'
      }
    }
  }

  /**
   * Listen to auth state changes
   */
  onAuthStateChange(callback: (event: string, session: Session | null) => void) {
    if (!isSupabaseEnabled() || useMockServices || !supabaseEnabled) {
      return { data: { subscription: { unsubscribe: () => {} } } }
    }

    return supabase.auth.onAuthStateChange(callback)
  }
}

// Export singleton instance
export const supabaseAuthService = new SupabaseAuthService()
export default supabaseAuthService
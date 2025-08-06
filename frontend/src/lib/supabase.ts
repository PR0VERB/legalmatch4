import { createClient } from '@supabase/supabase-js'
import type { Database } from './database.types'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables')
}

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  },
  realtime: {
    params: {
      eventsPerSecond: 10
    }
  }
})

// Helper functions for common operations
export const getCurrentUser = async () => {
  const { data: { user }, error } = await supabase.auth.getUser()
  if (error) throw error
  return user
}

export const getCurrentSession = async () => {
  const { data: { session }, error } = await supabase.auth.getSession()
  if (error) throw error
  return session
}

export const signOut = async () => {
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}

export const getUserProfile = async (userId: string) => {
  const { data, error } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('id', userId)
    .single()
  
  if (error) throw error
  return data
}

export const getLawyerProfile = async (userId: string) => {
  const { data, error } = await supabase
    .from('lawyer_profiles')
    .select(`
      *,
      user_profiles(*),
      lawyer_practice_areas(
        *,
        practice_areas(*)
      ),
      lawyer_education(*),
      lawyer_certifications(*)
    `)
    .eq('user_id', userId)
    .single()
  
  if (error) throw error
  return data
}

export const searchLawyers = async (filters: {
  practiceAreaIds?: string[]
  minRating?: number
  maxHourlyRate?: number
  location?: string
  limit?: number
  offset?: number
}) => {
  let query = supabase
    .from('lawyer_search_view')
    .select('*')
    
  if (filters.minRating) {
    query = query.gte('rating', filters.minRating)
  }
  
  if (filters.maxHourlyRate) {
    query = query.lte('hourly_rate', filters.maxHourlyRate)
  }
  
  if (filters.location) {
    query = query.ilike('location', `%${filters.location}%`)
  }
  
  const { data, error } = await query
    .order('rating', { ascending: false })
    .range(filters.offset || 0, (filters.offset || 0) + (filters.limit || 20) - 1)
  
  if (error) throw error
  return data
}

export const getConsultations = async (userId: string, userType: 'client' | 'lawyer') => {
  let query = supabase
    .from('consultations')
    .select(`
      *,
      user_profiles(*),
      lawyer_profiles(*, user_profiles(*)),
      legal_queries(*, practice_areas(*))
    `)
    
  if (userType === 'client') {
    query = query.eq('user_id', userId)
  } else {
    query = query.eq('lawyer_profiles.user_id', userId)
  }
  
  const { data, error } = await query.order('scheduled_at', { ascending: false })
  
  if (error) throw error
  return data
}

export const getChatSession = async (consultationId: string) => {
  const { data, error } = await supabase
    .from('chat_sessions')
    .select(`
      *,
      user_profiles(*),
      lawyer_profiles(*, user_profiles(*))
    `)
    .eq('consultation_id', consultationId)
    .single()
  
  if (error) throw error
  return data
}

export const getMessages = async (chatSessionId: string) => {
  const { data, error } = await supabase
    .from('messages')
    .select(`
      *,
      message_attachments(*),
      sender:user_profiles(*)
    `)
    .eq('chat_session_id', chatSessionId)
    .order('created_at', { ascending: true })
  
  if (error) throw error
  return data
}

export const sendMessage = async (chatSessionId: string, content: string, messageType: string = 'text') => {
  const user = await getCurrentUser()
  if (!user) throw new Error('User not authenticated')
  
  const { data, error } = await supabase
    .from('messages')
    .insert({
      chat_session_id: chatSessionId,
      sender_id: user.id,
      sender_type: 'user', // This would be determined based on user role
      content,
      message_type: messageType
    })
    .select()
    .single()
  
  if (error) throw error
  return data
}

export const markMessagesAsRead = async (chatSessionId: string) => {
  const { error } = await supabase.rpc('mark_messages_as_read', {
    p_chat_session_id: chatSessionId
  })
  
  if (error) throw error
}

export const updateUserPresence = async (status: string = 'online', currentPage?: string) => {
  const { error } = await supabase.rpc('update_user_presence', {
    p_status: status,
    p_current_page: currentPage
  })
  
  if (error) throw error
}

export const setTypingIndicator = async (chatSessionId: string, isTyping: boolean) => {
  const { error } = await supabase.rpc('set_typing_indicator', {
    p_chat_session_id: chatSessionId,
    p_is_typing: isTyping
  })
  
  if (error) throw error
}

// Real-time subscriptions
export const subscribeToMessages = (chatSessionId: string, callback: (payload: any) => void) => {
  return supabase
    .channel(`messages:${chatSessionId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `chat_session_id=eq.${chatSessionId}`
      },
      callback
    )
    .subscribe()
}

export const subscribeToTypingIndicators = (chatSessionId: string, callback: (payload: any) => void) => {
  return supabase
    .channel(`typing:${chatSessionId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'typing_indicators',
        filter: `chat_session_id=eq.${chatSessionId}`
      },
      callback
    )
    .subscribe()
}

export const subscribeToNotifications = (userId: string, callback: (payload: any) => void) => {
  return supabase
    .channel(`notifications:${userId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'notifications',
        filter: `user_id=eq.${userId}`
      },
      callback
    )
    .subscribe()
}

export const subscribeToConsultationUpdates = (userId: string, callback: (payload: any) => void) => {
  return supabase
    .channel(`consultations:${userId}`)
    .on(
      'postgres_changes',
      {
        event: 'UPDATE',
        schema: 'public',
        table: 'consultations',
        filter: `user_id=eq.${userId}`
      },
      callback
    )
    .subscribe()
}
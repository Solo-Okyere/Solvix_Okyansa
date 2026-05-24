import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { supabase } from '../lib/supabase'
import type { User } from '@supabase/supabase-js'

interface AuthState {
  user: User | null
  isLoading: boolean
  isGuest: boolean
  signIn: (email: string, password: string) => Promise<void>
  signUp: (email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
  initialize: () => () => void
  setGuest: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isLoading: true,
      isGuest: false,

      initialize: () => {
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
          set({ 
            user: session?.user ?? null, 
            isLoading: false,
            isGuest: false 
          })
        })
        return () => subscription.unsubscribe()
      },

      signIn: async (email, password) => {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        })
        if (error) throw error
      },

      signUp: async (email, password) => {
        const { error } = await supabase.auth.signUp({
          email,
          password,
        })
        if (error) throw error
      },

      signOut: async () => {
        set({ user: null, isGuest: false })
        const { error } = await supabase.auth.signOut()
        if (error) throw error
      },

      setGuest: () => {
        set({ user: null, isLoading: false, isGuest: true })
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ isGuest: state.isGuest, user: state.user }),
    },
  ),
)
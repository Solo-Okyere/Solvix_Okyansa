import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { supabase } from '../lib/supabase'
import type { ChatSession, Message, AIMode } from '../types'

interface ChatState {
  sessions: ChatSession[]
  activeSessionId: string | null
  currentMode: AIMode
  isLoading: boolean
  isDarkMode: boolean
  
  createSession: () => Promise<void>
  deleteSession: (id: string) => Promise<void>
  setActiveSession: (id: string) => void
  addMessage: (message: Message) => void
  updateMessage: (id: string, content: string) => void
  setMode: (mode: AIMode) => void
  setLoading: (loading: boolean) => void
  toggleDarkMode: () => void
  loadSessions: () => Promise<void>
  syncSession: (session: ChatSession) => Promise<void>
}

export const useChatStore = create<ChatState>()(
  persist(
    (set, get) => ({
      sessions: [],
      activeSessionId: null,
      currentMode: 'coding',
      isLoading: false,
      isDarkMode: false,
      
      createSession: async () => {
        const user = supabase.auth.getUser()
        const newSession: ChatSession = {
          id: crypto.randomUUID(),
          title: 'New Chat',
          messages: [],
          createdAt: Date.now(),
          updatedAt: Date.now(),
        }
        
        const { data: { user: authUser } } = await supabase.auth.getUser()
        if (authUser) {
          await supabase.from('chats').insert({
            id: newSession.id,
            user_id: authUser.id,
            title: newSession.title,
            created_at: new Date(newSession.createdAt),
            updated_at: new Date(newSession.updatedAt),
          })
        }
        
        set((state) => ({
          sessions: [...state.sessions, newSession],
          activeSessionId: newSession.id,
        }))
      },
      
      deleteSession: async (id: string) => {
        const { data: { user } } = await supabase.auth.getUser()
        if (user) {
          await supabase.from('chats').delete().eq('id', id)
        }
        
        set((state) => {
          const sessions = state.sessions.filter((s) => s.id !== id)
          if (state.activeSessionId === id) {
            return {
              sessions,
              activeSessionId: sessions[0]?.id || null,
            }
          }
          return { sessions }
        })
      },
      
      setActiveSession: (id: string) => set({ activeSessionId: id }),
      
      addMessage: (message: Message) => {
        set((state) => {
          const sessions = state.sessions.map((session) =>
            session.id === state.activeSessionId
              ? {
                  ...session,
                  messages: [...session.messages, message],
                  updatedAt: Date.now(),
                  title:
                    session.messages.length === 0 && message.role === 'user'
                      ? message.content.slice(0, 30) +
                        (message.content.length > 30 ? '...' : '')
                      : session.title,
                }
              : session,
          )
          return { sessions }
        })
      },
      
      updateMessage: (id: string, content: string) => {
        set((state) => ({
          sessions: state.sessions.map((session) => ({
            ...session,
            messages: session.messages.map((msg) =>
              msg.id === id ? { ...msg, content } : msg,
            ),
          })),
        }))
      },
      
      setMode: (mode: AIMode) => set({ currentMode: mode }),
      setLoading: (loading: boolean) => set({ isLoading: loading }),
      toggleDarkMode: () => set((state) => ({ isDarkMode: !state.isDarkMode })),
      
      loadSessions: async () => {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return
        
        const { data: chats, error } = await supabase
          .from('chats')
          .select('*, messages(*)')
          .eq('user_id', user.id)
          .order('updated_at', { ascending: false })
        
        if (error) {
          console.error('Failed to load sessions:', error)
          return
        }
        
        const sessions: ChatSession[] = chats.map((chat) => ({
          id: chat.id,
          title: chat.title,
          messages: (chat.messages || []).map((m: { id: string; role: string; content: string; created_at: string }) => ({
            id: m.id,
            role: m.role as 'user' | 'assistant' | 'system',
            content: m.content,
            timestamp: new Date(m.created_at).getTime(),
          })),
          createdAt: new Date(chat.created_at).getTime(),
          updatedAt: new Date(chat.updated_at).getTime(),
        }))
        
        set({ sessions, activeSessionId: sessions[0]?.id || null })
      },
      
      syncSession: async (session: ChatSession) => {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return
        
        for (const msg of session.messages) {
          await supabase.from('messages').upsert({
            id: msg.id,
            chat_id: session.id,
            role: msg.role,
            content: msg.content,
            created_at: new Date(msg.timestamp),
          })
        }
      },
    }),
    {
      name: 'chat-storage',
    },
  ),
)
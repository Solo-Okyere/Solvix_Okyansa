export type Role = 'user' | 'assistant' | 'system'

export interface Message {
  id: string
  role: Role
  content: string
  timestamp: number
}

export interface ChatSession {
  id: string
  title: string
  messages: Message[]
  createdAt: number
  updatedAt: number
}

export type AIMode = 'coding' | 'tutor' | 'creative'

export interface AIModeConfig {
  id: AIMode
  name: string
  description: string
  systemPrompt: string
}
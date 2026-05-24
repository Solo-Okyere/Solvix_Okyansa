export type AIMode = 'coding' | 'tutor' | 'creative'

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
}

export interface ChatRequest {
  messages: ChatMessage[]
  mode: AIMode
}

export interface ChatResponse {
  content: string
  error?: string
}
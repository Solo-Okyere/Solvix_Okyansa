import OpenAI from 'openai'
import { getModeConfig } from './modes'
import type { AIMode } from '../types'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

interface Message {
  role: 'user' | 'assistant' | 'system'
  content: string
}

export class AIService {
  static async streamChat(
    messages: Message[],
    mode: AIMode = 'coding',
    onChunk: (content: string) => void,
  ): Promise<void> {
    const modeConfig = getModeConfig(mode)
    const systemMessage: Message = { role: 'system', content: modeConfig.systemPrompt }

    const stream = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [systemMessage, ...messages],
      stream: true,
    })

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content || ''
      if (content) {
        onChunk(content)
      }
    }
  }
}
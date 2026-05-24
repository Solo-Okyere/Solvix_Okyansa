import { Router, Request, Response } from 'express'
import OpenAI from 'openai'
import { getModeConfig } from '../services/modes'

const router = Router()

type ProviderError = {
  status?: number
  code?: string
  type?: string
  message?: string
}

const getProviderError = (error: unknown): ProviderError => {
  if (!error || typeof error !== 'object') return {}
  const candidate = error as ProviderError
  return {
    status: candidate.status,
    code: candidate.code,
    type: candidate.type,
    message: candidate.message,
  }
}

const getChatErrorResponse = (error: unknown) => {
  const providerError = getProviderError(error)

  if (error instanceof Error && error.message === 'OPENAI_API_KEY not configured') {
    return {
      status: 500,
      message: 'OpenAI API key is not configured on the server.',
    }
  }

  if (providerError.code === 'insufficient_quota' || providerError.type === 'insufficient_quota') {
    return {
      status: 429,
      message: 'This OpenAI API key has no available quota. Check the OpenAI project billing/limits or use a key with available credits.',
    }
  }

  if (providerError.status === 401) {
    return {
      status: 401,
      message: 'OpenAI rejected the API key. Check that OPENAI_API_KEY is valid.',
    }
  }

  if (providerError.status === 429) {
    return {
      status: 429,
      message: 'OpenAI is rate limiting requests. Please wait a moment and try again.',
    }
  }

  return {
    status: providerError.status || 500,
    message: 'The chat service failed while generating a response.',
  }
}

const getOpenAIClient = () => {
  const apiKey = process.env.OPENAI_API_KEY
  if (!apiKey) {
    throw new Error('OPENAI_API_KEY not configured')
  }
  return new OpenAI({ apiKey })
}

router.post('/', async (req: Request, res: Response) => {
  const { messages, mode = 'coding' } = req.body

  if (!Array.isArray(messages)) {
    return res.status(400).json({ error: 'Messages array required' })
  }

  try {
    const openai = getOpenAIClient()
    const modeConfig = getModeConfig(mode)
    const systemMessage = { role: 'system' as const, content: modeConfig.systemPrompt }

    const stream = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [systemMessage, ...messages],
      stream: true,
    })

    res.setHeader('Content-Type', 'text/event-stream')
    res.setHeader('Cache-Control', 'no-cache')
    res.setHeader('Connection', 'keep-alive')

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content || ''
      if (content) {
        res.write(`data: ${JSON.stringify({ content })}\n\n`)
      }
    }

    res.write('data: [DONE]\n\n')
    res.end()
  } catch (error) {
    console.error('Chat error:', error)
    const errorResponse = getChatErrorResponse(error)

    if (res.headersSent) {
      res.write(`data: ${JSON.stringify({ error: errorResponse.message })}\n\n`)
      res.end()
      return
    }

    res.status(errorResponse.status).json({ error: errorResponse.message })
  }
})

export default router

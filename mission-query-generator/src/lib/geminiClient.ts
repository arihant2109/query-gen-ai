import { GoogleGenerativeAI } from '@google/generative-ai'
import type { AIMessage, InterpretationResult, QueryBundle, ValidationResult } from '../types/ai'

export interface GeminiClientConfig {
  apiKey: string
  model?: string
  temperature?: number
  maxTokens?: number
}

const DEFAULT_MODEL = 'gemini-1.5-pro'

type GeminiRole = 'user' | 'model'

const mapRole = (role: AIMessage['role']): GeminiRole => {
  if (role === 'assistant') return 'model'
  return 'user'
}

const wrapSystemContent = (message: AIMessage): string => {
  if (message.role === 'system') {
    return `System instruction:\n${message.content}`
  }
  return message.content
}

export class GeminiClient {
  private model
  private temperature: number
  private maxTokens: number

  constructor(config: GeminiClientConfig) {
    if (!config.apiKey) {
      throw new Error('Gemini API key is required')
    }

    const genAI = new GoogleGenerativeAI(config.apiKey)
    this.model = genAI.getGenerativeModel({
      model: config.model ?? DEFAULT_MODEL,
    })
    this.temperature = config.temperature ?? 0.1
    this.maxTokens = config.maxTokens ?? 8192
  }

  private async requestContent(messages: AIMessage[], responseMimeType?: string): Promise<string> {
    const response = await this.model.generateContent({
      contents: messages.map((message) => ({
        role: mapRole(message.role),
        parts: [{ text: wrapSystemContent(message) }],
      })),
      generationConfig: {
        temperature: this.temperature,
        maxOutputTokens: this.maxTokens,
        ...(responseMimeType ? { responseMimeType } : {}),
      },
    })

    const text = response.response?.text()
    if (!text) {
      throw new Error('Gemini API returned an empty response')
    }
    return text
  }

  async chat(messages: AIMessage[], responseFormat?: 'json_object' | 'text'): Promise<string> {
    const mimeType = responseFormat === 'json_object' ? 'application/json' : undefined
    return this.requestContent(messages, mimeType)
  }

  async interpretExcel(messages: AIMessage[]): Promise<InterpretationResult> {
    const content = await this.chat(messages, 'json_object')
    return JSON.parse(content) as InterpretationResult
  }

  async validateData(messages: AIMessage[]): Promise<ValidationResult> {
    const content = await this.chat(messages, 'json_object')
    return JSON.parse(content) as ValidationResult
  }

  async generateQueries(messages: AIMessage[]): Promise<QueryBundle> {
    const content = await this.chat(messages, 'json_object')
    return JSON.parse(content) as QueryBundle
  }
}

export const buildSystemMessage = (content: string): AIMessage => ({
  role: 'system',
  content,
  timestamp: Date.now(),
})

export const buildUserMessage = (content: string): AIMessage => ({
  role: 'user',
  content,
  timestamp: Date.now(),
})

export const buildAssistantMessage = (content: string): AIMessage => ({
  role: 'assistant',
  content,
  timestamp: Date.now(),
})



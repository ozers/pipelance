import OpenAI from 'openai';
import type { AIProvider, AIResponse } from '../types.js';

export function createOpenAIProvider(apiKey: string): AIProvider {
  const client = new OpenAI({ apiKey });

  return {
    name: 'openai',
    async generate(prompt, options) {
      const response = await client.chat.completions.create({
        model: 'gpt-4o-mini',
        max_tokens: options?.maxTokens ?? 500,
        temperature: options?.temperature ?? 0.7,
        messages: [
          ...(options?.systemPrompt ? [{ role: 'system' as const, content: options.systemPrompt }] : []),
          { role: 'user' as const, content: prompt },
        ],
      });

      const choice = response.choices[0];
      const result: AIResponse = {
        text: choice?.message?.content ?? '',
        provider: 'openai',
        model: response.model,
        promptTokens: response.usage?.prompt_tokens ?? 0,
        outputTokens: response.usage?.completion_tokens ?? 0,
      };
      return result;
    },
  };
}

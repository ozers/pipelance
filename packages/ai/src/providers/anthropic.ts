import Anthropic from '@anthropic-ai/sdk';
import type { AIProvider, AIResponse } from '../types.js';

export function createAnthropicProvider(apiKey: string): AIProvider {
  const client = new Anthropic({ apiKey });

  return {
    name: 'claude',
    async generate(prompt, options) {
      const response = await client.messages.create({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: options?.maxTokens ?? 500,
        ...(options?.systemPrompt ? { system: options.systemPrompt } : {}),
        messages: [
          { role: 'user', content: prompt },
        ],
      });

      const textBlock = response.content.find((b) => b.type === 'text');
      const result: AIResponse = {
        text: textBlock?.type === 'text' ? textBlock.text : '',
        provider: 'claude',
        model: response.model,
        promptTokens: response.usage.input_tokens,
        outputTokens: response.usage.output_tokens,
      };
      return result;
    },
  };
}

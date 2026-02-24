import type { AIProvider } from '../types.js';

export function createOpenAIProvider(_apiKey: string): AIProvider {
  return {
    name: 'openai',
    async generate(_prompt, _options) {
      throw new Error('OpenAI provider not implemented yet. Coming in Week 4.');
    },
  };
}

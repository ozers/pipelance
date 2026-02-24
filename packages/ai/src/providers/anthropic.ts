import type { AIProvider } from '../types.js';

export function createAnthropicProvider(_apiKey: string): AIProvider {
  return {
    name: 'claude',
    async generate(_prompt, _options) {
      throw new Error('Anthropic provider not implemented yet. Coming in Week 4.');
    },
  };
}

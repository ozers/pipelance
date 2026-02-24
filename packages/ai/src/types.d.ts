export interface AIOptions {
    maxTokens?: number;
    temperature?: number;
    systemPrompt?: string;
}
export interface AIResponse {
    text: string;
    provider: string;
    model: string;
    promptTokens: number;
    outputTokens: number;
}
export interface AIProvider {
    name: 'openai' | 'claude';
    generate(prompt: string, options?: AIOptions): Promise<AIResponse>;
}
//# sourceMappingURL=types.d.ts.map
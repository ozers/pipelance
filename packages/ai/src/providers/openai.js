export function createOpenAIProvider(_apiKey) {
    return {
        name: 'openai',
        async generate(_prompt, _options) {
            throw new Error('OpenAI provider not implemented yet. Coming in Week 4.');
        },
    };
}
//# sourceMappingURL=openai.js.map
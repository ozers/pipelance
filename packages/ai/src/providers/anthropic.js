export function createAnthropicProvider(_apiKey) {
    return {
        name: 'claude',
        async generate(_prompt, _options) {
            throw new Error('Anthropic provider not implemented yet. Coming in Week 4.');
        },
    };
}
//# sourceMappingURL=anthropic.js.map
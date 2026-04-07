module.exports = ({ config }) => ({
  ...config,
  extra: {
    ...config.extra,
    llmBaseUrl: process.env.LLM_BASE_URL || 'https://your-llm-endpoint.example.com',
    llmApiKey: process.env.LLM_API_KEY || '',
  },
});

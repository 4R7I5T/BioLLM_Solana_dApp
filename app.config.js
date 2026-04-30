const DEFAULT_BIOLLM_API_URL = 'https://api.biollm.com';

const normalizeBaseUrl = (value) => (value || DEFAULT_BIOLLM_API_URL).replace(/\/+$/, '');

module.exports = ({ config }) => {
  const biollmApiUrl = normalizeBaseUrl(
    process.env.EXPO_PUBLIC_BIOLLM_API_URL || process.env.LLM_BASE_URL
  );
  const biollmApiKey = process.env.EXPO_PUBLIC_BIOLLM_API_KEY || process.env.LLM_API_KEY || '';

  return {
    ...config,
    extra: {
      ...config.extra,
      biollmApiUrl,
      biollmApiKey,
      llmBaseUrl: biollmApiUrl,
      llmApiKey: biollmApiKey,
    },
  };
};

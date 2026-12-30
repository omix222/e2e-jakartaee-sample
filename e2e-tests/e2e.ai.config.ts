import { createOpenAICompatible } from '@ai-sdk/openai-compatible';
import type { E2EConfig } from 'e2e';
import baseConfig from './e2e.config.ts';

// PC 内の Ollama だけを使う。画面の内容を外部に送らないため、接続先は固定する
const ollama = createOpenAICompatible({
  name: 'ollama',
  baseURL: 'http://127.0.0.1:11434/v1',
  supportsStructuredOutputs: true,
});

export default {
  ...baseConfig,
  tests: 'tests-ai/**/*.e2e.ts',
  // PC 内のモデルは応答が遅いため、待ち時間を長くする
  timeout: 300_000,
  agents: {
    default: { model: ollama.chatModel('todo-e2e-agent'), judgmentTimeout: 120_000 },
  },
} satisfies E2EConfig;

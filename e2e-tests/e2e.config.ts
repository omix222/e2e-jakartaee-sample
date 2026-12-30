import type { E2EConfig } from 'e2e';
import { web } from '@e2e-dev/web';
import { findJavaHome } from './java-home.ts';

const APP_URL = 'http://localhost:9080';
const JAVA_HOME = findJavaHome();

export default {
  // 全テストが 1 つのインメモリ DB を共有するため、並列実行しない
  workers: 1,
  targets: [
    {
      name: 'chromium',
      engine: web(),
      app: {
        url: APP_URL,
        // API の応答を待つ（404 などの 4xx も「応答あり」と判定される）
        readyUrl: `${APP_URL}/api/todos`,
        command: {
          executable: `${JAVA_HOME}/bin/java`,
          env: { JAVA_HOME },
          inheritEnv: ['JAVA_TOOL_OPTIONS'], // カバレッジ計測用（docs/06-operations.md）
          args: ['-jar', '../todo-app/target/todo-app.jar'],
          startupTimeout: 120_000,
          log: '.e2e/logs/app.log',
        },
      },
    },
  ],
} satisfies E2EConfig;

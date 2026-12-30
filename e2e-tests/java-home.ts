import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const MIN_VERSION = 21;

function majorVersion(javaHome: string): number {
  const releaseFile = join(javaHome, 'release');
  if (!existsSync(releaseFile)) return 0;
  return Number(/JAVA_VERSION="(\d+)/.exec(readFileSync(releaseFile, 'utf8'))?.[1] ?? 0);
}

/** JAVA_HOME、SDKMAN の順に、アプリを実行できる JDK を探す。 */
export function findJavaHome(): string {
  const candidates = [process.env.JAVA_HOME, join(homedir(), '.sdkman/candidates/java/current')];
  const found = candidates.find((home) => home && majorVersion(home) >= MIN_VERSION);
  if (!found) throw new Error(`JDK ${MIN_VERSION} 以上が必要です。JAVA_HOME に設定してください`);
  return found;
}

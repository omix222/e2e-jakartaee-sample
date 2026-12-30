# 運用手順

手元のPCで動かすための手順です。本番運用は対象外です。

## 必要なもの

- JDK 21以上（確認済みは21と25.0.2）
- Maven 3.9
- Node.js 24.8以上

`java` と `mvn` が古いJDKを使う場合は、先に次を実行します（SDKMANの例）。

```bash
export JAVA_HOME="$HOME/.sdkman/candidates/java/current"
export PATH="$JAVA_HOME/bin:$PATH"
```

## ビルドと起動

リポジトリのルートで実行します。

```bash
# ビルド（JUnitも実行される）
(cd todo-app && mvn clean package)

# アプリの起動。http://localhost:9080 を開く。停止は Ctrl+C
java -jar todo-app/target/todo-app.jar

# E2Eテスト。アプリの起動と停止は自動
(cd e2e-tests && npm ci && npm test)
```

- アプリを手動で起動しているときは、E2Eテストの前に止めてください。
- Javaや画面のコードを変えたら、E2Eテストの前にビルドし直してください。テストはビルド済みのJARを使います。

## カバレッジの測定

JUnitとE2Eテストの記録を `todo-app/target/jacoco.exec` にため、合算して集計します。リポジトリのルートで、上から順に実行します。

```bash
# 1. JUnitを計測しながらビルドする
(cd todo-app && mvn clean org.jacoco:jacoco-maven-plugin:0.8.14:prepare-agent package)

# 2. E2Eテスト中のアプリを計測する
(cd e2e-tests && JAVA_TOOL_OPTIONS="-javaagent:$HOME/.m2/repository/org/jacoco/org.jacoco.agent/0.8.14/org.jacoco.agent-0.8.14-runtime.jar=destfile=$PWD/../todo-app/target/jacoco.exec,includes=com.example.*" npm test)

# 3. 集計する
(cd todo-app && mvn org.jacoco:jacoco-maven-plugin:0.8.14:report)
```

結果は `todo-app/target/site/jacoco/index.html` をブラウザーで開いて見ます。手順2を飛ばすと、JUnitだけの値になります。

## ログの場所

| 内容 | 場所 |
| --- | --- |
| E2Eテスト中のアプリのログ | `e2e-tests/.e2e/logs/app.log` |
| 失敗したE2Eテストの詳細 | `e2e-tests/.e2e/results/` の `trace.md` |
| JUnitの結果 | `todo-app/target/surefire-reports/` |

`app.log` は実行のたびに追記されます。最新の実行は末尾を見てください。

## トラブル対応

| 症状 | 原因 | 対応 |
| --- | --- | --- |
| E2Eテストがすべて `404` で失敗する | アプリの開始に失敗している | `app.log` の `[エラー` の行を見る |
| `UnsupportedClassVersionError` | JDK 21より古いJDKで起動した | 上の手順で `JAVA_HOME` を設定する |
| `JDK 21 以上が必要です` | `JAVA_HOME` にもSDKMANにも対象のJDKがない | JDK 21以上を入れて `JAVA_HOME` を設定する |
| `APP_ALREADY_RUNNING` | 9080番ポートでアプリが動いている | そのアプリを止める |
| `MODEL_PROVIDER_FAILED`（`npm run test:ai`） | Ollamaが起動していない、またはモデルを作っていない | Ollamaを起動し、[e2e入門の8章](e2e-guide.md#8-aiに任せる書き方)の準備をする |
| `APP_UNREACHABLE` | JARがない、または起動に失敗した | ビルドして `app.log` を見る |
| 直したコードがテストに反映されない | 古いJARを使っている | `mvn clean package` を実行する |

`e2e` は404でも「応答あり」とみなしてテストを始めます。そのため、アプリの開始に失敗しても、起動エラーではなくテストの失敗として現れます。

## 後片付け

Bootable JARは起動するたびに `~/wlpExtract/` へ展開し、停止後も小さなフォルダーが残ることがあります。アプリを止めた状態なら、`todo-app_` で始まるフォルダーは削除できます。

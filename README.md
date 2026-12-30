# e2e お試しプロジェクト

Jakarta EE 10 の TODO アプリに対して、E2E テストツール [e2e](https://e2e.com) を試すプロジェクトです。

- `todo-app/`: TODO アプリ（Open Liberty の実行可能 JAR、H2 インメモリ DB）
- `e2e-tests/`: `e2e` によるブラウザーテスト

`e2e` を初めて使う人は [e2e入門](docs/e2e-guide.md) を、仕様や設計は [docs/](docs/README.md) を参照してください。

## 必要なもの

- JDK 21 以上（21 と 25.0.2 で動作確認）。E2E テストは `JAVA_HOME`、SDKMAN の順に探します
- Maven 3.9
- Node.js 24.8 以上

## 使い方

```bash
# 1. ビルド（ユニットテストも実行し、target/todo-app.jar を作る）
cd todo-app
mvn clean package

# 2. E2E テスト（アプリの起動と停止は e2e が行う）
cd ../e2e-tests
npm ci
npm test
npm run test:headed   # ブラウザーを表示して実行
```

初回はテスト用ブラウザーがダウンロードされます。
9080 番ポートが使用中だとテストは失敗します。手動で起動したアプリは先に止めてください。

アプリだけを動かす場合は、次のコマンドの後に http://localhost:9080 を開きます。
データはメモリー上にあり、停止すると消えます。

```bash
java -jar todo-app/target/todo-app.jar
```

## API

| メソッド | パス | 内容 |
| --- | --- | --- |
| GET | `/api/todos` | 一覧 |
| POST | `/api/todos` | 追加 `{"title": "..."}` |
| PUT | `/api/todos/{id}` | 完了切替 `{"completed": true}` |
| DELETE | `/api/todos/{id}` | 削除 |

## 補足

- `e2e` の匿名テレメトリは、npm scripts の `E2E_TELEMETRY_DISABLED=1` で無効にしています。
  `npx e2e` を直接使うときは、同じ環境変数を付けてください。
- 実行結果とアプリのログは `e2e-tests/.e2e/` に出力されます。
- AI に自然言語で操作させるテストは `npm run test:ai` で実行します。PC 内の Ollama を使い、画面の内容は外部に送りません。
  準備は [e2e入門の8章](docs/e2e-guide.md#8-aiに任せる書き方) を参照してください。

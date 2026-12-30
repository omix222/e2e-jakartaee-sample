# e2e入門

`e2e` を触ったことがない人のための解説です。このリポジトリのTODOアプリを使い、テストを動かし、読み、自分で1つ書くところまで進みます。

対象は `e2e` 0.26.1です。TypeScriptを少し読めれば十分です。

## 1. e2eとは

**E2E（エンドツーエンド）テスト**は、利用者と同じように画面を操作し、アプリ全体が正しく動くかを確かめるテストです。画面、API、DBをまとめて確認できます。

**`e2e`** は、そのテストを書いて実行するツールの名前です。このプロジェクトでは、次の作業を自動で行います。

1. TODOアプリを起動する
2. ブラウザーを開く
3. テストに書いたとおりに操作し、結果を確かめる
4. 結果を表示し、アプリを止める

`e2e` のテストには2つの書き方があります。

| 書き方 | 例 | AIモデル |
| --- | --- | --- |
| 要素を正確に指定する | `screen.getByRole('button', '追加').tap()` | 不要 |
| やりたいことを文章で伝える | `agent.act('牛乳を買うを追加する')` | 必要 |

通常のテスト（`npm test`）は前者だけを使います。この解説も前者が中心で、AIは[8章](#8-aiに任せる書き方)で紹介します。

## 2. 動かしてみる

必要なものは、JDK 21以上、Maven 3.9、Node.js 24.8以上です。リポジトリのルートで実行します。

```bash
# アプリをビルドする
cd todo-app
mvn clean package

# テストを実行する
cd ../e2e-tests
npm ci
npm test
```

初回はブラウザーのダウンロードが入ります。成功すると、次のように表示されます。

```text
 ✓ target "chromium" command at http://localhost:9080/api/todos ready 11.80s
   ✓ |chromium| tests/todo.e2e.ts > TODOアプリ > TODOを追加すると一覧に表示され、入力欄が空になる 1.23s
   ...
      Tests  14 passed (14)
```

1行目は、アプリが起動したことを示します。その下が各テストの結果です。`✓` は成功、`×` は失敗です。

ブラウザーの動きを見たいときは、次を実行します。

```bash
npm run test:headed
```

## 3. ファイルの役割

| ファイル | 役割 |
| --- | --- |
| `tests/todo.e2e.ts` | テスト本体。`tests/` の中の `.e2e.ts` で終わるファイルが実行される |
| `tests/todo-api.e2e.ts` | 画面を使わず、REST APIを直接確かめるテスト |
| `e2e.config.ts` | アプリの起動方法、URL、使うブラウザーの設定 |
| `java-home.ts` | アプリを動かすJDKを探す。このプロジェクト独自のもの |
| `support/todos.ts` | テストの前にTODOを全削除する共通処理 |
| `tests-ai/`、`e2e.ai.config.ts`、`ollama.Modelfile` | AIを使うテストとその設定（[8章](#8-aiに任せる書き方)） |
| `.e2e/` | 実行結果。自動で作られ、Gitには入らない |

## 4. テストを読む

実際のテストを短くしたものです。

```ts
import { test } from '@e2e-dev/web';
import { expect } from 'e2e';

test('TODOを追加する', async ({ app, screen }) => {
  // 準備: 画面を開く
  await app.open('/');

  // 操作: 入力してボタンを押す
  await screen.getByLabel('新しいTODO').fill('牛乳を買う');
  await screen.getByRole('button', '追加').tap();

  // 確認: 一覧に表示された
  await expect(screen.getByRole('checkbox', '牛乳を買う')).toBeVisible();
});
```

どのテストも「準備 → 操作 → 確認」の順です。登場するものは4つだけです。

- **`test`**: テスト1件。1つ目の引数が、結果に表示される名前になる。
- **`app`**: アプリ全体。`app.open('/')` で画面を開く。
- **`screen`**: 画面。ここから要素を探して操作する。
- **`expect`**: 確認。条件を満たさなければテストは失敗する。

### `await` を必ず付ける

画面の操作には時間がかかります。`await` は「終わるまで待つ」という意味です。`screen` の操作や `expect` に付け忘れると、終わる前に次へ進んでしまいます。

### 待ち時間は書かなくてよい

`expect` は、条件を満たすまで自動で確認を繰り返します。既定では5秒待って、満たさなければ失敗にします。「3秒待つ」のような処理は不要です。

## 5. よく使う書き方

### 要素を探す

利用者に見える情報で探すと、見た目やHTMLの細部が変わっても壊れにくくなります。上から順に検討してください。

| 探し方 | 例 |
| --- | --- |
| 役割と名前 | `screen.getByRole('button', '追加')` |
| 入力欄のラベル | `screen.getByLabel('新しいTODO')` |
| 表示されている文字 | `screen.getByText('牛乳を買う')` |
| テスト用のID（最後の手段） | `screen.getByTestId('todo')` |

役割は、HTMLの種類からほぼ自動で決まります。

| HTML | 役割 |
| --- | --- |
| `<button>` | `button` |
| `<input type="checkbox">` | `checkbox` |
| `<li>` | `listitem` |
| `<h1>` 〜 `<h6>` | `heading` |

文字列は**完全一致**です。`'追加'` は「追加する」に一致しません。一部だけで探すときは `{ exact: false }` を付けます。

```ts
screen.getByRole('button', '追加', { exact: false });
```

### 操作する

| やりたいこと | 書き方 |
| --- | --- |
| 押す | `.tap()`（`.click()` も同じ） |
| 入力する | `.fill('文字')` |
| チェックを付ける・外す | `.check()`、`.uncheck()` |
| キーを押す | `.press('Enter')` |

### 確認する

| 確かめたいこと | 書き方 |
| --- | --- |
| 見えている | `.toBeVisible()` |
| 文字が一致する | `.toHaveText('未完了 1件 / 全1件')` |
| 文字を含む | `.toContainText('未完了')` |
| 個数 | `.toHaveCount(1)` |
| チェックが付いている | `.toBeChecked()` |
| 入力欄の値 | `.toHaveValue('')` |
| 上の否定 | `.not.toBeChecked()` のように `.not` を挟む |

## 6. 自分で1つ書いてみる

「ボタンを押す代わりに、Enterキーでも追加できる」ことを確かめます。このテストはまだありません。

`tests/todo.e2e.ts` を開き、最後の `});` の**直前**に追加します。

```ts
  test('Enterキーでも追加できる', async ({ screen }) => {
    const title = screen.getByLabel('新しいTODO');
    await title.fill('本を読む');
    await title.press('Enter');

    await expect(screen.getByRole('checkbox', '本を読む')).toBeVisible();
    await expect(screen.getByRole('status')).toHaveText('未完了 1件 / 全1件');
  });
```

`app.open('/')` がないのは、`beforeEach` が各テストの前に「TODOの全削除」と「画面を開く」を済ませるためです。前のテストのデータが残らないので、どのテストも単独で動きます。

追加したテストだけを実行します。

```bash
npm test -- --grep "Enterキー"
```

成功したら、**わざと失敗させてみてください**。最後の `toHaveText` の `1件` を `9件` に変えて実行します。テストが間違いを見つけられることの確認になり、次の章の練習にもなります。

## 7. 失敗したら

### 手順1: 表示を読む

```text
ASSERTION_FAILED: expect.toBeVisible failed
locator: getByRole("heading", name: "存在しない見出し")
expected: visible
observed: no node (match count 0)
 ❯ tests/zz-tmp.e2e.ts:5:3
 ❯ trace .e2e/results/zz-tmp-76243c685f291091/trace.md
```

| 行 | 意味 |
| --- | --- |
| `locator` | 探した要素 |
| `expected` | 期待した状態 |
| `observed` | 実際の状態。`match count 0` は「見つからなかった」 |
| `❯ tests/...:5:3` | 失敗した行 |
| `❯ trace ...` | 詳しい記録の場所 |

### 手順2: `trace.md` を開く

失敗したテストには `trace.md` が作られます。各操作の結果、アプリのエラー、失敗したときの画面が載っています。VSCodeでは、Markdownのプレビューで開くと画像も見られます。

### 手順3: アプリのログを見る

`.e2e/logs/app.log` の末尾を見ます。**すべてのテストが同じエラーで失敗したら、まずここを見てください。** アプリの開始に失敗している可能性が高いです。

### よくあるつまずき

| 症状 | 原因と対応 |
| --- | --- |
| `match count 0` | 名前が完全には一致していない、または画面にない。`trace.md` の画面と見比べる |
| `LOCATOR_AMBIGUOUS` | 同じ条件の要素が複数ある。名前を足すか、`.first()` などで絞る |
| `APP_ALREADY_RUNNING` | アプリがすでに動いている。止めてから実行する |
| すべて404で失敗する | アプリの開始に失敗している。`app.log` を見る |
| アプリを直したのに結果が変わらない | JARが古い。`mvn clean package` を実行する |

ほかの症状は[運用手順](06-operations.md#トラブル対応)にあります。

### 便利な実行方法

`npm test` にオプションを渡すときは、間に `--` を入れます。

| やりたいこと | コマンド |
| --- | --- |
| 名前で絞る | `npm test -- --grep "削除"` |
| 前回失敗したものだけ | `npm test -- --last-failed` |
| ブラウザーを表示する | `npm test -- --headed` |
| 成功したテストの記録も残す | `npm test -- --trace` |
| 不安定でないか、5回ずつ試す | `npm test -- --repeat-each 5` |

## 8. AIに任せる書き方

`e2e` の特徴は、同じテストの中でAIにも指示できることです。このプロジェクトでは `tests-ai/todo-ai.e2e.ts` で試しています。

```ts
test('文章の指示だけでTODOを追加できる', async ({ agent, screen }) => {
  await agent.act('「牛乳を買う」というTODOを1件追加する');

  // AI の自己申告ではなく、画面の値で確かめる
  await expect(screen.getByRole('checkbox', '牛乳を買う')).not.toBeChecked();
  await expect(screen.getByRole('status')).toHaveText('未完了 1件 / 全1件');
});
```

| 書き方 | 意味 |
| --- | --- |
| `agent.act('...')` | 文章で伝えた操作をAIが行う |
| `agent.assert('...')` | 文章で伝えた条件を満たすか、AIが画面を見て判定する |

### 動かしてみる

[Ollama](https://ollama.com) を使い、AIをPCの中で動かします。画面の内容は外部に送られず、費用もかかりません。約3.3GBのダウンロードと、16GB程度のメモリーが必要です。

```bash
# 初回だけ。Ollamaを起動した状態で、e2e-tests フォルダーで実行する
ollama pull qwen3-vl:4b-instruct
ollama create todo-e2e-agent -f ollama.Modelfile

npm run test:ai
```

2回目からは、成功した `agent.act` の操作が記録から再生され、AIを呼ばないので速くなります。毎回AIに考えさせるには `npm run test:ai -- --no-cache` を使います。

### 試して分かった注意点

**AIの「成功」をそのまま信じないでください。** 「チェックを付けて、完了にする」と指示したところ、AIはチェックを付けた後に削除ボタンまで押し、それでも「成功」と報告しました。間違いを見つけたのは、後に書いた `expect` です。

- `agent.act` の後には、必ず `expect` で結果を確かめる。
- 指示は具体的に書く。上の例は「1回だけ押す。削除ボタンは押さない」と書くと成功した。
- 画面の処理が終わってからAIに渡す。途中の画面を見せると、正しく判定できない。

詳しい結果は [ADR 0005](adr/0005-local-model-for-ai-tests.md) にあります。

### 使い分け

| | 正確に指定する | AIに任せる |
| --- | --- | --- |
| 向いている場面 | 値や文言を厳密に確かめる | 手順が長い、画面がよく変わる |
| 画面の変更 | テストの修正が必要なことがある | AIが合わせてくれることがある |
| 結果 | 毎回同じ判定 | 判定が揺れることがある |
| 速さ | 速い | 記録がないと1操作に数秒以上 |

**外部のモデルに切り替える場合は、先に確認してください。** 画面の文字などがモデルの提供元に送られ、多くの場合はAPIキーと利用料が必要です。業務のデータを表示する画面では、社内の規則を確認し、承認を得てから使ってください。

## 9. テレメトリについて

`e2e` は、コマンドやバージョンなどの匿名の利用情報を、既定で開発元に送ります。`npm test` では無効にしてあります。`npx e2e` を直接使うときは、自分で付けてください。

```bash
E2E_TELEMETRY_DISABLED=1 npx e2e run
```

## 10. もっと知りたいとき

インストールした版と同じ内容の文書が `e2e-tests/node_modules/e2e/docs/` にあります（英語）。Webの文書は別の版の場合があるため、こちらが確実です。

| 知りたいこと | ファイル |
| --- | --- |
| 考え方 | `core-concepts.mdx` |
| 要素の探し方と操作 | `reference/screen.mdx` |
| 確認の種類 | `reference/expect.mdx` |
| 失敗の調べ方 | `debugging.mdx` |
| AIの使い方 | `agent-steps.mdx` |
| 設定 | `reference/config.mdx` |

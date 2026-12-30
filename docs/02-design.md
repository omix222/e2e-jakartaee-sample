# 設計

要件は [01-requirements.md](01-requirements.md)、APIの詳細は [03-api.yaml](03-api.yaml) を参照してください。

## 構成

```mermaid
flowchart LR
  E2E["e2e（テスト実行）"] -->|起動・停止| JAR
  E2E -->|操作| B["ブラウザー（index.html / app.js）"]
  subgraph JAR["todo-app.jar（Open Liberty）"]
    R["TodoResource（REST API）"] --> S["TodoService（トランザクション）"]
    S --> DB[("H2 インメモリ")]
  end
  B -->|"HTTP / JSON"| R
```

| 要素 | 役割 |
| --- | --- |
| `app.js` | 画面の表示とAPI呼び出し |
| `TodoResource` | HTTPの受付。サービスを呼ぶ前に入力を検証する |
| `TodoService` | DB操作とトランザクションの境界 |
| `Todo` | データとタイトルの検証規則 |
| `InvalidTodoExceptionMapper` | 入力エラーを400のJSONに変換する |
| `InvalidJsonInterceptor` | 読み取れないJSONの本文を入力エラーに変える |

使用技術: Java 21、Jakarta EE 10（RESTful Web Services 3.1、CDI 4.0、Persistence 3.1、JSON Binding 3.0）、Open Liberty 25.0.0.12、H2 2.4.240、`e2e` 0.26.1。

## データモデル

テーブル `todos`。起動後にEclipseLinkが自動で作成します。

| 列 | 型 | 制約 |
| --- | --- | --- |
| `id` | BIGINT | 主キー。シーケンスで採番 |
| `title` | VARCHAR(100) | NOT NULL |
| `completed` | BOOLEAN | NOT NULL |

- IDは一意ですが、連番になることは保証しません。
- 文字数はJavaの `String.length()` で数えます。絵文字などは1文字を2以上と数えます。

## 処理の流れ

完了切替の例です。追加と削除も同じ流れです。

```mermaid
sequenceDiagram
  actor U as 利用者
  participant V as app.js
  participant R as TodoResource
  participant S as TodoService
  U->>V: チェックを付ける
  V->>V: 入力欄と一覧を操作不可にする（inert）
  V->>R: PUT /api/todos/{id}
  R->>S: changeCompleted
  alt 成功
    S-->>R: 更新後のTODO
    R-->>V: 200
  else 対象がない
    S-->>R: 空
    R-->>V: 404
    V->>V: エラーを表示
  end
  V->>R: GET /api/todos
  R-->>V: 最新の一覧
  V->>V: 一覧を描き直し、操作可能に戻す
```

- 操作の成否にかかわらず一覧を取り直し、サーバーの状態に合わせます。
- 更新と一覧の再取得の両方に失敗した場合は、チェックを元に戻します。
- 処理中は、入力欄と追加ボタンの行、一覧を `inert` にして、二重送信と表示の逆転を防ぎます。エラー欄と件数は、支援技術から隠れないよう対象に含めません。

## 画面

1画面だけです。上から順に、見出し、追加フォーム、エラー欄、件数、一覧を置きます。

| 要素 | 構造 |
| --- | --- |
| 入力欄 | 「新しいTODO」のラベル付き。追加に失敗すると `aria-invalid="true"` |
| エラー欄 | `role="alert"` |
| 件数 | `role="status"` |
| 削除ボタン | 読み上げ名は「（タイトル）を削除」 |

E2Eテストもこれらのラベルと役割で要素を探すため、変更するとテストに影響します。

## エラー処理

| 状況 | API | 画面の表示 |
| --- | --- | --- |
| タイトルが空、または長すぎる | 400と `{"error": "..."}` | APIのメッセージ |
| 本文が空、または壊れたJSON | 400と `{"error": "..."}` | 画面からは起きない |
| 対象のTODOがない | 404 | 「通信に失敗しました（404）」 |
| サーバーに接続できない | なし | ブラウザーの例外メッセージ |

操作と、その後の一覧の再取得が両方失敗した場合は、先に起きた操作のエラーを表示します。

入力検証はトランザクションの外で行います。中で例外を投げると、Libertyが入力エラーを障害として記録（FFDC）するためです。

## セキュリティ

- `localhost` だけで待ち受けます。認証はありません。
- タイトルは `textContent` で表示し、HTMLとして解釈させません。
- JPQLは固定の文で、入力値を連結しません。

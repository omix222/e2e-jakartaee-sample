# ドキュメント

TODOアプリと、`e2e` によるE2Eテストの文書です。

**`e2e` を初めて使う人は、[e2e入門](e2e-guide.md)から読んでください。**

> このプロジェクトは実装が先にあり、仕様書は2026-12-30時点のコードから書き起こしました。
> 食い違いを見つけたら、どちらが正しいかを決めてから両方をそろえてください。

## 文書一覧

| 文書 | 分かること |
| --- | --- |
| [e2e-guide.md](e2e-guide.md) | `e2e` の使い方（初心者向け） |
| [00-constitution.md](00-constitution.md) | 開発の原則、AIと人の分担 |
| [01-requirements.md](01-requirements.md) | 何を作るか、何をもって完成とするか |
| [02-design.md](02-design.md) | どう作っているか |
| [03-api.yaml](03-api.yaml) | REST APIの仕様（OpenAPI 3.1） |
| [04-tasks.md](04-tasks.md) | 作業の一覧と状態 |
| [05-test-plan.md](05-test-plan.md) | テスト方針、要件とテストの対応 |
| [06-operations.md](06-operations.md) | ビルド、起動、トラブル対応 |

### 技術選定の記録（ADR）

- [0001: Open LibertyのBootable JARで動かす](adr/0001-open-liberty-bootable-jar.md)
- [0002: H2インメモリDBとSEQUENCE採番を使う](adr/0002-h2-in-memory-and-sequence.md)
- [0003: E2Eテストに`e2e`を使う](adr/0003-e2e-test-tool.md)
- [0004: E2Eテスト用のJDKを設定側で選ぶ](adr/0004-select-jdk-in-e2e-config.md)
- [0005: AIテストにはPC内のモデルを使う](adr/0005-local-model-for-ai-tests.md)

## 変更の進め方

1. `01-requirements.md` の要件と受け入れ条件を直し、人が承認する。
2. 設計が変わるなら `02-design.md` と `03-api.yaml` を直す。技術選定が変わるならADRを追加する。
3. `04-tasks.md` に作業を追加する。
4. 失敗するテストを書き、実装して成功させる。
5. `05-test-plan.md` の対応表を更新する。

廃止した要件IDは再利用しません。

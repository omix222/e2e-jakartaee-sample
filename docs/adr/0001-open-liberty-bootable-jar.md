# 0001: Open LibertyのBootable JARで動かす

- 状態: 採用
- 日付: 2026-12-30

## 背景

E2Eテストから簡単に起動できるJakarta EEアプリが必要だった。Open Libertyを使い、Bootable JARとして動かすことは利用者の指定。

## 決定

`liberty-maven-plugin` の `include=runnable` で、サーバー、アプリ、H2を1つのJARにまとめる。ランタイムにはJakarta EE 10用の `openliberty-jakartaee10` を使う。

## 結果

- 良い点: `java -jar` だけで起動でき、`e2e` の設定も1つのコマンドで済む。
- 悪い点: JARが約140MBになり、起動に約11〜13秒かかる。
- 悪い点: 起動のたびに `~/wlpExtract/` へ展開される。

使う機能だけに絞ってJARを小さくする方法は試していない。

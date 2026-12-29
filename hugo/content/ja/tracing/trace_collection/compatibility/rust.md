---
code_lang: rust
code_lang_weight: 90
description: Datadog Rust Tracer の互換性要件
further_reading:
- link: tracing/trace_collection/custom_instrumentation/rust
  tag: ドキュメント
  text: アプリケーションのインスツルメンテーション
- link: https://github.com/DataDog/dd-trace-rs
  tag: 外部サイト
  text: dd-trace-rs repository
title: Rust の互換性要件
type: multi-code-lang
---
Datadog Rust SDK はオープンソースです。詳細については、[`dd-trace-rs` リポジトリ][1] または [`datadog-opentelemetry` クレート][4] を参照してください。

## 言語とライブラリのサポート {#language-and-library-support}

Rust SDK は、Rust コンパイラおよび OpenTelemetry クレートの特定のバージョンに依存しています。

| コンポーネント | 要件 |
|---|---|
| Rust バージョン | 1.91.1 (MSRV (Minimum Supported Rust Version)) |
| [OpenTelemetry クレート][3] | バージョン 0.33 |

## インテグレーション {#integrations}

Datadog Rust SDK は自動インスツルメンテーションを提供していません。

OpenTelemetry API (アプリケーションプログラミングインターフェース) を使用して、アプリケーションを手動でインスツルメントする必要があります。これには以下が含まれます。
- 関数や操作のスパンを作成すること。
- スパンに属性 (タグ) やイベントを追加すること。
- 分散トレースのためにトレースコンテキストを手動で伝播すること。

例については、[Rust のカスタムインスツルメンテーション][2] のドキュメントを参照してください。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/dd-trace-rs
[2]: /ja/tracing/trace_collection/custom_instrumentation/rust
[3]: https://crates.io/crates/opentelemetry
[4]: https://crates.io/crates/datadog-opentelemetry
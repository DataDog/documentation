---
code_lang: rust
code_lang_weight: 60
title: Rust の互換性要件
type: multi-code-lang
---
## コードセキュリティ機能 {#code-security-capabilities}

以下のコードセキュリティ機能は、指定されたバージョンの Rust SDK (`datadog-opentelemetry` クレート) でサポートされています。

| コードセキュリティ機能                    | Rust SDK の最小バージョン    |
| ------------------------------------------- | ----------------------------|
| Runtime Software Composition Analysis (SCA) | 0.7.0                       |
| Runtime Code Analysis (IAST)                | サポートされていません               |

## 言語およびフレームワークの互換性 {#language-and-framework-compatibility}

### サポートされている Rust バージョン {#supported-rust-versions}

Datadog Rust SDK はオープンソースです。詳細については、[GitHub リポジトリ][1]を参照します。

サポート対象の最小 Rust バージョン (MSRV: Minimum Supported Rust Version) は 1.91.1 です。OpenTelemetry および関連クレートのサポート対象バージョンの全リストについては、[Rust の互換性要件][2]を参照します。

## 依存関係の検出方法 {#how-dependencies-are-detected}

Rust SDK は、ビルド時にアプリケーションの依存関係を記録します。`datadog-opentelemetry` クレートがコンパイルされると、そのビルドスクリプトがワークスペースに対して `cargo metadata` および `cargo tree` を実行し、依存関係グラフをバイナリに埋め込みます。実行時に、SDK は実行中のバイナリの依存関係を報告します。

- 依存関係はリリースビルドに対してのみ収集されます (`cargo build --release`、または `release` から継承されたプロファイル)。デバッグビルドでは依存関係は報告されません。
- デバッグビルドでも依存関係を収集するには、ビルド時に `DD_TELEMETRY_DEPENDENCY_COLLECTION_ENABLED=true` を設定します。
- ビルドスクリプトは、ビルド出力ディレクトリからワークスペースを特定します。ターゲットディレクトリがワークスペースの外にある場合 (例えば、`CARGO_TARGET_DIR` を設定した場合や、それらを個別にマウントするコンテナ内でビルドする場合)、`.cargo/config.toml` でビルドスクリプトにワークスペースを指定します。

  ```toml
  [env]
  CARGO_WORKSPACE_DIR = { value = "", relative = true }
  ```

依存関係の収集によってビルドが失敗することはありません。デバッグビルドなどで収集がスキップされた場合や、テレメトリが無効になっている場合、SDK は起動時にエラーをログに記録します。その他の収集エラーはデバッグレベルでログに記録され、Runtime SCA はサービスに対してライブラリを報告しません。

**注**: Runtime SCA にはテレメトリが必要です。`DD_INSTRUMENTATION_TELEMETRY_ENABLED` または `DD_TELEMETRY_DEPENDENCY_COLLECTION_ENABLED` を `false` に設定しないでください。

## インテグレーション {#integrations}

- **Runtime Software Composition Analysis (SCA)** は、すべてのフレームワークでサポートされています。

[1]: https://github.com/DataDog/dd-trace-rs
[2]: /ja/tracing/trace_collection/compatibility/rust
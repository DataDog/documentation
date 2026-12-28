---
description: APM トレーシングと Infrastructure Monitoring をオフにして、サーバーサイドの Feature Flags を使用します。
further_reading:
- link: /feature_flags/server/
  tag: ドキュメント
  text: サーバーサイドのFeature Flags
- link: /agent/configuration/infrastructure-modes/
  tag: ドキュメント
  text: Agent インフラストラクチャモード
- link: /remote_configuration/
  tag: ドキュメント
  text: Remote Configuration
title: APM トレーシングや Infrastructure Monitoring を使用せずに Agent 配信で Feature Flags をセットアップする
---
## 概要 {#overview}

新規デプロイメントの場合は、[エージェントレス配信の入門ガイド][5]を使用します。これらは Datadog Agent を必要としません。このガイドでは、Agent 配信を維持するデプロイメントについて説明します。

サーバーサイドの Feature Flags は、Datadog SDK と Datadog Agent を使用してデプロイできます。デフォルトでは、この設定は [APM][1] トレースと [Infrastructure Monitoring][2] データも送信します。Feature Flags のみを評価するには、両方をオフにします。

APM トレーシングをオンにすると、カナリアロールアウト中に各フラグのバリアントのエラー率とレイテンシーを比較でき、全面的なリリース前に問題を特定するのに役立ちます。

このガイドでは、APM トレーシングと Infrastructure Monitoring を無効にする方法を説明します。

## 前提条件 {#prerequisites}

- **Datadog Agent**: [Agent をインストール][3]します。Infrastructure Monitoring をオフにするには、Agent バージョン 7.77.0 以降が必要です。
- **Remote Configuration**: フラグ構成は [Remote Configuration][4] を通じてサービスに届きます。組織および Agent が使用する API キーで有効になっている必要があります。
- **サポートされている SDK**: [サーバーサイドの Feature Flags][5] 用にサービスをセットアップします。以下の手順で説明するように、[Datadog SDK 構成][6]を通じてトレースをオフにします。

## セットアップ {#setup}

セットアップには、Datadog Agent とサービスで、それぞれ 1 つずつ構成を変更する必要があります。

### Datadog Agent で Infrastructure Monitoring を無効にする {#disable-infrastructure-monitoring-on-the-datadog-agent}

APM に使用しているものと同じ Agent のインストールを使用します。以下のいずれかのオプションを使用して、インフラストラクチャモードを `none` に設定します。

- 環境変数: `DD_INFRASTRUCTURE_MODE=none`
- `datadog.yaml` 設定: `infrastructure_mode: none`

このモードでは、Agent はインフラストラクチャチェックを実行せず、システムメトリクスも送信しません。詳細については、[Agent インフラストラクチャモード][7]を参照します。

<div class="alert alert-warning">Agent で APM をオフにしないでください (<code>DD_APM_ENABLED=false</code>).サービスは Agent のトレースポート (<code>8126</code> デフォルト) を介してフラグ構成を取得します。Agent で APM がオフになっていると、そのポートが閉じられ、すべてのフラグ評価でデフォルト値が返されます。次のセクションでトレースをオフにするため、サービスはトレースを送信しません。</div>

### サービスでトレースを無効にし、Feature Flags を有効にする {#disable-tracing-and-enable-feature-flags-on-the-service}

サービスで以下の環境変数を設定します。

{{< code-block lang="bash" >}}
DD_TRACE_ENABLED=false
DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config
DD_ENV=<YOUR_ENVIRONMENT>

# Required only if the Agent runs on a different host than the service
DD_AGENT_HOST=<AGENT_ADDRESS>
{{< /code-block >}}

`DD_TRACE_ENABLED=false`はトレースをオフにするため、サービスはトレースを送信しません。SDK は引き続き Remote Configuration を通じてフラグ構成を受け取るため、フラグの評価は機能し続けます。

`DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config`SDK に対し、Agent からフラグ構成を取得するように指示します。これがない場合、サポートされている SDK はデフォルトでエージェントレス配信となり、Agent を使用しません。

`DD_ENV`Datadog でフラグ用に設定された環境のいずれかと一致している必要があります。一致しない場合、フラグはデフォルト値を返します。

レガシーの有効化設定を使用している既存のデプロイメントでは、[既存の Remote Configuration 設定の移行][10]に従います。

## 設定を確認する{#verify-the-setup}

Agent とサービスを再起動した後、以下を確認します。

1. **フラグが期待どおりに評価される**: サービスの環境を対象にしたデフォルト以外のバリアントが設定されているフラグを評価します。サービスはデフォルト値ではなく、ターゲット設定されたバリアントを返します。
2. **サービスがトレースを送信しない**: [Trace Explorer](トレースエクスプローラー)[9] の [Live Search](ライブ検索) ビューで、サービス名と環境でフィルタリングします。そのサービスに対して新しいスパンは表示されません。
3. **Agent がインフラストラクチャメトリクスを送信しない**: [Infrastructure List](インフラストラクチャ一覧)[8] では、ホストから CPU やメモリなどのシステムメトリクスが報告されません。

すべてのフラグがデフォルト値を返す場合は、Agent で APM が有効になっていること、`DD_ENV` がフラグ環境と一致していること、サービスからポート `8126` を介して Agent に接続できることを確認します。

## 参考資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/tracing/
[2]: /ja/infrastructure/
[3]: /ja/agent/
[4]: /ja/remote_configuration/
[5]: /ja/feature_flags/server/
[6]: /ja/tracing/trace_collection/library_config/
[7]: /ja/agent/configuration/infrastructure-modes/
[8]: https://app.datadoghq.com/infrastructure/hosts
[9]: https://app.datadoghq.com/apm/traces

[10]: /ja/feature_flags/concepts/configuration_sources/#migrate-an-existing-remote-configuration-setup
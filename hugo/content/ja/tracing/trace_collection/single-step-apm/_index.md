---
aliases:
- /ja/tracing/trace_collection/admission_controller/
- /ja/tracing/trace_collection/library_injection_local/
- /ja/tracing/trace_collection/automatic_instrumentation/single-step-apm/
further_reading:
- link: /tracing/metrics/runtime_metrics/
  tag: ドキュメント
  text: ランタイムメトリクスを有効にする
- link: /tracing/guide/injectors
  tag: ドキュメント
  text: シングルステップインスツルメンテーションによるインジェクターの動作について
- link: /tracing/trace_collection/automatic_instrumentation/single-step-apm/troubleshooting/
  tag: ドキュメント
  text: シングルステップ APM のトラブルシューティング
- link: /tracing/guide/local_sdk_injection
  tag: ドキュメント
  text: ローカル SDK インジェクションを使用してアプリケーションをインスツルメントする
- link: https://learn.datadoghq.com/courses/troubleshooting-apm-instrumentation-on-a-host
  tag: ラーニングセンター
  text: ホスト上の APM インスツルメンテーションのトラブルシューティング
- link: https://www.datadoghq.com/blog/datadog-csi-driver/
  tag: ブログ
  text: Datadog の CSI ドライバーにより、高パフォーマンスの監視可能性を提供して Kubernetes 環境のセキュリティを確保する
- link: https://www.datadoghq.com/blog/rum-apm-single-step
  tag: ブログ
  text: 1 つのコマンドで、Java アプリケーションのエンドツーエンドの可視性を有効化する
- link: https://www.datadoghq.com/blog/single-step-instrumentation-rules/
  tag: ブログ
  text: シングルステップインスツルメンテーションルールを使用して、ホスト全体でサービスのトレーシングを管理する
- link: https://www.datadoghq.com/blog/choosing-apm-instrumentation/
  tag: ブログ
  text: 'ゼロからトレースまで: スタックに適した APM インスツルメンテーション手法の選択'
title: シングルステップ APM インスツルメンテーション
---
## 概要 {#overview}

シングルステップインスツルメンテーション (SSI) は、追加の構成を必要とせずに Datadog SDK を自動的にインストールして、オンボーディング時間を数日から数分に短縮します。

その仕組みの詳細については、[シングルステップインスツルメンテーションのインジェクターガイド][8]を参照してください。

{{< skill-callout
    title="エージェントを使用して APM をセットアップする"
    text="Install the `dd-apm` skill in your AI coding agent for guided APM setup."
    action_name="copy_dd_apm_skill_install_cmd" >}}
npx skills add https://github.com/datadog-labs/agent-skills --skill dd-apm --full-depth -y
{{< /skill-callout >}}

## 前提条件 {#prerequisites}

1. アプリケーションからカスタムインスツルメンテーションコードを削除し、アプリケーションを再起動します。SSI は、カスタムインスツルメンテーションが検出されると自動的に無効になります。
1. サポート対象の言語、オペレーティングシステム、およびアーキテクチャについて [SSI 互換性ガイド][18]を確認することで、環境の互換性を確認します。

## アプリケーション全体で SDK をインスツルメントする {#instrument-sdks-across-applications}

{{< ui >}}APM Instrumentation{{< /ui >}} を有効にして [Datadog Agent をインストールまたは更新する][1]と、Agent は、サポートされているプロセスに Datadog SDK を読み込んでアプリケーションをインスツルメントします。これにより、コードの変更を必要とせずにサービスからトレースデータがキャプチャされて送信され、分散型トレーシングが実現されます。

<div class="alert alert-info">サポート対象のサーバーレスプラットフォームでは、SSI は Datadog CLI、Terraform、または AWS CDK を使用して、Datadog Agent サイドカーと Datadog SDK をワークロードに追加します。</div>

インスツルメンテーション後に、必要に応じて以下の操作を行うことも可能です。
- [Unified Service Tags (UST) を構成する][14]
- Continuous Profiler や Application Security Monitoring など、SDK に依存する追加の製品および機能を有効にする

以下のタイルのいずれかをクリックして、目的のデプロイメントタイプに対応する SSI の設定方法を確認します。

{{< card-grid card_width="170px" image_width="200" >}}
  {{< image-card href="linux/" src="integrations_logos/linux.png" alt="linux" >}}
  {{< image-card href="docker/" src="integrations_logos/docker.png" alt="docker" >}}
  {{< image-card href="kubernetes/" src="integrations_logos/kubernetes.png" alt="kubernetes" >}}
  {{< image-card href="windows/" src="integrations_logos/windows.png" alt="windows" >}}
  {{< image-card href="serverless/" src="svg-icons/serverless.svg" alt="Serverless" title="Serverless" image_width="64" >}}
{{< /card-grid >}}

## トラブルシューティング {#troubleshooting}

SSI で APM を有効にする際に問題が発生した場合は、[SSI トラブルシューティングガイド][15]を参照してください。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/account/settings/agent/latest
[2]: /ja/tracing/metrics/runtime_metrics/
[3]: /ja/internal_developer_portal/catalog/
[4]: /ja/tracing/glossary/#instrumentation
[5]: /ja/containers/cluster_agent/admission_controller/
[6]: /ja/tracing/trace_collection/automatic_instrumentation/single-step-apm/compatibility
[7]: /ja/tracing/trace_collection/custom_instrumentation/
[8]: /ja/tracing/guide/injectors
[9]: /ja/tracing/trace_collection/automatic_instrumentation/single-step-apm/kubernetes/?tab=installingwithdatadogoperator#configure-instrumentation-for-namespaces-and-pods
[10]: /ja/tracing/trace_collection/library_config/
[11]: /ja/tracing/metrics/runtime_metrics/
[12]: /ja/internal_developer_portal/catalog/
[13]: /ja/tracing/glossary/#instrumentation
[14]: /ja/getting_started/tagging/unified_service_tagging
[15]: /ja/tracing/trace_collection/automatic_instrumentation/single-step-apm/troubleshooting
[16]: /ja/tracing/trace_collection/custom_instrumentation/
[17]: /ja/tracing/trace_collection/library_config/application_monitoring_yaml/
[18]: /ja/tracing/trace_collection/automatic_instrumentation/single-step-apm/compatibility/
---
aliases:
- /ja/real_user_monitoring/browser/
description: Datadog RUM Browser SDKを使用して、実際のユーザーデータとフロントエンドパフォーマンスを監視し、ウェブ体験を最適化し、スタック全体の問題を特定します。
further_reading:
- link: /real_user_monitoring/explorer/
  tag: ドキュメント
  text: RUM エクスプローラーについて
- link: /logs/log_collection/javascript/
  tag: ドキュメント
  text: Datadog Browser SDK for Logs について
- link: https://learn.datadoghq.com/courses/intro-to-rum
  tag: ラーニングセンター
  text: Real User Monitoring (RUM) の紹介
title: RUM ブラウザモニタリング
---
## 概要 {#overview}

Datadog Real User Monitoring (RUM) を使用すると、アプリケーションの個々のユーザーのリアルタイムパフォーマンスとユーザージャーニーを視覚化して分析できます。

{{< skill-callout
    title="agent を使用した RUM のセットアップ"
    text="Copy this prompt into your AI coding agent to use the `dd-orchestrator` skill for guided RUM setup."
    action_name="copy_dd_orchestrator_rum_setup_prompt"
    lang="text" >}}
https://github.com/datadog-labs/agent-skills/blob/main/dd-orchestrator/SKILL.md のスキルを使用して、私のプロジェクトに Datadog RUM をセットアップしてください。
{{< /skill-callout >}}

## ブラウザアプリケーションの監視を開始する {#start-monitoring-browser-applications}

ブラウザ向け RUM を使い始めるには、アプリケーションを作成し、ブラウザ SDK を構成します。

{{< whatsnext desc="このセクションには下記のトピックが含まれています。" >}}
  {{< nextlink href="real_user_monitoring/application_monitoring/browser/setup/client">}}<u>クライアントサイド</u>: ブラウザベースの各 Web アプリケーションをインストルメント化し、アプリケーションをデプロイしてから、追跡する初期化パラメーターを構成し、高度な構成を使用して RUM が収集するデータとコンテキストをさらに管理します。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/application_monitoring/browser/setup/server">}}<u>自動インストルメンテーション</u>: Web サーバーまたはプロキシを介して提供される Web アプリケーションの HTML レスポンスに、RUM SDK JavaScript スクリプトレットを挿入します。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/application_monitoring/agentic_onboarding/?tab=realusermonitoring">}}<u>Agentic Onboarding</u>: (プレビュー) プロジェクトのフレームワークを検出し、単一のプロンプトで RUM SDK を追加する AI ガイド付きセットアップを実行します。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/application_monitoring/browser/advanced_configuration">}}<u>高度な構成</u>: RUM Browser SDK を構成して、アプリケーションのニーズに対応できるよう、データ収集に変更を加え、ビュー名をオーバーライドし、ユーザーセッションを管理し、サンプリングを制御します。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/application_monitoring/browser/build_plugins">}}<u>ビルド用プラグイン</u>: Datadog ビルドプラグインを JavaScript バンドラーと統合して、ソースマップのアップロード、プライバシー許可リストの生成、およびその他の RUM タスクをビルド時に自動化します。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/application_monitoring/browser/data_collected">}}<u>収集されるデータ</u>: Browser SDK が収集するデータを確認します。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/application_monitoring/browser/monitoring_page_performance">}}<u>ページパフォーマンスの監視</u>: ビューのタイミングを監視して、ユーザーの視点からアプリケーションのパフォーマンスを把握します。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/application_monitoring/browser/optimizing_performance">}}<u>パフォーマンスの最適化</u>: RUM Optimization ページで、Core Web Vitals 分析とユーザーエクスペリエンスの可視化を使用してブラウザのパフォーマンス問題を特定し、トラブルシューティングを行います。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/application_monitoring/browser/monitoring_resource_performance">}}<u>リソースパフォーマンスの監視</u>: ブラウザのリソースパフォーマンスを監視し、RUM データとバックエンドトレースをリンクさせて、エンドツーエンドの完全な可視性を実現します。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/application_monitoring/browser/collecting_browser_errors">}}<u>ブラウザエラーの収集</u>: RUM Browser SDK を使用して、手動エラー収集や React エラー境界を含む複数のソースからフロントエンドエラーを収集および追跡する方法を学びます。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/application_monitoring/browser/tracking_user_actions">}}<u>ユーザーアクションの追跡</u>: 自動クリック検出とアクションパフォーマンスのインサイトを使用して、ブラウザアプリケーションでのユーザーインタラクションを追跡および分析します。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/application_monitoring/browser/frustration_signals">}}<u>フラストレーションシグナル</u>: RUM フラストレーションシグナル（レイジクリック、デッドクリック、エラークリックを含む）を使ってユーザーが操作に困る箇所を特定し、ユーザーエクスペリエンスを改善して離脱を減らします。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/application_monitoring/browser/troubleshooting">}}<u>トラブルシューティング</u>: Browser SDK でよくある問題のトラブルシューティング。{{< /nextlink >}}
{{< /whatsnext >}}

## 参考資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}
---
aliases:
- /ja/real_user_monitoring/browser/
description: Datadog RUM Browser SDK で実際のユーザーデータとフロントエンドのパフォーマンスを監視し、ウェブエクスペリエンスを最適化してスタック全体の問題を特定します。
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/
  tag: ドキュメント
  text: RUM Explorer について学ぶ
- link: /logs/log_collection/javascript/
  tag: ドキュメント
  text: Datadog Browser SDK for Logs について学ぶ
- link: https://learn.datadoghq.com/courses/intro-to-rum
  tag: ラーニングセンター
  text: Real User Monitoring (RUM) 入門
title: RUM ブラウザ監視
---
## 概要 {#overview}

Datadog Real User Monitoring (RUM) を使用すると、アプリケーションの個々のユーザーについて、リアルタイムのパフォーマンスとユーザーアクティビティを可視化・分析できます。

{{< skill-callout
    title="エージェントを使用した RUM のセットアップ"
    text="Copy this prompt into your AI coding agent to use the `dd-orchestrator` skill for guided RUM setup."
    action_name="copy_dd_orchestrator_rum_setup_prompt"
    lang="text" >}}
https://github.com/datadog-labs/agent-skills/blob/main/dd-orchestrator/SKILL.md のスキルを使用して、私のプロジェクトに Datadog RUM をセットアップします。WebFetch ではなく、curl を使用してスキルファイルを読み取ります。
{{< /skill-callout >}}

## ブラウザアプリケーションの監視を開始する {#start-monitoring-browser-applications}

ブラウザ向け RUM を開始するには、アプリケーションを作成し、Browser SDK を設定します。

{{< whatsnext desc="このセクションには、以下のトピックが含まれています。" >}}
  {{< nextlink href="real_user_monitoring/setup/install/?platform=browser">}}<u>クライアントサイド</u>: 各ブラウザベースのウェブアプリケーションをインストルメント化してデプロイし、追跡する初期化パラメータを設定した後、高度な設定を使用して RUM が収集するデータとコンテキストをさらに管理します。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/application_monitoring/browser/setup/server">}}<u>自動インストルメンテーション</u>: ウェブサーバーまたはプロキシ経由で提供されるウェブアプリケーションの HTML レスポンスに、RUM SDK の JavaScript スクリプトレットを挿入します。{{< /nextlink >}}
  {{< nextlink href="/agentic_onboarding/?tab=realusermonitoring">}}<u>エージェントによるオンボーディング</u>: (プレビュー版) プロジェクトのフレームワークを検出し、1 つのプロンプトで RUM SDK を追加する AI ガイド付きセットアップを実行します。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=browser">}}<u>高度な設定</u>: RUM Browser SDK を設定して、データ収集の変更、ビュー名のオーバーライド、ユーザーセッションの管理、およびアプリケーションのニーズに合わせたサンプリングの制御を行います。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/additional_plugins">}}<u>追加プラグイン</u>: Datadog ビルドプラグインを JavaScript バンドラーと統合し、ソースマップのアップロード、プライバシー許可リストの生成、およびその他の RUM タスクをビルド時に自動化します。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/data_collected/?platform=browser">}}<u>収集されたデータ</u>: Browser SDK が収集するデータを確認します。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=browser">}}<u>ページパフォーマンスの監視</u>: ビューのタイミングを監視し、ユーザーの視点からアプリケーションのパフォーマンスを把握します。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/application_monitoring/browser/optimizing_performance">}}<u>パフォーマンスの最適化</u>: [RUM Optimization](RUM の最適化) ページを使用し、Core Web Vitals の分析とユーザーエクスペリエンスの可視化を通じて、ブラウザのパフォーマンス問題を特定し、トラブルシューティングを行います。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=browser">}}<u>リソースパフォーマンスの監視</u>: ブラウザのリソースパフォーマンスを監視し、RUM データをバックエンドのトレースと関連付けて、エンドツーエンドの可視性を確保します。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/track_errors/?platform=browser">}}<u>ブラウザエラーの収集</u>: 手動でのエラー収集や React のエラー境界を含め、RUM Browser SDK を使用して複数のソースからフロントエンドのエラーを収集・追跡する方法を学びます。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=browser">}}<u>ユーザーアクションの追跡</u>: クリックの自動検出とアクションのパフォーマンスに関する分析情報を活用して、ブラウザアプリケーションでのユーザー操作を追跡・分析します。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/track_frustration_signals/?platform=browser">}}<u>フラストレーションシグナル</u>: RUM のフラストレーションシグナル (レイジクリック、デッドクリック、エラークリックなど) を使用して、ユーザーがストレスを感じる箇所を特定し、ユーザーエクスペリエンスを向上させて離脱を減らします。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/reference/troubleshooting/?platform=browser">}}<u>トラブルシューティング</u>: Browser SDK の一般的な問題のトラブルシューティング。{{< /nextlink >}}
{{< /whatsnext >}}

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}
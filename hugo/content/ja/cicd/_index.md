---
aliases:
- /ja/continuous_integration/cicd_optimization/
cascade:
  site_support_id: cicd_optimization
description: Datadog で CI/CD パイプラインとテストスイートを監視、トラブルシューティング、最適化します。
further_reading:
- link: https://www.datadoghq.com/blog/ci-cd-optimization/
  tag: ブログ
  text: Datadog CI/CD Optimization で、より迅速なリリース、信頼性の向上、CI コストの管理を実現します。
- link: https://app.datadoghq.com/release-notes?category=Software%20Delivery
  tag: リリースノート
  text: 最新の Software Delivery リリースを確認してください！(アプリへのログインが必要です)
title: CI/CD Optimization
---
CI/CD Optimization は、Datadog の CI Visibility と Test Optimization の機能を 1 つの統合インターフェースにまとめます。パイプラインの実行から個々のテストの実行まで、CI/CD エコシステム全体を把握、監視、改善するための単一の場所を提供します。

<div class="alert alert-info">CI/CD Optimization のどのページでも、上部にある {{< ui >}}Switch Back{{< /ui >}} をクリックすると、以前の UI に戻れます。新しいエクスペリエンスを再度有効にするには、{{< ui >}}Try It Now{{< /ui >}} をクリックします。</div>

## 統合された CI/CD エクスペリエンス {#unified-cicd-experience}

このセクションでは、CI Visibility と Test Optimization の基本機能を引き継ぐ CI/CD Optimization の主な機能の概要を説明します。

### CI/CD の概要 {#cicd-overview}

CI/CD {{< ui >}}Overview{{< /ui >}} ページで、CI の信頼性とパフォーマンスに関する主要なメトリクスを確認します。ダッシュボードには、時間の経過に伴う変化を追跡するウィジェット、それらを改善するための提案、およびモニターのステータスの概要が含まれています。

{{< img src="cicd_optimization/cicd_overview.png" alt="CI/CD の概要ダッシュボード" style="width:100%;" >}}

### 統合エクスプローラー {#unified-explorer}

[CI/CD {{< ui >}}Explorer{{< /ui >}}][1] の単一のビューで、パイプラインの実行とテストの実行を参照します。パイプラインとテストを切り替え、各タイプのデータを検索、フィルタリング、分析します。次の集計レベルを指定して結果を絞り込みます:

- **パイプライン**: パイプライン、ステージ、ジョブ、ステップ、またはコマンド
- **テスト**: セッション、モジュール、スイート、またはテスト

{{< img src="cicd_optimization/explorer-2.png" alt="パイプラインデータとテストデータの切り替えが可能な統合エクスプローラー" style="width:100%;" >}}

### Flaky Management {#flaky-management}

[{{< ui >}}Flaky Management Overview{{< /ui >}}][2] で、リポジトリ全体にわたるテストの不安定さを概観できます。このページでは、傾向チャート、優先順位付けの提案、およびセットアップを検証するためのツールを提供します。

{{< img src="cicd_optimization/flaky_overview-2.png" alt="傾向チャートと優先順位付けの提案を含む Flaky Management の概要" style="width:100%;" >}}

{{< ui >}}Flaky Management Explorer{{< /ui >}} から直接、不安定なテストを追跡して修正します。不安定なテストの傾向を表示し、問題のあるテストを特定して、テストの信頼性を向上させるための対策を講じることができます。

{{< img src="cicd_optimization/flaky_management-2.png" alt="不安定なテストの傾向とアクションを示す Flaky Management インターフェース" style="width:100%;" >}}

### 連続したセットアップフロー {#continuous-setup-flow}

リポジトリの CI/CD Optimization を、一連のガイド付きプロセスでセットアップします。[CI プロバイダーを Datadog に接続][3] した後、そのまま次のステップに進み、監視する[テストスイートをセットアップ][4] します。

{{< img src="cicd_optimization/setup_flow.png" alt="CI プロバイダーとテストスイートを一続きでセットアップするフロー" style="width:90%;" >}}

## CI/CD Optimization の開始 {#get-started-with-cicd-optimization}

{{< whatsnext desc="CI/CD Optimization を始めるには:" >}}
    {{< nextlink href="/continuous_integration/" >}}CI Visibility{{< /nextlink >}}
    {{< nextlink href="/tests/" >}}Test Optimization{{< /nextlink >}}
    {{< nextlink href="/continuous_integration/explorer/" >}}エクスプローラー{{< /nextlink >}}
    {{< nextlink href="/cicd/features/" >}}機能{{< /nextlink >}}
    {{< nextlink href="/monitors/types/ci/?tab=pipelines" >}}モニター{{< /nextlink >}}
    {{< nextlink href="/cicd/guides/" >}}ガイド{{< /nextlink >}}
    {{< nextlink href="/cicd/troubleshooting/" >}}トラブルシューティング{{< /nextlink >}}
{{< /whatsnext >}}

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/continuous_integration/explorer/
[2]: /ja/tests/flaky_management/
[3]: /ja/continuous_integration/#set-up-ci-visibility
[4]: /ja/tests/setup/
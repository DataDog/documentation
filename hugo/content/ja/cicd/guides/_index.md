---
aliases:
- /ja/continuous_integration/guides/
- /ja/tests/guides/
cascade:
  algolia:
    category: Guide
    rank: 20
    subcategory: CI/CD Optimization Guides
disable_toc: true
private: true
title: CI/CD(継続的インテグレーション/継続的デリバリー) 最適化ガイド
---
このセクションには、CI パイプラインとテストを最適化するためのガイドが含まれています。これらのガイドでは、背景知識、高度なユースケースの手順、または特定のシナリオのワークフローを提供します。

## CI Pipeline Visibility ガイド {#ci-pipeline-visibility-guides}

{{< whatsnext desc=" " >}}
    {{< nextlink href="/continuous_integration/guides/ingestion_control" >}}取り込み制御のための除外フィルターを作成する{{< /nextlink >}}
    {{< nextlink href="/continuous_integration/guides/pipeline_data_model" >}}パイプラインデータモデルと実行タイプを理解する{{< /nextlink >}}
    {{< nextlink href="/continuous_integration/guides/infrastructure_metrics_with_gitlab" >}}Datadog でインフラストラクチャメトリクスと GitLab ジョブを関連付ける{{< /nextlink >}}
    {{< nextlink href="/account_management/billing/ci_visibility/" >}}CI Visibility の課金に関する考慮事項{{< /nextlink >}}
    {{< nextlink href="/continuous_integration/guides/identify_highest_impact_jobs_with_critical_path/" >}}クリティカルパス上の CI ジョブを特定してパイプラインの所要時間を短縮する{{< /nextlink >}}
    {{< nextlink href="/continuous_integration/guides/use_ci_jobs_failure_analysis/" >}}ログ分析を使用して失敗した CI ジョブの根本原因を特定する{{< /nextlink >}}
    {{< nextlink href="/continuous_integration/guides/track_reusable_workflows/" >}}カスタムタグを使用して GitHub の再利用可能なワークフローの使用状況を追跡する{{< /nextlink >}}
{{< /whatsnext >}}

## Test Optimization ガイド {#test-optimization-guides}

{{< whatsnext desc=" " >}}
    {{< nextlink href="/tests/guides/add_custom_measures" >}}テストにカスタムメジャーを追加する{{< /nextlink >}}
    {{< nextlink href="/tests/guides/setup_new_flaky_pr_gate" >}}新しい不安定なテストの PR(プルリクエスト) ゲートを設定する{{< /nextlink >}}
    {{< nextlink href="/tests/guides/validate_optimizations" >}}最適化を検証する{{< /nextlink >}}
    {{< nextlink href="/continuous_testing/guide/view-continuous-testing-test-runs-in-test-optimization" >}}Test Optimization で Continuous Testing のテスト実行を表示する{{< /nextlink >}}
{{< /whatsnext >}}
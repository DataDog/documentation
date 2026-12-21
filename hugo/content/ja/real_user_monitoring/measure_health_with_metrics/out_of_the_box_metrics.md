---
aliases:
- /ja/real_user_monitoring/rum_without_limits/metrics/
description: RUM without Limits で利用できる、すぐに使えるパフォーマンスメトリクスを理解します。
further_reading:
- link: /real_user_monitoring/retain_and_recover_valuable_sessions/
  tag: ドキュメント
  text: 貴重なセッションの保持と復元
- link: /real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
  tag: ドキュメント
  text: 保持フィルターの構成
- link: /real_user_monitoring/retain_and_recover_valuable_sessions/control_volumes_with_quotas/
  tag: ドキュメント
  text: クォータによるボリュームの制御
- link: /real_user_monitoring/guide/retention_filter_best_practices/
  tag: ガイド
  text: 保持フィルターのベストプラクティス
title: すぐに使えるメトリクス
---
## 概要 {#overview}

{{< img src="real_user_monitoring/rum_without_limits/filters-rum-measure-view.png" alt="4 週間にわたる Android アプリのクラッシュフリーセッション率の可視化。" style="width:90%" >}}

Datadog は、アプリケーションの健全性を長期的に包括的に把握するために、以下のすぐに使えるメトリクスを提供します。正確性を確保するため、これらのメトリクスはセッションを保持または破棄する前に計算されます。つまり、セッションの 0.01% のみを保持する場合でも、これらのメトリクスは取り込まれたセッションの 100% に基づいて計算されます。これらのメトリクスは [パフォーマンスサマリー][1] の基盤となり、アプリのパフォーマンスを正確に把握できるようにします。

**注**: 
- 以下のメトリクスのすべてのクエリには `@session.type:user` が含まれますが、実際のユーザーセッションではなくブラウザの Synthetic テスト監査から取得される `rum.measure.lighthouse.*` メトリクスは例外です。[Lighthouse 監査][5] を参照します。
- 一部のメトリクスは、セッションまたはビューが最初に検出されたときにキャプチャされます。その他は、非アクティブになったときにキャプチャされます。これらのメトリクスを短い時間枠で比較すると、予期しない比率が生成される可能性があります。[メトリクスが計算されるタイミング](#when-metrics-are-computed)を参照します。

## ディメンション {#dimensions}

各メトリクスには、フィルタリングやグループ化に使用できるディメンションが一覧表示されます。ほとんどのディメンションにはカーディナリティの上限があります。

{{< ui >}}Default{{< /ui >}}
: 環境、アプリ名、アプリ短縮名、アプリ ID、アプリバージョン、サービス、チーム、OS 名、OS バージョン、ブラウザ名、国、およびセッションタイプ。

{{< ui >}}App launch{{< /ui >}}
: 環境、アプリ名、アプリ ID、アプリバージョン、サービス、チーム、OS 名、OS バージョン、国、デバイスモデル、起動タイプ、事前ウォームアップ済みかどうか、接続ステータス、接続インターフェース、およびセッションタイプ。

{{< ui >}}Operations{{< /ui >}}
: 環境、アプリ名、アプリ短縮名、アプリ ID、アプリバージョン、サービス、チーム、ブラウザ名、国、操作名、操作ステータス、失敗理由、開始ビュー名、終了ビュー名、クラッシュかどうか、およびセッションタイプ。

{{< ui >}}Journeys{{< /ui >}}
: 環境、アプリ名、アプリ短縮名、アプリ ID、アプリバージョン、サービス、チーム、ブラウザ名、国、ジャーニー名、ジャーニーステータス、失敗理由、ジャーニーメタデータ ID、およびセッションタイプ。

{{< ui >}}Percentiles breakdown{{< /ui >}}
: このメトリクスは、パーセンタイルクエリ (p50、p75、p90、p95、p99) をサポートしています。

{{< ui >}}View Name{{< /ui >}}
: このメトリクスは、ビュー名でグループ化できます。

{{< ui >}}Error Source{{< /ui >}}, {{< ui >}}Error Category{{< /ui >}}, {{< ui >}}Is Crash{{< /ui >}}
: このメトリクスは、エラーの発生元、エラーカテゴリ、またはエラーがクラッシュかどうかによってグループ化できます。

## メトリクス {#metrics}

### セッションメトリクス {#session-metrics}

これらのメトリクスは、特に記載がない限り、ブラウザおよびモバイルアプリケーションで利用できます。

| メトリクス | 説明 | ディメンション |
|--------|-------------|------------|
| `rum.measure.session` | セッション数。| デフォルト |
| `rum.measure.session.time_spent` | セッション継続時間。| デフォルト、パーセンタイル内訳 |
| `rum.measure.session.action` | アクション数。| デフォルト、パーセンタイル内訳 |
| `rum.measure.session.error` | セッションごとのエラー数 (@session.error.count)。| デフォルト、パーセンタイル内訳 |
| `rum.measure.session.frustration` | フラストレーションシグナルの数。| デフォルト、パーセンタイル内訳 |
| `rum.measure.session.inactive` | 非アクティブなセッションの数。| デフォルト |
| `rum.measure.session.crash_free` | クラッシュが発生しなかったセッションの数。**モバイルのみ。** | デフォルト |
| `rum.measure.session.has_replay` | SDK がセッションリプレイデータの記録を報告したセッションの数。リプレイを視聴可能なセッションをカウントするには、`rum.measure.session.is_replay_available`を使用します。| デフォルト |
| `rum.measure.session.is_replay_available` | Datadogがセッションリプレイデータを受信して保持し、リプレイを視聴できる状態にあるセッションの数。| デフォルト |
| `rum.measure.usage.quota_blocked_sessions` | [保持クォータ][3] に達したためにブロックされたセッションの数。| デフォルト |

### ビューメトリクス {#view-metrics}

これらのメトリクスは、特に記載がない限り、ブラウザおよびモバイルアプリケーションで利用できます。

| メトリクス | 説明 | ディメンション |
|--------|-------------|------------|
| `rum.measure.view` | ビュー数。| デフォルト、ビュー名 |
| `rum.measure.view.time_spent` | 現在のビューに費やされた時間。| デフォルト、パーセンタイル内訳、ビュー名 |
| `rum.measure.view.loading_time` | ページの準備が完了し、ネットワークリクエストや DOM の変更が発生していない状態になるまでの時間。| デフォルト、パーセンタイル内訳、ビュー名 |
| `rum.measure.view.inactive` | 非アクティブなビューの数。| デフォルト、ビュー名 |
| `rum.measure.view.error_free` | エラーのないビューの数。| デフォルト、ビュー名 |
| `rum.measure.view.crash_free` | クラッシュのないビューの数。**モバイルのみ。** | デフォルト、ビュー名 |

### Core Web Vitals {#core-web-vitals}

これらのメトリクスはブラウザアプリケーションで利用可能です。

| メトリクス | 説明 | ディメンション |
|--------|-------------|------------|
| `rum.measure.view.largest_contentful_paint` | ビューポート (画面上に表示されている範囲) 内の最大の DOM オブジェクトがレンダリングされるまでのページ読み込み時間。| デフォルト、パーセンタイル内訳、ビュー名 |
| `rum.measure.view.interaction_to_next_paint` | ユーザーがページを操作してから次の描画までの最長時間。| デフォルト、パーセンタイル内訳、ビュー名 |
| `rum.measure.view.cumulative_layout_shift` | 累積レイアウトシフト。| デフォルト、パーセンタイル内訳、ビュー名 |
| `rum.measure.view.first_contentful_paint` | ブラウザがテキスト、画像 (背景画像を含む)、白以外のキャンバス、または SVG を最初にレンダリングするまでの時間。| デフォルト、パーセンタイル内訳、ビュー名 |

### モバイルパフォーマンスメトリクス {#mobile-performance-metrics}

これらのメトリクスはモバイルアプリケーションで利用可能です。

| メトリクス | 説明 | ディメンション |
|--------|-------------|------------|
| `rum.measure.view.interaction_to_next_view` | 前のビューでの最後のユーザー操作から現在のビューの開始までの時間。| デフォルト、パーセンタイル内訳、ビュー名 |
| `rum.measure.view.network_settled` | ビューのすべての重要なネットワークアクティビティが完了するまでの時間 (ネットワークが安定するまでの時間)。| デフォルト、パーセンタイル内訳、ビュー名 |
| `rum.measure.view.slow_rendered` | レンダリングが遅いビューの数。| デフォルト、ビュー名 |
| `rum.measure.view.slow_frames_rate` | 低速フレームの割合。| デフォルト、パーセンタイル内訳、ビュー名 |
| `rum.measure.view.frozen_frame` | フリーズしたフレームの数。| デフォルト、ビュー名 |
| `rum.measure.view.frozen_frames_free` | フリーズしたフレームがないビューの数。| デフォルト、ビュー名 |
| `rum.measure.view.refresh_rate` | ユーザーのリフレッシュレート (FPS: フレーム毎秒) の平均。| デフォルト、パーセンタイル内訳、ビュー名 |
| `rum.measure.view.cpu_ticks_per_second` | 1 秒あたりの CPU ティック数。| デフォルト、ビュー名 |
| `rum.measure.view.memory` | 使用されているシステムメモリの量。| デフォルト、パーセンタイル内訳、ビュー名 |

### エラーメトリクス {#error-metrics}

これらのメトリクスは、特に記載がない限り、ブラウザおよびモバイルアプリケーションで利用できます。

| メトリクス | 説明 | ディメンション |
|--------|-------------|------------|
| `rum.measure.error` | エラーの回数。| デフォルト、エラーソース、エラーカテゴリ、クラッシュかどうか、ビュー名 |
| `rum.measure.error.anr` | ANR (Android のアプリケーション応答なし) の回数。**モバイルのみ。** | デフォルト、エラーソース |
| `rum.measure.error.hang` | ハング (iOS のフリーズ) の回数。250 ms を超えるハングのみをカウントします。**モバイルのみ。** | デフォルト、エラーソース |
| `rum.measure.error.hang.duration` | ハング (iOS のフリーズ) の継続時間。250 ms を超えるハングのみをカウントします。**モバイルのみ。** | デフォルト、エラーソース |

### アプリケーション起動メトリクス {#application-launch-metrics}

これらのメトリクスはモバイルアプリケーションで利用できます。

| メトリクス | 説明 | ディメンション |
|--------|-------------|------------|
| `rum.measure.app.startup_to_initial_display` | アプリケーション起動時の初期表示までの時間。| アプリの起動、パーセンタイル内訳 |
| `rum.measure.app.startup_to_full_display` | アプリケーション起動時の完全表示までの時間。アプリが完全に表示されたタイミングを報告する必要があります。[アプリケーションの起動を追跡する][8] を参照します。| アプリの起動、パーセンタイル内訳、ビュー名 |
| `rum.measure.app.startup_time` | アプリケーションの起動時間。**非推奨**: Android および iOS SDK 3.5.0 以降では `application_start` アクションが収集されないため、このメトリクスには古い SDK バージョンのアプリからのデータのみが含まれます。代わりに `rum.measure.app.startup_to_initial_display` と `rum.measure.app.startup_to_full_display` を使用します。| デフォルト、パーセンタイル内訳 |

### 操作およびジャーニーのメトリクス {#operation-and-journey-metrics}

これらのメトリクスは、ブラウザおよびモバイルアプリケーションで利用できます。

| メトリクス | 説明 | ディメンション |
|--------|-------------|------------|
| `rum.measure.operation` | 操作の回数。操作の計測が必要です。[重要な操作を追跡する][7] を参照します。| 操作 |
| `rum.measure.operation.duration` | 操作にかかった時間。操作の計測が必要です。[重要な操作を追跡する][7] を参照します。| 操作、パーセンタイル内訳 |
| `rum.measure.journey` | ジャーニーの回数。[ジャーニーモニタリング][6]が必要です。| ジャーニー |
| `rum.measure.journey.duration` | ジャーニーにかかった時間。[ジャーニーモニタリング][6]が必要です。| ジャーニー、パーセンタイル内訳 |

### Lighthouse メトリクス {#lighthouse-metrics}

これらのメトリクスはブラウザアプリケーションで利用できます。これらは実際のユーザーセッションではなく、ブラウザの Synthetic テストの監査から取得されます。[Lighthouse 監査][5] を参照します。

| メトリクス | 説明 | ディメンション |
|--------|-------------|------------|
| `rum.measure.lighthouse.performance` | Lighthouse のパフォーマンスカテゴリのスコア (0～100)。| デフォルト、パーセンタイル内訳、ビュー名 |
| `rum.measure.lighthouse.accessibility` | Lighthouse のアクセシビリティカテゴリのスコア (0～100)。| デフォルト、パーセンタイル内訳、ビュー名 |
| `rum.measure.lighthouse.best_practices` | Lighthouse のベストプラクティスカテゴリのスコア (0～100)。| デフォルト、パーセンタイル内訳、ビュー名 |
| `rum.measure.lighthouse.seo` | Lighthouse の SEO (検索エンジン最適化) カテゴリのスコア (0～100)。| デフォルト、パーセンタイル内訳、ビュー名 |
| `rum.measure.lighthouse.agentic` | Lighthouse の Agentic カテゴリのスコア (0～100)。| デフォルト、パーセンタイル内訳、ビュー名 |
| `rum.measure.lighthouse.largest_contentful_paint` | Lighthouse 監査で測定された Largest Contentful Paint: ビューポート内の最大の DOM (ドキュメントオブジェクトモデル) オブジェクトがレンダリングされるまでの時間。| デフォルト、パーセンタイル内訳、ビュー名 |
| `rum.measure.lighthouse.first_contentful_paint` | Lighthouse 監査で測定された First Contentful Paint: ブラウザがテキスト、画像 (背景画像を含む)、白以外のキャンバス、または SVG (スケーラブルベクターグラフィックス) を最初にレンダリングするまでの時間。| デフォルト、パーセンタイル内訳、ビュー名 |
| `rum.measure.lighthouse.total_blocking_time` | Lighthouse 監査で測定された Total Blocking Time: First Contentful Paint から Time to Interactive までの間で、メインスレッドが入力応答を妨げるほど長くブロックされていた合計時間。| デフォルト、パーセンタイル内訳、ビュー名 |

## メトリクスが計算されるタイミング {#when-metrics-are-computed}

メトリクスは、セッションまたはビューのライフサイクルの異なる時点で取得されます。

- {{< ui >}}On detection{{< /ui >}}: `rum.measure.session` および `rum.measure.view` は、セッションまたはビューが最初に検出されたときに取得されます。
- {{< ui >}}On inactivity{{< /ui >}}: `rum.measure.session.inactive`、`rum.measure.session.crash_free`、`rum.measure.view.inactive`、`rum.measure.view.crash_free` などのメトリクスは、セッションまたはビューが非アクティブになったとき (つまり、セッションまたはビューが終了したとき) に取得されます。

ある時間枠で開始されたセッションまたはビューが別の時間枠で終了する可能性があるため、検出時メトリクスと非アクティブ時メトリクスを短い時間枠で比較すると、100% を超える比率値など、予期しない結果が生じることがあります。

例えば、前日の多くのセッションがまだアクティブで、当日に終了した場合、今日カウントされる非アクティブなセッション数が、今日開始されたセッション数を超える可能性があります。つまり、クラッシュフリーセッション率 (`rum.measure.session.crash_free` / `rum.measure.session`) のような比率が 100% を超える値を返すこともありますが、これは想定どおりの動作です。

**推奨事項**: 検出時メトリクスと非アクティブ時メトリクスを組み合わせた比率を計算する場合は、ほとんどのセッションの開始と終了を捉えるのに十分な大きさの時間枠 (例えば 1 週間以上) を使用します。

## 次のステップ {#next-step}

上記以外のパフォーマンスメトリクスが必要な場合は、RUM (リアルユーザーモニタリング) イベントから[カスタムメトリクスを作成][2]します。標準メトリクスとカスタムメトリクスの両方が、取り込まれたトラフィックの 100% に基づいて計算されます。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/rum/performance-monitoring
[2]: /ja/real_user_monitoring/measure_health_with_metrics/create_custom_metrics/
[3]: /ja/real_user_monitoring/retain_and_recover_valuable_sessions/control_volumes_with_quotas/
[5]: /ja/real_user_monitoring/application_monitoring/browser/optimizing_performance/#lighthouse-audits
[6]: /ja/journey_monitoring/
[7]: /ja/real_user_monitoring/track_critical_operations/
[8]: /ja/real_user_monitoring/setup/enable_rum/track_application_startups/
---
description: RUM サンプリングのガイド
further_reading:
- link: /monitors/create/types/real_user_monitoring/
  tag: ドキュメント
  text: RUM モニターについて学ぶ
- link: https://learn.datadoghq.com/courses/rum-retention-filters
  tag: ラーニングセンター
  text: 'インタラクティブラボ: RUM リテンションフィルター'
title: RUM サンプリングのベストプラクティス
---
## 概要 {#overview}

Datadog の Real User Monitoring 製品でのサンプリングにより、ユーザートラフィックの一定割合からデータを収集できます。

Datadog に送信するデータを制御するサンプリングには、次の 2 つの方法があります。

- **クライアントサイド (ヘッドベース) サンプリング**: データの収集前に、ユーザーセッションの開始時点でサンプリングするかどうかを決定します。アプリケーション内の RUM SDK がセッション全体を追跡するかどうかを判断するため、分析対象外のセッションのデータ収集と取り込みを減らせます。

- **サーバーサイド (テールベース) サンプリング**: データを収集して Datadog に送信した後で、サンプリングするかどうかを決定します。これにより、リテンションフィルターを使用して、特性 (エラーやユーザー属性など) に基づき、特定のセッションをフィルタリングして保持できます。

  **注**: サーバーサイドサンプリングは、[RUM without Limits][2] で提供される [リテンションフィルター][12] を使用する場合にのみ可能です。これを使用する必要があり、従来のクライアントサイドのみのモデルを利用している場合は、担当のアカウントチームにお問い合わせください。

このガイドでは、監視ニーズに応じてセッションをキャプチャし、データを収集できるよう、RUM サンプリングのベストプラクティスを説明します。RUM における[セッションの定義][1]について詳しく説明します。

## サンプリング設定 {#sampling-configuration}

### サンプリングレートの設定 {#configure-the-sampling-rate}

#### クライアントサイド (ヘッドベース) サンプリングレート {#client-side-head-based-sampling-rate}

[RUM without Limits][2] を使用すると、クライアントサイドのサンプリングレートによって、アプリケーションから Datadog に送信するセッション数を制御できます。

新しいユーザーセッションの開始前に、SDK は 0 から 100 までのランダムな浮動小数点数を生成し、SDK の構成で設定された値と比較します。ランダムな数値が SDK の構成で設定された値よりも低い場合、そのセッションは保持され、イベントの収集が始まります。ランダムな数値が SDK の構成で設定された値よりも高い場合、そのセッションは保持されず、セッションが終了するまでイベントは収集されません。

SDK ([Browser][3]、[Android][4]、[iOS][5]、[Flutter][6]、[Kotlin Multiplatform][7]、[React Native][8]、[Roku][9]、[Unity][10]) でサンプリングレートを設定し、アプリケーションのコードにデプロイできます。

#### サーバーサイド (テールベース) サンプリングレート {#server-side-tail-based-sampling-rate}

RUM without Limits を使用すると、サーバーサイドのサンプリングレートによって、Datadog に保持するセッションを指定できます ([保持期間][11]の詳細を参照)。

サーバーサイドのサンプリングレートは、セッションのリテンションフィルターの一部として定義されます。リテンションフィルターがセッションまたはセッションを構成するイベント (ビュー/アクション/エラー/リソースなど) のいずれかに一致すると、そのセッション全体が、サンプリングの決定前に発生したイベントを含むすべてのイベントとともに保存されます。保持率を使用すると、フィルター条件を満たすセッションの特定の割合のみを保存し、残りを破棄できます。[リテンションフィルターの仕組み][12]について詳しく説明します。

### RUM で利用可能なデータとメトリクスに対するサンプリングの影響 {#the-effect-of-sampling-on-data-and-metrics-that-are-available-in-rum}

[RUM without Limits で標準提供されるメトリクス][13] (Core Web Vitals や利用数など) と、自分で作成できる[カスタムメトリクス][16]を含むすべての RUM メトリクスは、Datadog に取り込まれたセッションに基づいて計算されます。例えば、クライアントサイドのサンプリングレートをセッションの 60% をキャプチャするように設定すると、Core Web Vitals とセッションの総数は、取得した 60% のセッションに基づいて計算されます。

**注**: RUM without Limits では、これらのメトリクスは[リテンションフィルター][12]の適用前、つまりサーバーサイドサンプリングの前に計算されます。

### 推奨サンプリングレート{#recommended-sampling-rate}

#### クライアントサイド (ヘッドベース) サンプリングレート {#client-side-head-based-sampling-rate-1}

最適なモニタリングのために、Datadog はセッションの 100% を Datadog に送信することを推奨します。これにより、標準提供のカスタムメトリクスの精度が確保され、ユーザーエクスペリエンスを完全に把握できます。

ただし、アプリケーションのトラフィックが多く、取り込みコストが懸念される場合は、サンプリングレートを下げることができます。サンプリングレートを下げると、[メトリクス][13]の精度も比例して低下することに留意してください。

#### サーバーサイド (テールベース) サンプリングレート {#server-side-tail-based-sampling-rate-1}

サーバーサイドサンプリングには、Datadog は 2 段階のアプローチを推奨します。

1. まず、基本的なリテンションフィルターを使用して、エラーが発生したセッションや特定のユーザーのセッションなど、重要なユーザーパスを含むセッションをキャプチャします。

2. ニーズに合わせてサンプリングレートを調整します。
   - トラブルシューティングに必要な十分なセッションを確保する
   - APM相関分析のために十分なデータを維持する
   - パフォーマンス分析 (ウォーターフォールビュー、ロングタスク) に十分なサンプルを保持する

RUM without Limits では、データ量を効果的に管理しながら、トラブルシューティングとパフォーマンス分析の両方に十分なデータをサーバーサイドサンプリングで確保する必要があります。

### 特定の属性に基づくサンプリング {#sampling-based-on-specific-attributes}

エラーが発生したセッションを 100%、それ以外を 5% サンプリングしたり、チェックアウトフローを経由したセッションだけをサンプリングしたりするなど、特定の属性に基づくサンプリングは、[リテンションフィルター][12]を使用して設定できます。一般的なリテンションフィルターの種類については、[リテンションフィルターのベストプラクティス][14]ガイドを参照します。

### Datadog RUM UI でのサンプリングレートの変更 {#changing-the-sampling-rate-in-the-datadog-rum-ui}

進行中の障害、インシデント、バグの調査時や、まだ [RUM without Limits][2] を利用していない場合は、クライアントサイド (ヘッドベース) のサンプリングレートを上げてセッションの 100% を収集できます。これにより、取りこぼしを防ぎ、特定の問題の事例をより多く収集できます。

Datadog UI から **ヘッドベース** サンプリングレートを変更できるのは、[**サーバーサイドインジェクションメソッド**][17]を使用して Browser RUM SDK を Web アプリケーションに追加している場合のみです。これを行うには、{{< ui >}}SDK Configuration{{< /ui >}} ページで[サンプリングレートを変更][17]します。

{{< img src="/real_user_monitoring/browser/browser-change-sampling.png" alt="[RUM SDK Configuration](RUM SDK の構成) ページに表示される [Session Sampling](セッションサンプリング) と [Session Replay Sampling](セッションリプレイサンプリング) のスライダー。" style="width:100%;" >}}

その他のインストルメンテーション方法 (npm や CDN など) で **ヘッドベース** サンプリングレートを変更するには、次の手順を実行します。
- 更新された`sessionSampleRate`値を使用して、アプリケーションの新しいバージョンをデプロイする
- 機能フラグまたはリモート構成サービスを使用して、SDK の初期化時にレートを動的に設定します 

モバイル SDK の **ヘッドベース** サンプリングレートを変更するには、更新された `sessionSampleRate` 値を使用してアプリケーションを再デプロイします。

## 関連資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/real_user_monitoring/guide/understanding-the-rum-event-hierarchy/#sessions
[2]: /ja/real_user_monitoring/retain_and_recover_valuable_sessions/
[3]: /ja/real_user_monitoring/guide/sampling-browser-plans/#overview
[4]: /ja/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=android#initialization-parameters
[5]: /ja/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=ios
[6]: /ja/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=flutter
[7]: /ja/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=kotlin_multiplatform
[8]: /ja/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=react_native
[9]: /ja/real_user_monitoring/setup/install/?platform=roku
[10]: /ja/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=unity
[11]: /ja/data_security/data_retention_periods/
[12]: /ja/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[13]: /ja/real_user_monitoring/measure_health_with_metrics/out_of_the_box_metrics/
[14]: /ja/real_user_monitoring/guide/retention_filter_best_practices/
[15]: /ja/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/#modifying-filters
[16]: /ja/real_user_monitoring/measure_health_with_metrics/create_custom_metrics
[17]: /ja/real_user_monitoring/application_monitoring/browser/setup/server/
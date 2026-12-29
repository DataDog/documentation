{% img src="real_user_monitoring/android/android-profiling-ttid.png" alt="初期表示までの時間のバイタルイベントにおける Android プロファイリングデータ。" style="width:90%;" /%}

Android プロファイリングは、ユーザーセッションの重要な場面で処理に時間のかかるメソッドを特定し、最適化するのに役立ちます。Android プロファイリングは、[ProfilingManager Android API][1] に基づいて構築されており、デバイスの CPU(中央処理装置) をサンプリングしてアプリケーションのプロセスからメソッド呼び出しスタックを収集します。

{% alert level="warning" %}
Android 15 (API レベル 35) 以降を実行しているデバイスのみがプロファイリングデータを生成します。ANR(アプリケーション応答なし) のシステムトレースを生成するには、Android 16 (API レベル 36) 以降が必要です。
{% /alert %}

### 前提条件 {% #prerequisites %}

- Android プロファイリングには、Android SDK バージョン 3.16.0 以降が必要です。

### セットアップ {% #setup %}

#### ステップ 1 - RUM のセットアップ {% #step-1-set-up-rum %}

データの収集を開始するには、[Mobile RUM for Android][3] をセットアップします。

#### ステップ 2 - プロファイリングのサンプリングレートの設定 {% #step-2-configure-the-profiling-sampling-rate %}

RUM SDK を初期化し、互いに独立した `setApplicationLaunchSampleRate` と `setContinuousSampleRate` のパラメータを設定します:

- `setApplicationLaunchSampleRate` は、初期表示までの時間をプロファイリングする頻度を決定します(たとえば、15 は 100 回の起動のうち 15 回でプロファイリングが実行されることを意味します)。
- `setContinuousSampleRate`このサンプリングレートは、完全表示までの時間、アプリケーション応答なし (ANR) エラー、長時間タスク、または [Critical Operations][4] をプロファイリングするかどうかを決定します(たとえば、15 は 100 セッションのうち 15 セッションで完全表示までの時間、ANR、長時間タスク、およびオペレーションがプロファイリングされることを意味します)。

両方のサンプリングレートは、[RUM session sampling rate][5] に加えて適用されます。

{% alert level="danger" %}
値が指定されていない場合、`setApplicationLaunchSampleRate` と `setContinuousSampleRate` のデフォルト値はどちらも 15% です。
{% /alert %}

```kotlin
  class SampleApplication : Application() {
      override fun onCreate() {
          super.onCreate()
          val configuration = Configuration.Builder(
              clientToken = "<CLIENT_TOKEN>",
              env = "<ENV_NAME>",
              variant = "<APP_VARIANT_NAME>"
          ).build()

          Datadog.initialize(this, configuration, trackingConsent)

          // Enable RUM (required for Profiling)
          val rumConfig = RumConfiguration.Builder(applicationId)
              .build()
          Rum.enable(rumConfig)

          // Enable Profiling
          Profiling.enable(
              ProfilingConfiguration.Builder()
                  .setApplicationLaunchSampleRate(15f)
                  .setContinuousSampleRate(15f)
                  .build()
          )
      }
  }
```

{% alert level="warning" %}
プロファイルの総数は、`setApplicationLaunchSampleRate` または `setContinuousSampleRate` で設定された割合と一致しない場合があります。この変動は、古いデバイスでのプロファイリングのサポート状況やデバイスごとの最大プロファイリング頻度など、データコレクターの [レート制限][6] に起因します。
{% /alert %}

[ProfilingManager API][7] は、デバッグビルドでのレート制限の無効化もサポートしています。

#### ステップ 3 - (オプション) システムトレースを使用した ANR プロファイリングの無効化 {% #step-3-optional-disable-anr-profiling-with-system-traces %}

Android 16 (API レベル 36) 以降を実行しているデバイスでは、SDK は [ProfilingManager API][2] に ANR トリガーを登録します。システムがアプリケーションで ANR を検出すると、ANR に至るまでの期間の [システムトレース][10] をキャプチャします。SDK は ANR を RUM エラーとして報告し、そのエラーにシステムトレースを添付します。

システムトレースを使用した ANR プロファイリングはデフォルトで有効になっており、`setContinuousSampleRate` とは独立して動作します。システムトレースは、[RUM session sampling rate][5] によって追跡されるセッションに対してのみ収集されます。

システムトレースは、CPU 負荷の高い計算ではなく、通常はスレッドの競合、ブロッキング I/O、またはプロセス間通信 (IPC) の遅延によって引き起こされる ANR の診断に役立ちます。システムトレースは、スレッドの状態とシステムレベルのイベントを時系列で示し、これらの原因を明らかにします。

システムトレースを使用した ANR プロファイリングを無効にするには、ステップ 2 の `ProfilingConfiguration.Builder()` 呼び出しに `enableAnrTrigger(false)` を追加します:

```kotlin
  Profiling.enable(
      ProfilingConfiguration.Builder()
          .setApplicationLaunchSampleRate(15f)
          .setContinuousSampleRate(15f)
          .enableAnrTrigger(false)
          .build()
  )
```

{% alert level="info" %}
システムはトリガーベースのプロファイリングに独自の [レート制限][6] を適用するため、すべての ANR にシステムトレースが添付されるわけではありません。
{% /alert %}

### プロファイリングデータの探索 {% #explore-profiling-data %}

[Sessions Explorer](セッションエクスプローラー) の `@profiling.has_profile` 属性を使用して、プロファイリングされたイベントに絞り込み、どのコードが実行され、それがユーザー体験にどのような影響を与えたかを調査できます。これは、セッション、ビュー、エラー、長時間タスク、バイタル、およびオペレーションで利用可能です。

#### 初期表示までの時間と完全表示までの時間におけるプロファイリング {% #during-the-time-to-initial-display-and-time-to-full-display %}

Android アプリケーションの起動プロファイリングデータは、RUM セッションの [初期表示までの時間][8] および [完全表示までの時間][8] のバイタルイベントに添付されます。初期表示までの時間および完全表示までの時間のプロファイルには、セッションサイドパネル、ビューサイドパネル、またはバイタルサイドパネルから直接アクセスできます。

{% img src="real_user_monitoring/android/android-profiling-ttfd.png" alt="完全表示までの時間イベントの Android プロファイリングデータ。" style="width:90%;" /%}

**フレイムグラフ**を使用して起動中に最も CPU 時間を消費するメソッドを特定し、**スレッドタイムライン**を使用して並列実行パターンを確認し、**コールグラフ**を使用してメソッドの依存関係を追跡します。プロファイリングデータをダウンロードして、外部での分析や詳細な調査を行うこともできます。

{% img src="real_user_monitoring/android/android-profiling-thread-timeline.png" alt="スレッドタイムラインにおける初期表示までの時間の Android プロファイリングデータ。" style="width:90%;" /%}

#### アプリケーション応答なしエラーの発生時 {% #during-application-not-responding-errors %}

Android プロファイリングデータは、RUM セッションの [アプリケーション応答なし (ANR)][9] エラーに添付されます。ANR エラーのプロファイルには、ビューサイドパネルまたはエラーイベントサイドパネルからアクセスできます。

{% img src="real_user_monitoring/android/android-profiling-anr-1.png" alt="メインスレッドのロック競合を示す [System Trace](システムトレース) タブに表示された、アプリケーション応答なしエラーの Android プロファイリングデータ。" style="width:90%;" /%}

Android 16 (API レベル 36) 以降を実行しているデバイスでは、ANR エラーに、ANR 発生時にオペレーティングシステムがキャプチャしたシステムトレースが含まれる場合もあります。システムトレースを使用して、ロック競合、I/O、他のスレッドでの処理など、メインスレッドをブロックした原因を調査します。詳細については、[ステップ 3 - (オプション) システムトレースを使用した ANR プロファイリングの無効化](#step-3---optional-disable-anr-profiling-with-system-traces)セクションを参照してください。

#### 長時間タスクの実行中 {% #during-long-tasks %}

Android プロファイリングデータは、RUM セッションの長時間タスクイベントに添付されます。長時間タスクのプロファイルには、ビューサイドパネルまたは長時間タスクイベントサイドパネルからアクセスできます。

{% img src="real_user_monitoring/android/android-profiling-long-task.png" alt="長時間タスクイベントの Android プロファイリングデータ。" style="width:90%;" /%}

#### オペレーションの実行中 {% #during-operations %}

Android プロファイリングデータは、RUM セッションのオペレーションイベントに添付されます。オペレーションのプロファイルには、ビューサイドパネルまたはオペレーションイベントサイドパネルからアクセスできます。

{% img src="real_user_monitoring/android/android-profiling-operation.png" alt="オペレーションの Android プロファイリングデータ。" style="width:90%;" /%}

#### [Profiling](プロファイリング) ページ内 {% #within-the-profiling-page %}
{% img src="real_user_monitoring/android/android_profiler_aggregate_experience.png" alt="Android プロファイリングの集計表示。" style="width:100%;" /%}

[**Real User Monitoring > Investigate > Profiles**][13] にある [Profiling] ページでは、複数のセッションのプロファイリングデータを 1 か所で分析、比較できます。これを使用して、プロファイリングされたセッションを 1 つずつ調査する代わりに、システムレベルのパターンを見つけたり、最も時間を消費するメソッドを比較したり、最適化の優先順位を付けたりできます。ガイド付きの画面では、以下の項目について案内します:

1. **測定値の選択**: アプリケーション起動の測定値([初期表示までの時間][11] または [完全表示までの時間][12])、長時間タスク、または [Critical Operations][4] のオペレーションを選択します。必要に応じて、バージョンや OS などの RUM 属性でフィルタリングしたり、p95 などの特定の分布に絞り込んだりできます。
{% img src="real_user_monitoring/android/android_profiler_aggregate_experience_step_2.png" alt="注目すべき測定値を示す Android プロファイリング集計画面のステップ 2。" style="width:100%;" /%}

2. **比較 (オプション)**: 2 つのグループ (異なるバージョン、OS の種類、パーセンタイル範囲など) を定義して横並びで比較し、グループ間のパフォーマンスの違いを特定します。
{% img src="real_user_monitoring/android/android_profiler_aggregate_experience_step_3.png" alt="比較方法を示す Android プロファイリング集計エクスペリエンスのステップ 3。" style="width:100%;" /%}

3. **最も低速なメソッドを調査**: 集計プロファイルで最も時間を消費しているメソッドを確認し、何を優先的に最適化すべきかを判断します。コール階層を調べて、これらのメソッドの関係やスタック全体で時間が費やされている箇所を確認するか、比較を選択した場合はグループ A とグループ B の違いを確認します。
{% img src="real_user_monitoring/android/android_profiler_aggregate_experience_step_4a.png" alt="グループ間の比較結果を示す Android プロファイリング集計エクスペリエンスのステップ 4。" style="width:100%;" /%}
{% img src="real_user_monitoring/android/android_profiler_aggregate_experience_step_4b.png" alt="グループ間のフレームグラフ比較を示す Android プロファイリング集計エクスペリエンスのステップ 4。" style="width:100%;" /%}

#### AI でプロファイリングデータを分析する {% #analyze-profiling-data-with-ai %}

- **[Bits Chat][14]**: 初期表示までの時間、完全表示までの時間、ANR (Application Not Responding) エラー、長時間タスク、操作など、処理が遅いイベントのサイドパネルを開きます。次に、イベントの処理が遅くなった原因を Bits Chat に尋ねます。[Profiling](プロファイリング) ページで、セッション全体にわたるシステムレベルのボトルネックを特定するよう Bits Chat に依頼します。
- **[Datadog MCP Server][15]**: AI エージェントや IDE (統合開発環境) から、RUM (リアルユーザーモニタリング) イベントを検索し、そのプロファイリングデータを分析します。[`profiling` ツールセット][16] が必要です。

[1]: https://developer.android.com/topic/performance/tracing/profiling-manager/overview
[2]: https://developer.android.com/topic/performance/tracing/profiling-manager/trigger-based-capture
[3]: /ja/real_user_monitoring/application_monitoring/android
[4]: /ja/real_user_monitoring/track_critical_operations/?tab=android
[5]: /ja/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=android
[6]: https://developer.android.com/topic/performance/tracing/profiling-manager/will-my-profile-always-be-collected#how-rate-limiting-works
[7]: https://developer.android.com/topic/performance/tracing/profiling-manager/debug-mode
[8]: /ja/real_user_monitoring/setup/enable_rum/track_application_startups/?platform=android
[9]: /ja/real_user_monitoring/setup/data_collected/?platform=android#error-attributes
[10]: https://developer.android.com/topic/performance/tracing
[11]: https://developer.android.com/topic/performance/issues/launch-time#time-initial
[12]: https://developer.android.com/topic/performance/issues/launch-time#time-full
[13]: https://app.datadoghq.com/rum/profiling
[14]: /ja/real_user_monitoring/investigate_problems/troubleshoot_with_ai/bits_chat/
[15]: /ja/mcp_server/tools/#profiling
[16]: /ja/mcp_server/setup/#toolsets

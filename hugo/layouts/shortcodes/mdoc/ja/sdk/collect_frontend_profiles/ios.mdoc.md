**注**: macOS ではプロファイリングを利用できません。

{% img src="real_user_monitoring/ios/ios-profiling-ttid.png" alt="初期表示までの時間のバイタルイベントに表示された iOS プロファイリングデータ。" style="width:90%;" /%}

iOS プロファイリングは、ユーザーセッションの重要な場面で動作が遅いメソッドを特定し、最適化するのに役立ちます。iOS プロファイリングは [mach Kernel API][1] を基盤とし、すべてのアプリケーションスレッドを定期的にサンプリングしてコールスタックを収集します。

### 前提条件{% #prerequisites %}

- アプリケーション起動のプロファイリングには、iOS SDK バージョン 3.6.0 以降が必要です。
- 継続的プロファイリングには、iOS SDK バージョン 3.14.0 以降が必要です。

### セットアップ{% #setup %}

#### ステップ 1 - RUM のセットアップ{% #step-1-set-up-rum %}
データ収集を開始するには、[Mobile RUM for iOS][3] をセットアップします。

#### ステップ 2 - プロファイリングのサンプリングレートの設定{% #step-2-configure-the-profiling-sampling-rate %}

RUM SDK を初期化し、互いに独立した `applicationLaunchSampleRate` および `continuousSampleRate` パラメーターを設定します: 

- `applicationLaunchSampleRate` は、初期表示までの時間をプロファイリングする頻度を決定します(例: 5 に設定すると、100 回の起動のうち 5 回でプロファイリングが実行されます)。
- `continuousSampleRate`完全表示までの時間、アプリケーションのハング、長時間タスク、または [Critical Operations][7] をプロファイリングするかどうかを決定します(例: 5 に設定すると、100 セッションのうち 5 セッションで、完全表示までの時間、アプリケーションのハング、長時間タスク、およびオペレーションがプロファイリングされます)。

両方のサンプリングレートは、[RUM session sampling rate][4] に加えて適用されます。

アプリケーション起動のプロファイリングは、`Profiling.enable` を呼び出した後の次回の起動から適用されます。SDK はサンプリングレートを保存し、`main` が実行される前に読み取ります。

{% alert level="danger" %}
値が指定されていない場合、`applicationLaunchSampleRate` と `continuousSampleRate` の両方のデフォルト値は 5% です。
{% /alert %}

```swift
    import DatadogCore
    import DatadogRUM
    import DatadogProfiling

    // Initialize Datadog SDK with your configuration
    Datadog.initialize(
      with: Datadog.Configuration(
        clientToken: "<client token>",  // From Datadog UI
        env: "<environment>",           // for example, "production", "staging"
        service: "<service name>"       // Your app's service name
      ),
      trackingConsent: trackingConsent  // GDPR compliance setting
    )

    // Enable RUM feature
    RUM.enable(
      with: RUM.Configuration(
        applicationID: "<rum application id>"
      )
    )

    // Enable Profiling feature
    Profiling.enable(with:
        Profiling.Configuration(
            applicationLaunchSampleRate: 5.0,
            continuousSampleRate: 5.0
        )
    )
```

### プロファイリングデータの調査{% #explore-profiling-data %}

[Sessions Explorer](セッションエクスプローラー) の `@profiling.has_profile` 属性を使用すると、プロファイリングされたイベントに絞り込み、実行されたコードとユーザーエクスペリエンスへの影響を調査できます。これは、セッション、ビュー、エラー、ロングタスク、バイタル、およびオペレーションで利用可能です。

#### 初期表示までの時間と完全表示までの時間{% #during-the-time-to-initial-display-and-time-to-full-display %}

iOS アプリケーション起動プロファイリングデータ(`applicationLaunchSampleRate` によってサンプリング)は、[time to initial display][5] バイタルイベントに添付され、初期表示の時点で記録が停止します。[time to full display][5] は、`continuousSampleRate` によってサンプリングされたセッションでのみプロファイリングされます。初期表示までの時間および完全表示までの時間のプロファイルには、セッションサイドパネル、ビューサイドパネル、またはバイタルサイドパネルから直接アクセスできます。

{% img src="real_user_monitoring/ios/ios-profiling-ttfd.png" alt="完全表示までの時間のバイタルイベントに表示された iOS プロファイリングデータ。" style="width:90%;" /%}

**フレイムグラフ** を使用して起動中に最もウォールタイムを消費する関数を特定し、**スレッドタイムライン** を使用して並列実行パターンを確認し、**コールグラフ** を使用して関数の依存関係を追跡します。プロファイリングデータをダウンロードして、外部での分析や詳細な調査を行うこともできます。

{% img src="real_user_monitoring/ios/ios-profiling-thread-timeline.png" alt="スレッドタイムライン内の初期表示までの時間に関する iOS プロファイリングデータ。" style="width:90%;" /%}

#### アプリケーションのハング中{% #during-application-hangs %}

iOS プロファイリングデータは、RUM セッションの [application hangs][6] に添付されます。アプリケーションハングのプロファイルには、ビューサイドパネルまたはエラーイベントサイドパネルからアクセスできます。

{% img src="real_user_monitoring/ios/ios-profiling-app-hang.png" alt="アプリケーションハングイベント内の iOS プロファイリングデータ。" style="width:90%;" /%}

#### ロングタスク中{% #during-long-tasks %}

iOS プロファイリングデータは、RUM セッションのロングタスクイベントに添付されます。ロングタスクのプロファイルには、ビューサイドパネルまたはロングタスクイベントサイドパネルからアクセスできます。

{% img src="real_user_monitoring/ios/ios-profiling-long-task.png" alt="ロングタスクイベント内の iOS プロファイリングデータ。" style="width:90%;" /%}

#### オペレーション中{% #during-operations %}

iOS プロファイリングデータは、RUM セッションのオペレーションイベントに添付されます。オペレーションのプロファイルには、ビューサイドパネルまたはオペレーションイベントサイドパネルからアクセスできます。

{% img src="real_user_monitoring/ios/ios-profiling-operation.png" alt="オペレーションイベント内の iOS プロファイリングデータ。" style="width:90%;" /%}

#### [Profiling](プロファイリング) ページ内{% #within-the-profiling-page %}
{% img src="real_user_monitoring/ios/ios_profiler_aggregate_experience.png" alt="iOS プロファイリングの集計ビュー。" style="width:100%;" /%}

[**Real User Monitoring > Investigate > Profiles**][8] にある [Profiling] ページでは、複数のセッションにわたるプロファイリングデータを 1 か所で分析・比較できます。これを使用して、プロファイリングされたセッションを 1 つずつ調査する代わりに、システムレベルのパターンを見つけ、最も時間を消費するメソッドを比較し、最適化の優先順位を付けます。ガイド付きの手順では、以下を行います: 

1. **測定値の選択**: アプリケーション起動の測定値([time to initial display][5] または [time to full display][5])、長時間タスク、または [Critical Operations][7] のオペレーションを選択します。必要に応じて、バージョンや OS(オペレーティングシステム)などの RUM 属性でフィルタリングしたり、p95 などの特定の分布に絞り込んだりできます。
{% img src="real_user_monitoring/ios/ios_profiler_aggregate_experience_step_2.png" alt="注目する測定値を示す iOS プロファイリング集計エクスペリエンスのステップ 2。" style="width:100%;" /%}

2. **比較(任意)**: 比較する 2 つのグループ(異なるバージョン、OS の種類、パーセンタイル範囲など)を定義して並べて比較し、グループ間のパフォーマンスの違いを特定します。
{% img src="real_user_monitoring/ios/ios_profiler_aggregate_experience_step_3.png" alt="比較方法を示す iOS プロファイリング集計エクスペリエンスのステップ 3。" style="width:100%;" /%}

3. **最も遅いメソッドの調査**: 集計されたプロファイルで最も時間を消費しているメソッドを確認し、何を優先的に最適化するかを判断します。コール階層を調べて、それらのメソッドの関係やスタック全体で時間が費やされている箇所を確認するか、比較を選択した場合はグループ A とグループ B の違いを確認します。
{% img src="real_user_monitoring/ios/ios_profiler_aggregate_experience_step_4a.png" alt="グループ間の比較結果を示す iOS プロファイリング集計エクスペリエンスのステップ 4。" style="width:100%;" /%}
{% img src="real_user_monitoring/ios/ios_profiler_aggregate_experience_step_4b.png" alt="グループ間のフレイムグラフ比較を示す iOS プロファイリング集計エクスペリエンスのステップ 4。" style="width:100%;" /%}

#### AI によるプロファイリングデータの分析{% #analyze-profiling-data-with-ai %}

- **[Bits Chat][9]**: 初期表示までの時間、完全表示までの時間、アプリケーションのハング、長時間タスク、オペレーションなど、処理が遅いイベントのサイドパネルを開きます。次に、イベントが遅くなった原因を Bits Chat に尋ねます。[Profiling] ページで、セッション全体にわたるシステムレベルのボトルネックを特定するよう Bits Chat に依頼します。
- **[Datadog MCP Server][10]**: AI エージェントや IDE から RUM イベントを検索し、そのプロファイリングデータを分析します。[`profiling` toolset][11] が必要です。

[1]: https://developer.apple.com/documentation/kernel/mach
[3]: /ja/real_user_monitoring/application_monitoring/ios
[4]: /ja/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=ios
[5]: /ja/real_user_monitoring/setup/enable_rum/track_application_startups/?platform=ios
[6]: /ja/real_user_monitoring/setup/data_collected/?platform=ios#error-attributes
[7]: /ja/real_user_monitoring/track_critical_operations/?tab=ios
[8]: https://app.datadoghq.com/rum/profiling
[9]: /ja/real_user_monitoring/investigate_problems/troubleshoot_with_ai/bits_chat/
[10]: /ja/mcp_server/tools/#profiling
[11]: /ja/mcp_server/setup/#toolsets

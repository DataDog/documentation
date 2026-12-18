**注**: macOS ではプロファイリングを利用できません。

{% img src="real_user_monitoring/ios/ios-profiling-ttid.png" alt="初期表示までの時間のバイタルイベントに含まれる iOS プロファイリングデータ。" style="width:90%;" /%}

iOS プロファイリングは、ユーザーセッションの重要な場面で処理に時間がかかるメソッドを特定し、最適化するのに役立ちます。iOS プロファイリングは [mach Kernel API][1] に基づいて構築されており、すべてのアプリケーションスレッドを定期的にサンプリングしてコールスタックを収集します。

### 前提条件 {% #prerequisites %}

- アプリケーション起動のプロファイリングには、iOS SDK(ソフトウェア開発キット) バージョン 3.6.0 以降が必要です。
- 継続的プロファイリングには、iOS SDK バージョン 3.14.0 以降が必要です。

### セットアップ {% #setup %}

#### ステップ 1 - RUM(リアルユーザーモニタリング) のセットアップ {% #step-1-set-up-rum %}
データ収集を開始するには、[Mobile RUM for iOS][3] をセットアップします。

#### ステップ 2 - プロファイリングのサンプリングレートの設定 {% #step-2-configure-the-profiling-sampling-rate %}

RUM SDK を初期化し、互いに独立した `applicationLaunchSampleRate` および `continuousSampleRate` パラメータを設定します: 

- `applicationLaunchSampleRate` は、初期表示までの時間をプロファイリングする頻度を決定します(例: 5 に設定すると、100 回の起動のうち 5 回でプロファイリングが実行されます)。
- `continuousSampleRate`この値により、完全表示までの時間、アプリケーションのハング、長時間タスク、または [Critical Operations][7] をプロファイリングするかどうかが決まります(例: 5 に設定すると、100 セッションのうち 5 セッションで、完全表示までの時間、アプリケーションのハング、長時間タスク、およびオペレーションがプロファイリングされます)。

両方のサンプルレートは、[RUM セッションのサンプリングレート][4] に加えて適用されます。

アプリケーション起動のプロファイリングは、`Profiling.enable` を呼び出した後の次回の起動から適用されます。SDK はサンプルレートを保存し、`main` が実行される前にそれを読み取ります。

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

### プロファイリングデータの調査 {% #explore-profiling-data %}

[Sessions Explorer] (セッションエクスプローラー) で `@profiling.has_profile` 属性を使用すると、プロファイリングされたイベントに絞り込み、どのコードが実行され、それがユーザーエクスペリエンスにどのような影響を与えたかを調査できます。これは、セッション、ビュー、エラー、長時間タスク、バイタル、およびオペレーションで利用可能です。

#### 初期表示までの時間と完全表示までの時間の計測中 {% #during-the-time-to-initial-display-and-time-to-full-display %}

iOS アプリケーション起動のプロファイリングデータ(`applicationLaunchSampleRate` によってサンプリング)は、[初期表示までの時間][5]のバイタルイベントに添付され、初期表示の時点で収集が停止します。[完全表示までの時間][5]がプロファイリングされるのは、`continuousSampleRate` によってサンプリングされたセッションのみです。初期表示までの時間および完全表示までの時間のプロファイルには、セッションサイドパネル、ビューサイドパネル、またはバイタルサイドパネルから直接アクセスできます。

{% img src="real_user_monitoring/ios/ios-profiling-ttfd.png" alt="完全表示までの時間のバイタルイベントに含まれる iOS プロファイリングデータ。" style="width:90%;" /%}

**フレームグラフ**を使用して起動中に最もウォールタイムを消費する関数を特定し、**スレッドタイムライン**を使用して並列実行パターンを確認し、**コールグラフ**を使用して関数の依存関係を追跡します。外部分析や詳細な調査のためにプロファイリングデータをダウンロードすることもできます。

{% img src="real_user_monitoring/ios/ios-profiling-thread-timeline.png" alt="スレッドタイムラインに表示された、初期表示までの時間の iOS プロファイリングデータ。" style="width:90%;" /%}

#### アプリケーションのハング中 {% #during-application-hangs %}

iOS プロファイリングデータは、RUM セッション内の[アプリケーションのハング][6]に添付されます。アプリケーションのハングのプロファイルには、ビューサイドパネルまたはエラーイベントサイドパネルからアクセスできます。

{% img src="real_user_monitoring/ios/ios-profiling-app-hang.png" alt="アプリケーションのハングイベントに含まれる iOS プロファイリングデータ。" style="width:90%;" /%}

#### 長時間タスク中 {% #during-long-tasks %}

iOS プロファイリングデータは、RUM セッション内の長時間タスクイベントに添付されます。長時間タスクのプロファイルには、ビューサイドパネルまたは長時間タスクイベントサイドパネルからアクセスできます。

{% img src="real_user_monitoring/ios/ios-profiling-long-task.png" alt="長時間タスクイベントに含まれる iOS プロファイリングデータ。" style="width:90%;" /%}

#### オペレーション中 {% #during-operations %}

iOS プロファイリングデータは、RUM セッション内のオペレーションイベントに添付されます。オペレーションのプロファイルには、ビューサイドパネルまたはオペレーションイベントサイドパネルからアクセスできます。

{% img src="real_user_monitoring/ios/ios-profiling-operation.png" alt="オペレーションイベントに含まれる iOS プロファイリングデータ。" style="width:90%;" /%}

#### [Profiling] (プロファイリング) ページ内 {% #within-the-profiling-page %}
{% img src="real_user_monitoring/ios/ios_profiler_aggregate_experience.png" alt="iOS プロファイリングの集計エクスペリエンス。" style="width:100%;" /%}

[Profiling] ページ([**Real User Monitoring > Investigate > Profiles**][8])では、複数のセッションにまたがるプロファイリングデータを一元的に分析・比較できます。これを使用して、プロファイリングされたセッションを 1 つずつ調査する代わりに、システムレベルのパターンを見つけ、最も時間を消費するメソッドを比較し、最適化の優先順位を付けます。ガイド付きエクスペリエンスでは、以下の手順を説明します。

1. **測定値の選択**: アプリケーション起動の測定値([初期表示までの時間][5]または[完全表示までの時間][5])、長時間タスク、または [Critical Operations][7] のオペレーションを選択します。オプションで、バージョンや OS(オペレーティングシステム) などの RUM 属性でフィルタリングしたり、p95 などの特定の分布に絞り込んだりできます。
{% img src="real_user_monitoring/ios/ios_profiler_aggregate_experience_step_2.png" alt="焦点を当てる測定値を示す、iOS プロファイリングの集計エクスペリエンスのステップ 2。" style="width:100%;" /%}

2. **比較(オプション)**: バージョン、OS の種類、パーセンタイル範囲などが異なる 2 つのグループを定義して並べて比較し、グループ間のパフォーマンスの違いを特定します。
{% img src="real_user_monitoring/ios/ios_profiler_aggregate_experience_step_3.png" alt="比較方法を示す、iOS プロファイリングの集計エクスペリエンスのステップ 3。" style="width:100%;" /%}

3. **最も遅いメソッドの調査**: 集計されたプロファイルで最も時間を消費しているメソッドを確認し、何を優先的に最適化すべきかを判断します。コール階層を調べて、それらのメソッドの関係とスタック全体で時間が費やされている箇所を確認するか、比較を選択した場合はグループ A とグループ B の違いを確認します。
{% img src="real_user_monitoring/ios/ios_profiler_aggregate_experience_step_4a.png" alt="グループ間で比較する結果を示す、iOS プロファイリングの集計エクスペリエンスのステップ 4。" style="width:100%;" /%}
{% img src="real_user_monitoring/ios/ios_profiler_aggregate_experience_step_4b.png" alt="グループ間のフレームグラフ比較を示す、iOS プロファイリングの集計エクスペリエンスのステップ 4。" style="width:100%;" /%}

#### AI(人工知能) によるプロファイリングデータの分析{% #analyze-profiling-data-with-ai %}

- **[Bits Chat][9]**: 初期表示までの時間、完全表示までの時間、アプリケーションのハング、長時間タスク、オペレーションなど、処理の遅いイベントのサイドパネルを開きます。次に、Bits Chat にイベントの処理が遅かった原因を尋ねます。[Profiling] ページで、Bits Chat に複数のセッションにまたがるシステムレベルのボトルネックを特定するよう依頼します。
- **[Datadog MCP Server][10]**: AI エージェントや IDE(統合開発環境) から RUM イベントを検索し、そのプロファイリングデータを分析します。[`profiling` ツールセット][11]が必要です。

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

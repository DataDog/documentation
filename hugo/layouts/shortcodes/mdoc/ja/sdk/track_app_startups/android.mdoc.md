アプリケーション起動モニタリングを使用すると、ユーザーがアプリのアイコンをタップしてから Android アプリが使用可能になるまでにかかる時間を把握できます。これを使用して、起動に時間がかかるケースを特定し、パフォーマンスの低下を追跡し、ユーザーがアプリに対して抱く第一印象を最適化します。

## 仕組み {% #how-it-works %}

初期化中、RUM Android SDK は `ApplicationLaunch` というビューを作成します。このビューの開始時間は、Android プロセスの開始時間と一致します。`ApplicationLaunch` ビューには、`startView` を最初に呼び出す前に作成されたログ、アクション、リソースが含まれます。

{% alert level="danger" %}
`application_start` アクションは、Android SDK バージョン 3.5.0 以降では収集されません。`rum.measure.app.startup_time metric` は非推奨としてマークされていますが、古い SDK バージョンを使用するアプリのバージョンを実行しているデバイスからのデータは、引き続き報告されます。
{% /alert %}

Android SDK バージョン 3.5.0 以降では、初期表示までの時間 (TTID) と完全表示までの時間 (TTFD) がアプリケーションの起動期間中に収集されます。

| 測定 | 概要 | 詳細 |
|-------------|---------|---------|
| [初期表示までの時間][1] | アプリのUIの最初のフレームが表示されるまでにかかる時間です。|  アプリが最初のフレームを生成するまでにかかる時間で、コールドスタート時のプロセス初期化、コールドスタートまたはウォームスタート時のアクティビティ作成、最初のフレームの表示を含みます。|
| [完全表示までの時間][2] | ユーザーがアプリを操作できるようになるまでにかかる時間です。| アプリのUIの最初のフレームが表示されるまでにかかる時間と、最初のフレームが表示された後に非同期で読み込まれるコンテンツが表示されるまでにかかる時間の合計です。|

初期表示までの時間と完全表示までの時間は、それぞれ起動タイプ別に分類されます。
- [コールドスタート][3]: アプリケーションが最初から起動されます。コールドスタートは、デバイスの起動後、またはシステムがアプリケーションのプロセスを終了させた後に、アプリケーションが初めて起動されるときに発生します。
- [ウォームスタート][4]: コールドスタート時に行われる操作の一部を使用してアプリケーションが起動されます。ウォームスタートは、ユーザーがアプリケーションから離れた場合や、アプリケーションを再起動した場合などに発生します。ウォームスタートは、サイレントプッシュの受信や `WorkManager` ジョブの実行など、OS プロセスがすでに存在している状態でユーザーが `Activity` を起動した場合にも発生します。

## 自動トラッキング {% #automated-tracking %}

Android SDK は、`ApplicationLaunch` ビューの初期表示までの時間 (TTID) を自動的に測定します。TTID の設定は不要です。TTID は、[Android プロファイラー][5]を使用して任意でプロファイリングできます。

## 手動トラッキング {% #manual-tracking %}

完全表示までの時間 (TTFD) は自動的には測定されません。アプリが独自に定義した「完全に描画された」状態に達したら、`GlobalRumMonitor.get().reportAppFullyDisplayed()` を呼び出します: 

```kotlin
class HomeActivity : AppCompatActivity() {

    private val viewModel: HomeViewModel by viewModels()

    override fun onCreate(savedInstanceState: Bundle?) {
        setContentView(R.layout.activity_home)
        super.onCreate(savedInstanceState)

        viewModel.uiState.observe(this) { state ->
            if (state.isLoaded) {
                 GlobalRumMonitor.get().reportAppFullyDisplayed()
            }
        }
    }
}
```

`reportFullyDrawn` を使用して完全表示のタイミングを特定する場合は、代わりに [`getFullyDrawnReporter`][6] を使用してサブスクライブし、そこから `GlobalRumMonitor.get().reportAppFullyDisplayed()` を呼び出します。

{% alert level="danger" %}
完全表示までの時間が定義されていない場合、Android SDK は TTID のみを収集します。
{% /alert %}

## アプリケーション起動データの調査 {% #explore-application-launch-data %}

### RUMサマリー {% #rum-summary %}

TTID と TTFD は、[RUM Summary](RUM サマリー) の [Mobile Performance](モバイルパフォーマンス) に表示されます。スタンドアロンの [Mobile Performance] ダッシュボードにも、TTID と TTFD の分布図が含まれています。

{% img src="real_user_monitoring/android/android-rum-summary-app-launch.png" alt="Android RUMサマリー" style="width:90%;" /%}

### バイタルイベント {% #vital-events %}

初期表示までの時間と完全表示までの時間は、RUM セッションのバイタルイベントとして表示されます。これらは、`ApplicationLaunch`ビューの後の最初のビューの下にも表示されます。ユーザーがセッション内でアプリケーションを起動した場合、TTID と TTFD が取得されます。ユーザーがセッション中にアプリケーションを起動しなかった場合、TTID も TTFD も表示されません。

{% img src="real_user_monitoring/android/android-app-launch-session.png" alt="Androidセッションサイドパネル" style="width:90%;" /%}

RUM Sessions Explorer では、バイタルイベントタイプの以下の属性を使用して、TTID と TTFD をクエリできます。
- `@vital.type:app_launch`
- `@vital.name:time_to_initial_display` または `@vital.name:time_to_full_display`

TTID と TTFD の各サイドパネルには、分布の可視化、起動がコールドスタートかウォームスタートかの表示、イベントウォーターフォールが含まれています。

{% img src="real_user_monitoring/android/android-ttid-vital.png" alt="初期表示までの時間のバイタルイベント" style="width:90%;" /%}

### メトリック {% #metrics %}

初期表示までの時間と完全表示までの時間は、メトリックとして計算されます: 
- `rum.measure.app.startup_to_initial_display`（初期表示までの時間を表します）
- `rum.measure.app.startup_to_full_display` (完全表示までの時間を表します)

これらのメトリックには、正確な監視のために起動タイプを指定する `@vital.startup_type` 属性が含まれています。

{% alert level="danger" %}
完全表示までの時間が定義されていない場合、`rum.measure.app.startup_to_full_display` メトリックは計算されません。
{% /alert %}

[1]: https://developer.android.com/topic/performance/vitals/launch-time#time-initial
[2]: https://developer.android.com/topic/performance/vitals/launch-time#time-full
[3]: https://developer.android.com/topic/performance/vitals/launch-time#cold
[4]: https://developer.android.com/topic/performance/vitals/launch-time#warm
[5]: /ja/real_user_monitoring/enrich_rum_data/collect_frontend_profiles/?platform=android
[6]: https://developer.android.com/reference/androidx/activity/ComponentActivity#getFullyDrawnReporter()

アプリケーション起動モニタリングは、ユーザーが Apple デバイスでアプリを開いてから使用可能になるまでの速さを把握するのに役立ちます。これを使用して、起動に時間がかかるケースを特定し、パフォーマンスの低下を追跡し、ユーザーがアプリに対して抱く第一印象を最適化します。

## 仕組み {% #how-it-works %}

初期化中に、RUM iOS SDK は `ApplicationLaunch` というビューを作成します。このビューの開始時間は、iOS プロセスの開始時間と一致します。`ApplicationLaunch` ビューには、`startView` への最初の呼び出しの前に作成されたログ、アクション、リソースが含まれます。

{% alert level="danger" %}
`application_start` アクションは、iOS SDK バージョン 3.5.0 以降では収集されません。`rum.measure.app.startup_time metric` は非推奨としてマークされていますが、古い SDK バージョンを使用するアプリのバージョンが動作しているデバイスからのデータを引き続き報告します。
{% /alert %}

iOS SDK バージョン 3.5.0 以降では、初期表示時間 (TTID) と完全表示時間 (TTFD) がアプリケーションの起動中に収集されます。

| 測定 | 概要 | 詳細 |
|-------------|---------|---------|
| 初期表示時間 | アプリの UI の最初のフレームが表示されるまでにかかる時間です。| アプリが最初のフレームを生成するまでにかかる時間で、プロセス初期化、シーンとビュー階層の作成、初期 UI レンダリングが含まれます。iOS が管理するスプラッシュスクリーンは、この計算には含まれません。|
| 完全表示時間 | アプリがユーザーにとって操作可能になるまでにかかる時間です。| アプリの UI の最初のフレームが表示されるまでにかかる時間と、最初のフレームが表示された後に非同期で読み込まれるコンテンツが表示されるまでにかかる時間の合計です。|

初期表示時間と完全表示時間は、それぞれ起動タイプ別に分類されます。iOS はアプリに対して起動が[コールドかウォームか][1]を通知しないため、iOS SDK はヒューリスティックを使用します。現在のアプリプロセスと、SDK を実行した前回のアプリプロセス (iOS がバックグラウンドで開始したプロセスを含む) を比較します: 
- コールドスタート: SDK は、前回の起動時の保存状態がない場合 (インストール後の初回起動時など)、アプリのバージョンが変更された場合、前回のプロセス開始後にデバイスが再起動した場合、または前回のプロセス開始から 7 日を超えて経過した場合に、起動をコールドスタートとしてラベル付けします。7 日間は、ユーザーが最後にアプリを使用した時ではなく、前回のアプリプロセスの開始時から測定されます。
- ウォームスタート: SDK は、新しいアプリプロセスの起動のうち、上記以外のすべてをウォームスタートとして分類します。これには、ユーザーがアプリを強制終了した後、iOS がバックグラウンドでアプリを終了させた後、およびクラッシュ後の起動が含まれます。Apple は、iOS がアプリのコードとフレームワークをメモリから削除した場合 (たとえば、ユーザーがメモリを大量に消費するゲームをプレイした後) も、起動をコールドとみなします。SDK はこれを検出できないため、これらの起動はウォームスタートとしてラベル付けされます。

コールドスタートとウォームスタートのいずれも、iOS 15 以降に導入された iOS 固有の最適化である[プリウォーム][2]の対象となる場合があります。この場合、システムがバックグラウンドでアプリプロセスを事前に準備し、後の起動時間を短縮します。プリウォームは通常、次の場合に発生します。
- デバイスが最近再起動された。
- システムが、ユーザーがまもなくアプリケーションを開くと予測している。
- OS がバックグラウンド最適化ルーチンを実行している。

プリウォームされた起動の場合、SDK はプロセス開始時ではなく、SDK が読み込まれた時点から初期表示までの時間を測定します。プリウォームされた起動時間は他の起動時間と直接比較できないため、起動時間を比較する際は `@vital.is_prewarmed` でフィルタリングします。

## 自動追跡 {% #automated-tracking %}

iOS SDK は、`ApplicationLaunch` ビューの初期表示時間 (TTID) を自動的に測定します。TTID の設定は不要です。TTID は、[iOS プロファイラー][3]を使用してプロファイリングすることもできます。

SDK は、最初のフレームが起動から 60 秒を超えてからレンダリングされた場合、TTID を破棄します。また、バックグラウンド起動の TTID は収集しません。

**注**: macOS では、初期表示時間は、アプリの最初のウィンドウが最初の描画後に表示された時点で終了します。他のウィンドウに覆われている場合でも、メニューバー項目のウィンドウを含め、どのウィンドウも対象になります。最初のウィンドウが表示された後に SDK が開始された場合、SDK はそのウィンドウの次の更新時に TTID を記録するため、可能な限り早期に SDK を初期化します。

macOS の起動はプリウォームされず、すべての起動がユーザー起動としてカウントされます。macOS では TTID プロファイリングは利用できません。

## 手動トラッキング {% #manual-tracking %}

「完全描画」の定義はアプリごとに異なるため、SDK は完全表示時間 (TTFD) を自動的に測定しません。アプリがその状態に達したときに `RUMMonitor.shared().reportAppFullyDisplayed()` を呼び出します: 

```swift
@MainActor
class HomeViewController: UIViewController {
    override func viewDidLoad() {
        super.viewDidLoad()
        Task { await loadData() }
    }

    private func loadData() async {
        let url = URL(string: "https://api.example.com/data")!
        do {
            let (data, _) = try await URLSession.shared.data(from: url)
            updateUI(with: data)
        } catch {
            // Handle the error if needed
        }

        // Mark the app as fully displayed
        RUMMonitor.shared().reportAppFullyDisplayed()
    }
}
```

受信したコンテンツで UI が更新された後、またはエラーが処理された後にのみシグナルを送信してください。最初の呼び出しのみがカウントされ、SDK は起動から 90 秒を超えてから行われた呼び出しを無視します。

{% alert level="danger" %}
完全表示時間が定義されていない場合、iOS SDK は初期表示時間のみを収集します。
{% /alert %}

## アプリケーション起動データの調査{% #explore-application-launch-data %}

### [RUM Summary](RUM サマリー) {% #rum-summary %}

初期表示時間と完全表示時間は、{% ui %}[Mobile Performance](モバイルパフォーマンス){% /ui %}の {% ui %}[RUM Summary]{% /ui %} に表示されます。スタンドアロンの {% ui %}[Mobile Performance Dashboard](モバイルパフォーマンスダッシュボード){% /ui %} にも、初期表示時間と完全表示時間の分布図が含まれています。

{% img src="real_user_monitoring/ios/ios-rum-summary-app-launch.png" alt="[iOS RUM Summary](iOS RUM サマリー)" style="width:90%;" /%}

### バイタルイベント{% #vital-events %}

初期表示時間と完全表示時間は、RUM セッションのバイタルイベントとして表示されます。これらは、`ApplicationLaunch` ビューの後に続く最初のビューにも表示されます。TTID と TTFD は、ユーザーがアプリケーションを起動したとき、またはプリウォームされたアプリを開いたときに、アプリプロセスごとに最大 1 回キャプチャされます。バックグラウンドで実行中のアプリに戻っても TTID や TTFD は生成されません。また、バックグラウンドフェッチなどのために iOS がバックグラウンドで開始するプロセスでも生成されません。

{% img src="real_user_monitoring/ios/ios-app-launch-session.png" alt="iOS セッションサイドパネル" style="width:90%;" /%}

TTID と TTFD は、バイタルイベントタイプに関する以下の属性を使用して、{% ui %}[RUM Sessions Explorer](RUM セッションエクスプローラー){% /ui %}でクエリできます: 
- `@vital.type:app_launch`
- `@vital.name:time_to_initial_display` または `@vital.name:time_to_full_display`

各 TTID および TTFD サイドパネルには、分布の可視化、コールド起動かウォーム起動かの表示、およびイベントウォーターフォールが含まれています。

{% img src="real_user_monitoring/ios/ios-ttid-vital.png" alt="初期表示までの時間（バイタルイベント）" style="width:90%;" /%}

### メトリクス {% #metrics %}

初期表示までの時間および完全表示までの時間は、メトリクスとして以下のように計算されます。
- `rum.measure.app.startup_to_initial_display` (初期表示までの時間を表します)
- `rum.measure.app.startup_to_full_display` (完全表示までの時間を表します)

これらのメトリクスには、正確な監視のために起動タイプを指定する属性が含まれています。
- `@vital.startup_type`
- `@vital.is_prewarmed`

{% alert level="danger" %}
完全表示までの時間が定義されていない場合、`rum.measure.app.startup_to_full_display` メトリクスは計算されません。
{% /alert %}

[1]: https://developer.apple.com/documentation/xcode/reducing-your-app-s-launch-time
[2]: https://developer.apple.com/documentation/uikit/about-the-app-launch-sequence
[3]: /ja/real_user_monitoring/enrich_rum_data/collect_frontend_profiles/?platform=ios

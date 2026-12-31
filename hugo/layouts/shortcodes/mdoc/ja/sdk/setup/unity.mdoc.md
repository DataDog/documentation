<!--
This partial contains setup instructions for the Unity SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

このページでは、Datadog Unity SDK を使用して Unity アプリケーションをインスツルメントする方法を説明します。

Unity SDK は、[Real User Monitoring (RUM)][1]、[Error Tracking][2]、および [Product Analytics][11] をサポートしています。

{% alert level="info" %}
Datadog は、Unity 2022 LTS 以降の iOS、Android、WebGL 向け Unity モニタリングをサポートしています。
{% /alert %}

Datadog は、Unity からのデスクトップ (Windows、Mac、または Linux) やコンソールへのデプロイをサポートしていません。ゲームやアプリケーションがあり、Datadog RUM でそのパフォーマンスを監視したい場合は、[Datadog サポート][3] にチケットを作成します。


## セットアップ {% #setup %}
{% stepper level="h4" %}

{% step title="SDK のインストール" %}
1. [External Dependency Manager for Unity (EDM4U)][4] をインストールします。これは [Open UPM][5] を使用して実行できます。

2. Git URL [https://github.com/DataDog/unity-package][6] から Datadog SDK Unity パッケージを追加します。パッケージの URL は `https://github.com/DataDog/unity-package.git` です。

3. (Android のみ) [Gradle テンプレート][7] を使用するようにプロジェクトを設定し、[{% ui %}Custom Main Template{% /ui %}](カスタムメインテンプレート) と [{% ui %}Custom Gradle Properties Template{% /ui %}](カスタム Gradle プロパティテンプレート) の両方を有効にします。

4. (Android のみ) ビルド時に `Duplicate class` エラーが発生する場合 (Unity 2022.x でよく見られます)、`mainTemplate.gradle` の `dependencies` ブロックに以下のコードを追加します: 

```groovy
constraints {
     implementation("org.jetbrains.kotlin:kotlin-stdlib-jdk8:1.8.0") {
         because("kotlin-stdlib-jdk8 is now a part of kotlin-stdlib")
     }
}
```

#### WebGL {% #webgl %}

1. [Unity][8] が提供する手順に従うか、Datadog の [GitHub リポジトリ][9] にある最小限の変更を加えたバージョンを使用して、カスタム WebGL テンプレートを作成します。

2. 独自の WebGL テンプレートを使用している場合、または新しい WebGL テンプレートを追加した場合は、CDN 経由で配信される Datadog Browser SDK を含めるように変更します。

```html
<script type="text/javascript" src="https://www.datadoghq-browser-agent.com/us1/v6/datadog-logs.js"></script>
<script type="text/javascript" src="https://www.datadoghq-browser-agent.com/us1/v6/datadog-rum-slim.js"></script>
```
{% /step %}

{% step title="Unity で Datadog 設定を構成する" %}

Datadog Unity SDK をインストールした後、Unity UI で Datadog の設定を行う必要があります。[{% ui %}Project Settings{% /ui %}](プロジェクト設定) に移動し、左側の [{% ui %}Datadog{% /ui %}] セクションをクリックします。

以下のパラメータが利用可能です。

| パラメータ | 必須？| 説明 |
| --------- | --------- | ----------- |
| [{% ui %}Enable Datadog{% /ui %}](Datadog を有効にする) | いいえ | Datadog を有効にするかどうか。Datadog を無効にしても、Datadog API が失敗したり、例外をスローしたり、呼び出しから `null` が返されたりすることはありません。SDK が情報を送信するのを停止するだけです。|
| [{% ui %}Output Symbol Files{% /ui %}](シンボルファイルを出力) | いいえ | このオプションは、Datadog Error Tracking の Datadog シンボル化およびファイル/行マッピング機能に使用するシンボルファイルの出力を有効にします。|
| [{% ui %}Perform Native Stack Mapping{% /ui %}](ネイティブスタックマッピングを実行) | いいえ | 非開発ビルドで C# のスタックトレースをネイティブスタックトレースに変換します。これにより、シンボルファイルが Datadog にアップロードされている場合、C# コードへのファイルおよび行のマッピングが可能になります。[Output Symbols](シンボル出力) が無効になっている場合、これはサポートされません。
| [{% ui %}Client Token{% /ui %}](クライアントトークン) | はい | Datadog のウェブサイトでアプリケーション用に作成されたクライアントトークンです。|
| [{% ui %}Env{% /ui %}](環境) | いいえ | アプリケーションの環境名です。デフォルトは `"prod"` です。|
| [{% ui %}Service Name{% /ui %}](サービス名) | いいえ | アプリケーションのサービス名です。設定されていない場合、アプリケーションのパッケージ名またはバンドル名 (例: com.example.android) に自動的に設定されます。|
| [{% ui %}Datadog Site{% /ui %}](Datadog サイト) | はい | データを送信するサイトです。|
| [{% ui %}Batch Size{% /ui %}](バッチサイズ) | はい | Datadog にアップロードするバッチデータの希望サイズを設定します。この値は、SDK によって実行されるリクエストのサイズと数に影響します (バッチサイズが小さいとリクエスト数は増えますが、各リクエストのサイズは小さくなります)。|
| [{% ui %}Upload Frequency{% /ui %}](アップロード頻度) | はい | Datadog へのデータアップロードの希望頻度を設定します。|
| [{% ui %}Batch Processing Level{% /ui %}](バッチ処理レベル) | はい | 1 回の読み取り/アップロードサイクル内で、遅延なしで連続して処理されるバッチの最大数を定義します。|
| [{% ui %}Enable Crash Reporting{% /ui %}](クラッシュレポートを有効にする) | いいえ | RUM SDK でのクラッシュレポートを有効にします。|
| [{% ui %}Forward Unity Logs{% /ui %}](Unity ログの転送) | いいえ | Unity の `Debug.Log` 呼び出しによって生成されたログを Datadog のデフォルトロガーに転送するかどうか。|
| [{% ui %}Remote Log Threshold{% /ui %}](リモートログのしきい値) | はい | デフォルトロガーがログを Datadog に転送するレベル。このレベル未満のログは送信されません。|
| [{% ui %}Enable RUM{% /ui %}](RUM を有効にする) | いいえ | Datadog の Real User Monitoring API からのデータ送信を有効にするかどうか |
| [{% ui %}Enable Automatic Scene Tracking{% /ui %}](自動シーン追跡を有効にする) | いいえ | Unity の `SceneManager` の読み込みをインターセプトして、Datadog が新しいビューを自動的に追跡するかどうか。|
| [{% ui %}RUM Application ID{% /ui %}](RUM アプリケーション ID) | はい (RUM が有効な場合) | Datadog のウェブサイトでアプリケーション用に作成された RUM アプリケーション ID。|
| [{% ui %}Session Sample Rate{% /ui %}](セッションサンプリングレート) | はい | Datadog に送信するセッションの割合。0から100の間。 |
| [{% ui %}Trace Sample Rate{% /ui %}](トレースサンプリングレート) | はい | Datadog に送信する分散トレースの割合。0から100の間。 |
| [{% ui %}Trace Context Injection{% /ui %}](トレースコンテキストの注入) | はい | [{% ui %}All{% /ui %}](すべて) または [{% ui %}Only Sampled{% /ui %}](サンプリングされたもののみ) のリソースリクエストにトレースコンテキストを注入するかどうか。|
| [{% ui %}Track Non-Fatal ANRs{% /ui %}](致命的でない ANR の追跡) | いいえ | (Android のみ) 致命的でない ANR (Application Not Responding) エラーを追跡するかどうか。[{% ui %}SDK Default{% /ui %}](SDK デフォルト) オプションでは、Android 30 以降で致命的な ANR に比べてノイズが多くなりすぎるため、ANR 検出が無効になります。ただし、Android 29 以下では致命的な ANR を報告できないため、致命的でない ANR の報告がデフォルトで有効になっています。|
| [{% ui %}Track Non-Fatal App Hangs{% /ui %}](致命的でないアプリハングの追跡) | いいえ | (iOS のみ) 致命的でないアプリハングを追跡するかどうか。アプリハングは、アプリが一定時間応答しなくなったときに検出されます。指定された [Threshold](しきい値) は、致命的でないアプリハングと見なされるまでにアプリが応答しない状態が続く時間を秒単位で示します。|
| {% ui %}[First Party Hosts](ファーストパーティホスト){% /ui %} | [No](いいえ) | 分散トレーシングを有効にするには、どのホストを「ファーストパーティ」と見なし、どのホストにトレース情報を挿入するかを指定する必要があります。|

[{% ui %}Session Sample Rate{% /ui %}](セッションサンプリングレート) を調整できますが、Datadog では保持するデータ量の制御に [保持フィルター][12] を使用することを推奨しています。
{% /step %}

{% step title="トラッキングの同意の設定 (GDPR への準拠)" %}

データ保護およびプライバシーポリシーを遵守するため、Datadog Unity SDK ではトラッキングの同意値を設定する必要があります。

`trackingConsent`設定には、以下のいずれかの値を指定できます。

  * `TrackingConsent.Pending`: Unity SDK はデータの収集とバッチ処理を開始しますが、Datadog には送信しません。Unity SDK は、バッチ処理されたデータの取り扱いを決定するために、新しいトラッキングの同意値を待機します。
  * `TrackingConsent.Granted`: Unity SDK はデータの収集を開始し、Datadog に送信します。
  * `TrackingConsent.NotGranted`: Unity SDK はデータを一切収集しません。ログは Datadog に送信されません。

Datadog がデータを送信する前に、ユーザーの `Tracking Consent` を確認します。これは初期化中に `TrackingConsent.Pending` に設定され、
Datadog が情報を送信する前に `TrackingConsent.Granted` に設定する必要があります。

```csharp
DatadogSdk.Instance.SetTrackingConsent(TrackingConsent.Granted);
```

{% /step %}

{% step title="データ送信を開始するための RUM の有効化" %}

[{% ui %}Project Settings{% /ui %}](プロジェクト設定) の Datadog セクションで [{% ui %}Enable RUM{% /ui %}](RUM を有効にする) を選択し、[{% ui %}RUM Application ID{% /ui %}](RUM アプリケーション ID) を設定します。次のステップについては、[Datadog RUM モジュールを有効にする][13] を参照します。

{% /step %}

{% /stepper %}

## ログ記録 {% #logging %}

プロジェクト設定でオプションとしきい値を有効にすることで、Unity のデフォルトのデバッグロガーからログをインターセプトして送信できます。

Datadog は、Unity のレベルを Datadog のログレベルに次のようにマッピングします。

| Unity LogType  | Datadog Log Level |
| -------------- | ----------------- |
| Log            |  Info             |
| Error          |  Error            |
| Assert         |  Critical         |
| Warning        |  Warn             |
| Exception      |  Critical         |

このデフォルトロガーにアクセスして、`DatadogSdk.DefaultLogger` プロパティを通じて属性やタグを追加できます。

また、追加のロガーを作成して、しきい値、サービス名、ロガー名をより細かく制御したり、追加の属性を提供したりすることもできます。

```csharp
var logger = DatadogSdk.Instance.CreateLogger(new DatadogLoggingOptions()
{
    NetworkInfoEnabled = true,
    DatadogReportingThreshold = DdLogLevel.Debug,
});
logger.Info("Hello from Unity!");

logger.Debug("Hello with attributes", new()
{
    { "my_attribute", 122 },
    { "second_attribute", "with_value" },
    { "bool_attribute", true },
    {
        "nested_attribute", new Dictionary<string, object>()
        {
            { "internal_attribute", 1.234 },
        }
    },
});
```

## デバイスがオフラインのときのデータ送信 {% #sending-data-when-device-is-offline %}

RUM は、ユーザーのデバイスがオフラインのときでもデータの可用性を確保するのに役立ちます。ネットワーク環境が悪い場合やデバイスのバッテリー残量が少なすぎる場合、すべての RUM イベントはまずローカルデバイスにバッチ単位で保存されます。

各バッチはインテーク仕様に従います。Datadog SDK がエンドユーザーのエクスペリエンスに影響を与えないように、ネットワークが利用可能になり、バッテリー残量が十分になるとすぐに送信されます。アプリケーションがフォアグラウンドにあるときにネットワークが利用できない場合、またはデータのアップロードが失敗した場合、バッチは正常に送信されるまで保持されます。

つまり、ユーザーがオフライン中にアプリケーションを開いたとしても、データが失われることはありません。SDK がディスク容量を過度に使用しないように、ディスク上のデータは古くなると自動的に破棄されます。

[1]: /ja/real_user_monitoring/
[2]: /ja/error_tracking/frontend/mobile/unity/
[3]: /ja/help/
[4]: https://github.com/googlesamples/unity-jar-resolver
[5]: https://openupm.com/packages/com.google.external-dependency-manager/
[6]: https://github.com/DataDog/unity-package
[7]: https://docs.unity3d.com/Manual/gradle-templates.html
[8]: https://docs.unity3d.com/2022.3/Documentation/Manual/webgl-templates.html
[9]: https://github.com/DataDog/dd-sdk-unity/tree/develop/samples/Datadog%20Sample/Assets/WebGLTemplates
[11]: /ja/product_analytics/
[12]: /ja/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[13]: /ja/real_user_monitoring/setup/enable_rum/?platform=unity

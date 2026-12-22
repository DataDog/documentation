<!--
This partial contains advanced configuration instructions for the React Native SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

まだ SDK をセットアップしていない場合は、[アプリ内セットアップ手順][1]に従うか、[React Native RUM セットアップドキュメント][2]を参照します。

## Jest テスト {% #jest-testing %}

`'@datadog/mobile-react-native'` を使用してアプリをテストする場合、テスト環境にはネイティブモジュールが存在しないため、追加の手順が必要になることがあります。

Datadog は `'@datadog/mobile-react-native'` パッケージ用のモックを提供しています。[Jest][3] で使用するには、Jest セットアップファイルに以下を追加します。

```javascript
jest.mock('@datadog/mobile-react-native', () => {
  return require('@datadog/mobile-react-native/jest')
});
```

`DatadogProvider` コンポーネントで SDK を初期化すると、テストでのインタラクション、エラー、リソースの自動追跡が無効になります。

すべての SDK メソッドは `jest.fn()` によってモックされるため、Datadog SDK メソッドが呼び出されたことをアサートできます。

```javascript
import { DdLogs } from '@datadog/mobile-react-native';

describe('App', () => {
    it('calls DdLogs.debug on mount', () => {
        renderer.create(<App />);
        expect(DdLogs.debug).toHaveBeenCalledWith('app started');
    });
});
```

Jest 以外のテストランナーを使用する場合は、そのテストランナー用のモックを作成する必要があります。

## 初期化パラメータ{% #initialization-parameters %}

SDK を初期化する際、設定で以下のパラメータを指定できます。

### コア設定{% #core-configuration %}

`clientToken`
: 必須  
**型**: 文字列  
[Datadog クライアントトークン][4]。

`env`
: 必須  
**型**: 文字列  
アプリケーションの環境。例: : prod、pre-prod、staging。[タグ構文の要件][5]に従います。

`rumConfiguration`
: 任意  
**型**: `RumConfiguration` 
Datadog RUM の設定。RUM は **デフォルトで無効**になっています。[RUM 設定][21]を参照してください。

`logsConfiguration`
: 任意  
**デフォルト**: `undefined` 
**型**: `LogsConfiguration` 
Datadog Logs の設定。Logs は **デフォルトで無効**になっています。: 有効にするには空の設定 `{}` を使用します。[Logs 設定][22]を参照してください。

`traceConfiguration`
: 任意  
**型**: `TraceConfiguration` 
Datadog Trace の設定。Trace は **デフォルトで無効**になっています。: 有効にするには空の設定 `{}` を使用します。[Trace 設定][23]を参照してください。

`site`
: 任意  
**型**: 文字列  
**デフォルト**: `US1` 
[組織の Datadog サイトパラメータ][6]。

`service`
: 任意  
**型**: 文字列  
アプリケーションのサービス名です。[タグ構文の要件][5]に従います。

`verbosity`
: 任意  
**型**: SdkVerbosity  
**デフォルト**: `undefined` 
内部 SDK ログの冗長性レベルです。SDK の実装をデバッグするには `SdkVerbosity.DEBUG` に設定します。

`version`
: 任意  
**型**: 文字列  
アプリケーションのバージョンです。たとえば : 1.2.3、6c44da20、2020.02.13 です。[タグ構文の要件][5]に従います。

`versionSuffix`
: 任意  
**型**: 文字列  
アプリの報告されるバージョンにサフィックスを追加します。使用可能な文字は英数字と`_`、`-`、`:`、`.`、`/`です。その他の特殊文字はアンダースコアに変換されます。ダッシュ (`-`) がバージョンとサフィックスの間に自動的に追加されます。[タグ構文の要件][5]に従います。

`proxyConfig`
: 任意  
**型**: ProxyConfiguration  
任意の[プロキシ設定][9]です。

`uploadFrequency`
: 任意  
**型**: UploadFrequency  
**デフォルト**: `UploadFrequency.AVERAGE` 
データバッチをアップロードする際の優先頻度を設定します。

`batchSize`
: 任意  
**型**: BatchSize  
**デフォルト**: `BatchSize.MEDIUM` 
Datadog サーバーにアップロードする前にデータをバッチ処理する際の Datadog SDK ポリシーを定義します。バッチサイズを小さくするとネットワークリクエストのサイズは小さくなりますが回数は増え、大きくするとネットワークリクエストのサイズは大きくなりますが回数は減ります。

### RUM 設定{% #rum-configuration-react-native %}

`applicationId`
: **必須** 
**型**: 文字列  
RUM アプリケーション ID です。

`trackInteractions`
: 任意  
**型**: ブール値  
**デフォルト**: `false`  
ユーザーアクションの自動収集を有効にします。

`trackResources`
: 任意  
**型**: ブール値  
**デフォルト**: `false`  
リソースイベントの収集を有効にします。

`trackErrors`
: 任意  
**型**: ブール値  
**デフォルト**: `false`  
React Native のクラッシュの収集を有効にします。

`trackFrustrations`
: 任意  
**型**: ブール値  
**デフォルト**: `true`  
[ユーザーの不満の自動収集][7]を有効にします。エラータップのみがサポートされています。`trackInteractions: true` が有効であることを前提とします。

`sessionSampleRate`
: 任意  
**型**: 数値  
**デフォルト**: `100` 
追跡するセッションの割合: `100`で全セッション、`0`で追跡なし。追跡されたセッションのみが RUM イベントを送信します。詳細については、[セッションの管理][28]を参照してください。

`resourceTraceSampleRate`
: 任意  
**型**: 数値  
**デフォルト**: `100` 
トレースするリクエストの割合: `100`で全リクエスト、`0`でトレースなし。詳細については、[RUM とトレースの接続][8]を参照してください。

`nativeCrashReportEnabled`
: 任意  
**型**: ブール値  
**デフォルト**: `false`  
ネイティブプラットフォーム (iOS、Android) のクラッシュレポートを有効にします。

`nativeLongTaskThresholdMs`
: 任意  
**型**: Number | false  
**デフォルト**: `200` 
ネイティブの長時間タスクを報告するためのしきい値（ミリ秒単位）です。`0`または`false`に設定すると、ネイティブの長時間タスクの報告が無効になります。`100`未満の値は`100`に引き上げられます。`5000`を超える値は`5000`に引き下げられます。

`nativeViewTracking`
: 任意  
**型**: ブール値  
**デフォルト**: `false` 
ネイティブビューの追跡を有効にします。ネイティブビューに依存するカスタムナビゲーションシステムを使用している場合は、`true` に設定します。

`nativeInteractionTracking`
: 任意  
**型**: ブール値  
**デフォルト**: `false` 
ネイティブインタラクションの追跡を有効にします。ネイティブ画面上のインタラクションを追跡する場合は、`true` に設定します。

`firstPartyHosts`
: 任意  
**型**: リスト  
**デフォルト**: `[]` 
トレースを有効にするバックエンドホストのリストです。詳細については、[RUM とトレースの接続][8]を参照してください。

`telemetrySampleRate`
: 任意  
**型**: 数値  
**デフォルト**: `20` 
SDK の実行に関するテレメトリデータ(エラーやデバッグログなど)は、潜在的な問題を検出し解決するために Datadog に送信されます。テレメトリ収集をオプトアウトするには、このオプションを `0` に設定します。

`longTaskThresholdMs`
: 任意  
**型**: Number | false  
**デフォルト**: `0` 
JavaScript のロングタスクを報告するためのしきい値(ミリ秒単位)。これを `0` または `false` に設定すると、JavaScript のロングタスク報告が無効になります。`100` 未満の値は `100` に引き上げられます。`5000` を超える値は `5000` に引き下げられます。

`vitalsUpdateFrequency`
: 任意  
**型**: VitalsUpdateFrequency  
**デフォルト**: `VitalsUpdateFrequency.AVERAGE` 
モバイルバイタルを収集する際の優先頻度を設定します。

`trackBackgroundEvents`
: 任意  
**型**: Boolean  
**デフォルト**: `false` 
RUM View がアクティブでない場合の RUM イベントの追跡を有効にします。デフォルトでは、バックグラウンドイベントは追跡されません。この機能を有効にすると、追跡されるセッション数が増加し、料金に影響する可能性があります。

`useAccessibilityLabel`
: 任意  
**型**: Boolean  
**デフォルト**: `true` 
アクセシビリティラベルを使用して RUM アクションに名前を付けるかどうかを決定します(デフォルトは true です)。

`trackNonFatalAnrs`
: 任意  
**型**: Boolean  
**デフォルト**: Android 29 以下では `true`、Android 30 以上では `false`。 
Android で致命的ではない ANR の追跡を有効にします。デフォルトでは、Android 30 以上で致命的ではない ANR を報告すると、致命的な ANR に対するノイズが多すぎるため、報告は無効になっています。ただし、Android 29 以下では致命的な ANR を報告できないため、致命的ではない ANR の報告がデフォルトで有効になっています。

`trackWatchdogTerminations`
: 任意  
**型**: Boolean  
**デフォルト**: `false` 
iOS でウォッチドッグによるアプリケーション終了を SDK が追跡するかどうかを決定します。

`trackMemoryWarnings`
: 任意  
**型**: Boolean  
**デフォルト**: `true` 
iOS でメモリ警告を RUM イベントとして追跡できるようにします。有効にすると、アプリがオペレーティングシステムからメモリ警告を受け取るたびに、SDK は自動的に RUM イベントを記録します。

`appHangThreshold`
: 任意  
**型**: Number  
**デフォルト**: `undefined` 
iOS における致命的ではないアプリハングのしきい値(秒単位)。アプリハングは、アプリケーションが長時間応答しなくなったときに発生する iOS 固有のエラーです。デフォルトではアプリハングの報告は無効になっていますが、このパラメータを使用して有効にし、独自のしきい値を設定することで、指定した期間を超えて続くアプリハングを監視できます。`appHangThreshold` パラメータに、アプリハングを報告する最短の継続時間を設定します。例えば、0.25 と入力すると、250 ms 以上続くハングが報告されます。この値の設定方法について詳しくは、[アプリハングのしきい値の設定][20]を参照します。

`initialResourceThreshold`
: 任意  
**型**: Number  
**デフォルト**: `0.1` (秒)  
ビューの開始後、Time to Network-Settled (TNS) の計算にリソースを含める期間。TNS は、指定されたしきい値(秒単位)以内に開始されたすべてのリソースを使用して計算されます。

`errorEventMapper`
: 任意  
**型**: `ErrorEventMapper`  
**デフォルト**: `null` 
Datadog に送信する前に RUM エラーイベントの属性を変更するためのカスタム関数です。

`actionEventMapper`
: 任意  
**型**: `ActionEventMapper`  
**デフォルト**: `null` 
Datadog に送信する前に RUM アクションイベントの属性を変更するためのカスタム関数です。

`resourceEventMapper`
: 任意  
**型**: `ResourceEventMapper`  
**デフォルト**: `null` 
Datadog に送信する前に RUM リソースイベントの属性を変更するためのカスタム関数です。

`customEndpoint`
: 任意  
**型**: String  
**デフォルト**: `undefined` 
RUM の送信先となるカスタムサーバーを設定します。

### ログ設定 {% #logs-configuration %}

`bundleLogsWithRum`
: 任意  
**型**: Boolean  
**デフォルト**: `true` 
RUM とログの相関付けを有効にします(デフォルトは true です)。

`bundleLogsWithTraces`
: 任意  
**型**: Boolean  
**デフォルト**: `true` 
トレースとログの相関付けを有効にします。

`logEventMapper`
: 任意  
**型**: `LogEventMapper`  
**デフォルト**: `null` 
Datadog に送信する前にログイベントの属性を変更するためのカスタム関数です。

`customEndpoint`
: 任意  
**型**: String  
**デフォルト**: `undefined` 
ログ用のターゲットカスタムサーバーを設定します。

### トレース設定 {% #trace-configuration %}

`customEndpoint`
: 任意  
**型**: String  
**デフォルト**: `undefined` 
トレース用のターゲットカスタムサーバーを設定します。

## 手動インスツルメンテーション {% #manual-instrumentation %}

自動インスツルメンテーションがニーズに合わない場合は、ログとスパンを手動で送信できます。ビュー、アクション、エラー、リソースを手動で追跡するには、[ナビゲーションの追跡][26]、[ユーザー操作の追跡][27]、[エラーの追跡][29]、[ネットワークリクエストの追跡][24]のページを参照します。

### ログの送信 {% #send-logs %}

コードをインスツルメントしてログを送信する場合、デバッグ、情報、警告、エラーの詳細を含めることができます: 

```javascript
DdLogs.debug('Lorem ipsum dolor sit amet…', {});
DdLogs.info('Lorem ipsum dolor sit amet…', {});
DdLogs.warn('Lorem ipsum dolor sit amet…', {});
DdLogs.error('Lorem ipsum dolor sit amet…', {});
```

### スパンの手動送信 {% #manually-send-spans %}

スパンを手動で送信できます:

```javascript
const spanId = await DdTrace.startSpan('foo', { custom: 42 }, Date.now());
//...
DdTrace.finishSpan(spanId, { custom: 21 }, Date.now());
```

## 非同期での初期化 {% #initializing-asynchronously %}

アプリの起動時に多くのアニメーションがある場合、これらのアニメーション中にコードを実行すると、一部のデバイスではアニメーションが遅延する可能性があります。Datadog React Native SDK for RUM の実行を、現在のすべてのアニメーションが開始するまで遅らせるには、設定で `initializationMode` を `InitializationMode.ASYNC` に設定します:

```js
import {
    DatadogProvider,
    DatadogProviderConfiguration,
    InitializationMode,
    RumConfiguration
} from '@datadog/mobile-react-native';

const datadogConfiguration = new DatadogProviderConfiguration(
    '<CLIENT_TOKEN>',
    '<ENVIRONMENT_NAME>',
    initializationMode: InitializationMode.ASYNC,
    rumConfiguration: {
        applicationId: '<APPLICATION_ID>'
    }
);

export default function App() {
    return (
        <DatadogProvider configuration={datadogConfiguration}>
            <Navigation />
        </DatadogProvider>
    );
}
```

SDK を非同期で初期化する場合、SDK は React Native の [requestIdleCallback][16] を使用し、すべてのアニメーションと UI のレンダリングが落ち着いた後に初期化コードを実行します。

`requestIdleCallback` が利用できない場合、SDK は React Native の [InteractionManager.runAfterInteractions][17] を使用して初期化を遅延させます。

RUM SDK とのすべてのインタラクション(ビューの追跡、アクション、リソースのトレースなど)は引き続き記録され、最大 100 イベントのキューに保持されます。

ログは記録されず、実際の初期化の前に `DdLogs` メソッドを呼び出すと、ログ記録が正常に機能しなくなる可能性があります。

Datadog の非同期初期化の設定で問題が発生した場合は、[サンプルアプリケーション][18]を参照します。

## 初期化の遅延 {% #delaying-the-initialization %}

SDK の初期化を遅らせたい場合があります。例えば、ユーザーの役割に応じて異なる設定を使用する場合や、自分のサーバーの 1 つから設定を取得する場合です。

その場合、最初からアプリを自動計測し(ユーザー操作、XHR (XMLHttpRequest) リソース、エラーを自動収集します)、SDK (ソフトウェア開発キット) を初期化する前に、RUM (リアルユーザーモニタリング) イベントとスパンイベントを最大 100 件記録できます。

```js
import {
    DatadogProvider,
    DatadogProviderConfiguration,
    PropagatorType
} from '@datadog/mobile-react-native';

const datadogAutoInstrumentation = {
    rumConfiguration: {
        resourceTraceSampleRate: 100,
        trackErrors: true,
        trackInteractions: true,
        trackResources: true,
        firstPartyHosts: [
            {
                match: 'example.com',
                propagatorTypes: [
                    PropagatorType.DATADOG,
                    PropagatorType.TRACECONTEXT
                ]
            }
        ],
    }
};

const initializeApp = async () => {
    const configuration = await fetchDatadogConfiguration(); // Fetches the configuration from one of your servers
    await DatadogProvider.initialize(configuration);
};

export default function App() {
    useEffect(() => initializeApp(), []);

    return (
        <DatadogProvider configuration={datadogAutoInstrumentation}>
            <Navigation />
        </DatadogProvider>
    );
}
```

設定には以下のキーがあります: 

```js
import { ProxyConfiguration, SdkVerbosity, TrackingConsent } from '@datadog/mobile-react-native';

const configuration = {
    clientToken: '<CLIENT_TOKEN>',
    env: '<ENVIRONMENT_NAME>',
    service: 'com.myapp', // Optional: set the reported service name. Default = package name / bundleIdentifier of your Android / iOS app respectively
    version: '1.0.0', // Optional: see overriding the reported version in the documentation. Default = VersionName / Version of your Android / iOS app respectively
    versionSuffix: 'codepush.v3', // Optional: see overriding the reported version in the documentation. Default = undefined
    trackingConsent: TrackingConsent.GRANTED, // Optional: disable collection if user has not granted consent for tracking. Default = TrackingConsent.GRANTED
    verbosity: SdkVerbosity.WARN, // Optional: let the SDK print internal logs (above or equal to the provided level). Default = undefined (no logs)
    proxyConfiguration: new ProxyConfiguration() // Optional: send requests through a proxy. Default = undefined,
    site: 'US1', // Optional: specify Datadog site. Default = 'US1'
    rumConfiguration: {
        applicationId: '<RUM_APPLICATION_ID>',
        sessionSampleRate: 80, // Optional: sample RUM sessions (here, 80% of session will be sent to Datadog). Default = 100%
        nativeViewTracking: true, // Optional: enables tracking of native views. Default = false
        nativeCrashReportEnabled: true, // Optional: enable native crash reports. Default = false
    }
};
```

## RUM データのエンリッチ {% #enrich-rum-data %}

グローバル属性の追加、ユーザーやアカウントの追跡、イベントの変更や破棄については、[RUM データのエンリッチ][30]を参照してください。

[1]: https://app.datadoghq.com/rum/application/create
[2]: /ja/real_user_monitoring/setup/install/?platform=react_native
[3]: https://jestjs.io/
[4]: /ja/account_management/api-app-keys/#client-tokens
[5]: /ja/getting_started/tagging/#define-tags
[6]: /ja/getting_started/site/
[7]: /ja/real_user_monitoring/setup/enable_rum/track_frustration_signals/?platform=browser
[8]: /ja/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=react_native
[9]: /ja/real_user_monitoring/guide/proxy-mobile-rum-data/
[16]: https://reactnative.dev/docs/global-requestIdleCallback
[17]: https://reactnative.dev/docs/interactionmanager#runafterinteractions
[18]: https://github.com/DataDog/dd-sdk-reactnative-examples/tree/main/rum-react-navigation-async
[20]: /ja/error_tracking/frontend/mobile/ios/?tab=cocoapods#step-5---add-app-hang-reporting
[21]: #rum-configuration-react-native
[22]: #logs-configuration
[23]: #trace-configuration
[24]: /ja/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=react_native
[26]: /ja/real_user_monitoring/setup/enable_rum/track_navigation/?platform=react_native
[27]: /ja/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=react_native
[28]: /ja/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=react_native
[29]: /ja/real_user_monitoring/setup/enable_rum/track_errors/?platform=react_native
[30]: /ja/real_user_monitoring/enrich_rum_data/

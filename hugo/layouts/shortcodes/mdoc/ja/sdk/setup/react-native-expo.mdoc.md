<!--
Expo setup instructions.
-->

{% stepper %}

{% step title="依存関係を追加する" %}
RUM React Native SDK は、Expo および Expo Go をサポートしています。使用するには、`expo-datadog` と `@datadog/mobile-react-native` をインストールします。

`expo-datadog`SDK 45 以降の Expo をサポートしており、プラグインのバージョンは Expo のバージョンに対応しています。例えば、Expo SDK 45 を使用している場合は、`expo-datadog` のバージョン `45.x.x` を使用します。Datadog は、**Expo SDK 45** を最低バージョンとして使用することを推奨していますが、それ以前のバージョンでは手動の手順が必要になる場合があります。

npm でインストールするには、以下を実行します。

```shell
npm install expo-datadog @datadog/mobile-react-native
```

Yarn でインストールするには、以下を実行します。

```shell
yarn add expo-datadog @datadog/mobile-react-native
```

{% /step %}

{% step title="SDK を初期化する" %}

初期化ファイルに以下のコードスニペットを追加します。

```javascript
import {
    SdkVerbosity,
    DatadogProvider,
    DatadogProviderConfiguration,
    PropagatorType,
    TrackingConsent
} from 'expo-datadog';

const config = new DatadogProviderConfiguration(
    '<CLIENT_TOKEN>',
    '<ENVIRONMENT_NAME>',
    TrackingConsent.GRANTED,
    {
        // Optional: Configure the Datadog Site to target. Default is 'US1'.
        site: 'US1',
        // Optional: Set the reported service name (by default, it uses the package name or bundleIdentifier of your Android or iOS app respectively)
        service: 'com.example.reactnative',
        // Optional: Let the SDK print internal logs above or equal to the provided level. Default is undefined (meaning no logs)
        verbosity: SdkVerbosity.WARN,
        // Enable RUM
        rumConfiguration: {
            // Required: RUM Application ID
            applicationId: '<APPLICATION_ID>',
            // Track user interactions (set to false if using Error Tracking only)
            trackInteractions: true,
            // Track XHR resources (set to false if using Error Tracking only)
            trackResources: true,
            // Track errors
            trackErrors: true,
            // Optional: Session sample rate. Default is 100 (all sessions).
            sessionSampleRate: 100,
            // Optional: Enable or disable native crash reports.
            nativeCrashReportEnabled: true,
            // Optional: Sample tracing integrations for network calls between your app and your backend
            // (in this example, 80% of calls to your instrumented backend are linked from the RUM view to
            // the APM view. Default is 100%).
            // You need to specify the hosts of your backends to enable tracing with these backends
            resourceTraceSampleRate: 80,
            firstPartyHosts: [
                {
                    match: 'example.com',
                    propagatorTypes: [
                        PropagatorType.DATADOG,
                        PropagatorType.TRACECONTEXT
                    ]
                }
            ]
        },
        // Enable Logs with default configuration
        logsConfiguration: {},
        // Enable Trace with default configuration
        traceConfiguration: {}
    }
);

// Wrap the content of your App component in a DatadogProvider component, passing it your configuration:
export default function App() {
    return (
        <DatadogProvider configuration={config}>
            <Navigation />
        </DatadogProvider>
    );
}

// Once the Datadog React Native SDK for RUM is initialized, you need to setup view tracking to be able to see data in a dashboard
```

`sessionSampleRate` パラメータでセッションのサンプルレートを調整できますが、Datadog は保持するデータ量を制御するために [リテンションフィルタ](/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/) を使用することを推奨しています。詳細については、[セッションの管理](/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=react_native) を参照します。

{% /step %}

{% step title="トラッキング同意の設定 (GDPR 準拠)" %}

GDPR 規制に準拠するため、React Native SDK では初期化時にトラッキング同意の値が必要です。

`trackingConsent`設定には、以下のいずれかの値を指定できます。

1. `.PENDING`: React Native SDK はデータの収集とバッチ処理を開始しますが、Datadog には送信しません。React Native SDK は、バッチ処理されたデータの取り扱いを決定するために、新しいトラッキング同意の値を待機します。
2. `.GRANTED`: React Native SDK はデータの収集を開始し、Datadog に送信します。
3. `.NOTGRANTED`: React Native SDK はデータを一切収集しません。ログ、トレース、RUM イベントは Datadog に送信されません。

React Native SDK の初期化後にトラッキング同意の値を変更するには、`DdSdkReactNative.setTrackingConsent` を呼び出します。React Native SDK は、新しい値に応じて動作を変更します。

```javascript
import { DdSdkReactNative, TrackingConsent } from 'expo-datadog';

DdSdkReactNative.setTrackingConsent(TrackingConsent.GRANTED);
```

例えば、現在のトラッキング同意が `.PENDING` の場合: 

- 値を `.GRANTED` に変更すると、React Native SDK は現在および将来のすべてのデータを Datadog に送信します。
- 値を `.NOTGRANTED` に変更すると、React Native SDK は現在のすべてのデータを消去し、将来のデータも収集しません。

{% /step %}

{% step title="RUM を有効にしてデータの送信を開始する" %}

RUM は、SDK の設定に `rumConfiguration` を渡すと有効になります。ビュー、ユーザーインタラクション、ネットワークリクエストなど、RUM が収集する内容を設定するには、[Datadog RUM モジュールの有効化](/real_user_monitoring/setup/enable_rum/?platform=react_native) に進みます。

{% /step %}
{% /stepper %}

## CodePush 統合 (オプション) {% #codepush-integration-optional %}

[CodePush][1] を使用してアップデートをデプロイしている場合は、追加の設定手順について [CodePush セットアップドキュメント][2] を参照します。

## デバイスがオフラインの時のデータ送信{% #sending-data-when-device-is-offline %}

React Native SDK は、ユーザーのデバイスがオフラインの時でもデータを利用できるようにします。ネットワーク環境が悪い場合やデバイスのバッテリー残量が少ない場合、すべてのイベントはまずローカルデバイスにバッチとして保存されます。ネットワークが利用可能になり、バッテリー残量が十分になると送信されるため、React Native SDK がエンドユーザーの体験に影響を与えることはありません。アプリケーションがフォアグラウンドで実行されている時にネットワークが利用できない場合や、データのアップロードが失敗した場合は、正常に送信できるまでバッチが保持されます。

つまり、ユーザーがオフライン中にアプリケーションを開いたとしても、データが失われることはありません。

**注**: ディスク上のデータは、React Native SDK がディスク容量を過度に使用しないよう、古くなりすぎると自動的に削除されます。

[1]: https://docs.microsoft.com/en-us/appcenter/distribution/codepush/
[2]: /ja/real_user_monitoring/application_monitoring/react_native/setup/codepush

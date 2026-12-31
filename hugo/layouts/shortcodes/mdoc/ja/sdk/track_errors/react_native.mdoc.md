## エラーの自動報告 {% #automated-error-reporting %}

JavaScript のクラッシュやエラーを報告するには、RUM 設定で `trackErrors` を `true` に設定します。ネイティブの iOS または Android コードに起因するクラッシュも報告するには、`nativeCrashReportEnabled` を `true` に設定します:

```javascript
const config = new DatadogProviderConfiguration(
    '<CLIENT_TOKEN>',
    '<ENVIRONMENT_NAME>',
    TrackingConsent.GRANTED,
    {
        rumConfiguration: {
            applicationId: '<APPLICATION_ID>',
            trackInteractions: true,
            trackResources: true,
            trackErrors: true, // Enable JavaScript Crash Reporting
            nativeCrashReportEnabled: true, // Optional: Enable Native Crash Reporting
        },
        logsConfiguration: {},
        traceConfiguration: {}
    }
);
```

## カスタムエラーの追跡 {% #track-custom-errors %}

RUM エラーを手動で追跡できます:

```javascript
DdRum.addError('<message>', ErrorSource.SOURCE, '<stacktrace>', {}, Date.now());
```

エラーに対して収集される属性については、[収集されるデータ][1] を参照してください。

## デバッグシンボルのアップロードによる難読化を解除したスタックトレースの取得 {% #upload-debug-symbols-to-get-deobfuscated-stack-traces %}

リリースビルドのコードは縮小化されています。エラーを実際のコードに関連付けるには、以下のシンボリケーションファイルをアップロードします:

-   iOS JavaScript バンドル用の JavaScript ソースマップ
-   Android JavaScript バンドル用の JavaScript ソースマップ
-   iOS ネイティブコード用の dSYM ファイル
-   Android ネイティブコードでコードの難読化を有効にしている場合の Proguard マッピングファイル

Datadog は、`debug_id` を使用してスタックトレースとソースマップを照合します。 が利用できない場合、Datadog は `service`、`version`、`bundle_name`、および `platform` フィールドを組み合わせて使用し、`build_number` が最も高いソースマップを選択します。

### React Native {% #react-native %}

1. シンボリケーションファイルを自動的に送信するようにプロジェクトを設定するには、ウィザードを実行します。オプションについては、ウィザードの [ドキュメント][2] を参照してください。

   ```shell
   npx datadog-react-native-wizard
   ```

2. Datadog Metro Plugin を `metro.config.js` に追加します。`@datadog/mobile-react-native@2.10.0` および `@datadog/datadog-ci@v3.13.0` 以降、プラグインは正確なシンボリケーションのために、一意の Debug ID をアプリケーションバンドルとソースマップに付与します:

   ```js
   const {getDefaultConfig, mergeConfig} = require('@react-native/metro-config');
   const {withDatadogMetroConfig} = require('@datadog/mobile-react-native/metro');

   // Your configuration
   const config = mergeConfig(getDefaultConfig(__dirname), {});

   module.exports = withDatadogMetroConfig(config);
   ```

   Metro プラグインの代わりに、[`datadog-ci react-native inject-debug-id`][3] コマンドを使用します。

### Expo {% #expo %}

1. `app.json` ファイル内のプラグインに `expo-datadog` を追加します。このプラグインは、EAS ビルドのたびに dSYM、ソースマップ、および Proguard マッピングファイルをアップロードします:

   ```json
   {
       "expo": {
           "plugins": ["expo-datadog"]
       }
   }
   ```

2. `@datadog/datadog-ci` を開発依存関係として追加します。このパッケージには、アップロードスクリプトが含まれています:

   ```shell
   npm install @datadog/datadog-ci --save-dev
   ```

3. `eas secret:create` を実行して `DATADOG_API_KEY` を Datadog API キーに設定し、`DATADOG_SITE` を Datadog サイトのホスト (例: `datadoghq.com`) に設定します。

4. `metro.config.js` に Datadog Metro Plugin を追加します:

   ```js
   const { getDatadogExpoConfig } = require("@datadog/mobile-react-native/metro");
   const config = getDatadogExpoConfig(__dirname);
   module.exports = config;
   ```

[EAS update][4] を公開する際は、`datadog-ci react-native upload` を使用して各プラットフォームの `dist` フォルダに生成されたソースマップをアップロードします:

```shell
npx datadog-ci react-native upload \
  --platform [ios OR android] \
  --service com.example.service \
  --bundle [BUNDLE_FILE] \
  --sourcemap [SOURCEMAP_FILE] \
  --release-version [YOUR_RELEASE_VERSION] \
  --build-version [YOUR_BUILD_VERSION]
```

ソースマップおよびマッピングファイルは、それぞれ 800 MB までです。dSYM ファイルは、非圧縮時にそれぞれ 2 GB までで、アップロードする zip ファイルは 800 MB までです。アップロードオプション、カスタムリリースバージョン、ウィザードの代替となる手動設定については、[React Native のクラッシュレポートとエラー追跡][5] および [Expo のクラッシュレポートとエラー追跡][6] を参照してください。アップロードされたシンボルを表示するには、[RUM Debug Symbols](RUM デバッグシンボル) ページを参照してください。

[1]: /ja/real_user_monitoring/setup/data_collected/?platform=react_native
[2]: https://github.com/DataDog/datadog-react-native-wizard
[3]: https://github.com/DataDog/datadog-ci/blob/master/packages/datadog-ci/src/commands/react-native/README.md#inject-debug-id
[4]: https://docs.expo.dev/eas-update/introduction/
[5]: /ja/error_tracking/frontend/mobile/reactnative/
[6]: /ja/error_tracking/frontend/mobile/expo/
[7]: https://app.datadoghq.com/source-code/setup/rum

---
code_lang: reactnative
code_lang_weight: 60
description: React Native プロジェクトの Error Tracking を設定します。
further_reading:
- link: https://github.com/DataDog/dd-sdk-reactnative
  tag: ソースコード
  text: dd-sdk-reactnative ソースコード
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/
  tag: ドキュメント
  text: Error Tracking について学ぶ
- link: https://www.datadoghq.com/blog/rum-now-offers-react-native-crash-reporting-and-error-tracking/
  tag: ブログ
  text: Datadog による React Native Crash Reporting と Error Tracking の提供開始
title: React Native Crash Reporting と Error Tracking
type: multi-code-lang
---
## 概要 {#overview}

React Native Crash Reporting と Error Tracking を有効にすると、Real User Monitoring で包括的なクラッシュレポートとエラーの傾向を確認できます。この機能を使用すると、以下にアクセスできます。

-   集計された React Native のクラッシュダッシュボードと属性
-   シンボル化された React Native (JavaScript およびネイティブの iOS または Android) のクラッシュレポート
-   React Native Error Tracking による傾向分析

スタックトレースをシンボル化するには、ソースマップとネイティブのデバッグシンボルを Datadog に手動でアップロードします。

クラッシュレポートは [{{< ui >}}Error Tracking{{< /ui >}}][1] に表示されます。

## 設定 {#setup}

React Native SDK をまだ設定していない場合は、[アプリ内の設定手順][2]に従うか、[React Native の設定ドキュメント][3]を参照します。

### Crash Reporting の追加 {#add-crash-reporting}

初期化スニペットを更新して、ネイティブの JavaScript クラッシュレポートを有効にします。

```javascript
const config = new DatadogProviderConfiguration(
    '<CLIENT_TOKEN>',
    '<ENVIRONMENT_NAME>',
    {
        rumConfiguration: {
            applicationId: '<APPLICATION_ID>',
            trackInteractions: true,
            trackResources: true,
            trackErrors: true, // <-- Enable JavaScript Crash Reporting
            nativeCrashReportEnabled: true, // Optional: Enable Native Crash Reporting
        },
        logsConfiguration: {},
        traceConfiguration: {}
    }
);
```

## 難読化が解除されたスタックトレースの取得 {#get-deobfuscated-stack-traces}

デバッグシンボルはスタックトレースの難読化を解除するために使用され、エラーのデバッグに役立ちます。生成される一意のビルド ID を使用して、Datadog はスタックトレースと対応するデバッグシンボルを自動的に照合します。デバッグシンボルのアップロード時期 (プリプロダクションビルド時かプロダクションビルド時か) に関係なく、Datadog で報告されたクラッシュやエラーを確認する際には、効率的な QA プロセスに必要な正しい情報を利用できます。

React Native アプリケーションの場合、スタックトレースとソースマップの照合は `debug_id` に依存します。利用できない場合は、`service`、`version`、`bundle_name`、および `platform` フィールドの組み合わせに依存します。これらのフィールドと一致するソースマップの中から、Datadog は `build_number` の値が最も高いものを使用します。

アプリケーションのサイズを小さくするために、リリース用にビルドする際、コードは最小化されます。エラーを実際のコードにリンクするには、以下のシンボル化ファイルをアップロードする必要があります。

-   iOS の JavaScript バンドル用の JavaScript ソースマップ
-   Android の JavaScript バンドル用の JavaScript ソースマップ
-   iOS のネイティブコード用の dSYMs
-   Android のネイティブコードでコード難読化を有効にしている場合の Proguard マッピングファイル

シンボル化ファイルを自動的に送信するようにプロジェクトを設定するには、`npx datadog-react-native-wizard` を実行します。

オプションについては、ウィザードの[公式ドキュメント][13]を参照してください。

### Datadog Metro 設定の使用 {#use-datadog-metro-configuration}

`@datadog/mobile-react-native@2.10.0` および `@datadog/datadog-ci@v3.13.0` 以降、SDK は、アプリケーションバンドルとソースマップに一意の Debug ID を付与する Datadog Metro Plugin をエクスポートします。

Datadog でスタックトレースを正確にシンボル化できるように、これを `metro.config.js` に追加します。

```js
const {getDefaultConfig, mergeConfig} = require('@react-native/metro-config');
const {withDatadogMetroConfig} = require('@datadog/mobile-react-native/metro');

// Your configuration
const config = mergeConfig(getDefaultConfig(__dirname), {});

module.exports = withDatadogMetroConfig(config);
```

### `datadog-ci react-native inject-debug-id` コマンドの使用 {#use-the-datadog-ci-react-native-inject-debug-id-command}

Metro 設定の代替として、`@datadog/mobile-react-native@2.10.0` および `@datadog/datadog-ci@v3.13.0` 以降は、`datadog-ci react-native inject-debug-id` コマンドを使用して、一意の Debug ID をアプリケーションバンドルとソースマップに手動で付与できます。

使用手順は、[コマンドドキュメントページ][17]で確認できます。

### アップロード用オプションの指定 {#passing-options-for-your-uploads}

#### `datadog-sourcemaps.gradle` スクリプトの使用 {#using-the-datadog-sourcemapsgradle-script}

別のサービス名を指定するには、`apply from: "../../node_modules/@datadog/mobile-react-native/datadog-sourcemaps.gradle"` の行の前に、次のコードを `android/app/build.gradle` ファイルに追加します。

```groovy
project.ext.datadog = [
    serviceName: "com.my.custom.service"
]
```

#### `datadog-ci react-native xcode` コマンドの使用 {#using-the-datadog-ci-react-native-xcode-command}

`datadog-ci react-native xcode` コマンドのオプションは、[コマンドドキュメントページ][12]で確認できます。

#### カスタムリリースバージョンの指定 {#specifying-a-custom-release-version}

`@datadog/mobile-react-native@2.3.5` および `@datadog/datadog-ci@v2.37.0` 以降は、`DATADOG_RELEASE_VERSION` 環境変数を使用して、ソースマップに別のリリースバージョンを指定できます。

SDK がバージョンサフィックスで初期化されている場合、ソースマップとビルドのバージョンを一致させるには、リリースバージョンを手動で上書きする必要があります。

### アップロード済みソースマップの一覧 {#list-uploaded-source-maps}

アップロードされたすべてのシンボルを表示するには、[RUM Debug Symbols][16] ページを参照します。

## 制限事項{#limitations}

ソースマップおよびマッピングファイルのサイズは、それぞれ**800 MB**までです。各dSYMファイルは非圧縮で**2 GB**まで、アップロードするdSYMファイルの各zipアーカイブは**800 MB**までです。

ソースマップとバンドルのサイズを計算するには、次のコマンドを実行してください。

```shell
npx react-native bundle \
  --dev false \
  --platform ios \
  --entry-file index.js \
  --bundle-output build/main.jsbundle \
  --sourcemap-output build/main.jsbundle.map

sourcemapsize=$(wc -c build/main.jsbundle.map | awk '{print $1}')
bundlesize=$(wc -c build/main.jsbundle | awk '{print $1}')
payloadsize=$(($sourcemapsize + $bundlesize))

echo "Size of source maps and bundle is $(($payloadsize / 1000000))MB"
```

`build`ディレクトリがまだ存在しない場合は、まず`mkdir build`を実行して作成してから、上記のコマンドを実行してください。

## 実装をテストする{#test-your-implementation}

React Native Crash Reporting と Error Tracking の設定を確認するには、アプリケーションでエラーを発生させ、そのエラーが Datadog に表示されることを確認します。

実装をテストするには、次の手順に従います。

1. シミュレーター、エミュレーター、または実機でアプリケーションを実行します。iOS で実行している場合は、デバッガーが接続されていないことを確認してください。そうしないと、Datadog SDK がクラッシュをキャプチャする前に、Xcode がクラッシュをキャプチャします。
2. エラーまたはクラッシュを発生させるコードを実行します。例: 

   ```javascript
   const throwError = () => {
    throw new Error("My Error")
   }
   ```

3. クラッシュに至らない難読化されたエラーレポートについては、[{{< ui >}}Error Tracking{{< /ui >}}][1]でシンボル化と難読化解除を確認できます。
4. クラッシュの場合は、クラッシュが発生した後にアプリケーションを再起動し、React Native SDKが[{{< ui >}}Error Tracking{{< /ui >}}][1]にクラッシュレポートをアップロードするのを待ちます。

ソースマップが正しく送信され、アプリケーションにリンクされていることを確認するために、[`react-native-performance-limiter`][14]パッケージを使用してクラッシュを生成することもできます。

yarn または npm でインストールしてから、pods を再インストールします。

```shell
yarn add react-native-performance-limiter # or npm install react-native-performance-limiter
(cd ios && pod install)
```

アプリから JavaScript スレッドをクラッシュさせます。

```javascript
import { crashJavascriptThread } from 'react-native-performance-limiter';

const crashApp = () => {
    crashJavascriptThread('custom error message');
};
```

アプリケーションをリリース用に再ビルドして新しいソースマップを送信し、クラッシュを発生させて、[{{< ui >}}Error Tracking{{< /ui >}}][1]ページでエラーが表示されるのを待ちます。

dSYMs と Proguard マッピングファイルのアップロードをテストするには、代わりにネイティブのメインスレッドをクラッシュさせます。

```javascript
import { crashNativeMainThread } from 'react-native-performance-limiter';

const crashApp = () => {
    crashNativeMainThread('custom error message');
};
```

## 追加の設定オプション{#additional-configuration-options}

### シンボル化のための`datadog-react-native-wizard`の代替手段{#alternatives-to-datadog-react-native-wizard-for-symbolication}

`datadog-react-native-wizard` の使用に失敗した場合、またはリリースごとにシンボル化ファイルを自動的にアップロードしたくない場合は、次の手順に従ってクラッシュレポートをシンボル化します。

#### iOS ビルドでの JavaScript ソースマップのアップロード {#upload-javascript-source-maps-on-ios-builds}

まず、`@datadog/datadog-ci` を開発依存関係としてプロジェクトにインストールする必要があります。

```bash
yarn add -D @datadog/datadog-ci
# or
npm install --save-dev @datadog/datadog-ci
```

{{% collapse-content title="リリースビルドごとの自動アップロード (React Native >= 0.69)" level="h5" %}}

リリースビルドのたびにソースマップを手動でアップロードするのは時間がかかり、エラーが発生しやすくなります。Datadogでは、リリースビルドを実行するたびにソースマップを自動的に送信することを推奨しています。

プロジェクトのルートに `datadog-sourcemaps.sh` という名前のスクリプトファイルを作成し、以下を記述します。

```shell
#!/bin/sh
set -e

DATADOG_XCODE="../node_modules/.bin/datadog-ci react-native xcode"

/bin/sh -c "$DATADOG_XCODE"
```

このスクリプトは、すべての正しいパラメータを使用してソースマップをアップロードするコマンドを実行します。詳細については、[datadog-ci ドキュメント][12]を参照してください。

`.xcworkspace` を Xcode で開き、プロジェクト > {{< ui >}}Build Phases{{< /ui >}} > {{< ui >}}Bundle React Native code and images{{< /ui >}} を選択します。スクリプトを以下のように編集します。

```shell
set -e
WITH_ENVIRONMENT="../node_modules/react-native/scripts/xcode/with-environment.sh"
# Add these two lines
REACT_NATIVE_XCODE="./datadog-sourcemaps.sh"
export SOURCEMAP_FILE=$DERIVED_FILE_DIR/main.jsbundle.map

# Edit the next line
/bin/sh -c "$WITH_ENVIRONMENT $REACT_NATIVE_XCODE"
```

アップロードするには、Datadog API キーを指定する必要があります。コマンドラインツールや外部サービスを使用する場合は、`DATADOG_API_KEY` 環境変数として指定できます。Xcode からビルドを実行する場合は、プロジェクトのルートに API キーを含む `datadog-ci.json` ファイルを作成します。

```json
{
    "apiKey": "<YOUR_DATADOG_API_KEY>"
}
```

Datadog サイト(`datadoghq.eu` など)を `DATADOG_SITE` 環境変数として、または `datadog-ci.json` ファイルの `datadogSite` キーとして指定することもできます。

{{% /collapse-content %}}

{{% collapse-content title="各リリースビルドで自動的に実行(React Native < 0.69)" level="h5" %}}

`.xcworkspace` を Xcode で開き、プロジェクト > {{< ui >}}Build Phases{{< /ui >}} > {{< ui >}}Bundle React Native code and images{{< /ui >}} を選択します。スクリプトを以下のように編集します。

```shell
set -e

export NODE_BINARY=node
export SOURCEMAP_FILE=$DERIVED_FILE_DIR/main.jsbundle.map
../node_modules/.bin/datadog-ci react-native xcode
```

このスクリプトは、必要なパラメータをすべて指定してソースマップをアップロードするコマンドを実行します。詳細については、[datadog-ci ドキュメント][12]を参照してください。

アップロードするには、Datadog API キーを指定する必要があります。コマンドラインツールや外部サービスを使用する場合は、`DATADOG_API_KEY` 環境変数として指定できます。Xcode からビルドを実行する場合は、プロジェクトのルートに API キーを含む `datadog-ci.json` ファイルを作成します。

```json
{
    "apiKey": "<YOUR_DATADOG_API_KEY>"
}
```

Datadog サイト(`datadoghq.eu` など)を `DATADOG_SITE` 環境変数として、または `datadog-ci.json` ファイルの `datadogSite` キーとして指定することもできます。

{{% /collapse-content %}}

{{% collapse-content title="各ビルドで手動で実行" level="h5" %}}

ソースマップを出力するには、Xcode のビルドフェーズ {{< ui >}}Bundle React Native Code and Images{{< /ui >}} を編集する必要があります。

1. Xcode で `ios/YourAppName.xcworkspace` ファイルを開きます。
2. 左側のパネルで {{< ui >}}File{{< /ui >}} アイコンを選択し、プロジェクトをクリックします。
3. 中央のパネルで、上部のバーから {{< ui >}}Build Phases{{< /ui >}} を選択します。

`set -e` 行の後に以下を追加してスクリプトを変更します。

```bash
set -e
export SOURCEMAP_FILE=./build/main.jsbundle.map # <- add this line to output source maps
# leave the rest of the script unchanged
```

今後は、iOS の各ビルドでバンドルのソースマップを確認できます。

Xcode からバンドルファイルのパスを見つけるには、Xcode でレポートナビゲーターを表示し、`BUNDLE_FILE` でフィルタリングして場所を確認します。

通常の場所は `~/Library/Developer/Xcode/DerivedData/YourAppName-verylonghash/Build/Intermediates.noindex/ArchiveIntermediates/YourAppName/BuildProductsPath/Release-iphoneos/main.jsbundle` で、`YourAppName` はアプリ名、`verylonghash` は 28 文字のハッシュです。

ソースマップをアップロードするには、React Native プロジェクトから以下を実行します。

```bash
export DATADOG_API_KEY= # fill with your API key
export SERVICE=com.myapp # replace by your service name
export VERSION=1.0.0 # replace by the version of your app in Xcode
export BUILD=100 # replace by the build of your app in Xcode
export BUNDLE_PATH= # fill with your bundle path

yarn datadog-ci react-native upload --platform ios --service $SERVICE --bundle $BUNDLE_PATH --sourcemap ./build/main.jsbundle.map --release-version $VERSION --build-version $BUILD
```

{{% /collapse-content %}}

{{% collapse-content title="各ビルドで手動で実行(React Native < 0.71 で Hermes を使用する場合)" level="h5" %}}

React Native 0.71 までのバージョンには、Hermes を使用する際に誤ったソースマップを生成するバグがあります。

これを解決するには、ビルドフェーズの**末尾**に数行追加して、正しいソースマップファイルを生成する必要があります。

ビルドフェーズを次のように編集します。

```bash
set -e
export SOURCEMAP_FILE=./build/main.jsbundle.map # <- add this line to output source maps
# For React Native 0.70, you need to set USE_HERMES to true for source maps to be generated
export USE_HERMES=true

# keep the rest of the script unchanged

# add these lines to compose the packager and compiler source maps into one file
REACT_NATIVE_DIR=../node_modules/react-native

if [ -f "$REACT_NATIVE_DIR/scripts/find-node-for-xcode.sh" ]; then
    source "$REACT_NATIVE_DIR/scripts/find-node-for-xcode.sh"
else
    # Before RN 0.70, the script was named find-node.sh
    source "$REACT_NATIVE_DIR/scripts/find-node.sh"
fi
source "$REACT_NATIVE_DIR/scripts/node-binary.sh"
"$NODE_BINARY" "$REACT_NATIVE_DIR/scripts/compose-source-maps.js" "$CONFIGURATION_BUILD_DIR/main.jsbundle.map" "$CONFIGURATION_BUILD_DIR/$UNLOCALIZED_RESOURCES_FOLDER_PATH/main.jsbundle.map" -o "../$SOURCEMAP_FILE"
```

ソースマップをアップロードするには、React Native プロジェクトのルートから以下を実行します。

```bash
export DATADOG_API_KEY= # fill with your API key
export SERVICE=com.myapp # replace by your service name
export VERSION=1.0.0 # replace by the version of your app in Xcode
export BUILD=100 # replace by the build of your app in Xcode
export BUNDLE_PATH= # fill with your bundle path

yarn datadog-ci react-native upload --platform ios --service $SERVICE --bundle $BUNDLE_PATH --sourcemap ./build/main.jsbundle.map --release-version $VERSION --build-version $BUILD
```

{{% /collapse-content %}}

#### Android ビルドでの JavaScript ソースマップのアップロード {#upload-javascript-source-maps-on-android-builds}

{{% collapse-content title="各リリースビルドで自動的に実行(React Native >= 0.71)" level="h5" %}}

`android/app/build.gradle` ファイルで、`apply plugin: "com.facebook.react"` 行の後に以下を追加します。

```groovy
apply from: "../../node_modules/@datadog/mobile-react-native/datadog-sourcemaps.gradle"
```

アップロードするには、Datadog API キーを指定する必要があります。`DATADOG_API_KEY` 環境変数として指定するか、プロジェクトのルートに API キーを含む `datadog-ci.json` ファイルを作成します。

```json
{
    "apiKey": "<YOUR_DATADOG_API_KEY>"
}
```

Datadog サイト(`datadoghq.eu` など)を `DATADOG_SITE` 環境変数として、または `datadog-ci.json` ファイルの `datadogSite` キーとして指定することもできます。

{{% /collapse-content %}}

{{% collapse-content title="各リリースビルドで自動的に実行(React Native < 0.71)" level="h5" %}}

`android/app/build.gradle` ファイルで、`apply from: "../../node_modules/react-native/react.gradle"` 行の後に以下を追加します。

```groovy
apply from: "../../node_modules/@datadog/mobile-react-native/datadog-sourcemaps.gradle"
```

アップロードするには、Datadog API キーを指定する必要があります。`DATADOG_API_KEY` 環境変数として指定するか、プロジェクトのルートに API キーを含む `datadog-ci.json` ファイルを作成します。

```json
{
    "apiKey": "<YOUR_DATADOG_API_KEY>"
}
```

Datadog サイト(`datadoghq.eu` など)を `DATADOG_SITE` 環境変数として、または `datadog-ci.json` ファイルの `datadogSite` キーとして指定することもできます。

{{% /collapse-content %}}

{{% collapse-content title="各ビルドで手動で実行" level="h5" %}}

Android では、ソースマップファイルは `android/app/build/generated/sourcemaps/react/release/index.android.bundle.map` にあります。
バンドルファイルの場所は、React Native (RN)と Android Gradle Plugin (AGP)のバージョンによって異なります。

-   RN >= 0.71 かつ AGP >= 7.4.0: `android/app/build/generated/assets/createBundleReleaseJsAndAssets/index.android.bundle`
-   RN >= 0.71 かつ AGP < 7.4.0: `android/app/build/ASSETS/createBundleReleaseJsAndAssets/index.android.bundle`
-   RN < 0.71: `android/app/build/generated/assets/react/release/index.android.bundle`

Android Gradle Plugin のバージョンは `com.android.tools.build:gradle` 内の `android/build.gradle` ファイルで指定されています(例: `classpath("com.android.tools.build:gradle:7.3.1")`)。

アプリケーションにさらに複雑なバリアントがある場合は、パス内の `release` をそのバリアント名に置き換えます。
`android/app/build.gradle` 内の React 設定で `bundleAssetName` を指定した場合は、`index.android.bundle` をその値に置き換えます。

ビルドの実行後、React Native プロジェクトのルートから以下を実行してソースマップをアップロードします。

```bash
export DATADOG_API_KEY= # fill with your API key
export SERVICE=com.myapp # replace by your service name
export VERSION=1.0.0 # replace by the versionName from android/app/build.gradle
export BUILD=100 # replace by the versionCode from android/app/build.gradle
export BUNDLE_PATH=android/app/build/generated/assets/react/release/index.android.bundle
export SOURCEMAP_PATH=android/app/build/generated/sourcemaps/react/release/index.android.bundle.map

yarn datadog-ci react-native upload --platform android --service $SERVICE --bundle $BUNDLE_PATH --sourcemap $SOURCEMAP_PATH --release-version $VERSION --build-version $BUILD
```

{{% /collapse-content %}}

#### iOS dSYM ファイルのアップロード {#upload-ios-dsym-files}

{{% collapse-content title="各ビルドで手動で実行" level="h5" %}}

詳細については、[iOS クラッシュレポートおよびエラー追跡のドキュメント][4]を参照してください。

{{% /collapse-content %}}

#### Android Proguard マッピングファイルのアップロード {#upload-android-proguard-mapping-files}

まず、プロジェクトで Proguard による縮小化が有効になっていることを確認してください。デフォルトでは、React Native プロジェクトで縮小化は有効になっていません。

詳細については、[React Native Proguard のドキュメント][5]を参照してください。

まだ不明な場合は、`(cd android && ./gradlew tasks --all) | grep minifyReleaseWithR8` を実行して結果が返されるか確認できます。結果が返されれば、縮小化は有効になっています。

{{% collapse-content title="各ビルドで手動で実行" level="h5" %}}

`android/app/build.gradle` ファイルに[プラグインの最新バージョン][15]を追加し、**ファイルの上部**で設定します。

```groovy
plugins {
    id("com.datadoghq.dd-sdk-android-gradle-plugin") version "x.y.z"
}

datadog {
    checkProjectDependencies = "none" // this is needed in any case for React Native projects
}
```

アップロードするには、Datadog API キーを指定する必要があります。`DATADOG_API_KEY` 環境変数として指定するか、プロジェクトのルートに API キーを含む `datadog-ci.json` ファイルを作成します。

```json
{
    "apiKey": "<YOUR_DATADOG_API_KEY>"
}
```

Datadog サイト(`datadoghq.eu` など)を `DATADOG_SITE` 環境変数として、または `datadog-ci.json` ファイルの `datadogSite` キーとして指定することもできます。
詳細については、[Datadog Android SDK Gradle Plugin][6]を参照してください。

ビルド後にプラグインを実行するには、`(cd android && ./gradlew app:uploadMappingRelease)` を実行します。

{{% /collapse-content %}}

{{% collapse-content title="各ビルドでのアップロードの自動化" level="h5" %}}

前のステップと同様にプラグインをインストールします。

`android/app/build.gradle` ファイル内で、`applicationVariants` のループを探します。`applicationVariants.all { variant ->` のようになっているはずです。

ループ内に次のスニペットを追加します。

```groovy
if (project.tasks.findByName("minify${variant.name.capitalize()}WithR8")) {
    tasks["minify${variant.name.capitalize()}WithR8"].finalizedBy { tasks["uploadMapping${variant.name.capitalize()}"] }
}
```

**注**: バージョンが変更されていない場合、ソースマップを再アップロードしても既存のものは上書きされません。

{{% /collapse-content %}}

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/rum/error-tracking
[2]: https://app.datadoghq.com/rum/application/create
[3]: /ja/real_user_monitoring/setup/install/?platform=react_native
[4]: /ja/error_tracking/frontend/mobile/ios/
[5]: https://reactnative.dev/docs/signed-apk-android#enabling-proguard-to-reduce-the-size-of-the-apk-optional
[6]: https://github.com/DataDog/dd-sdk-android-gradle-plugin
[7]: https://github.com/cwhenderson20/react-native-crash-tester
[9]: https://fastlane.tools/
[10]: https://appcenter.ms/
[11]: https://www.bitrise.io/
[12]: https://github.com/DataDog/datadog-ci/tree/master/packages/datadog-ci/src/commands/react-native#xcode
[13]: https://github.com/DataDog/datadog-react-native-wizard
[14]: https://github.com/DataDog/react-native-performance-limiter
[15]: https://plugins.gradle.org/plugin/com.datadoghq.dd-sdk-android-gradle-plugin
[16]: https://app.datadoghq.com/source-code/setup/rum
[17]: https://github.com/DataDog/datadog-ci/blob/master/packages/datadog-ci/src/commands/react-native/README.md#inject-debug-id
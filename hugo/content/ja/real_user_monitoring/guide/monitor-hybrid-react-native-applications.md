---
description: ハイブリッド React Native アプリケーションの監視ガイド。
further_reading:
- link: /monitors/create/types/real_user_monitoring/
  tag: ドキュメント
  text: RUM モニターについて学ぶ
title: ハイブリッド React Native アプリケーションを監視する
---
## 概要 {#overview}

React Native は、Android と iOS の両方でネイティブに実行できるハイブリッドモバイルアプリケーションを開発するための JavaScript フレームワークです。

React Native で構築されたハイブリッドアプリケーションがある場合、Datadog を使用して、ネイティブの Android または iOS 側と React Native 側の両方から同じアプリケーションを監視できます。

これら両方のソースからの RUM イベントは、Datadog RUM において同じアプリケーションおよび同じソースからのものとして報告されます。

## 制限事項 {#limitations}

- **エラー、リソース、およびインタラクションの追跡**については、SDK は以下の方法で機能します。
  - *自動インスツルメンテーション*による方法: 一部の React クラスとメソッドは、これを自動化するために変更されます。JavaScript のエラー、リソース、およびインタラクションの自動インスツルメンテーションは、JavaScript コードからのみ開始できます。
  - *手動インスツルメンテーション*による方法：たとえば、アプリをクラッシュさせることはないものの、エラーとみなすものを報告したい場合などです。
- ネイティブ側と React Native 側の両方で SDK を個別に初期化することなく、コア SDK の同じインスタンスを共有できます。これにより、ネイティブ側または React Native 側のいずれかでネイティブ SDK を初期化すると(`DdSdkReactNative.initialize`を呼び出します)、両方の側で初期化され、イベントが同じ RUM セッションに表示されます。React Native はデフォルトのコアインスタンスを使用します。つまり、両方の側で*手動インスツルメンテーション*を使用できますが、*自動インスツルメンテーション*は SDK が初期化された側でのみ有効になります。
- Datadog RUM イベントまたはログは、初期化後にのみ報告できます。SDK をまだ初期化していない場合、イベントやログは送信されません。
- RUM セッションのソース属性は変更できず、すべての RUM イベントが同じソースとして表示されます。

## ネイティブコンテンツを含む React Native アプリを監視する {#monitor-react-native-apps-with-native-content}

ネイティブコンテンツを含む React Native アプリの監視を開始する前に、React Native SDK を初期化する必要があります。

### React Native SDK を初期化する {#initialize-the-react-native-sdk}

React Native 側とネイティブ側の両方で SDK を初期化するには、[React Native Monitoring ドキュメント][1]に従います。

この設定により、ログ、トレース、RUM のためにネイティブ SDK と React Native SDK の両方を呼び出すことができます。

React Native 側で SDK を初期化する前にネイティブ側で SDK を使用したことがない場合は、この方法を推奨します。

{{< tabs >}}
{{% tab "Android" %}}
Android では、`android/app/build.gradle`ファイルの依存関係に Datadog Android SDK を追加します。

```java
// The version is set by @datadog/mobile-react-native
implementation "com.datadoghq:dd-sdk-android-rum"
implementation "com.datadoghq:dd-sdk-android-logs"
implementation "com.datadoghq:dd-sdk-android-trace"
implementation "com.datadoghq:dd-sdk-android-webview"
```

{{% /tab %}}
{{% tab "iOS" %}}

iOS では、Objective C ファイルで使用するために、ios/Podfile の依存関係に Datadog iOS SDK を追加します。

```ruby
# Make sure the version matches the one from node_modules/@datadog/mobile-react-native/DatadogSDKReactNative.podspec
pod 'DatadogSDKObjc', '~> 2.5.0'
```

{{% /tab %}}
{{< /tabs >}}

### ネイティブ RUM ビューの追跡 {#tracking-native-rum-views}

`react-navigation`のような React Native アプリ用のナビゲーションライブラリを使用している場合、`nativeViewTracking`設定オプションを使用すると、重複したビューが多数作成されます。

その場合は、ネイティブ RUM ビューを手動で追跡します。[iOS][2]および[Android][3]のドキュメントを参照します。

### ネイティブ RUM リソースの追跡 {#tracking-native-rum-resources}

バックエンドでトレーシングを有効にしている場合、ネイティブ RUM リソースのファーストパーティホストは、React Native RUM リソースと同じになります。

{{< tabs >}}
{{% tab "Android" %}}

OkHttp を使用している場合は、Datadog のインターセプターを使用して[ネットワークリクエストを自動的に追跡][1]できます。または、[リソースを手動で追跡][2]することもできます。

[1]: https://docs.datadoghq.com/ja/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=ios#automatically-track-network-requests
[2]: https://docs.datadoghq.com/ja/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=android#automatically-track-network-requests

{{% /tab %}}
{{% tab "iOS" %}}

`URLSession`を監視することで、ネットワークリクエストを追跡できます。[ネットワークリクエストを自動的に追跡][3]する方法の詳細を参照します。

[3]: https://docs.datadoghq.com/ja/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=android#manually-track-network-requests
{{% /tab %}}
{{< /tabs >}}

### 制限事項 {#limitations-1}

Datadog SDK に依存するネイティブコードを記述する場合は、React Native 側で SDK を初期化した**後**にそのコードを実行するようにしてください。React Native 側で SDK を初期化すると、ネイティブ側でも初期化されます。

## React Native の画面を含むネイティブアプリを監視する {#monitor-native-apps-with-react-native-screens}

ネイティブコンテンツを含む React Native アプリの監視を開始する前に、React Native SDK を初期化する必要があります。

### React Native SDK を初期化する {#initialize-the-react-native-sdk-1}

以下のコマンドオプションを使用して、React Native Datadog SDK をインストールします。

```shell
yarn add @datadog/mobile-react-native
```

または

```shell
npm install @datadog/mobile-react-native
```

{{< tabs >}}
{{% tab "Android" %}}

`android/app/build.gradle`ファイル内の依存関係に Datadog Android SDK を追加します。

```gradle
// The version is set by @datadog/mobile-react-native
implementation "com.datadoghq:dd-sdk-android-rum"
implementation "com.datadoghq:dd-sdk-android-logs"
implementation "com.datadoghq:dd-sdk-android-trace"
implementation "com.datadoghq:dd-sdk-android-webview"
```

ネイティブ側で SDK を初期化します。手順については、公式の[Android][1]ドキュメントを参照します。

[1]: /ja/real_user_monitoring/setup/install/?platform=android

{{% /tab %}}
{{% tab "iOS" %}}

ネイティブ側で SDK を初期化します。手順については、公式の[iOS][1]ドキュメントを参照します。

[1]: /ja/real_user_monitoring/setup/install/?platform=ios

{{% /tab %}}
{{< /tabs >}}

### React Native RUM ビューの計測 {#instrumenting-react-native-rum-views}

{{< tabs >}}
{{% tab "Android" %}}

`ComponentPredicate`を使用して、ナビゲーションライブラリによって作成されたネイティブビューを除外します。

```kotlin
// Adapt the Fragment type to your View tracking strategy
class RNComponentPredicate : ComponentPredicate<Fragment> {
    override fun accept(component: Fragment): Boolean {
        // Identify and drop react native screen views
        if (component.javaClass.name.startsWith("com.swmansion.rnscreens")) {
            return false
        }
        if (component.javaClass.name.startsWith("com.facebook.react")) {
            return false
        }
        return true
    }

    override fun getViewName(component: Fragment): String? {
        return null
    }
}

// Use it in your RUM configuration
rumConfiguration.useViewTrackingStrategy(FragmentViewTrackingStrategy(true, RNComponentPredicate()))
```
次に、`@datadog/mobile-react-navigation`を使用してビューを追跡します。

ProGuard 難読化を有効にしている場合は、リリースビルドでターゲットパッケージが難読化されないようにルールを追加します。

{{% /tab %}}
{{% tab "iOS" %}}

`UIKitRUMViewsPredicate`を使用して、ナビゲーションライブラリによって作成されたネイティブビューを除外します。

```swift
class RNHybridPredicate: UIKitRUMViewsPredicate {
    var defaultPredicate = DefaultUIKitRUMViewsPredicate()

    func rumView(for viewController: UIViewController) -> RUMView? {
        let canonicalClassName = NSStringFromClass(type(of: viewController))
        // Dropping RN Views
        if (canonicalClassName.starts(with: "RN")) {
            return nil
        }

        return defaultPredicate.rumView(for: viewController)
    }
}

// Use it in your RUM configuration
let rumConfiguration = RUM.Configuration(
    applicationID: applicationId,
    uiKitViewsPredicate: RNHybridPredicate(),
)
```

{{% /tab %}}
{{< /tabs >}}

### React Native のエラー、インタラクション、リソースの計測 {#instrumenting-react-native-errors-interactions-and-resources}

React Native アプリを`DatadogProvider`コンポーネントでラップすると、React Native RUM のエラー、インタラクション、リソースが自動的に登録されます。

```jsx
const configuration = {
    trackResources: true,
    trackErrors: true,
    trackInteractions: true
};

const RNApp = props => {
    useEffect(() => {
        /**
         * In here we can put fake values. The only goal of this call
         * is to empty the buffer of RUM events.
         */
        DatadogProvider.initialize({
            clientToken: 'fake_value',
            env: 'fake_value',
            applicationId: 'fake_value'
        });
    }, []);
    const navigationRef = useRef(null);

    return (
        <DatadogProvider configuration={configuration}>
            {/* Content of your app goes here */}
        </DatadogProvider>
    );
};

AppRegistry.registerComponent('RNApp', () => RNApp);
```

**Android**で重複するインタラクションを削除するには、EventMapper を使用してネイティブ側で React Native のインタラクションを除外します。

```kotlin
class RNActionEventMapper : EventMapper<ActionEvent> {
    override fun map(event: ActionEvent): ActionEvent? {
        var targetClassName = (event.context?.additionalProperties?.get("action.target.classname") as? String)
        if(targetClassName?.startsWith("com.facebook.react") == true) {
            return null
        }
        return event
    }
}

// Use it in your RUM configuration
rumConfiguration.setActionEventMapper(RNActionEventMapper())
```

ProGuard 難読化を有効にしている場合は、リリースビルドでターゲットパッケージが難読化されないようにルールを追加します。

### 制限事項 {#limitations-2}

React Native の設定で`resourceEventMapper`または`actionEventMapper`を指定した場合、マッパーで`null`を返してもリソースやアクションは破棄されません。

この機能を維持するには、プラットフォームのネイティブ設定に以下のスニペットを追加します。

{{< tabs >}}
{{% tab "Android" %}}

```kotlin
val config = RumConfiguration.Builder(applicationId = appId)
 .setResourceEventMapper(object : EventMapper<ResourceEvent> {
        override fun map(event: ResourceEvent): ResourceEvent? {
            if (event.context?.additionalProperties?.containsKey("_dd.resource.drop_resource") == true) {
                return null
            }
            // You can add your custom event mapper logic here
            return event
        }
    })
 .setActionEventMapper(object : EventMapper<ActionEvent> {
        override fun map(event: ActionEvent): ActionEvent? {
            if (event.context?.additionalProperties?.containsKey("_dd.action.drop_action") == true) {
                return null
            }
            // You can add your custom event mapper logic here
            return event
        }
    })
```

{{% /tab %}}
{{% tab "iOS" %}}

```swift
RUM.Configuration(
    applicationID: applicationId,
    resourceEventMapper: { resourceEvent in
        if resourceEvent.context?.contextInfo["_dd.resource.drop_resource"] != nil {
            return nil
        }
        // You can add your custom event mapper logic here
        return resourceEvent
    },
    actionEventMapper: { actionEvent in
        if actionEvent.context?.contextInfo["_dd.resource.drop_action"] != nil {
            return nil
        }
        // You can add your custom event mapper logic here
        return resourceEvent
    }
)
```

{{% /tab %}}
{{< /tabs >}}

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/real_user_monitoring/setup/install/?platform=react_native
[2]: /ja/real_user_monitoring/setup/enable_rum/track_navigation/?platform=ios#manually-track-views
[3]: /ja/real_user_monitoring/setup/enable_rum/track_navigation/?platform=android#manually-track-views
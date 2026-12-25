React Nativeは画面ナビゲーションを作成するための幅広いライブラリを提供しているため、ビュー追跡はデフォルトでは自動化されていません。Datadog で RUM(リアルユーザーモニタリング) または Error Tracking のセッションが表示されるようにするには、次のいずれかの方法でビュー追跡を設定します。

## ビューの自動追跡 {% #automatically-track-views %}

Datadog のインテグレーションのいずれかを使用して、次のライブラリのビューを自動的に追跡します。

-   [`react-native-navigation`][1] ライブラリを使用している場合は、`@datadog/mobile-react-native-navigation` パッケージを追加し、[セットアップ手順][2] に従います。
-   [`react-navigation`][3] ライブラリを使用している場合は、`@datadog/mobile-react-navigation` パッケージを追加し、[セットアップ手順][2] に従います。

`@datadog/mobile-react-navigation` を使用してビュー追跡を設定する際に問題が発生した場合は、この Datadog の [サンプルアプリケーション][4] を参照してください。

## ビューの手動追跡 {% #manually-track-views %}

次の `startView()` メソッドと `stopView()` メソッドを使用して、ビューの開始と停止を手動で行うことができます。一意のビューキー、ビュー名、およびオプションの属性を指定します。

```js
import {
    DdRum
} from '@datadog/mobile-react-native';

// Start a view with a unique view identifier, a custom view name, and an object to attach additional attributes to the view
DdRum.startView(
    '<view-key>', // <view-key> has to be unique, for example it can be ViewName-unique-id
    'View Name',
    { 'custom.foo': 'something' },
    Date.now()
);
// Stops a previously started view with the same unique view identifier, and an object to attach additional attributes to the view
DdRum.stopView('<view-key>', { 'custom.bar': 42 }, Date.now());
```

## ハイブリッドアプリのモニタリング {% #hybrid-app-monitoring %}

[ハイブリッド React Native アプリケーションのモニタリング][5] を参照してください。

ビューに対して収集される属性については、[収集データ][6] を参照してください。

[1]: https://github.com/wix/react-native-navigation
[2]: /ja/real_user_monitoring/setup/additional_plugins/?platform=react_native
[3]: https://github.com/react-navigation/react-navigation
[4]: https://github.com/DataDog/dd-sdk-reactnative-examples/tree/main/rum-react-navigation
[5]: /ja/real_user_monitoring/guide/monitor-hybrid-react-native-applications
[6]: /ja/real_user_monitoring/setup/data_collected/?platform=react_native

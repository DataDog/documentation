## ユーザーインタラクションを自動的に追跡する {% #automatically-track-user-interactions %}

ユーザーインタラクションを自動的に追跡するには、RUM(リアルユーザーモニタリング) の設定で `trackInteractions` を `true` に設定し、Datadog React Native Babel Plugin (`@datadog/mobile-react-native-babel-plugin`) をセットアップします。このプラグインは、React コンポーネントにコンテキストメタデータを自動的に付与することで、インタラクション追跡の精度を向上させ、さまざまな設定オプションを有効にします。

### Babel プラグインをインストールする {% #install-the-babel-plugin %}

npm でインストールするには、次のコマンドを実行します。

```shell
npm install @datadog/mobile-react-native-babel-plugin
```

Yarn でインストールするには、次のコマンドを実行します。

```shell
yarn add @datadog/mobile-react-native-babel-plugin
```

### Babel を設定する {% #configure-babel %}

Babel 設定ファイル (`babel.config.js`、`.babelrc` など) にプラグインを追加します。

```javascript
module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: ['@datadog/mobile-react-native-babel-plugin']
};
```

Expo アプリケーションの場合は、代わりに Expo プリセットを使用します。

```javascript
module.exports = {
  presets: ['babel-preset-expo'],
  plugins: ['@datadog/mobile-react-native-babel-plugin']
};
```

プラグインのインストールと設定が完了すると、標準の React Native コンポーネントでのインタラクションが自動的に追跡されます。基本的な使用方法であれば、追加のコード変更は必要ありません。

## アクションを手動で追跡し、カスタムイベントを送信する {% #manually-track-actions-and-send-custom-events %}

RUM アクションを手動で追跡できます。

```javascript
DdRum.addAction(RumActionType.TAP, 'action name', {}, Date.now());
```

継続的なアクションを追跡するには、次のようにします。

```javascript
DdRum.startAction(RumActionType.TAP, 'action name', {}, Date.now());
//...
DdRum.stopAction({}, Date.now());
```

アクションに対して収集される属性については、[収集されるデータ][1] を参照します。

[1]: /ja/real_user_monitoring/setup/data_collected/?platform=react_native

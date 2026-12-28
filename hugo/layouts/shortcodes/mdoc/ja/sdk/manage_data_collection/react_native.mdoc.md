トラッキングの同意を設定するには、[Datadog SDK のインストール][1] の **トラッキングの同意を設定する (GDPR コンプライアンス)** ステップを参照してください。

### すべてのデータをクリア {% #clear-all-data %}

`clearAllData` を使用して、Datadog に送信されていないすべてのデータをクリアします。

```js
DdSdkReactNative.clearAllData();
```

[1]: /ja/real_user_monitoring/setup/install/?platform=react_native

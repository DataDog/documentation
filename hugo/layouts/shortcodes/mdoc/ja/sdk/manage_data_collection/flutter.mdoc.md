トラッキングの同意を設定するには、[Install the Datadog SDK][1] の **トラッキングの同意を設定する (GDPR コンプライアンス)** ステップを参照します。

### すべてのデータをクリア {% #clear-all-data %}

`clearAllData` を使用して、Datadog に送信されていないすべてのデータをクリアします。

```dart
DatadogSdk.instance.clearAllData();
```

[1]: /ja/real_user_monitoring/setup/install/?platform=flutter

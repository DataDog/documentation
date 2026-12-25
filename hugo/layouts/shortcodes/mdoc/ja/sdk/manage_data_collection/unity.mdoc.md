トラッキングの同意を設定するには、[Datadog SDK のインストール][1] の **トラッキングの同意を設定する (GDPR コンプライアンス)** ステップを参照してください。

### すべてのデータをクリア {% #clear-all-data %}

`ClearAllData` を使用して、Datadog に送信されていないすべてのデータをクリアします。

```csharp
DatadogSdk.Instance.ClearAllData();
```

[1]: /ja/real_user_monitoring/setup/install/?platform=unity

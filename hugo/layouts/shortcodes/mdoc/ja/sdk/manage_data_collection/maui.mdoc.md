トラッキングの同意を設定するには、[Datadog SDK のインストール][1] の **トラッキングの同意の設定 (GDPR 準拠)** ステップを参照してください。

### 現在のセッションの停止 {% #stop-the-current-session %}

`DdRum.StopSession` を呼び出して、現在の RUM セッションを終了します。次にイベント (新しいビューやタップなど) が記録されたときに、新しいセッションが作成されます。

```csharp
DdRum.StopSession();
```

[1]: /ja/real_user_monitoring/setup/install/?platform=maui

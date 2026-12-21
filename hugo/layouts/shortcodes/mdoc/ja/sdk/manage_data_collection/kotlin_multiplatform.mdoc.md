トラッキングの同意を設定するには、[Datadog SDK のインストール](/real_user_monitoring/setup/install/?platform=kotlin_multiplatform)の **トラッキングの同意を設定する (GDPR コンプライアンス)** ステップを参照します。

Kotlin Multiplatform SDK は、まずイベントを保存します。これらのイベントは、[インテーク仕様](/real_user_monitoring/setup/install/?platform=kotlin_multiplatform)の条件が満たされた場合にのみアップロードされます。

### すべてのデータをクリア{% #clear-all-data %}

`clearAllData` API を使用すると、SDK によって保存された未送信のデータをすべて削除できます。

```kotlin
Datadog.clearAllData()
```

### データ収集を停止{% #stop-data-collection %}

`stopInstance` API を使用して、SDK インスタンスが今後データを収集・アップロードしないようにできます。

```kotlin
Datadog.stopInstance()
```

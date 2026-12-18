トラッキングの同意を設定するには、[Datadog SDK のインストール](/real_user_monitoring/setup/install/?platform=android)の **トラッキングの同意の設定(GDPR(一般データ保護規則)準拠)**ステップを参照します。

Android SDK は、まずイベントを保存し、[インテーク仕様](/real_user_monitoring/setup/install/?platform=android)の条件が満たされた場合にのみイベントをアップロードします。

### すべてのデータをクリア{% #clear-all-data %}

SDK によって保存された未送信のデータをすべて削除するには、`Datadog.clearAllData()`を呼び出します: 

```kotlin
Datadog.clearAllData()
```

### データ収集の停止{% #stop-data-collection %}

SDK インスタンスによるデータの収集とアップロードを停止するには、`Datadog.stopInstance()`を呼び出します。名前付きインスタンスを停止するにはインスタンス名を渡し、デフォルトのインスタンスを停止するには省略します: 

```kotlin
Datadog.stopInstance()
```

### イベント蓄積の制御{% #control-event-buildup %}

データ処理やイベント I/O(入出力)などの多くの操作は、キューが大きくなりすぎて処理の遅延、高いメモリ使用量、またはアプリケーション応答なし(ANR)エラーが発生する可能性があるエッジケースを処理するために、バックグラウンドスレッドでキューに入れられます。

`setBackpressureStrategy` API(アプリケーションプログラミングインターフェース)を使用して、SDK 上のイベントの蓄積を制御できます。この API は、キューが 1024 項目に達すると新しいタスクを無視します。

```kotlin
fun setBackpressureStrategy(backpressureStrategy: BackPressureStrategy): Builder {
    coreConfig = coreConfig.copy(backpressureStrategy = backpressureStrategy)
    return this
}
```

[この API の使用例](https://github.com/DataDog/dd-sdk-android/blob/eaa15cd344d1723fafaf179fcebf800d6030c6bb/sample/kotlin/src/main/kotlin/com/datadog/android/sample/SampleApplication.kt#L279)を参照します。

iOS SDK は、イベントをまずローカルに保存し、[取り込み仕様](/real_user_monitoring/setup/install/?platform=ios)の条件が満たされた場合にのみイベントをアップロードします。

トラッキングの同意を設定するには、[Datadog SDK のインストール](/real_user_monitoring/setup/install/?platform=ios)の**トラッキングの同意を設定する (GDPR(一般データ保護規則) 準拠)**ステップを参照してください。

### すべてのデータを消去{% #clear-all-data %}

`Datadog.clearAllData()` API を使用して、SDK が保存した未送信データをすべて削除できます。

```swift
import DatadogCore

Datadog.clearAllData()
```

### データ収集を停止{% #stop-data-collection %}

`Datadog.stopInstance()` API を使用すると、SDK インスタンスによるデータの収集とアップロードを停止できます。名前付きインスタンスを停止するにはインスタンス名を渡し、デフォルトのインスタンスを停止するには省略します。Objective-C では、`nil`を渡してデフォルトのインスタンスを停止します。

```swift
import DatadogCore

Datadog.stopInstance()
```

このメソッドを呼び出すと、SDK および RUM(リアルユーザーモニタリング) などのすべてのアクティブな機能が無効になります。データ収集を再開するには、SDK を再初期化する必要があります。設定を動的に変更したい場合は、この API を使用できます。

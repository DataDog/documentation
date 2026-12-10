---
description: RUM を使用したキオスクセッションの監視ガイド
further_reading:
- link: /real_user_monitoring/administer_and_extend_rum/dashboards/
  tag: ドキュメント
  text: RUM ダッシュボード
title: RUM を使用したキオスクセッションの監視
---
## 概要 {#overview}
ファストフードの注文機や航空会社のチェックイン端末などのキオスクアプリケーションは、短時間に複数のユーザーが連続して利用することがよくあります。そのため、自動的なセッションの期限切れ(15 分間操作がない場合や合計 4 時間が経過した場合など)を待つのではなく、ユーザーの操作に基づいてセッションを終了することが、各ユーザーの正確なセッションデータとメトリクスを収集するために不可欠です。Datadog RUM SDK を使用すると、この機能を利用してセッション追跡を改善できます。

## ユーザーが操作を終了したときの `stopSession()` の使用 {#use-stopsession-when-users-end-their-interaction}

SDK の `stopSession()` メソッドを使用して、ホーム画面に戻る、ログアウトするなど、ユーザーがアプリケーションの操作を終了したときにセッションを停止します。ユーザーがアプリケーションを再度操作したとき、または新しいビューが開始されたとき(モバイルのみ)に、新しいセッションが作成されます。

セッション内でユーザーが識別されている場合は、`stopSession()` を呼び出した後にユーザー情報をクリアして、新たに開始できます。アプリケーションのフレームワークに対応するドキュメントを参照します: [Browser][1]、[iOS][2]、[Android][3]、[Flutter][4]、[React Native][5]。

### ブラウザ {#browser}

この機能には、RUM Browser SDK バージョン v4.37.0 以上が必要です。インストール手順は[こちら][6]を参照します。

`stopSession()` メソッドは、インストール方法によって異なります。

{{< tabs >}}
{{% tab "NPM" %}}

```javascript
datadogRum.stopSession()
```

{{% /tab %}}
{{% tab "CDN async" %}}

```javascript
DD_RUM.onReady(function() {
    DD_RUM.stopSession()
})
```

{{% /tab %}}
{{% tab "CDN sync" %}}

```javascript
window.DD_RUM &&
  window.DD_RUM.stopSession()
```

{{% /tab %}}
{{< /tabs >}}

アプリケーションが **複数のブラウザタブ** で開かれている場合、RUM セッションを停止すると、すべてのタブでセッションが終了します。

アプリケーションが **Logs SDK** を使用している場合、RUM セッションを停止すると Logs セッションも終了します。

### モバイル {#mobile}

`stopSession()` メソッドは、モバイル SDK のフレームワークによって異なります。

{{< tabs >}}
{{% tab "iOS" %}}

この機能には、RUM iOS SDK バージョン 1.18.0 以上が必要です。インストール手順は[こちら][1]を参照します。

```swift
RUMMonitor.shared().stopSession()
```

[1]: /ja/real_user_monitoring/setup/install/?platform=ios

{{% /tab %}}
{{% tab "Android" %}}

この機能には、RUM Android SDK バージョン 1.19.0 以上が必要です。インストール手順は[こちら][1]を参照します。

```kotlin
GlobalRumMonitor.get().stopSession()
```

[1]: /ja/real_user_monitoring/setup/install/?platform=android

{{% /tab %}}
{{% tab "Flutter" %}}

この機能には、RUM Flutter SDK バージョン 1.4.0 以上が必要です。インストール手順は[こちら][1]を参照します。

```dart
DatadogSdk.instance.rum?.stopSession();
```

[1]: https://docs.datadoghq.com/ja/real_user_monitoring/setup/install/?platform=flutter

{{% /tab %}}
{{% tab "React Native" %}}

この機能には、RUM React Native SDK バージョン 1.6.0 以上が必要です。インストール手順は[こちら][1]を参照します。

```javascript
DdRum.stopSession()
```

[1]: /ja/real_user_monitoring/setup/install/?platform=react_native

{{% /tab %}}
{{< /tabs >}}

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/real_user_monitoring/enrich_rum_data/track_user_ids/?platform=browser#clear-user-information
[2]: /ja/real_user_monitoring/enrich_rum_data/track_user_ids/?platform=ios
[3]: /ja/real_user_monitoring/enrich_rum_data/track_user_ids/?platform=android#set-user-information
[4]: /ja/real_user_monitoring/enrich_rum_data/track_user_ids/?platform=flutter#set-user-information
[5]: /ja/real_user_monitoring/enrich_rum_data/track_user_ids/?platform=react_native
[6]: /ja/real_user_monitoring/application_monitoring/browser/
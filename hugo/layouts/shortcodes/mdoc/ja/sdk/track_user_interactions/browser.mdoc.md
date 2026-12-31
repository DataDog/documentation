RUM Browser SDK (リアルユーザーモニタリングのブラウザー向けソフトウェア開発キット) は、ユーザーセッション中のユーザーインタラクションを自動的に検出し、アプリケーション内のすべてのクリックを手動で計測しなくても、ユーザーの行動に関する情報を提供します。ユーザーインタラクションデータを使用して、以下を行います:

* 主要なインタラクションのパフォーマンスを把握する(例: [{% ui %}Add to cart{% /ui %}](カートに追加) ボタンのクリック)
* 機能の採用状況を定量化する
* 特定のブラウザエラーにつながった手順を特定する

## ユーザーインタラクションの自動追跡 {% #automatically-track-user-interactions %}

自動クリック追跡を有効にするには、SDK (ソフトウェア開発キット) の初期化時に `trackUserInteractions: true` を設定します:

```javascript
window.DD_RUM.init({
    ...
    trackUserInteractions: true,
});
```

RUM Browser SDK は、クリックを自動的に追跡してクリックアクションを生成します。1 回のクリックアクションは通常 1 回のユーザークリックを表しますが、同じ要素が連続して複数回クリックされた場合は、単一のアクションとみなされます([レイジクリック][1]を参照)。

SDK は、クリックのたびにページのアクティビティを監視することで、アクションの読み込み時間を計算します。ページのアクティビティがなくなった時点で、アクションは完了とみなされます。詳細については、[ページアクティビティの計算方法][2]を参照してください。

### クリックアクションの命名 {% #declare-a-name-for-click-actions %}

Datadog Browser SDK for RUM は、クリックアクションの名前を取得するために複数の方法を使用します。より詳細に制御するには、クリック可能な要素(またはその親要素)に、アクションの命名に使用する `data-dd-action-name` 属性を定義します。

例: 

```html
<a class="btn btn-default" href="#" role="button" data-dd-action-name="Login button">Try it out!</a>

<div class="alert alert-warning" role="alert" data-dd-action-name="Dismiss alert">
    <span class="glyphicon glyphicon-exclamation-sign" aria-hidden="true"></span>
    <span class="visually-hidden">Error:</span>
    Enter a valid email address
</div>
```

[バージョン 2.16.0][3] 以降では、`actionNameAttribute` 初期化パラメータを使用して、アクションの命名に使用するカスタム属性を指定できます。

例: 

```html
<script>
  window.DD_RUM.init({
    ...
    trackUserInteractions: true,
    actionNameAttribute: 'data-custom-name',
  ...
  })
</script>

<a class="btn btn-default" href="#" role="button" data-custom-name="Login button">Try it out!</a>
```

要素に両方の属性が存在する場合は、`data-dd-action-name` が優先されます。

#### アクション名の計算方法 {% #how-action-names-are-computed %}

Datadog Browser SDK は、以下の方法でクリックアクション名を決定します:

1. クリックされた要素(またはその親要素のいずれか)に `data-dd-action-name` 属性または上記のカスタム属性が明示的に設定されている場合、その値がアクション名として使用されます。
2. 明示的なアクション名属性が設定されておらず、`enablePrivacyForActionName` が有効になっている場合、アクション名は `Masked Element` に設定されます。
3. それ以外の場合、要素の種類に応じて、SDK は要素またはその親要素の `label`、`placeholder`、`aria-label` などの属性を使用してアクション名を作成します。これらの属性がいずれも見つからない場合、SDK は内部テキストをアクション名として使用します。

### 機密データ(PII (個人を特定できる情報) / PHI (保護対象医療情報) / CHD (カード会員データ))の漏洩防止 {% #prevent-sensitive-data-leaks-pii-phi-chd %}

ユーザーインタラクション追跡が有効になっている場合、ユーザーが操作した要素を特定するための情報に、ページに含まれる機密情報や個人データが含まれる可能性があります。

Datadog に送信する情報を制御するには、[プライバシーオプションでアクション名をマスクする][4]、[アクション名を手動で設定する](#declare-a-name-for-click-actions)、または Datadog Browser SDK for RUM で[グローバルスクラビングルールを実装する][5]方法を使用します。

#### すべてのアクション名のマスク {% #mask-all-action-names %}

すべてのアクション名をデフォルトでマスクするには、`defaultPrivacyLevel` を `mask` に設定します:

```javascript
window.DD_RUM.init({
    ...
    trackUserInteractions: true,
    defaultPrivacyLevel: 'mask',
});
```

これらの設定では、すべてのアクション名が `Masked Element` に置き換えられます。`data-dd-action-name` 属性で明示的に設定されたアクション名は引き続き表示されるため、その他のアクション名をマスクしたまま、特定のアクション名だけを表示できます。

RUM Browser SDK v5 および v6 では、アクション名のプライバシー保護はデフォルトで有効になっていませんでした。古い SDK でアクション名のプライバシー保護を有効にするには、`enablePrivacyForActionName` を `true` に設定します。[Browser SDK アップグレードガイド][6]を参照してください。

{% alert level="info" %}
アプリケーションで JavaScript バンドラーを使用している場合、[プライバシープラグイン][7]がビルド時に安全な文字列の許可リストを生成するため、RUM Browser SDK は機密データをマスクしながら有用なアクション名を保持できます。
{% /alert %}

## アクションの手動追跡とカスタムイベントの送信 {% #manually-track-actions-and-send-custom-events %}

ユーザーインタラクションの収集を拡張するには、`addAction` API を使用してカスタムアクションを送信します。これらのカスタムアクションは、ユーザーセッション中に発生するイベントに関連する情報を送信します。

{% tabs %}
{% tab label="NPM" %}

```javascript
import { datadogRum } from '@datadog/browser-rum';

datadogRum.addAction('checkout', {
    cart: {
        amount: 42,
        currency: 'USD',
    },
});
```

{% /tab %}
{% tab label="CDN (コンテンツ配信ネットワーク) 非同期" %}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.addAction('checkout', {
        cart: {
            amount: 42,
            currency: 'USD',
        },
    });
})
```

{% /tab %}
{% tab label="CDN sync" %}

```javascript
window.DD_RUM && window.DD_RUM.addAction('checkout', {
    cart: {
        amount: 42,
        currency: 'USD',
    },
});
```

{% /tab %}
{% /tabs %}

詳細については、[カスタムアクションの送信][8]を参照してください。

## アクションの制限とサンプリング {% #action-limits-and-sampling %}

Datadog RUM Browser SDK がセッションまたはページごとに追跡できるクリックやカスタムアクションなどのユーザーアクション数に、厳密な制限はありません。ただし、個々のイベントサイズと送信されるペイロードには技術的な制限があります。詳細については、[トラブルシューティング][9]を参照してください。以下も考慮してください。

* **サンプリング** - SDK は個々のアクションをサンプリングしません。Datadog に送信するデータ量を制御するには、`sessionSampleRate` を設定して一定割合のセッションを収集するか、`trackUserInteractions` を `false` に設定して自動クリック追跡を無効にします。詳細については、[セッションの管理][10]を参照してください。
* **パフォーマンス** - SDK はイベントをまとめて定期的に送信します。クリックの繰り返しなど、高頻度のアクションが発生する場合、SDK は大量のイベント送信を避けるため、レイジクリックの検出などによってアクションの重複を排除したり、グループ化したりすることがあります。

大量のユーザーアクションが予想される場合は、セッションのサンプリングレートの調整を検討し、Datadog のイベント使用量を監視します。

アクションについて収集される属性とタイミングのテレメトリについては、[収集されるデータ][11]を参照してください。

[1]: /ja/real_user_monitoring/setup/enable_rum/track_frustration_signals/?platform=browser
[2]: /ja/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=browser#how-page-activity-is-calculated
[3]: https://github.com/DataDog/browser-sdk/blob/main/CHANGELOG.md#v2160
[4]: /ja/data_security/real_user_monitoring/#mask-action-names
[5]: /ja/real_user_monitoring/enrich_rum_data/modify_or_drop_rum_events/?platform=browser
[6]: /ja/real_user_monitoring/guide/browser-sdk-upgrade/#new-default-for-defaultprivacylevel
[7]: /ja/real_user_monitoring/setup/additional_plugins/?platform=browser#privacy-plugin
[8]: /ja/real_user_monitoring/guide/send-rum-custom-actions
[9]: /ja/real_user_monitoring/reference/troubleshooting/?platform=browser
[10]: /ja/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=browser#configure-the-session-sample-rate
[11]: /ja/real_user_monitoring/setup/data_collected/?platform=browser#action-attributes

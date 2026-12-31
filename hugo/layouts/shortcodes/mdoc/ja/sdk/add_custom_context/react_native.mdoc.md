{% alert level="info" %}
カスタム属性は、ID、フラグ、短いラベルなど、用途を絞った小さな情報を格納するためのものです。イベントのサイズが大幅に増加してパフォーマンスに影響する可能性があるため、完全な HTTP レスポンスのペイロードなど、大きなオブジェクトを付加しないでください。
{% /alert %}

## グローバル属性を追加する{% #add-global-attributes %}

グローバル属性を保持することで、A/B テストの設定、広告キャンペーンの流入元、カートの状態など、特定のセッションに関する情報を追跡できます。これらの属性は、今後のすべての Logs、Spans、RUM イベントに付加されます。

### 複数のグローバル属性を追加する{% #add-multiple-global-attributes %}

`addAttributes` を使用して、一度に複数の属性を追加または更新します。

```js
DdSdkReactNative.addAttributes({
    profile_mode: 'wall',
    chat_enabled: true,
    campaign_origin: 'example_ad_network'
});
```

### 単一のグローバル属性を追加する{% #add-a-single-global-attribute %}

単一の属性を追加または更新する場合は、`addAttribute` を使用します。

```js
DdSdkReactNative.addAttribute('profile_mode', 'wall');
DdSdkReactNative.addAttribute('chat_enabled', true);
```

属性が既に存在する場合、その値は上書きされます。

### 単一のグローバル属性を削除する{% #remove-a-single-global-attribute %}

`removeAttribute` を使用して、グローバルコンテキストから特定の属性を削除します。

```js
DdSdkReactNative.removeAttribute('campaign_origin');
```

削除後、その属性は今後の Logs、Spans、RUM イベントには付加されなくなります。

### 複数のグローバル属性を削除する{% #remove-multiple-global-attributes %}

`removeAttributes` を使用して、一度に複数の属性を削除します。

```js
DdSdkReactNative.removeAttributes([
    'profile_mode',
    'chat_enabled'
]);
```

これは、ユーザーがログアウトしたときや機能フローを終了したときなど、セッション固有のデータをクリーンアップする場合に便利です。

**注**: 属性キー名にはスペースや特殊文字を使用しないでください。例えば、`"Account Tier"` の代わりに `"account_tier"` を使用します。スペースや特殊文字を含むキーは、Datadog UI でファセットとして使用できません。

## 個々のイベントに属性を追加する{% #add-attributes-to-individual-events %}

単一のビュー、アクション、エラー、またはリソースに属性を追加するには、そのイベントを追跡する際に属性を渡します。詳細については、以下を参照してください: 

- [ナビゲーションの追跡][1]
- [Track User Interactions][2]
- [Track Errors][3]
- [ネットワークリクエストの追跡][4]

[1]: /ja/real_user_monitoring/setup/enable_rum/track_navigation/?platform=react_native
[2]: /ja/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=react_native
[3]: /ja/real_user_monitoring/setup/enable_rum/track_errors/?platform=react_native
[4]: /ja/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=react_native

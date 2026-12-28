`beforeSendRum` を使用して、SDK (ソフトウェア開発キット) が Datadog に送信する前に、メインプロセスとレンダラーからの RUM (リアルユーザーモニタリング) イベントを変更または破棄します。コールバックは、イベントと、そのイベントの `source` (`'main'` または `'renderer'`) を含むオブジェクトを受け取ります。

```typescript
await init({
  // ...
  beforeSendRum: (event, { source }) => {
    if (event.type === 'error') {
      event.error.message = event.error.message.replace(/token=[^&\s]+/g, 'token=[REDACTED]');
      event.error.stack = event.error.stack?.replace(/token=[^&\s]+/g, 'token=[REDACTED]');
    }
    if (source === 'main' && event.context?.internal === true) {
      return false;
    }
    return true;
  },
});
```

## RUM イベントの破棄 {% #drop-rum-events %}

イベントを破棄するには `false` を返します。それ以外の値を返した場合、イベントは保持されます。ビュー、実行コンテキスト、およびネイティブクラッシュイベントは破棄できません。

## 変更可能な属性{% #modifiable-attributes %}

以下のフィールドを変更できます。

- すべてのイベント: `context`、`service`、`version`、および `execution_context.name`
- レンダラーイベント: `view.name`、`view.url`、および `view.referrer`
- レンダラービューイベント: `view.performance.lcp.resource_url`
- エラー: `error.message`、`error.stack`、`error.handling_stack`、`error.resource.url`、`error.fingerprint`、および `_dd.debug_ids`
- リソース: `resource.url`、GraphQL 変数、リクエストおよびレスポンスヘッダー、WebSocket のクローズ理由およびプロトコル
- アクション: `action.target.name`
- ロングタスク: スクリプトソース URL (Uniform Resource Locator)、インボーカー、および `_dd.debug_ids`

識別子、セッション、アプリケーションなどの他のすべてのフィールドは変更されません。

`beforeSendRum` コールバックを作成する際は、以下を考慮してください。

- このコールバックは同期的に実行されます。高速に処理してください。
- 編集可能な文字列フィールドは、文字列のままである必要があります。フィールドをクリアするには、空の文字列に設定します。フィールドの削除、または `null` や `undefined` への設定は無視されます。
- コールバックがエラーをスローした場合、SDK はそのエラーをログに記録し、イベントを変更せずに送信します。
- SDK は個人を特定できる情報 (PII) を自動的に検出しません。

## レンダラーイベント{% #renderer-events %}

レンダラーからのイベントは、まず [Browser SDK][1] の `beforeSend` コールバックを通過し、メインプロセスがコンテキストを追加した後に `beforeSendRum` を通過します。`beforeSendRum` でレンダラーイベントを破棄すると、そのアップロードは阻止されますが、Browser SDK がすでにカウントした内容や、Electron SDK がセッションですでに記録したアクティビティが取り消されることはありません。

[1]: /ja/real_user_monitoring/enrich_rum_data/modify_or_drop_rum_events/?platform=browser

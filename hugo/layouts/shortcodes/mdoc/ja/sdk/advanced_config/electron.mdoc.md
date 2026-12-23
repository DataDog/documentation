<!--
This partial contains advanced configuration instructions for the Electron SDK.
-->

Electron SDK をまだ設定していない場合は、[Electron セットアップ手順][ac-intro-1]に従います。

[ac-intro-1]: /real_user_monitoring/setup/install/?platform=electron

## 初期化パラメータ {% #initialization-parameters %}

これらのパラメータをメインプロセスで `init` に渡します。

| パラメータ | 型 | 必須 | デフォルト | 説明 |
|-----------|------|----------|---------|-------------|
| `clientToken` | `string` | Yes | | Datadog クライアントトークン。|
| `applicationId` | `string` | はい | | RUM アプリケーション ID。 |
| `site` | `string` | はい | | Datadog サイト (例: `datadoghq.com`、`datadoghq.eu`、`us3.datadoghq.com`、`us5.datadoghq.com`、`ap1.datadoghq.com`、`ap2.datadoghq.com`、`ddog-gov.com`、または `us2.ddog-gov.com`)。|
| `service` | `string` | はい | | サービス名。|
| `allowedRendererHosts` | `string[]` | はい | | メインプロセスを通じてレポートすることが許可されているレンダラーのホスト名。[許可されたレンダラーホスト][ac-init-1]を参照します。|
| `env` | `string` | いいえ | | アプリケーション環境。|
| `version` | `string` | いいえ | | アプリケーションバージョン。|
| `sessionSampleRate` | `number` | いいえ | `100` | 収集するセッションの割合（`0`から`100`まで）。`0`はセッションを収集せず、`100`はすべてのセッションを収集します。|
| `trackingConsent` | `'granted' \| 'pending' \| 'not-granted'` | いいえ | `'granted'` | エンドユーザーの初期トラッキング同意。[トラッキング同意][ac-init-2]を参照します。|
| `logsSampleRate` | `number` | いいえ | `100` | 各ログを個別にサンプリングして保持する割合（`0`から`100`まで）。メインプロセスのログ、およびメインプロセスを経由するレンダラーのログに適用されます。[Electron ログ収集][ac-init-3]を参照します。|
| `traceSampleRate` | `number` | いいえ | `100` | 一致する`traceSamplingRules`ルールがない場合に保持するメインプロセスのトレースの割合（`0`から`100`まで）。|
| `traceSamplingRules` | `TraceSamplingRule[]` | いいえ | `[]` | メインプロセストレースの順序付きサンプリングルール。[トレースサンプリングルール][ac-init-4]を参照します。|
| `sessionReplaySampleRate` | `number` | いいえ | `0` | サンプリングされたセッションのうち、Session Replay を記録するセッションの割合 (`0` から `100` まで)。`0` は Session Replay を無効にします。[Session Replay][ac-init-5]を参照します。|
| `profilingSampleRate` | `number` | いいえ | `0` | サンプリングされたセッションのうち、プロファイリングされるものの割合（`0`から`100`まで）。`0`はレンダラーのプロファイリングを無効にします。[プロファイリング][ac-init-6]を参照します。|
| `defaultPrivacyLevel` | `'mask' \| 'allow' \| 'mask-user-input'` | いいえ | `'mask'` | レンダラーにおける Session Replay のデフォルトのプライバシーレベル。[Session Replay のプライバシーオプション][ac-init-7]を参照します。|
| `batchSize` | `'SMALL' \| 'MEDIUM' \| 'LARGE'` | いいえ | `'MEDIUM'` | バッチファイルを早期に閉じるサイズのしきい値: `SMALL` は 16 KiB、`MEDIUM` は 512 KiB、`LARGE` は 4 MiB です。|
| `uploadFrequency` | `'RARE' \| 'NORMAL' \| 'FREQUENT'` | いいえ | `'NORMAL'` | SDK が保留中のバッチをアップロードする頻度と、イベントが蓄積される期間: `RARE` は 30 秒、`NORMAL` は 10 秒、`FREQUENT` は 5 秒です。|
| `beforeSendRum` | `RumBeforeSend` | いいえ | | RUM イベントを送信前に変更または破棄します。[RUM イベントの変更または破棄][ac-init-8]を参照します。|
| `beforeSendLog` | `LogBeforeSend` | いいえ | | メインプロセスのログと、メインプロセスを経由するレンダラーのログを変更または破棄します。[ログのフィルタリングとスクラブ][ac-init-9]を参照します。|

{% alert level="info" %}
`sessionReplaySampleRate`および`profilingSampleRate`は、サンプリングされたセッションにのみ適用されます。`sessionSampleRate: 0` を使用すると、Session Replay を記録するセッションはなく、プロファイリングされるセッションもありません。
{% /alert %}

[ac-init-1]: #allowed-renderer-hosts
[ac-init-2]: /real_user_monitoring/setup/enable_rum/manage_data_collection/?platform=electron#tracking-consent
[ac-init-3]: /logs/log_collection/electron/
[ac-init-4]: /real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=electron#trace-sampling-rules
[ac-init-5]: /session_replay/setup_and_configuration/?platform=electron
[ac-init-6]: /real_user_monitoring/enrich_rum_data/collect_frontend_profiles/?platform=electron
[ac-init-7]: /session_replay/privacy_options/?platform=electron
[ac-init-8]: /real_user_monitoring/enrich_rum_data/modify_or_drop_rum_events/?platform=electron
[ac-init-9]: /logs/log_collection/electron/#filter-and-scrub-logs

## 許可されたレンダラーホスト {% #allowed-renderer-hosts %}

`allowedRendererHosts`は、メインプロセスを通じてレポート可能なレンダラーを一覧表示します。許可されていないレンダラーは Browser SDK を単独で実行し、そのイベントはメインプロセスを経由しません。

| 値 | 許可対象 |
|-------|--------|
| `['example.com']` | `example.com` とそのすべてのサブドメイン上のレンダラー。|
| `['*.example.com']` | `example.com`のサブドメインのみ。|
| `['myapp']` | ホスト名 `myapp` を持つカスタムプロトコルを使用するレンダラー (例: `app://myapp/index.html`)。|
| `['file://']` | すべての `file://` レンダラー。`file://`では、パスレベルのフィルタリングはできません。|
| `['*']` | すべてのレンダラー（`file://`を含む）。|
| `[]` | レンダラーなし。|

`app://` のようなカスタムプロトコルの場合は、`://` と最初の `/` の間にあるホスト名を使用します。

{% alert level="warning" %}
`['*']` は開発時にのみ使用します。本番環境では、アプリケーションが読み込む特定のホスト名を列挙します。
{% /alert %}

## 操作の追跡{% #track-operations %}

ログインやチェックアウトなど、ユーザー向けの重要なワークフローのステップをメインプロセスから追跡するには、`startOperation`、`succeedOperation`、および `failOperation` を使用します。[重要な操作の追跡][ac-ops-1]を参照します。

## RUM データのエンリッチ{% #enrich-rum-data %}

RUM イベントにカスタムコンテキストやユーザー情報などを追加するには、[RUM データのエンリッチ][ac-ops-2]を参照します。

[ac-ops-1]: /real_user_monitoring/track_critical_operations/
[ac-ops-2]: /real_user_monitoring/enrich_rum_data/

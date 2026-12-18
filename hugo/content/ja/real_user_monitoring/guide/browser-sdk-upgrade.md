---
description: 破壊的変更、新機能、互換性の更新を伴う RUM Browser SDK のメジャーバージョン間移行のアップグレードガイド
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/
  tag: ドキュメント
  text: Explorer で RUM データを可視化する
- link: https://www.datadoghq.com/blog/session-replay-datadog/
  tag: ブログ
  text: Datadog Session Replay を使用して、リアルタイムのユーザーセッションを表示する
title: RUM Browser SDK をアップグレードする
---
## 概要 {#overview}

このガイドに従って、Browser RUM SDK と Browser Logs SDK のメジャーバージョン間を移行します。機能と対応範囲の詳細については、[SDK ドキュメント][26]を参照します。

## v6 から v7 への移行 {#from-v6-to-v7}

v7 SDK では、プライバシーのデフォルト設定が改善され、非推奨のオプションが削除され、SDK の内部構造が最新化されました。ほとんどの変更には、設定の更新が必要です。

SDK をアップグレードする際は、以下の破壊的変更に注意してください。変更点は影響範囲ごとにグループ化されています。

<div class="alert alert-tip"> エージェントスキルをサポートする AI コーディングアシスタントを使用している場合は、<a href="https://github.com/datadog-labs/agent-skills/blob/main/dd-browser-sdk/upgrade-v7/SKILL.md"><code>upgrade-browser-sdk-v7</code> スキル</a> を適用して、以下の移行手順の大部分を自動化できます。</div>

### コア {#core}

#### セッションマネージャーの書き換え {#session-manager-rewrite}

セッションを追跡するシステムが書き換えられ、データの信頼性が向上し、課金の不一致が削減されました。設定によっては、セッション数に変化が見られる場合があります。

#### 決定論的なサンプリング判定 {#deterministic-sampling-decisions}

以前は、サンプリング判定はセッション作成時に 1 回だけ行われ、保存されていました。v7 では、セッション ID とサンプリングレートから必要に応じてサンプリング判定が計算されるため、SDK を初期化するページにかかわらず一貫性が保たれます。ページ間で異なるサンプリングレートを使用している場合、それらのレートは一貫して適用されます。

<div class="alert alert-warning">v7 へのアップグレードにより、RUM セッション ID に基づく分散トレースの決定論的サンプリングが導入されます。その結果、RUM without Limits&trade; を使用している場合、関連するトレースがサンプリングされたセッションがインデックスされる可能性が大幅に高まります。設定を変更しなくても、既存の Cross-Product Retention Filters によって、より多くのトレースが保持されます。<br><br>クロスプロダクト Retention Filters (RUM にリンクされた APM トレースなど)がある場合、<strong>インデックスされたスパンの量が増加</strong>し、<strong>コストが高くなる</strong>可能性があります。アップグレード後に、Retention Filter の設定と推定スパン量を確認します。</div>

#### セッションストアキーの名前変更 {#session-store-key-renamed}

新しいセッションマネージャーは互換性のないストレージ形式を使用するため、セッションストレージキーが `_dd_s` から `_dd_s_v2` に変更されました。アップグレード時に、既存のセッションは `_dd_s` から自動的に移行されます。

**注**: アップグレード後に v6 にロールバックした場合、v6 SDK は `_dd_s_v2` キーを読み取らないため、新しいセッションが開始されます。特定の Cookie 名を許可リストに登録する CSP または Cookie ポリシーがある場合は、`_dd_s_v2` を追加します。

#### CDN バンドル URL の更新 {#update-the-cdn-bundle-url}

Datadog CDN から SDK を読み込む場合は、バンドル URL のバージョン部分を `v6` から `v7` に更新します。これはすべてのバンドルに適用されます。

| Bundle   | URL                                                                     |
| -------- | ----------------------------------------------------------------------- |
| RUM      | `https://www.datadoghq-browser-agent.com/<SITE>/v7/datadog-rum.js`      |
| RUM Slim | `https://www.datadoghq-browser-agent.com/<SITE>/v7/datadog-rum-slim.js` |
| Logs     | `https://www.datadoghq-browser-agent.com/<SITE>/v7/datadog-logs.js`     |

`<SITE>` を Datadog サイト (例: `us1`、`us3`、`us5`、`eu1`、`ap1`、`ap2`、または `uk1`)に置き換えます。サイトの URL については、[セットアップドキュメント][26]を参照します。

#### CDN バンドルでの ESM (ECMAScript Modules)動的インポートの使用 {#cdn-bundles-use-esm-dynamic-imports}

CDN バンドルは CommonJS の代わりに ESM 動的インポートを使用するため、webpack のオーバーヘッドとバンドル全体のサイズが削減されます。CDN スニペットを使用する場合は、script タグに `crossorigin` 属性を追加します。

```html
<script src="https://www.datadoghq-browser-agent.com/..." crossorigin="anonymous"></script>
```

スニペットの完全な例については、[セットアップドキュメント][26]を参照します。

#### ES2020 ブラウザベースライン {#es2020-browser-baseline}

互換性シムやポリフィルを削除してバンドルサイズを削減するため、ES2020 より前のブラウザのサポートを終了しました。サポートされている最小バージョンは、Chrome 80 以降、Firefox 78 以降、Safari 14 以降です。推定影響: カバレッジが約 0.048% 減少

古いブラウザのサポートを継続するには、Browser SDK v6 以前を引き続き使用します。

#### 削除されたオプション {#removed-options}

| 非推奨のオプション (v6 以前) | 代替オプション (v7)                                       |
| --------------------------------- | ------------------------------------------------------ |
| `betaEncodeCookieOptions`         | Cookie のエンコーディングは常に有効です。                    |
| `allowFallbackToLocalStorage`     | `sessionPersistence: ['cookie', 'local-storage']` を使用します。|

### RUM {#rum}

#### `propagateTraceBaggage` デフォルトで有効 {#propagatetracebaggage-enabled-by-default}

`propagateTraceBaggage` [初期化パラメータ][28]のデフォルト値は、v7 では `true` です。baggage を伝播させると、テールベースサンプリングが可能になり、トレースからユーザーとアカウントのコンテキストにアクセスできるようになります。

クロスオリジンリクエストで分散トレースを使用する場合は、`propagateTraceBaggage: false` を設定するか、`Access-Control-Allow-Headers` レスポンスヘッダーに `baggage` を追加します。

```
Access-Control-Allow-Headers: traceparent, tracestate, baggage
```

#### `defaultPrivacyLevel` の新しいデフォルト値 {#new-default-for-defaultprivacylevel}

`defaultPrivacyLevel` のデフォルト値は v7 では `mask-user-input` です (以前は `mask`)。これにより、完全なマスキングによる制約を受けずにユーザー入力をマスクする、プライバシー保護を重視したデフォルト設定が提供されます。新しいデフォルト設定では、他のコンテンツは収集しつつ、ユーザー入力をマスクします。

完全なマスキングを維持するには、`defaultPrivacyLevel: "mask"` を明示的に設定します。

#### `enablePrivacyForActionName`デフォルトで有効 {#enableprivacyforactionname-enabled-by-default}

`enablePrivacyForActionName` のデフォルト値は v7 では `true` です。クリックアクション名は、デフォルトで `defaultPrivacyLevel` 設定に従います。オプトアウトするには、`enablePrivacyForActionName: false` を設定します。

#### `startDurationVital`および `stopDurationVital` API の変更{#startdurationvital-and-stopdurationvital-api-change}

`DurationVitalReference` オブジェクトは、`vitalKey` 文字列オプションに置き換えられました。これにより、API は `startResource`/`stopResource` および `startAction`/`stopAction`、さらに Mobile SDK と整合します。同じ名前の複数のバイタルを同時に扱うことも、引き続きサポートされます: 

```js
// Before
const ref = datadogRum.startDurationVital('myVital')
datadogRum.stopDurationVital(ref)

// After
datadogRum.startDurationVital('myVital', { vitalKey: 'uniqueKey' })
datadogRum.stopDurationVital('myVital', { vitalKey: 'uniqueKey' })
```

#### 新しい `session_renewal` ビュー読み込みタイプ {#new-session-renewal-view-loading-type}

セッションの有効期限が切れて更新されると、新しいビューは `route_change` ではなく `@view.loading_type:session_renewal` で作成されます。セッション更新時に作成されたビューも含める必要がある場合は、`@view.loading_type` でフィルタリングするダッシュボードやモニターを更新します。

#### ドキュメントリソースでの `PerformanceNavigationTiming` の使用 {#document-resource-uses-performancenavigationtiming}

初期ドキュメントリソースイベントは、以前は合成タイミングエントリを使用していました。v7 ではブラウザのネイティブ `PerformanceNavigationTiming` を直接使用するため、ドキュメントリソースの `resource.duration` 値がわずかに異なる場合があります。ドキュメントリソースの `initiatorType` は、`initial_document` から `navigation` に変更されます。

ドキュメントリソースの `performanceEntry` を検査するプラグインやドメインコンテキストハンドラーを使用している場合は、`PerformanceResourceTiming` ではなく `PerformanceNavigationTiming` を想定するように更新します。

#### 初回入力遅延 (FID: First Input Delay)の削除 {#first-input-delay-fid-removed}

Google は、Core Web Vital として FID(初回入力遅延)を Interaction to Next Paint (INP) に置き換えました。バンドルサイズを削減するため、SDK(ソフトウェア開発キット)から FID が削除されました。代わりに INP を使用します。

#### プラグイン API(アプリケーションプログラミングインターフェース): `strategy` の削除 {#plugin-api-strategy-removed}

`strategy` フィールドはプラグイン API から削除されました。`rum-react` やその他のインテグレーションを使用している場合は、コア SDK と併せて v7 にアップグレードします。

#### アクション名の計算を改善 {#improved-action-name-computation}

v7 では、SDK は DOM(ドキュメントオブジェクトモデル)構造を考慮し、要素のプライバシーレベルをより正確に適用して Shadow DOM コンテンツの処理を改善する新しい方法で、アクション名を計算します。アクション名がわずかに変わる可能性があります。`betaTrackActionsInShadowDom`オプションは削除されました。

#### BFCache(バックフォワードキャッシュ)ナビゲーションの常時追跡 {#bfcache-navigations-always-tracked}

Back/Forward Cache からの復元は、`@view.loading_type:bf_cache` を持つ個別のビューとして追跡され、読み込み時間と Core Web Vitals も正確に記録されます。`trackBfCacheViews`オプションは削除されました。

#### 初期リクエストの常時収集 {#early-requests-always-collected}

SDK が初期化される前に発生したリソースやリクエストは、自動的にキャプチャされます。そうした初期リソースの一部では、ステータスコードなどのプロパティが欠落している場合があります。`trackEarlyRequests`オプションは削除されました。

#### 非同期チャンクのファイル名に `datadog` プレフィックスを付与 {#async-chunk-file-names-prefixed-with-datadog}

非同期チャンクのファイル名には `datadog` プレフィックスが含まれます (例: `datadog-rum-recorder.js`)。古い名前に一致する CSP(コンテンツセキュリティポリシー)やキャッシュルールがある場合は、それに応じて更新します。

### Logs {#logs}

#### Logs に必要なセッションマネージャー {#logs-require-a-session-manager}

Logs は常にセッションマネージャーを使用するため、Logs イベントは一貫してセッション ID(識別子)に関連付けられます。Cookie もローカルストレージも利用できない場合、SDK はデータを送信せず、警告をログに記録します。以前は、ストレージがなくても Logs は起動していました。

メモリ上のセッションを明示的に有効にするには、`sessionPersistence: 'memory'` を使用します。ワーカー環境では、このフォールバックは自動的に行われます。

#### `forwardErrorsToLogs`および `forwardConsoleLogs` は独立しています {#forwarderrorstologs-and-forwardconsolelogs-are-independent}

以前は、`forwardErrorsToLogs` を有効にすると `console.error` の呼び出しも暗黙的に転送されていました。v7 では、これらのオプションは完全に独立しています。何を転送するかを正確に制御できます。`forwardErrorsToLogs` は未処理のエラーのみを制御します。

以前の動作を維持するには、`error` を `forwardConsoleLogs` 配列に追加します: 

```js
DD_LOGS.init({
  forwardConsoleLogs: ['error', 'warn'],
})
```

#### キャンセルされたリクエストのネットワークエラーを破棄 {#network-errors-for-canceled-requests-are-dropped}

アプリケーションによってキャンセルされたリクエスト (中止された fetch または XHR(XMLHttpRequest)) は、ネットワークエラーログを生成しなくなりました。これにより、エラー追跡におけるノイズが削減されます。

#### 削除されたオプション {#removed-options-1}

| 非推奨のオプション (v6 以前) | 代替 (v7)                                                           |
| --------------------------------- | -------------------------------------------------------------------------- |
| `usePciIntake`                    | 標準のインテークは PCI(Payment Card Industry) に準拠しています。必要に応じて [CSP][18] を更新します。|

### Session Replay {#session-replay}

#### 新しいデータ形式 {#new-data-format}

v7 では、セッションリプレイはよりコンパクトな新しいデータ形式を使用し、帯域幅の使用量を大幅に削減します。セッションリプレイデータは Browser SDK API を通じて直接公開されないため、この変更を採用するための操作は不要です。

## v5 から v6 へ {#from-v5-to-v6}

v6 の主な改善点は、バンドルサイズの削減です。IE11 のサポートを終了し、遅延読み込みを活用することで、RUM(リアルユーザーモニタリング)バンドルのサイズは 10%、Logs バンドルのサイズは 9% 近く削減されました。
さらに、いくつかのデフォルト初期化パラメータを変更し、将来の改善に向けた準備を行いました。

SDK をアップグレードする際は、以下の破壊的変更に注意してください。

### 破壊的変更{#breaking-changes}

#### ブラウザサポート{#browser-support}

IE11 およびその他の古いブラウザのサポートは終了しました。ブラウザは ES2018 以上をサポートしている必要があります。
古いブラウザで Datadog を使用するには、Browser SDK v5 以前を引き続き使用できます。

#### tracecontext プロパゲーターの使用時に tracestate ヘッダーを追加 {#add-tracestate-header-when-using-tracecontext-propagator}

デフォルトの `tracecontext` プロパゲーターは、トレースの帰属先をより正確に特定できる追加のメタデータを含む新しい `tracestate` ヘッダーを送信するようになりました。このプロパゲーターを使用している場合は、既存の `traceparent` ヘッダーに加えて、トレース対象のすべてのエンドポイントでこの新しいヘッダーを許可する必要があります: 

```
Access-Control-Allow-Headers: traceparent, tracestate
```

#### `site` オプションの型定義を厳密化 {#strongly-type-site-option}

`site` オプションの型定義がより厳密になりました。TypeScript を使用している場合、標準外の値を使用するとエラーが発生する可能性があります。RUM データを標準外の URL に送信するには、[proxy][27] を使用することをお勧めします。

#### アクション、リソース、LongTask の追跡がデフォルトで有効化 {#tracking-actions-resources-and-longtask-are-now-enabled-by-default}

ユーザーインタラクション、リソース、ロングタスクは、デフォルトで追跡されるようになりました。この変更は請求に影響しません。オプトアウトするには、[初期化パラメータ][28] の `trackUserInteractions`、`trackResources`、`trackLongTasks` を `false` に設定します。

#### Long Animation Frames を Long Tasks として収集 {#collect-long-animation-frames-as-long-tasks}

サポートされているブラウザでは、Long Tasks の代わりに [Long Animation Frames][35] が収集されるようになりました。RUM Explorer のイベントタイプは引き続き `long_task` ですが、各イベントには Long Animation Frame に関する情報が含まれます。

#### Cookie の有効期限を延長 {#increased-cookies-expiration-date}

匿名ユーザーの追跡をサポートするため、セッション Cookie (`_dd_s`) の有効期限が 1 年に延長されました。オプトアウトするには、[初期化パラメータ][28] の `trackAnonymousUser` を `false` に設定します。

#### Removed useCrossSiteSessionCookie initialization parameter {#removed-usecrosssitesessioncookie-initialization-parameter}

`useCrossSiteSessionCookie` は非推奨となり、現在はサポートされていません。代わりに [初期化パラメータ][28] の `usePartitionedCrossSiteSessionCookie` を使用します。

#### Session Replay の遅延読み込み {#lazy-load-session-replay}

Session Replay モジュールは、[動的インポート][30] を使用して遅延読み込みされるようになりました。これにより、Session Replay 用にサンプリングされたセッションでのみモジュールが読み込まれるため、それ以外のセッションのバンドルサイズが削減されます。

**NPM 経由で SDK を使用している場合**、バンドラーが動的インポートをサポートしていることを確認してください。ほとんどの最新のバンドラーはこの機能を標準でサポートしていますが、一部のバンドラーでは設定の変更が必要になる場合があります。バンドラーのドキュメントで次のガイダンスを参照します: [Webpack][31]、[Esbuild][32]、[Rollup][33]、[Parcel][34]。

**CDN(コンテンツ配信ネットワーク)経由で SDK を使用している場合**、破壊的変更はありません。ただし、メインスクリプトが読み込まれることに加えて (たとえば、
`datadog-rum.js`)、SDK は必要に応じて追加のチャンクを動的に読み込む点に注意してください (たとえば、
`recorder-d7628536637b074ddc3b-datadog-rum.js`).

#### サンプリングされていないトレースにトレースコンテキストを注入しない設定 {#do-not-inject-trace-context-for-non-sampled-traces}

Browser SDK でトレースがサンプリングされない場合にバックエンドサービスのサンプリング決定が適用されるよう、`traceContextInjection` 初期化パラメータのデフォルト値が `sampled` に更新されました。詳細については、[RUM とトレースの接続に関するドキュメント][29] を参照します。

**注**: `traceSampleRate`を 100% (デフォルト) で使用している場合、この変更による影響はありません。



### 将来の破壊的変更{#future-breaking-changes}

#### Datadog の取り込みリクエストの圧縮の有効化{#enabling-compression-for-datadog-intake-requests}

Datadog の取り込みリクエストの圧縮は、将来のメジャーバージョンでデフォルトで有効になります。
Datadog は、`compressIntakeRequests` [初期化パラメータ][28]を使用して今すぐ圧縮を有効にすることを推奨します。
圧縮は Worker スレッドで実行されるため、コンテンツセキュリティポリシーの設定が必要です。詳細については、[CSP ガイドライン][18]を参照します。

## v4 から v5 への移行{#from-v4-to-v5}

v5では、以下の変更などが導入されています。

- Session Replayの新しい設定とプライバシーのデフォルト値
- フラストレーションシグナルの自動収集
- パフォーマンスメトリクスの更新
- SDKパラメータとAPIの更新

SDK をアップグレードする際は、以下の破壊的変更にご注意ください。変更点は影響範囲ごとにグループ化されています。

### 全般{#general}

#### SDK 初期化パラメータ{#sdk-initialization-parameters}

**必要な対応**: v5 では、非推奨のパラメータを新しい同等のパラメータに置き換えます。古いパラメータ名は v5 では使用できません。

| 非推奨のパラメータ名 (v4 以前) | 新しいパラメータ名 (v5) |
|-------------------------------------------|-------------------------|
| proxyUrl | proxy |
| sampleRate | sessionSampleRate |
| allowedTracingOrigins | allowedTracingUrls |
| tracingSampleRate | traceSampleRate |
| trackInteractions | trackUserInteractions |
| premiumSampleRate | sessionReplaySampleRate |
| replaySampleRate | sessionReplaySampleRate |

#### パブリック API {#public-apis}

**必要な対応**: 非推奨の API を新しい同等の API に置き換えます。古いAPIはv5では使用できなくなりました。

| 非推奨のパラメータ名 (v4 以前) | 新しいパラメータ名 (v5) |
|-------------------------------------------|-------------------------|
| DD_RUM.removeUser | [DD_RUM.clearUser][7] |
| DD_RUM.addRumGlobalContext | [DD_RUM.setGlobalContextProperty][8] |
| DD_RUM.removeRumGlobalContext | [DD_RUM.removeGlobalContextProperty][9] |
| DD_RUM.getRumGlobalContext | [DD_RUM.getGlobalContext][10] |
| DD_RUM.setRumGlobalContext | [DD_RUM.setGlobalContext][11] |
| DD_LOGS.addLoggerGlobalContext | [DD_LOGS.setGlobalContextProperty][8] |
| DD_LOGS.removeLoggerGlobalContext | [DD_LOGS.removeGlobalContextProperty][9] |
| DD_LOGS.getLoggerGlobalContext | [DD_LOGS.getGlobalContext][12] |
| DD_LOGS.setLoggerGlobalContext | [DD_LOGS.setGlobalContext][13] |
| logger.addContext | [logger.setContextProperty][14] |
| logger.removeContext | [logger.removeContextProperty][15] |

#### インテークドメイン {#intake-domains}
v5では、以前のバージョンとは異なるインテークドメインにデータが送信されます。

**必要な対応**: [Content Security Policy (CSP)][18] の `connect-src` エントリを更新して、新しいドメインを使用するようにします。

| Datadog サイト | ドメイン |
|--------------|--------|
| US1 | `connect-src https://browser-intake-datadoghq.com` |
| US3 | `connect-src https://browser-intake-us3-datadoghq.com` |
| US5 | `connect-src https://browser-intake-us5-datadoghq.com` |
| EU1 | `connect-src https://browser-intake-datadoghq.eu` |
| US1-FED | `connect-src https://browser-intake-ddog-gov.com` |
| US2-FED | `connect-src https://browser-intake-us2-ddog-gov.com` |
| AP1 | `connect-src https://browser-intake-ap1-datadoghq.com` |
| UK1 | `connect-src https://browser-intake-uk1-datadoghq.com` |

#### 信頼されたイベント {#trusted-events}
不正確または不正なデータの収集を避けるため、v5ではユーザー操作によって生成されたイベントのみをリッスンし、スクリプトによって作成されたイベントは無視されます。詳細については、[信頼されたイベント][19]を参照してください。

**必要な対応**: プログラムによるイベントに依存しており、それらを SDK で考慮したい場合は、以下のように `__ddIsTrusted` 属性を追加します。

```javascript
const click = new Event('click')
click.__ddIsTrusted = true
document.dispatchEvent(click)
```

**必要な対応**: 自動 UI テスト環境などでプログラムによるイベントに大きく依存している場合は、`allowUntrustedEvents: true` を設定することで、すべての信頼されていないイベントを許可できます。

#### `beforeSend`戻り値の型 {#beforesend-return-type}
`beforeSend` コールバック関数はブール値を返す必要があります。

```javascript
beforeSend(event: any, context?: any) => boolean
```

実装に変更はありません。値が返されない場合、イベントは破棄されません。

**必要な対応**: イベントを保持する場合は `beforeSend` が `true` を返し、破棄する場合は `false` を返すようにします。これにより、関連する TypeScript のコンパイルエラーが解決されます。

### Session Replay {#session-replay-1}

#### Session Replay のマスキング {#session-replay-masking}

Session Replay のデフォルトのマスキング設定 `defaultPrivacyLevel` が `mask-user-input` から `mask` に変更されました。これにより、デフォルトで Session Replay の記録内のすべてのデータが非表示になり、記録の閲覧時に機密情報が露出するリスクが低くなります。詳細については、[Session Replay Browser Privacy Options][20]を参照します。

**必要な対応**: Session Replay で機密性のない HTML コンテンツやユーザーが入力したテキストなど、より多くのマスクされていないデータを確認したい場合は、`defaultPrivacyLevel` を `mask-user-input` または `allow` に設定します。

#### Session Replay 用にサンプリングされたセッションの自動記録{#automatic-recording-of-sessions-sampled-for-session-replay}
[`sessionReplaySampleRate`][21]を使用して Session Replay 用にサンプリングされたセッションは、セッション開始時に自動的に記録されます。つまり、記録を取得するために[`startSessionReplayRecording()`][22]メソッドを呼び出す必要はありません。言い換えれば、記録を取りこぼすことはありません。

**必要な対応**: 以前の記録動作を継続し、記録開始のタイミングをカスタマイズしたい場合は、`startSessionReplayRecordingManually` を `true` に設定します。

#### セッションで記録が取得された場合のみ発生する Session Replay の料金{#only-pay-for-session-replay-when-the-session-captures-a-recording}
以前の SDK バージョンでは、セッションはサンプリングによって Session Replay セッションであると判断されていました。v5 では、セッション中に記録が取得された場合にのみ、Session Replay セッションとしてカウントされます。これにより、Session Replay の使用状況をより簡単に追跡できるようになります。

**対応不要**: この動作は v5 で自動的に有効になります。

#### デフォルトの Session Replay サンプリングレート {#default-session-replay-sampling-rate}
v5 では、デフォルトの `sessionReplaySampleRate` は 100 ではなく 0 になります。サンプリングレートを指定しない場合、リプレイは記録されません。

**必要な対応**: Session Replay を使用するには、`sessionReplaySampleRate: 100` (または別のサンプリングレート) でサンプリングレートを明示的に設定します。

### RUM {#rum-1}

### APM 統合 {#apm-integration}

OpenTelemetryのサポートと利用を促進するため、デフォルトのプロパゲータータイプが変更され、`datadog`に加えて`tracecontext`が含まれるようになりました。

**必要な対応**: `allowedTracingUrls` 初期化パラメータで目的のプロパゲーターをまだ指定していない場合は、サーバーの Access-Control-Allow-Headers を設定し、`traceparent` ヘッダーも受け入れるようにします。詳細については、[RUM とトレースの接続][25]を参照します。

### セッションプランフィールド {#session-plan-field}

Session Replay の変更に伴い、`session.plan` フィールドはセッションイベントでのみ利用可能です。

**必要な対応**: 保存済みのモニターやダッシュボードのクエリを更新し、セッション以外のイベントで `session.plan` フィールドを除外します。

#### フラストレーションシグナルの自動収集 {#frustration-signals-are-collected-automatically}
フラストレーションシグナルを含むすべてのユーザーインタラクションを収集するには、`trackUserInteractions: true` を設定するだけで済みます。`trackFrustrations`パラメータを個別に設定する必要はなくなりました。

**必要な対応**: フラストレーションシグナルを追跡するには、`trackUserInteractions: true` を設定します。`trackFrustrations`パラメータは削除可能です。

#### フリーズしたページでのリソース所要時間の省略 {#resource-durations-are-omitted-for-frozen-pages}
ページがバックグラウンドに移行したことで長くなったリソースの所要時間は、リソース収集時に省略されます。例えば、ページの読み込み中にユーザーが別のタブをクリックした場合などが該当します。

**対応不要**: この動作は v5 で自動的に適用されます。

#### リソースおよびロングタスクの追跡 {#resources-and-long-task-tracking}
`replaySampleRate`や`premiumSampleRate`（いずれも非推奨）の代わりに`sessionReplaySampleRate`を使用する場合は、リソースとロングタスクを明示的に設定する必要があります。

**必要な対応**: これらのイベントを収集するには、`trackResources` と `trackLongTasks` が `true` に設定されていることを確認します。

#### リソースメソッド名はすべて大文字です {#resource-method-names-are-in-uppercase}
大文字と小文字の違い（POSTとpostなど）によって同じメソッド名に異なる値が割り当てられるのを避けるため、メソッド名はすべて大文字で送信されるようになりました。

**必要な対応**: モニターまたはダッシュボードのクエリを更新し、`resource.method` フィールドで大文字の値を使用します。

#### `beforeSend`アクションイベント {#beforesend-action-event}
`beforeSend` API を使用すると、収集されたイベントのコンテキスト情報にアクセスできます([RUM データのエンリッチと制御][23]を参照)。

フラストレーションシグナルの導入に伴い、1 つのアクションイベントを複数の DOM イベントに関連付けることができるようになりました。

このアップデートに伴い、`context.event` 属性は削除され、代わりに `context.events` 属性が使用されるようになりました。

**必要な対応**: `beforeSend` コードを更新し、`context.event` の代わりに `context.events` を使用します。

```javascript
beforeSend: (event, context) => {
  if (event.type === 'action' && event.action.type === 'click') {
    // accessing browser events related to the action event
    // before, single event: context.event
    // now, multiple events: context.events
  }
}
```

#### `beforeSend` フォアグラウンド期間中 {#beforesend-in-foreground-periods}
`view.in_foreground_periods` 属性は SDK から送信されるのではなく、バックエンドで直接計算されます。

**必要な対応**: `beforeSend` コードから `view.in_foreground_periods` を削除します。特定のユースケースでこの属性に依存していた場合は、[サポート][24]までお問い合わせください。

#### `beforeSend`パフォーマンスエントリ {#beforesend-performance-entry}
`beforeSend` コンテキストの `performanceEntry` 属性は、JSON 表現ではなくパフォーマンスエントリオブジェクトを直接含むように更新されました。

エクスポートされた `PerformanceEntryRepresentation` 型は削除され、代わりに標準の `PerformanceEntry` 型が使用されるようになりました。

**必要な対応**: `beforeSend` コードでは、`PerformanceEntryRepresentation` 型の代わりに `PerformanceEntry` 型を直接使用します。

### ログ {#logs-1}
#### コンソールエラーのプレフィックスを削除 {#remove-console-error-prefix}
ログメッセージ内の「`console error:`」プレフィックスは削除されました。この情報は `origin` 属性で確認できます。

**必要な対応**: `"console error:"` プレフィックスを使用しているモニターまたはダッシュボードのクエリを更新し、代わりに `@origin:console` を使用します。

#### 削除 `error.origin` {#remove-errororigin}

すべてのログに`origin`属性が導入されたため、`error.origin`は冗長となり削除されました。

**必要な対応**: `error.origin` を使用しているモニターまたはダッシュボードのクエリを更新し、代わりに `origin` を使用します。

#### メインロガーの分離{#decouple-main-logger}
SDK がランタイムエラー、ネットワークログ、レポートログ、またはコンソールログを収集する際、メインロガー(`DD_LOGS.logger`)固有のコンテキストは付加されず、そのロガーに設定されたレベルやハンドラーも使用されません。

**必要な対応**: メインロガーのレベルを使用してロガー以外のログを除外していた場合は、代わりに専用の初期化パラメータを使用します。

**必要な対応**: メインロガーのコンテキストを使用してロガー以外のログにコンテキストを追加していた場合は、代わりにグローバルコンテキストを使用します。

## v3 から v4 への移行{#from-v3-to-v4}

v4 では、RUM と Logs Browser SDK にいくつかの破壊的変更が加えられました。

### 変更点{#changes}

#### インテーク URL {#intake-urls}

RUM Browser SDK のデータ送信先 URL が変更されました。[コンテンツセキュリティポリシーが最新であること][1]を確認します。

#### サポートされる TypeScript の最小バージョン{#minimal-typescript-version-support}

RUM Browser SDK v4 は、v3.8.2 より前の TypeScript と互換性がありません。TypeScript を使用している場合は、バージョンが v3.8.2 以上であることを確認します。

#### タグの構文{#tags-syntax}

`version`、`env`、および `service` の初期化パラメータは、タグとして Datadog に送信されます。RUM Browser SDK は、複数のタグが生成されないようにそれらをわずかにサニタイズし、それらの値がタグの構文要件を満たしていない場合は警告を出力します。

#### より厳格な初期化パラメータの型指定{#stricter-initialization-parameters-typing}

初期化パラメータを表す TypeScript の型がより厳格になり、以前は受け入れられていたサポート対象外のパラメータが拒否される可能性があります。型チェックエラーが発生した場合は、サポートされている初期化パラメータを指定していることを確認します。

#### プライバシーオプションの優先順位{#privacy-options-precedence}

同じ要素に複数のプライバシーオプションが指定されている場合、Datadog は機密データの予期しない漏洩を防ぐために、最も制限の厳しいオプションを適用します。例えば、同じ要素に `dd-privacy-allow` クラスと `dd-privacy-hidden` クラスの両方が指定されている場合、許可されるのではなく非表示になります。

#### アクション名の計算{#action-names-computation}

アクション名を計算する際、RUM Browser SDKは `data-dd-action-name` 属性を持つ子要素のテキストを内部テキストから削除します。

例えば、以下の `container` 要素の場合、以前は計算されたアクション名は `Container sensitive data` でしたが、v4では計算されたアクション名は `Container` になります。

```html
<div id="container">
  Container
  <div data-dd-action-name="sensitive">sensitive data</div>
</div>
```

### 削除{#removals}

#### XHR `_datadog_xhr` フィールド{#xhr-datadog-xhr-field}

RUM Browser SDK は以前、内部状態を表す `XMLHttpRequest` オブジェクトで `_datadog_xhr` プロパティを使用していました。このプロパティは外部での使用を意図していなかったため、代替機能を設けずに削除されました。

#### `proxyHost`初期化パラメータ {#proxyhost-initialization-parameter}

`proxyHost` 初期化パラメータは削除されました。代わりに `proxyUrl` 初期化パラメータを使用します。

#### プライバシーオプションのサポート{#privacy-options-support}

プライバシーオプションの `input-ignored` および `input-masked` は無効になりました。代わりに `mask-user-input` プライバシーオプションを使用します。

具体的には、以下を置き換えます。

クラス名 * `dd-privacy-input-ignored` と `dd-privacy-input-masked` から `dd-privacy-mask-user-input` への置き換え
属性値 * `dd-privacy="input-masked"` と `dd-privacy="input-ignored"` から `dd-privacy="mask-user-input"` への置き換え

## v2 から v3 への移行{#from-v2-to-v3}

Browser SDK v3 では、[Session Replay][2]が導入されました。このメジャーバージョンアップに伴い、RUM と Logs Browser SDK にいくつかの破壊的変更が加えられました。

### 変更点{#changes-1}
#### RUM エラー{#rum-errors}

RUM Browser SDK は、失敗した XHR および Fetch 呼び出しに対して [RUM エラー][3] を発行しなくなりました。これらの失敗したネットワークリクエストは、引き続きステータスコード属性を含む [RUM リソース][4] として収集されます。

失敗したネットワークリクエストを RUM エラーとして引き続き表示するには、[beforeSend API][5] でリソースをインターセプトし、`status_code` プロパティを確認した上で、[addError API][6] を使用して手動でエラーを送信することを Datadog は推奨しています。

```javascript
beforeSend: (event) => {
    if (event.type === 'resource' && event.resource.status_code >= 500) {
        datadogRum.addError(`${event.resource.method} ${event.resource.url} ${event.resource.status_code}`); // "GET https://www.example.com/ 504"
    }
}
```

#### RUM エラーのソース属性{#rum-error-source-attribute}

RUM Browser SDK では、[addError API][6] で収集されたエラーのソースを指定できなくなりました。この API で収集されたすべてのエラーのソース属性は、`custom` に設定されます。[addError API][6] は第 2 引数としてコンテキストオブジェクトを受け取り、エラーに関する追加のコンテキストを渡すために使用します。

### 削除 {#removals-1}
#### RUM API {#rum-api}

| 旧 API       | 新 API   |
| ------------- | --------- |
| addUserAction | addAction |

#### 初期化オプション {#initialization-options}

| 旧オプション        | 新オプション |
| ------------------ | ----------- |
| publicApiKey       | clientToken |
| datacenter         | site        |
| resourceSampleRate | NONE        |

#### TypeScript 型 {#typescript-types}

| 旧型                    | 新型                    |
| ---------------------------- | ---------------------------- |
| RumUserConfiguration         | RumInitConfiguration         |
| RumRecorderUserConfiguration | RumRecorderInitConfiguration |
| LogsUserConfiguration        | LogsInitConfiguration        |

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/real_user_monitoring/faq/content_security_policy
[2]: /ja/session_replay/
[3]: /ja/real_user_monitoring/setup/enable_rum/track_errors/?platform=browser
[4]: /ja/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=browser
[5]: /ja/real_user_monitoring/enrich_rum_data/modify_or_drop_rum_events/?platform=browser#modify-rum-events
[6]: /ja/real_user_monitoring/setup/enable_rum/track_errors/?platform=browser#manual-error-reporting
[7]: /ja/real_user_monitoring/enrich_rum_data/track_user_ids/?platform=browser#clear-user-information
[8]: /ja/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=browser#add-global-attributes
[9]: /ja/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=browser#add-global-attributes
[10]: /ja/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=browser#add-global-attributes
[11]: /ja/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=browser#add-global-attributes
[12]: /ja/api/latest/rum/
[13]: /ja/api/latest/rum/
[14]: /ja/api/latest/rum/
[15]: /ja/api/latest/rum/
[16]: /ja/api/latest/rum/
[17]: /ja/api/latest/rum/
[18]: /ja/integrations/content_security_policy_logs/?tab=firefox#use-csp-with-real-user-monitoring-and-session-replay
[19]: https://developer.mozilla.org/en-US/docs/Web/API/Event/isTrusted
[20]: /ja/session_replay/privacy_options?platform=browser#configuration
[21]: /ja/real_user_monitoring/guide/sampling-browser-plans/#setup
[22]: /ja/session_replay/
[23]: /ja/real_user_monitoring/enrich_rum_data/modify_or_drop_rum_events/?platform=browser#modify-rum-events
[24]: /ja/help/
[26]: /ja/real_user_monitoring/application_monitoring/browser/
[25]: /ja/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=browser#opentelemetry-support
[27]: /ja/real_user_monitoring/guide/proxy-rum-data
[28]: https://datadoghq.dev/browser-sdk/interfaces/_datadog_browser-rum.RumInitConfiguration.html
[29]: /ja/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=browser#:~:text=configure%20the%20traceContextInjection
[30]: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/import
[31]: https://webpack.js.org/guides/code-splitting/#dynamic-imports
[32]: https://esbuild.github.io/api/#splitting
[33]: https://rollupjs.org/tutorial/#code-splitting
[34]: https://parceljs.org/features/code-splitting
[35]: https://developer.chrome.com/docs/web-platform/long-animation-frames#long-frames-api
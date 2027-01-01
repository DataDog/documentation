<!--
This partial contains troubleshooting content for the Browser SDK.
It can be included in the browser SDK troubleshooting page or in the unified client_sdks view.
-->

## 概要 {% #overview %}

Datadog Browser RUM で予期しない動作が発生した場合は、このガイドを使用して問題を解決します。問題が解決しない場合は、[Datadogサポート][1]までお問い合わせください。各リリースには改善や修正が含まれているため、[RUM Browser SDK][2] を定期的に最新バージョンに更新します。

## データの欠落 {% #missing-data %}

RUM データがまったく表示されない場合、または一部のユーザーのデータが欠落している場合: 

| 一般的な原因                                                                                               | 推奨される修正方法                                                                                                                                                                                          |
| ----------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 広告ブロッカーが、RUM Browser SDK のダウンロードや Datadog へのデータ送信を妨げています。    | 一部の広告ブロッカーは、パフォーマンスやマーケティング追跡ツールにも制限を適用します。[npm を使用した RUM Browser SDK のインストール][3]および[プロキシ経由での収集データ転送][4]のドキュメントを参照します。|
| ネットワークルール、VPN、またはウイルス対策ソフトウェアが、RUM Browser SDK のダウンロードや Datadog へのデータ送信を妨げている可能性があります。| RUM Browser SDK のダウンロードやデータ送信に必要なエンドポイントへのアクセスを許可します。エンドポイントのリストは、[コンテンツセキュリティポリシーのドキュメント][5]で確認できます。                                       |
| RUM Browser SDK より前に初期化されたスクリプト、パッケージ、クライアントは、ログ、リソース、ユーザーアクションの取りこぼしにつながる可能性があります。例えば、RUM Browser SDK より前に ApolloClient を初期化すると、`graphql` リクエストが RUM Explorer で XHR リソースとしてログに記録されない場合があります。| RUM Browser SDK がどこで初期化されているかを確認し、アプリケーションコードの実行のより早い段階で初期化することを検討します。                                            |
| `trackViewsManually: true` を設定しているにもかかわらずセッションが存在しない場合、ネットワークエラーが発生していなくても、アプリケーションが突然 RUM 情報の送信を停止した可能性があります。| データ損失を防ぐため、RUM を初期化した後に必ず最初のビューを開始します。詳細については、[高度な設定][6]を参照します。|

[コンテンツセキュリティポリシーのガイドライン][5]を読み、Web サイトが RUM Browser SDK CDN とインテークエンドポイントへのアクセスを許可していることを確認します。

## 同一アプリケーション内で複数の RUM ツールを実行する際の問題 {% #issues-running-multiple-rum-tools-in-the-same-application %}

Datadog は、1 アプリケーションにつき 1 つの SDK のみをサポートしています。最適なデータ収集とすべての Datadog RUM SDK 機能の完全な利用のために、Datadog RUM SDK のみを使用します。

### RUM Browser SDK が初期化されている {% #the-rum-browser-sdk-is-initialized %}

ブラウザのコンソールで `window.DD_RUM.getInternalContext()` を実行して RUM Browser SDK が初期化されているかを確認し、`application_id`、`session_id`、および view オブジェクトが返されることを確認します。

{% img src="real_user_monitoring/browser/troubleshooting/success_rum_internal_context.png" alt="内部コンテキスト取得コマンドの実行成功" /%}

RUM Browser SDK がインストールされていない場合、または正常に初期化されていない場合、以下の `ReferenceError: DD_RUM is not defined` エラーが表示されることがあります。

{% img src="real_user_monitoring/browser/troubleshooting/error_rum_internal_context.png" alt="内部コンテキスト取得コマンドのエラー" /%}

RUM Browser SDK の読み込みに関連するエラーに気付いた場合は、ブラウザの開発者ツールの [Console](コンソール) または [Network](ネットワーク) タブも確認できます。

**注**: 正確な結果を得るには、`sessionSampleRate` を 100 に設定します。詳細については、[Configure Your Setup For Browser RUM and Browser RUM & Session Replay Sampling][9]を参照します。

### Datadog インテークへのデータ {% #data-to-the-datadog-intake %}

RUM SDK は、以下のいずれかの条件が満たされるたびに、イベントデータのバッチを Datadog のインテークに送信します。

- 30 秒ごと
- イベント数が 50 件に達したとき
- ペイロードが 16 kB を超えたとき
- `visibility:hidden`または`beforeUnload`のとき

データが送信されている場合、ブラウザの開発者ツールの [Network] セクションに、`api/v2/rum` 宛てのネットワークリクエストが表示されます(URL のオリジン部分は RUM の設定によって異なる場合があります)。

{% img src="real_user_monitoring/browser/troubleshooting/network_intake-1.png" alt="Datadog インテークへの RUM リクエスト" /%}

データがインテークに到達した後、Datadog UI で利用できるかどうかは、保持フィルターの設定によって異なります。セッションが保持される場合、イベントは通常、[保持の決定][17]が行われてから数秒以内に RUM Explorer に表示されます。そうでない場合、数分かかることがあります。

## RUM Cookie {% #rum-cookies %}

RUM Browser SDK は、Cookie を使用してセッション情報を保存し、異なるページ間で[ユーザーセッション][7]を追跡します。これらの Cookie はファーストパーティ(お客様のドメインに設定される)であり、クロスサイトトラッキングには使用されません。RUM Browser SDK によって設定される Cookie は以下のとおりです。

| Cookie 名        | 詳細                                                                                                                                                                                                                                                                                                  |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `_dd_s_v2`          | 複数のページにわたる一意のユーザーセッションから生成されたすべてのイベントをグループ化するために使用される Cookie です。現在のセッション ID、サンプリングによってセッションが除外されているかどうか、およびセッションの有効期限が含まれます。この Cookie の有効期限は、ユーザーが Web サイトを操作するたびにさらに 15 分延長されますが、ユーザーセッションの最長期間は 4 時間です。|
| `dd_site_test_*`   | Cookie のサポートをテストするために使用される一時的な Cookie です。即座に期限切れになります。                                                                                                                                                                                                                                    |
| `dd_cookie_test_*` | Cookie のサポートをテストするために使用される一時的な Cookie です。即座に期限切れになります。                                                                                                                                                                                                                                    |

**注**: `_dd_l`、`_dd_r`、および `_dd` の Cookie は、RUM Browser SDK の以前のバージョンで `_dd_s` に置き換えられています。v7 以降、RUM Browser SDK は、同じドメインで実行されている v6 のセッションと v7 のセッションが競合しないよう、`_dd_s` の代わりに `_dd_s_v2` を使用します。初回読み込み時に、SDK は既存の `_dd_s` セッションを自動的に `_dd_s_v2` へ移行します。

## セッション ID、Cookie、および RUM アプリケーション {% #session-ids-cookies-and-rum-applications %}

RUM セッションとそれが属する RUM アプリケーションの間には、1 対 1 の関係があります。セッション Cookie は `_dd_s_v2` (v7 より前の RUM Browser SDK バージョンの場合は `_dd_s`)です。この Cookie に設定されるドメインは、監視対象の RUM アプリケーション専用です。他のアプリケーションを監視することはできません。

## 技術的な制限 {% #technical-limitations %}

RUM Browser SDK によって送信される各イベントは、以下で構成されています。

- RUMグローバルコンテキスト
- イベントコンテキスト（存在する場合）
- イベント固有の属性

例: 

```javascript
window.DD_RUM && window.DD_RUM.setGlobalContextProperty('global', {'foo': 'bar'})
window.DD_RUM && window.DD_RUM.addAction('hello', {'action': 'qux'})
```

以下のサンプルコードは、アクションイベントを作成します。

```json
{
  "type": "action",
  "context": {
    "global": {
      "foo": "bar"
    },
    "action": "qux"
  },
  "action": {
    "id": "xxx",
    "target": {
      "name": "hello"
    },
    "type": "custom"
  },
  ...
}
```

イベントまたはリクエストが[記載されている RUM の技術的な制限][16]を超えた場合、Datadog インテークによって拒否されます。

## 「顧客データが推奨しきい値を超えています」という警告 {% #customer-data-exceeds-the-recommended-threshold-warning %}

RUM Browser SDK では、[グローバルコンテキスト][10]、[ユーザー情報][11]、[フィーチャーフラグ][12]を設定でき、これらは収集されたイベントに含まれます。

ユーザーの帯域幅への影響を最小限に抑えるため、RUM Browser SDK は Datadog インテークに送信するデータ量を制限します。ただし、大量のデータを送信すると、低速なインターネット接続を使用しているユーザーのパフォーマンスに影響を与える可能性があります。

最適なユーザーエクスペリエンスのために、Datadog ではグローバルコンテキスト、ユーザー情報、フィーチャーフラグのサイズを 3 KiB 未満に保つことを推奨しています。データがこの制限を超えると、次の警告が表示されます: `The data exceeds the recommended 3KiB threshold.`

v5.3.0 以降、RUM Browser SDK は `compressIntakeRequest` [初期化パラメータ][13] によるデータ圧縮をサポートしています。有効にすると、この推奨制限は 3KiB から 16KiB に拡張されます。

## クロスオリジン読み取りブロックの警告 {% #cross-origin-read-blocking-warning %}

Chromium ベースのブラウザで RUM Browser SDK が Datadog インテークにデータを送信すると、コンソールに CORB(クロスオリジン読み取りブロック) の警告が表示されます: `Cross-Origin Read Blocking (CORB) blocked cross-origin response`。

この警告が表示されるのは、インテークが空ではない JSON オブジェクトを返すためです。この動作は、報告されている [Chromium の不具合][8] です。RUM Browser SDK には影響しないため、無視しても問題ありません。

## 「Deobfuscation failed」の警告 {% #deobfuscation-failed-warning %}

スタックトレースの難読化解除に失敗すると、警告が表示されます。スタックトレースが最初から難読化されていない場合は、この警告を無視できます。それ以外の場合は、[[RUM Debug Symbols page][14]](RUM デバッグシンボルページ) を使用して、アップロードされたすべてのソースマップを表示します。[RUM Debug Symbols を使用した難読化されたスタックトレースの調査][15]を参照します。

[1]: /ja/help
[2]: https://github.com/DataDog/browser-sdk/blob/main/CHANGELOG.md
[3]: /ja/real_user_monitoring/setup/install/?platform=browser
[4]: /ja/real_user_monitoring/guide/proxy-rum-data/
[5]: /ja/integrations/content_security_policy_logs/#use-csp-with-real-user-monitoring-and-session-replay
[6]: /ja/real_user_monitoring/setup/enable_rum/track_navigation/?platform=browser#manually-track-views
[7]: /ja/real_user_monitoring/setup/data_collected/?platform=browser&tab=session
[8]: https://bugs.chromium.org/p/chromium/issues/detail?id=1255707
[9]: /ja/real_user_monitoring/guide/sampling-browser-plans/
[10]: /ja/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=browser#add-global-attributes
[11]: /ja/real_user_monitoring/enrich_rum_data/track_user_ids/?platform=browser#set-user-information
[12]: /ja/real_user_monitoring/enrich_rum_data/track_feature_flags/
[13]: /ja/real_user_monitoring/setup/install/?platform=browser
[14]: https://app.datadoghq.com/source-code/setup/rum
[15]: /ja/real_user_monitoring/guide/debug-symbols
[16]: /ja/real_user_monitoring/rum_terms_and_concepts/#technical-limitations
[17]: /ja/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
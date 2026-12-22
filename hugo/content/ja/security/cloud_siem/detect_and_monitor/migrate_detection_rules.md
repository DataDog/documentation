---
description: サードパーティ製 SIEM の検知ルールを Cloud SIEM の検知ルールに変換します。
further_reading:
- link: /security/cloud_siem/detect_and_monitor/custom_detection_rules/
  tag: ドキュメント
  text: カスタム検知ルールの作成
- link: /mcp_server/tools/#security
  tag: ドキュメント
  text: Datadog MCP Server のセキュリティツール
title: 検知ルールの Datadog への移行
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">検知ルールの移行は、次の対象では利用できません {{< region-param key="dd_site_name" >}} site.</div>
{{< /site-region >}}

{{< callout url="#" btn_hidden="true" header="プレビュー" >}}
検知ルールの移行はプレビュー版です。機能、動作、およびサポート対象のソースは変更される可能性があります。
{{< /callout >}}

## 概要 {#overview}

検知ルールの移行では、ブルートフォースログインや権限昇格などのセキュリティ脅威を検知するサードパーティ製 SIEM ルールの検知ロジックを、Cloud SIEM の検知ルールに変換します。Splunk および自然言語に対応しています。

Datadog は AI を使用して、ソースルールと組織が送信するログから検知ルールの案を生成します。Datadog は、ユーザーが提案を公開または保存するまでルールを作成しません。また、ルールは有効化した後にのみセキュリティシグナルを生成します。

このページのすべての方法は同じ AI エージェントを使用するため、ルールを単独で変換しても一括で移行しても、同じ変換結果が得られます。

エラー率に関する Splunk アラート、ログ検索、ダッシュボードなどの運用コンテンツを移行するには、代わりに [Migration Tools][4] を使用します。
これらはアラートを Datadog モニターに変換し、クエリを決定論的に変換します。

## 前提条件 {#prerequisites}

<div class="alert alert-warning">移行する前に、ソースルールがクエリするログを Datadog に送信します。<a href="/security/cloud_siem/ingest_and_enrich/">ログの取り込みとエンリッチメント</a>を参照します。Datadog はこれらのログを使用して、各ソースルールのフィールドとクエリを Cloud SIEM にマッピングします。<strong>これらがないと、変換の精度が低下します。</strong></div>

- [Cloud SIEM][5] が組織で有効になっています。
- 次の[権限][6]があります: 

| 権限                                                                    | 必要な操作                                                                                      |
|-------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------|
| {{< ui >}}Security Rules Read{{< /ui >}} (`security_monitoring_rules_read`)   | 移行、提案、およびそれらのステータスを表示します。                                                  |
| {{< ui >}}Security Rules Write{{< /ui >}} (`security_monitoring_rules_write`) | 移行の作成、更新、開始、キャンセル、削除、ルールの公開、および個別のルールの変換を行います。|

### 単一ルールの変換 {#translate-a-single-rule}

| メソッド                                                        | ユースケース                                                                                                                                       |
|---------------------------------------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------|
| [ルールエディター UI](#translate-a-single-rule-in-the-rule-editor) | Cloud SIEM ルールエディターで Bits Security Assistant とチャットします。ソースルールを貼り付けまたは記述し、ニーズに合わせてドラフトを調整します。|
| [MCP Server ツール][1]                                          | AI エージェントで `propose_datadog_security_detection_rule` ツールを使用して単一のルールを変換します。ルールを作成せずに、提案されたルールを返します。|
| [ルール提案 API][2]                                        | API 呼び出しを使用して単一のルールを変換します。ルールを作成せずに、提案されたルールを返します。                                                        |                                  |

### ルールエディターでの単一ルールの変換 {#translate-a-single-rule-in-the-rule-editor}

1. [ルールエディター][7]を開きます。
2. ルールエディター上部の{{< ui >}}What do you want to detect?{{< /ui >}}に、ソースルールを貼り付け、目的を記述して、Enter キーを押します。Bits Security Assistant が右側のサイドパネルに開きます。

   例えば、このプロンプトはルールのしきい値と時間枠を変更します。

   ```text
   Convert this Splunk rule, but alert when a user logs in from 3+ IPs in 10 minutes instead of 2+ IPs in 5 minutes:

   `cloudtrail` eventName=ConsoleLogin
   | bin span=5m _time
   | stats dc(src) as distinct_ip_count values(src) as src by _time, user_name
   | where distinct_ip_count>1
   ```

3. チャットで、またはルールを直接編集して、ドラフトを調整します。クエリ、条件、説明などの設定を調整し、一致するログをプレビューします。チャットとルールエディターは同期されたままになります。各設定の詳細については、[カスタムルールの作成][10]を参照します。
4. ルールエディター上部の{{< ui >}}Enabled{{< /ui >}}トグルを確認してから、ルールを保存します。有効化されたルールは、保存するとすぐにシグナルの生成を開始します。

{{< img src="security/cloud_siem/migrate_detection_rules/rule_editor_chat.png" alt="Bits Security Assistant チャットが開いている Cloud SIEM ルールエディター。チャットにはプロンプトとして貼り付けられた Splunk ルールとアシスタントの説明が表示され、エディターには生成されたクエリと条件が表示されます。" style="width:100%;" >}}

## ルールの一括移行 {#migrate-rules-in-bulk}

| メソッド                                                       | ユースケース                                                                                              |
|--------------------------------------------------------------|-------------------------------------------------------------------------------------------------------|
| [一括移行 UI](#bulk-migrate-detection-rules-in-the-ui) | サードパーティ製 SIEM ルールの CSV エクスポートをアップロードし、各ルールの提案を確認して公開します。|
| [バッチ移行 API][3]                                     | UI の代わりに API 呼び出しを使用して、同じ一括移行を実行します。      

### UI での検知ルールの一括移行 {#bulk-migrate-detection-rules-in-the-ui}

ソースプラットフォームからルールをエクスポートし、Datadog にアップロードします。Datadog はルールごとに検知ルールの提案を生成し、ユーザーは Cloud SIEM に公開する前に提案を確認します。

### Splunk から移行 {#migrate-from-splunk}

1. [Detection Rules][8](検知ルール)に移動し、{{< ui >}}New Rule{{< /ui >}}の横にある矢印をクリックして、{{< ui >}}Migrate from Splunk{{< /ui >}}をクリックします。
2. エクスポートクエリをコピーして Splunk で実行し、結果を CSV ファイルとしてエクスポートします。
3. 1 つ以上の CSV ファイルをアップロードします。
4. 移行に名前を付け、移行しないルールがあれば選択を解除します。
5. {{< ui >}}Start Migration{{< /ui >}}をクリックします。大規模な移行は、完了までに数時間かかる場合があります。
6. [提案を確認して公開し](#review-and-publish-proposals)、[公開されたルールを有効にする][11]の手順に従って有効にします。公開されたルールは最初は無効になっているため、有効にするまではシグナルを生成しません。

## 提案の確認と公開 {#review-and-publish-proposals}

[Migrations][9](移行)ページから移行を開いて、進捗状況を確認します。Datadog が変換を行うと提案が表示されるため、移行が完了する前に確認を開始できます。タブはステータスごとに提案をグループ化します: 

{{< ui >}}Ready to publish{{< /ui >}}
: Datadog はルールを変換しました。提案を開いてソースルールと提案された検知ルールを比較し、公開します。複数の提案を選択して、一度に公開することもできます。

{{< ui >}}Needs review{{< /ui >}}
: Datadog はルールを変換できませんでした。提案を開いて変換が失敗した理由を確認し、その説明を参考にして[ルールエディター][7]で手動でルールを変換します。

{{< ui >}}In progress{{< /ui >}}
: Datadog は現在ルールを変換中です。

公開されたルールは最初は無効になっているため、[有効にする][11]まではシグナルを生成しません。

## 変換の制限事項 {#translation-limitations}

提案は AI によって生成されるため、ソースルールと同じアクティビティを検知できない場合があります。各ルールを有効にする前に確認してください。一般的なギャップ: 

不足しているログソース
: Datadog がソースルールの検索対象となるログを受信していない場合、実際のデータを使って提案を検証できないため、提案の精度が低下します。

異なるフィールド名
: ソースフィールドが Datadog の属性と 1 対 1 でマッピングされることはほとんどありません。提案されたクエリが、お使いのログに含まれる属性を使用していることを確認してください。

サポートされていないロジック
: 検知ルールの移行では、`lookup`テーブルや Splunk の`calculated_risk_score`など、一部のソースルールロジックがサポートされていません。それを使用するルールは変換に失敗して{{< ui >}}Needs review{{< /ui >}}に表示されるか、提案ではそのロジックが近似的に再現されます。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/mcp_server/tools/#propose_datadog_security_detection_rule
[2]: /ja/api/latest/security-monitoring/start-a-rule-proposal/
[3]: /ja/api/latest/security-monitoring/start-a-batch-migration/
[4]: /ja/logs/migration/migration_tools/
[5]: /ja/security/cloud_siem/
[6]: /ja/account_management/rbac/permissions/#cloud-security-platform
[7]: https://app.datadoghq.com/security/siem/rules/new
[8]: https://app.datadoghq.com/security/siem/rules
[9]: https://app.datadoghq.com/security/siem/detections/migrations
[10]: /ja/security/cloud_siem/detect_and_monitor/custom_detection_rules/create_rule/
[11]: /ja/security/detection_rules/#enable-or-disable-rules
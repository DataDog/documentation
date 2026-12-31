---
further_reading:
- link: /integrations/servicenow/
  tag: ドキュメント
  text: ServiceNow 統合
title: ServiceNow ITOM および ITSM のセットアップ
---
ServiceNow の ITOM/ITSM 統合を使用すると、Datadog で生成されたアラート、作業項目、インシデントを、ServiceNow の Incident テーブルまたは Event テーブルのレコードとして送信できます。この統合は、中間テーブルと変換マップに依存しています。

統合を使用するには、手順に従ってインストールし、その後、製品ごとに設定します:
1. [ServiceNow タイルの設定](#tile)
1. [ITOM/ITSM 統合のインストール](#install)
1. 統合の設定
   1. [Datadog のテンプレート化されたモニター通知の設定](#monitor-notifications)
   1. [Datadog Work Management の設定](#case-management)
   1. [Datadog Incident Management の設定](#incident-management)
   1. [Datadog On-Call の設定](#on-call)
1. [変換マップを使用したデータのカスタマイズ](#transform-maps)

## ServiceNow タイルの設定 {#tile}

統合をインストールする前に、Datadog で ServiceNow インスタンスに接続するよう[ServiceNow タイルを設定][3]していることを確認してください。

## ITOM/ITSM 統合のインストール {#install}

統合のインストール方法は 2 つあります:
- Datadog は、ServiceNow ストアから [ITOM/ITSM Integration for Datadog][1] 統合の最新バージョンをインストールすることを推奨します。
- または、最新の Update Set ([Datadog-Snow_Update_Set_v2.9.3.xml][2]) をダウンロードし、ServiceNow インスタンスに手動でアップロードすることもできます。

    **注**: アップデートセットをコミットする前にプレビューすると、ServiceNow が `Could not find a table field (x_datad_datadog_...)` のようなエラーを報告する場合があります。これらのエラーは、アップデートセットをコミットする際にそのテーブルが作成されるため、想定されるものです。テーブル内のすべてのエラーを選択し、{{< ui >}}Actions on selected rows{{< /ui >}}ドロップダウンを使用して{{< ui >}}Accept remote update{{< /ui >}}を選択します。次に、{{< ui >}}Commit Update Set{{< /ui >}}をクリックします。

## 統合の設定 {#configure-the-integration}

### テンプレート化されたモニター通知の設定 {#monitor-notifications}

<div class="alert alert-info">これらの機能には、ITOM/ITSM 統合のバージョン 2.6.0 以降が必要です。</a></div>

#### インスタンス優先度マッピングの設定 {#configure-instance-priority-mapping}

デフォルトでは、Datadog は ServiceNow にイベントを送信する際、ServiceNow の影響度と緊急度のレベルを含めません。各 ServiceNow 設定で、ServiceNow の影響度と緊急度のレベルを Datadog のモニター優先度レベルにマッピングし、Datadog が生成するイベントに含めることができます。

1. Datadog で、[[ServiceNow integration settings][4]](ServiceNow インテグレーション設定) ページに移動します。
1. [**Configure**](設定) タブ、[**ITOM/ITSM**](IT 運用管理 / IT サービス管理) タブ、[**Monitors**](モニター) タブの順に移動します。
1. [**Instance Priority Mapping for Templates**](テンプレートのインスタンス優先度マッピング) で、ServiceNow インスタンスの設定を開きます。
1. [**Use Instance Priority Mapping**](インスタンス優先度マッピングを使用) トグルをオンにします。
1. [**ServiceNow Urgency**](ServiceNow 緊急度) および [**ServiceNow Impact**](ServiceNow 影響度) で、Datadog のモニター優先度レベルに対応させるレベルを選択します。例:
   - Impact: 4
   - Urgency: 5
1. [**Update**](更新) をクリックします。

#### モニター通知用のカスタム ServiceNow @-handle の作成 {#create-a-custom-servicenow-handle-for-monitor-notifications}

モニターから ServiceNow レコードを作成するには、モニターの通知ルールまたは通知先で使用する @-handle を設定する必要があります。

1. Datadog で、[[ServiceNow integration settings][4]] ページに移動します。
1. [**Configure**] タブ、[**ITOM/ITSM**] タブ、[**Monitors**] タブの順に移動します。
1. [**Templates**](テンプレート) の横にある [**+ New**](新規作成) をクリックして、新しいテンプレートを作成します。
1. モニター通知の配信先となる @-handle の [**Name**](名前)、[**Instance**](インスタンス)、[**Target Table**](対象テーブル) を指定します。
1. (任意) テンプレートで [**Assignment Group**](割り当てグループ)、[**Business Service**](ビジネスサービス)、[**User**](ユーザー) のいずれか、または複数を設定します。<br />**注**: 割り当てグループとユーザーの両方を設定した場合、ServiceNow レコードを正常に作成するには、そのユーザーが選択した割り当てグループに属している必要があります。
1. (任意) [**Customize notification payload**](通知ペイロードをカスタマイズ) セクションを展開し、[**Add field**](フィールドを追加) をクリックして、Datadog の変数をさらに追加します。
1. [**Save**](保存) をクリックします。

新しいテンプレートを使用するには、モニターの説明に `@servicenow-<TEMPLATE_NAME>` を追加します。モニターがアラートを発すると、ServiceNow でも対応するレコードが作成され、元のアラートが復旧すると、自動的に [**Resolved**](解決済み) に設定されます。

{{% collapse-content title="レガシーモニター通知の設定" level="h4" expanded=false id="configure-legacy-monitor-notifications" %}}
`@servicenow-<INSTANCE_NAME>` を使用してレガシーモニター通知を設定するには:

1. Datadog で、[[ServiceNow integration settings][4]] ページに移動します。
1. [**Configure**] タブ、[**ITOM/ITSM**] タブ、[**Monitors**] タブの順に移動します。
1. [**Manage Legacy Monitor Notifications**](レガシーモニター通知を管理) で、通知を設定するインスタンスを選択し、レガシーモニター通知の書き込み先となるテーブルを選択します。
1. 統合が正しく設定されていることを確認するには、モニターまたはイベント通知に `@servicenow-<INSTANCE_NAME>` を追加します。ServiceNowがインシデントの優先度を計算できるように、`Impact` と `Urgency` の両方の値を定義できます。生データは中間テーブルの行に格納され、統合によって指定された ServiceNow テーブルに転送されます。
   {{< img src="integrations/guide/servicenow/servicenow-priority-field-mapping.png" alt="Impact (影響度) と Urgency (緊急度) の値が定義されたレガシーモニターの例" style="width:100%;" >}}
1. ServiceNow の [変換マップ](#transform-maps)を使用して、中間テーブルに送信されるデータの変換をカスタマイズします。
1. 利用可能な Datadog 変数またはカスタム文字列を使用して、通知ペイロードをカスタマイズします。

**注**: モニターの説明に含まれる `Impact` と `Urgency` は、レガシーモニター設定でのみ機能します。テンプレート化されたモニターについては、インスタンス優先度マッピングを設定します。ServiceNow インシデントの `priority` フィールドは読み取り専用で、[優先度検索ルール][8]を使用した場合にのみ更新できます。
{{% /collapse-content %}}

{{% collapse-content title="テンプレート化されたモニターのテーブルフィールドと変換マップ" level="h4" expanded=false id="templated-monitor-table-fields-transform-maps" %}}
`action`
: **型**: 文字列<br>
モニターに対して実行されているアクション: `create`、`update`、`acknowledge`、または`resolve`

`additional_information`
: **型**: 文字列<br>
**ITOM 変換**: `additional_info`<br>
すべてのイベント詳細を含むフォーマット済み文字列

`aggreg_key`
: **型**: 文字列<br>
アラートを発したモニターの ID のハッシュを表す集計キー

`alert_cycle_key`
: **型**: 文字列<br>
単一のモニターのアラートサイクル（アラート→警告→解決を追跡）のハッシュを表すキー

`alert_id`
: **型**: 文字列<br>
アラートを発したモニターの ID

`alert_metric`
: **型**: 文字列<br>
**ITOM 変換**: `metric_name`<br>
アラートをトリガーしたメトリクス

`alert_query`
: **型**: 文字列<br>
アラートをトリガーしたクエリ

`alert_scope`
: **型**: 文字列<br>
アラートをトリガーしたスコープ

`alert_status`
: **型**: 文字列<br>
アラートの現在の状態

`alert_title`
: **型**: 文字列<br>
アラートの名前

`alert_transition`
: **型**: 文字列<br>
**ITSM Transform**: (script) -> state<br>
アラート遷移状態: `Triggered`、`Warn`、または`Recovered`

`assignment_group_sys_id`
: **型**: 参照<br>
**ITSM 変換**: `assignment_group`<br>
**参照テーブル**: グループ<br>
テンプレート化されたハンドルの割り当てグループの ServiceNow sys_id

`business_service_sys_id`
: **型**: 参照<br>
**ITSM 変換**: `business_service`<br>
**参照テーブル**: サービス<br>
テンプレート化されたハンドルのビジネスサービスの ServiceNow sys_id

`custom_fields`
: **型**: 文字列<br>
JSON に変換可能な文字列としてフォーマットされた、ユーザー設定のキーと値のフィールド

`datadog_tags`
: **型**: 文字列<br>
アラートを発したモニターの Datadog タグ

`description`
: **型**: 文字列<br>
**ITSM 変換**: `description`<br>
**ITOM 変換**: `description`<br>
モニターアラートの概要説明

`event_details`
: **型**: 文字列<br>
**ITSM 変換**: `work_notes`<br>
Datadog への、書式設定されたクリック可能なリンクを含むイベントの詳細

`event_id`
: **型**: 文字列<br>
イベントの Datadog ID

`event_link`
: **型**: 文字列<br>
モニターアラートから作成されたイベントへのリンク

`event_msg`
: **型**: 文字列<br>
イベントからのメッセージ

`event_title`
: **型**: 文字列<br>
**ITSM 変換**: `short_description`<br>
イベントのタイトル

`event_type`
: **型**: 文字列<br>
**ITOM 変換**: `type`<br>
イベントのタイプ

`hostname`
: **型**: 文字列<br>
**ITSM 変換**: `cmdb_ci`<br>
**ITOM 変換**: `node`<br>
影響を受けるモニターのホスト

`impact`
: **型**: 整数<br>
**ITSM 変換**: `impact`<br>
モニター優先度のユーザー定義マッピングに基づく影響値

`logs_sample`
: **型**: 文字列<br>
関連ログのサンプル

`monitor_priority`
: **型**: 整数<br>
**ITOM 変換**: `severity`<br>
アラートを発しているモニターの優先度（整数）

`org_name`
: **型**: 文字列<br>
アラートを発したモニターの組織名

`sys_created_by`
: **型**: 文字列<br>
**ITSM 変換**: `caller_id`<br>
レコードの作成者 (通常は設定された ServiceNow API アカウント)

`ticket_state`
: **型**: 文字列<br>
**ITSM 変換**: `state`, (script) -> close_code, (script) -> close_notes<br>
**ITOM Transform**: (script) -> resolution_notes<br>
ServiceNow レコードの状態: `new` または `resolved`

`u_correlation_id`
: **型**: 文字列<br>
**ITSM 変換**: `correlation_id`<br>
**ITOM 変換**: `message_key`<br>
レコードを同じ対象インシデントに統合するために使用される、alert_cycle_key と aggreg_key を組み合わせた値

`urgency`
: **型**: 整数<br>
**ITSM 変換**: `urgency`<br>
モニターで定義された優先度に基づき、統合タイルのユーザー定義マッピングによって設定される緊急度

`user_sys_id`
: **型**: 参照<br>
**ITSM 変換**: `assigned_to`<br>
**参照テーブル**: ユーザー <br>
ユーザー用に渡されたテンプレート化されたハンドルの sys_id。

{{% /collapse-content %}}

### Datadog Work Management の構成 {#case-management}

{{% site-region region="gov2" %}}
<div class="alert alert-warning">
ワーク管理の統合は、 {{< region-param key=dd_datacenter code="true" >}} サイトではサポートされていません。
</div>
{{% /site-region %}}

Datadog から ServiceNow の Datadog Cases ITSM テーブルに作業項目を送信します。ServiceNow は受信したレコードを保存し、インストールされた更新セットを使用して Incident テーブル内のレコードを変換します。Datadog はこのテーブルのカスタムペイロードをサポートしていません。

<div class="alert alert-info">ServiceNow で設定を行うユーザーには、 <code>x_datad_datadog.user</code> と <code>admin</code> の両方のロールが必要です。</a></div>

1. Datadog で、[ServiceNow integration settings][4](ServiceNow インテグレーション設定) ページに移動します。
1. [**Configure**](構成) タブ、次に [**ITOM/ITSM**](ITOM/ITSM) タブ、その後 [**Work Management**] タブに移動します。
1. [**Sync ServiceNow with Work Management**](ServiceNow と Work Management を同期) で、ServiceNow インスタンスの設定を開きます。
1. [**Case Table**](ケーステーブル) の横で、作業項目の送信先として [**Datadog Cases ITSM**] を選択します。**注**: ITOM は Work Management ではサポートされていません。
1. [**Work Management > Settings**][5] ページに移動し、プロジェクトを展開します。次に、そのプロジェクトの ServiceNow インテグレーションを設定します。

手順については、[Work Management notifications and integrations][6] を参照します。

### Datadog Incident Management の構成 {#incident-management}

Datadog ServiceNow インテグレーションを使用すると、Datadog のインシデントから ServiceNow のインシデントを作成し、両プラットフォーム間で [データを双方向に同期](#sync-bidirectionally)できます。Datadog Incident Management とのこのインテグレーションにより、可視性の向上、インシデントの状態、重大度、ステータス更新の自動双方向同期、既存の ServiceNow ワークフローへの対応が可能になります。

インテグレーションをインストールした後、Datadog で [Integration Settings][9](インテグレーション設定) ページに移動します。[**ServiceNow**] タイルをクリックして、ServiceNow のインシデント作成を設定します。

詳しい設定手順については、[ServiceNow と Datadog Incident Management のインテグレーション][12]を参照します。

### Datadog On-Call の設定 {#on-call}

このインテグレーションを使用すると、Datadog On-Call Page がトリガーされたときに ServiceNow インシデントを作成し、ServiceNow レコードから Datadog On-Call Page を作成できます。

<div class="alert alert-info">Datadog On-Call とのインテグレーションには、ITOM/ITSM インテグレーションのバージョン 2.9.3 以降が必要です。</div>

1. Datadog で、[**Incident Response**] > [**On-Call**] > [**Settings**](設定) に移動し、[**Integrations**](インテグレーション) を選択します。
1. [**ServiceNow**] をクリックし、[**Add Connection**](接続を追加) をクリックして、ServiceNow インスタンスへの接続を設定します。
1. チームの[ルーティングルール][13]を開き、On-Call Page がトリガーされたときに ServiceNow インシデントを作成するルールを追加します。
1. (任意) ServiceNow から Datadog On-Call Page を作成するには、[ServiceNow から Datadog On-Call Page を作成する](#create-on-call-page)を参照します。

詳しい設定手順については、[ServiceNow と Datadog On-Call のインテグレーション][14]を参照します。

## ServiceNow と Datadog 間のデータの双方向同期 {#sync-bidirectionally}

ServiceNow では、Work Management と Incident Management の両方で、状態、影響度、緊急度を双方向に同期できます。

**注**: ServiceNow から Datadog にデータが同期されるのは、Datadog の ServiceNow インテグレーションタイルで設定されたユーザー**以外**の、ITIL ロールを持つユーザーが変更した場合のみです。

1. Datadog で、手順に従って[サービスアカウントのアプリケーションキーを作成][7]します。<br />**注**: Datadog は、個人用のキーではなくこのキーの作成を推奨します。個人用のキーでは、ユーザーのアカウントが無効化されたり権限が変更されたりすると、ServiceNow との同期が中断されるおそれがあるためです。
1. ServiceNow で右上の地球アイコンをクリックし、[**Application Scope**](アプリケーションスコープ) が [**ITOM/ITSM Integration for Datadog**] に設定されていることを確認します。
1. 左上のナビゲーションメニューで、[**All**](すべて) をクリックします。
1. フィルターに [**ITOM/ITSM Integration for Datadog**] と入力します。
1. 絞り込み結果の [**Configuration**](構成) リンクをクリックし、必要な設定を入力します: 
   1. [**Datadog Data Center**](Datadog データセンター) を選択します。
   1. [**Datadog API Key**](Datadog API キー) を貼り付けます。
   1. 作成した [**Service Account Application Key**](サービスアカウントのアプリケーションキー) を貼り付けます。
   1. [**Enabled**](有効) のチェックボックスをオンにします。
1. [**Save**](保存) をクリックします。
1. (任意) ITOM/ITSM インテグレーションのバージョン 2.7.0 以降を使用している場合は、相関アラートの情報を使用して ServiceNow の値を設定できます。<br />方法については、以下の **相関アラートデータの変換**を参照します。

## 変換マップによるデータのカスタマイズ {#transform-maps}

ServiceNow インテグレーションは Datadog から中間テーブルにデータを書き込み、そのデータが ServiceNow のレコードに変換されます。カスタマイズ(例: [カスタムフィールドマッピング](#custom-field-mappings))を行う場合は、変換マップを拡張して、Datadog から ServiceNow へマッピングするフィールドを指定できます。

## その他の設定オプション{#additional-configuration-options}

{{% collapse-content title="ServiceNow でのカスタムフィールドマッピングの作成" level="h3" expanded=false id="custom-field-mappings" %}}
ServiceNow でカスタムフィールドマッピングを作成するには: 

1. いずれかのテーブル(例: **Datadog Monitors ITSM Tables**)をクリックし、レコードの最下部までスクロールして、対応する変換マップへのリンクを確認します。
1. 変換マップの名前をクリックして、レコードを表示します: 
   {{< img src="integrations/guide/servicenow/servicenow-click-transform-map.png" alt="[Datadog Incident Table] を [Incident] テーブルにマッピングする [Datadog Incident Transform] を示す ServiceNow のテーブル変換マップ。" style="width:100%;" >}}
   [Transform](変換) レコードの上部には、2 つの重要なフィールドがあります: <code>Source table</code> および <code>Target table</code>:
   {{< img src="integrations/guide/servicenow/servicenow-source-target-fields.png" alt="ServiceNow の [Datadog Incident Transform] 変換マップ。ソーステーブル [Datadog Incident Table] がターゲットテーブル [Incident [incident]] にマッピングされています。" style="width:100%;" >}}
1. [**New**](新規) をクリックします: 
   {{< img src="integrations/guide/servicenow/servicenow-click-new.png" alt="ServiceNow の [Field Maps](フィールドマップ) タブ。Datadog Incident Transform のソースフィールドとターゲットフィールドのマッピングが表示されています。ピンク色の矢印は、新しいフィールドマップの追加に使用する [New] ボタンを指しています。" style="width:100%;" >}}
1. 1 対 1 のマッピングを行うソースフィールドとターゲットフィールドを選択します: 
   {{< img src="integrations/guide/servicenow/servicenow-select-source-target.png" alt="ServiceNow のフィールドマップ設定。Datadog Incident Transform 変換マップで、ソースフィールド [PRIORITY] がターゲットフィールド [Severity] にマッピングされています。" style="width:100%;" >}}
   または、[<strong>Use source script</strong>](ソーススクリプトを使用) のチェックボックスをオンにして、変換を定義します: 
   {{< img src="integrations/guide/servicenow/servicenow-script-example.png" alt="Datadog Incident Transform の ServiceNow フィールドマップスクリプト。Incident テーブルの [Priority] フィールドについて、source.priority の値を数値の重大度レベルにマッピングするソーススクリプトが表示されています。" style="width:100%;" >}}

インテグレーションタイルでカスタムフィールドをマッピングするには、Datadog Monitors ITOM または Datadog Monitors ITSM の変換マップで、以下のスクリプトを使用できます。この例では、フィールド `my_field` がインテグレーションタイルのカスタムフィールドとして定義されています: 

```
answer = (function transformEntry(source)
{
    var additional_info = JSON.parse(source.additional_info);
    return additional_info.my_field;
})(source);
```

**注**:
- ソースは選択したインポートセットテーブル(この例では Datadog Monitors ITSM Tables)で、ターゲットはイベントが格納される実際のインシデントテーブル(またはイベントテーブル)です。
- フィールドマッピングはレコードの下部にあります。いくつかの基本的なマッピングが含まれています。ここでは、含めるフィールドの選択、形式の定義、ServiceNow インスタンスのターゲットフィールドの選択を行います。
{{% /collapse-content %}}

{{% collapse-content title="相関アラートデータの変換" level="h3" expanded=false id="transform-correlated-alert-data" %}}
相関アラートの情報を使用して ServiceNow の値を設定するには、Datadog Cases ITSM/ITOM テーブルの変換マップに新しい onBefore 変換スクリプトを追加します。

ServiceNow インシデントにデータを設定するには、Datadog から送信され、EM Correlated Alert 列に格納されたデータを解析するようスクリプトを変更し、解析結果を書き込むインシデントのフィールドを指定する必要があります。以下は、必要に応じてカスタマイズできるサンプルスクリプトです: 

```
(function runTransformScript(source, map, log, target /*undefined onStart*/ ) {
    // We do not need to process non-correlated-alert events
    if (!source.em_correlated_alert_id) {
        return;
    }

    // Create a GlideRecord for the table
    var gr = new GlideRecord('x_datad_datadog_case_incident_table');
    gr.addQuery('case_id', source.case_id);
    gr.addNotNullQuery('em_correlated_alert_id');
    gr.orderByDesc('sys_created_on');
    gr.query();

    // Ensure we process each alert_id only once
    var seenAlert = {};

    // Add relevant correlated alert fields here
    var alertNames = [];


    // Loop through list of correlated_alerts associated with the same case_id
    while (gr.next()) {
        var emAlertId = gr.getValue('em_correlated_alert_id');

        if (!seenAlert.hasOwnProperty(emAlertId)) {
            seenAlert[emAlertId] = true;
            var changeType = gr.getValue('em_change_type');
            if (changeType == "added") {
                var correlatedAlert = gr.getValue("em_correlated_alert");
                var jsonAlert = JSON.parse(correlatedAlert);

                // Get relevant fields from the JSON event
                var alertName = jsonAlert['alert_message'];
                alertNames.push(alertName);
            }
        }
    }

    // Set the corresponding value on the incident table
    // target.impact = 1;

})(source, map, log, target);
```

{{% /collapse-content %}}

{{% collapse-content title="ServiceNow からの Datadog On-Call Page の作成" level="h3" expanded=false id="create-on-call-page" %}}
ServiceNow レコードから Datadog On-Call Page を作成するには、`PublishOnCallPage` スクリプトインクルードを呼び出すビジネスルールを ServiceNow に追加します。

開始する前に、[ServiceNow と Datadog 間のデータの双方向同期](#sync-bidirectionally)を完了します。スクリプトインクルードは、そのセクションで作成した [**Configuration**] レコードの認証情報を使用します。

**注**: その [**Configuration**] レコードにある Datadog アプリケーションキーがスコープ付きアプリケーションキーの場合、`on_call_page` と `built_in_features` の認可スコープが含まれている必要があります。

`PublishOnCallPage`は、順に 3 つの引数を取ります。

| 引数 | 必須 | 説明 |
| -------- | -------- | ----------- |
| ターゲットタイプ | はい | ページング対象のタイプ: `team_handle`、`team_id`、または `user_id`。|
| ターゲット識別子 | はい | ターゲットタイプに対応するターゲットの識別子: チームのハンドル、チームの ID、またはユーザーの ID。 |
| 緊急度 | いいえ | ページングの緊急度: `high` または `low`。デフォルトは `high` です。|

次の例では、ビジネスルールが ID `<USER_ID>` の Datadog ユーザーを高い緊急度でページングします。

```javascript
(function executeRule(current, previous /* null when async */) {
    new PublishOnCallPage(
        "user_id",
        "<USER_ID>",
        "high"
    ).execute(current);
})(current, previous);
```
{{% /collapse-content %}}

## トラブルシューティング {#troubleshooting}

{{% collapse-content title="Datadog 統合のエラーメッセージ" level="h3" expanded=false id="troubleshooting-error-messages" %}}
Datadog 統合タイルでエラーメッセージが表示される場合、または `Error while trying to post to your ServiceNow instance` 通知が表示される場合は、
- インスタンス名の入力時にサブドメインのみを使用したことを確認します。
- 作成したユーザーに必要な権限があることを確認します。
- ユーザー名とパスワードが正しいことを確認します。
{{% /collapse-content %}}

{{% collapse-content title="チケットが作成されない" level="h3" expanded=false id="troubleshooting-no-ticket" %}}
統合が設定され、アラートがトリガーされたにもかかわらず、チケットが作成されない場合は、
- 中間テーブルにデータが入力されていることを確認します。その場合、問題はマッピングと変換にあります。ServiceNow の [**Transform Errors**](変換エラー) に移動すると、マッピングとスクリプトをさらにデバッグできます。
- タイルで指定した中間テーブルを使用していることを確認します。

ServiceNow ユーザーがインポートテーブルにアクセスできるようにするには、`rest_service` および `x_datad_datadog.user` ロールが必要です。通知を直接インシデントテーブルまたはイベントテーブルに送信する従来の方法を使用している場合は、`itil` および `evt_mgmt_integration` の権限が必要です。
{{% /collapse-content %}}

{{% collapse-content title="ServiceNow から Datadog への更新なし" level="h3" expanded=false id="troubleshooting-no-updates" %}}
Datadog Work Management から ServiceNow への更新は確認できるが、ServiceNow から Datadog への更新が確認できない場合、これは ServiceNow ITOM の想定される動作です。Work Management との双方向同期は、ServiceNow ITSM でのみサポートされています。
{{% /collapse-content %}}

{{% collapse-content title="モニターがインシデントを複製している" level="h3" expanded=false id="troubleshooting-monitors-duplicating-incidents" %}}
モニターが警告ごとに新しいインシデントを作成せず、同じインシデントを再オープンしている場合は、シンプルアラートとして設定されていないことを確認します。メトリック内のタグを使用してグループ化し、モニターを [マルチアラート][11] に変換します。このようにすると、各アラートが個別のインシデントをトリガーするようになります。
{{% /collapse-content %}}

さらにサポートが必要ですか？[Datadog サポート][10] までお問い合わせください。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://store.servicenow.com/store/app/e0e963a21b246a50a85b16db234bcb67
[2]: /ja/resources/xml/Datadog-Snow_Update_Set_v2.9.3.xml
[3]: /ja/integrations/servicenow/#configure-the-servicenow-tile-in-datadog
[4]: https://app.datadoghq.com/integrations?integrationId=servicenow
[5]: https://app.datadoghq.com/work/settings
[6]: /ja/incident_response/work_management/notifications_integrations/#servicenow
[7]: /ja/account_management/org_settings/service_accounts/#create-or-revoke-application-keys
[8]: https://docs.servicenow.com/en-US/bundle/sandiego-it-service-management/page/product/incident-management/task/def-prio-lookup-rules.html
[9]: https://app.datadoghq.com/incidents/settings?section=integrations
[10]: /ja/help/
[11]: /ja/monitors/configuration/?tab=thresholdalert#multi-alert
[12]: /ja/incident_response/incident_management/integrations/servicenow
[13]: /ja/incident_response/on-call/routing_rules/
[14]: /ja/incident_response/on-call/integrations/servicenow/
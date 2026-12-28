---
algolia:
  tags:
  - cross org
  - cross-org
  - cross organization
description: 同一アカウント内の異なる組織間でデータを共有し、クエリを実行します。
title: 組織間の可視性
---
## 概要 {#overview}

コンプライアンスやその他の理由でデータを分離するために、複数の Datadog [組織][1]を利用している企業があります。

組織間の可視性により、顧客は同一アカウント内の異なる組織間でデータを共有し、複数の組織からのインサイトを 1 か所に表示できます。

本書では、以下について説明します。
- 組織間の可視性で[実現できること](#capabilities)
- 組織間でデータを[共有](#create-a-connection)する方法
- 他の組織のデータを使用して[ダッシュボードおよびノートブックウィジェット](#create-a-widget-with-cross-organization-data)または[API クエリ](#in-the-api)を作成する方法

## 機能 {#capabilities}

### 組織接続 {#organization-connection}

_ソース_組織は、_組織接続_を通じて_デスティネーション_組織にデータを公開します。ソース組織は複数のデスティネーションを持つことができ、デスティネーション組織は複数のソースを持つことができます。

組織接続には以下の制限が適用されます。
- ソース組織とデスティネーション組織は、同一の[アカウント][1]内にある必要があります
- ソース組織とデスティネーション組織は、同一の[サイト][11]内にある必要があります。
- Pro 組織は、最大 5 つの他の組織と共有できます。Enterprise 組織には制限はありません。Free、Trial、Startup プランなど、他のプランの組織は他の組織と共有できません。

**注**: 接続が確立されると、デスティネーション組織は、自組織のデータをクエリするのと同じ方法で、ソース組織のデータをクエリできるようになります。これは、ソース組織のデータ (機密データを含む) が、_デスティネーション組織の_アクセス制御やその他の設定で許可されている範囲でクエリされ、表示される可能性があることを意味します。これには、例えば、ソース組織自体の設定で公開ダッシュボードの作成が許可されていない場合でも、デスティネーション組織がソース組織のデータを使用して[公開ダッシュボード][10]を作成できることが含まれる可能性があります。

組織接続を設定した後も、公開されたデータはソース組織に保存されたままであり、デスティネーション組織に移動することはありません。その代わり、デスティネーション組織はソースからデータをクエリします。接続によってデータが複製されることはなく、追加料金も発生しません。デスティネーション組織は、接続作成日より前を含め、ソースデータでサポートされている任意の期間のソースデータをクエリできます。接続を削除すると、デスティネーション組織はソースからのデータにアクセスできなくなり、ソース組織のデータから作成されたクエリやダッシュボードが機能しなくなる可能性があります。

### スコープ {#scope}

組織間の可視性は、[ダッシュボードおよびノートブックウィジェット][2]で以下のテレメトリをサポートしています。
* メトリクス ([カスタムメトリクス][3]、[トレースメトリクス][4]、[ログから生成されたメトリクス][5]を含む、すべてのタイプに対応)
* ログ
* CI Visibility パイプライン
* Test Optimization テスト
* Audit Trail

## 接続の設定 {#configure-connections}

### 接続の一覧表示 {#list-connections}

接続を参照するには、[Organization Settings](組織設定) の[組織間の可視性ページ][6]に移動します。テーブルには、すべての組織間接続が一覧表示されます。

### 接続の作成 {#create-a-connection}

組織間接続を作成すると、デスティネーション組織からソース組織のデータをクエリできるようになります。

<div class="alert alert-info">Datadog は、<a href="/account_management/org_settings/service_accounts/">サービスアカウント</a>を使用して組織間接続を作成および管理することを推奨しています。接続は作成者のアカウントに紐付けられているため、作成者のアカウントが無効になると接続が削除され、データフローが中断される可能性があります。サービスアカウントは個々のユーザーに紐付けられていないため、この運用リスクを回避できます。サービスアカウントのアプリケーションキーは、<a href="/account_management/org_settings/cross_org_visibility_api/">Cross-Org Connections API</a>と併用して、プログラムで接続を作成および管理することもできます。</div>

1. 公開するデータが含まれている_ソース_組織にサインインしていることを確認してください。
1. [組織間の可視性ページ][6]で、{{< ui >}}New Connection{{< /ui >}}をクリックします。{{< ui >}}New Connection{{< /ui >}}ダイアログボックスが表示されます。
1. ドロップダウンメニューから、データを表示する_デスティネーション_組織を選択します。
1. {{< ui >}}Connect{{< /ui >}}をクリックします。

### 接続の更新 {#update-a-connection}

既存の組織間接続を更新すると、ソース組織からデスティネーション組織に共有されるデータ型を変更できます。

1. 既存の接続の_ソース_組織にサインインしていることを確認してください。
1. 更新する接続にカーソルを合わせます。右側に鉛筆 ({{< ui >}}Edit{{< /ui >}}) アイコンが表示されます。
1. 更新する接続の鉛筆 ({{< ui >}}Edit{{< /ui >}}) アイコンをクリックします。{{< ui >}}Edit Connection{{< /ui >}}ダイアログボックスが表示されます。
1. 含めるデータ型のチェックボックスを選択します。
1. {{< ui >}}Save{{< /ui >}}をクリックします。

### 接続の削除 {#delete-a-connection}

接続を削除すると、デスティネーション組織はソース組織のデータをクエリできなくなります。

1. [Organization Settings] の[組織間の可視性ページ][6]に移動します。
1. 削除する接続にカーソルを合わせます。右側にゴミ箱 ({{< ui >}}Delete{{< /ui >}}) アイコンが表示されます。
1. 削除する接続のゴミ箱 ({{< ui >}}Delete{{< /ui >}}) アイコンをクリックします。{{< ui >}}Are you sure?{{< /ui >}}プロンプトが表示されます。
1. {{< ui >}}Delete{{< /ui >}}をクリックします。

### API を使用した接続の管理 {#manage-connections-with-the-api}

API を使用して接続を構成するには、[組織間接続 API][7] を参照します。

### Terraform を使用した接続の管理 {#manage-connections-with-terraform}

[`datadog_org_connection`][16] リソースを使用して、Terraform で組織間接続を構成できます。`datadog_org_connection` リソースは、Datadog Terraform プロバイダーのバージョン 3.75.0 以降で使用できます。

Terraform で組織間接続を作成するには、次の手順を実行します。

1. _ソース_組織の API キーとアプリケーションキーを使用して、Datadog Terraform プロバイダーを構成します。
1. 次の引数を指定して `datadog_org_connection` リソースを追加します。
   - `sink_org_id`: デスティネーション組織の UUID。UUID は [Organizations エンドポイント][9] から取得します。
   - `connection_types`: デスティネーション組織と共有するデータ型。例: `metrics` および `logs`。サポートされている値の全リストについては、API リファレンスの [Create Org Connection][17] を参照します。

   例:

   {{< code-block lang="hcl" >}}
resource "datadog_org_connection" "example" {
  sink_org_id      = "<DESTINATION_ORG_UUID>"
  connection_types = ["metrics", "logs"]
}
{{< /code-block >}}

## 組織間データを使用したウィジェットの作成 {#create-a-widget-with-cross-organization-data}

組織間の[ダッシュボードおよびノートブックウィジェット][2]は、少なくとも 1 つの[接続](#configure-connections)の_デスティネーション_組織となっている Datadog 組織で利用できます。

ウィジェット内の各クエリは、単一の組織からのデータを表示できます。クエリを組み合わせて、組織横断数式クエリを作成できます。

### UI で{#in-the-ui}

ダッシュボードおよびノートブックウィジェットでは、以下の条件が満たされている場合に組織横断クエリを作成できます。

- 組織で組織横断の可視性が有効になっていること
- 現在の組織が宛先となっている接続が少なくとも 1 つ存在すること

上記の条件が満たされている場合、データ型とメトリクス名のドロップダウンメニューの間に、組織ドロップダウンセレクターが表示されます。組織ドロップダウンセレクターを使用して、クエリのソース組織を選択します。

次のスクリーンショットは、組織横断数式クエリの例を示しています。このウィジェットは、サービスごとの取り込みイベント数をグラフ化します。イベントの合計数を取得するために、組織横断数式クエリは組織 A (クエリ **a** 内) と組織 B (クエリ **b** 内) のデータを合計します。

{{< img src="account_management/org_settings/cross_org_visibility/cross_org_query-1.png" alt="組織横断クエリを使用したダッシュボードウィジェットの設定を示すスクリーンショット" >}}

### API で{#in-the-api}

<div class="alert alert-info">
ダッシュボードを JSON にエクスポートすることで、<a href="https://registry.terraform.io/providers/DataDog/datadog/latest/docs">Datadog Terraform Provider</a> を通じて、組織横断クエリを含むウィジェットがあるダッシュボードを管理できます。
</div>

`cross_org_uuids` フィールドを使用して、ダッシュボードおよびノートブックウィジェットの JSON に組織横断データを含めることができます。同じフィールドは、メトリクス API の数式クエリエンドポイントでも利用できます: 
- [複数の製品にわたる時系列データをクエリする][8]
- [複数の製品にわたるスカラーデータをクエリする][15]

Dashboard API でウィジェットを定義する場合、または Metrics API の数式クエリリクエストを送信する場合は、各クエリオブジェクトで `cross_org_uuids` パラメータを使用します。このパラメータは、組織横断クエリにおけるソース組織を識別します。

`cross_org_uuids` パラメータはオプションです。`cross_org_uuids` を省略した場合、クエリはウィジェットを定義したのと同じ組織で実行されます。

### JSON ウィジェット定義の例{#example-json-widget-definition}

{{< highlight json "hl_lines=21 27" >}}
{
    "viz": "timeseries",
    "requests": [
        {
            "style": {
                "palette": "dog_classic",
                "type": "solid",
                "width": "normal"
            },
            "type": "line",
            "formulas": [
                {
                    "formula": "query2 + query1"
                }
            ],
            "queries": [
                {
                    "name": "query2",
                    "data_source": "metrics",
                    "query": "sum:datadog.estimated_usage.events.ingested_events{env:prod} by {service}.as_count()",
                    "cross_org_uuids": ["6434abde-xxxx-yyyy-zzzz-da7ad0900001"]
                },
                {
                    "name": "query1",
                    "data_source": "metrics",
                    "query": "sum:datadog.estimated_usage.events.ingested_events{env:prod} by {service}.as_count()",
                    "cross_org_uuids": ["74edde28-xxxx-yyyy-zzzz-da7ad0900001"]
                }
            ],
            "response_format": "timeseries"
        }
    ]
}
{{< /highlight >}}

JSON ウィジェット定義ペイロードの `cross_org_uuids` パラメータに注意してください。
- このパラメータはオプションです。省略した場合、クエリはウィジェットが定義されている組織で実行されます。
- クエリを実行する組織の UUID を使用します。これを確認するには、[管理対象の組織を一覧表示][9] エンドポイントを呼び出し、`included` 配列にある組織の `id` 値を使用します。`public_id` 値は使用しません。
- このパラメータは配列を受け入れますが、配列に含める要素は 1 つだけにする必要があります。`cross_org_uuids` 配列に複数の要素を追加すると、400 エラーが発生します。

## 権限{#permissions}
デフォルトでは、_Org Connection Read_ 権限を持つロールに割り当てられたユーザーのみが、組織間接続のリストを表示できます。_Org Connection Write_ 権限を持つロールに割り当てられたユーザーは、組織間接続を作成および削除できます。

### 詳細なアクセス制御{#granular-access-controls}
[詳細なアクセス制御][12] を使用して、組織間接続を編集したり、その接続を介してクエリを実行したりできるチーム、ロール、またはユーザーを制限します。これらのアクセス制御では、以下を管理します。
- ソース組織側：接続を編集できるユーザー。
- 宛先組織側：共有データを閲覧できるユーザーと、接続を編集できるユーザー。

ソース組織からの接続は、接続作成者のデータアクセス権限を継承します。作成者が [Data Access Control][13] または [Log Restriction Queries][14] によってデータの閲覧を制限されている場合、そのデータには宛先組織からアクセスできません。作成者のアカウントが無効化されると、接続は削除されます。これによりデータフローは中断されますが、接続を削除してもアクセス制限は解除されないため、セキュリティリスクは生じません。

**注:** HIPAA が有効な組織から作成された接続では、保護対象医療情報 (PHI) を宛先組織と共有できる場合があります。PHIを含む転送される機密データについては、お客様が責任を負うものとします。

1. [Organization Settings](組織設定) の [cross-organization visibility page][6] に移動します。
1. 詳細な権限を設定する組織間接続にカーソルを合わせます。{{< ui >}}Permissions{{< /ui >}}および{{< ui >}}Delete{{< /ui >}}のアイコンが右側に表示されます。
1. 南京錠 ({{< ui >}}Permissions{{< /ui >}}) アイコンをクリックします。
1. {{< ui >}}Restrict Access{{< /ui >}}を選択します。
1. ダイアログボックスが更新され、組織のメンバーにはデフォルトで{{< ui >}}Viewer{{< /ui >}}アクセス権があることが示されます。
1. ドロップダウンを使用して、組織間接続を編集できるチーム、ロール、またはユーザーを 1 つ以上選択します。
1. {{< ui >}}Add{{< /ui >}}をクリックします。
1. ダイアログボックスが更新され、選択したロールに{{< ui >}}Editor{{< /ui >}}権限があることが示されます。
1. {{< ui >}}Save{{< /ui >}}をクリックします。

**注**: 組織間接続への編集アクセス権を維持するには、保存する前に、自身が所属するロールまたはチームを少なくとも 1 つ含める必要があります。

アクセスが制限されている組織間接続への一般的なアクセス権を復元するには、以下の手順に従ってください。

1. 組織間可視性ページで、一般的なアクセス権を復元する組織間接続にカーソルを合わせます。{{< ui >}}Permissions{{< /ui >}}および{{< ui >}}Delete{{< /ui >}}のアイコンが右側に表示されます。
1. 南京錠 ({{< ui >}}Permissions{{< /ui >}}) アイコンをクリックします。
1. {{< ui >}}Restore Full Access{{< /ui >}}をクリックします。
1. {{< ui >}}Save{{< /ui >}}をクリックします。

[1]: /ja/account_management/multi_organization/
[2]: /ja/dashboards/widgets
[3]: /ja/metrics/custom_metrics/#overview
[4]: /ja/tracing/metrics/metrics_namespace/
[5]: /ja/logs/log_configuration/logs_to_metrics/
[6]: https://app.datadoghq.com/organization-settings/cross-org-visibility
[7]: /ja/account_management/org_settings/cross_org_visibility_api
[8]: /ja/api/latest/metrics/#query-timeseries-data-across-multiple-products
[9]: /ja/api/latest/organizations/#list-your-managed-organizations
[10]: /ja/dashboards/sharing/shared_dashboards/#public-shared-dashboards
[11]: /ja/getting_started/site
[12]: /ja/account_management/rbac/granular_access
[13]: /ja/account_management/rbac/data_access/
[14]: /ja/logs/guide/logs-rbac-permissions/?tab=ui#create-a-restriction-query
[15]: /ja/api/latest/metrics/#query-scalar-data-across-multiple-products
[16]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/org_connection
[17]: /ja/api/latest/org-connections/#create-org-connection
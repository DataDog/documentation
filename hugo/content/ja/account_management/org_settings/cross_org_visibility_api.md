---
description: API(アプリケーションプログラミングインターフェース) を使用して組織間データ共有接続を構成し、アカウント内の複数の組織にわたるインサイトを有効にします。
title: 組織間接続 API
---
{{< callout url="#" btn_hidden="true">}}
  組織間の可視性はベータ版です。
{{< /callout >}}

[組織間の可視性][1] を使用すると、顧客は同じアカウント内の異なる組織間でデータを共有し、複数の組織からのインサイトを 1 か所に表示できます。

本書では、API を通じて組織間接続を構成する方法について説明します。UI(ユーザーインターフェース) で接続を構成する方法については、[組織間の可視性][1] を参照します。

## API エンドポイント {#api-endpoint}

パブリック API の `/api/v2/org_connections` エンドポイントを通じて接続を構成します。エンドポイントへの認証に使用するアプリケーションキーには、[`org_connections_write`][2] および [`org_connections_read`][2] 権限が必要です。

## 接続の一覧表示 {#list-connections}

ソース組織または宛先組織として、この組織が参加しているすべての接続を一覧表示します。接続を一覧表示するには、_Org Connections Read_ 権限が必要です。

<span style="padding:3px" class="font-semibold text-api-get bg-bg-api-get">GET</span>
https://{datadog_site}/api/v2/org_connections

### 例 {#example}
{{< code-block lang="json" collapsible="true" >}}
curl -X GET "https://{datadog_site}/api/v2/org_connections" \
  -H "Content-Type: application/json" \
  -H "DD-API-KEY: <YOUR_DATADOG_API_KEY>" \
  -H "DD-APPLICATION-KEY: <YOUR_DATADOG_APPLICATION_KEY>"
{{< /code-block >}}

## 接続の作成 {#create-a-connection}

この組織から宛先組織への接続を作成します。この操作は、ソースとなる組織で実行する必要があります。接続を作成するには、_Org Connections Write_ 権限が必要です。

<span style="padding:3px" class="font-semibold text-api-post bg-bg-api-post">POST</span> https://{datadog_site}/api/v2/org_connections

**注:** この呼び出しのペイロードには、宛先組織の UUID(汎用一意識別子) が必要です。宛先組織の UUID は、"List your managed organizations" [エンドポイント][3] から取得します。

### 例 {#example-1}
{{< code-block lang="json" collapsible="true" >}}
curl -X POST "https://{datadog_site}/api/v2/org_connections" \
  -H "Content-Type: application/json" \
  -H "DD-API-KEY: <YOUR_DATADOG_API_KEY>" \
  -H "DD-APPLICATION-KEY: <YOUR_DATADOG_APPLICATION_KEY>" \
   -d '{
        "data": {
          "type": "org_connection",
          "relationships": {
              "sink_org": {
                  "data": {
                      "type": "orgs",
                      "id": "{{the destination organization UUID}}"
                  }
              }
          }
      }
  }'
{{< /code-block >}}

### 失敗シナリオ {#failure-scenarios}

- 接続が既に存在する
- 接続がアカウント外の宛先組織 ID(識別子) を参照している

## 接続の更新 {#update-a-connection}

既存の接続の接続タイプを更新します。この操作はソース組織から実行する必要があります。接続を更新するには、_Org Connections Write_ 権限が必要です。

<span style="padding:3px" class="font-semibold text-api-delete bg-bg-api-delete">PATCH</span> https://{datadog_site}/api/v2/org_connections/{connection_id}

**注:** この呼び出しのペイロードには、接続 UUID が必要です。接続 UUID は、[List connections](#list-connections) リクエストから取得します。

### 例 {#example-2}
{{< code-block lang="json" collapsible="true" >}}
curl -X PATCH "https://{datadog_site}/api/v2/org_connections/{connection_id}" \
  -H "Content-Type: application/json" \
  -H "DD-API-KEY: <YOUR_DATADOG_API_KEY>" \
  -H "DD-APPLICATION-KEY: <YOUR_DATADOG_APPLICATION_KEY>" \
   -d '{
        "data": {
          "type": "org_connection",
          "id": "{{the connection UUID}}",
          "attributes": {
              "connection_types": [
                  "logs",
                  "metrics"
              ]
          }
      }
  }'
{{< /code-block >}}

### 失敗シナリオ {#failure-scenarios-1}

- 組織が接続のソースとして参加していない
- 接続が存在しない

## 接続の削除 {#delete-a-connection}

接続を削除します。この操作は、ソース組織または宛先組織のいずれかから実行します。削除する接続は、[List connections](#list-connections) リクエストから取得できる ID で指定します。接続を削除するには、_Org Connections Write_ 権限が必要です。

<span style="padding:3px" class="font-semibold text-api-delete bg-bg-api-delete">DELETE</span> https://{datadog_site}/api/v2/org_connections/{connection_id}

### 例 {#example-3}
{{< code-block lang="json" collapsible="true" >}}
curl -X DELETE "https://{datadog_site}/api/v2/org_connections/{connection_id}" \
  -H "Content-Type: application/json" \
  -H "DD-API-KEY: <YOUR_DATADOG_API_KEY>" \
  -H "DD-APPLICATION-KEY: <YOUR_DATADOG_APPLICATION_KEY>"
{{< /code-block >}}



### 失敗シナリオ {#failure-scenarios-2}

- 組織が接続のソースとしても宛先としても参加していない
- 接続が存在しない

[1]: /ja/account_management/org_settings/cross_org_visibility
[2]: /ja/account_management/rbac/permissions/#access-management
[3]: /ja/api/latest/organizations/#list-your-managed-organizations
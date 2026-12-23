---
description: API를 사용하여 조직 간 데이터 공유 연결을 구성하면 계정 내 여러 조직의 인사이트를 확인할 수 있습니다.
title: 조직 간 연결 API
---
{{< callout url="#" btn_hidden="true">}}
  조직 간 가시성은 베타 버전입니다.
{{< /callout >}}

[조직 간 가시성][1]을 통해 고객은 동일한 계정에 속한 서로 다른 조직 간에 데이터를 공유하고 여러 조직의 인사이트를 한곳에서 확인할 수 있습니다.

이 문서는 API를 통해 조직 간 연결을 구성하는 방법을 설명합니다. UI를 통해 연결을 구성하려면 [조직 간 가시성][1]을 참조하세요.

## API 엔드포인트 {#api-endpoint}

공용 API `/api/v2/org_connections` 엔드포인트를 통해 연결을 구성합니다. 엔드포인트 인증에 사용하는 애플리케이션 키에는 [`org_connections_write`][2] 및 [`org_connections_read`][2] 권한이 있어야 합니다.

## 연결 목록 {#list-connections}

소스 조직 또는 대상 조직으로서 이 조직이 참여하는 모든 연결을 나열합니다. 연결을 나열하려면 _Org Connections Read_ 권한이 필요합니다.

<span style="padding:3px" class="font-semibold text-api-get bg-bg-api-get">GET</span>
https://{datadog_site}/api/v2/org_connections

### 예시 {#example}
{{< code-block lang="json" collapsible="true" >}}
curl -X GET "https://{datadog_site}/api/v2/org_connections" \
  -H "Content-Type: application/json" \
  -H "DD-API-KEY: <YOUR_DATADOG_API_KEY>" \
  -H "DD-APPLICATION-KEY: <YOUR_DATADOG_APPLICATION_KEY>"
{{< /code-block >}}

## 연결 생성 {#create-a-connection}

이 조직에서 대상 조직으로의 연결을 생성합니다. 이 작업은 소스가 될 조직에서 수행해야 합니다. 연결을 생성하려면 _Org Connections Write_ 권한이 필요합니다.

<span style="padding:3px" class="font-semibold text-api-post bg-bg-api-post">POST</span> https://{datadog_site}/api/v2/org_connections

**참고:** 이 호출의 페이로드에는 대상 조직 UUID가 필요합니다. '관리 조직 목록' [엔드포인트][3]에서 대상 조직의 UUID를 가져옵니다.

### 예시 {#example-1}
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

### 실패 시나리오 {#failure-scenarios}

- 연결이 이미 존재하는 경우
- 연결이 계정 외부의 대상 조직 ID를 참조하는 경우

## 연결 업데이트 {#update-a-connection}

기존 연결의 연결 유형을 업데이트합니다. 소스 조직에서 이 작업을 수행해야 합니다. 연결을 업데이트하려면 _Org Connections Write_ 권한이 필요합니다.

<span style="padding:3px" class="font-semibold text-api-delete bg-bg-api-delete">PATCH</span> https://{datadog_site}/api/v2/org_connections/{connection_id}

**참고:** 이 호출의 페이로드에는 연결 UUID가 필요합니다. [연결 목록](#list-connections) 요청에서 연결 UUID를 가져오세요.

### 예시 {#example-2}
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

### 실패 시나리오 {#failure-scenarios-1}

- 조직이 연결의 소스로 참여하지 않는 경우
- 연결이 존재하지 않는 경우

## 연결 삭제 {#delete-a-connection}

연결을 삭제합니다. 소스 조직 또는 대상 조직에서 이 작업을 수행하세요. [연결 목록](#list-connections) 요청에서 얻을 수 있는 ID를 사용하여 삭제할 연결을 참조하세요. 연결을 삭제하려면 _Org Connections Write_ 권한이 필요합니다.

<span style="padding:3px" class="font-semibold text-api-delete bg-bg-api-delete">DELETE</span> https://{datadog_site}/api/v2/org_connections/{connection_id}

### 예시 {#example-3}
{{< code-block lang="json" collapsible="true" >}}
curl -X DELETE "https://{datadog_site}/api/v2/org_connections/{connection_id}" \
  -H "Content-Type: application/json" \
  -H "DD-API-KEY: <YOUR_DATADOG_API_KEY>" \
  -H "DD-APPLICATION-KEY: <YOUR_DATADOG_APPLICATION_KEY>"
{{< /code-block >}}



### 실패 시나리오 {#failure-scenarios-2}

- 조직이 연결의 소스 또는 대상으로 참여하지 않는 경우
- 연결이 존재하지 않는 경우

[1]: /ko/account_management/org_settings/cross_org_visibility
[2]: /ko/account_management/rbac/permissions/#access-management
[3]: /ko/api/latest/organizations/#list-your-managed-organizations
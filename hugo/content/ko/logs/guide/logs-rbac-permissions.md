---
further_reading:
- link: /logs/guide/logs-rbac
  tag: 설명서
  text: 로그의 RBAC 설정 방법
- link: account_management/rbac/permissions
  tag: 설명서
  text: RBAC 권한에 관해 자세히 보기
title: 로그 RBAC 권한
---
## 개요 {#overview}

[로그용 RBAC 역할][1]을 생성한 후 해당 역할에 [권한][2]을 할당하거나 제거합니다.

{{< tabs >}}
{{% tab "UI" %}}

[Datadog 사이트에서 역할을 업데이트][1]하여 역할에 권한을 직접 할당하거나 제거합니다.


[1]: https://app.datadoghq.com/access/roles

{{% /tab %}}
{{% tab "API" %}}

[Datadog 권한 API][1]를 통해 역할에 권한을 직접 할당하거나 제거합니다.

[1]: /ko/api/v2/roles/
{{% /tab %}}
{{< /tabs >}}

개별 권한에 대한 자세한 내용은 아래를 참조하세요.

## 로그 구성 액세스 {#log-configuration-access}

### `logs_generate_metrics` {#logs-generate-metrics}

역할에 [Generate Metrics][3] 기능을 사용할 수 있는 권한을 부여합니다.

이 권한은 전역적으로 적용되며 새 메트릭의 생성과 기존 메트릭의 편집 또는 삭제를 모두 허용합니다.

### `logs_write_facets` {#logs-write-facets}

역할에 [패싯 생성, 편집 및 삭제][4] 기능을 사용할 수 있는 권한을 부여합니다.

이 권한은 전역적으로 적용되며 새 패싯의 생성과 기존 패싯의 편집 또는 삭제를 모두 허용합니다.

### `logs_modify_indexes` {#logs-modify-indexes}

역할에 [로그 인덱스][5]를 생성하고 수정할 수 있는 권한을 부여합니다. 변수에는 다음이 포함됩니다.

- 어떤 로그를 인덱스로 라우팅할지 [인덱스 필터][6] 설정.
- 인덱스에 대한 [로그 보존][7] 설정.
- 특정 인덱스로 범위가 지정된 [Logs Read Index Data](#logs_read_index_data) 및 [Logs Write Exclusion Filters](#logs_write_exclusion_filters) 권한을 다른 역할에 부여

이 권한은 전역적으로 적용되며 새 인덱스의 생성과 기존 인덱스의 편집을 모두 허용합니다.

### `logs_write_exclusion_filters` {#logs-write-exclusion-filters}

역할에 인덱스 내의 [제외 필터][8]를 생성하거나 수정할 수 있는 권한을 부여합니다.

이 권한은 전역적으로 할당하거나 인덱스의 하위 집합으로 제한할 수 있습니다.

**인덱스 하위 집합**:

{{< tabs >}}
{{% tab "UI" %}}

1. 역할에서 전역 권한을 제거합니다.
2. [Datadog 사이트의 인덱스 페이지][1]에서 인덱스를 편집하고 Grant editing Exclusion Filters of this index to 필드에 역할을 추가하여 이 권한을 역할에 부여합니다.

[1]: /ko/logs/log_configuration/indexes/
{{% /tab %}}
{{% tab "API" %}}

이 구성은 UI를 통해서만 지원됩니다.

{{% /tab %}}
{{< /tabs >}}

### `logs_write_pipelines` {#logs-write-pipelines}

역할에 [로그 처리 파이프라인][9]을 생성하고 수정할 수 있는 권한을 부여합니다. 변수에는 다음이 포함됩니다.

- 파이프라인 이름 설정
- 처리 파이프라인에 포함할 로그에 대한 파이프라인 필터 설정
- 파이프라인 순서 변경
- [표준 속성][10] 또는 [앨리어싱 패싯][11] 관리
- 파이프라인 내 프로세서(중첩된 파이프라인 포함) 생성, 편집 및 삭제

**참고**: 편집 제한이 있는 파이프라인의 경우, 파이프라인의 제한 목록에 나열된 사용자, 팀 또는 역할만 파이프라인과 해당 프로세서를 편집할 수 있습니다. Pipelines 페이지의 [파이프라인 권한][19] 섹션을 참조하세요.

### `logs_write_archives` {#logs-write-archives}

[Log Archives][12]를 생성, 편집 또는 삭제할 수 있는 권한을 부여합니다. 변수에는 다음이 포함됩니다.

- 아카이브로 라우팅할 로그에 대한 아카이브 필터 설정
- 아카이브 이름 설정
- 아카이브 순서 변경
- [Logs Read Archives](#logs_read_archives) 권한을 일부 역할로 제한

이 권한은 전역 권한이며 새 아카이브를 생성하고 기존 아카이브를 편집 및 삭제할 수 있게 합니다.

### `logs_read_archives` {#logs-read-archives}

아카이브 구성 세부 정보에 액세스할 수 있는 권한을 부여합니다. [`logs_archive_search`](#logs_archive_search) 또는 [`logs_write_historical_view`](#logs_write_historical_view)과 함께 이 권한은 [Archive Search][18]를 실행하거나 아카이브에서 [재수화][13]를 트리거할 수 있는 권한도 부여합니다.

이 권한은 아카이브의 하위 집합으로 범위를 지정할 수 있습니다. 제한이 없는 아카이브는 `logs_read_archives` 권한이 있는 역할에 속한 모든 사용자가 액세스할 수 있습니다. 제한이 있는 아카이브는 등록된 역할 중 하나에 속하고 해당 역할에 `logs_read_archives` 권한이 있는 사용자만 액세스할 수 있습니다.

다음 예제에서 `Guest`을 제외한 모든 역할에 `logs_read_archive` 권한이 있다고 가정할 경우:

* Staging은 **오직** `Guest` 역할에 속한 사용자만 제외하고 모든 사용자가 액세스할 수 있습니다.
* Prod는 `Customer Support`에 속한 모든 사용자가 액세스할 수 있습니다.
* Security-Audit은 `Customer Support`에 속한 사용자가 `Audit & Security`에도 속하지 않는 한 액세스할 수 없습니다.

{{< img src="account_management/rbac/logs_archives_list.png" alt="사용자 지정 역할 생성" style="width:90%;">}}

{{< tabs >}}
{{% tab "UI" %}}

아카이브 생성을 진행하거나 아카이브를 편집하는 동안 언제든지 업데이트합니다.

{{< img src="account_management/rbac/logs_archive_restriction.png" alt="사용자 지정 역할 생성" style="width:90%;">}}

{{% /tab %}}
{{% tab "API" %}}

Logs Archive API를 사용하여 특정 아카이브에 역할을 [할당][1]하거나 [취소][2]합니다.


[1]: /ko/api/v2/logs-archives/#grant-role-to-an-archive
[2]: /ko/api/v2/logs-archives/#revoke-role-from-an-archive
{{% /tab %}}
{{< /tabs >}}

### `logs_archive_search` {#logs-archive-search}

**Search mode**에서만 [Archive Search][18]를 실행할 수 있는 권한을 부여합니다. 결과는 실시간으로 스트리밍되며 24시간 동안 보관됩니다. Rehydrate 옵션은 이 권한으로 사용할 수 없습니다.

이 권한은 전역 권한입니다. 사용자는 검색하려는 각 아카이브에 대해 [Logs Read Archives](#logs_read_archives) 권한도 필요합니다.

**Search & Rehydration** 모드도 허용하려면 [`logs_write_historical_view`](#logs_write_historical_view)을 부여합니다.

### `logs_write_historical_view` {#logs-write-historical-view}

**Search** 및 **Search & Rehydration** 모드 모두에서 [Archive Search][18]를 실행하고 [Log Rehydration*][13] (Historical Views)을 트리거할 수 있는 권한을 부여합니다.

이 권한은 전역 권한입니다. 사용자가 [Logs Read Archives](#logs_read_archives) 권한을 가진 아카이브에 대해 리하이드레이션을 트리거할 수 있도록 합니다.

{{< img src="account_management/rbac/logs_hv_roles_combination.png" alt="Write Historical View" style="width:70%;">}}

위 예시에 대해 다음이 적용됩니다.

* `ADMIN` 역할 구성원은 Write Historical View (Rehydrate) 권한과 해당 아카이브에 대한 Read Archive 권한을 모두 가지고 있으므로 **리하이드레이션할 수 있습니다**. 대상 아카이브는 `Audit Archive`입니다.
* `AUDIT` 역할 구성원은 Write Historical View (Rehydrate) 권한이 없으므로 **리하이드레이션할 수 없습니다**. 대상 아카이브는 `Audit Archive`입니다.
* `PROD` 역할 구성원은 Read Archive 권한이 없으므로 **리하이드레이션할 수 없습니다**. 대상 아카이브는 `Audit Archive`입니다.


`team:audit` 태그를 `Audit Archive`에서 리하이드레이션된 모든 로그에 할당할 때는 `Audit` 역할 구성원 중 `team:audit`로그 읽기 권한만 있는 사용자가 리하이드레이션된 콘텐츠에만 액세스할 수 있는지 확인합니다. 태그 추가 및 리하이드레이션 방법에 대한 자세한 내용은 [로그 아카이브 설정 섹션][12]을 참조하세요.

`service:ci-cd` 로그가 `Prod Archive`에서 리하이드레이션된 경우 다음 사항에 유의하세요.

* **사용하지 않는** 권한이 [Log Read Index Data](#logs_read_index_data) 레거시 권한인 경우, `CI-CD` 역할 구성원은 이러한 로그에 액세스할 수 있습니다.
* **사용하는** 권한이 [Log Read Index Data](#logs_read_index_data) 레거시 권한인 경우, 결과로 생성되는 기록 보기는 `PROD` 및 `ADMIN` 역할 구성원으로 제한되므로 `CI-CD` 역할 구성원은 이러한 로그에 액세스할 수 없습니다.

### 제거됨: `logs_public_config_api` {#removed-logs-public-config-api}

Datadog에서 `logs_public_config_api` 권한을 제거했습니다.

5개의 개별 권한으로 Datadog API를 통한 로그 구성 보기, 생성 또는 수정 기능을 제어합니다.
* [`logs_generate_metrics`](#logs_generate_metrics)
* [`logs_modify_indexes`](#logs_modify_indexes)
* [`logs_write_archives`](#logs_write_archives)
* [`logs_write_pipelines`](#logs_write_pipelines)
* [`user_access_manage`][14]

## 로그 데이터 액세스{#log-data-access}

로그 데이터의 하위 집합에 대한 읽기 액세스를 관리하려면 다음 권한을 부여합니다.

* [Logs Read Data](#logs_read_data) (권장)는 로그 제한 쿼리와 일치하는 로그에 대한 역할의 액세스를 제한하여 더 세분화된 액세스 제어를 제공합니다.
* [Logs Read Index Data](#logs_read_index_data)는 인덱스별로 인덱싱된 로그 데이터에 대한 데이터 액세스를 제한하는 레거시 방식입니다(인덱싱된 데이터에 액세스하려면 이 권한이 활성화되어 있어야 합니다).

### `logs_read_data` {#logs-read-data}

로그 데이터에 대한 읽기 액세스. 부여된 경우, `logs_read_index_data` 또는 [제한 쿼리][15]와 같은 다른 제한 사항이 적용됩니다.

역할의 권한은 누적됩니다. 사용자가 여러 역할에 속한 경우, 해당 사용자가 액세스할 수 있는 데이터는 각 역할의 모든 권한을 합친 것입니다.

**예시**:

* 사용자가 로그 데이터 읽기 권한이 있는 역할과 해당 권한이 없는 역할에 모두 속한 경우에도 데이터를 읽을 권한이 있습니다.
* 사용자가 한 역할을 통해 `service:sandbox`으로 제한되고 다른 역할을 통해 `env:prod`로 제한되는 경우, 해당 사용자는 모든 `env:prod` 및 `service:sandbox` 로그에 액세스할 수 있습니다.

{{< img src="account_management/rbac/logs_rq_roles_combination.png" alt="데이터 읽기 액세스" style="width:70%;">}}


{{< tabs >}}
{{% tab "UI" %}}

사용자가 제한 쿼리와 일치하는 로그만 볼 수 있도록 제한하려면 [데이터 액세스 페이지][1]를 사용합니다.

1. [제한 쿼리를 생성합니다](#create-a-restriction-query).
2. [해당 제한 쿼리에 하나 이상의 역할을 할당합니다](#assign-a-role-to-a-restriction-query).
3. [어떤 역할과 사용자가 어떤 제한 쿼리에 할당되었는지 확인합니다](#check-restriction-queries).

이 뷰에는 다음 항목이 표시됩니다.

* **`Restricted Access` 섹션**: 모든 제한 쿼리 및 해당 쿼리에 연결된 역할,
* **`Unrestricted Access` 섹션**: `log_read_data` 권한이 있고 추가 제한이 없는 모든 역할,
* **`No Access` 섹션**: `log_read_data` 권한이 없는 모든 역할.

## 제한 쿼리 생성{#create-a-restriction-query}

쿼리 필터를 정의하여 새 제한 쿼리를 생성합니다. 새 쿼리는 역할이 연결되지 않은 상태로 제한 목록에 나타납니다.

{{< img src="account_management/rbac/logs_rq-create.mp4" alt="제한 쿼리 생성" video=true style="width:70%;">}}

### 제한 쿼리에 역할 할당{#assign-a-role-to-a-restriction-query}

역할이 어디에 있든 선택하여 의도한 제한 쿼리에 할당합니다.

**참고**: 역할은 하나의 제한 쿼리에만 할당할 수 있습니다. 즉, 역할을 제한 쿼리에 할당하면 기존에 연결되어 있던 제한 쿼리와의 연결이 끊어집니다.

{{< img src="account_management/rbac/logs_rq-assign_roles.mp4" alt="제한 쿼리에 역할 할당" video=true style="width:70%;">}}

마찬가지로 동일한 Move 기능을 사용하여 역할에 `Unrestricted Access` 권한을 부여하거나 반대로 `No Access` 역할로 전환할 수 있습니다.

### 제한 쿼리 확인{#check-restriction-queries}

데이터 액세스 페이지에는 최대 50개의 제한 쿼리와 섹션당 50개의 역할이 표시됩니다. Data Access 페이지에 표시할 수 있는 것보다 역할과 제한 쿼리가 더 많은 경우, 필터를 사용하여 이 뷰의 범위를 좁힙니다.

* 제한 쿼리 필터 사용:

{{< img src="account_management/rbac/logs_rq-filter.png" alt="제한 쿼리 필터링" style="width:70%;">}}

* 역할 필터 사용:

{{< img src="account_management/rbac/logs_rq-view_as_role.png" alt="역할별 보기" style="width:70%;">}}

* 사용자 필터 사용(여러 역할에 속한 특정 사용자가 실제로 액세스할 수 있는 데이터를 확인하는 편리한 방법):

{{< img src="account_management/rbac/logs_rq-view_as_user.png" alt="역할별 보기" style="width:70%;">}}

[1]: https://app.datadoghq.com/logs/pipelines/data-access
{{% /tab %}}
{{% tab "API" %}}

[역할 API][1]를 사용하여 역할에서 이 권한을 철회하거나 역할에 부여합니다.
[제한 쿼리][2]를 사용하여 이 권한의 범위를 로그 데이터의 하위 집합으로 제한합니다.

[1]: /ko/api/#roles
[2]: /ko/api/?lang=bash#roles-restriction-queries-for-logs
{{% /tab %}}
{{< /tabs >}}

## 레거시 권한 {#legacy-permissions}

이러한 권한은 기본적으로 모든 사용자에게 전역적으로 활성화되어 있거나 이전에 액세스 권한을 부여받은 사용자에게만 제공됩니다(기존에 부여된 권한 유지).

[Logs Read Data](#logs_read_data) 권한은 이러한 레거시 권한에 추가로 적용됩니다. 예를 들어, 사용자가 `service:api` 쿼리로 제한되어 있다고 가정해 보겠습니다.

* 이 사용자의 [Read Index Data](#logs_read_index_data) 권한 범위가 `audit` 및 `errors` 인덱스로 제한된 경우, 해당 인덱스 내의 `service:api` 로그만 볼 수 있습니다.
* 이 사용자에게 [Live Tail](#logs_live_tail) 권한이 있는 경우, Live Tail에서 `service:api` 로그만 볼 수 있습니다.

{{% collapse-content title="logs_read_index_data" level="h3" expanded=false %}}

역할에 일부 로그 인덱스에 대한 읽기 액세스 권한을 부여합니다. 전역으로 설정하거나 로그 인덱스의 하위 집합으로 제한할 수 있습니다.

이 권한의 범위를 인덱스의 하위 집합으로 제한하려면 먼저 역할에서 `logs_read_index_data` 및 `logs_modify_indexes` 권한을 제거합니다. 다음 단계:

{{< tabs >}}
{{% tab "UI" %}}

[구성 페이지][1]에서 해당 역할에 인덱스에 대한 액세스 권한을 부여합니다.

{{< img src="account_management/rbac/logs_read_index_data.png" alt="특정 역할에 인덱스에 대한 읽기 액세스 권한 부여" style="width:75%;" >}}


[1]: https://app.datadoghq.com/logs/pipelines/indexes
{{% /tab %}}
{{% tab "API" %}}

* [역할 ID 가져오기][1]를 사용하여 특정 파이프라인에 할당하려는 역할의 ID를 가져옵니다.
* [권한 ID 가져오기][2]를 사용하여 해당 지역의 `logs_write_processors` 권한 API에 대한 ID를 가져옵니다.
* 다음 호출을 사용하여 해당 역할에 권한을 부여합니다.

```bash
curl -X POST \
        https://app.datadoghq.com/api/v2/roles/<ROLE_UUID>/permissions \
        -H "Content-Type: application/json" \
        -H "DD-API-KEY: <YOUR_DATADOG_API_KEY>" \
        -H "DD-APPLICATION-KEY: <YOUR_DATADOG_APPLICATION_KEY>" \
        -d '{
                "id": "<PERMISSION_UUID>",
                "type": "permissions"
            }'
```


[1]: /ko/api/v2/roles/#list-roles
[2]: /ko/api/v2/roles/#list-permissions
{{% /tab %}}
{{< /tabs >}}

{{% /collapse-content %}}

{{% collapse-content title="logs_live_tail" level="h3" expanded=false %}}

역할에 [Live Tail][16] 기능을 사용할 수 있는 권한을 부여합니다.

이 권한은 전역 권한이며 [Log Read Index Data](#logs_read_index_data) 권한과 관계없이 Live Tail에 대한 액세스 권한을 부여합니다.

{{% /collapse-content %}}

{{% collapse-content title="logs_write_processors" level="h3" expanded=false %}}


이 권한은 이전에 액세스 권한을 부여받은 사용자(기존 권한 유지)만 사용할 수 있습니다. 

역할에 프로세서 및 중첩 파이프라인을 생성, 편집 또는 삭제할 수 있는 권한을 부여합니다.

이 권한은 전역으로 할당하거나 특정 파이프라인 하위 집합으로 제한할 수 있습니다.

{{< tabs >}}
{{% tab "UI" %}}

특정 파이프라인의 `Edit` 모달에서 역할을 할당합니다.

{{% /tab %}}
{{% tab "API" %}}

1. [역할 ID 가져오기][1]를 사용하여 특정 파이프라인에 할당하려는 역할의 ID를 가져옵니다.
2. [권한 ID 가져오기][2]를 사용하여 해당 지역의 `logs_write_processors` 권한 API에 대한 ID를 가져옵니다.
3. 다음 호출을 사용하여 해당 역할에 권한을 부여합니다.

```sh
curl -X POST \
        https://app.datadoghq.com/api/v2/roles/<ROLE_UUID>/permissions \
        -H "Content-Type: application/json" \
        -H "DD-API-KEY: <YOUR_DATADOG_API_KEY>" \
        -H "DD-APPLICATION-KEY: <YOUR_DATADOG_APPLICATION_KEY>" \
        -d '{
                "id": "<PERMISSION_UUID>",
                "type": "permissions"
            }'
```

[1]: /ko/api/v2/roles/#list-roles
[2]: /ko/api/v2/roles/#list-permissions
{{% /tab %}}
{{< /tabs >}}

{{% /collapse-content %}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

<br>
*Log Rehydration은 Datadog, Inc.의 상표입니다.

[1]: /ko/logs/guide/logs-rbac/
[2]: /ko/account_management/rbac/permissions
[3]: /ko/logs/logs_to_metrics/
[4]: /ko/logs/explorer/facets/#overview
[5]: /ko/logs/indexes
[6]: /ko/logs/indexes#indexes-filters
[7]: /ko/logs/indexes#update-log-retention
[8]: /ko/logs/indexes#exclusion-filters
[9]: /ko/logs/log_configuration/pipelines
[10]: /ko/logs/log_configuration/attributes_naming_convention/#standard-attributes
[11]: /ko/logs/explorer/facets/#alias-facets
[12]: /ko/logs/archives
[13]: /ko/logs/archives/rehydrating
[14]: /ko/account_management/rbac/permissions/#access-management
[15]: /ko/api/v2/logs-restriction-queries/
[16]: /ko/logs/explorer/live_tail/
[18]: /ko/logs/explorer/archive_search/
[19]: /ko/logs/log_configuration/pipelines/#pipeline-permissions
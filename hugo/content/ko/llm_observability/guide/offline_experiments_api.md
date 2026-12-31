---
aliases:
- /ko/llm_observability/guide/experiments_api/
- /ko/llm_observability/improve/experiments/api/
- /ko/llm_observability/experiments/api/
description: Agent Observability 오프라인 실험 HTTP API를 참조하세요.
title: 오프라인 실험 API
---
[Python SDK를 사용하여 Agent Observability 오프라인 실험을 사용하는 것][1] 대신 오프라인 실험 HTTP API를 사용하여 오프라인 실험을 생성하고 실행할 수 있습니다.

### Postman 퀵스타트 {#postman-quickstart}

Datadog은 [오프라인 실험 Postman 컬렉션][2]을 [Postman][3]으로 가져오는 것을 강력히 권장합니다. Postman의 {{< ui >}}View documentation{{< /ui >}} 기능은 이 API를 더 잘 이해하는 데 도움이 될 수 있습니다.

### 요청 형식 {#request-format}

| 필드 | 유형 | 설명 |
| --------- | ---- | ----------- |
| `data`    | [객체: Data](#object-data) | 요청 본문은 최상위 `data` 필드 내에 중첩됩니다.|

**예시**: 데이터 세트 생성

```json
{
  "data": {
    "type": "datasets",  # request type
    "attributes": {
        "name": "Dataset example",
        "description": "Description example"
    }
  }
}
```

### 응답 형식 {#response-format}

| 필드 | 유형 | 설명 |
| --------- | ---- | ----------- |
| `data`    | [객체: Data](#object-data) | 실험 API의 요청 본문은 최상위 `data` 필드 내에 중첩됩니다.|
| `meta`    | [객체: Page](#object-page) | 페이지 매김 속성입니다. |

**예시**: 데이터 세트 검색

```json
{
    "data": [
        {
            "id": "4ac5b6b2-dcdb-40a9-ab29-f98463f73b4z",
            "type": "datasets",
            "attributes": {
                "created_at": "2025-02-19T18:53:03.157337Z",
                "description": "Description example",
                "name": "Dataset example",
                "updated_at": "2025-02-19T18:53:03.157337Z"
            }
        }
    ],
    "meta": {
        "after": ""
    }
}
```

#### 객체: Data {#object-data}

| 필드 | 유형 | 설명 |
| --------- | ---- | ----------- |
| `id`    | string | 실험 엔터티의 ID입니다. <br/>**참고**: 이 수준에서 ID 필드 참조를 설정합니다. |
| `type`    | string | 객체가 나타내는 리소스 종류를 식별합니다. 예시: `experiments`, `datasets` 등. |
| `attributes` | json | ID를 제외한 리소스의 모든 데이터를 포함합니다. |

#### 객체: Page {#object-page}

| 필드 | 유형 | 설명 |
| ----- | ---- | ----------- |
| `after` | string | 다음 결과를 가져오는 데 사용할 커서입니다(있는 경우). 다음 결과를 가져오려면 요청에 `page[cursor]` 쿼리 파라미터를 제공합니다. |


### 프로젝트 API {#projects-api}

**요청 유형**: `projects`

{{% collapse-content title="GET /api/v2/llm-obs/v1/projects" level="h4" expanded=false id="api-projects-get" %}}

생성 날짜순으로 정렬된 모든 프로젝트를 나열합니다. 가장 최근에 생성된 프로젝트가 먼저 표시됩니다.

**쿼리 파라미터**

| 파라미터 | 유형 | 설명 |
| ---- | ---- | --- |
| `filter[id]` | string | 검색할 프로젝트의 ID입니다. |
| `filter[name]` | string | 검색할 프로젝트의 이름입니다. |
| `page[cursor]` | string | 이전 쿼리에서 제공된 커서를 사용하여 결과를 나열합니다. |
| `page[limit]` | int | 결과 수를 제한합니다. |

**응답**

| 필드 | 유형 | 설명 |
| ---- | ---- | --- |
| _내부 [Data](#object-data)_ | [][Project](#object-project) | 프로젝트 목록입니다. |

#### 객체: Project {#object-project}

| 필드 | 유형 | 설명 |
| ---- | ---- | ---- |
| `id` | UUID | 고유 프로젝트 ID입니다. [Data](#object-data) 객체의 최상위 `id` 필드에 설정합니다. |
| `name` | string | 고유 프로젝트 이름 |
| `description` | string | 프로젝트 설명 |
| `created_at` | timestamp | 리소스 생성 시점을 나타내는 타임스탬프 |
| `updated_at` | timestamp | 리소스가 마지막으로 업데이트된 시점을 나타내는 타임스탬프 |

{{% /collapse-content %}}

{{% collapse-content title="POST /api/v2/llm-obs/v1/projects" level="h4" expanded=false id="api-projects-post" %}}

프로젝트를 생성합니다. 동일한 이름의 프로젝트가 이미 존재하는 경우, API는 기존 프로젝트를 수정하지 않고 반환합니다.

**요청**

| 필드 | 유형 | 설명 |
| ---- | ---- | ---- |
| `name` (_필수_) | string | 고유 프로젝트 이름 |
| `description` | string | 프로젝트 설명 |

**응답**

| 필드 | 유형 | 설명 |
| ---- | ---- | ---- |
| `id` | UUID | 고유 프로젝트 ID입니다. [Data](#object-data) 객체의 최상위 `id` 필드에 설정합니다. |
| `name` | string | 고유 프로젝트 이름 |
| `description` | string | 프로젝트 설명 |
| `created_at` | timestamp | 리소스 생성 시점을 나타내는 타임스탬프 |
| `updated_at` | timestamp | 리소스가 마지막으로 업데이트된 시점을 나타내는 타임스탬프 |

{{% /collapse-content %}}

{{% collapse-content title="PATCH /api/v2/llm-obs/v1/projects/{project_id}" level="h4" expanded=false id="api-projects-patch" %}}

프로젝트 객체를 부분적으로 업데이트합니다. 페이로드에서 업데이트할 필드를 지정합니다.

**요청**

| 필드 | 유형 | 설명 |
| ---- | ---- | ---- |
| `name` | string | 고유 프로젝트 이름 |
| `description` | string | 프로젝트 설명 |

**응답**

| 필드 | 유형 | 설명 |
| ---- | ---- | ---- |
| `id` | UUID | 고유 프로젝트 ID입니다. `id` 필드를 [Data](#object-data) 객체의 최상위 수준에 설정합니다. |
| `name` | string | 고유 프로젝트 이름 |
| `description` | string | 프로젝트 설명 |
| `created_at` | timestamp | 리소스 생성 시점을 나타내는 타임스탬프 |
| `updated_at` | timestamp | 리소스가 마지막으로 업데이트된 시점을 나타내는 타임스탬프 |

{{% /collapse-content %}}

{{% collapse-content title="POST /api/v2/llm-obs/v1/projects/delete" level="h4" expanded=false id="api-projects-delete" %}}

하나 이상의 프로젝트를 삭제합니다.

**요청**

| 필드 | 유형 | 설명 |
| ---- | ---- | ---- |
| `project_ids` (_필수_) | []UUID | 삭제할 프로젝트 ID 목록입니다. |

**응답**

성공 시 본문은 비어 있습니다.

{{% /collapse-content %}}

### 데이터셋 API {#datasets-api}

**요청 유형**: `datasets`

{{% collapse-content title="GET /api/v2/llm-obs/v1/{project_id}/datasets" level="h4" expanded=false id="api-datasets-get" %}}

모든 데이터셋을 생성 날짜순으로 나열합니다. 가장 최근에 생성된 데이터셋이 먼저 표시됩니다.

**쿼리 파라미터**

| 파라미터 | 유형 | 설명 |
| ---- | ---- | --- |
| `filter[name]` | string | 검색할 데이터셋의 이름입니다. |
| `filter[id]` | string | 검색할 데이터셋의 ID입니다. |
| `page[cursor]` | string | 이전 쿼리에서 제공된 커서를 사용하여 결과를 나열합니다. |
| `page[limit]` | int | 결과 수를 제한합니다. |

**응답**

| 필드 | 유형 | 설명 |
| ---- | ---- | --- |
| _내부 [Data](#object-data)_ | [][Dataset](#object-dataset) | 데이터셋 목록입니다. |

#### 객체: Dataset {#object-dataset}

| 필드 | 유형 | 설명 |
| ---- | ---- | ---- |
| `id` | string | 고유한 데이터셋 ID입니다. 최상위 `id` 필드에 설정되며, 이 필드는 [Data](#object-data) 객체 내에 있습니다. |
| `name` | string | 고유한 데이터셋 이름입니다. |
| `description` | string | 데이터셋 설명입니다. |
| `metadata` | json | 데이터셋과 관련된 임의의 키-값 메타데이터입니다. |
| `current_version` | int | 데이터셋의 현재 버전 번호입니다. 버전은 0에서 시작하며 레코드가 추가되거나 수정될 때 증가합니다. |
| `created_at` | timestamp | 리소스가 생성된 시점을 나타내는 타임스탬프입니다. |
| `updated_at` | timestamp | 리소스가 마지막으로 업데이트된 시점을 나타내는 타임스탬프입니다. |

{{% /collapse-content %}}

{{% collapse-content title="POST /api/v2/llm-obs/v1/{project_id}/datasets" level="h4" expanded=false id="api-datasets-post" %}}

데이터셋을 생성합니다. 동일한 이름의 데이터셋이 이미 존재하는 경우, API는 수정되지 않은 기존 데이터셋을 반환합니다.

**요청**

| 필드 | 유형 | 설명 |
| ---- | ---- | ---- |
| `name` (_필수_) | string | 고유한 데이터셋 이름입니다. |
| `description` | string | 데이터셋 설명입니다. |
| `metadata` | json | 데이터셋과 관련된 임의의 키-값 메타데이터입니다. |

**응답**

| 필드 | 유형 | 설명 |
| ---- | ---- | ---- |
| `id` | UUID | 데이터셋의 고유 ID입니다. [Data](#object-data) 객체 내의 최상위 `id` 필드에 설정됩니다. |
| `name` | string | 고유한 데이터셋 이름입니다. |
| `description` | string | 데이터셋 설명입니다. |
| `metadata` | json | 데이터셋과 관련된 임의의 키-값 메타데이터입니다. |
| `current_version` | int | 데이터셋의 현재 버전 번호입니다. 새 데이터셋의 경우 0에서 시작합니다. |
| `created_at` | timestamp | 리소스가 생성된 시점을 나타내는 타임스탬프입니다. |
| `updated_at` | timestamp | 리소스가 마지막으로 업데이트된 시점을 나타내는 타임스탬프입니다. |

{{% /collapse-content %}}

{{% collapse-content title="GET /api/v2/llm-obs/v1/{project_id}/datasets/{dataset_id}/records" level="h4" expanded=false id="api-datasets-list-records" %}}

생성 날짜순으로 정렬된 모든 데이터셋 레코드를 나열합니다. 가장 최근에 생성된 레코드가 먼저 표시됩니다.

**쿼리 파라미터**

| 파라미터 | 유형 | 설명 |
| ---- | ---- | --- |
| `filter[version]` | int | 지정된 데이터셋 버전에 대한 결과를 나열합니다. 지정하지 않으면 데이터셋의 현재 버전이 기본값으로 설정됩니다. 버전 번호는 0부터 시작합니다. |
| `page[cursor]` | string | 이전 쿼리에서 제공된 커서를 사용하여 결과를 나열합니다. |
| `page[limit]` | int | 결과 수를 제한합니다. |

**참고**:
- `filter[version]`가 없으면 모든 버전이 아닌 **현재 버전에서만** 레코드를 가져옵니다.
- 특정 과거 버전의 레코드를 검색하려면 `filter[version]=N`를 사용하세요. 여기서 N은 버전 번호입니다.
- 버전 번호는 데이터셋이 생성될 때 0부터 시작합니다.

**응답**

| 필드 | 유형 | 설명 |
| ---- | ---- | --- |
| _[Data](#object-data)_ | [][Record](#object-record) |  내의 데이터셋 레코드 목록입니다. |

#### 객체: Record {#object-record}

| 필드 | 유형 | 설명 |
| ---- | ---- | ---- |
| `id` | string | 고유 레코드 ID입니다. |
| `dataset_id` | string | 고유 데이터셋 ID입니다. |
| `input` | any (string, number, Boolean, object, array) | 실험의 시작점 역할을 하는 데이터입니다. |
| `expected_output` | any (string, number, Boolean, object, array) | 예상 출력. |
| `metadata` | json | 레코드와 연결된 임의의 키-값 메타데이터입니다. |
| `created_at` | timestamp | 리소스가 생성된 시점을 나타내는 타임스탬프입니다. |
| `updated_at` | timestamp | 리소스가 마지막으로 업데이트된 시점을 나타내는 타임스탬프입니다. |

{{% /collapse-content %}}

{{% collapse-content title="POST /api/v2/llm-obs/v1/{project_id}/datasets/{dataset_id}/records" level="h4" expanded=false id="api-datasets-append-records" %}}

지정된 데이터셋에 레코드를 추가합니다.

**요청**

| 필드 | 유형 | 설명 |
| ---- | ---- | --- |
| `records` (_필수_) | [][RecordReq](#object-recordreq) | 생성할 레코드 목록입니다. |

#### 객체: RecordReq {#object-recordreq}

| 필드 | 유형 | 설명 |
| ---- | ---- | ---- |
| `id` | string | 사용자가 제공하는 선택적 레코드 ID입니다. 128자 이하여야 하며 `^[a-zA-Z0-9_\-\.]+$`와 일치해야 합니다. 제공되지 않으면 시스템이 자동으로 생성합니다. ID가 기존 레코드와 일치하면 기존 레코드가 업데이트됩니다(업서트 방식). |
| `input` (_필수_) | any (string, number, Boolean, object, array) | 실험의 시작점 역할을 하는 데이터입니다. |
| `expected_output` | any (string, number, Boolean, object, array) | 예상 출력. |
| `metadata` | json | 레코드와 연결된 임의의 키-값 메타데이터입니다. |

**응답**

| 필드 | 유형 | 설명 |
| ---- | ---- | --- |
| `records` | [][Record](#object-record) | 생성된 레코드 목록입니다. |

{{% /collapse-content %}}

{{% collapse-content title="PATCH /api/v2/llm-obs/v1/{project_id}/datasets/{dataset_id}" level="h4" expanded=false id="api-datasets-patch" %}}

데이터셋 객체를 부분적으로 업데이트합니다. 페이로드에서 업데이트할 필드를 지정하세요.

**요청**

| 필드 | 유형 | 설명 |
| ---- | ---- | ---- |
| `name` | string | 고유 데이터셋 이름입니다. |
| `description` | string | 데이터셋 설명입니다. |
| `metadata` | json | 데이터셋과 관련된 임의의 키-값 메타데이터입니다. |

**응답**

| 필드 | 유형 | 설명 |
| ---- | ---- | ---- |
| `id` | UUID | 데이터셋의 고유 ID입니다. [Data](#object-data) 객체 내의 최상위 `id` 필드에 설정됩니다. |
| `name` | string | 고유 데이터셋 이름입니다. |
| `description` | string | 데이터셋 설명입니다. |
| `metadata` | json | 데이터셋과 관련된 임의의 키-값 메타데이터입니다. |
| `current_version` | int | 데이터셋의 현재 버전 번호입니다. 메타데이터만 업데이트하는 경우에는 버전이 증가하지 않습니다. |
| `created_at` | timestamp | 리소스가 생성된 시점을 나타내는 타임스탬프입니다. |
| `updated_at` | timestamp | 리소스가 마지막으로 업데이트된 시점을 나타내는 타임스탬프입니다. |

{{% /collapse-content %}}

{{% collapse-content title="PATCH /api/v2/llm-obs/v1/{project_id}/datasets/{dataset_id}/records" level="h4" expanded=false id="api-datasets-update-records" %}}

하나 이상의 데이터셋 레코드 객체를 부분적으로 업데이트합니다. 페이로드에서 업데이트할 필드를 지정합니다.

**요청**

| 필드 | 유형 | 설명 |
| ---- | ---- | ---- |
| `records` (_필수_) | [][RecordUpdate](#object-recordupdate) | 업데이트할 레코드 목록입니다. |

#### 객체: RecordUpdate {#object-recordupdate}

| 필드 | 유형 | 설명 |
| ---- | ---- | ---- |
| `id` (_필수_) | string | 고유 레코드 ID입니다. |
| `input` | any (string, number, Boolean, object, array) | 업데이트된 입력입니다. |
| `expected_output` | any (string, number, Boolean, object, array) | 업데이트된 예상 출력입니다. |
| `metadata` | json | 업데이트된 메타데이터입니다. |

**응답**

| 필드 | 유형 | 설명 |
| ---- | ---- | --- |
| `records` | [][Record](#object-record) | 업데이트된 레코드 목록입니다. |

{{% /collapse-content %}}

{{% collapse-content title="POST /api/v2/llm-obs/v1/{project_id}/datasets/delete" level="h4" expanded=false id="api-datasets-delete" %}}

하나 이상의 데이터셋을 삭제합니다.

**요청**

| 필드 | 유형 | 설명 |
| ---- | ---- | ---- |
| `dataset_ids` (_필수_) | []UUID | 삭제할 데이터셋 ID 목록입니다. |

**응답**

성공 시 본문은 비어 있습니다.

{{% /collapse-content %}}

{{% collapse-content title="POST /api/v2/llm-obs/v1/{project_id}/datasets/{dataset_id}/records/delete" level="h4" expanded=false id="api-datasets-delete-records" %}}

하나 이상의 데이터셋 레코드를 삭제합니다.

**요청**

| 필드 | 유형 | 설명 |
| ---- | ---- | ---- |
| `record_ids` (_필수_) | []string | 삭제할 레코드 ID 목록입니다. |

**응답**

성공 시 본문은 비어 있습니다.

{{% /collapse-content %}}

### 오프라인 실험 API {#offline-experiments-api}

**요청 유형**: `experiments`

{{% collapse-content title="GET /api/v2/llm-obs/v1/experiments" level="h4" expanded=false id="api-experiments-get" %}}

생성 날짜순으로 정렬된 모든 오프라인 실험을 나열합니다. 가장 최근에 생성된 오프라인 실험이 먼저 표시됩니다.

**쿼리 파라미터**

| 파라미터 | 유형 | 설명 |
| ---- | ---- | --- |
| `filter[project_id]` (_데이터셋이 제공되지 않은 경우 필수_) | string | 오프라인 실험을 검색할 프로젝트의 ID입니다. |
| `filter[dataset_id]` | string | 오프라인 실험을 검색할 데이터셋의 ID입니다. |
| `filter[id]` | string | 검색할 실험의 ID입니다. 여러 오프라인 실험을 쿼리하려면 `?filter[id]=<>&filter[id]=<>`을 사용하세요. |
| `filter[experiment]` | string | 논리적 실험 이름(동일한 파이프라인의 모든 실행에 걸쳐 설정된 공유 파이프라인 이름)으로 필터링합니다. `filter[project_id]` 및 `filter[dataset_id]`와 결합됩니다. |
| `filter[metadata]` | json (string) | 메타데이터에 제공된 모든 키-값 쌍이 포함된 오프라인 실험을 필터링합니다. 유효한 JSON 객체 문자열이어야 합니다(예: `{"commit":"abc123","branch":"main"}`). `filter[experiment]` 및 기타 필터와 결합됩니다. |
| `filter[parent_experiment_id]` | string (UUID) | 부모(기준) 실험의 ID로 오프라인 실험을 필터링합니다. 주어진 기준 실험에 대해 실행된 모든 오프라인 실험을 반환합니다. 여러 번 지정할 수 있습니다(`?filter[parent_experiment_id]=<uuid1>&filter[parent_experiment_id]=<uuid2>`). |
| `page[cursor]` | string | 이전 쿼리에서 제공된 커서로 결과를 나열합니다. |
| `page[limit]` | int | 결과 수를 제한합니다. |

**응답**

| 필드 | 유형 | 설명 |
| ---- | ---- | --- |
| _[Data](#object-data)_ |  내 [][Experiment](#object-experiment) | 오프라인 실험 목록입니다. |

#### 객체: Experiment {#object-experiment}

| 필드 | 유형 | 설명 |
| ---- | ---- | ---- |
| `id` | UUID | 고유 실험 ID입니다. 최상위 `id` 필드는 [Data](#object-data) 객체 내에 설정됩니다. |
| `project_id` | string | 고유 프로젝트 ID입니다. |
| `dataset_id` | string | 고유 데이터셋 ID입니다. |
| `name` | string | 고유 실험 이름입니다. |
| `description` | string | 실험 설명입니다. |
| `metadata` | json | 실험과 관련된 임의의 키-값 메타데이터입니다. |
| `config` | json | 실험 생성 시 사용된 구성입니다. |
| `created_at` | timestamp | 리소스가 생성된 시점을 나타내는 타임스탬프입니다. |
| `updated_at` | timestamp | 리소스가 마지막으로 업데이트된 시점을 나타내는 타임스탬프입니다. |
| `aggregate_data` | json | 이 실험 실행에 대해 미리 계산된 집계 메트릭(평가 점수 분포, 토큰 비용, 오류율)입니다. 사용 가능한 경우 항상 채워집니다. |

{{% /collapse-content %}}

{{% collapse-content title="POST /api/v2/llm-obs/v1/experiments" level="h4" expanded=false id="api-experiments-post" %}}

실험을 생성합니다. 동일한 이름의 실험이 이미 존재하는 경우, API는 수정되지 않은 기존 실험을 반환합니다.

**요청**

| 필드 | 유형 | 설명 |
| ---- | ---- | ---- |
| `project_id` (_필수_) | string | 고유 프로젝트 ID입니다. |
| `dataset_id` (_필수_) | string | 고유 데이터셋 ID입니다. |
| `dataset_version` | int | 데이터셋 버전입니다. |
| `name` (_필수_) | string | 고유 실험 이름입니다. |
| `description` | string | 실험 설명입니다. |
| `ensure_unique` | bool | `true`인 경우, Datadog은 충돌 발생 시 고유한 이름을 가진 새 실험을 생성합니다. 기본값은 `true`입니다. |
| `metadata` | json | 실험과 관련된 임의의 키-값 메타데이터입니다. |
| `config` | json | 실험을 생성할 때 사용되는 구성입니다. |

**응답**

| 필드 | 유형 | 설명 |
| ---- | ---- | ---- |
| `id` | UUID | 고유 실험 ID입니다. 최상위 `id` 필드는 [Data](#object-data) 객체 내에 설정됩니다. |
| `project_id` | string | 고유 프로젝트 ID입니다. |
| `dataset_id` | string | 고유 데이터셋 ID입니다. |
| `name` | string | 고유 실험 이름입니다. |
| `description` | string | 실험 설명입니다. |
| `metadata` | json | 실험과 관련된 임의의 키-값 메타데이터입니다. |
| `config` | json | 실험을 생성할 때 사용되는 구성입니다. |
| `created_at` | timestamp | 리소스가 생성된 시점을 나타내는 타임스탬프입니다. |
| `updated_at` | timestamp | 리소스가 마지막으로 업데이트된 시점을 나타내는 타임스탬프입니다. |

{{% /collapse-content %}}

{{% collapse-content title="PATCH /api/v2/llm-obs/v1/experiments/{experiment_id}" level="h4" expanded=false id="api-experiments-patch" %}}

실험 객체를 부분적으로 업데이트합니다. 페이로드에서 업데이트할 필드를 지정합니다.

**요청**

| 필드 | 유형 | 설명 |
| ---- | ---- | ---- |
| `name` | string | 고유한 실험 이름입니다. |
| `description` | string | 실험 설명입니다. |

**응답**

| 필드 | 유형 | 설명 |
| ---- | ---- | ---- |
| `id` | UUID | 고유한 실험 ID입니다. [Data](#object-data) 객체 내의 최상위 `id` 필드에 설정됩니다. |
| `project_id` | string | 고유한 프로젝트 ID입니다. |
| `dataset_id` | string | 고유한 데이터셋 ID입니다. |
| `name` | string | 고유한 실험 이름입니다. |
| `description` | string | 실험 설명입니다. |
| `metadata` | json | 실험과 관련된 임의의 키-값 메타데이터입니다. |
| `config` | json | 실험을 생성할 때 사용되는 구성입니다. |
| `created_at` | timestamp | 리소스가 생성된 시점을 나타내는 타임스탬프입니다. |
| `updated_at` | timestamp | 리소스가 마지막으로 업데이트된 시간을 나타내는 타임스탬프입니다. |

{{% /collapse-content %}}

{{% collapse-content title="POST /api/v2/llm-obs/v1/experiments/delete" level="h4" expanded=false id="api-experiments-delete" %}}

하나 이상의 오프라인 실험을 삭제합니다.

**요청**

| 필드 | 유형 | 설명 |
| ---- | ---- | ---- |
| `experiment_ids` (_필수_) | []UUID | 삭제할 실험 ID 목록입니다. |

**응답**

성공 시 본문은 비어 있습니다.

{{% /collapse-content %}}

{{% collapse-content title="POST /api/v2/llm-obs/v1/experiments/{experiment_id}/events" level="h4" expanded=false id="api-experiments-events" %}}

실험에 대한 이벤트(스팬 및 메트릭)를 푸시합니다.

**요청**

| 필드 | 유형 | 설명 |
| ---- | ---- | ---- |
| `spans` | [][Span](#object-span) | 실험 작업 실행을 캡처하는 스팬 목록입니다. |
| `metrics` | [][Metric](#object-metric) | 스팬과 관련된 평가 메트릭 목록입니다. |

#### 객체: Span {#object-span}

| 필드 | 유형 | 설명 |
| ---- | ---- | ---- |
| `trace_id` | string | 트레이스 ID. `span_id` 값과 달라야 합니다. |
| `span_id` | string | 스팬 ID. `trace_id` 값과 달라야 합니다. |
| `project_id` | string | 프로젝트 ID. |
| `dataset_id` | string | 데이터셋 ID. |
| `name` | string | 스팬 이름(예: 작업 이름). |
| `start_ns` | number | 나노초 단위의 스팬 시작 시간. |
| `duration` | number | 나노초 단위의 스팬 지속 시간. |
| `tags` | []string | 스팬과 연결할 태그(예: 모델). |
| `status` | string | 스팬 상태(예: `ok`). |
| `meta.input` | json | 스팬과 관련된 입력 페이로드. |
| `meta.output` | json | 스팬과 관련된 출력 페이로드. |
| `meta.expected_output` | json | 스팬에 대한 예상 출력. |
| `meta.error` | object | 오류 세부 정보: `message`, `stack`, `type`. |

#### Object: Metric {#object-metric}

| 필드               | 유형     | 설명                                              |
|---------------------|----------|----------------------------------------------------------|
| `span_id`           | string   | 연관된 스팬 ID.                                      |
| `metric_type`       | string   | 메트릭 유형. 다음 중 하나: `score`, `categorical`, `boolean`, `json`. |
| `timestamp_ms`      | number   | 밀리초 단위의 UNIX 타임스탬프.                          |
| `label`             | string   | 메트릭 레이블(평가자 이름).                           |
| `score_value`       | number   | 점수 값(`metric_type`이 `score`인 경우).             |
| `higher_is_better`  | boolean  | 선택적 점수 방향(`metric_type`이 `score`인 경우). 낮은 값이 더 좋을 때는 `false`로 설정하고, 높은 값이 더 좋을 때는 `true`로 설정합니다. |
| `categorical_value` | string   | 범주형 값(`metric_type` 값이 `categorical`일 때). |
| `boolean_value`     | boolean  | 부울 값(`metric_type` 값이 `boolean`일 때).         |
| `json_value`        | json     | JSON 값(`metric_type` 값이 `json`일 때).               |
| `metadata`          | json     | 메트릭과 연결된 임의의 키-값 메타데이터. |
| `metric_source`     | string   | 선택적 메트릭 소스. 다음 중 하나: `custom`, `summary` (기본값은 `custom`). |
| `error.message`     | string   | 메트릭에 대한 선택적 오류 메시지.                   |
| `reasoning`         | string   | 메트릭에 대한 선택적 설명.                     |
| `assessment`        | string   | 선택적 평가. 다음 중 하나: `pass`, `fail`.             |
| `tags`              | []string | 메트릭과 연결할 태그.                       |

**응답**

성공 시 빈 본문.

{{% /collapse-content %}}

[1]: /ko/llm_observability/guide/offline_experiments
[2]: https://github.com/DataDog/llm-observability/tree/main/experiments
[3]: https://www.postman.com/
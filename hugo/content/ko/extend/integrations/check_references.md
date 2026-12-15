---
aliases:
- /ko/developers/integrations/check_references/
description: Datadog 통합을 준비할 때 포함해야 하는 다양한 자산에 대해 알아보세요.
further_reading:
- link: https://github.com/DataDog/documentation/blob/master/CONTRIBUTING.md
  tag: 소스 코드
  text: 문서 사이트 기여 가이드라인
- link: /extend/integrations/
  tag: 설명서
  text: Agent 또는 API 기반 통합 생성 안내
- link: /extend/integrations/api_integration/
  tag: 설명서
  text: API 기반 통합에서 OAuth 사용 안내
title: 통합 자산 참조
---
## 개요 {#overview}

이 페이지에서는 [**Integrations** 페이지][12] 또는 [**Marketplace** 페이지][9]에 제공 항목을 만들기 위해 채워야 하는 파일을 안내합니다. 

<div class="alert alert-info">일부 파일은 Integration Developer Platform을 사용하여 생성되지 <em>않은</em> 레거시 통합에만 적용됩니다.</div>

## 구성 파일 {#configuration-file}

새 통합을 준비할 때는 필요한 옵션과 적절한 기본값이 포함된 예제 구성을 포함해야 합니다. 이 경우 `<CHECK_NAME>/datadog_checks/<CHECK_NAME>/data/conf.yaml.example`에 위치한 예제 구성 파일에는 `init_config`와 `instances`라는 두 개의 최상위 요소가 있습니다. 

`init_config` 아래의 구성은 통합에 전역적으로 적용되며 통합의 모든 인스턴스화에 사용되는 반면, `instances` 내의 모든 항목은 특정 인스턴스화에만 적용됩니다.

두 섹션의 구성 블록은 다음 형식을 따릅니다.

```yaml
## @<COMMAND> [- <ARGS>]
## <DESCRIPTION LINE 1>
## <DESCRIPTION LINE 2>
#
<KEY>: <VALUE>
```

구성 블록에는 다음과 같은 지침이 적용됩니다.

- 설명은 비워둘 수 없습니다.
- 플레이스홀더에는 항상 `<THIS_IS_A_PLACEHOLDER>` 형식을 사용하세요. 자세한 내용은 [문서 사이트 기여 가이드라인][1]을 참조하세요.
- 모든 필수 매개변수는 기본적으로 **주석 처리되지** 않습니다.
- 모든 선택적 매개변수는 기본적으로 주석 처리됩니다.
- 플레이스홀더에 통합을 위한 기본값(예: 통합의 상태 엔드포인트)이 있는 경우, 일반 플레이스홀더 대신 사용할 수 있습니다.

### `@param` 사양 {#param-specification}

`@param` 명령을 사용하여 구성 블록을 설명하고 구성에 대한 문서를 제공할 수 있습니다. 

`@param`은 다음 형식 중 하나로 구현됩니다.

```text
@param <name> - <type> - required
@param <name> - <type> - optional
@param <name> - <type> - optional - default: <defval>
```

**인수**:

- `name`: `search_string`와 같은 매개변수의 이름(필수).
- `type`: 매개변수 값의 데이터 유형(필수).
          가능한 값은 _boolean_, _string_, _integer_, _double_, _float_, _dictionary_, _list\*_ 및 _object\*_입니다.
- `defval`: 매개변수의 기본값; 비워 둘 수 있음(선택 사항).

`list` 및 `object` 변수는 여러 줄에 걸쳐 지속하며 특별한 규칙이 있습니다.

- `list`에서 개별 요소는 `@param` 사양으로 문서화되지 않습니다.
- `object`에서는 `@param` 사양으로 요소를 개별적으로 문서화하거나 객체 자체의 사양을 따르는 공통 최상위 설명을 사용할 수 있습니다.

### 선택적 파라미터 {#optional-parameters}

선택적 매개변수는 기본적으로 주석 처리되어야 합니다. 매개변수가 걸쳐 있는 모든 줄 앞에 `@param` 사양과 동일한 들여쓰기로 `#`을 추가합니다.

### 블록 주석 {#block-comments}

다음 규칙에 따라 구성 파일의 어디에나 블록 주석을 추가할 수 있습니다:

- 주석의 시작 부분에는 `##`가 옵니다.
- 주석은 모든 변수와 마찬가지로 들여쓰기되어야 합니다(하이픈은 포함되지 않음).

YAML 구문에 대한 자세한 내용은 [YAML에 대한 Wikipedia 문서][2]를 참조하세요. [온라인 YAML 파서][3]를 살펴볼 수도 있습니다.

## 매니페스트 파일 {#manifest-file}

[**Integrations** 페이지][4] 또는 [**Marketplace** 페이지][11]의 모든 제공 항목에는 운영 매개변수, Datadog 통합 생태계 내 위치 및 추가 메타데이터를 정의하는 `manifest.json` 파일이 포함되어 있습니다.

{{% integration-assets-reference %}}

### 분류기 태그 {#classifier-tags}

`classifier_tags` 매개변수를 사용하여 통합을 위한 여러 범주를 설정하고 제출되거나 쿼리된 데이터 유형을 정의할 수 있습니다.

`manifest.json` 파일의 분류기 태그 전체 목록은 아래에서 확인할 수 있습니다. 

{{< integration_categories >}}

## 서비스 검사 파일 {#service-check-file}

`service_check.json` 파일은 통합에 의해 수행된 서비스 검사를 설명합니다.

`service_checks.json` 파일의 필수 속성 전체 목록은 아래에서 확인할 수 있습니다. 

| 속성       | 설명                                                                                                                |
| --------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `agent_version` | 지원되는 최소 Agent 버전입니다.                                                                                           |
| `integration`   | 이 서비스 검사를 내보내는 통합의 이름입니다. `manifest.json`의 비정규화된 `tile.title`여야 합니다.   |
| `check`         | 서비스 검사의 이름입니다. 고유해야 합니다.                                                                              |
| `statuses`      | `ok`, `warning` 및 `critical` 중에서 선택할 수 있는 검사의 다양한 상태 목록입니다. `unknown`도 가능합니다.   |
| `groups`        | 서비스 검사와 함께 전송되는 [태그][8]입니다.                                                                                     |
| `name`          | 서비스 검사의 표시 이름입니다. 표시 이름은 그 자체로 의미를 알 수 있어야 하며 모든 통합에서 고유해야 합니다.       |
| `description`   | 서비스 검사에 대한 설명입니다.                                                                                           |


## 메트릭 메타데이터 파일 {#metrics-metadata-file}

`metadata.csv` 파일은 통합을 통해 수집할 수 있는 모든 메트릭을 설명합니다.

`metadata.csv` 파일의 필수 및 선택적 속성 전체 목록은 아래에서 확인할 수 있습니다. 

| 열 이름     | 필수 또는 선택 사항 | 설명                                                                                                                                                                                                                                                                                                                             |
| --------------- | ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `metric_name`   | 필수          | 메트릭의 이름입니다.                                                                                                                                                                                                                                                                                                                     |
| `metric_type`   | 필수          | Datadog이 데이터를 처리하고 저장하는 방식을 결정하는 메트릭 유형입니다. 지원되는 유형의 전체 목록은 [Datadog 인앱 유형][6]을 참조하세요.                                                                                                                                                                                                                                                                                                                |
| `interval`      | 선택 사항           | 메트릭의 수집 간격은 초 단위입니다.                                                                                                                                                                                                                                                                                            |
| `unit_name`     | 선택 사항           | 메트릭의 단위입니다. 지원되는 단위의 전체 목록은 [메트릭 단위][7]를 참조하세요.                                                                                                                                                                                                                                                                              |
| `per_unit_name` | 선택 사항           | `request per second`와 같은 하위 단위가 있는 경우입니다.                                                                                                                                                                                                                                                                               |
| `description`   | 선택 사항           | 메트릭에 대한 설명입니다.                                                                                                                                                                                                                                                                                                              |
| `orientation`   | 필수          | 메트릭이 증가해야 하는 경우(예: `myapp.turnover`) `1`로 설정합니다. 메트릭 변동이 중요하지 않은 경우 `0`로 설정합니다. 메트릭이 감소해야 하는 경우(예: `myapp.latency`) `-1`로 설정합니다.                                                                                                                                                         |
| `integration`   | 필수          | 메트릭을 내보내는 통합의 이름입니다. `manifest.json` 파일의 `tile.title`을 정규화한 버전이어야 합니다. 문자, 밑줄, 대시, 숫자를 제외한 모든 문자는 밑줄로 변환됩니다. 예시: `Openstack Controller` -> `openstack_controller`, `ASP.NET` -> `asp_net` 및 `CRI-o` -> `cri-o`. |
| `short_name`    | 필수          | 사람이 읽을 수 있도록 줄인 메트릭 이름입니다. 통합 이름을 반복하지 않습니다. 예: `postgresql.index_blocks_hit`을 `idx blks hit`로 줄여야 합니다.                                                                                                                                                                                                                                                                                                     |
| `curated_metric`| 선택 사항           | 특정 유형에 대해 통합의 어떤 메트릭이 중요한지 표시합니다(`cpu` 및 `memory` 모두 허용됨). 이 항목들은 UI에서 다른 통합 메트릭 위에 표시됩니다. |
| `sample_tags` | 선택 사항           | 메트릭과 관련된 예시 태그 목록으로, 쉼표로 구분하고(공백 없음) 따옴표로 묶습니다. 예를 들어, `"host,region,deployment"`입니다. |

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/documentation/blob/master/CONTRIBUTING.md#code-substitution
[2]: https://en.wikipedia.org/wiki/YAML
[3]: http://yaml-online-parser.appspot.com/
[4]: https://docs.datadoghq.com/ko/integrations/
[5]: https://www.uuidgenerator.net
[6]: https://docs.datadoghq.com/ko/metrics/types/?tab=distribution#submission-types-and-datadog-in-app-types
[7]: https://docs.datadoghq.com/ko/metrics/units/#unit-list
[8]: https://docs.datadoghq.com/ko/getting_started/tagging/
[9]: https://app.datadoghq.com/marketplace/
[10]: https://docs.datadoghq.com/ko/extend/datadog_apps/
[11]: https://docs.datadoghq.com/ko/extend/integrations/marketplace_offering
[12]: https://app.datadoghq.com/integrations
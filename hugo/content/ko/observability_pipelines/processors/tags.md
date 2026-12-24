---
aliases:
- /ko/observability_pipelines/processors/tag_control/logs/
description: Datadog Agent에서 생성된 로그에 사용되는 Datadog 태그 배열에서 특정 태그를 제외하거나 포함하도록 태그 프로세서를
  사용하는 방법을 알아보세요.
disable_toc: false
products:
- icon: logs
  name: Logs
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
title: Tags Processor
---
{{< product-availability >}}

## Overview {#overview}

Datadog Agent에서 수신되는 로그의 경우, 이 프로세서를 사용하여 Datadog 태그(`ddtags`) 배열에서 특정 태그를 제외하거나 포함하세요. 제외되거나 포함되지 않은 태그는 삭제되며, 이로 인해 아웃바운드 로그의 볼륨이 줄어들 수 있습니다.

프로세서는 태그 키를 기준으로만 태그를 일치시킵니다. 태그 키를 제외하거나 포함하면 해당 키가 있는 모든 태그는 값에 관계없이 삭제되거나 유지됩니다. 예를 들어, `env` 태그 키를 제외하면 `ddtags` 배열에서 `env:prod`, `env:staging`, `env`이 삭제됩니다.

태그 키는 정확히 일치해야 하며 대소문자를 구분합니다. 예를 들어, 태그 키 `env`는 `Env:prod`과 일치하지 않습니다. 태그에 콜론이 여러 개 포함된 경우, 첫 번째 콜론 앞의 모든 내용이 태그 키입니다. 예를 들어, `a:b:c`의 태그 키는 `a`입니다.

**참고**: 이 프로세서는 `ddtags` 배열에 이미 존재하는 태그만 유지하거나 삭제합니다. 로그에 새 태그나 속성을 추가하지 않습니다. 로그에 새 속성을 추가하려면 [Edit Fields][2] 프로세서를 사용하세요.

## Setup {#setup}

프로세서를 설정하려면 다음 단계를 따르세요.

1. {{< ui >}}filter query{{< /ui >}}를 정의합니다. 자세한 내용은 [Logs Search Syntax][1]을 참조하세요.
   - 필터와 일치하는 로그만 처리됩니다.
   - 모든 로그는 필터 쿼리와 일치하는지 여부에 관계없이 파이프라인의 다음 단계로 전송됩니다.
1. (선택 사항) `["env:prod", "service:web", "team"]`와 같은 샘플 Datadog 태그 배열을 {{< ui >}}Input Datadog Tags array{{< /ui >}} 필드에 붙여넣습니다. 프로세서는 배열에서 태그 키를 추출하여(이 예에서는 `env`, `service`, `team`) 나열하므로 다음 단계에서 선택할 수 있습니다. 배열의 태그 값은 사용되지 않으며, 배열은 특정 `key:value` 쌍으로 태그를 필터링하지 않습니다.
1. {{< ui >}}Configure tags{{< /ui >}} 섹션에서 {{< ui >}}Exclude tags{{< /ui >}} 또는 {{< ui >}}Include tags{{< /ui >}}를 선택합니다. 그런 다음 목록에서 구성할 태그 키를 선택하거나 태그 키를 수동으로 추가합니다. **참고**: 태그 키는 최대 100개까지 선택할 수 있습니다.

## 문제 해결 {#troubleshooting}

### 태그 필터링 실패 및 Worker의 오류 기록 {#tags-are-not-filtered-and-the-worker-logs-an-error}

프로세서는 `ddtags`의 값이 `["env:prod", "team"]`과 같은 문자열 배열인 경우에만 이를 필터링합니다. `ddtags`이 다른 데이터 유형이거나 문자열이 아닌 요소를 포함하는 배열인 경우, 프로세서는 전체 `ddtags` 값을 변경하지 않고 그대로 둡니다. 로그는 파이프라인의 다음 단계로 계속 전송됩니다. Worker가 다음 오류를 기록합니다.

```
Failed to apply datadog tags processing, leaving value as is.
```

오류에는 `Value at source must be an array of strings.` 이유가 포함되며 `error_code:did_not_apply_datadog_tags_processing` 태그를 사용하여 `component_errors_total` 메트릭을 증가시킵니다.

이 문제를 해결하려면 [Edit Fields][2] 또는 [Custom Processor][3]와 같이 파이프라인 앞 단계의 프로세서가 `ddtags` 필드를 수정하는지 확인하세요.

### 오류 없이 원래 상태로 통과하는 일부 로그 {#some-logs-pass-through-unchanged-without-an-error}

로그에 `ddtags` 필드가 없으면 프로세서는 오류 로그를 남기지 않고 해당 로그를 건너뜁니다. Datadog Agent에서 온 로그가 아닌 경우 일반적으로 `ddtags` 필드가 없습니다. 프로세서의 필터 쿼리와 일치하지 않는 로그도 다음 단계로 변경 없이 전송됩니다.

### 로그에서 모든 태그 제거 {#all-tags-are-removed-from-a-log}

{{< ui >}}Include tags{{< /ui >}}을 선택했는데 로그에 선택한 태그 키가 하나도 없는 경우, 프로세서는 해당 로그의 모든 태그를 제거합니다. 로그의 `ddtags` 필드는 빈 배열(`[]`)이 됩니다. 로그는 파이프라인의 다음 단계로 계속 전송됩니다. 선택한 태그 키가 대소문자를 포함하여 로그의 태그 키와 정확히 일치하는지 확인하세요.

### 태그 키 수동 추가 불가 {#you-cant-add-a-tag-key-manually}

{{< ui >}}Configure tags{{< /ui >}} 섹션에서 태그 키를 추가할 수 없는 경우, 해당 키에 유효하지 않은 문자가 포함된 것입니다. 태그 키에는 ASCII 영문자, 숫자, 밑줄(`_`), 하이픈(`-`), 마침표(`.`) 및 슬래시(`/`)만 포함할 수 있습니다. 태그 키는 비어 있을 수 없으며 콜론이나 공백을 포함할 수 없습니다. 예를 들어, `env:prod` 대신 `env`을 입력하세요.

[1]: /ko/observability_pipelines/search_syntax/logs/
[2]: /ko/observability_pipelines/processors/edit_fields/
[3]: /ko/observability_pipelines/processors/custom_processor/
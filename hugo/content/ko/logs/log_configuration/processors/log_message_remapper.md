---
description: 하나 이상의 속성을 공식 로그 메시지로 정의
further_reading:
- link: /logs/log_configuration/pipelines
  tag: 설명서
  text: Datadog Pipelines 살펴보기
- link: /logs/explorer/
  tag: 설명서
  text: 로그 탐색 방법 알아보기
processor_type: message-remapper
title: 로그 메시지 리매퍼
---
## 개요 {#overview}

`message`는 Datadog의 주요 속성입니다. 이 속성의 값이 Log Explorer의 {{< ui >}}Content{{< /ui >}} 열에 표시되어 로그의 컨텍스트를 제공합니다. 로그 메시지 기준으로 로그를 찾으려면 검색창을 사용하면 됩니다.

로그 메시지 리매퍼 프로세서를 사용해 하나 이상의 특성을 공식 로그 메시지로 정의합니다. 특성이 존재하지 않을 수 있고 대체 속성을 사용할 수 있는 경우에 대비하여 두 개 이상의 특성을 정의합니다. 예를 들어, 정의된 메시지 속성이 `attribute1`, `attribute2`, `attribute3`이고 `attribute1` 속성이 없으면 `attribute2` 속성을 사용합니다. 마찬가지로 `attribute2` 속성이 없으면 `attribute3` 속성을 사용합니다.

메시지 속성을 정의하려면, 먼저 [문자열 빌더 프로세서](#string-builder-processor)를 사용하여 사용하고자 하는 각 속성에 새 문자열 속성을 생성합니다. 그런 다음, 로그 메시지 리매퍼를 사용해 해당 문자열 특성을 메시지로 리매핑합니다.

**참고**: 파이프라인 내의 주어진 로그 하나에 로그 메시지 리매퍼 프로세서가 여러 개 적용된 경우, 첫 번째 것(파이프라인 순서에 따라)만 고려합니다.

## 사용 사례 {#use-cases}

메시지 리매퍼는 로그 이벤트의 공식 메시지를 변경하는 데 사용됩니다. 예를 들어, Okta 로그의 경우 메시지 리매퍼를 사용하여 `displayMessage` 속성을 로그의 공식 메시지로 매핑합니다.


## API {#api}

다음 로그 메시지 리매퍼 JSON 페이로드와 함께 [Datadog Log Pipeline API 엔드포인트][1] 사용:

```json
{
  "type": "message-remapper",
  "name": "Define <SOURCE_ATTRIBUTE> as the official message of the log",
  "is_enabled": true,
  "sources": ["msg"]
}
```

| 파라미터     | 유형            | 필수 | 설명                                                                 |
|--------------|------------------|----------|-------------------------------------------------------|
| `type`       | 문자열           | 예      | 프로세서의 유형입니다.                                |
| `name`       | 문자열           | 아니요       | 프로세서의 이름입니다.                                |
| `is_enabled` | 부울          | 아니요       | 프로세서의 활성화 여부입니다. 기본값: `false`  |
| `sources`    | 문자열 배열 | 예      | 소스 속성의 배열입니다. 기본값: `msg`            |

[1]: /ko/api/v1/logs-pipelines/

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}
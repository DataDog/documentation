---
further_reading:
- link: logs/log_configuration/attributes_naming_convention
  tag: 설명서
  text: Log Management의 표준 속성에 대해 자세히 알아보기
- link: /real_user_monitoring/setup/data_collected/?platform=browser
  tag: 설명서
  text: RUM 브라우저에 대해 수집된 데이터
- link: /tracing/trace_explorer/query_syntax/
  tag: 설명서
  text: 트레이스를 탐색하는 방법 알아보기
title: 스팬 태그 시맨틱
---
## 개요 {#overview}

[Datadog SDKs][1]는 다양한 라이브러리를 계측할 수 있도록 기본 지원을 제공합니다.
이러한 계측은 분산 시스템에서 논리적 작업 단위를 나타내는 스팬을 생성합니다.
각 스팬은 시스템에서 발생하는 작업 단위에 대한 추가 정보를 제공하기 위해 [스팬 태그][2]로 구성됩니다. 명명 규칙은 스팬 이벤트에 사용할 수 있는 이름과 콘텐츠를 설명합니다.

<div class="alert alert-info">모든 스팬 태그, 예약된 속성 및 명명 규칙의 전체 목록을 찾으려면 <a href="/standard-attributes/?product=apm">기본 표준 속성</a>을 참조하세요.</div>

## 스팬 태그 명명 규칙 {#span-tag-naming-conventions}

시스템에서 발생하는 작업을 설명하는 다양한 스팬 태그가 있습니다. 예를 들어, 다음 도메인을 설명하는 스팬 태그가 있습니다.

- **예약됨**: 모든 스팬에 항상 존재하는 속성입니다.
- **핵심**: 사용된 계측 및 작업 종류입니다.
- **네트워크 통신**: 네트워크 통신에 해당하는 작업 단위입니다.
- **HTTP 요청**: HTTP 클라이언트 및 서버 스팬입니다.
- **데이터베이스**: 데이터베이스 스팬입니다.
- **메시지 큐**: 메시징 시스템 스팬입니다.
- **원격 프로시저 호출**: RMI 또는 gRPC와 같은 원격 프로시저 호출에 해당하는 스팬입니다.
- **오류**: 스팬과 관련된 오류입니다.

자세한 내용은 [기본 표준 속성][6]을 참조하세요.

## 스팬 태그 및 스팬 속성 {#span-tags-and-span-attributes}

스팬 태그와 스팬 속성은 유사하지만 서로 다른 개념입니다.

- [스팬 태그](#span-tags)는 스팬과 관련된 컨텍스트를 제공합니다. 예를 들어, 서비스가 실행되는 인프라의 호스트 또는 컨테이너 태그가 있습니다.
- [스팬 속성](#span-attributes)은 애플리케이션에서 자동 또는 수동 계측을 통해 수집된 스팬의 콘텐츠입니다.

### 스팬 태그 {#span-tags}

스팬 태그는 스팬과 관련된 컨텍스트를 제공합니다. 예를 들어, 서비스가 실행되는 인프라의 호스트 또는 컨테이너 태그가 있습니다. 더 많은 예시는 다음과 같습니다.

- **호스트 태그**: `hostname`, `availability-zone`, `cluster-name`
- **컨테이너 태그**: `container_name`, `kube_deployment`, `pod_name`

추가된 태그 목록은 [Kubernetes][7], [Docker][8] 및 [Amazon ECS][9]에서 확인할 수 있습니다.

태그는 일반적으로 호스트, 컨테이너 또는 Catalog에서 가져온 태그와 같은 다른 데이터 소스를 통해 보강됩니다. 이러한 태그는 컨텍스트를 설명하기 위해 스팬에 추가됩니다. 예를 들어, 태그는 스팬이 발생한 호스트와 컨테이너의 속성이나 스팬을 내보내는 서비스의 속성을 설명할 수 있습니다.

Datadog에서 스팬 태그를 찾으려면 Trace 사이드 패널의 {{< ui >}}Infrastructure{{< /ui >}} 탭으로 이동합니다.

{{< img src="/tracing/attributes/span-tags.png" alt="Infrastructure 탭의 스팬 태그" style="width:100%;" >}}

### 스팬 속성 {#span-attributes}

스팬 속성은 애플리케이션에서 자동 또는 수동 계측을 통해 수집된 스팬의 콘텐츠입니다. 다음은 몇 가지 예시입니다.

- `http.url`
- `http.status_code`
- `error.message`

스팬 속성을 쿼리하려면 검색 상자에 `@` 문자를 입력한 다음 속성 이름을 입력합니다. 예를 들어, `@http.url`입니다.

Datadog에서 스팬 속성을 찾으려면 Trace 사이드 패널의 {{< ui >}}Info{{< /ui >}} 탭으로 이동합니다.

{{< img src="/tracing/attributes/span-attributes.png" alt="Info 탭의 스팬 속성" style="width:100%;" >}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/tracing/setup_overview/
[2]: /ko/glossary/#span-tag
[3]: https://opentelemetry.io/docs/reference/specification/trace/api/#spankind
[4]: /ko/tracing/setup_overview/configure_data_security/
[5]: /ko/tracing/trace_collection/library_config/
[6]: /ko/standard-attributes/?product=apm
[7]: /ko/containers/kubernetes/tag/
[8]: /ko/containers/docker/tag/
[9]: /ko/containers/amazon_ecs/tags/
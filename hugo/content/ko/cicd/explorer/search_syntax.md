---
aliases:
- /ko/continuous_integration/explorer/search_syntax/
description: CI Visibility Explorer에서 모든 파이프라인 실행을 검색하는 방법을 알아보세요.
further_reading:
- link: /getting_started/search/
  tag: 설명서
  text: Datadog에서 검색 시작하기
- link: /continuous_integration/search
  tag: 설명서
  text: 파이프라인 필터링 및 그룹화
- link: /continuous_integration/explorer/facets
  tag: 설명서
  text: 패싯에 대해 알아보기
title: CI Visibility Explorer 검색 구문
---
## 개요 {#overview}

쿼리 필터는 용어와 연산자로 구성됩니다.

용어에는 다음과 같은 두 가지 유형이 있습니다.

* **단일 용어**는 `pipeline` 또는 `hello`와 같은 한 단어입니다.

* **시퀀스**는 `"hello dolly"`와 같이 큰따옴표로 묶인 단어의 그룹입니다.

여러 용어를 복잡한 쿼리로 결합하려면, 대소문자를 구분하는 다음 불리언 연산자를 사용할 수 있습니다.

| **연산자** | **설명**                                                                                        | **예시**                  |
|--------------|--------------------------------------------------------------------------------------------------------|------------------------------|
| `AND`        | **교집합**: 두 용어가 모두 선택한 이벤트에 있음(아무것도 추가하지 않으면 기본적으로 AND가 적용됨) | authentication AND failure   |
| `OR`         | **합집합**: 두 용어 중 하나가 선택한 이벤트에 포함됨                                             | authentication OR password   |
| `-`          | **제외**: 다음 용어가 이벤트에 없음(각각의 개별 원시 텍스트 검색에 적용)                                                  | authentication AND -password |

## 속성 및 태그 검색 {#search-on-attributes-and-tags}

속성 및 태그에 대해 검색하기 위해 패싯을 정의할 필요가 없습니다. 특정 속성에 대해 검색하려면 `@`를 추가하여 속성에 대해 검색 중임을 명시합니다. 속성 검색은 대소문자를 구분합니다. 대소문자를 구분하지 않는 결과를 얻으려면 자유 텍스트 검색을 사용하세요. 

예를 들어, `git.repository.id` 속성에 관심이 있고 `Datadog/documentation` 값으로 필터링하려는 경우 `@git.repository.id:"github.com/Datadog/documentation"`를 사용하세요.

특수 문자가 포함된 속성 값을 검색하려면 이스케이프 또는 큰따옴표를 사용해야 합니다. 예를 들어 `hello:world` 값을 포함하는 `my_attribute` 속성의 경우, `@my_attribute:hello\:world` 또는 `@my_attribute:"hello:world"`를 사용하여 검색하세요.

단일 특수 문자 또는 공백과 일치하려면 `?` 와일드카드를 사용하세요. 예를 들어 `hello world` 값을 포함하는 `my_attribute` 속성의 경우, `@my_attribute:hello?world`를 사용하여 검색하세요.

태그에 대한 자세한 내용은 [태그 사용][2]을 참조하세요.

## Wildcard {#wildcards}

### 복수 문자 와일드카드 {#multi-character-wildcard}

여러 문자를 대상으로 하는 와일드카드 검색을 수행하려면 `*` 기호를 사용하세요.

* `service:web*`은 `web`로 시작하는 서비스가 있는 모든 로그 메시지를 매칭합니다.
* `web*` `web`으로 시작하는 모든 로그 메시지를 매칭합니다.
* `*web` `web`으로 끝나는 모든 로그 메시지를 매칭합니다.

**참고**: 와일드카드는 큰따옴표 밖에서만 와일드카드로 작동합니다. 예를 들어 `@ci.pipeline.name:"*test*"`은 이름에 `*test*` 문자열이 포함된 파이프라인과 일치하며, `@ci.pipeline.name:*test*`은 이름에 `test` 문자열이 포함된 파이프라인과 일치합니다.

와일드카드 검색은 이 구문이 있는 태그 및 속성 안에서 작동합니다(패싯 여부와 관계없음). 

### 와일드카드 검색 {#search-wildcard}

특수 문자를 포함하거나 이스케이프 처리 또는 큰따옴표가 필요한 속성 또는 태그 값을 검색할 때는 `?` 와일드카드를 사용하여 단일 특수 문자 또는 공백과 매칭합니다. 예를 들어 값 `hello world`를 포함한 속성 `my_attribute`를 검색하려면: `@my_attribute:hello?world`.

## 숫자값 {#numerical-values}

숫자 속성에 대해 검색하려면 먼저 [해당 속성을 패싯으로 추가][1]합니다. 그런 다음 숫자 연산자(`<`,`>`, `<=` 또는 `>=`)를 사용하여 숫자 패싯에 대해 검색을 수행할 수 있습니다.

예를 들어, 기간이 1주일을 초과하는 모든 파이프라인 실행을 검색하려면 `@duration:>=7days`를 사용하세요.

## 태그 {#tags}

파이프라인 실행은 이를 생성하는 [호스트][3] 및 [통합][4]에서 태그를 상속합니다. 태그는 검색에서 사용할 수도 있고, 패싯으로도 사용할 수 있습니다.

* `pipeline`는 'pipeline' 문자열을 검색합니다.
* `env:(prod OR pipeline)` `env:prod` 태그 또는 `env:pipeline` 태그가 있는 모든 파이프라인 실행과 일치합니다.
* `(env:prod AND -version:beta)` `env:prod` 태그를 포함하고 `version:beta` 태그를 포함하지 않는 모든 파이프라인 실행과 일치합니다.

태그가 [태그 모범 사례][5]를 따르지 않고 `key:value` 구문을 사용하지 않는 경우, 다음 검색 쿼리를 사용하세요. `tags:<MY_TAG>`.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/continuous_integration/explorer/facets
[2]: /ko/getting_started/tagging/using_tags
[3]: /ko/infrastructure
[4]: /ko/integrations
[5]: /ko/getting_started/tagging/#define-tags
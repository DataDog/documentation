---
aliases:
- /ko/real_user_monitoring/explorer/search_syntax/
description: 용어, 연산자, 불리언 논리를 포함한 RUM Explorer 검색 구문을 익혀 이벤트 필터링을 위한 복잡한 쿼리를 생성하세요.
further_reading:
- link: /getting_started/search/
  tag: 설명서
  text: Datadog에서 검색 시작하기
- link: /real_user_monitoring/investigate_problems/explore_retained_data/search/
  tag: 설명서
  text: 이벤트 검색
title: 검색 구문
---
## 개요 {#overview}

쿼리는 용어와 연산자로 구성됩니다.

용어에는 다음과 같은 두 가지 유형이 있습니다.

* **단일 용어**는 `test` 또는 `hello`와 같은 한 단어입니다.

* **시퀀스**는 `"hello dolly"`와 같이 큰따옴표로 묶인 단어의 그룹입니다.

여러 용어를 복잡한 쿼리로 결합하려면 다음 불리언 연산자 중 하나를 사용할 수 있습니다.

| **연산자** | **설명**                                                                                       |
|--------------|-------------------------------------------------------------------------------------------------------|
| `AND`        | **교집합**: 두 용어 모두 선택한 뷰에 존재합니다(추가된 것이 없으면 AND가 기본적으로 적용됨). |
| `OR`         | **합집합**: 두 용어 중 하나가 선택한 뷰에 포함되어 있습니다.                                             |
| `-`          | **제외**: 뒤에 오는 용어가 뷰에 포함되지 않습니다.                                                  |

## 자동 완성 {#autocomplete}

검색창의 자동 완성 기능을 사용하여 기존 값으로 쿼리를 완성하세요.

{{< img src="real_user_monitoring/explorer/search/search_bar_autocomplete2.png" alt="검색창 자동 완성" style="width:90%;" >}}

## 특수 문자 이스케이프 {#escape-special-characters}

특수 문자가 포함된 패싯 값을 검색하려면 이스케이프 처리 또는 큰따옴표가 필요합니다. 다음 문자는 특수 문자로 간주되므로: `?`, `>`, `<`, `:`, `=`,`"`, `~`, `/` 및 `\`는 `\` 문자로 이스케이프해야 합니다.

뷰 패싯 이름 내의 공백에도 동일한 논리가 적용됩니다. 뷰 패싯에는 공백이 포함되지 않아야 하지만, 포함된 경우 공백을 이스케이프 처리해야 합니다. 

예를 들어 패싯 이름이 `user.first name`인 경우, 공백을 이스케이프하여 패싯 검색을 수행하세요: `@user.first\ name:myvalue`.

## Wildcard {#wildcards}

여러 문자를 대상으로 하는 와일드카드 검색을 수행하려면 `*` 기호를 사용하세요. 예를 들어 `@http.url:https:\/\/*`은 `https://`로 시작하는 URL을 가진 모든 뷰와 일치합니다.

## 숫자값 {#numerical-values}

숫자 속성을 검색하려면 `<`, `>`, `<=` 또는 `>=`를 사용할 수 있습니다. 예를 들어, 오류가 5개를 초과하는 모든 세션을 검색합니다: `@session.error.count:>5`.

특정 범위 이내에서 숫자 속성을 검색할 수 있습니다. 예를 들어, 오류 횟수가 3에서 10 사이인 모든 세션을 검색하는 쿼리: `@session.error.count:[3 TO 10]`.

## 검색 예시 {#search-examples}

`@view.url_path:"/department/sofas"`
: `@view.path` 속성에 `/department/sofas`이 포함된 모든 뷰를 검색합니다.

`@view.url_path:\/department\/sofas\/*`
: `view.path` 속성에 `/department/sofas/`로 시작하는 값이 포함된 모든 뷰를 검색합니다.

`@view.loading_time:[1s TO 3s] @view.url_path:\/department\/sofas\/*`
: `loading_time` 값이 1초에서 3초 사이이고 `@view.url_path` 속성 값이 `/department/sofas/`로 시작하는 모든 뷰를 검색합니다.

## 저장된 검색 {#saved-searches}

[Saved Views][1]에는 검색 쿼리, 열, 정렬 순서, 시간 범위 및 패싯이 포함되어 있습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/real_user_monitoring/investigate_problems/explore_retained_data/saved_views
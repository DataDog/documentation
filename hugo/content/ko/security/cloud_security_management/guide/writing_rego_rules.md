---
aliases:
- /ko/security_platform/cloud_security_management/guide/writing_rego_rules/
further_reading:
- link: /security/default_rules
  tag: 설명서
  text: 기본 Posture Management 클라우드 구성 탐지 규칙 살펴보기
- link: /security/cloud_security_management/misconfigurations/frameworks_and_benchmarks
  tag: 가이드
  text: 프레임워크 및 업계 벤치마크에 대해 알아보기
is_beta: true
title: Rego를 사용하여 사용자 지정 규칙 작성
---
## 개요 {#overview}

Open Policy Agent(OPA)는 클라우드 보안 태세를 확인하기 위한 다목적 리소스 검사 기능을 갖춘 오픈 소스 정책 언어인 [Rego][1]를 제공합니다. Datadog에서는 Rego로 사용자 지정 규칙을 작성하여 인프라 보안을 제어할 수 있습니다. 

## 템플릿 모듈 {#the-template-module}

규칙 정의는 [모듈][3] 내에 정의된 Rego [정책][2]으로 시작됩니다. Cloud Security Misconfigurations는 규칙 작성을 간소화하기 위해 아래와 같은 모듈 템플릿을 사용합니다.

```rego
package datadog

import data.datadog.output as dd_output

import future.keywords.contains
import future.keywords.if
import future.keywords.in

eval(resource) = "skip" if {
    # Logic that evaluates to true if the resource should be skipped
} else = "pass" {
    # Logic that evaluates to true if the resource is compliant
} else = "fail" {
    # Logic that evaluates to true if the resource is not compliant
}

# This part remains unchanged for all rules
results contains result if {
	some resource in input.resources[input.main_resource_type]
	result := dd_output.format(resource, eval(resource))
}

```

이 모듈의 각 부분을 자세히 살펴보고 작동 방식을 이해하세요.

### import 문 {#import-statements}

첫 번째 줄에는 `package datadog` 선언이 포함되어 있습니다. [패키지][4]는 Rego 모듈을 단일 네임스페이스로 그룹화하여 모듈을 안전하게 가져올 수 있도록 합니다. 현재 사용자 모듈 가져오기는 사용자 지정 규칙의 기능이 아닙니다. 모든 태세 관리 규칙은 `datadog` 네임스페이스 아래에 그룹화됩니다. 결과가 올바르게 반환되려면 규칙을 `package datadog` 네임스페이스 아래에 그룹화하세요. 

```rego
import future.keywords.contains
import future.keywords.if
import future.keywords.in
```

다음 세 문은 OPA에서 제공하는 키워드인 [`contains`][5], [`if`][6], [`in`][7]을 가져옵니다. 이러한 키워드를 사용하면 더 표현력이 풍부한 구문으로 규칙을 정의하여 가독성을 높일 수 있습니다. **참고:** `import future.keywords`를 사용하여 모든 키워드를 가져오는 것은 [권장되지 않습니다][8].

```rego
import data.datadog.output as dd_output
```

다음 줄은 Datadog 태세 관리 시스템의 사양에 맞게 결과에 형식을 지정하는 Datadog 도우미 메서드를 가져옵니다. `datadog.output`은 첫 번째 인수로 리소스를, 두 번째 인수로 리소스 검사 결과를 설명하는 문자열인 `pass`, `fail` 또는 `skip`을 예상하는 format 메서드가 포함된 Rego 모듈입니다.

### 규칙 {#rules}

import 문 다음에는 템플릿 모듈의 첫 번째 규칙이 옵니다.

```rego
eval(resource) = "skip" if {
    resource.skip_me
} else = "pass" {
    resource.should_pass
} else = "fail" {
    true
}
```

이 규칙은 리소스를 평가하고 리소스 상태에 따라 결과를 문자열로 제공합니다. 필요에 따라 `pass`, `fail`, `skip`의 순서를 변경할 수 있습니다. 리소스에 `skip_me`와 `should_pass`가 없거나 거짓인 경우, 위 규칙은 `fail`을 기본값으로 사용합니다. `pass`를 기본값으로 설정할 수도 있습니다. 

```rego
eval(resource) = "skip" if {
    resource.skip_me
} else = "fail" {
    resource.should_fail
} else = "pass" {
    true
}
```

### 결과 {#results}

템플릿 모듈의 마지막 섹션은 결과 세트를 빌드합니다.

```rego
# This part remains unchanged for all rules
results contains result if {
	some resource in input.resources[input.main_resource_type]
	result := dd_output.format(resource, eval(resource))
}
```

이 섹션은 메인 리소스 유형의 모든 리소스를 거치며 리소스를 평가합니다. 이 섹션은 태세 관리 시스템에서 처리할 결과 배열을 생성합니다. [some][9] 키워드는 `resource` 로컬 변수를 선언하며, 이는 메인 리소스 배열에서 가져옵니다. `eval` 규칙은 모든 리소스에서 실행되어 `pass`, `fail` 또는 `skip`을 반환합니다. `dd_output.format` 규칙은 Cloud Security에서 처리할 수 있도록 리소스와 평가에 올바른 형식을 지정합니다.

정책의 이 섹션은 수정할 필요가 없습니다. 대신, 규칙을 복제할 때 {{< ui >}}Choose your main resource type{{< /ui >}} 드롭다운에서 메인 리소스 유형을 선택하면 정책의 이 섹션에 삽입됩니다. 또한 `input.resources.some_resource_type`을 통해 리소스 배열에 액세스할 수 있습니다. 이때 `some_resource_type`을 선택한 메인 리소스 유형(예: `gcp_iam_policy`)으로 바꿉니다.

## 규칙을 작성하는 다른 방법 {#other-ways-to-write-rules}

템플릿은 사용자 지정 규칙 작성을 시작하는 데 도움이 됩니다. 템플릿을 반드시 따라야 하는 것은 아닙니다. 대신 기존 기본 규칙을 복제하거나 처음부터 직접 규칙을 작성할 수 있습니다. 하지만 태세 관리 시스템이 결과를 해석할 수 있으려면 Rego 모듈에서 `results`라고 명명하고 다음과 같이 형식을 지정해야 합니다.

```json
[
    {
        "result": "pass" OR "fail" OR "skip",
        "resource_id": "some_resource_id",
        "resource_type": "some_resource_type"
    }
]
```

## 더 복잡한 규칙 {#more-complex-rules}

위의 규칙 예시는 리소스의 `should_pass`와 같은 기본적인 true 또는 false 플래그를 평가합니다. 논리적 `OR`를 표현하는 규칙을 고려해 보겠습니다. 예를 들면 다음과 같습니다.

```rego
bad_port_range(resource) {
    resource.port >= 100
    resource.port <= 200
} else {
    resource.port >= 300
    resource.port <= 400
}
```

이 규칙은 `port`가 `100`과 `200` 사이 또는 `300`과 `400` 사이(양쪽 끝값 포함)이면 true로 평가됩니다. 이를 위해 `eval` 규칙을 다음과 같이 정의할 수 있습니다.

```rego
eval(resource) = "skip" if {
    not resource.port
} else = "fail" {
    bad_port_range(resource)
} else = "pass" {
    true
}
```

이는 리소스에 `port` 속성이 없으면 건너뛰고, 리소스가 두 개의 '잘못된' 범위 중 하나에 속하면 실패 처리합니다. 

규칙에서 둘 이상의 리소스 유형을 살펴봐야 하는 경우도 있습니다. 이렇게 하려면 {{< ui >}}Advanced Rule Options{{< /ui >}} 아래의 드롭다운에서 관련 리소스 유형을 선택합니다. 그런 다음 `input.resources.related_resource_type`을 통해 관련 리소스 배열에 액세스하면 됩니다. 이때 `related_resource_type`을 액세스하려는 관련 리소스로 바꿉니다.

둘 이상의 리소스 유형에 대한 정책을 작성할 때 각 메인 리소스에 대해 관련 리소스 유형의 모든 인스턴스를 반복하면 시간이 많이 걸릴 수 있습니다. 다음 예시를 살펴보세요.

```rego
eval(iam_service_account) = "fail" if {
    some key in input.resources.gcp_iam_service_account_key
    key.parent == iam_service_account.resource_name
    key.key_type == "USER_MANAGED"
} else = "pass" {
    true
}

# This part remains unchanged for all rules
results contains result if {
	some resource in input.resources[input.main_resource_type]
	result := dd_output.format(resource, eval(resource))
}
```

이 규칙은 사용자 관리형이며 `gcp_iam_service_account`(메인 리소스 유형으로 선택된 리소스)와 일치하는 `gcp_iam_service_account_key` 인스턴스가 있는지 여부를 확인합니다. 서비스 계정에 사용자 관리형 키가 있는 경우 `fail` 결과가 생성됩니다. `eval` 규칙은 모든 서비스 계정에서 실행되며, 모든 서비스 계정 키를 반복하여 계정과 일치하는 키를 찾으므로 복잡도는 `O(MxN)`가 됩니다. 여기서 M은 서비스 계정 수이고, N은 서비스 계정 키 수입니다. 

시간 복잡도를 크게 개선하려면 [세트 컴프리헨션][11]을 사용하여 사용자 관리형 키 상위 항목 [세트][10]를 빌드하세요.

```rego
user_managed_keys_parents := {key_parent |
    some key in input.resources.gcp_iam_service_account_key
    key.key_type == "USER_MANAGED"
    key_parent = key.parent
}
```

서비스 계정에 사용자 관리형 키가 있는지 확인하려면 `O(1)` 시간으로 세트를 쿼리하세요.

```rego
eval(iam_service_account) = "fail" if {
    user_managed_keys_parents[iam_service_account.resource_name]
} else = "pass" {
    true
}
```

새로운 시간 복잡도는 `O(M+N)`입니다. Rego는 쿼리할 [복합 조건 값][13]을 빌드하는 데 도움이 되는 세트, 객체, 배열 [컴프리헨션][12]을 제공합니다.

## 자세히 알아보기 {#find-out-more}

규칙, 모듈, 패키지, 컴프리헨션에 대한 자세한 내용과 사용자 지정 규칙 작성에 대한 구체적인 지침은 [Rego 설명서][2]를 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.openpolicyagent.org/docs/latest/#rego
[2]: https://www.openpolicyagent.org/docs/latest/policy-language/
[3]: https://www.openpolicyagent.org/docs/latest/policy-language/#modules
[4]: https://www.openpolicyagent.org/docs/latest/policy-language/#packages
[5]: https://www.openpolicyagent.org/docs/latest/policy-language/#futurekeywordscontains
[6]: https://www.openpolicyagent.org/docs/latest/policy-language/#futurekeywordsif
[7]: https://www.openpolicyagent.org/docs/latest/policy-language/#futurekeywordsin
[8]: https://www.openpolicyagent.org/docs/latest/policy-language/#future-keywords
[9]: https://www.openpolicyagent.org/docs/latest/policy-language/#some-keyword
[10]: https://www.openpolicyagent.org/docs/latest/policy-language/#sets
[11]: https://www.openpolicyagent.org/docs/latest/policy-language/#set-comprehensions
[12]: https://www.openpolicyagent.org/docs/latest/policy-language/#comprehensions
[13]: https://www.openpolicyagent.org/docs/latest/policy-language/#composite-values
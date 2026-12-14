---
further_reading:
- link: /security/cloud_security_management/guide
  tag: 설명서
  text: Cloud Security 가이드
- link: /security/cloud_security_management/setup
  tag: 설명서
  text: Cloud Security 설정
title: 필터를 사용하여 평가에서 리소스 제외
---
리소스 태그를 사용하여 Cloud Security의 평가 대상에 리소스를 포함하거나 평가 대상에서 리소스를 제외하는 필터를 생성할 수 있습니다. 필터는 `key:value` 쌍을 쉼표로 구분한 목록으로 지정해야 합니다.

**참고**:

- 리소스 평가 필터는 클라우드 통합이 스캔하는 클라우드 리소스에만 사용할 수 있습니다.
- 태그를 리소스에 직접 적용해야 합니다. 필터는 Datadog에서 추가된 사용자 태그를 고려하지 않습니다.

| 형식                       | 값        |
|------------------------------|--------------|
| 허용 목록                    | `key:value`  |
| 차단 목록                    | `!key:value` |
| 단일 문자 와일드카드    | `?`          |
| 다중 문자 와일드카드 | `*`          |

허용 목록을 사용하면 Cloud Security가 리소스를 평가하기 위해 리소스에 적용되어야 하는 태그를 지정할 수 있습니다. 허용 목록 태그는 OR 문으로 평가됩니다. 즉, 리소스가 평가되려면 허용 목록 태그 중 하나 이상이 존재해야 합니다. 반면, 차단 목록 태그는 AND 문으로 평가되며 허용 목록 태그보다 우선합니다.

**예시**:

- `!env:staging`은 `env:staging` 태그가 있는 리소스를 제외합니다.
- `datadog:monitored, env:prod*`는 이러한 태그 중 하나 이상이 있는 리소스를 평가합니다.
- `!env:staging, !testing`은 `env:staging` 및 `testing` 태그가 모두 있는 리소스를 제외합니다.
- `datadog:monitored, !region:us-east1`은 `datadog:monitored` 태그가 있는 리소스를 평가합니다. 단, 리소스에 `region:us-east1` 태그가 적용되어 있지 않아야 합니다.

## 평가에서 클라우드 리소스 제외 {#exclude-cloud-resources-from-evaluation}

{{< tabs >}}
{{% tab "AWS" %}}

1. [**Cloud Security Setup** 페이지][1]에서 **Cloud Integrations**를 클릭합니다.
1. **AWS** 섹션을 확장하고 리소스 평가 필터를 생성하려는 계정을 클릭합니다. 해당 계정에 대한 구성 옵션이 포함된 사이드 패널이 열립니다.
1. **Evaluation Filters** 아래에서 **Limit to Specific Resources**를 클릭합니다. 그런 다음 **Add Resource Tags**를 클릭하고 필요에 따라 `key:value` 태그를 추가한 후 **Save**를 클릭합니다.

[1]: https://app.datadoghq.com/security/configuration/csm/setup

{{% /tab %}}
{{% tab "Azure" %}}

1. [**Cloud Security Setup** 페이지][1]에서 **Cloud Integrations**를 클릭합니다.
1. **Azure** 섹션을 확장하고 리소스 평가 필터를 생성하려는 구독을 클릭합니다. 해당 구독에 대한 구성 옵션이 포함된 사이드 패널이 열립니다.
1. **Evaluation Filters** 아래에서 **Limit to Specific Resources**를 클릭합니다. 그런 다음 **Add Resource Tags**를 클릭하고 필요에 따라 `key:value` 태그를 추가한 후 **Save**를 클릭합니다.

[1]: https://app.datadoghq.com/security/configuration/csm/setup

{{% /tab %}}
{{% tab "Google Cloud" %}}

1. [**Cloud Security Setup** 페이지][1]에서 **Cloud Integrations**를 클릭합니다.
1. **GCP** 섹션을 확장하고 리소스 평가 필터를 생성하려는 프로젝트를 클릭합니다. 해당 프로젝트에 대한 구성 옵션이 포함된 사이드 패널이 열립니다.
1. **Evaluation Filters** 아래에서 **Limit to Specific Resources**를 클릭합니다. 그런 다음 **Add Resource Tags**를 클릭하고 필요에 따라 `key:value` 태그를 추가한 후 **Save**를 클릭합니다.

[1]: https://app.datadoghq.com/security/configuration/csm/setup

{{% /tab %}}
{{% tab "OCI" %}}

1. [**Cloud Security Setup** 페이지][1]에서 **Cloud Integrations**를 클릭합니다.
1. **OCI** 섹션을 확장합니다.
1. **Resource Evaluation Filters** 아래에서 **더하기**(+) 아이콘을 클릭합니다.
1. 허용 목록 또는 차단 목록에 추가하려는 태그의 `key:value` 쌍을 쉼표로 구분하여 입력합니다.
1. **Save**를 클릭합니다.

[1]: https://app.datadoghq.com/security/configuration/csm/setup

{{% /tab %}}
{{< /tabs >}}

## Datadog Agent를 사용하여 평가에서 컨테이너 제외 {#exclude-containers-from-evaluation-using-the-datadog-agent}

보안 모니터링에서 컨테이너를 제외하도록 Datadog Agent를 구성하는 방법에 대한 자세한 내용은 [컨테이너 검색 관리][1]를 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/containers/guide/container-discovery-management/#security-configuration
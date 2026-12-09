---
aliases:
- /ko/security/cloud_security_management/setup/csm_cloud_workload_security/agent/linux
- /ko/security/cloud_security_management/setup/csm_pro/agent/linux/
- /ko/security/cloud_security_management/setup/csm_enterprise/agent/linux/
code_lang: linux
code_lang_weight: 80
title: Linux에서 Cloud Security 설정
type: multi-code-lang
---
다음 지침에 따라 잘못된 구성 및 Cloud Security Vulnerabilities를 활성화합니다.

{{< partial name="security-platform/CSW-billing-note.html" >}}


## 전제 조건 {#prerequisites}

- Datadog Agent 버전 `7.46` 이상.

## 설치 {#installation}

패키지 기반 배포의 경우, 패키지 관리자를 사용하여 [Datadog 패키지를 설치][6]한 후 아래에 나열된 파일을 업데이트하세요.

{{< code-block lang="bash" filename="/etc/datadog-agent/datadog.yaml" disable_copy="false" collapsible="true" >}}
compliance_config:
  ## @param enabled - boolean - optional - default: false
  ## Set to true to enable CIS benchmarks for Misconfigurations.
  #
  enabled: true
  host_benchmarks:
    enabled: true

# Vulnerabilities are evaluated and scanned against your containers and hosts every hour.
sbom:
  enabled: true
  # Set to true to enable container image vulnerability scanning
  container_image:
    enabled: true
    # Enables scanning of application libraries in addition to OS packages (Agent 7.70+)
    analyzers: ["os", "languages"]
  # Set to true to enable host vulnerability scanning
  host:
    enabled: true
    # Enables scanning of application libraries in addition to OS packages (Agent 7.70+)
    analyzers: ["os", "languages"]
  # Enables runtime package prioritization (Agent 7.79+)
  # See Runtime Package Prioritization section below.
  enrichment:
    usage:
      enabled: true
{{< /code-block >}}

**참고**: `enrichment.usage.enabled: true`는 Datadog Agent **7.79.0 이상**이 필요합니다. 요구 사항은 [ 런타임 패키지 우선순위](#runtime-package-prioritization) 섹션을 참조하세요.

`/etc/datadog-agent/security-agent.yaml`이 존재하지 않으면 Agent와 함께 제공된 예제 파일에서 생성하고 `dd-agent` 그룹에 읽기 권한을 부여합니다.

```shell
sudo cp /etc/datadog-agent/security-agent.yaml.example /etc/datadog-agent/security-agent.yaml
sudo chmod 640 /etc/datadog-agent/security-agent.yaml
sudo chgrp dd-agent /etc/datadog-agent/security-agent.yaml
```

그런 다음 `security-agent.yaml`에서 잘못된 구성을 활성화합니다.

{{< code-block lang="bash" filename="/etc/datadog-agent/security-agent.yaml" disable_copy="false" collapsible="true" >}}
compliance_config:
  ## @param enabled - boolean - optional - default: false
  ## Set to true to enable CIS benchmarks for Misconfigurations.
  #
  enabled: true
  host_benchmarks:
    enabled: true
{{< /code-block >}}

**참고**: `languages` 분석기는 Datadog Agent **7.70 이상**이 필요합니다. 활성화되면 OS 패키지 외에도 npm, pip, Maven/Gradle, NuGet, Go modules, Cargo, Bundler와 같은 패키지 관리자가 관리하는 애플리케이션 라이브러리의 취약성을 탐지합니다. `analyzers` 필드가 생략되면 컨테이너 이미지에 대해 OS 패키지만 스캔됩니다. 전체 목록을 보려면 [지원되는 애플리케이션 라이브러리 패키지 관리자](#supported-application-library-package-managers)를 참조하세요.

### 지원되는 애플리케이션 라이브러리 패키지 관리자 {#supported-application-library-package-managers}

{{% csm-language-package-managers %}}

## 런타임 패키지 우선순위 지정{#runtime-package-prioritization}

{{% csm-runtime-package-prioritization %}}

`enrichment` 블록을 `datadog.yaml` 파일의 `sbom` 섹션에 추가하세요.

{{< code-block lang="bash" filename="/etc/datadog-agent/datadog.yaml" disable_copy="false" collapsible="true" >}}
sbom:
  enabled: true
  container_image:
    enabled: true
  # Enables runtime package prioritization (Agent 7.79+)
  enrichment:
    usage:
      enabled: true
{{< /code-block >}}

변경 사항을 적용한 후 Agent를 재시작하세요.

설정을 검증하려면 [런타임 신호][9]별로 취약성 결과를 필터링하세요.

**참고**:

- 다음 [Agent 설치 스크립트][5]를 사용하여 잘못된 구성을 자동으로 활성화할 수도 있습니다.

  ```shell
  DD_COMPLIANCE_CONFIG_ENABLED=true DD_API_KEY=<DATADOG_API_KEY> DD_SITE="datadoghq.com" bash -c "$(curl -L https://install.datadoghq.com/scripts/install_script_agent7.sh)"
  ```

- Agent 설치 스크립트는 호스트 벤치마크나 Cloud Security Vulnerabilities를 활성화하지 않습니다. 스크립트를 사용하는 경우 `datadog.yaml` 파일을 수동으로 업데이트하여 잘못된 구성에 대해 `host_benchmarks`을 활성화하고, Cloud Security Vulnerabilities에 대해 `sbom` 및 `container_image`을 활성화합니다.

[5]: /ko/getting_started/agent/#installation
[6]: /ko/agent/?tab=Linux
[9]: /ko/security/cloud_security_management/triage_and_prioritize/runtime_prioritization_engine/#filter-findings-by-runtime-signals
---
description: 정적 코드 분석, Software Composition Analysis, Secret Scanning, IaC Security
  발견 결과가 매핑되는 서비스와 해당 서비스가 가진 런타임 위험을 확인하세요.
further_reading:
- link: /security/code_security/static_analysis/setup/#link-findings-to-datadog-services-and-teams
  tag: 설명서
  text: Datadog 서비스 및 팀에 발견 결과 연결
- link: /software_catalog/
  tag: 설명서
  text: Software Catalog
- link: /integrations/guide/source-code-integration/
  tag: 설명서
  text: Datadog Source Code Integration
- link: /security/security_inbox/
  tag: 설명서
  text: Security Inbox
title: 런타임 컨텍스트로 발견 결과의 우선순위 지정
---
정적 스캔은 테스트 코드 및 프로덕션에서 실행되지 않는 모듈을 포함하여 리포지토리의 모든 위치에 있는 문제를 보고합니다. 런타임 컨텍스트는 각 발견 결과가 매핑되는 서비스와 해당 서비스가 가진 런타임 위험을 보여주므로, 실행 중이고 외부에 노출된 서비스의 발견 결과를 우선적으로 수정할 수 있습니다.

런타임 컨텍스트는 다음 항목에 사용할 수 있습니다:

- [정적 코드 분석(SAST)][1]
- [Software Composition Analysis (SCA)][2]
- [Secret Scanning][3]
- [Infrastructure as Code (IaC) Security][4]

## 런타임 컨텍스트 작동 방식 {#how-runtime-context-works}

런타임 컨텍스트는 각 발견 결과가 매핑되는 서비스에서 제공됩니다. 4개 제품 모두의 리포지토리 스캔에서 나온 발견 결과는 하나의 서비스 매핑을 공유합니다. 런타임 SCA 발견 결과는 실행 중인 서비스에서 감지되므로 해당 서비스에 직접 매핑됩니다. 자세한 내용은 [발견 결과가 서비스에 매핑되는 방식](#how-findings-are-mapped-to-services) 섹션을 참조하세요.

- **하나의 서비스에 매핑된 발견 결과**: 각 발견 결과는 해당 서비스의 런타임 위험을 상속합니다.
- **둘 이상의 서비스에 매핑된 발견 결과**: 매핑된 서비스 중 하나라도 런타임 위험이 있는 경우 해당 위험이 적용됩니다.
- **매핑되지 않은 발견 결과**: 발견 결과에 위험 배지가 표시되지 않으며 현재 심각도가 유지됩니다. Datadog은 매핑되지 않은 발견 결과를 낮은 위험으로 간주하지 않습니다.

SCA 발견 결과의 경우, 대부분의 런타임 위험이 Datadog Severity Score를 조정합니다. 자세한 내용은 [SCA가 Datadog Severity Score를 계산하는 방식][9]을 참조하세요. SAST, Secret Scanning 및 IaC Security 발견 결과의 경우, 런타임 위험은 정보 제공용이며 Datadog Severity Score를 변경하지 않습니다.

## 런타임 위험 {#runtime-risks}

런타임 위험은 매핑된 서비스의 실행 방식을 기반으로 어떤 발견 결과를 먼저 수정할지 결정하는 데 도움을 줍니다. 모든 제품에서 모든 위험을 사용할 수 있는 것은 아닙니다.

| 런타임 위험 | 평가 방법 | SAST | SCA | Secret Scanning | IaC Security |
| --- | --- | --- | --- | --- | --- |
| 프로덕션 내 서비스 | 서비스가 프로덕션 환경에서 실행됩니다. | 예 | 예 | 예 | 예 |
| 공격에 노출된 서비스 | 서비스가 지난 15일 동안 공격을 받았습니다. | 예 | 예 | 아니요 | 예 |
| 민감한 데이터에 대한 액세스 | 서비스가 민감한 데이터에 액세스할 수 있는 인프라에서 실행됩니다. | 예 | 예 | 아니요 | 예 |
| 권한 있는 액세스 | 서비스가 높은 권한으로 실행되거나 권한 있는 역할을 맡을 수 있습니다. | 예 | 예 | 예 | 예 |
| 공개 접근성 | 인터넷에서 서비스에 접근할 수 있습니다. | 예 | 예 | 예 | 예 |

SCA 발견 결과에는 도달 가능성, 익스플로잇 가용성, 익스플로잇 예측 점수 시스템(EPSS) 점수와 같이 취약성 자체에 대한 신호도 포함됩니다. 자세한 내용은 [SCA가 Datadog Severity Score를 계산하는 방식][9]을 참조하세요.

## 런타임 컨텍스트 사용 {#use-runtime-context}

런타임 컨텍스트는 목록 필터링부터 개별 발견 결과 검사, Summary 페이지에서 위험 추적에 이르기까지 발견 결과를 다루는 모든 곳에 나타납니다.

### 탐색기 {#in-the-explorers}

{{< ui >}}Code Security{{< /ui >}} > {{< ui >}}Vulnerabilities{{< /ui >}}에서 {{< ui >}}Static Code (SAST){{< /ui >}}, {{< ui >}}Libraries (SCA){{< /ui >}}, {{< ui >}}Secret Scanning (Secrets){{< /ui >}} 및 {{< ui >}}Infrastructure as Code (IaC){{< /ui >}} 탐색기를 사용하여 프로덕션 환경에서 실행되는 서비스와 공격에 노출된 서비스의 결과를 필터링하면 해당 결과를 우선적으로 분류할 수 있습니다.

- {{< ui >}}Risks{{< /ui >}} 패싯 그룹에서 {{< ui >}}Service in Production{{< /ui >}} 및 {{< ui >}}Service Exposed to Attacks{{< /ui >}}과 같이 제품에 적용되는 각 런타임 위험별로 필터링하세요. IaC 탐색기에서 이러한 패싯은 {{< ui >}}In Production{{< /ui >}} 및 {{< ui >}}Exposed to Attacks{{< /ui >}}입니다.
- 각 결과의 제목 아래에는 {{< ui >}}Service In Production{{< /ui >}} 또는 {{< ui >}}Exposed to attacks{{< /ui >}}와 같은 위험 배지가 표시됩니다. IaC Security 결과에는 {{< ui >}}Service In Production{{< /ui >}} 대신 {{< ui >}}In production{{< /ui >}}가 표시됩니다. 배지 위에 마우스를 올리면 배지의 의미를 확인할 수 있습니다.

{{< img src="code_security/runtime_context/explorer-risks-facets.png" alt="Risks 패싯 2개로 필터링되고 각 발견 결과에 런타임 위험 배지가 표시된 정적 코드 분석 탐색기" style="width:100%;" >}}

매핑되지 않은 결과는 런타임 위험 필터에 절대 일치하지 않습니다. 위험 필터에서 결과가 반환되지 않으면 필터를 지워 더 많은 결과를 확인하세요.

### 발견 결과 측면 패널 {#in-the-finding-side-panel}

결과 측면 패널에는 결과가 매핑되는 서비스와 해당 서비스에 적용되는 런타임 위험이 표시되어 결과의 긴급성을 판단할 수 있습니다.

- **{{< ui >}}Related To{{< /ui >}}**: SAST, Secret Scanning 및 IaC Security 결과의 경우 결과가 매핑되는 서비스입니다. 레이블 위에 마우스를 올리면 Datadog이 결과를 서비스에 매핑하는 방법과 잘못된 매핑을 수정하는 방법을 확인할 수 있습니다. 결과가 어떤 서비스에도 매핑되지 않으면 SAST 및 Secret Scanning 결과에는 {{< ui >}}Missing Service{{< /ui >}}가 표시되고 IaC Security 결과에서는 이 행이 숨겨집니다.
- **{{< ui >}}Repositories{{< /ui >}} 및 {{< ui >}}Impacted services{{< /ui >}}**: SCA 결과의 경우 {{< ui >}}Repositories{{< /ui >}} 섹션에는 리포지토리 스캔을 통해 각 결과에 매핑된 서비스가 표시되고, {{< ui >}}Impacted services{{< /ui >}} 섹션에는 런타임 SCA가 라이브러리를 감지한 서비스가 나열됩니다. 자세한 내용은 [취약점 세부 정보 보기][10]를 참조하세요.
- **위험 배지**: SAST, Secret Scanning 및 IaC Security 결과의 경우 패널 헤더에 제품에 적용되는 런타임 위험이 표시됩니다.
- **{{< ui >}}Severity Breakdown{{< /ui >}}**: 기본 점수, 각 위험 요소가 점수를 낮췄는지, 높였는지 또는 변경하지 않았는지를 보여주는 카드, 최종 Datadog Severity Score입니다. SCA 결과의 경우 {{< ui >}}Repositories{{< /ui >}} 섹션의 행을 펼쳐 심각도 분석을 확인하세요.

{{< img src="code_security/runtime_context/side-panel-related-to.png" alt="2개의 서비스가 매핑된 발견 결과 측면 패널의 Detected In 및 Related To 섹션" style="width:70%;" >}}

{{< img src="code_security/runtime_context/side-panel-severity-breakdown.png" alt="각 런타임 위험이 한 행씩 표시된 발견 결과 측면 패널의 Severity Breakdown 탭" style="width:100%;" >}}

### Summary 페이지 {#on-the-summary-page}

[{{< ui >}}Code Security Summary{{< /ui >}}][5] 페이지에서 런타임 컨텍스트는 프로덕션 서비스와 공격에 노출된 서비스에 얼마나 많은 SAST 및 SCA 결과가 있는지 보여주므로, 리포지토리와 팀 전반의 위험을 추적할 수 있습니다.

- {{< ui >}}Code vulnerabilities{{< /ui >}} 섹션에서 {{< ui >}}Static (SAST){{< /ui >}}를 선택하면 SAST 발견 결과의 퍼널에 {{< ui >}}Default branch{{< /ui >}}, {{< ui >}}In your services{{< /ui >}}, {{< ui >}}In Production{{< /ui >}}, {{< ui >}}Exposed to Attacks{{< /ui >}}이 표시됩니다.
- {{< ui >}}Library vulnerabilities{{< /ui >}} 섹션의 퍼널에는 SCA 발견 결과의 {{< ui >}}Default branch{{< /ui >}}, {{< ui >}}In Production{{< /ui >}}, {{< ui >}}Exploit Available{{< /ui >}}, {{< ui >}}Exposed to Attacks{{< /ui >}}이 표시됩니다.
- 각 퍼널 아래에는 {{< ui >}}Publicly Accessible{{< /ui >}}, {{< ui >}}Access to Sensitive Data{{< /ui >}}, {{< ui >}}Privileged Access{{< /ui >}}과 같이 퍼널 스테이지에 해당하지 않는 런타임 위험의 건수가 표시됩니다. 일치하는 결과가 없는 위험은 숨겨집니다.
- {{< ui >}}Code vulnerabilities grouped{{< /ui >}} 섹션에서 {{< ui >}}Static (SAST){{< /ui >}}를 선택하여 SAST 결과를 리포지토리 및 팀별로 그룹화하세요.

{{< img src="code_security/runtime_context/summary-funnel.png" alt="Code Security 요약 페이지의 정적 코드 취약점 퍼널" style="width:100%;" >}}

퍼널 스테이지나 위험 건수를 클릭하여 해당 결과로 필터링된 탐색기를 여세요.

## 결과가 서비스에 매핑되는 방식 {#how-findings-are-mapped-to-services}

Datadog은 Software Catalog 코드 위치, 서비스의 런타임 데이터, 리포지토리 분석, Error Tracking, 서비스 이름을 포함한 여러 소스를 결합하여 결과를 서비스에 매핑합니다. 하나의 결과가 둘 이상의 서비스에 매핑될 수 있습니다. 각 소스에 대한 자세한 내용과 Software Catalog 코드 위치를 사용하여 매핑을 제어하는 방법은 [결과를 Datadog 서비스 및 팀에 연결][6]을 참조하세요.

매핑은 결과의 파일이 해당 서비스와 관련되어 있음을 의미합니다. 이는 해당 파일이 배포된 서비스 버전에 포함되어 있음을 확인하는 것은 아닙니다.

IaC Security 결과의 경우, 매핑된 서비스는 IaC 파일이 해당 서비스의 리포지토리나 배포 파일에 있음을 의미합니다. 이는 잘못된 구성이 실행 중인 서비스에 존재함을 확인하는 것은 아닙니다.

## 더 많은 결과를 서비스에 매핑 {#map-more-findings-to-services}

매핑된 서비스가 없는 결과는 런타임 컨텍스트를 얻지 못하므로, 더 많은 코드를 서비스에 매핑하면 위험에 따라 우선순위를 지정할 수 있는 결과가 더 많아집니다. 다음 방법 중 하나 이상을 사용하세요.

- **Software Catalog에 코드 위치 추가(권장)**: [Software Catalog][8]의 서비스 정의에 `codeLocations`를 추가하세요. 이것이 매핑을 명시적으로 제어하는 유일한 방법이며, 재배포가 필요하지 않습니다.
- **서비스에서 Git 메타데이터 보고**: Datadog이 서비스를 리포지토리에 연결하고 결과를 자동으로 매핑할 수 있도록 리포지토리에서 빌드된 각 서비스가 Git 메타데이터를 보고하도록 구성하세요. 예를 들어 `DD_GIT_REPOSITORY_URL=github.com/<org>/<repo>` 및 `DD_GIT_COMMIT_SHA=$(git rev-parse HEAD)`을 설정한 다음 서비스를 재배포하여 새 값을 보고하도록 하세요. [Datadog Source Code Integration][7]을 참조하세요.

매핑 변경 사항이 결과에 적용되는 데 최대 24시간이 소요될 수 있습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/security/code_security/static_analysis/
[2]: /ko/security/code_security/software_composition_analysis/
[3]: /ko/security/code_security/secret_scanning/
[4]: /ko/security/code_security/iac_security/
[5]: https://app.datadoghq.com/security/code-security/summary
[6]: /ko/security/code_security/static_analysis/setup/#link-findings-to-datadog-services-and-teams
[7]: /ko/integrations/guide/source-code-integration/
[8]: /ko/software_catalog/
[9]: /ko/security/code_security/software_composition_analysis/#datadog-severity-score
[10]: /ko/security/code_security/software_composition_analysis/#view-vulnerability-details
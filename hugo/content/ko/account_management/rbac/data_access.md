---
description: 액세스 제어를 위해 Restricted Dataset 정의
further_reading:
- link: /data_security/
  tag: 설명서
  text: 데이터 관련 리스크 줄이기
is_public: true
title: Data Access Control
---
## 개요 {#overview}

Datadog의 데이터에는 민감한 정보가 포함될 수 있으므로 주의해서 다루어야 합니다. 민감한 데이터를 Datadog으로 수집하는 경우, Data Access Control을 통해 Datadog 조직 내의 관리자와 액세스 관리자가 이 데이터에 대한 액세스를 제어할 수 있습니다. Data Access Control을 사용하여 쿼리로 민감한 데이터를 식별하고 특정 [Teams][1], [Roles][2] 또는 지원되는 [Bits AI 에이전트](#agents)로만 액세스를 제한합니다.

_Restricted Dataset_를 정의하면 해당 데이터 세트 경계 내의 모든 데이터에 대한 액세스가 제한됩니다. Restricted Dataset 외부의 데이터는 액세스가 제한되지 않으며 적절한 권한이 있는 사용자만 액세스할 수 있습니다. Data Access Control은 액세스 관리자가 데이터 세트에 포함된 민감한 데이터에 대해 허용된 사용자에게만 액세스 권한을 부여할 수 있는 직관적인 인터페이스를 제공합니다.

## 전제 조건 {#prerequisites}

### 액세스 제어 구성 {#configure-access-controls}

Data Access Control은 조직의 기존 Datadog Access Control 구성을 기반으로 작동합니다. Data Access Control을 구성하기 전에 먼저 [액세스 제어][3]를 설정하세요.

### 수신 데이터에 태그 지정 {#tag-incoming-data}

Data Access Control은 액세스 경계를 정의하는 데 사용할 수 있는 데이터의 태그와 속성에 의존합니다. 태그가 정의되어 있지 않은 경우, Data Access Control 구성을 시작하기 전에 [태그 시작하기][4]를 참고하세요.

## 데이터 액세스 구성 {#configure-data-access}

Data Access Control을 사용하면 지정된 팀, 역할 또는 에이전트만 액세스할 수 있는 데이터를 지정하여 Restricted Dataset을 만들 수 있습니다.

모든 Restricted Dataset을 보려면 [Organization Settings][6]으로 이동하세요. 왼쪽 창의 {{< ui >}}Access{{< /ui >}} 제목 아래에서 [Access Control][7]을 선택합니다. 이 작업을 수행하면 세 개의 섹션이 있는 {{< ui >}}Data Access Control{{< /ui >}} 탭이 열립니다.

- {{< ui >}}Restricted Datasets{{< /ui >}}: 조직의 Restricted Dataset과 각 데이터셋에 액세스할 수 있는 팀 또는 역할, 그리고 해당 데이터셋이 포함하는 데이터입니다.
- {{< ui >}}Unrestricted User Groups{{< /ui >}}: 텔레메트리 유형에 대해 [제한 없는 액세스](#unrestricted-user-groups) 권한을 가진 팀과 역할입니다.
- {{< ui >}}Data Hidden by Default{{< /ui >}}: [Restricted Dataset 외부의 데이터](#strict-mode)가 기본적으로 숨겨지는 텔레메트리 유형입니다.

### Restricted Dataset 생성 {#create-a-restricted-dataset}

Enterprise 플랜에서는 최대 100개, 다른 플랜에서는 최대 10개의 Restricted Dataset을 만들 수 있습니다. 텔레메트리 유형을 [Restricted](#strict-mode)로 설정한 Enterprise 고객은 최대 1,000개의 Restricted Dataset을 만들 수 있습니다.

Restricted Dataset을 만들려면 다음 단계를 따릅니다.

1. Datadog Admin 역할이 있거나 [`user_access_manage` 권한][5]이 있는 역할의 사용자로 로그인합니다.
1. [Organization Settings][6]로 이동합니다.
1. 왼쪽 창의 {{< ui >}}Access{{< /ui >}} 아래에서 [Access Control][7]을 선택합니다.
1. {{< ui >}}Restricted Datasets{{< /ui >}} 섹션에서 {{< ui >}}New Policy{{< /ui >}}를 클릭합니다.

    {{< img src="/account_management/rbac/restricted_dataset-4.png" alt="Restricted Dataset 탭이 선택되고 옆에 Unrestricted User Groups 탭이 있는 New Policy 페이지가 나타나며, Choose Data Scope, Designate Users with Access 및 Name Policy 필드가 표시됩니다.">}}

1. {{< ui >}}Choose Data Scope{{< /ui >}} 아래에서 제한할 데이터를 정의합니다.
    1. {{< ui >}}In Product{{< /ui >}} 옆에서 제품을 선택합니다. [지원되는 텔레메트리 유형](#supported-telemetry)을 참조하세요.
    1. {{< ui >}}Tagged{{< /ui >}} 옆에서 태그 키와 하나 이상의 값을 선택합니다. Restricted Dataset에는 최대 10개의 키-값 쌍이 포함될 수 있습니다. 더 필요하면 Restricted Dataset을 추가로 만듭니다.
    1. (선택 사항) 동일한 Restricted Dataset에 다른 제품을 추가하려면 {{< ui >}}New Product{{< /ui >}}를 클릭합니다.
1. {{< ui >}}Designate Users with Access{{< /ui >}}에서 데이터에 액세스할 수 있는 팀, 역할 또는 에이전트를 선택합니다. Agent는 Agents and Automated Processes 아래에 나열됩니다. 이 그룹의 구성원이 아닌 사용자는 데이터에 액세스할 수 없습니다. Restricted Dataset에 최대 50개의 팀, 역할 또는 에이전트를 추가할 수 있습니다.
1. {{< ui >}}Name Policy{{< /ui >}}에서 Restricted Dataset에 포함된 데이터를 사용자가 이해하는 데 도움이 되는 설명적인 이름을 입력합니다.
1. 정책을 저장합니다.

### 지원되는 텔레메트리 유형 {#supported-telemetry}

- Agent Observability 트레이스, 실험, 데이터 세트, 주석 대기열, 평가자 구성 및 관리형 프롬프트
- APM 트레이스
- 클라우드 비용
- 사용자 지정 메트릭
    - **참고:** 표준 메트릭은 지원되지 않습니다.
- Error Tracking 이슈
- Event Management
- Logs
- RUM 세션
- Security 신호(Cloud SIEM 및 Workload Protection 신호)
- Software Delivery 리포지토리 정보(CI Visibility 파이프라인 내)
- Workload Protection Agent 이벤트

다음은 요청 시 미리 보기로 제공됩니다.
- Database Monitoring
- 호스트
- 프로세스
- Containers
- Security 발견 결과(Cloud Security, Code Security, Workload Protection 및 App and API Protection 발견 결과)
- Serverless

## 고급 구성 {#advanced-configuration}

### Restricted Dataset에 포함되지 않은 데이터 {#strict-mode}

각 텔레메트리 유형에는 Restricted Dataset 외부의 데이터를 볼 수 있는 사용자를 제어하는 설정이 있습니다. 설정이 {{< ui >}}Restricted{{< /ui >}}인 텔레메트리 유형은 [Access Control][7] 페이지의 {{< ui >}}Data Hidden by Default{{< /ui >}} 섹션에 나타납니다. 설정이 {{< ui >}}Restricted{{< /ui >}}인 텔레메트리 유형이 없으면 해당 섹션에 표시되는 내용은 {{< ui >}}All Products Unrestricted{{< /ui >}}입니다.

{{< ui >}}Unrestricted{{< /ui >}} (기본값)
: Restricted Dataset에 포함되지 않은 데이터와 태그가 지정되지 않은 데이터는 적절한 권한이 있는 모든 사용자에게 표시됩니다.

{{< ui >}}Restricted{{< /ui >}}
: Restricted Dataset 외부의 데이터는 명시적 액세스 권한이 있는 사용자에게만 표시됩니다. 사용자는 Restricted Dataset에 대한 액세스 권한이 있거나 [제한 없는 액세스 권한](#unrestricted-user-groups)이 있는 경우에만 해당 텔레메트리 유형의 데이터를 볼 수 있습니다.

{{< ui >}}Restricted{{< /ui >}} 설정은 다음과 같은 경우 민감한 데이터를 보호하는 데 도움이 됩니다.
- 텔레메트리 태그가 일관되게 지정되지 않아 {{< ui >}}Unrestricted{{< /ui >}} 설정에서 민감한 레코드가 노출될 수 있는 경우
- 새 태그 값이 자주 추가되어 기존 Restricted Dataset이 새로 추가되는 모든 태그 값과 일치한다고 보장할 수 없는 경우
- 규정 준수 요건에 따라 특정 텔레메트리 유형에 대한 액세스를 기본적으로 차단해야 하는 경우

텔레메트리 유형을 {{< ui >}}Restricted{{< /ui >}} 설정으로 변경하려면 먼저 해당 유형에 하나 이상의 Restricted Dataset이 있어야 합니다. 이는 의도치 않은 액세스 손실을 방지합니다. 설정이 {{< ui >}}Restricted{{< /ui >}}인 텔레메트리 유형의 모든 Restricted Dataset을 삭제하면 [제한 없는 액세스](#unrestricted-user-groups) 권한이 있는 팀, 역할 및 에이전트만 액세스 권한을 유지합니다. 다른 사용자의 액세스 권한을 복원하려면 새 Restricted Dataset을 통해 액세스 권한을 부여하거나 텔레메트리 유형을 다시 {{< ui >}}Unrestricted{{< /ui >}} 설정으로 변경합니다.

Restricted Dataset은 {{< ui >}}Unrestricted{{< /ui >}} 및 {{< ui >}}Restricted{{< /ui >}} 설정 간에 공유할 수 없습니다. 각 Restricted Dataset은 하나의 설정에 속합니다.

**텔레메트리 유형을 {{< ui >}}Restricted{{< /ui >}}** 설정으로 변경하기 전에 해당 유형의 데이터 중 Restricted Dataset에 _포함되지 않은_ 데이터를 모두 식별합니다. 변경 사항을 저장하면 [제한 없는 액세스](#unrestricted-user-groups) 권한이 없는 사용자에게는 해당 데이터가 숨겨집니다. [Access Control][7] 페이지의 {{< ui >}}Restricted Datasets{{< /ui >}} 섹션을 검토하여 적용 범위를 확인합니다.

텔레메트리 유형에 대한 설정을 변경하려면 [`user_access_manage` 권한][5]이 있어야 합니다.

1. [Access Control][7] 페이지로 이동합니다.
1. {{< ui >}}Data Hidden by Default{{< /ui >}} 섹션에서 {{< ui >}}Add New{{< /ui >}}를 클릭합니다.

### 제한 없는 액세스 {#unrestricted-user-groups}

높은 권한을 가진 관리자나 전체 조직의 데이터에 액세스할 수 있는 중앙 관측성 팀과 같은 일부 사용자는 Restricted Dataset에 관계없이 텔레메트리 유형에 대한 전체 가시성이 필요합니다. 이러한 사용자를 모든 Restricted Dataset에 개별적으로 추가하는 대신, 특정 텔레메트리 유형에 대해 해당 팀이나 역할에 _제한 없는 액세스_를 부여할 수 있습니다. 지원되는 Bits AI 에이전트에게도 제한 없는 액세스 권한을 부여할 수 있습니다.

텔레메트리 유형에 대해 제한 없는 액세스 권한이 있는 팀, 역할 또는 에이전트는 Restricted Dataset 경계나 Restricted Dataset에 포함되지 않은 데이터에 대한 설정과 관계없이 해당 텔레메트리 유형의 모든 데이터를 볼 수 있습니다. 제한 없는 액세스는 개별 사용자가 아닌 팀, 역할 또는 에이전트에게 부여되며 텔레메트리 유형별로 구성됩니다. 예를 들어, 역할은 RUM에 대한 액세스에 영향을 주지 않으면서 로그에 대한 제한 없는 액세스를 가질 수 있습니다. 에이전트에게 둘 이상의 텔레메트리 유형에 대한 제한 없는 액세스 권한을 부여하려면 각 텔레메트리 유형에 에이전트를 별도로 추가하세요.

제한 없는 액세스를 부여하려면 다음 단계를 따르세요.

1. [Access Control][7] 페이지로 이동합니다.
1. {{< ui >}}New Policy{{< /ui >}}를 클릭한 다음 {{< ui >}}Unrestricted User Groups{{< /ui >}} 탭을 선택합니다.
1. {{< ui >}}Designate User Groups{{< /ui >}}에서 팀, 역할 또는 에이전트를 추가합니다.
1. {{< ui >}}Choose Content Scope{{< /ui >}}에서 {{< ui >}}Data{{< /ui >}}, {{< ui >}}Assets{{< /ui >}} 또는 {{< ui >}}Infrastructure{{< /ui >}}를 선택합니다. {{< ui >}}Users can always view{{< /ui >}} 옆에서 하나 이상의 텔레메트리 유형을 선택합니다.
1. 정책을 저장합니다. 

{{< ui >}}Unrestricted User Groups{{< /ui >}} 섹션에는 이러한 팀, 역할 및 에이전트와 이들이 볼 수 있는 텔레메트리 유형이 나열됩니다.

**참고:** 제한 없는 액세스를 사용하면 에이전트가 해당 텔레메트리 유형의 모든 데이터를 읽을 수 있으며, 여기에는 나중에 생성된 Restricted Dataset의 데이터도 포함됩니다. 에이전트에게 일부 제한된 데이터만 필요한 경우 대신 해당 에이전트를 특정 Restricted Dataset에 추가하세요. 제한 없는 액세스는 업무상 텔레메트리 유형의 모든 레코드가 필요한 에이전트에게만 부여하고, {{< ui >}}Unrestricted User Groups{{< /ui >}} 섹션을 정기적으로 검토하세요.

제한 없는 액세스는 지정된 관리자가 모든 데이터 세트에 추가되지 않고도 계속 작업할 수 있게 해주므로 {{< ui >}}Restricted{{< /ui >}} 설정과 특히 잘 맞습니다.

**참고:** 다른 액세스 권한 제어 방법([로그 제한 쿼리][11] 및 [권한][3] 등)은 제한 없는 액세스 권한이 있는 팀, 역할 및 에이전트에게도 계속 적용됩니다.

## 사용량 제약 {#usage-constraints}

Data Access Control을 켜면 Datadog에서 민감한 데이터에 대한 액세스를 제어하는 다른 기능을 비활성화하거나 제한합니다. 제한되는 기능은 아래에서 영향을 받는 기능 목록을 참조하세요.

### Real User Monitoring(RUM) {#real-user-monitoring-rum}

#### Session Replay: 보존 기간 연장 {#session-replay-extended-retention}
기본적으로 Session Replay 데이터는 30일 동안 보존됩니다. 보존 기간을 15개월로 연장하려면 개별 Session Replay에서 Extended Retention을 활성화할 수 있습니다. RUM에 대한 Restricted Dataset을 생성하면 Datadog은 Extended Retention 옵션을 비활성화합니다.

#### Session Replay: 재생 목록 {#session-replay-playlists}

재생 목록은 폴더와 같은 구조로 집계할 수 있는 Session Replay 모음입니다. RUM에 대한 Restricted Dataset을 만들면 Datadog은 Session Replay 재생 목록을 비활성화합니다.

### 로그 {#logs}
Data Access Control은 로그 제한 쿼리라고도 하는 기존 [로그 RBAC 권한][11] 기능과는 별개입니다. Datadog은 로그 데이터를 제한하기 위해 단일 솔루션을 사용할 것을 권장합니다. Data Access Control과 로그 제한 쿼리를 모두 사용하여 사용자 액세스를 제한하는 경우 두 가지 제한 사항이 모두 적용됩니다.

### Monitors {#monitors}
사용자는 활성 텔레메트리를 쿼리하고 이에 대해 경고하는 모니터를 만들 수 있습니다. 사용자는 액세스가 허용된 데이터만 직접 쿼리할 수 있지만, 모니터는 데이터에 대한 전체 액세스 권한을 가진 시스템 사용자로 작동합니다.

모니터를 통한 무단 데이터 액세스가 우려되는 경우 Datadog은 사용자가 만드는 모니터를 추적할 것을 권장합니다. 그런 다음 민감한 데이터를 읽는 모니터 생성에 대한 액세스를 제한하세요.

### Software Delivery 리포지토리 정보(CI Visibility 파이프라인) {#software-delivery-repository-info-ci-visibility-pipelines}

* **지원되는 텔레메트리**: CI Visibility 파이프라인만 지원됩니다. Test Optimization 테스트는 지원되지 않습니다.
* **CI 로그**: CI 로그는 Log Management 제품에 저장됩니다. CI 로그에 대한 액세스를 제한하려면 로그 데이터 세트를 만드세요.
* **지원되는 데이터 세트 태그**: 다음 태그만 지원됩니다.
  * `@git.repository_url`
  * `@git.repository.id`
  * `@git.repository.id_v2`
  * `@gitlab.groups`

### Agent Observability {#agent-observability}

* **지원되는 텔레메트리**:
  * 트레이스: 태그 종류에 관계없이 사용 가능합니다.
  * 실험, 데이터 세트 및 주석 대기열: 프로젝트 단위로 액세스를 제한할 수 있습니다. `ml_app` 필터에 프로젝트 ID를 지정하면 해당 프로젝트와 그에 속한 실험, 데이터 세트, 데이터 세트 레코드, 스팬, 평가 메트릭 및 주석 대기열이 목록과 검색 결과에 표시되지 않으며, 직접 링크로도 접근할 수 없습니다. 프로젝트에 속하지 않은 주석 대기열은 액세스를 제한할 수 없습니다. [Agent Observability의 Data Access Control][14]을 참조하세요.
  * 평가자 구성: 애플리케이션 단위로 제한. `ml_app` 필터에 애플리케이션 이름을 지정하면, 권한이 부여된 팀에도 속하지 않고 권한이 부여된 역할도 없는 사용자는 그 애플리케이션을 대상으로 하는 평가자 구성을 조회, 수정 또는 생성할 수 없습니다. 다른 태그 키에 설정한 필터로는 평가자 구성을 제한할 수 없습니다. [Agent Observability의 Data Access Control][14]을 참조하세요.
  * 관리형 프롬프트: 애플리케이션 단위로 제한. `ml_app` 필터에 애플리케이션 이름을 지정하면, 권한이 부여된 팀에도 속하지 않고 권한이 부여된 역할도 없는 사용자는 그 애플리케이션과 연결된 관리형 프롬프트에 접근하거나 이를 수정할 수 없습니다. Prompt Management에서 직접 생성한 프롬프트는 애플리케이션과 연결되어 있지 않으므로 제한할 수 없습니다. [Agent Observability의 Data Access Control][14]을 참조하세요.
* **지원되지 않음**: Agent Observability Restricted Dataset은 스팬 비용, 토큰 및 평가 메트릭과 같은 `ml_obs.*` 메트릭을 제한하지 않습니다. 이러한 메트릭은 Custom Metrics가 아닌 표준 메트릭이므로 Custom Metrics에 적용된 Restricted Dataset으로도 제한할 수 없습니다. 이는 프로젝트 제한으로 숨겨지는 실험 실행의 평가 메트릭과는 별개입니다. 메트릭을 쿼리할 수 있는 사용자는 메트릭 API, 대시보드 및 모니터를 통해 제한된 `ml_app`에 대한 `ml_obs.*` 메트릭을 쿼리할 수 있습니다. [Agent Observability의 Data Access Control][14]을 참조하세요.
* **OpenTelemetry**: [OpenTelemetry 계측][13]을 사용할 때 Agent Observability로 전송된 일부 데이터는 APM 트레이스뿐만 아니라 메트릭 및 모니터에도 기록될 수 있습니다. Agent Observability에서 Restricted Dataset으로 민감한 데이터를 보호하는 경우, APM, 메트릭 또는 모니터에도 동일한 데이터 범위에 제한이 적용되도록 Restricted Dataset을 설정하는 것을 고려해 보세요.


## 액세스할 태그 선택 {#select-tags-for-access}

각 Restricted Dataset는 메트릭과 같은 여러 유형의 데이터에 대한 액세스를 제어할 수 있습니다. 여러 유형의 텔레메트리 전반에 걸쳐 동일하거나 다른 태그를 자유롭게 사용할 수 있습니다. 각 텔레메트리 유형 내에서 액세스 전략을 정의하려면 _단일_ 태그 또는 속성을 사용해야 합니다.

이러한 제약 조건에 태그 또는 속성 조합이 너무 많은 경우, [태그 재검토][4]를 통해 액세스 전략을 반영하는 새 태그를 정의하는 것이 좋습니다.

### 지원되는 예 {#supported-example}

#### Restricted Dataset 1 {#restricted-dataset-1}
- 텔레메트리 유형: RUM
   - 필터: `@application.id:ABCD`

#### Restricted Dataset 2 {#restricted-dataset-2}
* 텔레메트리 유형: RUM
    * 필터: `@application.id:EFGH`
* 텔레메트리 유형: Custom Metrics
    * 필터: `env:prod`

### 지원되지 않는 예 {#not-supported-example}

#### Restricted Dataset 1: {#restricted-dataset-1-1}
* 텔레메트리 유형: RUM
    * 필터: `@application.id:ABCD`

#### Restricted Dataset 2: {#restricted-dataset-2-1}
* 텔레메트리 유형: RUM
    * 필터: `env:prod`

Restricted Dataset 1은 RUM 데이터의 태그로 `@application.id`를 사용하므로, 새 Restricted Dataset는 다른 태그로 변경할 수 없습니다. 대신 Restricted Dataset 2에서 `@application.id`를 사용하도록 재구성하거나, RUM 데이터가 포함된 모든 Restricted Dataset에서 다른 태그를 사용하도록 변경해 보세요.

### 지원되지 않는 예 {#not-supported-example-1}

#### Restricted Dataset 1: {#restricted-dataset-1-2}
* 텔레메트리 유형: RUM
    * 필터: `@application.id:ABCD`

#### Restricted Dataset 2: {#restricted-dataset-2-2}
* 텔레메트리 유형: RUM
    * 필터: `@application.id:IJKL` `env:prod`

이 예제는 Restricted Dataset 1에서 수행된 것과 같이 RUM에 대해 `@application.id` 태그를 올바르게 사용했습니다. 하지만 텔레메트리 유형별로 사용할 수 있는 태그는 하나로 제한됩니다. 대신 `application.id` _또는_ `env`를 사용하는 Restricted Dataset를 생성하거나, 이러한 속성을 더 적절하게 결합하는 다른 태그를 찾아보세요.

## 모범 사례 {#best-practices}

### 액세스 전략 {#access-strategy}

Data Access Control을 구성하기 전에 액세스 전략을 평가하는 것이 중요합니다. 액세스 전략을 고려할 때 [데이터 관련 리스크 줄이기][8]를 참고하세요. 데이터가 Datadog에 도달하기 전에 불필요하거나 민감한 데이터를 제거하거나 줄이면 추가 액세스 설정의 필요성이 줄어듭니다.

#### 알려진 민감한 데이터 보호 {#protecting-known-sensitive-data}

보호해야 할 데이터를 이미 식별했다면 이 특정 데이터를 중심으로 Data Access Control을 구성할 수 있습니다. 이렇게 하면 사용자가 민감하지 않은 데이터에 액세스할 수 있게 되어, 서로 협업하고 진행 중인 이슈나 인시던트를 파악할 수 있습니다.

예를 들어, Real User Monitoring(RUM)으로 계측하고 사용자의 민감한 입력을 캡처하는 단일 애플리케이션이 있는 경우, 해당 애플리케이션에만 Restricted Dataset를 만들 수 있습니다.
* {{< ui >}}Name dataset:{{< /ui >}} 제한된 RUM 데이터
* {{< ui >}}Select data to be included in this Dataset:{{< /ui >}}
    * 텔레메트리 유형: RUM
        * 필터: `@application.id:<rum-app-id>`
* {{< ui >}}Grant access:{{< /ui >}}
    * RUM 데이터를 볼 수 있는 팀 또는 역할

이 설정 예시는 애플리케이션의 RUM 데이터를 보호하고 조직의 기존 사용자가 이 애플리케이션의 다른 데이터를 계속 사용할 수 있도록 합니다.

#### 특정 서비스에서 생성된 모든 데이터 보호 {#protecting-all-data-from-a-service}

대신 특정 서비스에서 생성된 데이터를 보호하려는 경우 `service:` 태그를 중심으로 Data Access Control 설정을 구축할 수 있습니다.

예를 들어, RUM(Real User Monitoring)으로 계측되고 사용자의 민감한 입력을 캡처하는 서비스 `NewService`가 있는 경우 해당 애플리케이션에만 Restricted Dataset를 만들 수 있습니다.

* {{< ui >}}Name Dataset:{{< /ui >}} 제한된 NewService 데이터
* {{< ui >}}Select data to be included in this Dataset:{{< /ui >}}
    * 텔레메트리 유형: RUM
        * 필터: `@service:NewService`
    * 텔레메트리 유형: Custom Metrics
        * 필터: `@service:NewService`
    * 텔레메트리 유형: APM
        * 필터: `@service:NewService`
    * 텔레메트리 유형: Logs
        * 필터: `@service:NewService`
* {{< ui >}}Grant access:{{< /ui >}}
    * 서비스를 소유한 팀

이 설정 예제는 `NewService`의 지원되는 모든 데이터를 보호합니다.

### 팀 및 역할 {#teams-and-roles}

Data Access Control은 Datadog 역할이나 팀을 통해 사용자에게, 그리고 [에이전트](#agents)에게 액세스 권한을 부여하는 기능을 지원합니다. 액세스 권한을 부여할 때는 기존 액세스 제어 구성 및 액세스 전략을 고려하세요. 서비스 기반 접근 방식을 사용하고 있고, 이미 [카탈로그를 사용자 지정][9]하고 있다면 Data Access Control 구성에 Teams를 포함하여 서비스 소유권 모델을 활용하세요.

**참고:** Data Access Control에 사용되는 Teams는 `Anyone in the organization`이 아닌 팀 구성원 또는 관리자만 사용자를 추가하거나 제거할 수 있도록 설정해야 합니다.

### 에이전트 {#agents}

Bits AI Security Analyst와 같은 자율형 Bits AI 에이전트는 Datadog에서 고유한 ID를 갖습니다. 액세스 권한을 부여하지 않으면 Restricted Dataset의 데이터를 볼 수 없습니다. 에이전트가 제한된 데이터로 작업할 수 있도록 하려면 팀이나 역할에 권한을 부여할 때와 같은 방식으로 필요한 Restricted Datasets에 에이전트를 추가하세요. 예를 들어 Bits AI Security Analyst의 조사에서 보안 로그를 쿼리할 수 있도록 Bits AI Security Analyst를 보안 로그용 Restricted Dataset에 추가하세요.

액세스 구성을 지원하는 에이전트만 {{< ui >}}Agents and Automated Processes{{< /ui >}} 아래의 액세스 선택기에 나타납니다. 에이전트에 특정 텔레메트리 유형의 모든 레코드가 필요한 경우에만 [제한 없는 액세스](#unrestricted-user-groups) 권한을 부여하세요.

**참고:** 에이전트가 해당 데이터를 표시하면 에이전트를 사용하거나 에이전트와 상호 작용할 수 있는 사용자가 Restricted Dataset의 데이터를 볼 수도 있습니다. 에이전트에 Restricted Dataset에 대한 액세스 권한을 부여하기 전에 해당 에이전트를 사용할 수 있는 사용자를 검토하세요.

## 액세스 적용 {#access-enforcement}

Data Access Control이 활성화된 Datadog 조직의 사용자는 Dashboard, Explorer 또는 API를 통해 액세스 권한이 있는 데이터에 대한 쿼리 결과만 볼 수 있습니다. Restricted Dataset는 권한이 없는 사용자에 대해 모든 Datadog 환경 및 진입점에서 Restricted Dataset에 정의된 데이터에 대한 액세스를 제거합니다.

### 데이터 탐색기 {#data-explorers}

제한이 활성화된 상태에서 Datadog을 탐색할 때 권한이 없는 사용자는 자산 이름(애플리케이션 또는 메트릭) 목록을 탐색할 수 있습니다. 그러나 데이터 세트에 제한된 쿼리 결과, 상위 태그 또는 패싯 세부 정보는 볼 수 없습니다. 예를 들어, 제한된 데이터로 메트릭을 쿼리하면 빈 그래프가 반환되어 쿼리가 어떤 데이터와도 일치하지 않는 것처럼 보입니다.

### Dashboards 및 Notebooks {#dashboards-and-notebooks}

RUM Explorer나 Metrics Explorer와 같은 데이터 탐색기에서 데이터를 탐색하는 것과 마찬가지로, Restricted Dataset가 활성화된 조직에서 대시보드의 데이터를 볼 때는 사용자가 액세스할 수 있는 데이터만 표시됩니다. 대시보드는 다른 사용자가 액세스할 수 있는 공유 객체이므로, 액세스 권한이 다른 두 사용자가 동일한 대시보드나 노트북을 동시에 조회하더라도 서로 다른 데이터를 볼 수 있습니다.

**참고**: [공유 Dashboard][12]를 조회할 수 있는 사람은 작성자의 권한에 따라 Dashboard에 표시된 모든 텔레메트리 데이터를 볼 수 있습니다. 민감하거나 기밀인 데이터가 노출되지 않도록 공유하기 전에 대시보드 콘텐츠를 검토하세요.

### API {#apis}

제한이 활성화된 Datadog API를 통해 데이터를 쿼리할 때, 권한이 없는 사용자는 Restricted Dataset에 의해 제한된 쿼리 결과를 **볼 수 없습니다**.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/account_management/teams/
[2]: /ko/account_management/rbac/?tab=datadogapplication#role-based-access-control
[3]: /ko/account_management/rbac/
[4]: /ko/getting_started/tagging/
[5]: /ko/account_management/rbac/permissions/#access-management
[6]: https://app.datadoghq.com/organization-settings/
[7]: https://app.datadoghq.com/organization-settings/access-controls
[8]: /ko/data_security/
[9]: /ko/internal_developer_portal/catalog/set_up/
[11]: /ko/logs/guide/logs-rbac/?tab=ui#restrict-access-to-logs
[12]: /ko/dashboards/sharing/shared_dashboards/
[13]: /ko/llm_observability/instrument/otel_instrumentation/
[14]: /ko/llm_observability/data_governance/access_control/
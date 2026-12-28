---
description: 성공적인 Datadog 설치를 위해 계획을 세우세요.
further_reading:
- link: /getting_started/tagging/unified_service_tagging/
  tag: 설명서
  text: Unified Service Tagging 시작
- link: /getting_started/tracing/
  tag: 설명서
  text: APM 트레이싱 시작하기
title: Datadog 설치 계획
---
## 개요 {#overview}

새로운 소프트웨어 설치를 계획할 때는 기능, 목표, 일정, 팀 및 디자인 패턴을 이해하는 것이 중요합니다. 계획 단계에서 Datadog의 기본 사항을 배우고, 가장 중요한 목표를 정의하며, 모범 사례를 이해하고, Datadog 설치를 최적화하는 방법을 파악하세요. 

## 설계 {#design}

### 범위 지정 연습 {#scoping-exercise}

명확한 목표를 설정하는 것은 Datadog 설치에 매우 중요합니다. 하지만 현실적으로 처음부터 필요한 모든 것을 예측하는 것은 불가능합니다. 제품 엔지니어는 롤아웃을 반복하고 시스템 운영자는 변경 사항을 제어하며, 이 모든 것은 위험을 관리하기 위함입니다. 대규모 Datadog 설치를 구현할 때는 표준 프로젝트 관리 관행을 활용하는 것이 좋습니다. 해당 프로세스의 일환으로 포함해야 할 특정 Datadog 요소가 있습니다. 

**권장 사항:**   
조직 현황 조사를 조기에 시작하고 결과를 수집해 종합하세요. 생태계, 애플리케이션 언어, 데이터 스토리지, 네트워킹 및 인프라에 대한 포괄적인 뷰를 만드세요.

샘플 조사 양식은 다음과 같을 수 있습니다. 

```
Application name:  
  Language:  
     Frameworks:  
  Model layer:  
  View layer: 
  Controller layer:  
  Infra type:  
  Operating systems:
```

## 일반적인 모범 사례 {#general-best-practices}

범위 지정 연습을 완료하여 작업 중인 기술 유형을 파악하고, 이를 Datadog의 핵심 제품에 매핑하기 시작하세요.

### 리소스 태깅 {#resource-tagging}

Datadog은 머신 데이터를 실행 중인 애플리케이션 및 해당 애플리케이션의 물리적 특성과 연관시키기 위한 도구입니다. 유형에 관계없이 개별 데이터 항목을 다른 데이터와 상호 참조할 수 있습니다. 호스트 이름, 클라우드 리전, 운영 체제 버전 및 IP는 자동으로 적용되는 리소스 속성 중 일부일 뿐입니다. 또한 Datadog을 사용하면 `cost-code`, `AppName`, `environment`, `version`과 같은 사용자 지정 태그를 생성할 수 있습니다.

Datadog의 강점은 통합된 어휘를 유지 및 관리하는 기능에 있으며 내장된 데이터 기능을 포함합니다. [Unified Service Tagging][1]은 Datadog 플랫폼의 모든 기능에서 텔레메트리 데이터를 연관시킬 수 있도록 예약된 태그를 사용합니다.

태그는 `key:value` 쌍 또는 단순 값입니다. 태그는 애플리케이션 성능 데이터와 인프라 메트릭에 차원을 추가합니다. Datadog이 통합을 통해 이러한 태그를 자동으로 가져오므로, Datadog으로 모니터링을 시작하기 전에 플랫폼에서 제공하는 태깅 기능을 활용하세요. 다음 표는 `key:value` 쌍이 작동하는 방식과 태그가 자동으로 추가되는지 또는 수동으로 추가되는지를 나타냅니다.

| 태그                  | 키            | 값         |  방법     |
|----------------------|----------------|---------------| ---------------|
| env:staging     | env            | staging  | 자동
| component_type:database | component_type | database      | manual
| region:us-west-1 | region | us-west-1      | automatic


[태깅 시작하기][2] 가이드는 이 주제를 시작하기에 좋은 자료입니다. 추가적인 주요 내용은 다음과 같습니다.

- 서비스는 단일 애플리케이션 풋프린트, 즉 독립적으로 배포할 수 있는 것으로 정의됩니다.
- 태그 값은 일관되어야 합니다. 예를 들어, 'Production'은 'Prod'와 다릅니다.
- 코드 버전과 같은 동적 태그에 대한 신뢰할 수 있는 소스를 정의하세요.

**권장 사항**:  

- 가능한 한 빨리 [Datadog Unified Service Tagging][2]을 이해하고 태깅 체계를 개발하세요.
- 인프라를 수집된 태그에 맞추고 가능한 경우 태깅 프로세스를 자동화하세요(예: Kubernetes 레이블을 통해 CI 파이프라인의 git 해시 값을 버전 태그로 사용). 이를 통해 데이터를 통합하여 [서비스에 소유자][72]를 할당함으로써 유익한 알림을 생성하고 서비스 메트릭, 로그 및 추적 간에 피벗할 수 있습니다.

다음 다이어그램은 환경을 구축할 때 세 가지 예약된 태그 각각이 어떻게 보일 수 있는지 보여줍니다.

{{< img src="/administrators_guide/unified_service_tagging_diagram.png" alt="3개의 예약된 태그(Service, Env, Version)를 포함한 Unified Service Tagging 다이어그램" style="width:90%;">}}

### 액세스 제어 {#access-control}

아키텍처 설계 수준에서 Datadog 내에는 조직 구조와 [역할 기반 액세스 제어(RBAC)][4]라는 두 가지 주요 액세스 제어 영역이 있습니다.

#### RBAC {#rbac}

Datadog 역할 기반 액세스 제어는 기존 SAML 인증 서비스에 연결할 수 있습니다. SAML 그룹 매핑은 Datadog 기본 역할 및 팀 객체를 기준으로 구축할 수 있습니다. Datadog은 세 가지 기본 역할을 제공하며, 이를 사용자 고유의 AD/LDAP 역할의 복잡성에 맞게 사용자 지정할 수 있습니다. 또한 [API 및 App Key][7] 소유권과 같은 비대화형 목적을 위해 [서비스 계정][6]을 설정하여 사용자 활동과 시스템 작업을 분리할 수 있습니다. 세분화된 권한을 통해 필요한 액세스 및 보호 기능을 설정할 수 있습니다.  

추가 계층으로 [Teams][8]를 사용하면 사용자가 가입하거나 추가될 수 있는 유연하고 비공식적인 임시 그룹을 설정할 수 있습니다. Teams 기능은 모든 Datadog 제품에서 사용할 수 있습니다.

#### 다중 조직 구조 {#multi-organizational-structure}

규모가 큰 Datadog 고객은 종종 하나 이상의 Datadog 설치를 보유합니다. 이는 일반적으로 관리형 서비스 제공업체가 고객이 서로의 데이터에 액세스할 수 없도록 보장하기 위해 사용합니다. 경우에 따라 단일 회사 내에서 완전한 격리가 필요할 수 있습니다. 이러한 토폴로지를 수용하기 위해 [다중 조직 계정][5]을 관리할 수 있습니다. 예를 들어, 기술적으로 완전히 분리된 상태를 유지하면서 상위 수준에서 전체 사용량을 확인할 수 있습니다. 하위 조직은 단일 상위 조직 계정에서 관리해야 합니다. 

**권장 사항:**

- Datadog 사용자 역할을 구축하기 위한 구체적인 계획을 수립하세요.    
- API 키 관리를 위해 서비스 계정을 활용하세요.
- Teams를 활용하여 대시보드, 서비스, 모니터, 인시던트 등의 리소스를 사용자 그룹과 연결하는 방법을 살펴보세요.

## 제품 모범 사례 {#product-best-practices}

### APM {#apm}

APM은 Unified Service Tagging 적용 여부에 따라 달라집니다. 이러한 태그는 운영 경험에 매우 중요하며 텔레메트리 데이터 전반의 상관관계를 파악하는 데에도 유용합니다. 이것이 Datadog이 발견한 임의의 Java 프로세스에 대한 소유자를 결정하는 데 도움을 줄 수 있는 방법입니다.  
일반적으로 기본 APM 설정은 대부분의 사용 사례에 충분하지만, 예를 들어 샘플링 속도를 변경하거나 다른 APM 구성을 사용자 지정하려는 경우 다음 지침을 사용하세요.   

**권장 사항:** 
- 계측할 서비스를 식별하고 해당 서비스가 호스트 기반인지, 컨테이너화되었는지, 또는 서버리스인지 확인하세요.
- 사용된 언어 또는 런타임 환경에 따라 Datadog에서 서비스를 계측하는 데 사용할 수 있는 방법을 결정하세요. 이러한 방법은 단일 단계부터 수동 [계측][75]까지 다양합니다.
- [수집 제어][9] 문서를 검토하세요.  
- [Remote Configuration][10]으로 샘플링 속도를 구성하여 Agent를 다시 시작할 필요 없이 필요에 따라 조직의 추적 수집 규모를 조정하세요. 자세한 내용은 [샘플링 속도 사용 사례][11]를 참조하세요.  
- [Unified Service Tagging][12]이 적용되었는지 확인하고 [스팬 태그 의미 체계][13]를 검토하세요.
- [추론된 서비스 종속성][51]을 선택하여 스팬 속성에서 서비스 이름을 자동으로 감지할 수 있도록 하세요.

### Log Management {#log-management}

Log Management 기능을 통해 사용자와 팀은 인프라 문제를 진단하고 해결할 수 있습니다. [Logging without Limits™][14]를 사용하면 조정 가능한 로그 수집 패턴을 만들고 로그 데이터에서 정보를 추출하여 사용자 지정 메트릭으로 만들 수 있습니다. 로그를 인덱싱할 필요 없이 로그의 치명적인 오류에 대한 알림을 받을 수도 있습니다.

{{< img src="/administrators_guide/logging_without_limits.png" alt="Logging without Limits 다이어그램" style="width:90%;">}}

Datadog의 로그 인덱스 아키텍처는 대규모 스캔 및 집계 쿼리 처리에 최적화된 분산형 시계열 컬럼형 저장소입니다. Datadog의 로깅 아키텍처에 대한 자세한 내용은 [Introducing Husky][47] 및 [Husky Deep Dive][48]를 참조하세요. 

로깅 플랫폼은 여러 계층의 로그 스토리지로 구성할 수 있습니다. 각각의 사용 사례는 다음과 같습니다.
|  | 캡처된 데이터 | 보존 | Datadog으로 가져오기 | 비용 요인 |
| :---- | :---- | :---- | :---- | :---- |
| 무시됨 | 아니요 | 없음 | 없음 | 해당 없음 |
| [수집됨][15] | 로그-메트릭 | LiveTail에서 15m | 없음 | 볼륨 |
| [아카이브][16] | 재수화 시 | 무기한 | 느림 | 볼륨 |
| [로그 전달][17] | 로그-메트릭 | 대상에 따라 결정 | 없음 | 볼륨 |
| [인덱스][18] | 예 | 3,7,15,30일 | 즉시 | 볼륨 및 메시지 수 |
| [Flex Logs][19] | 예\* | [스토리지 계층][74]  | 빠름 | 조회 볼륨 |

\* Flex Logs 기능에는 모니터/알림 및 Watchdog이 포함되지 않습니다. 하지만 로그가 인덱싱되기 전(표준 또는 Flex)에 수집 스트림에서 로그-메트릭을 수행하고 해당 메트릭을 모니터에 사용할 수 있습니다. 트레이스와 같은 다른 텔레메트리 데이터와의 상관관계가 지원됩니다.

이러한 기본 기능을 사용하여 다음 사용 사례 중 일부에 대해 로그를 수집하고 모니터링할 수 있습니다.

로그 형식 정규화  
: 날짜/시간, 값 대체 및 참조 조회의 중앙 집중식 제어.

글로벌 민감 데이터 및 개인 식별 정보(PII) 관리
: 개인 식별 정보(PII) 및 Sensitive Data Scanner(SDS)가 먼저 스크러빙됩니다.

라우팅 및 포워딩 
: 로그를 인덱싱, 아카이빙 또는 포워딩 대상으로 전송하기 위한 중앙 집중식 UI입니다.  

비용 효율적인 가치 확보 
: 유연한 로그 필드 정의 및 대용량/저가치 데이터 추출.  

글로벌 로그 아카이브 
: 모든 로그를 수집하는 로그 아카이버입니다.  

글로벌 SIEM 
: 모든 로그는 수집 시 전처리 단계에서 보안 테스트를 거칩니다.

**권장 사항:**  
- Datadog 로그 URL 수집 엔드포인트로 직접 전송하거나 Fluentbit, Syslog, Logstash와 같은 도구에서 전송하는 방법 중 로그를 Datadog으로 전송할 방법을 결정하세요. 
- 로그 수집 계획을 미세 조정하고 로그 관리를 위한 모범 사례를 검토하세요.
- [Logging without Limits][14]™를 이해하고 가장 많이 로깅되는 서비스의 상태를 파악하며, 대량의 로깅 패턴을 관찰하고 로그 패턴 제외 필터를 만드세요.
- [로그 아카이브][16]를 구성하세요.

### Real User Monitoring {#real-user-monitoring}

Real User Monitoring 및 Session Replay는 서비스 또는 애플리케이션 최종 사용자의 경험에 대한 자세한 인사이트를 제공합니다. 가치 높은 세션이 있는 애플리케이션에 RUM을 설치하여 데이터를 활용해 의미 있는 변경을 수행하세요. Session Replay는 사용자가 겪는 문제를 해결하는 데 매우 유용한 시각적 표현을 제공합니다. 실제 고객 경험을 추적할 수 있으며, 이는 프로덕션 환경에서 가장 가치가 높습니다.    

**권장 사항:** 

- 비즈니스에 중요하여 추적해야 할 웹사이트, 모바일 애플리케이션 화면, 사용자 작업 및 프런트엔드 코드를 식별하세요.
- RUM 및 Session Replay를 프로덕션 및 프로덕션과 유사한 환경에 배포하세요.
- [프런트엔드 오류 무시][21]를 실행하세요.  
- [RUM 샘플링 비율][22]을 구성하세요. 

### Synthetic Monitoring {#synthetic-monitoring}

Synthetic Monitoring은 브라우저 애플리케이션, 모바일 앱 및 API에 대한 테스트를 포함하는 전체 합성 테스트 제품군입니다. Synthetic 테스트 결과는 해당 테스트가 생성한 애플리케이션 동작과 연결될 수 있으며, 거기에서 데이터베이스, 메시지 큐 및 다운스트림 서비스로 연결될 수 있습니다.  

**권장 사항:**

- 비즈니스에 핵심적인 API 엔드포인트와 사용자 여정을 식별하고 이를 자주 테스트하세요.
- 테스트할 비즈니스 트랜잭션의 로드맵을 개발하세요.
- [APM 및 RUM][49]과 함께 Synthetic Monitoring을 사용하세요.
- [Synthetic Monitoring 사용량 고려 사항][23]을 검토하세요.
- [하위 테스트][24]를 사용하여 테스트 유지 관리를 줄이세요.
- 테스트 위치를 신중하게 선택하세요. 고객이 실제로 있는 곳에서 테스트하세요.     
- [HTTP 검사][25] 또는 [TCP 검사][50]를 사용하여 SSL 인증서 만료 또는 기본 가동 시간을 모니터링하세요.  

## Integrations {#integrations}

Datadog의 {{< translate key="integration_count" >}}+ 통합을 사용하여 인프라의 모든 메트릭과 로그를 한데 모으고 전체 관측 가능성 시스템에 대한 인사이트를 얻습니다. SaaS 기반 또는 Agent 기반의 통합은 Datadog 내에서 모니터링할 메트릭을 수집합니다. 호스트 기반 통합은 `conf.d` 디렉터리에 있는 YAML 파일로 구성되며, 컨테이너 기반 통합은 주석이나 레이블과 같은 메타데이터로 구성됩니다. 

Datadog에는 다양한 유형의 통합이 있으며, 여기에 제시된 순서는 Datadog이 권장하는 설치 순서입니다.

| 카테고리                                      | 설명                                                                                                                                                                                                                                   |
|-----------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| 클라우드 기술 ([AWS][52], [Google Cloud][53], [Azure][54])  | 이러한 통합은 프로비저닝된 자격 증명을 사용하여 메트릭에 대한 모니터링 엔드포인트를 스크랩합니다. 원하는 텔레메트리만 수집하도록 이를 미세 조정하세요.                                                                                                  |
| Incident Response ([Slack][55], [Jira][56], [PagerDuty][57])     | 이러한 통합은 이벤트 발생 시 알림을 보내며 효율적인 알림 시스템을 구축하는 데 필수적입니다.                                                                                                                          |
| Infrastructure ([orchestration][58], [operating system][59], [network][60]) | 이러한 통합은 인프라 모니터링을 위한 기본 구성 요소 역할을 하며 메트릭과 로그를 모두 수집합니다.                                                                                                               |
| 데이터 계층 ([data stores][61], [message queues][62])      | 이러한 통합은 일반적으로 내부 DB 메트릭 테이블을 쿼리하므로 데이터베이스 관리자가 Agent에 액세스 권한을 제공해야 하는 경우가 많습니다.                                                                                              |
| 개발 ([자동화][63], [언어][64], [소스 제어][65]) | 이러한 통합은 Datadog으로 메트릭을 전송하며, 통합하는 서비스 측에서 구성이 필요합니다. 일부 항목은 메트릭을 전송하기 위해 DogStatsD가 필요할 수 있습니다.                                                                                                               |
| Security 및 Compliance ([Okta][66])   | 이러한 통합을 통해 조직의 표준을 준수하는지 확인할 수 있습니다.                                                                                                     |

**권장 사항**:

- 개발 프로세스 초기 단계부터 프로젝트에 대한 메트릭 수집을 시작하세요.
- 설치된 Agent는 시스템 및 NTP 통합을 자동으로 실행하며 호스트에서 지원되는 기술을 자동으로 감지할 수 있습니다. ([Live processes](#live-processes) 기능이 활성화되어 있어야 합니다)
- 위 목록에서 모니터링할 항목을 선택할 수 있습니다. 통합 기능이 없는 서비스를 모니터링하려면 [Live processes](#live-processes), [Universal Services Monitoring][68], [프로세스 통합][69] 또는 [사용자 지정 검사][70]를 살펴보세요.  

## 추가 리소스 {#additional-resources}

APM, RUM, Synthetic Monitoring 및 Log Management를 통해 중요한 성과를 달성하고 모범 사례를 채택했습니다. 설치 단계를 계획할 때 중요한 몇 가지 추가 리소스가 아래에 설명되어 있습니다.

### Live processes {#live-processes}

[Live processes][26]를 사용하여 실행 중인 모든 프로세스를 한곳에서 확인하세요. 예를 들어, 실행 중인 Apache 프로세스의 PID 수준 정보를 확인하여 일시적인 문제를 이해하고 해결하는 데 도움을 받을 수 있습니다. 또한 쿼리를 사용하여 특정 호스트나 특정 가용 영역에서 실행 중이거나 특정 워크로드를 실행하는 프로세스를 찾을 수 있습니다. 이 기능을 활용하려면 호스트, 컨테이너 또는 Amazon ECS Fargate 인스턴스에서 라이브 프로세스를 [구성][27]하세요.

### 가용성, 지연 시간 및 SSL 만료 {#availability-latency-and-ssl-expiration}

웹 서버 운영은 포트의 네트워크 가용성, SSL 인증서의 유효성 및 낮은 지연 시간에 따라 달라집니다. [HTTP_Check][25]를 설치하여 로컬 또는 원격 HTTP 엔드포인트를 모니터링하고, 잘못된 응답 코드(예: 404)를 감지하며, Synthetic API 테스트를 사용하여 곧 만료될 [SSL 인증서][71]를 식별하세요.

### Cloud Network Monitoring {#cloud-network-monitoring}

웹 서버는 거의 항상 네트워크 패브릭을 통해 다른 서비스와 상호 연결되어 있으며, 이는 드롭에 취약하고 재전송을 초래할 수 있습니다. Datadog의 [네트워크 통합][28]을 사용하고 [Cloud Network Monitoring][29]을 활성화하여 서비스, 컨테이너, 가용 영역 및 인프라의 기타 태그 간 네트워크 트래픽에 대한 가시성을 확보하세요.

## 플랫폼 서비스 {#platform-services}

Datadog 인프라 모니터링에는 환경의 관측 가능성을 극대화하는 데 사용할 수 있는 추가 제품이 포함되어 있습니다.

### Catalog {#catalog}

[Catalog][30]은 서비스에 대한 개요를 제공하며, 최근 배포된 서비스, 한동안 배포되지 않은 서비스, 가장 많은 오류를 보고하는 서비스, 진행 중인 인시던트가 있는 서비스 등을 보여줍니다.

Catalog는 또한 관측 가능성 설정의 범위를 평가하는 데 도움을 줍니다. 롤아웃을 계속하면서 각 서비스의 {{< ui >}}Setup Guidance{{< /ui >}} 탭을 확인하여 예상되는 구성이 적용되었는지 확인할 수 있습니다.

{{< img src="/administrators_guide/software_catalog_2.png" alt="Catalog 홈 화면" style="width:90%;">}}

즉시 모니터링할 계획이 없는 cron 작업이나 라이브러리와 같은 구성 요소를 추가하여 시스템을 포괄적으로 파악하고, Datadog 롤아웃의 다음 단계에 앞서 이러한 구성 요소를 담당할 팀원을 지정할 수 있습니다.

[Endpoints list][33]를 참조하여 API 엔드포인트를 분류하고, 성능 및 안정성을 모니터링하며, 소유권을 관리하세요.

### Resource Catalog {#resource-catalog}

[Resource Catalog][46]을 사용하여 메타데이터, 소유권, 구성, 자산 간 관계 및 활성 보안 위험과 같은 주요 리소스 정보를 확인하세요. 이는 모든 인프라 리소스의 중앙 허브입니다. Resource Catalog는 인프라 규정 준수에 대한 가시성을 제공하고, 올바른 태깅 관행을 장려하며, 보안 취약점을 식별하여 애플리케이션 위험을 줄이고, 엔지니어링 리더에게 보안 관행의 전반적인 현황을 보여주며, 기록 보관 또는 감사를 위해 리소스를 내보낼 수 있게 합니다.

Resource Catalog는 다음과 같은 다양한 상황에서 사용할 수 있습니다.

- 리소스를 담당하는 팀을 파악하고 정리할 소유자 없는 리소스를 찾습니다.
- 사용 중단된 버전을 실행 중인 리소스의 업그레이드 계획.
- 인시던트 대응 속도를 높이기 위해 구성 정보 및 기타 메타데이터에 액세스.
- 잘못된 구성 및 취약점을 찾아 해결하여 보안 상태를 유지.

### Event Management {#event-management}

추가 설정 없이 [Event Management][31]는 타사 이벤트 상태, Agent 및 설치된 통합에서 생성된 이벤트를 표시할 수 있습니다. Datadog Event Management는 경고 및 변경 이벤트와 같은 타사 이벤트를 중앙 집중화합니다. Datadog은 또한 모니터 및 Error Tracking을 포함한 다양한 제품에서 이벤트를 자동으로 생성합니다. Event Management를 사용하여 이벤트 쿼리를 기반으로 모니터 경고 및 알림을 보낼 수도 있습니다.

### Error Tracking {#error-tracking}

Datadog의 [Error Tracking][32]으로 오류가 발생하는 위치를 확인하세요. Error Tracking은 APM, Log Management 및 Real User Monitoring에서 오류를 수집하여 문제를 더 빠르게 디버깅할 수 있습니다.

### Fleet Automation {#fleet-automation}

[Fleet Automation][34]을 사용하여 모든 Datadog Agent를 중앙에서 관리하고 운영하세요. Fleet Automation은 업그레이드가 필요한 Agent를 식별하고, 지원 팀에 flare를 보내며, API 키를 비활성화하거나 교체하는 작업을 지원할 수 있습니다.

{{< img src="/administrators_guide/fleet_automation.png" alt="Fleet Management 홈 화면" style="width:90%;">}}

### Remote Configuration {#remote-configuration}

Datadog의 [Remote Configuration][35](기본적으로 활성화됨)을 사용하여 인프라에 배포된 Datadog 구성 요소(예: Agent, SDK, Observability Pipelines Worker)의 동작을 원격으로 구성하고 변경하세요. 자세한 내용은 [지원되는 제품 및 기능][36]을 참조하세요.

### Notebooks {#notebooks}

Datadog [Notebooks][37]을 사용하여 팀원과 정보를 공유하고 문제 해결 조사나 인시던트를 지원하세요.

## 데이터 수집 최적화 {#optimizing-data-collection}

Datadog은 환경 내의 많은 항목을 수집하므로 수집 지점의 양을 제한하고 가드레일을 설정하는 것이 중요합니다. 이 섹션에서는 텔레메트리 수집을 제어하는 메커니즘을 알아보고 조직의 요구 사항을 코드화하는 방법을 논의합니다.

### Infrastructure {#infrastructure}

Datadog은 하이퍼바이저 관리자(Hyper-V, vSphere, PCF), 컨테이너 스케줄러(Kubernetes, Rancher, Docker) 및 퍼블릭 클라우드 공급자(AWS, Azure, GCP)의 모니터링 API와 상호 작용합니다. 해당 환경 내의 리소스(pods, VMs, EC2s, ALBs, AzureSQL, GCP blobs)를 [자동 검색][38]하기 위한 플랫폼입니다. 모니터링되는 리소스의 수는 청구에 영향을 미치므로 제한하는 것이 중요합니다.

**권장 사항**:   

[AWS][39] 및 [GCP][44]에 대한 리소스 수집을 활성화하여 리소스 인벤토리와 비용 및 보안 인사이트를 확인하세요. 또한 [Azure 리소스][40] 및 [컨테이너화된][45] 환경에 대한 메트릭 수집을 제한하세요.

## 서비스 계층 {#service-tiers}

계획 단계에서 모든 관측 가능성 인스턴스가 똑같이 중요하지는 않다는 것을 알게 될 수 있습니다. 일부는 미션 크리티컬하지만 다른 일부는 그렇지 않습니다. 이러한 이유로 적용 범위 수준에 대한 패턴과 Datadog으로 모니터링할 환경을 계획하는 것이 유용합니다. 예를 들어, 프로덕션 환경은 모든 수준에서 모니터링될 수 있지만 동일한 애플리케이션의 개발 인스턴스는 개발자 중심 도구만 포함할 수 있습니다.

**권장 사항**:

- 서비스 계층에 대한 추정치를 조기에 수립하세요. 처음부터 정확할 필요는 없지만 도입 규모가 커짐에 따라 유용하게 사용될 것입니다.

### 소프트웨어 개발 수명 주기 {#software-development-lifecycle}

설치 패턴을 계획하기 시작하려면 [범위 지정 연습](#scoping-exercise)에서 수집한 정보와 [Datadog 101][73] 교육을 결합하여 실행 계획을 수립하세요. 다음 예시를 살펴보고 조직의 요구 사항에 맞게 수정하세요. 이 예시는 SDLC 환경(dev, qa, stage, prod) 차원에서의 설치 패턴을 개략적으로 설명하며, 귀하의 표준 및 조건에 맞게 사용자 지정할 수 있습니다. Datadog 사용자들에게 '표준 Datadog 설치'가 무엇을 의미하는지에 대한 기대치를 설정하기 시작하세요. 

|  | 개발 | QA | 스테이징 | 운영 |
| :---- | :---- | :---- | :---- | :---- |
| **APM** | 거부/허용 | 허용 | 허용 | 허용 |
| **Synthetic Monitoring** | 거부 | 거부/허용 | 허용 | 허용 |
| **Log Management** | 허용 | 허용 | 허용 | 허용 |
| **RUM** | 거부 | 거부/허용 |  허용 | 허용 |
| **DBM** | 거부/허용 | 거부/허용 | 허용 | 허용 |
| **Live Processes** | 거부 | 거부/허용 | 허용 | 허용 |
|  |  |  |  |  |

**권장 사항**:
모든 도구가 모든 작업에 적합한 것은 아닙니다. Datadog 제품의 사용 사례를 평가하고 요구 사항에 맞는지 확인하세요. SDLC 수준, 애플리케이션의 중요도, 각 Datadog 제품의 목적을 고려하세요.

## 요약 {#summary}

Datadog 설치를 위한 현실적인 계획을 수립하는 것이 중요합니다. 이 섹션에서는 Datadog 환경을 성공적으로 구축하기 위한 계획 및 모범 사례 단계에 대해 알아보았습니다. 귀하는 지식 기반과 팀원을 파악 및 구성하고, 설치 모델을 개발하고, 최적화를 계획했으며, 핵심 제품에 대한 모범 사례 목록을 작성했습니다. 이러한 기반은 Datadog 설치의 다음 단계인 빌드 및 실행을 준비하는 데 도움이 됩니다.  

## 다음 단계 {#next-steps}

[구축][41] 단계에서 Datadog 자체를 구축하는 데 집중하여 상세한 롤아웃 방법론을 만들고, 환경을 반복적으로 개선하며, 내부 지원 체계를 마련하고, 운영 환경을 준비하세요.


## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}



[1]: /ko/getting_started/tagging/unified_service_tagging/
[2]: /ko/getting_started/tagging/
[3]: /ko/getting_started/tagging/unified_service_tagging
[4]: /ko/account_management/rbac/?tab=datadogapplication
[5]: /ko/account_management/multi_organization/
[6]: /ko/account_management/org_settings/service_accounts/
[7]: /ko/account_management/api-app-keys/
[8]: /ko/account_management/teams/
[9]: /ko/tracing/trace_pipeline/ingestion_controls/
[10]: /ko/tracing/trace_pipeline/ingestion_controls/#managing-ingestion-for-all-services-at-the-agent-level
[11]: /ko/tracing/guide/ingestion_sampling_use_cases/
[12]: /ko/getting_started/tagging/unified_service_tagging/?tab=kubernetes
[13]: /ko/tracing/trace_collection/tracing_naming_convention/
[14]: /ko/logs/guide/getting-started-lwl/
[15]: /ko/logs/log_configuration/logs_to_metrics/
[16]: /ko/logs/log_configuration/archives/?tab=awss3
[17]: /ko/logs/log_configuration/forwarding_custom_destinations/?tab=http
[18]: /ko/logs/log_configuration/indexes
[19]: /ko/logs/log_configuration/flex_logs/
[20]: /ko/logs/guide/best-practices-for-log-management/
[21]: /ko/real_user_monitoring/guide/enrich-and-control-rum-data/?tab=event
[22]: /ko/real_user_monitoring/guide/best-practices-for-rum-sampling/
[23]: https://www.datadoghq.com/pricing/?product=synthetic-testing--monitoring#synthetic-testing--monitoring-common-questions
[24]: /ko/synthetics/browser_tests/advanced_options/#subtests
[25]: /ko/integrations/http_check/
[26]: /ko/infrastructure/process/?tab=linuxwindows
[27]: /ko/infrastructure/process/?tab=linuxwindows\#installation
[28]: /ko/integrations/network/
[29]: /ko/network_monitoring/cloud_network_monitoring/
[30]: /ko/internal_developer_portal/catalog/
[31]: /ko/events/
[32]: /ko/error_tracking/
[33]: /ko/internal_developer_portal/catalog/endpoints/
[34]: /ko/agent/fleet_automation/
[35]: /ko/remote_configuration
[36]: /ko/remote_configuration#supported-products-and-features
[37]: /ko/notebooks/
[38]: /ko/getting_started/containers/autodiscovery/?tab=adannotationsv2agent736
[39]: /ko/account_management/billing/aws/#aws-resource-exclusion
[40]: /ko/integrations/guide/azure-native-integration/#metrics-and-logs
[41]: /ko/administrators_guide/build
[42]: https://drive.google.com/file/d/1yUuz6fUFkFagNi0cYkpyDa7b2sQLHKD6/view
[43]: /ko/integrations/ping/
[44]: /ko/integrations/google_cloud_platform/?tab=project#resource-changes-collection
[45]: /ko/containers/guide/container-discovery-management/?tab=datadogoperator
[46]: /ko/infrastructure/resource_catalog/
[47]: https://www.datadoghq.com/blog/engineering/introducing-husky/
[48]: https://www.datadoghq.com/blog/engineering/husky-deep-dive/
[49]: /ko/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=browser
[50]: /ko/integrations/tcp_check/?tab=host#data-collected
[51]: /ko/tracing/services/inferred_services
[52]: /ko/integrations/amazon_web_services/
[53]: /ko/integrations/google_cloud_platform/
[54]: /ko/integrations/azure/
[55]: /ko/integrations/slack/?tab=datadogforslack
[56]: /ko/integrations/jira/
[57]: /ko/integrations/pagerduty/
[58]: /ko/integrations/#cat-orchestration
[59]: /ko/integrations/#cat-os-system
[60]: /ko/integrations/network/
[61]: /ko/integrations/#cat-data-stores
[62]: /ko/integrations/#cat-message-queues
[63]: /ko/integrations/#cat-automation
[64]: /ko/integrations/#cat-languages
[65]: /ko/integrations/#cat-source-control
[66]: /ko/integrations/okta/
[68]: /ko/universal_service_monitoring/
[69]: /ko/integrations/process/
[70]: /ko/extend/custom_checks/#should-you-write-a-custom-agent-check-or-an-integration
[71]: /ko/synthetics/api_tests/ssl_tests/
[72]: /ko/internal_developer_portal/catalog/entity_model/
[73]: https://learn.datadoghq.com/courses/dd-101-sre
[74]: /ko/logs/log_configuration/flex_logs/#configure-storage-tiers
[75]: /ko/tracing/trace_collection/
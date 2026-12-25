---
aliases:
- /ko/getting_started/service_catalog
- /ko/getting_started/software_catalog/
description: Catalog, Scorecards, Self-Service Actions 및 Engineering Reports를 사용하여
  소프트웨어 메타데이터, 텔레메트리 및 워크플로를 통합하세요.
further_reading:
- link: https://app.datadoghq.com/idp/get-started
  tag: 앱
  text: Datadog에서 IDP 살펴보기
- link: /internal_developer_portal
  tag: 설명서
  text: IDP 설명서
- link: https://learn.datadoghq.com/courses/managing-software-catalog
  tag: 학습 센터
  text: Catalog를 사용한 서비스 관리
- link: https://www.datadoghq.com/blog/service-owner-knowledge-with-datadog-service-catalog/
  tag: 블로그
  text: Datadog Service Catalog를 통한 마이크로서비스 거버넌스 간소화
title: Internal Developer Portal 시작하기
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-warning">선택한 <a href="/getting_started/site">Datadog 사이트</a>에서는 Scorecards가 지원되지 않습니다 ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

{{< img src="tracing/internal_developer_portal/scrolling_the_catalog.mp4" alt="Internal Developer Portal Catalog 페이지를 스크롤하고, 서비스를 클릭하여 상위 및 하위 서비스가 표시된 종속성 그래프를 보여주는 영상입니다." video=true >}}

## 개요 {#overview}

Datadog의 Internal Developer Portal(IDP)은 소프트웨어 메타데이터, 실시간 텔레메트리 및 개발자 워크플로를 단일 플랫폼으로 통합하도록 돕습니다. 이 가이드는 각 핵심 IDP 구성 요소를 설정하는 방법을 안내합니다.

- [Catalog][1]: 소유권 및 운영 메타데이터로 보강된 엔터티 및 환경의 실시간 인벤토리입니다.
- [Scorecards][2]: 규칙 기반 평가를 사용하여 엔지니어링 모범 사례 채택을 측정합니다.
- [Self-Service Actions][3]: 개발자가 클릭 한 번으로 표준화된 작업을 실행할 수 있도록 지원합니다.
- [Engineering Reports][4]: 스택 전반의 품질, 안정성 및 규정 준수 메트릭을 시각화합니다.
- [개요 페이지][5]: 개발자와 팀에게 엔터티, 문제 및 작업 항목에 대한 개인화된 보기를 제공합니다.

처음부터 시작하든 Backstage나 ServiceNow와 같은 기존 시스템과 통합하든, 이 가이드를 사용하여 IDP를 시작하세요.


## 전제 조건 {#prerequisites}

[Datadog 계정][6]이 없다면 생성하세요. 

## 1단계: Catalog 채우기 {#step-1-populate-catalog}

IDP는 소프트웨어 아키텍처의 핵심 구성 요소에 대한 실시간 인벤토리인 [Catalog][1]에서 시작합니다. Datadog에서 이를 엔터티라고 하며, 개별 서비스, API 또는 그룹화된 Systems를 나타낼 수 있습니다.

다음에서 엔터티를 추가할 수 있습니다.

- [APM, USM 및 RUM][7]: 애플리케이션 텔레메트리를 기반으로 자동 검색됨
- [수동 정의][8]: [Datadog][9]을 통해 생성하거나 Terraform, Datadog API 또는 GitHub 통합과 같은 도구를 통해 가져옴
- [타사 시스템][10]: ServiceNow 및 Backstage와의 통합을 통해

기본 정의로 엔터티를 등록한 다음 메타데이터로 보강하여 소유권 및 운영 컨텍스트를 추가할 수 있으며, 여기에는 다음 항목이 포함됩니다.
- 소유권 정보 및 팀 연락처
- 문서, 대시보드, 런북
- 배포 파이프라인 및 구성 링크
- 통합 서비스 태깅을 통한 프로덕션 준비 상태 데이터

다음 예제는 여러 서비스로 구성된 애플리케이션을 나타내는 `system` 엔터티를 정의합니다. 여기에는 표시 이름, 소유권, 연락처, 관련 문서, 통합 및 관련 서비스 구성 요소와 같은 메타데이터가 포함됩니다.

{{< code-block lang="yaml" filename="entity.datadog.yaml" disable_copy="true" collapsible="true" >}}
apiVersion: v3
  kind: system
  metadata:
    name: myapp
    displayName: My App
    tags:
      - tag:value
    links:
      - name: shopping-cart runbook
        type: runbook
        url: https://runbook/shopping-cart
      - name: shopping-cart architecture
        provider: gdoc
        url: https://google.drive/shopping-cart-architecture
        type: doc
      - name: shopping-cart Wiki
        provider: wiki
        url: https://wiki/shopping-cart
        type: doc
      - name: shopping-cart source code
        provider: github
        url: http://github/shopping-cart
        type: repo
    contacts:
      - name: Support Slack
        type: slack
        contact: https://www.slack.com/archives/shopping-cart
    owner: myteam
    additionalOwners:
      - name: opsTeam
        type: operator
  integrations:
    pagerduty:
      serviceURL: https://www.pagerduty.com/service-directory/Pshopping-cart
  spec:
    components:
      - service:myservice
      - service:otherservice
{{< /code-block >}}

[Catalog 설정 가이드][11]에서 엔터티를 추가하거나 가져오는 방법을 알아보고, [엔터티 모델 참조][12]에서 스키마 세부 정보를 확인하세요.

## 2단계: Scorecards로 엔터티 품질 평가 {#step-2-evaluate-entity-quality-with-scorecards}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-warning">선택한 <a href="/getting_started/site">Datadog 사이트</a>에서는 Scorecards가 지원되지 않습니다 ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

Scorecards를 사용하여 엔터티가 조직의 표준을 충족하는지 평가하세요. Scorecards는 다음을 측정할 수 있습니다.
- 모니터링 커버리지
- 프로덕션 준비 상태
- Security 태세
- 내부 도구 채택
- 소유권 및 문서화

Datadog Scorecards에는 관찰 가능성 관행, 소유권 태깅 및 프로덕션 준비 상태 체크포인트 전반에 걸쳐 10개의 기본 규칙이 포함되어 있습니다. 규칙을 중요도에 따라 레벨 1(기본 기대치), 레벨 2(권장 관행), 레벨 3(고급/지향 목표)로 그룹화할 수 있습니다.

기본 규칙을 사용하는 것 외에도 내부 표준을 반영하도록 사용자 지정 규칙을 정의할 수 있습니다.

1. [Scorecards 페이지][13]로 이동하여 {{< ui >}}Create Rule{{< /ui >}}을 클릭합니다.
1. 규칙 이름, 해당 규칙이 속한 스코어카드, 설명 및 소유 팀을 지정합니다.
1. 다음 방법 중 하나로 각 엔터티에 대해 `pass`, `fail` 또는 `skip` 결과를 보냅니다.
   - Datadog UI를 통한 수동 방식
   - Scorecards API를 통한 프로그래밍 방식
   - 자동 방식([Workflow Automation][14]을 사용하여 일정에 따라 결과 게시)
1. [Scorecards 페이지][13]에서 결과 개요를 확인합니다.

스코어카드 구성 및 사용자 지정 규칙에 대한 자세한 내용은 [Scorecards 문서][2]를 참조하세요.

## 3단계: Self-Service Actions 사용 {#step-3-use-self-service-actions}

Self-Service Actions를 사용하면 UI 또는 API를 통해 반복 가능한 작업을 실행할 수 있습니다. 예를 들어 Self-Service Actions를 사용하여 다음을 수행할 수 있습니다.
- [Terraform으로 S3 버킷 생성][16]
- [GitHub에서 새 프로젝트 스캐폴딩][17]
- [Kubernetes 배포 관리][18]

작업은 Terraform, GitHub Actions 또는 내부 스크립트와 같은 자동화 시스템으로 지원될 수 있습니다. Self-Service Actions는 소스 코드 관리(예: GitHub 및 GitLab), 티켓팅 및 인시던트 관리(예: Jira, ServiceNow 및 PagerDuty), 채팅(예: Slack 및 Microsoft Teams), 클라우드 공급자(예: AWS, GCP 및 Azure) 등 다양한 도구와 1000+개의 사전 구축된 통합을 제공합니다. HTTP 요청 및 프라이빗 작업 러너를 활용하여 프라이빗 리소스를 포함한 모든 추가 엔드포인트에 연결할 수 있습니다.

사용 사례에 맞게 사용자 지정할 수 있는 예제 앱을 보려면 Datadog의 Self-Service Actions [Blueprint Library][19]를 살펴보며 시작하세요. 

개발자 워크플로 자동화를 시작하려면 [Self-Service Actions 문서][3]를 살펴보세요.

## 4단계: 보고서로 엔지니어링 상태 모니터링 {#step-4-monitor-engineering-health-with-reports}

Engineering Reports는 다음 항목을 한눈에 볼 수 있는 뷰를 제공합니다.
- 모든 팀의 Scorecards 성과
- SLO 및 인시던트 성과를 기반으로 한 조직 전체의 안정성 추세
- 소프트웨어 개발의 속도 및 안정성

Datadog 앱에서 [Engineering Reports][20]를 살펴보세요. 이 보고서는 자동으로 생성되며 실시간으로 업데이트됩니다. 

사용 가능한 보고서 및 구성 옵션에 대한 자세한 내용은 [Engineering Reports 문서][4]를 참조하세요.

## 5단계: 개요 페이지를 사용하여 개인화된 인사이트 얻기 {#step-5-use-overview-pages-for-personalized-insights}

개요 페이지는 개별 기여자 및 팀에 맞춘 상위 수준의 메트릭과 실행 항목을 보여줍니다.

다음 내용을 보여주는 [개발자 개요 페이지][21]부터 시작해 보세요.
- 사용자의 열린 Jira 티켓 및 GitHub PR
- 사용자 팀의 모니터, 인시던트, SLO 및 Scorecards
- 활성 이슈, 오류 및 Watchdog 경보

설정 및 사용자 지정 팁은 [개요 페이지 문서][22]를 참조하세요.


## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/internal_developer_portal/catalog/
[2]: /ko/internal_developer_portal/scorecards/
[3]: /ko/internal_developer_portal/self_service_actions
[4]: /ko/internal_developer_portal/eng_reports
[5]: /ko/internal_developer_portal/overview_pages
[6]: https://www.datadoghq.com/
[7]: /ko/internal_developer_portal/catalog/set_up/discover_entities/
[8]: /ko/internal_developer_portal/catalog/set_up/create_entities/
[9]: https://app.datadoghq.com/software
[10]: /ko/internal_developer_portal/catalog/set_up/import_entities/
[11]: /ko/internal_developer_portal/catalog/set_up/
[12]: /ko/internal_developer_portal/catalog/entity_model/native_entities/
[13]: https://app.datadoghq.com/software/scorecards
[14]: https://app.datadoghq.com/workflow/blueprints?selected_category=SCORECARDS
[16]: https://app.datadoghq.com/app-builder/apps/edit?startModalOpen=false&template=create-new-s3-bucket&viewMode=templatePreview
[17]: https://app.datadoghq.com/app-builder/apps/edit?startModalOpen=false&template=scaffold-github&viewMode=templatePreview
[18]: https://app.datadoghq.com/app-builder/apps/edit?startModalOpen=false&template=manage-kubernetes-deployments&viewMode=templatePreview
[19]: https://app.datadoghq.com/software/self-service-actions
[20]: https://app.datadoghq.com/idp/reports
[21]: https://app.datadoghq.com/idp/overview/developer
[22]: /ko/internal_developer_portal/overview_pages/
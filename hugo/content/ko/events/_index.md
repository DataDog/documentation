---
aliases:
- /ko/guides/eventcorrelation/
- /ko/guides/markdown/
- /ko/service_management/events/
further_reading:
- link: /api/latest/events/
  tag: 설명서
  text: Datadog Events API
- link: /events/guides/recommended_event_tags/
  tag: 설명서
  text: 이벤트 태깅 모범 사례
- link: https://www.datadoghq.com/blog/identify-sensitive-data-leakage-in-apm-rum-with-sensitive-data-scanner/
  tag: 블로그
  text: Sensitive Data Scanner를 사용한 이벤트 내 민감한 데이터 식별 및 마스킹
- link: https://app.datadoghq.com/event/settings/quick-start
  tag: 앱
  text: 퀵 스타트 가이드
- link: https://www.datadoghq.com/blog/datadog-event-management
  tag: 블로그
  text: AIOps 기반 Event Management를 통해 더 빠르게 경보를 집계하고 상호 연관성을 파악하여 조치를 취하세요.
- link: https://www.datadoghq.com/blog/datadog-service-management/
  tag: 블로그
  text: Datadog Service Management로 높은 서비스 가용성 보장하기
title: Event Management
---
{{< img src="events/correlation/event_management.png" alt="이벤트 관리의 정의" style="width:100%;" >}}

## 개요 {#overview}

모든 소스의 이벤트를 수집, 보강 및 정규화하고 상관관계를 분석하여 실행 가능한 인사이트로 전환하세요. Datadog은 모니터, Watchdog 및 Error Tracking을 포함한 다양한 제품에서 이벤트를 자동으로 생성합니다. Agent 및 설치된 통합에서 생성된 이벤트도 추적할 수 있습니다. Event Management는 타사 경보 이벤트, 변경 요청, 배포, 구성 변경을 포함한 모든 소스의 이벤트를 수집할 수 있습니다.

[Kubernetes][1], [Docker][2], [Jenkins][3], [Chef][4], [Puppet][5], [Amazon ECS][6] 또는 [Autoscaling][7], [Sentry][8], [Nagios][9]를 비롯한 100개 이상의 Datadog 통합이 이벤트 수집을 지원합니다.

<div class="alert alert-tip">Datadog 글로벌 검색에서 Event Management 페이지를 열려면 <kbd>Cmd</kbd>/<kbd>Ctrl</kbd> + <kbd>K</kbd>를 누르고 <code>event explorer</code>를 검색하세요.</div>

**2025년 3월 1일부터 적용되는 Datadog 모니터 이벤트 `aggregation_key` 업데이트:** Datadog 모니터 이벤트 `aggregation_key`는 각 Monitor ID에 대해 고유합니다. 2025년 3월 1일부터 이 키에는 Monitor Group도 포함되므로 *Monitor ID 및 Monitor Group*별로 고유하게 됩니다. 대시보드 쿼리 또는 Event API에서 모니터 이벤트 `aggregation_key`를 사용하는 경우 `@monitor.id`를 사용하는 방식으로 마이그레이션해야 합니다. 질문이 있으시면 [support][10]에 문의하세요.

## 구성 요소 {#components}

{{< whatsnext desc="Event Management 기능:">}}
    {{< nextlink href="/events/ingest/" >}}<u>이벤트 수집</u> - Datadog으로 이벤트를 보내는 방법 알아보기{{< /nextlink >}}
     {{< nextlink href="/events/triage_inbox" >}}<u>분류 받은 편지함</u> - 인시던트 분류, 조사, 협업 및 해결{{< /nextlink >}}
     {{< nextlink href="/events/pipelines_and_processors/">}}<u>Pipelines 및 프로세서</u> - 이벤트 보강 및 정규화{{< /nextlink >}}
    {{< nextlink href="/events/explorer/" >}}<u>Events Explorer</u> - Datadog으로 들어오는 이벤트 보기, 검색 및 알림 전송{{< /nextlink >}}
    {{< nextlink href="/events/guides/usage/" >}}<u>이벤트 사용</u> - 이벤트 분석, 조사 및 모니터링 {{< /nextlink >}}
    {{< nextlink href="/events/correlation/" >}}<u>상관관계</u> - 경보 피로도와 수신되는 티켓/알림 수 감소 {{< /nextlink >}}

{{< /whatsnext >}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/agent/kubernetes/#event-collection
[2]: /ko/agent/docker/#events
[3]: /ko/integrations/jenkins/#events
[4]: /ko/integrations/chef/#report-handler
[5]: /ko/integrations/puppet/#events
[6]: /ko/integrations/amazon_ecs/#events
[7]: /ko/integrations/amazon_auto_scaling/#events
[8]: /ko/integrations/sentry/
[9]: /ko/integrations/nagios/#events
[10]: /ko/help/
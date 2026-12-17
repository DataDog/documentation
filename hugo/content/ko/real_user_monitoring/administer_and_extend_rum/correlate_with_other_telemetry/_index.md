---
aliases:
- /ko/real_user_monitoring/correlate_with_other_telemetry/
description: RUM 이벤트와 추가 Datadog 제품에서 수집한 텔레메트리를 연결하는 방법을 알아보세요.
further_reading:
- link: /logs/guide/ease-troubleshooting-with-cross-product-correlation/
  tag: 설명서
  text: 교차 제품 연결을 통한 손쉬운 문제 해결
- link: https://www.datadoghq.com/blog/unify-apm-rum-datadog/
  tag: 블로그
  text: 풀스택 가시성을 위한 RUM 이벤트와 APM 텔레메트리 상호 연계
title: RUM과 다른 텔레메트리 데이터 상호 연계
---
다양한 Datadog 제품의 데이터를 상호 연계하면 비즈니스 영향을 추정하고 몇 번의 클릭만으로 문제의 근본 원인을 찾는 데 도움이 되는 컨텍스트를 얻을 수 있습니다. 탐색기와 대시보드에서 피벗을 원활하게 수행할 수 있도록 수신 데이터 간의 연결을 설정하세요.

## RUM 및 Agent Observability 상호 연계 {#correlate-rum-and-agent-observability}

RUM 세션과 Agent Observability 트레이스를 상호 연계하여 프론트엔드 사용자 상호작용부터 백엔드 AI 처리까지 웹 애플리케이션이 AI 에이전트와 어떻게 상호작용하는지 확인하세요. 설정하려면 [Agent Observability 및 RUM 상호 연계][4]를 참조하세요.

## RUM 및 프론트엔드 로그 상호 연계 {#correlate-rum-and-frontend-logs}

사용자 세션 및 뷰 이벤트에서 수집된 데이터를 로그와 상호 연계하여 애플리케이션 동작에 대한 더 깊은 통찰력을 얻고 문제 해결을 간소화하세요. 설정하려면 [RUM 및 프론트엔드 로그 상호 연계][1]를 참조하세요.

{{< img src="real_user_monitoring/correlate_rum_and_logs/rum_browser_logs.png" alt="RUM 작업의 브라우저 로그" style="width:100%;" >}}

## RUM 및 Synthetic 테스트 상호 연계 {#correlate-rum-and-synthetic-tests}

관련 RUM 이벤트를 조사하여 Synthetic 테스트의 데이터를 근본 원인까지 직접 추적하세요. [RUM 및 Synthetic 테스트 상호 연계][3]를 통해 Synthetic 테스트에 대한 가시성을 높이세요.

{{< img src="synthetics/guide/rum_in_synthetics/sessions_details_panel.png" alt="세션 세부 정보 사이드 패널" style="width:100%;" >}}

## RUM 및 트레이스 상호 연계 {#correlate-rum-and-traces}

프론트엔드 RUM 이벤트와 백엔드 트레이스를 연결하려면 [프론트엔드-백엔드 트레이스 추적][2]을 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/real_user_monitoring/administer_and_extend_rum/correlate_with_other_telemetry/logs/
[2]: /ko/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/
[3]: /ko/real_user_monitoring/administer_and_extend_rum/correlate_with_other_telemetry/synthetics/
[4]: /ko/real_user_monitoring/administer_and_extend_rum/correlate_with_other_telemetry/llm_observability/
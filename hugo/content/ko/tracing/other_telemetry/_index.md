---
description: APM 데이터를 추가 Datadog 제품에서 수집한 텔레메트리와 연결하는 방법을 알아보세요.
further_reading:
- link: /logs/guide/ease-troubleshooting-with-cross-product-correlation/
  tag: 설명서
  text: 교차 제품 연결을 통한 손쉬운 문제 해결
- link: https://www.datadoghq.com/blog/link-dbm-and-apm/
  tag: 블로그
  text: DBM 및 APM 텔레메트리를 원활하게 상호 연계하여 엔드투엔드 쿼리 성능 파악
title: APM 데이터와 다른 텔레메트리 상호 연계
---
다양한 Datadog 제품의 데이터를 상호 연계하면 컨텍스트가 제공되어 비즈니스 영향을 추정하고 몇 번의 클릭만으로 문제의 근본 원인을 찾는 데 도움이 됩니다. 수신 데이터 간의 연결을 설정하여 탐색기 및 대시보드에서 빠르게 전환할 수 있도록 하세요.

## Database Monitoring 및 트레이스 상호 연계 {#correlate-database-monitoring-and-traces}

DBM 데이터 수집에 트레이스 ID를 주입하여 두 데이터 소스를 상호 연계하세요. APM에서 데이터베이스 정보를, DBM에서 APM 정보를 확인하여 시스템 성능을 포괄적이고 통합된 뷰로 살펴보세요. 설정하려면 [DBM 및 트레이스 연결][4]을 참조하세요.

{{< img src="database_monitoring/dbm_filter_by_calling_service.png" alt="호출하는 APM 서비스별로 데이터베이스 호스트를 필터링합니다.">}}


## 로그 및 트레이스 상호 연계 {#correlate-logs-and-traces}

로그에 트레이스 ID를 주입하고 통합 서비스 태깅을 활용하여 특정 서비스 및 버전과 관련된 정확한 로그나 관찰된 트레이스와 연계된 모든 로그를 찾으세요. 설정하려면 [로그 및 트레이스 연결][1]을 참조하세요.

{{< img src="tracing/connect_logs_and_traces/logs-trace-correlation.png" alt="로그 및 트레이스 연결" style="width:100%;">}}

## RUM 및 트레이스 상호 연계 {#correlate-rum-and-traces}

[RUM 및 트레이스 연결][2]을 통해 프런트엔드 뷰에서 수집된 데이터와 백엔드의 트레이스 및 스팬을 상호 연계하세요. 스택 어디에서든 문제를 정확히 찾아내고 사용자가 무엇을 경험하고 있는지 파악하세요. 

{{< img src="tracing/index/RumTraces.png" alt="RUM 세션 및 트레이스 연결" style="width:100%;">}}

## Synthetic 테스트 및 트레이스 상호 연계 {#correlate-synthetic-tests-and-traces}

실패한 Synthetic 테스트의 데이터를 관련 트레이스까지 따라가며 근본 원인을 바로 파악하세요. 코드 문제 해결 속도를 높이려면 [Synthetics 및 트레이스 연결][3]을 사용하세요.

{{< img src="tracing/index/Synthetics.png" alt="Synthetic 테스트" style="width:100%;">}}

## 프로필 및 트레이스 상호 연계 {#correlate-profiles-and-traces}

추적과 프로파일링이 모두 활성화된 애플리케이션 코드의 성능 데이터는 자동으로 연관되어, 두 가지 유형의 분석을 오가며 문제를 진단하고 해결할 수 있습니다. {{< ui >}}Profiles{{< /ui >}} 탭에서 스팬 정보로부터 프로파일링 데이터로 직접 이동하여 성능 문제와 관련된 특정 코드 라인을 찾을 수 있습니다. 마찬가지로, Profiling UI에서 직접 느리고 리소스를 많이 소모하는 엔드포인트를 디버깅할 수 있습니다. 

자세한 내용은 [느린 트레이스 또는 엔드포인트 조사][5]를 참조하세요.

{{< img src="profiler/profiles_tab.png" alt="프로파일 탭은 APM 트레이스 스팬에 대한 프로파일링 정보를 보여줍니다." >}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/tracing/other_telemetry/connect_logs_and_traces/
[2]: /ko/tracing/other_telemetry/rum/
[3]: /ko/synthetics/apm/
[4]: /ko/database_monitoring/connect_dbm_and_apm/
[5]: /ko/profiler/connect_traces_and_profiles/
---
aliases:
- /ko/partners/delivering-value/
description: Datadog으로 데이터가 유입된 후 권장되는 단계
title: 가치 제공
---
데이터 수집을 설정한 후, 고객을 위한 가치를 극대화하기 위해 몇 가지 추가 단계를 수행할 수 있습니다. 집중해야 할 몇 가지 주요 영역은 다음과 같습니다.

## 모니터 및 가동 중지 설정 {#setting-up-monitors-and-downtimes}

모니터와 경보는 검사 및 개입이 필요한 특정 시스템과 서비스에 사람의 주의를 환기시킵니다. 경보를 생성하기 위해 Datadog은 다음을 제공합니다.
- 모니터 - 경보 조건에 대한 정의
- 가동 중지 - 경보를 발생시키거나 억제해야 하는 기간

모니터 개념 전반에 대해 익히려면 다음 리소스를 참조하세요.
- [Alerting][1]
- [모니터링 101 - 중요한 사항에 대한 Alerting][2] (블로그).
- [모니터링 소개][3] (교육).

### 모니터 마이그레이션 {#monitor-migrations}

서비스 제공업체는 종종 고객을 다른 모니터링 또는 관측성 플랫폼에서 Datadog으로 마이그레이션해야 합니다. 이러한 경우 이전 솔루션의 모든 모니터를 Datadog에서 복제하는 것이 논리적으로 보일 수 있습니다. 이러한 접근 방식은 종종 Datadog의 가장 유용한 기능 중 다수를 사용하지 않게 만듭니다. 특히 문제 탐지 및 해결 시간을 단축하거나 경보 피로를 줄여주는 기능을 놓치고 싶지 않을 것입니다.

마이그레이션 프로젝트를 시작하기 전에 기존 경보 및 임계값 정의를 검토하여 다음 질문에 답합니다.
- 메트릭에 시간 기반 변동이 있습니까? [이상 모니터][4]가 더 나은 접근 방식일 수 있습니다.
- 메트릭에 부하 기반 변동이 있습니까? 메트릭과 부하를 나타내는 메트릭을 결합하는 [산술 모니터][5]가 가장 좋은 접근 방식일 수 있습니다. 예를 들어, 서비스를 사용하는 사용자가 많으면 시스템의 부하가 더 높을 수 있습니다.
- 메트릭의 절대값이 변화율보다 덜 중요합니까? [변경 모니터][6] 또는 [예측 모니터][7]가 가장 좋은 접근 방식일 수 있습니다.
- 메트릭 값 자체가 다른 호스트나 엔티티의 값과 다른지 여부보다 덜 중요합니까? 예를 들어, 클러스터의 한 노드는 높은 지연 시간을 경험하고 있는데 다른 노드는 그렇지 않습니까? 이 시나리오에서는 [이상치 모니터][8]가 가장 좋은 접근 방식입니다.
- 여러 메트릭을 조합해야만 조치가 필요한 상황을 파악할 수 있습니까? [복합 조건 모니터][9]는 스크립팅이 필요 없는 솔루션을 제공합니다.

### 프로그래밍 방식의 모니터 관리 {#programmatic-monitor-management}

서비스 제공업체로서 귀하와 귀하의 고객을 위한 모니터 관리는 다음 방법 중 하나를 통해 프로그래밍 방식으로 수행하는 것이 가장 좋습니다.
- [Datadog Monitors API][10]
- Terraform
  - [Terraform을 사용하여 Datadog 리소스를 관리하는 방법][11] (동영상)
  - [Terraform Datadog Provider로 모니터링 자동화][12] (HashiCorp 튜토리얼)

많은 수의 모니터를 더 쉽게 관리할 수 있도록 [모니터에 태그를 지정][13]하세요.

### 모니터 템플릿 {#monitor-templates}

고객이 운영하는 기술 중에는 귀하에게 익숙하지 않은 기술도 있을 수 있습니다. [Datadog 모니터 템플릿][14]을 사용하면 새로운 기술을 빠르고 자신 있게 온보딩할 수 있습니다.

모니터에 대해 자세히 알아보려면 다음을 참조하세요:
- [Manage Monitors][15]
- [모니터][16]
- [태그 값을 사용하여 동적 경보 생성][17] (동영상)
- [모니터 설정 변경 사항이 적용되지 않음][18]

### 가동 중지 {#downtimes}

모니터 및 경보와 관련된 일반적인 문제는 경보 피로인데, 이는 과도한 경보나 알림으로 인해 경보에 무감각해지는 현상입니다. 경보 피로를 방지하는 한 가지 방법은 오탐지 경보의 수를 제한하는 것입니다. 이는 계획된 시스템 종료, 유지 관리 또는 업그레이드 기간과 같은 통제된 상황에서 특히 중요합니다.

Datadog의 가동 중지를 사용하면 귀하와 고객은 계획된(또는 임시) 유지 관리 중에 모니터를 음소거할 수 있습니다.

가동 중지 관리, 특히 프로그래밍 방식의 관리에 대해 자세히 알아보려면 다음을 참조하세요:
- [가동 중지][19]
- [계획된 가동 중지 기간에 Datadog Alerts 음소거하기][20] (블로그)
- [Terraform으로 Datadog 관리][21] (블로그)
- [가동 중지 API][22]
- [가동 중지 중이었던 모니터의 경보 방지][23]

### Notifications {#notifications}

알림에 대한 몇 가지 일반적인 지침:
- 적극적으로 경고하고 신중하게 호출하세요.
- 원인이 아닌 증상에 대해 호출

Datadog은 귀하 또는 귀하의 고객이 중요한 경보에 대해 사용자에게 알릴 수 있는 다양한 채널을 제공합니다.

- 이메일 알림
- Integrations의 예:
  - [Slack][24]
  - [PagerDuty][25]
  - [ServiceNow][27]
  - [Google Chat][28]
  - [Microsoft Teams][29]
  - 및 [기타 다수][19]

범용 [Webhooks 통합][30]을 사용하여 모든 REST API를 호출할 수도 있습니다. Webhooks 통합을 사용하면 사용자에게 알림을 보낼 뿐만 아니라 자동화된 수정 워크플로를 트리거할 수도 있습니다.

알림에 대한 자세한 내용은 다음을 참조하세요.
- [Notifications][31]
- [Webhooks와 Twilio를 사용한 SMS Alerts 전송][32] (블로그)

## 대시보드로 시각화 설정 {#setting-up-visualizations-with-dashboards}

시각화는 복잡한 기술 스택과 수집되는 방대한 메트릭 및 이벤트를 고객에게 명확하게 보여줄 수 있는 좋은 방법입니다. Dashboards는 모니터가 귀하 또는 고객에게 알린 잠재적인 문제를 조사하는 출발점입니다.

### 기본 제공 대시보드 {#out-of-the-box-dashboards}

Agent나 클라우드 통합이 설정되는 즉시 Datadog은 새로 통합된 서비스나 기술에 대한 기본 대시보드를 자동으로 활성화하여 즉각적인 인사이트를 제공합니다. 기본 대시보드를 복제하여 사용자 지정 대시보드를 만들기 위한 훌륭한 시작점으로 활용할 수도 있습니다.

### 사용자 지정 대시보드 구축 {#building-custom-dashboards}

다양한 페르소나에 맞춰 비즈니스 중심적인 관점을 제공함으로써 추가 가치를 창출하고 경쟁사와 차별화할 수 있습니다.

대시보드를 구축할 때 고려해야 할 몇 가지 대시보드 모범 사례는 다음과 같습니다.
- 너무 많은 리소스 메트릭보다는 작업 메트릭에 집중하세요. 차이점을 이해하려면 [모니터링 101: 올바른 데이터 수집][33] (블로그)을 참조하세요.
- [이벤트 오버레이][34]를 사용하여 메트릭과 이벤트를 상호 연관시키세요.
- 대시보드에 표시되는 데이터와 대시보드에서 문제가 나타날 경우 수행할 작업에 대한 [자유 텍스트 정보][35]를 주석으로 추가하세요.

Dashboards에 대한 자세한 내용은 다음을 참조하세요.
- [더 나은 Dashboards 구축][36] (교육)
- [Datadog Notebooks][37] 기능을 사용하여 탐색적으로 데이터를 수집하고 대시보드 초안을 작성하세요.
- [Datadog으로 데이터센터와 네트워크 모니터링하기][38] (블로그)
- [연관 템플릿 변수 사용][39] (블로그)
- [Datadog Dashboard API][40]
- [Terraform 및 Datadog으로 관측 가능성을 코드로 구성하기][41] (HashiCorp 웨비나)

### Datadog 액세스 권한이 없는 사용자를 위한 시각화 {#visualizations-for-users-without-datadog-access}

비즈니스 모델에 따라 고객이 직접 Datadog에 액세스할 필요가 없을 수도 있습니다. 하지만 고객에게 Datadog 시각화 자료를 제공하고 싶을 수도 있습니다. Datadog 시각화 자료를 제공하기 위한 옵션은 다음과 같습니다.
- [대시보드 공유][42]: 읽기 전용 대시보드의 공개 URL을 공유하여 고객에게 상태 페이지를 제공하거나, 개별 이메일 주소를 사용하여 대시보드를 비공개로 공유하세요.
  - 서비스 제공업체로서 귀하의 비즈니스는 확장 가능해야 합니다. [Datadog API를 사용한 공유 대시보드 관리][40]가 가장 효율적인 접근 방식입니다.
- 임베드 가능한 그래프: Datadog 정보를 제공하려는 고객 포털이 있는 경우, 임베드 가능한 그래프를 사용하는 것이 좋습니다. 매개변수를 사용하여 필요에 따라 데이터를 필터링할 수 있습니다. 자세한 내용은 다음을 참조하세요.
  - [임베드 가능한 그래프 API][43]
  - [템플릿 변수가 포함된 임베드 가능한 그래프][44]

### Service Level Objectives 설정 {#setting-up-service-level-objectives}

서비스의 품질과 수준을 고객에게 투명하게 지속적으로 보여 주는 것이 좋습니다. Service Level Objectives (SLO)는 고객을 대신해 서비스 품질을 모니터링하고 시각화하는 좋은 방법이며, 고객이 내부적으로 서비스 수준에 기반한 보고 체계를 구축하는 데도 도움이 됩니다.

SLO를 설정하고 관리할 때 다음 자료가 도움이 될 수 있습니다.
- 시작하려면 [Service Level Objectives 101: 효과적인 SLO 수립][45] (블로그)를 참조하세요.
- [SLO 체크리스트][46]
- [Datadog으로 SLO를 관리하기 위한 모범 사례][47] (블로그)
- [Datadog에서 모든 SLO 상태 추적][48] (블로그)
- [The Datadog SLO API][49]

## Watchdog 사용 {#using-watchdog}

Watchdog는 잠재적인 애플리케이션 및 인프라 문제를 자동으로 감지하는 알고리즘 기능입니다.

Watchdog가 새로운 이상 징후를 감지할 때마다 직원이나 고객에게 알림을 보내도록 Watchdog 모니터를 설정하세요.

자세한 내용은 [Watchdog][50]를 참조하세요.

## 다음 단계 {#whats-next}

[요금 및 사용량 보고][51]를 통해 다중 조직 계정 설정에서 개별 클라이언트의 Datadog 플랫폼 사용량과 전체 사용량을 모니터링하는 방법을 알아보세요.

[1]: /ko/monitors
[2]: https://www.datadoghq.com/blog/monitoring-101-alerting/
[3]: https://learn.datadoghq.com/courses/introduction-to-observability
[4]: /ko/monitors/types/anomaly/
[5]: /ko/monitors/guide/monitor-arithmetic-and-sparse-metrics/
[6]: /ko/monitors/types/metric/?tab=change
[7]: /ko/monitors/types/forecasts/?tab=linear
[8]: /ko/monitors/types/outlier/?tab=dbscan
[9]: /ko/monitors/types/composite/
[10]: /ko/api/latest/monitors/
[11]: https://www.youtube.com/watch?v=Ell_kU4gEGI
[12]: https://learn.hashicorp.com/tutorials/terraform/datadog-provider
[13]: https://www.datadoghq.com/blog/tagging-best-practices-monitors/
[14]: /ko/monitors/templates/
[15]: /ko/monitors/manage/
[16]: /ko/monitors/
[17]: https://www.youtube.com/watch?v=Ma5pr-u9bjk
[18]: /ko/monitors/guide/why-did-my-monitor-settings-change-not-take-effect/
[19]: /ko/monitors/downtimes/
[20]: https://www.datadoghq.com/blog/mute-datadog-alerts-planned-downtime/
[21]: https://www.datadoghq.com/blog/managing-datadog-with-terraform/
[22]: /ko/api/latest/downtimes/
[23]: /ko/monitors/guide/prevent-alerts-from-monitors-that-were-in-downtime/
[24]: /ko/integrations/slack/?tab=slackapplication
[25]: /ko/integrations/pagerduty/
[27]: /ko/integrations/servicenow/
[28]: /ko/integrations/google_hangouts_chat/
[29]: /ko/integrations/microsoft_teams/
[30]: /ko/integrations/webhooks/
[31]: /ko/monitors/notify/
[32]: https://www.datadoghq.com/blog/send-alerts-sms-customizable-webhooks-twilio/
[33]: https://www.datadoghq.com/blog/monitoring-101-collecting-data/
[34]: /ko/dashboards/widgets/timeseries/
[35]: /ko/dashboards/widgets/free_text/
[36]: https://learn.datadoghq.com/courses/building-better-dashboards
[37]: /ko/notebooks/
[38]: https://www.datadoghq.com/blog/network-device-monitoring/
[39]: https://www.datadoghq.com/blog/template-variable-associated-values/
[40]: /ko/api/latest/dashboards/
[41]: https://www.hashicorp.com/resources/configure-observability-as-code-with-terraform-and-datadog
[42]: /ko/dashboards/sharing/
[43]: /ko/api/latest/embeddable-graphs/
[44]: /ko/dashboards/guide/embeddable-graphs-with-template-variables/
[45]: https://www.datadoghq.com/blog/establishing-service-level-objectives/
[46]: /ko/service_level_objectives/guide/slo-checklist
[47]: https://www.datadoghq.com/blog/define-and-manage-slos/
[48]: https://www.datadoghq.com/blog/slo-monitoring-tracking/
[49]: /ko/api/latest/service-level-objectives/
[50]: /ko/monitors/types/watchdog/
[51]: /ko/partners/billing-and-usage-reporting/
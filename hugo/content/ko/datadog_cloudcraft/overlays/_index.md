---
description: Cloudcraft 오버레이를 사용하여 관측 가능성, 보안, 비용 관리 및 인프라를 포함한 다양한 관점에서 인프라를 확인하세요.
further_reading:
- link: https://www.datadoghq.com/blog/cloud-architecture-diagrams-cost-compliance-cloudcraft-datadog/
  tag: 블로그
  text: Cloudcraft(독립형)를 활용한 새로운 아키텍처 계획 및 클라우드 사용 현황 추적
- link: https://www.datadoghq.com/blog/cloudcraft-observability-overlay/
  tag: 블로그
  text: Datadog의 Cloudcraft를 활용한 관측 가능성 격차의 시각적 식별
title: 오버레이
---
## 개요 {#overview}

Cloudcraft는 여러 소스의 데이터를 통합하는 오버레이를 지원하여 실시간 인사이트로 다이어그램을 보강합니다. 이러한 뷰를 사용하면 주요 속성별로 리소스를 그룹화하고 필터링할 수 있어 문제 해결, 비용 최적화 또는 보안 분석을 위해 아키텍처의 다양한 부분에 집중할 수 있습니다. 각 오버레이는 특정 운영 목표를 달성하도록 설계되었으므로 필요에 따라 다이어그램을 조정할 수 있습니다.

## 사용 가능한 오버레이 {#available-overlays}

Cloudcraft는 다음과 같은 기본 제공 오버레이를 제공합니다. 

- [Infrastructure][1]: 아키텍처 다이어그램 및 문제 해결을 위해 계정, 리전 및 VPC별로 그룹화된 리소스를 확인하세요.
- [관측 가능성][2]: Datadog Agent가 설치된 위치와 호스트별로 활성화된 기능을 확인하세요.
- [Security][3]: 아키텍처의 보안 노출, 잘못된 구성 및 취약점을 식별하세요.
- [Cloud Cost Management (CCM)][4]: 리소스에 직접 표시되는 비용 권장 사항을 통해 비용 절감 기회를 발견하세요.
- [모니터][5] (미리 보기): 리소스 및 서비스의 모니터 상태를 확인하고 Bits Investigation으로 경고 모니터를 조사하세요.
- [APM][6]: 다이어그램에서 클라우드 리소스 간의 분산 APM 추적을 시각화하세요(AWS 전용, 미리 보기).
- [로그][7]: 다이어그램에서 클라우드 리소스의 로그를 확인하고 검색하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/datadog_cloudcraft/overlays/infrastructure/
[2]: /ko/datadog_cloudcraft/overlays/observability/
[3]: /ko/datadog_cloudcraft/overlays/security/
[4]: /ko/datadog_cloudcraft/overlays/ccm/
[5]: /ko/datadog_cloudcraft/overlays/monitors/
[6]: /ko/datadog_cloudcraft/overlays/apm/
[7]: /ko/datadog_cloudcraft/overlays/logs/
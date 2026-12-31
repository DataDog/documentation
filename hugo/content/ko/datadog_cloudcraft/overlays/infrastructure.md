---
description: Cloudcraft의 Infrastructure 오버레이를 사용하여 아키텍처 다이어그램 작성 및 문제 해결을 위해 공급자별
  계층 구조로 그룹화된 리소스를 확인하세요.
further_reading:
- link: /datadog_cloudcraft/overlays/observability/
  tag: 설명서
  text: Agent 오버레이
- link: /datadog_cloudcraft/overlays/security/
  tag: 설명서
  text: 보안 오버레이
- link: /datadog_cloudcraft/overlays/ccm/
  tag: 설명서
  text: Cloud Cost Management 오버레이
title: Infrastructure
---
## 개요 {#overview}

Infrastructure 오버레이는 리소스를 공급자별 계층 구조로 그룹화하여 클라우드 환경에 대한 광범위한 개요를 제공합니다. 이는 Cloudcraft 다이어그램을 열 때의 기본 보기입니다.

{{< img src="datadog_cloudcraft/infra_overlay_6.png" alt="Cloudcraft의 Infrastructure 오버레이" style="width:100%;" >}}

## 사용 사례 {#use-cases}

Infrastructure 오버레이는 다음 작업에 이상적입니다.

- 문서 또는 프레젠테이션을 위한 아키텍처 다이어그램 생성
- 연결성 및 리소스 관계 문제 해결
- 상위 수준 아키텍처 검토 수행
- 팀 구성원에게 클라우드 환경 온보딩

## 리소스 그룹화 {#resource-grouping}

리소스는 공급자별 계층 구조로 그룹화됩니다. 다이어그램 하단의 **Full Map Controls**에 있는 **Group by** 컨트롤을 사용하여 그룹화를 사용자 지정합니다.

## 리소스와 상호 작용 {#interact-with-resources}

리소스를 클릭하여 미니 패널을 연 다음 **View Full Details**를 클릭하여 다음을 포함한 추가 세부 정보가 있는 측면 패널을 엽니다.

- 리소스 유형 및 이름
- 연결된 태그
- 관련 Datadog 뷰에 대한 링크

## 제외된 구성 요소 {#excluded-components}

시각적 혼란을 줄이고 아키텍처에서 가장 중요한 부분을 강조하기 위해 Infrastructure 오버레이는 기본적으로 특정 구성 요소를 제외합니다.

**AWS**
- EBS 볼륨
- NAT 게이트웨이
- 트랜짓 게이트웨이

**GCP**
- 컴퓨트 디스크
- GKE 크론잡
- GKE 데몬셋
- GKE 배포
- GKE 작업
- GKE 포드
- GKE StatefulSet

이 구성 요소들은 여전히 인프라의 일부이지만, 다이어그램이 핵심 리소스에 집중하도록 숨겨져 있습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}
---
description: 업그레이드 지침을 통해 팀의 업그레이드 수행 방식을 Bits Maintenance에 알려주고, Bits Maintenance가
  답변을 바탕으로 기록한 메모리를 관리하세요.
further_reading:
- link: /bits_ai/bits_maintenance/
  tag: 설명서
  text: Bits Maintenance
- link: /bits_ai/bits_maintenance/setup/
  tag: 설명서
  text: Bits Maintenance 설정
- link: /bits_ai/bits_maintenance/campaigns_plans/
  tag: 설명서
  text: Bits Maintenance 캠페인 및 계획
- link: /containers/monitoring/
  tag: 설명서
  text: Container Monitoring
title: 업그레이드 지침 및 메모리
---
{{< callout url="https://www.datadoghq.com/product-preview/bits-maintenance/" btn_hidden="false" header="미리 보기에 참여하세요!" >}}
Bits Maintenance는 미리 보기 상태입니다. 액세스를 요청하려면 이 양식을 사용하세요.
{{< /callout >}}

업그레이드 지침과 메모리를 사용하여 팀의 작업 방식을 [Bits Maintenance][1]에 교육하세요. Bits는 팀을 위한 [캠페인 및 계획][2]을 개발할 때 이 정보를 사용합니다.

## 업그레이드 지침 {#upgrade-instructions}

누가 무엇을 수행하는지, 어떤 순서로 수행하는지, 어떤 리포지토리나 워크플로를 사용해야 하는지 등 팀이 업그레이드를 수행하는 방법을 Bits Maintenance에 교육하기 위해 업그레이드 지침을 제공하세요.

Bits Maintenance에는 기본 업그레이드 지침이 있으며, 이를 사용자가 제공한 지침과 결합하여 업그레이드 캠페인을 구축합니다. {{< ui >}}Bits Maintenance{{< /ui>}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Upgrade Instructions{{< /ui >}} > {{< ui >}}View Default Instructions{{< /ui >}}에서 기본 지침을 확인하세요.

### 업그레이드 지침 추가 {#add-upgrade-instructions}

업그레이드 지침을 추가하려면 다음 단계를 따릅니다.
1. {{< ui >}}Bits Maintenance{{< /ui>}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Upgrade Instructions{{< /ui >}}로 이동하세요.
1. {{< ui >}}Create Instructions{{< /ui>}}를 클릭합니다.
1. 다음 필드를 입력합니다.
    - {{< ui >}}Instructions name{{< /ui>}}: 이 업그레이드 지침에 대한 식별자를 입력합니다.
    - {{< ui >}}Match upgrades by tags (optional){{< /ui>}}: 이 업그레이드 지침이 적용될 클러스터, 프로젝트, 네임스페이스 또는 환경의 범위를 지정하려면 하나 이상의 태그를 선택합니다. 모든 업그레이드에 적용하려면 비워 둡니다.
    - {{< ui >}}Your runbook{{< /ui>}}: 누가 무엇을 수행하는지, 어떤 순서로 수행하는지, 어떤 리포지토리나 워크플로를 사용해야 하는지 등 업그레이드 프로세스를 설명합니다.
1. {{< ui >}}Create Draft for Review{{< /ui >}}를 클릭합니다.
    - Bits Maintenance는 사용자가 입력한 지침을 계획 템플릿으로 구문 분석합니다.

{{< img src="bits_ai/maintenance/upgrade_instructions.png" alt="업그레이드 전 및 업그레이드 변경 사항과 병합 게이트 섹션으로 그룹화된 기본 제공 단계와 사용자 지정 단계를 보여주는 Platform Component Upgrades라는 업그레이드 지침 세트" style="width:100%;" >}}

## 메모리 {#memories}

Bits Maintenance는 계획을 빌드하거나 실행하는 동안 질문을 하기 위해 일시 중지할 수 있습니다. 응답할 때 {{< ui >}}Remember this answer{{< /ui >}}를 선택하면 Bits는 같은 질문에 다시 답하지 않아도 되도록 답변을 메모리로 기록합니다.

Bits가 수집한 메모리를 보거나 메모리를 삭제하려면 {{< ui >}}Bits Maintenance{{< /ui>}} > {{< ui >}}Settings{{< /ui>}} > {{< ui >}}Memories{{< /ui>}} 경로로 이동하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/bits_ai/bits_maintenance/
[2]: /ko/bits_ai/bits_maintenance/campaigns_plans/
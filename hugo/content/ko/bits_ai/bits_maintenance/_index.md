---
description: Bits Maintenance가 업그레이드를 평가하고 계획한 뒤 환경별로 차례로 배포하여 Kubernetes 클러스터의 소프트웨어를
  최신 상태로 유지하는 방법을 알아보세요.
further_reading:
- link: https://www.datadoghq.com/blog/bits-maintenance/
  tag: 블로그
  text: 인프라 패치 및 업그레이드를 위한 AI 팀원 Bits Maintenance 소개
- link: /bits_ai/bits_maintenance/setup/
  tag: 설명서
  text: Bits Maintenance 설정
- link: /bits_ai/bits_maintenance/campaigns_plans/
  tag: 설명서
  text: Bits Maintenance 캠페인 및 계획
- link: /bits_ai/bits_maintenance/instructions_memories/
  tag: 설명서
  text: Bits Maintenance 업그레이드 지침 및 기억 정보
- link: /containers/monitoring/
  tag: 설명서
  text: Container Monitoring
title: Bits Maintenance
---
{{< callout url="https://www.datadoghq.com/product-preview/bits-maintenance/" btn_hidden="false" header="미리 보기에 참여하세요!" >}}
Bits Maintenance는 미리 보기 버전입니다. 액세스를 요청하려면 이 양식을 사용하세요.
{{< /callout >}}

Bits Maintenance는 오픈 소스 소프트웨어(OSS) 및 벤더 제공 프로젝트를 포함하여 Kubernetes 클러스터에서 실행되는 소프트웨어를 최신 상태로 유지하도록 돕습니다. 프로젝트가 새 버전을 릴리스하면 Bits Maintenance는 변경 사항을 조사하고 해당 변경 사항이 환경에 미치는 영향을 파악합니다. 그런 다음 팀의 [지침][4]에 따라 업그레이드 [캠페인][2]을 생성하고 가드레일 내에서 실행합니다.

OSS 프로젝트는 CVE 수정이나 수명 종료 결정 등으로 인해 새로운 버전을 자주 릴리스합니다. 수동 업그레이드는 변경 사항 파악, 플릿에 적용되는 호환성 중단 변경 사항 확인, 구성 업데이트, 단계별 배포, 결과 검증이 필요해 느리고 위험할 수 있습니다. Bits Maintenance가 이 작업을 대신 처리합니다.

{{< img src="bits_ai/maintenance/overview.png" alt="Bits에 연결된 지원 대상 소프트웨어 프로젝트, 승인을 기다리는 캠페인, 개발 및 스테이징 클러스터에서 완료되고 프로덕션 환경에서 담당자의 승인을 기다리는 cert-manager 업그레이드를 보여주는 Bits Maintenance 랜딩 페이지" style="width:100%;" >}}

시작하려면 [Bits Maintenance 설정][6]을 참조하세요.

## 지원되는 OSS 프로젝트 {#supported-oss-projects}

Bits Maintenance는 Redis, cert-manager, Argo CD 등을 포함한 특정 OSS Kubernetes 프로젝트 세트를 지원합니다. 지원되는 프로젝트 전체 목록은 [{{< ui >}}Bits Maintenance{{< /ui >}} > {{< ui >}}Coverage{{< /ui >}}][5]에서 확인하세요. 프로젝트에 대한 지원을 요청하려면 {{< ui >}}Coverage{{< /ui >}} 페이지에서 프로젝트를 검색한 다음 {{< ui >}}Request Project Coverage{{< /ui >}}을 클릭하세요.

Bits는 지원되는 각 프로젝트를 모니터링합니다. 각 릴리스에 대해 소스 코드, 릴리스 노트, 문서 및 Helm 차트를 수집하고 분석합니다. 이 지식과 클러스터 데이터를 바탕으로 Bits는 새로운 소프트웨어 릴리스가 사용자의 클러스터에 미치는 영향을 구체적으로 평가할 수 있습니다.

일부 프로젝트는 실험 단계에 있으며, 이는 Datadog이 해당 프로젝트의 데이터 품질과 업그레이드 신뢰성을 평가하고 있음을 의미합니다. 실험 단계의 프로젝트는 프로젝트 이름 옆에 플라스크 아이콘으로 표시됩니다. 실험 단계의 프로젝트도 평소와 같은 검토 및 승인 절차를 거쳐 사용할 수 있습니다.

## Bits Maintenance 작업 방법 {#ways-to-work-with-bits-maintenance}

Bits Maintenance를 다음과 같은 방법으로 활용할 수 있습니다.
- Datadog 웹 애플리케이션
- Bits Maintenance 도구와 스킬을 갖춘 [Datadog MCP Server][3] 사용
- [Bits Chat][1] 및 Slack(`@Datadog` 사용)을 통한 이용

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/bits_ai/bits_chat/
[2]: /ko/bits_ai/bits_maintenance/campaigns_plans/
[3]: /ko/mcp_server/
[4]: /ko/bits_ai/bits_maintenance/instructions_memories/#upgrade-instructions
[5]: https://app.datadoghq.com/bits-ai/maintenance/coverage
[6]: /ko/bits_ai/bits_maintenance/setup/
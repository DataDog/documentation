---
aliases:
- /ko/bits_ai/bits_ai_security_analyst
description: Bits Security Analyst가 Cloud SIEM 신호를 자율적으로 조사하고 대응을 돕는 방법을 알아보세요.
further_reading:
- link: https://www.datadoghq.com/blog/bits-ai-security-analyst/
  tag: Blog
  text: Bits AI Security Analyst로 Cloud SIEM 조사 자동화
- link: https://www.datadoghq.com/blog/cloud-siem-whats-new-rsa-2026
  tag: Blog
  text: 'Cloud SIEM의 새로운 기능: AI 기반 조사, 향상된 위협 인텔리전스, 확장 가능한 보안 운영'
- link: https://www.datadoghq.com/blog/cloud-security-investigation-ai/
  tag: Blog
  text: Bits Security Analyst를 사용하여 클라우드 자격 증명 침해를 조사하는 방법
- link: https://www.datadoghq.com/blog/datadog-google-cloud-ai-stack/
  tag: Blog
  text: Datadog을 통한 Google Cloud AI 스택 평가, 최적화 및 보안 강화하기
title: Bits Security Analyst
---
## Overview {#overview}

Bits Security Analyst는 Cloud SIEM 신호를 전체적으로 조사하는 자율형 AI 에이전트입니다. 보안 신호와 로그를 쿼리하고 데이터 기반 추론을 사용하여 각 신호에 대한 판정을 제안합니다. 결론에 도달하면 노이즈가 많은 규칙 조정부터 완화 작업 실행까지 대응 방법을 제안합니다. Bits Security Analyst는 수작업을 줄이고 분석가의 피로도를 낮춰 보안 운영을 원활하게 하고 효율성을 높입니다.

{{< img src="bits_ai/bits_security_analyst_signals_explorer_01.png" alt="Bits Security Analyst 탭의 Cloud SIEM 신호 탐색기" style="width:100%;" >}}

### 주요 기능 {#key-capabilities}

- **자율 조사**: Bits Security Analyst에 대해 탐지 규칙이 활성화되면, Bits는 해당 규칙이 생성하는 모든 적격 신호를 조사하고 판정의 근거와 함께 신호를 Benign, Suspicious 또는 Malicious로 표시합니다.
- **조직 컨텍스트**: 지식 소스를 통해 Bits는 조직의 환경과 정책, 팀이 특정 상황을 처리하는 방법을 학습합니다.
- **사용자 아웃리치**: Bits는 신호와 관련된 사용자에게 메시지를 보내 활동을 수행했는지 확인하고 그 답변을 증거로 사용할 수 있습니다.
- **대응**: Bits는 규칙 조정 및 조사에서 실행할 수 있는 완화 작업을 포함하여 각 조사에 대한 다음 단계를 제안합니다.
- **프로그래밍 방식 액세스**: API를 통해 또는 Datadog MCP Server에 연결된 AI 에이전트에서 조사 결과를 가져오세요.

## 시작하기 {#get-started}

1. [사전 요구 사항](#prerequisites)을 확인하세요.
2. [Bits Security Analyst 설정][1]을 마치고 조사할 규칙을 선택하세요.
3. CrowdStrike 또는 SentinelOne과 같이 자격 증명이 필요한 로그 소스에 대한 [자격 증명][2]을 추가하세요.
4. 조사에 조직의 상황이 반영되도록 [지식 소스][3]를 추가하세요.

### 전제 조건 {#prerequisites}

- 조직에서 Cloud SIEM의 레거시가 아닌 버전을 사용하고 있어야 합니다. 도움이 필요하면 [Datadog 지원팀][4]에 문의하세요.
- Bits Security Analyst를 설정하려면 **Bits Security Analyst Config Write** [권한][5]이 필요합니다.

## 기능 {#features}

{{< whatsnext desc="Bits Security Analyst 사용 방법을 알아보세요." >}}
  {{< nextlink href="/bits_ai/bits_security_analyst/configure" >}}<u>Bits Security Analyst 설정</u>: Bits를 활성화하고, 규칙을 선택하고, 타사 소스를 연결하고, 사용자 아웃리치를 구성하세요.{{< /nextlink >}}
  {{< nextlink href="/bits_ai/bits_security_analyst/investigate_signals" >}}<u>Bits Security Analyst로 조사</u>: 조사, 판정, 증거, 사용자 아웃리치 및 알림을 검토하세요.{{< /nextlink >}}
  {{< nextlink href="/bits_ai/bits_security_analyst/knowledge_sources" >}}<u>지식 소스</u>: Bits에 조직 컨텍스트, 상황별 컨텍스트 및 기술을 제공하세요.{{< /nextlink >}}
  {{< nextlink href="/bits_ai/bits_security_analyst/respond" >}}<u>Bits Security Analyst로 대응</u>: 노이즈가 많은 규칙을 조정하고, 완화 작업을 실행하고, 사용자 지정 완화 워크플로를 사용하세요.{{< /nextlink >}}
  {{< nextlink href="/bits_ai/bits_security_analyst/mcp_api" >}}<u>API 및 MCP</u>: 프로그래밍 방식으로 조사에 액세스하세요.{{< /nextlink >}}
{{< /whatsnext >}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/bits_ai/bits_security_analyst/configure#enable-bits-security-analyst
[2]: /ko/bits_ai/bits_security_analyst/configure#connect-third-party-sources
[3]: /ko/bits_ai/bits_security_analyst/knowledge_sources
[4]: /ko/help
[5]: /ko/account_management/rbac/permissions#cloud-security-platform
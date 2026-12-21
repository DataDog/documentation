---
aliases:
- /ko/llm_observability/configure/ai_gateway/
description: Datadog AI Gateway를 통해 LLM 요청을 라우팅하여 모델 액세스, 라우팅 및 비용을 제어하고 Agent Observability에서
  요청을 관찰하세요.
further_reading:
- link: /llm_observability/
  tag: 설명서
  text: Agent Observability
- link: /account_management/personal-access-tokens/
  tag: 설명서
  text: 개인 액세스 토큰
- link: /account_management/org_settings/service_accounts/
  tag: 설명서
  text: 서비스 계정
- link: /ai_gateway/getting_started/
  tag: 설명서
  text: AI Gateway 시작
- link: https://www.datadoghq.com/blog/govern-access-datadog-ai-gateway/
  tag: 블로그
  text: Datadog AI Gateway를 통한 LLM 트래픽 관리 및 비용 제어
title: AI Gateway
---
{{< callout url="#" btn_hidden="true" header="미리 보기" >}}
AI Gateway는 현재 미리 보기 상태입니다.
{{< /callout >}}

Datadog의 AI Gateway를 사용하면 에이전트 및 애플리케이션 트래픽을 단일 엔드포인트로 라우팅하여 조직이 대규모 언어 모델(LLM)을 사용하는 방식을 관리할 수 있습니다. 모든 요청이 하나의 제어 지점을 통과하므로 다음을 수행할 수 있습니다.

- 하나의 엔드포인트와 하나의 Datadog 자격 증명 세트를 통해 여러 공급자의 모델 호출
- 호출자에게 [라우팅 규칙](/ai_gateway/routing/) 및 순차적 대체 기능을 갖춘 안정적인 모델 식별자 제공
- [액세스 정책](/ai_gateway/access_control/)을 사용하여 각 모델을 사용할 수 있는 팀, 사용자 및 서비스 계정 제어
- [구독 공급자](/ai_gateway/providers/#use-subscription-providers)를 사용하여 Claude Code 및 Codex 사용량을 각 사용자의 Claude 또는 ChatGPT 구독으로 청구
- [예산](/ai_gateway/spend_controls/#set-budgets)으로 비용을 추적하고 제한
- [속도 제한](/ai_gateway/spend_controls/#set-rate-limits)으로 분당 요청, 토큰 및 비용 제한
- AI Guard로 구동되는 [가드레일](/ai_gateway/security/#apply-guardrails)을 사용하여 프롬프트와 응답 평가
- Agent Observability의 스팬을 사용하여 요청 조사

## 시작하기 {#get-started}

[첫 번째 요청](/ai_gateway/getting_started/)을 AI Gateway를 통해 보내고 Agent Observability에서 확인하세요.

## 구성 가이드 {#configuration-guides}

| 작업 | 가이드 |
|---|---|
| 공급자 계정 연결 및 모델 검색 | [공급자 연결](/ai_gateway/providers/) |
| 요청 인증 및 요청 형식, 엔드포인트, 모델 식별자 선택 | [요청 보내기](/ai_gateway/requests/) |
| 코딩 에이전트의 Trajectory 연결 또는 클라이언트 및 SDK 구성 | [애플리케이션 연결](/ai_gateway/applications/) |
| 모델 별칭 생성, 세션별 트래픽 분할, 작업별 라우팅 및 대체 경로 추가 | [요청 라우팅](/ai_gateway/routing/) |
| 모델 및 라우팅 규칙에 대한 액세스 권한 부여 | [모델 액세스 제어](/ai_gateway/access_control/) |
| 예산 및 속도 제한 설정 | [지출 및 사용량 제어](/ai_gateway/spend_controls/) |
| 가드레일 적용 및 기록된 프롬프트와 응답 콘텐츠 제어 | [Security 및 데이터 캡처](/ai_gateway/security/) |
| 사용량 검토 및 요청 검사 | [AI Gateway 활동 관찰](/ai_gateway/observability/) |
| 게이트웨이 계획 및 운영 | [모범 사례](/ai_gateway/best_practices/) |
| 실패했거나 누락된 요청 진단 | [문제 해결](/ai_gateway/troubleshooting/) |

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}
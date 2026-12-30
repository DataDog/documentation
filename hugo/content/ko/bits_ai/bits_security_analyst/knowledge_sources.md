---
description: Bits Security Analyst에게 조직, 특정 상황, 팀의 조사 처리 방식에 대한 컨텍스트를 제공하세요.
further_reading:
- link: /bits_ai/bits_security_analyst/investigate_signals
  tag: Documentation
  text: Bits Security Analyst를 통한 조사
title: Bits Security Analyst 지식 소스
---
## Overview {#overview}

지식 소스는 Bits Security Analyst에게 권한 부여 규칙, 정책, 환경 및 팀이 따르는 절차와 같이 로그에서 추론할 수 없는 컨텍스트를 제공합니다. Bits는 조사 중에 이 컨텍스트를 적용하므로, Bits의 판단 결과에 조직의 업무 방식이 반영됩니다.

## 지식 소스 추가 {#add-knowledge-sources}

지식 소스를 관리하려면 **Security** > **Settings** > **Bits Security Analyst** > [**Knowledge Sources**][1]로 이동합니다. 일반 조직 컨텍스트와 상황별 컨텍스트는 **Context** 탭에 있고, 스킬은 **Skills** 탭에 있습니다.

### 지식 유형 {#types-of-knowledge}

| 유형 | 적용 대상 | 용도 | 예시 |
| ---- | ---------- | ---------- | ------- |
| [일반 조직 컨텍스트(bits.md)](#general-org-context-bitsmd) | 모든 조사 | 조직에 관한 지속적인 사실과 규칙 | 'Datadog은 뉴욕과 파리에 사무실을 둔 SaaS 관측 가능성 및 보안 기업입니다. 엔지니어는 기업 VPN을 통해 프로덕션 환경에 액세스합니다.' |
| [상황별 컨텍스트](#situational-context) | 해당 사실이 관련된 조사 | 구체적이고 종종 일시적인 사실 | '레드 팀이 3월 31일까지 스테이징 AWS 계정에 대해 모의 침투 테스트를 수행 중입니다.' |
| [스킬](#skills) |  절차가 관련된 조사(선택적으로 신호 태그로 제한됨) | 팀이 특정 유형의 신호를 조사하는 방식 | 보고된 피싱 이메일의 우선순위를 판단하는 팀의 절차. |

### 일반 조직 컨텍스트(bits.md) {#general-org-context-bitsmd}

일반 조직 컨텍스트는 Bits가 모든 조사에 적용하는 조직 수준의 지침입니다. 일반 조직 컨텍스트는 최대 10,000자까지 입력할 수 있습니다. SOPs 또는 플레이북의 조사 단계를 추가하다가 글자 수 제한에 가까워지면 대신 [스킬](#skills)로 추가합니다.

1. [**Knowledge Sources**][1] 페이지에서 **Context** 탭으로 이동하여 **General Org Context (Bits.md)**를 찾습니다.
1. **Edit**을 클릭하여 필드를 편집할 수 있도록 설정한 다음 변경합니다.
1. **Save**를 클릭합니다.

### 상황별 컨텍스트 {#situational-context}

상황별 컨텍스트는 Bits가 특정 상황에서 적용하는 조사별 사실입니다. 각 항목은 최대 1,000자까지 가능합니다.

1. [**Knowledge Sources**][1] 페이지에서 **Context** 탭으로 이동한 다음 **Create Context Entry**를 클릭합니다. 열리는 창에 다음 정보를 입력합니다.
   - **Title**: 항목의 간략한 제목입니다.
   - **Context description**: Bits가 고려해야 할 정보입니다.
   - **Status**: 이 컨텍스트를 활성화할지, 활성화하지 않은 상태로 저장할지 선택합니다.
   - **Expiration date** (선택 사항): Bits가 이 컨텍스트를 더 이상 고려하지 않게 될 날짜입니다.
1. **Create Entry**를 클릭합니다.

### 스킬 {#skills}

스킬은 분석가가 이미 따르고 있는 표준 운영 절차(SOP) 및 플레이북과 같이 팀이 신호 유형을 조사하는 방법을 Bits에 알려줍니다. Bits는 조사 중에 관련 스킬을 고려하여 무엇을 확인할지 결정합니다. 각 스킬은 최대 30,000자까지 가능합니다.

#### 스킬 추가 {#add-a-skill}

1. [**Knowledge Sources**][1] 페이지에서 **Skills** 탭으로 이동한 다음 **New Skill**을 클릭합니다.
1. 다음 항목을 입력합니다.
   - **Name**: 스킬의 간략한 이름입니다.
   - **Procedure**: 이 유형의 신호를 조사하는 방법입니다. 텍스트 상자에 붙여넣거나 파일에서 가져올 수 있습니다.
1. (선택 사항) **Signal tags** 아래에서 키와 값으로 구성된 태그를 추가하여 Bits가 이 스킬을 고려할 수 있는 경우를 제한합니다. **Key**를 선택하고 **Value**을 선택한 다음 **Add Tag**를 클릭합니다. 예를 들어, `source:cloudtrail`는 스킬을 CloudTrail 신호로 제한합니다.
   - 키의 모든 값과 일치시키는 값은 `*`입니다.
   - 최대 20개의 태그를 추가할 수 있습니다.
   - 태그가 없으면 Bits는 모든 신호에 대해 스킬을 고려할 수 있습니다.
1. **Add Skill**을 클릭합니다.

**Import File**은 Markdown, PDF 또는 DOCX 파일을 지원합니다.

스킬을 삭제하지 않고 끄려면 **Enabled** 열의 토글을 사용합니다. 스킬 이름이나 태그로 표를 검색할 수 있습니다.

## Bits의 조사 중 지식 사용 시점 {#view-when-bits-uses-knowledge-in-an-investigation}

Bits가 조사에 상황별 컨텍스트나 스킬을 적용하면, 해당 항목은 조사의 **Investigative steps** 상단에 있는 **Organization context** 섹션에 나타납니다.

항목에서 **See Details**를 클릭하면 항목의 내용, 마지막 편집자와 편집 시각, 다음 링크를 확인할 수 있습니다.

- **Edit Context Entry**: 조사에서 직접 항목을 업데이트합니다.
- **View in Knowledge Sources**: 새 탭에서 Knowledge Sources 페이지를 엽니다.

{{< img src="bits_ai/bits_security_analyst_knowledge_applied.png" alt="조사의 Organization context 섹션으로, 조사 중에 적용된 상황별 컨텍스트 항목 하나와 스킬 세 개가 나열되어 있습니다." style="width:100%;" >}}

Bits가 결론을 내리는 데 의존하는 지식은 조사의 **Conclusion**에 핵심 증거로도 나타납니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/security/configuration/bits-ai-security-analyst/knowledge-sources
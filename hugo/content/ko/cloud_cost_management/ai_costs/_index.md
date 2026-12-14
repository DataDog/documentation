---
description: 전체 공급자에 걸친 AI 지출을 통합적으로 파악하고, 비용 데이터를 정규화하며, 사용자 및 팀의 사용량을 추적하세요.
further_reading:
- link: /cloud_cost_management/
  tag: 설명서
  text: Cloud Cost Management
- link: /cloud_cost_management/setup/saas_costs
  tag: 설명서
  text: SaaS 및 AI 비용
- link: /cloud_cost_management/allocation/custom_allocation_rules
  tag: 설명서
  text: 사용자 지정 할당 규칙
- link: /cloud_cost_management/ai_costs/ai_gateway_allocation
  tag: 설명서
  text: AI Gateway 할당
- link: /cloud_cost_management/allocation/tag_pipelines
  tag: 설명서
  text: Tag Pipelines
- link: /cloud_cost_management/reporting
  tag: 설명서
  text: 보고
- link: /cloud_cost_management/cost_changes/monitors
  tag: 설명서
  text: Cloud Cost Monitors
- link: /cloud_cost_management/planning/budgets
  tag: 문서
  text: 예산
- link: /cloud_cost_management/planning/forecasting
  tag: 설명서
  text: 예측
- link: https://www.datadoghq.com/blog/cloud-cost-management-ai-costs/
  tag: 블로그
  text: Datadog Cloud Cost Management를 사용하여 공급자별 AI 비용 귀속하기
- link: https://www.datadoghq.com/blog/making-agentic-token-costs-visible-in-production/
  tag: 블로그
  text: 프로덕션 환경에서 에이전트형 토큰 비용 가시화하기
- link: https://www.datadoghq.com/blog/cloud-cost-skill-bits-chat/
  tag: 블로그
  text: Bits Chat의 Cloud Cost 스킬을 사용하여 비용 관련 질문을 더 빠르게 해결하기
- link: https://www.datadoghq.com/blog/how-datadog-saves-money-by-optimizing-ai-usage/
  tag: 블로그
  text: Datadog이 AI 사용을 최적화하여 매달 100만 달러 이상을 절감하는 방법
- link: https://www.datadoghq.com/blog/federal-agencies-ai-spend-cloud-cost-management/
  tag: 블로그
  text: '1달러 AI 시대를 넘어: 연방 기관이 FY27 갱신을 위한 근거를 마련하는 방법'
- link: https://www.datadoghq.com/blog/cursor-cloud-cost-management/
  tag: 블로그
  text: Datadog Cloud Cost Management로 Cursor 비용 관리하기
- link: https://www.datadoghq.com/blog/control-ai-costs-evaluate-ai-roi/
  tag: 블로그
  text: Datadog Cloud Cost Management을 통한 AI 비용 제어 및 AI ROI 평가
title: AI 비용
---
## 개요 {#overview}

Cloud Cost Management의 AI 비용은 FinOps 및 엔지니어링 팀에 Amazon Bedrock, Amazon SageMaker, Anthropic, Azure Foundry, ChatGPT Enterprise, Databricks Mosaic AI, GitHub Copilot, Google Gemini, Grok Build, Kiro, OpenAI, Snowflake AI 및 Vertex AI를 포함한 공급자 전반의 AI 지출을 분석할 수 있는 통합된 공간을 제공합니다. 기존 클라우드 인프라 비용과 함께 총 AI 지출을 조회하고, 정규화된 태그로 비용을 분석하며, 비용 이상 징후를 추적하고, 최적화 기회를 식별하며, 사용량을 발생시킨 특정 사용자 및 API 키에 사용량을 귀속시킬 수 있습니다.

## 전제 조건 {#prerequisites}

AI 비용을 사용하려면 [Cloud Cost Management][1]에서 다음 지원 공급자 중 하나 이상을 설정해야 합니다.

| AI 공급자 | 설정 방법 |
|---|---|
| Amazon Bedrock | [AWS 통합][2] |
| Amazon SageMaker | [AWS 통합][2] |
| Anthropic (Enterprise 및 Platform) | [SaaS 통합][3] |
| Azure Foundry (Models 및 Tools) | [Azure 통합][18] |
| ChatGPT Enterprise | [SaaS 통합][22] |
| Google Gemini  | [Google Cloud 통합][4] |
| Kiro | [AWS 통합][2] |
| OpenAI (Platform 전용)     | [SaaS 통합][5] |
| Vertex AI  | [Google Cloud 통합][4] |
| GitHub Copilot | [GitHub Copilot][15] |
| Grok Build | [Grok Build][16] |
| Databricks Mosaic AI     | [SaaS 통합][19] |
| Snowflake AI | [SaaS 통합][21] |

## AI Cost Summary {#ai-cost-summary}

AI 공급자를 연결한 후, [**Cloud Cost** > **Summarize** > **AI**][6]로 이동하여 AI Cost Summary 페이지를 조회합니다.

{{< img src="cloud_cost/ai_costs/ccm-ai-costs-overview.png" alt="AI Cost Summary 대시보드는 한 달 동안의 일일 지출 추세, 주요 지출 요인 목록 및 이상 징후 그래프를 보여줍니다." responsive="true" style="width:100%; background:none; border:none; box-shadow:none;">}}

AI Cost Summary 페이지에서는 다음과 같은 내용을 확인할 수 있습니다.

- **총 AI 비용**: 선택한 기간 동안 집계된 AI 비용 및 비용 변화.
- **일일 AI 비용**: 선택한 기간 동안 선택된 공급자의 일일 비용 추세. 그래프에 표시할 공급자를 선택하려면 **Filter to** 드롭다운을 사용하세요.
- **주요 비용 요인**: 가장 많은 지출을 발생시키는 모델, 프로젝트, 서비스 및 사용자.
- **활성 AI 비용 이상 징후**: 연결된 모든 공급자에서 발생한 비용 [이상][7]을 선제적으로 표시합니다. 이상 징후를 선택하면 세부 정보 및 추가 작업 옵션이 포함된 사이드 패널이 열립니다.
- **AI 비용 권장 사항**: 연결된 모든 공급자의 비용 [권장 사항][17] 및 최적화 기회가 표시됩니다. 권장 사항을 선택하면 세부 정보 및 추가 작업 옵션이 포함된 사이드 패널이 열립니다.
- **AI 비용 대시보드**: 각각의 지원되는 공급자에 대한 기본 제공 대시보드 템플릿으로, 비용 데이터와 토큰 소비, 모델 분포 및 사용자 분석과 같은 사용 신호를 통합하여 제공합니다.

## 정규화된 AI 태그 {#normalized-ai-tags}

지원되는 모든 공급자의 AI 비용 데이터는 일관된 태그 세트로 정규화됩니다. 이 태그를 사용하여 대시보드, [모니터][8], [예산][9], [예측][10] 및 기타 Datadog 도구에서 AI 지출을 필터링, 그룹화, 비교 및 계획하세요. [Cloud Cost Explorer][11]를 사용하여 공급자 간의 지출을 쿼리하고 비교하세요. 공급자별 로직을 작성할 필요는 없습니다.

다음 태그는 모든 지원 AI 공급자에서 사용할 수 있습니다.

| 태그&nbsp;이름&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; | 태그 설명 |
|---|---|
| `providername` | AI 공급자입니다. |
| `ai_vendor` | 비용이 속한 AI 공급자 및 플랜입니다(예: `amazon_bedrock`, `anthropic_enterprise` 또는 `anthropic_platform`). |
| `model` | AI 모델 식별자(예: `claude-opus-4-6`, `gpt-4.1`)입니다. |
| `model_name` | 사람이 읽을 수 있는 모델 이름(예: `Claude Opus 4.6`)입니다. |
| `token_direction` | 서비스 또는 애플리케이션 내에서 토큰이 소비(입력)되고 있는지 또는 생성(출력)되고 있는지 여부를 알려줍니다. |
| `token_category` | 소비된 토큰의 특정 범주입니다. 예를 들어, 입력 토큰, 출력 토큰 또는 캐싱 및 검색 작업과 관련된 토큰(예: `cached input`, `cache write`, `standard input`, `output`)이 포함됩니다. |
| `project` | AI 비용이 속한 프로젝트, 작업 공간 또는 환경입니다. |

## 출처별 AI 비용 귀속 {#attribute-ai-spend-to-sources}

각 공급자는 AI 비용을 발생시킨 사용자, API 키, 프로젝트 및 기타 소스에 비용을 귀속시키는 자체 태그를 보고합니다. Anthropic 및 OpenAI의 경우, Datadog은 구성이 필요 없는 [기본(OOTB) 할당 규칙][12]을 통해서도 태그를 추가합니다.

### 공급자별 태그 {#provider-specific-tags}

[정규화된 AI 태그](#normalized-ai-tags) 외에도 각 공급자는 자체 태그 세트를 보고합니다. AI 비용 요약 페이지는 이러한 태그를 사용하여 각 공급자의 비용을 세분화, 필터링 및 그룹화합니다. 레이블 열에는 AI 비용 요약 페이지에 표시되는 태그의 이름이 나옵니다.

{{< tabs >}}
{{% tab "Amazon Bedrock" %}}

| 태그 | 레이블 | 설명 |
|---|---|---|
| `model_name` | 모델 | 비용을 발생시킨 모델입니다. |
| `project` | 프로젝트 | 비용이 속한 프로젝트입니다. |
| `aws_iam_principal_user` | IAM 사용자 | 요청을 수행한 IAM 사용자입니다. |
| `aws_iam_principal_session_name` | IAM 세션 이름 | 요청을 수행한 IAM 역할 세션의 세션 이름입니다. |
| `aws_iam_principal_application_role` | IAM 애플리케이션 역할 | 요청을 수행하기 위해 애플리케이션이 맡은 IAM 역할입니다. |

IAM 주체 태그는 [AWS Cost and Usage Report (CUR 2.0)][101]에 IAM 주체 데이터가 포함된 경우에만 사용할 수 있습니다.

[101]: /ko/cloud_cost_management/setup/aws/?tab=cloudformation#configure-the-cost-and-usage-report-settings

{{% /tab %}}
{{% tab "Amazon SageMaker" %}}

| 태그 | 레이블 | 설명 |
|---|---|---|
| `sagemaker_resource_type` | 리소스 유형 | 비용을 발생시킨 SageMaker 리소스 유형입니다(예: `app`). |
| `sagemaker_resource_name` | 리소스 이름 | 비용을 발생시킨 SageMaker 리소스의 이름입니다. |
| `sagemaker_app_type` | 앱 유형 | SageMaker 앱의 유형입니다. `sagemaker_resource_type` 값이 `app`인 리소스에 대해서만 사용할 수 있습니다. |
| `sagemaker_app_name` | 앱 이름 | SageMaker 앱의 이름입니다. `sagemaker_resource_type` 값이 `app`인 리소스에 대해서만 사용할 수 있습니다. |
| `sagemaker_component` | 구성 요소 | 비용을 발생시킨 SageMaker 구성 요소입니다. |

{{% /tab %}}
{{% tab "Anthropic" %}}

Anthropic은 각 플랜에 대해 서로 다른 태그 세트를 보고합니다.

**Anthropic Enterprise**

| 태그 | 레이블 | 설명 |
|---|---|---|
| `model_name` | 모델 | 비용을 발생시킨 모델입니다. |
| `user_email` | 사용자 | 비용을 발생시킨 사용자의 이메일 주소입니다. |
| `product` | 제품 | 비용을 발생시킨 Anthropic 제품입니다(예: `claude_code`). |
| `context_window` | 컨텍스트 창 | 요청의 컨텍스트 창 크기 범위입니다(예: `tier_0-200k` 또는 `tier_200k-1m`). |
| `speed` | 속도 | 요청의 출력 속도 모드입니다. |

**Anthropic Platform**

| 태그 | 레이블 | 설명 |
|---|---|---|
| `model_name` | 모델 | 비용을 발생시킨 모델입니다. |
| `api_key_name` | API 키 이름 | 요청을 수행한 API 키의 이름입니다. |
| `workspace_name` | 작업 공간 | 비용이 속한 Anthropic 작업 공간입니다. |
| `context_window` | 컨텍스트 창 | 요청의 컨텍스트 창 크기 범위입니다(예: `tier_0-200k` 또는 `tier_200k-1m`). |
| `service_tier` | 서비스 계층 | 요청을 처리한 서비스 계층입니다(예: `Standard`). |
| `cost_type` | 비용 유형 | 청구 유형입니다(예: `tokens`). |

**추가 태그**

다음 Anthropic 태그는 AI 비용 요약 페이지에 표시되지 않지만, Cloud Cost Management 전반에서 필터링 및 그룹화에 사용할 수 있습니다.

| 태그 | 설명 |
|---|---|
| `api_key_id` | 요청을 수행한 API 키의 고유 식별자입니다. |
| `model` | 사용량 메트릭과의 일관성을 위해 제공되는 `model_id`의 별칭입니다. |
| `model_id` | 표준 Anthropic 모델 식별자입니다(예: `claude-opus-4-6`). |
| `org_id` | Anthropic 조직의 고유 식별자입니다. |
| `org_name` | 태그 정규화된 Anthropic 조직 이름 버전입니다. |
| `user_id` | 비용을 발생시킨 사용자의 고유 식별자입니다. |
| `user_name` | 비용을 발생시킨 사용자의 이름입니다. |
| `workspace_id` | Anthropic 작업 공간의 고유 식별자입니다. |

{{% /tab %}}
{{% tab "Azure Foundry" %}}

Azure Foundry 지출은 `Foundry Models` 미터 범주를 포함하는 Foundry Models와 기타 모든 AI 미터 범주를 포함하는 Foundry Tools로 나뉩니다.

**Azure Foundry Models**

| 태그 | 레이블 | 설명 |
|---|---|---|
| `model_name` | 모델 | 비용을 발생시킨 모델입니다. |
| `resourcegroupname` | 리소스 그룹 | 비용이 속한 Azure 리소스 그룹입니다. |
| `metercategory` | 범주 | 청구의 Azure 미터 범주입니다(예: `Foundry Models`). |
| `metersubcategory` | 하위 범주 | 청구의 Azure 미터 하위 범주입니다. |

**Azure Foundry Tools**

| 태그 | 레이블 | 설명 |
|---|---|---|
| `resourcegroupname` | 리소스 그룹 | 비용이 속한 Azure 리소스 그룹입니다. |
| `metercategory` | 범주 | 청구의 Azure 미터 범주입니다(예: `Foundry Tools` 또는 `Cognitive Services`). |
| `metersubcategory` | 하위 범주 | 청구의 Azure 미터 하위 범주입니다. |

{{% /tab %}}
{{% tab "ChatGPT Enterprise" %}}

ChatGPT Enterprise 비용은 추정치입니다.

OpenAI의 Costs API는 최종 청구 금액이 아닌, 크레딧 기반 사용량에 대한 추정 USD 금액을 포함하여 사용 비용을 보고합니다. 이러한 비용은 추정치이므로 Datadog이 Cloud Cost Management 요금을 청구할 때 기준으로 삼는 지출액에 포함되지 않습니다.

| 태그 | 레이블 | 설명 |
|---|---|---|
| `model_name` | 모델 | 비용을 발생시킨 모델입니다. |
| `user_email` | 사용자 | 비용을 발생시킨 사용자의 이메일 주소입니다. |
| `product` | 제품 | 비용을 발생시킨 ChatGPT 제품입니다(예: `ChatGPT`, `codex` 또는 `Work`). |
| `surface` | 사용 환경 | 활동이 발생한 ChatGPT 사용 환경입니다(예: `chatgpt`, `codex` 또는 `Workspace Agents`). |
| `agent_name` | Agent | 비용을 발생시킨 Workspace Agent의 이름입니다. Workspace Agent 사용량에 대해서만 사용할 수 있습니다. |
| `service_tier` | 서비스 계층 | 요청을 처리한 서비스 계층입니다(예: `standard` 또는 `codex_fast`). |
| `reasoning` | 추론 | 요청의 추론 수준입니다(예: `low`, `medium` 또는 `high`). |

**추가 태그**

다음 ChatGPT Enterprise 태그는 AI 비용 요약 페이지에 표시되지 않지만, Cloud Cost Management 전반에서 필터링 및 그룹화하는 데 사용할 수 있습니다.

| 태그 | 설명 |
|---|---|
| `agent_id` | 비용을 발생시킨 Workspace Agent의 고유 식별자입니다. |
| `billing_mode` | 사용량이 크레딧으로 책정되었는지 아니면 미국 달러로 직접 책정되었는지 여부입니다(`credits` 또는 `usd`). |
| `client` | 활동이 발생한 클라이언트(예: `web`, `desktop_app` 또는 `cli`)입니다. |
| `model` | OpenAI 모델 식별자(예: `gpt-5.6-sol`)입니다. |
| `organization_id` | OpenAI 조직의 고유 식별자입니다. |
| `sku` | 청구에 대한 ChatGPT 청구 SKU입니다. |
| `user_id` | 비용을 발생시킨 사용자의 고유 식별자입니다. |

{{% /tab %}}
{{% tab "Grok Build" %}}

| 태그 | 레이블 | 설명 |
|---|---|---|
| `model_name` | 모델 | 비용을 발생시킨 모델입니다. |
| `user_email` | 사용자 | 비용을 발생시킨 사용자의 이메일 주소입니다. |
| `max_mode` | Max Mode | 요청이 Grok Build의 Max Mode를 사용했는지 여부입니다. |
| `is_headless` | 헤드리스 모드 | 요청이 Grok Build 편집기 없이 헤드리스 모드에서 실행되었는지 여부입니다. |
| `billing_group` | 청구 그룹 | 사용자가 속한 Grok Build 청구 그룹입니다. |

{{% /tab %}}
{{% tab "Databricks Mosaic AI" %}}

| 태그 | 레이블 | 설명 |
|---|---|---|
| `billing_origin_product` | 청구 원본 제품 | 비용을 발생시킨 Databricks 제품(예: `MODEL_SERVING` 또는 `VECTOR_SEARCH`)입니다. |
| `model_name` | 모델 | 비용을 발생시킨 모델입니다. |
| `workspace_name` | 워크스페이스 | 비용이 속한 Databricks 워크스페이스입니다. |

{{% /tab %}}
{{% tab "Gemini" %}}

| 태그 | 레이블 | 설명 |
|---|---|---|
| `model_name` | 모델 | 비용을 발생시킨 모델입니다. |
| `project` | 프로젝트 | 비용이 속한 Google Cloud 프로젝트입니다. |

{{% /tab %}}
{{% tab "GitHub Copilot" %}}

| 태그 | 레이블 | 설명 |
|---|---|---|
| `model_name` | 모델 | 비용을 발생시킨 모델입니다. |
| `user_email` | 사용자 | 비용을 발생시킨 사용자의 이메일 주소입니다. |
| `copilot_user` | GitHub 사용자 | 비용을 발생시킨 사용자의 GitHub 사용자 이름입니다. |
| `organization_name` | 조직 | 비용이 속한 GitHub 조직입니다. |
| `repository_name` | 리포지토리 | 비용이 속한 GitHub 리포지토리입니다. |

`user_email` 및 `copilot_user` 태그는 GitHub Costs 통합이 GitHub 엔터프라이즈 계정에 연결된 경우에만 사용할 수 있습니다. 통합이 단일 GitHub 조직에 연결된 경우, Copilot 비용은 사용자별로 분류되지 않습니다. 자세한 내용은 [GitHub 설정 지침][101]을 참조하세요.

**추가 태그**

다음 GitHub Copilot 태그는 AI 비용 요약 페이지에 표시되지 않지만 Cloud Cost Management 전반에서 필터링 및 그룹화에 사용할 수 있습니다.

| 태그 | 설명 |
|---|---|
| `copilot_user_email` | GitHub가 보고하는 사용자의 이메일 주소 또는 SAML 싱글 사인온 ID입니다. |
| `copilot_user_email_source` | `copilot_user_email`의 이메일 주소 소스: 확인된 도메인 이메일의 경우 `verified_domain`, SAML 싱글 사인온 ID의 경우 `saml_name_id`입니다. |
| `copilot_user_name` | 비용을 발생시킨 사용자의 GitHub 표시 이름입니다. 사용자가 표시 이름을 설정한 경우에만 사용할 수 있습니다. |
| `model` | 모델 선택 모드(예: `Auto: Claude Opus 4.6`)를 포함하여 GitHub가 보고하는 Copilot 모델입니다. |

`user_email`은 `copilot_user_email`을 다른 AI 공급자가 사용하는 동일한 사용자 태그로 복사하며, `copilot_user_email`이 다른 형식의 SAML 싱글 사인온 ID가 아닌 이메일 주소인 경우에만 설정됩니다. `copilot_user_name`은 사용자의 표시 이름(예: `Jane Doe`)이고, `copilot_user`은 사용자의 GitHub 사용자 이름(예: `jdoe`)입니다.

[101]: /ko/cloud_cost_management/setup/saas_costs/?tab=github#setup

{{% /tab %}}
{{% tab "Kiro" %}}

| 태그 | 레이블 | 설명 |
|---|---|---|
| `user_email` | 사용자 | Kiro 구독을 보유한 IAM Identity Center 사용자의 이메일 주소입니다. |
| `plan` | 플랜 | Kiro 구독 플랜입니다. 구독 비용에만 설정됩니다. |

Kiro는 사용자별 구독 및 크레딧을 청구하므로 비용에 모델 또는 토큰 태그가 포함되지 않습니다.

**추가 태그**

다음 Kiro 태그는 AI 비용 요약 페이지에 표시되지 않지만 Cloud Cost Management 전반에서 필터링 및 그룹화에 사용할 수 있습니다.

| 태그 | 설명 |
|---|---|
| `user_id` | Kiro 구독을 보유한 사용자의 IAM Identity Center 사용자 ID입니다. |
| `user_name` | Kiro 구독을 보유한 사용자의 IAM Identity Center 사용자 이름입니다. |

`user_email` 및 `user_name` 태그를 사용하려면 IAM Identity Center 인스턴스를 호스팅하는 AWS 계정에 대해 [리소스 수집][102]을 활성화해야 합니다. 활성화하지 않으면 Kiro 비용은 `user_id`만 기준으로 분류됩니다.

[102]: /ko/integrations/amazon_web_services/#resource-collection

{{% /tab %}}
{{% tab "OpenAI" %}}

| 태그 | 레이블 | 설명 |
|---|---|---|
| `model_name` | 모델 | 비용을 발생시킨 모델입니다. |
| `user_email` | 사용자 | 비용을 발생시킨 사용자의 이메일 주소입니다. |
| `project` | 프로젝트 | 비용이 속한 OpenAI 프로젝트입니다. |
| `api_key_name` | API 키 이름 | 요청을 수행한 API 키의 이름입니다. |

**추가 태그**

다음 OpenAI 태그는 AI 비용 요약 페이지에 표시되지 않지만, Cloud Cost Management 전반에서 필터링 및 그룹화에 사용할 수 있습니다.

| 태그 | 설명 |
|---|---|
| `account_id` | OpenAI 계정의 고유 식별자입니다. |
| `account_name` | OpenAI 계정의 이름입니다. |
| `api_key_id` | 요청을 수행한 API 키의 고유 식별자입니다. |
| `batch` | 요청이 OpenAI Batch API를 사용했는지 여부입니다. |
| `endpoint` | 요청이 전송된 OpenAI API 엔드포인트입니다. |
| `model` | OpenAI 모델 식별자(예: `gpt-4.1`)입니다. |
| `org_id` | OpenAI 조직의 고유 식별자입니다. |
| `project_id` | OpenAI 프로젝트의 고유 식별자입니다. |
| `project_name` | OpenAI 프로젝트의 이름입니다. |
| `user_id` | 비용을 발생시킨 사용자의 고유 식별자입니다. |

{{% /tab %}}
{{% tab "Snowflake AI" %}}

| 태그 | 레이블 | 설명 |
|---|---|---|
| `account_name` | 계정 | 비용이 속한 Snowflake 계정입니다. |

{{% /tab %}}
{{% tab "Vertex AI" %}}

| 태그 | 레이블 | 설명 |
|---|---|---|
| `model_name` | 모델 | 비용을 발생시킨 모델입니다. |
| `project` | 프로젝트 | 비용이 속한 Google Cloud 프로젝트입니다. |

{{% /tab %}}
{{< /tabs >}}

### 태그를 팀에 매핑 {#map-tags-to-teams}

집계 보고를 위해 [Tag Pipelines][13]를 구성하여 공급자별 태그(예: `user_email`)를 팀, 서비스 또는 비즈니스 단위에 매핑합니다.

{{< img src="cloud_cost/ai_costs/ccm-tag-pipeline-ai-costs.png" alt="기존 참조 표를 통해 팀 값에 매핑된 user_email 값과 추가 태그 매핑 옵션이 표시된 Tag Pipelines Rule Setup 페이지." responsive="true" style="width:100%; background:none; border:none; box-shadow:none;">}}

매핑 후, 할당된 지출은 공급자별 대시보드 및 [비용 보고서][14]에 표시됩니다.

{{< img src="cloud_cost/ai_costs/ccm-anthropic-ai-cost-reporting.png" alt="공급자별 대시보드의 이미지입니다. 팀 및 모델 이름별로 귀속된 일일 공급자 비용이 누적 막대그래프로 표시되어 있고, 비용 귀속 요약 목록이 있습니다." responsive="true" style="width:100%; background:none; border:none; box-shadow:none;">}}

### 공유 AI 게이트웨이 비용 할당 {#allocate-shared-ai-gateway-spend}

팀이 공유 AI 게이트웨이를 통해 LLM 요청을 보내는 경우, 해당 비용을 요청을 보낸 팀, 사용자 또는 서비스별로 분할할 수 있습니다. 자세한 내용은 [AI Gateway Allocation][20]을 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/cloud_cost_management/
[2]: /ko/cloud_cost_management/setup/aws
[3]: /ko/cloud_cost_management/setup/saas_costs/?tab=anthropic#configure-your-saas-accounts
[4]: /ko/cloud_cost_management/setup/google_cloud
[5]: /ko/cloud_cost_management/setup/saas_costs/?tab=openai#configure-your-saas-accounts
[6]: https://app.datadoghq.com/cost/summarize/ai-costs
[7]: /ko/cloud_cost_management/cost_changes/anomalies/
[8]: /ko/cloud_cost_management/cost_changes/monitors
[9]: /ko/cloud_cost_management/planning/budgets
[10]: /ko/cloud_cost_management/planning/forecasting
[11]: https://app.datadoghq.com/cost/explorer
[12]: /ko/cloud_cost_management/allocation/custom_allocation_rules/?tab=even
[13]: /ko/cloud_cost_management/allocation/tag_pipelines
[14]: /ko/cloud_cost_management/reporting
[15]: /ko/cloud_cost_management/setup/saas_costs/?tab=github#configure-your-saas-accounts
[16]: /ko/cloud_cost_management/setup/saas_costs/?tab=grokbuild#configure-your-saas-accounts
[17]: /ko/cloud_cost_management/recommendations
[18]: /ko/cloud_cost_management/setup/azure/?tab=terraform
[19]: /ko/cloud_cost_management/setup/saas_costs/?tab=databricks#configure-your-saas-accounts
[20]: /ko/cloud_cost_management/ai_costs/ai_gateway_allocation
[21]: /ko/cloud_cost_management/setup/saas_costs/?tab=snowflake#configure-your-saas-accounts
[22]: /ko/cloud_cost_management/setup/saas_costs/?tab=chatgptenterprise#configure-your-saas-accounts
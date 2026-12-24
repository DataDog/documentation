---
description: 사용자 지정 LLM-as-a-judge 평가자를 실행하는 데 사용할 수 있는 LLM 공급자와 공급자 및 모델 선택 방법
further_reading:
- link: /llm_observability/investigate/evaluations/llm_as_a_judge_evaluations
  tag: 설명서
  text: 사용자 지정 LLM-as-a-judge 평가자 정보
- link: /llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/connect_to_account
  tag: 설명서
  text: LLM 공급자 계정 연결
- link: /llm_observability/improve/playground
  tag: 설명서
  text: Playground에서 프롬프트 테스트
title: LLM 공급자
---
## 개요 {#overview}

[사용자 지정 LLM-as-a-judge 평가자][1]는 Agent Observability에 연결한 LLM 공급자 계정의 모델에서 실행됩니다. Datadog은 사용자의 자격 증명으로 모델을 호출하므로 공급자가 평가 토큰에 대한 요금을 사용자에게 청구합니다. 연결된 계정은 [Playground][2]에서도 사용할 수 있습니다.

## 지원되는 공급자 {#supported-providers}

| 공급자        | 사용 가능한 모델                                                                                   | 출력 유형                    | 이미지 및 오디오 |
|-----------------|------------------------------------------------------------------------------------------------------|---------------------------------|------------------|
| OpenAI          | Chat Completions API를 지원하는 모델                                                         | 구조화됨; 키워드 검색(오디오용) | 이미지, 오디오 |
| Azure OpenAI    | 사용자의 Azure OpenAI 배포. 모델은 구조화된 출력을 지원해야 합니다.                             | 구조화됨                      | 아니요               |
| Anthropic       | Claude 모델                                                                                        | 구조화됨, 키워드 검색      | 이미지           |
| Amazon Bedrock  | AWS 계정에서 활성화된 모델(모델 이름 또는 추론 프로필 ARN 기준)                           | 구조화됨, 키워드 검색      | 아니요               |
| Vertex AI       | Google Cloud 프로젝트 및 위치에서 사용 가능한 모델                                           | 구조화됨                      | 아니요               |
| Baseten         | Baseten 모델 API에서 제공하는 모델. 전용 배포는 지원되지 않습니다.                        | 구조화됨, 키워드 검색      | 아니요               |
| Fireworks AI    | API 키로 호출할 수 있는 모든 모델(미세 조정된 모델 포함)                                         | 구조화됨, 키워드 검색      | 아니요               |
| Together AI     | API 키로 호출할 수 있는 모든 모델(미세 조정된 모델 포함)                                         | 구조화됨, 키워드 검색      | 아니요               |
| 사용자 지정 공급자 | AI 게이트웨이나 자체 호스팅 모델 서버와 같이 OpenAI API와 호환되는 모든 엔드포인트에서 제공하는 모델 | 구조화됨, 키워드 검색 | 아니요        |

모든 공급자는 JSON 출력의 [후처리][3]도 지원합니다. 각 출력 유형에 대한 자세한 내용은 [평가 출력 정의][4]를 참조하세요. 각 공급자가 지원하는 이미지 및 오디오 모델은 [이미지 및 오디오 평가자][5]를 참조하세요.

계정을 연결하려면 [LLM 공급자 계정 연결][6]을 참조하세요.

## 공급자 선택 {#choose-a-provider}

- **개발자가 제공하는 모델 직접 사용**: OpenAI 또는 Anthropic을 연결하세요.
- **애플리케이션이 이미 실행 중인 클라우드 계정 사용**: Azure OpenAI, Amazon Bedrock 또는 Vertex AI를 연결하여 해당 모델, 리전 및 할당량을 사용하세요.
- **오픈 웨이트 또는 미세 조정된 모델 사용**: Baseten, Fireworks AI 또는 Together AI를 연결하여 DeepSeek, Qwen, GLM 또는 Llama와 같은 모델을 사용하세요. Fireworks AI 및 Together AI는 사용자가 미세 조정한 모델도 제공합니다.
- **자체 엔드포인트 사용**: 사용자 지정 공급자를 연결하여 AI 게이트웨이나 직접 호스팅하는 모델을 통해 평가를 라우팅하세요. 사용자 지정 공급자는 API 키 또는 ID 공급자의 OAuth 2.0 액세스 토큰으로 인증할 수 있습니다.

## 모델 선택 {#select-the-model}

[평가자 생성][7] 시 {{< ui >}}Account{{< /ui >}} 선택 후 {{< ui >}}Model{{< /ui >}} 선택하세요. 일부 공급자는 추가 입력이 필요합니다:

- **Amazon Bedrock**: 계정이 구성된 리전을 선택하세요. 그런 다음 모델 이름을 선택하거나 추론 프로필 ARN을 제공하세요.
- **Vertex AI**: 프로젝트와 위치를 선택하세요. 위치 옵션에 대한 자세한 내용은 [Google Vertex AI 위치 문서][8]를 참조하세요.
- **Baseten, Fireworks AI 및 Together AI**: 공급자 목록에서 모델을 선택하세요. 파인튜닝된 모델과 같이 목록에 없는 모델의 경우 해당 모델 ID를 입력하고 {{< ui >}}Use model ID{{< /ui >}} 선택하세요.

## 심사 모델 선택을 위한 팁 {#tips-for-choosing-a-judge-model}

- **게시 전 테스트**: 모델마다 지침과 출력 스키마를 얼마나 잘 따르는지가 다릅니다. 평가자를 활성화하기 전에 [테스트 및 미리보기][9]를 사용하여 샘플 스팬에서 실행해 보세요.
- **키워드 검색 출력을 대체 수단으로 사용**: 모델의 응답이 출력 스키마와 일치하지 않는 경우, 지원되는 환경에서 키워드 검색 출력으로 전환하세요.
- **오프라인 실험에서 심사 모델 비교**: [오프라인 실험][10]에서 평가자를 실행하여 하나의 데이터 세트로 두 심사 모델을 비교하세요.
- **추론 활성화**: 모델이 각 결과에 도달한 이유를 확인하면 루브릭을 잘못 해석하는 심사 모델을 찾아내는 데 도움이 됩니다.

## HIPAA {#hipaa}

Baseten, Fireworks AI 및 Together AI는 HIPAA가 활성화된 조직에서는 사용할 수 없습니다. 다른 공급자의 경우, HIPAA 적용 대상이라면 사업 협력자 계약(BAA)이 적용되는 계정에만 연결하세요. 해당 계정은 모든 HIPAA 규정 준수 요건을 충족해야 합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations
[2]: /ko/llm_observability/improve/playground
[3]: /ko/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/#post-processing
[4]: /ko/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/#define-the-evaluation-output
[5]: /ko/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/image_and_audio_evaluations
[6]: /ko/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/connect_to_account
[7]: /ko/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/#configure-the-prompt
[8]: https://docs.cloud.google.com/gemini-enterprise-agent-platform/resources/locations
[9]: /ko/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/#test-and-preview
[10]: /ko/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/#using-in-offline-experiments
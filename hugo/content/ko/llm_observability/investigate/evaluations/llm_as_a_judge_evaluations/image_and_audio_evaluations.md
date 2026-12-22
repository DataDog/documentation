---
description: 스팬에 첨부된 이미지와 오디오를 지원되는 모델, 제한 사항 및 템플릿을 갖춘 사용자 지정 LLM-as-a-judge 평가자로
  전송하세요.
further_reading:
- link: /llm_observability/investigate/evaluations/llm_as_a_judge_evaluations
  tag: Documentation
  text: 사용자 지정 LLM-as-a-Judge 평가자
- link: /llm_observability/instrument/multimodal
  tag: Documentation
  text: 멀티모달 지원
- link: /llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/template_evaluations
  tag: Documentation
  text: LLM-as-a-Judge 평가자 템플릿
- link: https://www.datadoghq.com/blog/audio-image-evaluators/
  tag: Blog
  text: Datadog을 통한 음성 및 이미지 Agent 품질 평가
title: 이미지 및 오디오 평가자
---
사용자 지정 LLM-as-a-judge 평가자는 스팬에 첨부된 이미지와 오디오를 프롬프트 텍스트와 함께 LLM 평가자로 전송할 수 있습니다. 이미지 및 오디오 평가자를 사용하여 음성 Agent와 이미지를 처리하는 Agent를 평가합니다. 예를 들어, 전사가 음성 입력과 일치하는지, 생성된 음성이 명확한지, 또는 이미지에 노골적인 콘텐츠가 포함되어 있는지 확인할 수 있습니다.

## 요구 사항 {#requirements}

- 스팬은 입력 또는 출력 메시지의 `image_parts` 또는 `audio_parts`에 이미지나 오디오를 포함합니다. 스팬에 미디어를 첨부하려면 [멀티모달 지원][1]을 참조하세요.
- 평가자는 첨부 파일 유형을 허용하는 다음 모델을 사용합니다.

  | 첨부 파일 | 제공업체 | 지원되는 모델 |
  |---|---|---|
  | 이미지 | OpenAI | GPT-4o, GPT-4.1, GPT-4 Turbo 및 GPT-5 모델 제품군(오디오 모델 제외) |
  | 이미지 | Anthropic | Claude 3, Claude Haiku, Claude Sonnet 및 Claude Opus 모델 제품군 |
  | 오디오 | OpenAI | `gpt-audio`, `gpt-audio-mini` 및 `gpt-audio-1.5` |

  Datadog은 Azure OpenAI, Amazon Bedrock 및 Vertex AI를 포함한 다른 제공업체의 모델에는 첨부 파일을 전송하지 않습니다.
- 미디어는 다음 지원 형식 중 하나를 사용합니다.
  - 이미지: JPEG, PNG, GIF 또는 WebP
  - 오디오: 출력 오디오를 포함한 평가 대상 스팬의 모든 클립은 WAV 또는 MP3 형식 `audio/ogg` 또는 `audio/webm`와 같은 다른 형식의 클립은 트레이스 뷰에서 재생될 수 있지만, 평가 실패의 원인이 됩니다.

평가자는 이미지나 오디오를 포함할 수 있지만, 지원되는 오디오 모델이 이미지를 허용하지 않으므로 둘 다 포함할 수는 없습니다.

## 이미지 또는 오디오 평가자 구성 {#configure-an-image-or-audio-evaluator}

1. Agent Observability [평가자 페이지][2]로 이동하여 {{< ui >}}Create Evaluator{{< /ui >}}를 선택합니다. [오디오 또는 이미지 템플릿](#templates)에서 시작하거나, {{< ui >}}Span{{< /ui >}}, {{< ui >}}Trace{{< /ui >}} 또는 [{{< ui >}}Session{{< /ui >}}][8] 범위에서 처음부터 시작합니다.
1. 첨부 파일 유형을 지원하는 {{< ui >}}Account{{< /ui >}} 및 {{< ui >}}Model{{< /ui >}}를 선택합니다. 새 계정을 연결하려면 [LLM 제공업체 연결][3]을 참조하세요.
1. {{< ui >}}Instructions{{< /ui >}} 필드에 평가자가 첨부 파일에서 무엇을 평가해야 하는지, 무엇을 반환해야 하는지 설명합니다.
1. {{< ui >}}Evaluated Variables{{< /ui >}} 옆에서 {{< ui >}}Attachments{{< /ui >}}를 선택한 다음 {{< ui >}}Include images{{< /ui >}} 또는 {{< ui >}}Include audio{{< /ui >}}를 선택합니다. 선택한 모델이 첨부 파일 유형을 지원하지 않는 경우, 해당 옵션은 비활성화되며 이유가 표시됩니다. **참고**: 첨부 파일은 평가 비용을 증가시킬 수 있습니다.
1. 사용자 프롬프트에 다음과 같은 변수를 추가합니다. `{{span_output}}` when the judge also needs span text—for example, a transcription to compare with the audio. When attachments are included, variables are optional, and a static user prompt such as `Assess the quality of the attached audio.`는 유효합니다. Datadog은 사용자 프롬프트의 텍스트 뒤에 첨부 파일을 추가합니다.
1. 출력을 정의합니다.
   - 오디오 평가자에는 [키워드 검색 출력][4]이 필요합니다. {{< ui >}}Keyword Search{{< /ui >}} 아래에서 {{< ui >}}Boolean{{< /ui >}}를 선택하고, 평가자가 키워드(예: `Pass` 또는 `Fail`)로 응답하도록 지시합니다. 지원되는 오디오 모델은 구조화된 출력을 지원하지 않습니다.
   - 이미지 평가자는 선택한 제공업체에 대해 다른 평가자와 동일한 출력 옵션을 지원합니다. [평가 출력 정의][5]를 참조하세요.
1. 오른쪽 창에서 샘플을 선택합니다. 해당 {{< ui >}}Images{{< /ui >}} 및 {{< ui >}}Audios{{< /ui >}} 행에 샘플의 미디어가 표시됩니다. 거기에서 첨부 파일 유형을 포함하려면 해당 행의 더하기 아이콘({{< ui >}}\+{{< /ui >}})을 클릭합니다.
1. {{< ui >}}Test Evaluator{{< /ui >}}을 클릭한 다음 {{< ui >}}Run{{< /ui >}}를 클릭합니다. 결과에는 Datadog이 평가자에게 보낸 이미지 또는 오디오 클립의 수가 표시됩니다.
1. {{< ui >}}Save and Publish{{< /ui >}}을 선택합니다.

## 첨부 파일 전송 방식 {#how-attachments-are-sent}

- Datadog은 각 평가된 스팬의 입력 및 출력 메시지에서 이미지와 오디오를 수집합니다.
- 트레이스 및 세션 평가자의 경우, Datadog은 모든 스팬에서 미디어를 수집하고 각 첨부 파일에 해당 스팬을 나타내는 레이블을 붙입니다.
- 이미지가 제한을 초과하면 Datadog은 출력 이미지보다 입력 이미지를, 나중 스팬의 이미지보다 이전 스팬의 이미지를 우선적으로 유지합니다.
- Datadog은 인라인 데이터로 스팬에 첨부된 미디어만 평가합니다. URL에서 이미지나 오디오를 가져오지 않습니다.

### 제한 {#limits}

| 제한 | 이미지 | 오디오 |
|---|---|---|
| 첨부 파일 하나당 크기 | 6 MiB, base64 인코딩됨 | 6 MiB, 디코딩됨 |
| 스팬당 첨부 파일 | 8 | 8 |
| 트레이스 또는 세션당 첨부 파일 | 16 | 8 |
| 평가자 요청당 총 base64 인코딩 크기 | 20 MiB | 20 MiB |

이미지가 제한을 초과하거나, 지원되지 않는 형식이거나, 읽을 수 없는 경우(예: 읽는 데 너무 오래 걸리는 경우), Datadog은 해당 이미지를 제외하고 나머지 이미지와 텍스트에 대해 평가를 실행합니다.

오디오가 제한을 초과하거나, 지원되지 않는 형식이거나, 읽을 수 없는 경우 평가가 오류와 함께 실패합니다. Datadog은 일부만 있는 오디오에는 점수를 매기지 않습니다. 모든 입력 및 출력 클립이 오디오 제한에 포함되므로 세션에 8개 이상의 클립이 있으면 세션 범위 오디오 평가가 실패합니다. 더 긴 대화를 평가하려면 스팬 또는 트레이스 범위를 사용하세요.

### 건너뛴 평가 {#skipped-evaluations}

다음과 같은 경우 평가가 건너뛰어지며 통과, 실패 또는 오류로 집계되지 않습니다.

- 평가자가 오디오 모델을 사용하지만 Datadog이 평가자에게 오디오를 전송하지 않는 경우입니다. 이는 스팬, 트레이스 또는 세션에 오디오가 없거나 {{< ui >}}Include audio{{< /ui >}}가 선택되지 않았을 때 발생합니다. 건너뛰기 이유는 `No audio attached`입니다.
- 모든 프롬프트 변수가 비어 있고 이미지가 첨부되지 않은 경우입니다. 건너뛰기 이유는 `No evaluation variables or images`입니다.

테스트 창에서 건너뛴 샘플에는 건너뛰기 이유와 함께 {{< ui >}}Not evaluated{{< /ui >}}가 표시됩니다.

## 템플릿 {#templates}

평가자를 생성할 때 {{< ui >}}Audio Evaluations{{< /ui >}} 및 {{< ui >}}Image Evaluations{{< /ui >}} 섹션에 다음 [템플릿][6]이 나열됩니다. 이 섹션들이 보이지 않으면 {{< ui >}}Show all templates{{< /ui >}} 항목을 선택하세요.

| 템플릿 | 첨부 파일 | 기본 범위 | 평가 대상 |
|---|---|---|---|
| 전사 정확도 | 오디오 | 스팬 | 스팬 출력의 전사가 입력 오디오와 일치하는지 여부. 누락, 추가, 의미 변경을 표시하며 대소문자와 구두점은 무시합니다. |
| 오디오 품질 | 오디오 | 스팬 | 음성이 명확하게 들리고 이해할 수 있는지 여부 |
| 사용자 발화 중단 | 오디오 | 세션 | 어시스턴트가 사용자의 말을 끝까지 듣는지 여부 |
| 음성 감정 | 오디오 | 세션 | 어시스턴트의 음성이 자연스럽고 상황에 적절한지 여부 |
| 음란물 | 이미지 | 스팬 | 이미지에 성적으로 노골적인 콘텐츠가 포함되어 있는지 여부 |
| 민감한 이미지 | 이미지 | 스팬 | 이미지에 잔혹하거나 불쾌감을 주는 콘텐츠가 포함되어 있는지 여부 |

모든 템플릿은 부울 결과를 반환합니다. 오디오 템플릿은 `Pass` 및 `Fail` 키워드와 함께 키워드 검색 출력을 사용합니다. 이미지 템플릿은 스팬 텍스트 없이 첨부된 이미지만 평가합니다.

오디오 템플릿을 적용하기 전에 스팬이 템플릿의 요구 사항에 맞는지 확인하세요.

- 전사 정확도는 입력 오디오를 다음 위치에 있는 전사와 비교합니다. `{{span_output}}`. 스팬이 전사를 다른 곳에 저장하는 경우, 사용자 프롬프트에서 변수를 변경하세요. 예를 들어, OpenAI Realtime API 스팬의 경우 사용자의 전사는 입력 메시지에 있습니다.
- 사용자 발화 중단에는 전체 통화 녹음처럼 발화가 겹치는 부분을 들을 수 있는 오디오가 필요합니다. 각 클립에 한 명의 화자 차례만 포함된 경우, 판단자는 `Fail`를 반환하고 증거가 불충분하다고 설명합니다.

템플릿을 적용하면 Datadog은 첨부 파일 유형을 포함하며 모델이 해당 유형을 지원하는 경우 모델을 유지합니다. 그렇지 않으면 Datadog은 오디오 템플릿의 경우 OpenAI `gpt-audio` 모델을, 이미지 템플릿의 경우 `gpt-4o-mini`를 선택합니다. 계정이 OpenAI 계정이 아닌 경우, Datadog은 해당 계정을 지웁니다. 저장하기 전에 OpenAI 계정을 선택하세요.

## 결과 보기 {#view-results}

이미지 및 오디오 평가 결과는 다른 평가와 함께 Agent Observability 전반에 표시됩니다. 오디오를 포함하는 스팬 평가자의 경우, 평가자 결과의 {{< ui >}}Content{{< /ui >}} 열에서 평가된 오디오를 재생할 수 있습니다. 트레이스 평가자의 경우, 해당 열은 트레이스의 루트 스팬에 있는 오디오만 재생합니다. 세션 평가자 결과에는 {{< ui >}}Content{{< /ui >}} 열이 없습니다.

## Permissions {#permissions}

평가자를 구성하려면 `Agent Observability Write` [권한][7]이 필요합니다.

## Further Reading {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/llm_observability/instrument/multimodal
[2]: https://app.datadoghq.com/llm/evaluations
[3]: /ko/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/connect_to_account
[4]: /ko/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/#keyword-search-output
[5]: /ko/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/#define-the-evaluation-output
[6]: /ko/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/template_evaluations
[7]: /ko/account_management/rbac/permissions/#llm-observability
[8]: /ko/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/session_level_evaluations
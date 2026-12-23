---
title: Cloud Run 작업 계측
type: multi-code-lang
---
먼저 [Datadog-Google Cloud 통합][1]을 설정하여 Google Cloud 서비스에서 메트릭과 로그를 수집하세요. 서비스 계정에 `cloud asset viewer` 역할을 추가하고 Google Cloud에서 Cloud Asset Inventory API를 활성화해야 합니다.

그런 다음 Agent 스킬을 사용하거나 수동으로 애플리케이션을 계측하세요.

Agent 스킬을 사용하려면 프로젝트 디렉터리에서 Claude Code, Cursor 또는 Codex와 같은 코딩 어시스턴트에 다음 프롬프트를 붙여넣으세요.

{{< code-block lang="text" >}}
Using the skill at https://github.com/datadog-labs/agent-skills/blob/main/dd-instrument-cloud-run/SKILL.md, set up Datadog Serverless Monitoring for my Cloud Run jobs.
{{< /code-block >}}

이 스킬은 Cloud Run 작업을 감지하고 각 작업의 이미지에 In-Container 설정을 적용합니다. 코드와 구성을 편집하지만 배포는 수행하지 않습니다.

수동으로 계측하려면 아래에서 런타임을 선택하세요.

{{% container-languages path="google_cloud_run/jobs" jobs="true" %}}

[1]: /ko/integrations/google-cloud-platform/
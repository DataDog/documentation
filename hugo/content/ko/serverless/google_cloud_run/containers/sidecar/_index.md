---
aliases:
- /ko/serverless/google_cloud_run/containers_sidecar/
further_reading:
- link: https://www.datadoghq.com/blog/pubsub-cloud-run-tracing
  tag: 블로그
  text: Datadog을 통해 Cloud Run에서 Google Pub/Sub 워크로드 추적하기
title: 사이드카 계측
type: multi-code-lang
---
먼저 [Datadog-Google Cloud 통합][1]을 설정하여 Google Cloud 서비스에서 메트릭과 로그를 수집하세요. 서비스 계정에 `cloud asset viewer` 역할을 추가하고 Google Cloud에서 Cloud Asset Inventory API를 활성화해야 합니다.

그런 다음 아래에서 사용 중인 런타임 환경을 선택하여 애플리케이션 계측 방법에 대한 지침을 확인해 보세요.

{{% container-languages path="google_cloud_run/containers/sidecar" %}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/integrations/google-cloud-platform/
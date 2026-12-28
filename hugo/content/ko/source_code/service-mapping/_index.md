---
description: APM 텔레메트리에 Git 정보로 태그를 지정하여 서비스를 소스 코드에 연결하세요.
further_reading:
- link: /tracing/
  tag: 설명서
  text: APM에 대해 알아보기
- link: /tracing/trace_collection/dd_libraries/
  tag: 설명서
  text: Datadog SDK에 대해 알아보기
- link: /opentelemetry/
  tag: 설명서
  text: Datadog의 OpenTelemetry에 대해 알아보기
title: Source Code Integration을 위한 서비스 매핑
type: multi-code-lang
---
## 개요 {#overview}

APM [스팬][3]을 Git 데이터와 연결하여 실행 중인 애플리케이션 버전을 특정 저장소 및 커밋과 연결할 수 있습니다. 이를 통해 APM 기반 제품에서 [소스 코드 기능][4]을 사용할 수 있습니다.

배포된 빌드 아티팩트에 [Git 정보를 포함](#embed-git-information-in-your-build-artifacts)하여 [Datadog SDK][1]가 이를 읽고 모든 스팬에 `git.commit.sha` 및 `git.repository_url` 태그를 자동으로 추가하도록 하세요. 대신 OpenTelemetry SDK로 서비스를 계측하는 경우, [OpenTelemetry SDK로 Git 정보 포함][5]을 참조하세요.

<div class="alert alert-info"><a href="/tracing/">APM</a>이 이미 설정되어 있다면 <a href="https://app.datadoghq.com/source-code/setup/apm">{{< ui >}}Integrations{{< /ui >}} > {{< ui >}}Link Source Code{{< /ui >}}</a>로 이동하여 백엔드 서비스에 대한 소스 코드 통합을 구성하세요.</div>

## 빌드 아티팩트에 Git 정보 포함 {#embed-git-information-in-your-build-artifacts}

빌드 아티팩트에 저장소 URL과 커밋 해시를 포함할 수 있습니다. [Datadog SDK][1]는 이 정보를 사용하여 APM 서비스 텔레메트리에 태그를 자동으로 추가합니다. [OpenTelemetry SDK][5]의 경우, Git 정보를 리소스 속성으로 설정하세요.

Git 정보 포함을 지원하는 다음 SDK 옵션 중 하나를 선택하세요.

{{< card-grid >}}
  {{< image-card href="/source_code/service-mapping/dotnet/" src="integrations_logos/dotnet-core.png" alt=".NET" tooltip=".NET" >}}
  {{< image-card href="/source_code/service-mapping/go/" src="integrations_logos/go-metro.png" alt="Go" tooltip="Go" >}}
  {{< image-card href="/source_code/service-mapping/java/" src="integrations_logos/java.png" alt="Java" tooltip="Java" >}}
  {{< image-card href="/source_code/service-mapping/nodejs/" src="integrations_logos/nodejs.png" alt="Node.js" tooltip="Node.js" >}}
  {{< image-card href="/source_code/service-mapping/php/" src="integrations_logos/php.png" alt="PHP" tooltip="PHP" >}}
  {{< image-card href="/source_code/service-mapping/python/" src="integrations_logos/python.png" alt="Python" tooltip="Python" >}}
  {{< image-card href="/source_code/service-mapping/ruby/" src="integrations_logos/ruby.png" alt="Ruby" tooltip="Ruby" >}}
  {{< image-card href="/source_code/service-mapping/opentelemetry/" src="integrations_logos/otel.png" alt="OpenTelemetry" tooltip="OpenTelemetry SDK" >}}
  {{< image-card href="/source_code/service-mapping/other/" title="기타 언어" tooltip="기타 언어" >}}
{{< /card-grid >}}

### OpenTelemetry SDK로 Git 정보 포함 {#embed-git-information-with-opentelemetry-sdks}

Datadog SDK 대신 OpenTelemetry SDK로 서비스를 계측하는 경우, 모든 언어에 대해 단계가 동일합니다. Git 정보를 `vcs.repository.url.full` 및 `vcs.ref.head.revision` OpenTelemetry 리소스 속성으로 설정하세요. 자세한 지침은 [OpenTelemetry SDK로 Git 정보 포함][5]을 참조하세요.

## Docker 컨테이너 내부에서 빌드 {#build-inside-a-docker-container}

빌드 프로세스가 CI 내의 Docker 컨테이너에서 실행되는 경우, [명명된 컨텍스트][2]를 사용하여 빌드 시점에 `.git` 폴더를 사용할 수 있도록 하세요.

1. `.git` 폴더를 명명된 빌드 컨텍스트로 추가하세요.

   ```shell
   docker build [...] --build-context dotgit=<path to your local .git folder>
   ```

2. `Dockerfile`에서 빌드를 실행하기 전에 `.git` 폴더를 마운트하세요.

   ```dockerfile
   RUN --mount=from=dotgit,target=<path to where you expect .git to be in your build container> <your build command>
   ```

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/tracing/trace_collection/dd_libraries/
[2]: https://docs.docker.com/build/concepts/context/#named-contexts
[3]: /ko/glossary/#span
[4]: /ko/source_code/snippets-and-links/
[5]: /ko/source_code/service-mapping/opentelemetry/
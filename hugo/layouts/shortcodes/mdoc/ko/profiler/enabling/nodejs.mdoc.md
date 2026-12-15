<!--
Node.js profiler setup — self-contained.
No Configuration section: all configuration is shown inline in Installation.
-->

프로파일러는 Datadog SDK와 함께 제공됩니다. 이미 [APM을 사용하여 애플리케이션의 트레이스를 수집][1]하고 있다면 라이브러리 설치를 건너뛰고 바로 프로파일러를 활성화할 수 있습니다.

## 요구 사항 {% #requirements %}

모든 언어의 최소 및 권장 런타임과 트레이서 버전 요약은 [지원되는 언어 및 트레이서 버전][2]을 참조하세요.

Datadog Profiler를 사용하려면 Node.js 18 이상이 필요합니다.

Continuous Profiler 지원은 [AWS Lambda][4]와 같은 일부 서버리스 플랫폼에서 미리 보기로 제공되고 있습니다.

Continuous Profiler 지원은 Google Cloud Run에서 미리 보기로 제공되고 있습니다.

## 설치 {% #installation %}

애플리케이션 프로파일링을 시작하려면 다음 단계를 따르세요.

1. Datadog Agent v6 이상이 설치되어 실행 중인지 확인하세요. Datadog은 [Datadog Agent v7 이상][3] 사용을 권장합니다.

2. 설치 `dd-trace`:

   ```shell
   npm install --save dd-trace@latest
   ```

3. 프로파일러 활성화:

   {% tabs %}

   {% tab label="환경 변수" %}
   ```shell
   export DD_PROFILING_ENABLED=true
   export DD_ENV=prod
   export DD_SERVICE=my-web-app
   export DD_VERSION=1.0.3
   ```

   {% alert %}
   이미 Datadog APM을 사용 중이라면 `init`를 이미 호출하고 있으므로 다시 호출할 필요가 없습니다. 사용하고 있지 않다면 SDK와 프로파일러가 함께 로드되도록 하세요.

   ```javascript
   node -r dd-trace/init app.js
   ```
   {% /alert %}
   {% /tab %}

   {% tab label="코드 내" %}
   ```js
   const tracer = require('dd-trace').init({
     profiling: true,
     env: 'prod',
     service: 'my-web-app',
     version: '1.0.3'
   })
   ```

   {% alert %}
   이미 Datadog APM을 사용 중이라면 `init`를 이미 호출하고 있으므로 다시 호출할 필요가 없습니다. 사용하고 있지 않다면 SDK와 프로파일러가 함께 로드되도록 하세요.

   ```javascript
   const tracer = require('dd-trace/init')
   ```
   {% /alert %}
   {% /tab %}

   {% /tabs %}

4. 몇 분 후, [Datadog APM > Profiler 페이지][6]에 프로파일이 표시됩니다. 표시되지 않으면 [문제 해결][7] 가이드를 참조하세요.

5. 선택 사항: [Source Code Integration][5]을 설정하여 프로파일링 데이터를 Git 리포지토리와 연결합니다.

6. 선택 사항: [소스 맵 업로드][8](미리 보기로 제공됨)

   {% callout url="" btn_hidden=true header="미리 보기에 참여하세요!" %}
   업로드된 소스 맵에 대한 프로파일러 지원은 미리 보기로 제공되고 있습니다.
   {% /callout %}

   애플리케이션과 함께 소스 맵을 배포하면 프로파일러가 이를 읽어 프로필 내에 매핑된 위치를 생성합니다. `.map` 파일의 소스 맵과 인라인 소스 맵 모두 지원됩니다. 배포 크기를 줄이려면(예: 서버리스 환경) 소스 맵을 배포하지 않고 대신 Datadog에 업로드하도록 선택할 수 있습니다.

   {% alert %}
   업로드된 소스 맵을 사용하려면 dd-trace 버전 5.93.0 이상이 필요합니다. 프로파일러가 업로드된 맵을 사용하도록 하려면 배포된 소스 파일에도 `@sourceMappingURL` 주석이 포함되어 있어야 합니다.
   {% /alert %}

[1]: /ko/tracing/trace_collection/
[2]: /ko/profiler/enabling/supported_versions/
[3]: https://app.datadoghq.com/account/settings/agent/latest?platform=overview
[4]: /ko/serverless/aws_lambda/profiling/
[5]: /ko/integrations/guide/source-code-integration/?tab=nodejs
[6]: https://app.datadoghq.com/profiling
[7]: /ko/profiler/profiler_troubleshooting/nodejs/
[8]: /ko/real_user_monitoring/guide/upload-javascript-source-maps/

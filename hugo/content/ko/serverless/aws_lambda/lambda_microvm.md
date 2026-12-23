---
description: AWS Lambda MicroVM용 Datadog Serverless Monitoring을 설정합니다.
further_reading:
- link: https://docs.aws.amazon.com/lambda/latest/dg/lambda-microvms-guide.html
  tag: 외부 사이트
  text: AWS Lambda MicroVM 개요
- link: https://docs.aws.amazon.com/lambda/latest/dg/microvms-how-it-works.html
  tag: 외부 사이트
  text: AWS Lambda MicroVM 작동 방식
- link: https://docs.aws.amazon.com/lambda/latest/dg/microvms-images-snapshots.html
  tag: 외부 사이트
  text: AWS Lambda MicroVM 이미지 및 스냅샷
- link: /tracing/trace_collection/dd_libraries/nodejs/
  tag: 설명서
  text: Node.js 애플리케이션 트레이싱
- link: /tracing/trace_collection/dd_libraries/python/
  tag: 설명서
  text: Python 애플리케이션 트레이싱
- link: /tracing/other_telemetry/connect_logs_and_traces/
  tag: 설명서
  text: 로그 및 트레이스 상호 연계
- link: /getting_started/tagging/unified_service_tagging/
  tag: 설명서
  text: 통합 서비스 태깅
- link: /serverless/google_cloud_run/containers/in_container/
  tag: 문서
  text: Google Cloud Run 컨테이너 내부 계측
title: Monitoring AWS Lambda MicroVMs
---
{{< callout url=false btn_hidden="true" header="미리 보기에 참여하세요!" >}}
AWS Lambda MicroVM용 Datadog Serverless Monitoring은 현재 미리 보기 상태입니다. 등록하려면 Datadog 담당자에게 연락하세요.
{{< /callout >}}

Datadog은 [AWS Lambda MicroVM][11]의 전체 수명 주기 동안 CPU 사용률을 포함한 로그, 트레이스 및 메트릭을 수집합니다. MicroVM은 격리된 [Firecracker][12] 가상 머신에서 애플리케이션을 실행합니다. 각 인스턴스는 이미지 스냅샷에서 시작되며 유휴 상태일 때 일시 중단되었다가 메모리 및 디스크 상태를 유지한 채 다시 시작될 수 있습니다.

## 전제 조건 {#prerequisites}

AWS Lambda MicroVM용 Datadog Serverless Monitoring을 사용하려면 다음 항목이 필요합니다.

- Datadog API 키 및 Datadog으로의 네트워크 송신
- AWS MicroVM 서비스 모델을 따르는 애플리케이션

선택적으로 트레이스를 수집하려면 다음 최소 버전을 충족하는 Datadog SDK를 설치하세요. SDK가 없어도 `serverless-init`는 로그와 메트릭을 계속 수집합니다.

| 구성 요소 | 최소 버전 |
|---|---|
| Node.js SDK (`dd-trace`) | 6.15.0 |
| Python SDK (`ddtrace`) | 4.17.0 |

애플리케이션에서 OpenSSL을 사용하는 경우 스냅샷 호환 버전을 사용하세요. AWS는 `public.ecr.aws/lambda/microvms:al2023-minimal` 컨테이너 기본 이미지에서 스냅샷 호환 버전을 제공합니다. 패치된 OpenSSL 라이브러리가 포함된 자체 기본 이미지를 사용할 수도 있습니다. 자세한 내용은 [스냅샷에 대한 AWS 지침][10]을 참조하세요.

## 설정 {#setup}

### 이미지 계측 {#instrument-the-image}

1. `serverless-init` v1.11.4 이상을 MicroVM 이미지에 추가하세요. 애플리케이션을 명령으로 사용하고 이를 컨테이너 진입점으로 설정하세요. 사이드카 모드는 지원되지 않습니다. 이미지는 [Docker Hub][7] 및 [Amazon ECR Public Gallery][8]에서 사용할 수 있습니다.

   다음 예제에는 선택적 트레이싱이 포함되어 있으며 포트 `8080`의 애플리케이션과 포트 `9000`의 수명 주기 후크를 사용합니다. 필요에 따라 애플리케이션 파일 이름과 시작 명령을 바꾸세요.

   {{< tabs >}}

   {{% tab "Node.js" %}}

   `dd-trace` v6.15.0 이상을 `package.json`에 추가하고 `npm install dd-trace@6.15.0` 등을 사용하여 `package-lock.json`을 업데이트하세요. 스냅샷 호환 OpenSSL을 사용하려면 Amazon Linux 패키지에서 Node.js를 설치하세요.

   ```dockerfile
   FROM public.ecr.aws/lambda/microvms:al2023-minimal
   WORKDIR /app
   RUN dnf install -y nodejs22 nodejs22-npm && dnf clean all
   COPY package.json package-lock.json ./
   RUN npm ci --omit=dev
   COPY . .
   COPY --from=datadog/serverless-init:1.11.4 /datadog-init /serverless-init
   ENV DD_AWS_MICROVM_USER_APP_PORT=8080 \
       DD_AWS_MICROVM_ENABLE_RUN=true
   EXPOSE 8080 9000
   ENTRYPOINT ["/serverless-init"]
   CMD ["node", "--require", "dd-trace/init", "app.js"]
   ```

   `--require dd-trace/init` 옵션은 애플리케이션 코드를 로드하기 전에 SDK를 초기화합니다. `app.js`가 다른 라이브러리를 가져오기 전에 이미 `require('dd-trace').init()`을 호출하는 경우 대신 `CMD ["node", "app.js"]`를 사용하세요.

   자세한 내용은 [Node.js 애플리케이션 트레이싱](/tracing/trace_collection/dd_libraries/nodejs/)을 참조하세요.

   {{% /tab %}}

   {{% tab "Python" %}}

   `ddtrace` v4.17.0 이상을 `requirements.txt`에 추가하세요. 종속성을 설치한 다음 `ddtrace-run`을 사용하여 애플리케이션을 시작하세요.

   ```dockerfile
   FROM public.ecr.aws/lambda/microvms:al2023-minimal
   WORKDIR /app
   RUN dnf install -y python3.12 python3.12-pip && dnf clean all
   COPY requirements.txt ./
   RUN python3.12 -m pip install --no-cache-dir -r requirements.txt
   COPY . .
   COPY --from=datadog/serverless-init:1.11.4 /datadog-init /serverless-init
   ENV PYTHONUNBUFFERED=1 \
       DD_AWS_MICROVM_USER_APP_PORT=8080 \
       DD_AWS_MICROVM_ENABLE_RUN=true
   EXPOSE 8080 9000
   ENTRYPOINT ["/serverless-init"]
   CMD ["ddtrace-run", "python3.12", "app.py"]
   ```

   애플리케이션이 시작되기 전에 `ddtrace-run`을 통해 트레이싱이 초기화됩니다. Python 트레이싱은 Flask, Django, FastAPI, Starlette을 포함한 WSGI 및 ASGI 애플리케이션을 지원합니다.

   자세한 정보는 [Python 애플리케이션 트레이싱](/tracing/trace_collection/dd_libraries/python/)을 참조하세요.

   {{% /tab %}}

   {{< /tabs >}}

   트레이싱을 위해 예제와 같이 `/run` 후크를 애플리케이션으로 전달하세요. MicroVM 인스턴스는 동일한 이미지 스냅샷에서 시작되므로 인스턴스 간에 트레이스 및 스팬 ID가 충돌할 수 있습니다. `/run`을 전달하면 트레이서가 각 인스턴스에 대해 새 ID를 생성할 수 있습니다.

   <div class="alert alert-info">트레이싱 없이 로그와 메트릭을 수집하려면 SDK 종속성과 트레이서 초기화를 생략하세요. 각 응답 수준에서 이용 가능한 모든 키를 열거하려면 <code>CMD ["node", "app.js"]</code> Node.js용 또는 <code>CMD ["python3.12", "app.py"]</code> Python용. 또한 <code>DD_AWS_MICROVM_USER_APP_PORT</code> 및 <code>DD_AWS_MICROVM_ENABLE_RUN</code> 애플리케이션에 전달된 라이프사이클 훅이 필요하지 않다면 생략할 수 있습니다.</div>

2. 다음 환경 변수를 설정하세요:

   ```text
   DD_API_KEY=<DATADOG_API_KEY>
   DD_SITE=<DATADOG_SITE>
   DD_SERVICE=<SERVICE_NAME>
   DD_ENV=<ENVIRONMENT>
   DD_VERSION=<VERSION>
   ```

   `DD_SITE`을 [Datadog 사이트][1]로 설정하세요. {{< region-param key="dd_site" code="true" >}}의 VPC CIDR 블록에 대해 아웃바운드 포트 443이 허용되지 않았을 수 있습니다.

3. 이미지 구성에서 AWS Lambda MicroVM 라이프사이클 훅을 활성화하세요.

   `serverless-init`가 애플리케이션을 시작하고 감독합니다. 이미지 설정 중에는 `/ready` 및 `/validate` 훅을, 런타임에는 `/run`, `/resume`, `/suspend`, `/terminate` 훅을 처리합니다.

### 로그 활성화 {#enable-logs}

로그를 수집하려면 `DD_LOGS_ENABLED=true`을(를) 설정하세요. 로그와 트레이스를 연관시키려면 트레이서에서 로그 주입을 활성화하고 트레이스 및 스팬 ID를 파싱하도록 로그 파이프라인을 구성하세요. 로그 주입이 활성화되면 JSON 로그에 활성 트레이스 및 스팬 ID가 포함됩니다. 지원되는 Node.js 로거로는 Bunyan, Pino, Winston이 있습니다. Python의 경우 `structlog`을(를) 사용하세요.

[Node.js][5] 및 [Python][6]에 대한 [로그와 트레이스 연관시키기][4]를 참조하세요.

### (선택 사항) 추가 수명 주기 후크의 애플리케이션 전달 {#optional-forward-additional-lifecycle-hooks-to-your-application}

[이미지 계측](#instrument-the-image) 섹션의 Dockerfile 예제는 이미 트레이싱을 위해 `/run` 후크를 전달합니다.

기본적으로 `serverless-init`은 포트 `9000`에서 수명 주기 후크를 처리하며 애플리케이션으로 전달하지 않습니다. 후크를 전달하려면 `DD_AWS_MICROVM_USER_APP_PORT`을 애플리케이션이 `127.0.0.1`에서 수신 대기하는 포트로 설정한 다음, 일치하는 `DD_AWS_MICROVM_ENABLE_<HOOK>` 변수를 `true`으로 설정하세요. 앱 포트와 수명 주기 포트는 달라야 합니다. 두 설정이 모두 필요합니다. 둘 중 하나만 설정하면 전달이 비활성화된 상태로 유지됩니다.

<table>
  <thead>
    <tr>
      <th style="white-space: nowrap; width: 320px; min-width: 320px;">환경 변수</th>
      <th>설명</th>
      <th>기본값</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="white-space: nowrap;"><code>DD_AWS_MICROVM_LIFECYCLE_PORT</code></td>
      <td>포트 <code>serverless-init</code> 수명 주기 후크를 수신합니다.</td>
      <td><code>9000</code></td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>DD_AWS_MICROVM_USER_APP_PORT</code></td>
      <td>애플리케이션이 해당 위치에서 수신 대기하는 포트 <code>127.0.0.1</code>. 후크를 전달하는 데 필요합니다.</td>
      <td>설정되지 않음(전달 안 함)</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>DD_AWS_MICROVM_ENABLE_READY</code></td>
      <td>전달 <code>/ready</code> 애플리케이션으로 전달합니다.</td>
      <td><code>false</code></td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>DD_AWS_MICROVM_ENABLE_VALIDATE</code></td>
      <td>전달 <code>/validate</code> 애플리케이션으로 전달합니다.</td>
      <td><code>false</code></td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>DD_AWS_MICROVM_ENABLE_RUN</code></td>
      <td>전달 <code>/run</code> 애플리케이션으로 전달합니다.</td>
      <td><code>false</code></td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>DD_AWS_MICROVM_ENABLE_RESUME</code></td>
      <td>전달 <code>/resume</code> 애플리케이션으로 전달합니다.</td>
      <td><code>false</code></td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>DD_AWS_MICROVM_ENABLE_SUSPEND</code></td>
      <td>전달 <code>/suspend</code> 애플리케이션으로 전달합니다.</td>
      <td><code>false</code></td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>DD_AWS_MICROVM_ENABLE_TERMINATE</code></td>
      <td>전달 <code>/terminate</code> 애플리케이션으로 전달합니다.</td>
      <td><code>false</code></td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>DD_AWS_MICROVM_READY_TIMEOUT_MS</code></td>
      <td>전달된 <code>/ready</code> 후크의 제한 시간(밀리초 단위).</td>
      <td><code>30000</code> (30 s)</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>DD_AWS_MICROVM_VALIDATE_TIMEOUT_MS</code></td>
      <td>전달된 <code>/validate</code> 후크의 제한 시간(밀리초 단위).</td>
      <td><code>30000</code> (30 s)</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>DD_AWS_MICROVM_FORWARD_TIMEOUT_MS</code></td>
      <td>전달된 <code>/run</code>, <code>/resume</code>, <code>/suspend</code>, <code>/terminate</code> 후크의 제한 시간(밀리초 단위).</td>
      <td><code>1000</code> (1 s)</td>
    </tr>
  </tbody>
</table>

시간 초과는 전달된 후크에만 적용됩니다. 로그 및 메트릭을 수집하기 위해 후크를 전달할 필요는 없습니다.

## 수집된 데이터 {#collected-data}

### Metrics {#metrics}

Datadog은 추가 설정 없이 각 MicroVM에 대해 다음 CPU 사용률 및 수명 주기 메트릭을 수집합니다.

| 메트릭 | 설명 |
|---|---|
| `aws.lambda.microvm.enhanced.cpu.usage` | MicroVM의 CPU 사용량(나노코어 단위). |
| `aws.lambda.microvm.enhanced.cpu.limit` | 게스트가 사용할 수 있는 CPU 수(나노코어 단위). |
| `aws.lambda.microvm.enhanced.validate` | 유효성 검사 훅 이벤트 수. |
| `aws.lambda.microvm.enhanced.run` | 실행 훅 이벤트 수. |
| `aws.lambda.microvm.enhanced.resume` | 재개 훅 이벤트 수. |
| `aws.lambda.microvm.enhanced.suspend` | 일시 중단 훅 이벤트 수. |
| `aws.lambda.microvm.enhanced.terminate` | 종료 훅 이벤트 수. |
| `aws.lambda.microvm.enhanced.active_instances` | MicroVM이 실행 중이거나 재개된 상태일 때의 주기적인 하트비트. 이는 주기적인 샘플이며 정확한 인스턴스 수가 아닙니다. |

#### CPU 메트릭 {#cpu-metrics}

`serverless-init` MicroVM이 시작될 때부터 3초마다 CPU 메트릭을 샘플링합니다. CPU 메트릭은 기본적으로 활성화되어 있습니다. 비활성화하려면 `DD_ENHANCED_METRICS_ENABLED=false`을 설정합니다. 수명 주기 및 하트비트 메트릭은 계속 보고됩니다.

두 CPU 메트릭 모두 나노코어 단위의 원시 값을 보고하며, 1 CPU 코어는 1,000,000,000 나노코어와 같습니다. 제공된 대시보드는 해당 값을 `1e9`로 나누어 AWS가 CPU 용량에 사용하는 단위인 코어로 변환합니다. 메트릭은 [`container.cpu.usage` 및 `container.cpu.limit`][9]와 동일한 단위를 사용합니다.

CPU 메트릭은 cgroup 사용 여부와 관계없이 사용할 수 있습니다. cgroup을 사용할 수 없는 경우, `cpu.limit` 값은 MicroVM에 표시되는 CPU 수를 반영하며, 이는 AWS CPU 용량과 다를 수 있습니다.

### 태그 {#tags}

로그 및 추적에는 MicroVM 이미지 ARN이 `resource_id`로, 이미지 이름이 `image_name`로, 이미지 버전이 `lambda_microvm_image_version`로 포함됩니다. CPU 및 수명 주기 메트릭에는 `resource_id` 및 `image_name` 태그가 포함됩니다. 인스턴스 하트비트에는 이미지 ARN이 `microvm_image_arn` 태그로 포함됩니다.

AWS가 `/run` 훅을 보낸 후, 로그, 추적, 수명 주기 메트릭 및 인스턴스 하트비트에도 `lambda_microvm_id` 인스턴스 ID 태그가 포함됩니다. CPU 메트릭은 인스턴스 태그가 아닌 이미지 태그를 사용합니다. 구성된 경우, CPU 메트릭, 수명 주기 메트릭 및 인스턴스 하트비트에는 통합 서비스 태그 `env`, `service` 및 `version`가 포함됩니다.

### 일시 중단 및 종료 시 데이터 플러시 {#data-flush-on-suspend-and-terminate}

MicroVM이 일시 중단되거나 종료되면 `serverless-init`는 보류 중인 메트릭, 로그 및 추적을 Datadog으로 보냅니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/getting_started/site/
[4]: /ko/tracing/other_telemetry/connect_logs_and_traces/
[5]: /ko/tracing/other_telemetry/connect_logs_and_traces/nodejs/
[6]: /ko/tracing/other_telemetry/connect_logs_and_traces/python/
[7]: https://hub.docker.com/r/datadog/serverless-init
[8]: https://gallery.ecr.aws/datadog/serverless-init
[9]: /ko/integrations/container/
[10]: https://docs.aws.amazon.com/lambda/latest/dg/microvms-images-snapshots.html
[11]: https://docs.aws.amazon.com/lambda/latest/dg/lambda-microvms-guide.html
[12]: https://firecracker-microvm.github.io/
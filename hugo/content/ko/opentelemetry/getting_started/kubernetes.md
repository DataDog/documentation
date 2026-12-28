---
description: Kubernetes 클러스터에 OpenTelemetry를 설치하고 트레이스, 메트릭, 로그를 Datadog으로 전송합니다.
further_reading:
- link: /opentelemetry/correlate/
  tag: 설명서
  text: OpenTelemetry 데이터 상관관계 분석
- link: /opentelemetry/config/hostname_tagging/
  tag: 설명서
  text: 호스트 이름 및 태깅
- link: /opentelemetry/compatibility/
  tag: 설명서
  text: Datadog과 OpenTelemetry 호환성
title: '퀵스타트: Kubernetes에서의 OpenTelemetry'
---
## 개요 {#overview}

OpenTelemetry를 사용하여 Datadog에서 Kubernetes 애플리케이션 및 인프라를 모니터링합니다. 이 퀵스타트는 Collector를 설치하고, 애플리케이션에 계측을 추가하며, Datadog에서 서비스, 트레이스, 로그를 찾을 수 있는 위치를 안내합니다.

<div class="alert alert-info">Datadog에서 안내에 따라 설정하려면 앱에서 <a href="https://app.datadoghq.com/signup/setup/plan/opentelemetry">OpenTelemetry onboarding</a>을 사용하세요.</div>

Datadog에서 권장하는 Preview 상태의 DDOT 구성 요소 또는 업스트림 OpenTelemetry 구성 요소를 사용하세요. 설치 단계는 동일합니다. 1단계의 **DDOT** 또는 **Upstream** 탭에서 설정을 선택하세요. 두 가지를 비교하려면 [설정 선택][25]을 참조하세요.

이 퀵스타트는 Kubernetes에서 실행되며, DDOT Collector도 마찬가지입니다. 다른 플랫폼에서는 업스트림 OpenTelemetry Collector 또는 Datadog Agent를 사용하세요. [OpenTelemetry 데이터를 Datadog으로 전송하기][17]를 참조하세요.

## 전제 조건 {#prerequisites}

- `kubectl`을 통한 클러스터 관리자 권한이 있는 Kubernetes 클러스터.
- [Helm][4] v4 이상 및 `curl`.
- [Datadog API 키][5].
- Java, Python, Node.js 또는 .NET으로 작성되어 클러스터에서 Deployment로 실행되는 애플리케이션.

## 1. 구성 설정 {#1-set-your-configuration}

이 퀵스타트의 나머지 부분에서 사용할 터미널에 다음 환경 변수를 설정합니다.

{{< tabs >}}
{{% tab "DDOT" %}}

**참고**: DDOT SDK와 DDOT Collector는 현재 미리 보기(Preview) 상태입니다.

```shell
export DD_API_KEY="<DATADOG_API_KEY>"
export DD_SITE="<DATADOG_SITE>"
export DD_INSTALL_FLOW=ddot
export K8S_CLUSTER_TYPE="<CLUSTER_TYPE>"
export K8S_CLUSTER_NAME="<CLUSTER_NAME>"
export DEPLOYMENT_ENVIRONMENT_NAME="<ENVIRONMENT>"
```

설치 프로그램은 `datadog` 네임스페이스에 Datadog Operator와 Datadog Agent도 설치합니다. Datadog은 Live Debugger, Dynamic Instrumentation, 원격 구성 샘플링, Continuous Profiler와 같은 DDOT SDK의 Datadog 전용 기능을 사용하기 위해 DDOT와 함께 Datadog Agent를 실행할 것을 권장합니다. 트레이스, 메트릭 및 로그는 여전히 OTLP를 통해 Collector로 전송됩니다. [Feature Compatibility](/opentelemetry/compatibility/#feature-compatibility)를 참조하세요. Datadog Agent를 건너뛰려면 `DD_AGENT_ENABLED=false`도 설정하세요. 이 설정이 없으면 해당 기능을 사용할 수 없습니다.

[Full-Host Profiler](/profiler/enabling/full_host/) (제한적 제공)도 설치하려면 `DD_HOST_PROFILER_ENABLED=true`을 설정하세요. 커널 5.10 이상을 사용하는 Linux 노드와 Kubernetes 1.30 이상이 필요합니다.

{{% /tab %}}
{{% tab "업스트림" %}}

```shell
export DD_API_KEY="<DATADOG_API_KEY>"
export DD_SITE="<DATADOG_SITE>"
export DD_INSTALL_FLOW=upstream
export K8S_CLUSTER_TYPE="<CLUSTER_TYPE>"
export K8S_CLUSTER_NAME="<CLUSTER_NAME>"
export DEPLOYMENT_ENVIRONMENT_NAME="<ENVIRONMENT>"
```

{{% /tab %}}
{{< /tabs >}}

다음 자리 표시자를 바꿉니다.

| 변수 | 값 |
|---|---|
| `DD_API_KEY` | Datadog API 키입니다. |
| `DD_SITE` | [Datadog 사이트][6]의 도메인입니다. 자세한 정보는 {{< region-param key=dd_datacenter code="true" >}}, it's {{< region-param key="dd_site" code="true" >}}. |
| `K8S_CLUSTER_TYPE` | `eks`, `gcp`, `aks` 또는 `other`. `eks`, `gcp` 및 `aks`의 경우, Collector가 클러스터 이름을 감지하므로 `K8S_CLUSTER_NAME`을 생략할 수 있습니다. |
| `K8S_CLUSTER_NAME` | `K8S_CLUSTER_TYPE`이 `other`일 때 설정합니다. 소문자, 숫자, 하이픈으로 구성된 Kubernetes 클러스터 이름입니다. Datadog은 이를 Kubernetes Explorer에 표시합니다. |
| `DEPLOYMENT_ENVIRONMENT_NAME` | `staging`와 같이 소문자, 숫자, 하이픈으로 구성된 모든 데이터의 `env` 태그입니다. 생략할 경우, 설치 프로그램은 `production`을 사용합니다. |

## 2. 설치 프로그램 실행 {#2-run-the-installer}

1. 설치 프로그램 실행:

   ```shell
   DD_INSTALL_SOURCE=docs bash -c "$(curl -fsSL https://raw.githubusercontent.com/DataDog/opentelemetry-examples/v0.1.0/guides/kubernetes/configuration/opentelemetry-kube-stack/install)"
   ```

2. OpenTelemetry Operator가 준비될 때까지 기다린 다음, 포드 목록을 확인합니다. OpenTelemetry Operator는 준비된 후에 시작되는 포드만 계측합니다.

   ```shell
   kubectl rollout status deployment/opentelemetry-kube-stack-opentelemetry-operator -n opentelemetry-operator-system --timeout=5m
   kubectl get pods -n opentelemetry-operator-system
   ```

   1~2분 내에 OpenTelemetry Operator, kube-state-metrics, `cluster` Collector 및 각 노드의 `daemon` Collector 하나가 `Running` 상태가 됩니다.

## 3. 애플리케이션 계측 {#3-instrument-your-application}

DDOT 경로에서 애플리케이션에 이미 SDK가 포함되어 있는 경우, 주석을 추가하기 전에 [기존 배포 조정][28]을 참조하세요.

1. 배포의 포드 템플릿에 언어 주석을 추가합니다. `<DEPLOYMENT_NAME>`과 `<NAMESPACE>`을 각각 Deployment 이름과 네임스페이스로 바꾸고, `<LANGUAGE>`을 `java`, `python`, `nodejs` 또는 `dotnet`로 바꿉니다.

   ```shell
   kubectl patch deployment <DEPLOYMENT_NAME> -n <NAMESPACE> --type merge -p '{"spec":{"template":{"metadata":{"annotations":{"instrumentation.opentelemetry.io/inject-<LANGUAGE>":"opentelemetry-operator-system/opentelemetry-kube-stack"}}}}}'
   kubectl rollout status deployment/<DEPLOYMENT_NAME> -n <NAMESPACE> --timeout=5m
   ```

   패치는 DDOT 경로에서는 DDOT SDK로, Upstream 경로에서는 업스트림 OpenTelemetry SDK로 포드를 계측하고 다시 시작합니다. 두 번째 명령은 다시 시작이 완료될 때까지 기다립니다. SDK가 `daemon` Collector로 데이터를 보내므로 엔드포인트를 설정할 필요가 없습니다.

2. 애플리케이션에 몇 가지 요청을 보내 트레이스를 생성합니다.

## 4. Datadog에서 데이터 확인{#4-verify-your-data-in-datadog}

데이터는 몇 분 내에 나타납니다. 다른 서비스 이름을 설정하지 않았다면 Deployment 이름이 `<SERVICE_NAME>`입니다. 1단계에서 설정한 값은 `<ENVIRONMENT>`입니다.

| 확인| 확인할 위치| 표시되는 내용|
|---|---|---|
| 서비스| [카탈로그][9]: 환경에 `<ENVIRONMENT>` 값을 설정하고 `<SERVICE_NAME>` 값을 검색합니다. | 요청, 오류 및 지연 시간이 표시되는 서비스 페이지 |
| 트레이스| [Trace Explorer][10]: `service:<SERVICE_NAME> env:<ENVIRONMENT>` 값을 검색합니다. | 열어서 스팬을 확인할 수 있는 트레이스 |
| 로그| [Log Explorer][15]: `service:<SERVICE_NAME> env:<ENVIRONMENT>` 값을 검색합니다. | 애플리케이션 로그 |

## 문제 해결 {#troubleshooting}

### Datadog에 데이터 없음 {#no-data-in-datadog}

`DD_SITE`가 Datadog 사이트와 일치하는지, API 키가 유효한지 확인하세요. `daemon` Collector의 로그에서 내보내기 오류를 검색하세요:

```shell
kubectl logs -n opentelemetry-operator-system daemonset/opentelemetry-kube-stack-daemon-collector | grep -iE "403|401|forbidden|exporting failed"
```

`403` 또는 `401`는 일반적으로 API 키나 사이트가 잘못되었음을 의미합니다.

### 서비스가 나타나지 않음 {#your-service-doesnt-appear}

주석이 애플리케이션의 언어를 지정하는지 확인하세요. 그렇다면 OpenTelemetry Operator가 준비되기 전에 포드가 시작되었을 가능성이 높습니다. 배포를 다시 시작하여 포드가 계측과 함께 시작되도록 하세요:

```shell
kubectl rollout restart deployment <DEPLOYMENT_NAME> -n <NAMESPACE>
```

자세한 도움말은 [OpenTelemetry 문제 해결][16]을 참조하세요.

## 구성 변경 {#change-your-configuration}

설치 프로그램은 자체 값 파일을 사용하여 [OpenTelemetry Kube Stack][7] Helm 차트를 설치합니다. 구성을 변경하려면 변경 사항을 값 파일에 넣으세요. 그런 다음 1단계의 변수를 설정한 상태에서 파일이 포함된 폴더에서 설치 프로그램을 다시 실행하세요.

```shell
DD_INSTALL_SOURCE=docs bash -c "$(curl -fsSL https://raw.githubusercontent.com/DataDog/opentelemetry-examples/v0.1.0/guides/kubernetes/configuration/opentelemetry-kube-stack/install)" install my-values.yaml
```

설치 프로그램은 자체 값 파일 위에 사용자의 파일을 적용합니다. 설정 가능한 항목은 [설치 프로그램의 README][24]를 참조하세요.

## 다음 단계 {#next-steps}

- **더 많은 서비스 계측**: [3단계](#3-instrument-your-application)에서와 같이 해당 Deployment에 주석을 추가하세요. 사용자 지정 스팬 및 메트릭을 추가하려면 [애플리케이션 계측][8]을 참조하세요.
- **데이터에 태그를 지정하기**: [통합 서비스 태깅][18]에서 Datadog이 `service.name`, `deployment.environment.name`, `service.version`을 사용하는 방법을 알아보세요.
- **Collector 직접 관리(선택 사항)**: 설치 프로그램 대신 자체 Helm 차트 또는 OpenTelemetry Operator 구성으로 Collector를 설치하고 관리하려면 [Kubernetes에 DDOT Collector 설치][19] 또는 [업스트림 OpenTelemetry Collector 설정][20]을 참조하세요.

## 설치 제거 {#uninstall}

<div class="alert alert-warning">제거 스크립트는 <code>opentelemetry-operator-system</code>, <code>cert-manager</code>, <code>datadog</code> namespaces. 또한 cert-manager, OpenTelemetry Operator 및 Datadog Operator에 대한 사용자 지정 리소스 정의도 삭제합니다. 그러면 별도로 설치한 Datadog Agent와 같이 다른 도구가 생성한 리소스를 포함하여 클러스터 내의 모든 일치하는 리소스가 제거됩니다.</div>

1. Deployment에서 주석을 제거합니다. 해당 파드가 계측 없이 다시 시작됩니다.

   ```shell
   kubectl patch deployment <DEPLOYMENT_NAME> -n <NAMESPACE> --type json -p '[{"op":"remove","path":"/spec/template/metadata/annotations/instrumentation.opentelemetry.io~1inject-<LANGUAGE>"}]'
   ```

2. 제거 스크립트를 실행하고 메시지가 표시되면 `yes`를 입력합니다.

   ```shell
   bash -c "$(curl -fsSL https://raw.githubusercontent.com/DataDog/opentelemetry-examples/v0.1.0/guides/kubernetes/configuration/opentelemetry-kube-stack/uninstall)"
   ```

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[4]: https://helm.sh/docs/intro/install/
[5]: /ko/account_management/api-app-keys/#api-keys
[6]: /ko/getting_started/site/
[7]: https://github.com/open-telemetry/opentelemetry-helm-charts/tree/main/charts/opentelemetry-kube-stack
[8]: /ko/opentelemetry/instrument/
[9]: https://app.datadoghq.com/software
[10]: https://app.datadoghq.com/apm/traces
[15]: https://app.datadoghq.com/logs
[16]: /ko/opentelemetry/troubleshooting/
[17]: /ko/opentelemetry/setup/
[18]: /ko/opentelemetry/correlate/#prerequisite-unified-service-tagging
[19]: /ko/opentelemetry/setup/ddot_collector/kubernetes/
[20]: /ko/opentelemetry/setup/collector_exporter/?tab=kubernetes
[24]: https://github.com/DataDog/opentelemetry-examples/tree/v0.1.0/guides/kubernetes/configuration/opentelemetry-kube-stack#readme
[25]: /ko/opentelemetry/#choose-a-setup
[28]: https://github.com/DataDog/opentelemetry-examples/blob/v0.1.0/guides/kubernetes/configuration/opentelemetry-kube-stack/ddot/ADAPT-EXISTING-CONFIG.md
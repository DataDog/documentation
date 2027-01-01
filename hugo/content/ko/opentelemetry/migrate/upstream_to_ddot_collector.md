---
description: Kubernetes에서 업스트림 OpenTelemetry Collector의 컨테이너 이미지를 변경하여 DDOT Collector로
  전환하고, 동일한 방식으로 원래 이미지로 다시 전환합니다.
further_reading:
- link: /opentelemetry/setup/ddot_collector/
  tag: 설명서
  text: DDOT Collector
- link: /opentelemetry/setup/ddot_collector/kubernetes/
  tag: 설명서
  text: Kubernetes에 DDOT Collector 설치
title: DDOT Collector로 마이그레이션
---
{{< callout header="false" btn_hidden="true" >}}
DDOT Collector는 미리 보기로 제공되고 있습니다.
{{< /callout >}}

## 개요 {#overview}

Kubernetes에서 업스트림 OpenTelemetry Collector의 컨테이너 이미지를 변경하여 [DDOT Collector][1]로 전환합니다. 파이프라인 구성은 그대로 유지됩니다. 원래 상태로 되돌리려면 원래 이미지를 복원합니다.

익스포터는 그대로 유지됩니다. OTLP HTTP 익스포터를 사용하는 파이프라인은 전환 후에도 계속 작동하며, DDOT Collector에 대해 Datadog이 권장하는 Datadog Exporter로 전환하는 것은 선택 사항입니다.

대신 새 Collector를 설정하려면 [Kubernetes에 DDOT Collector 설치][2]를 참조하세요. Datadog Agent와 함께 파이프라인을 실행하려면 [Agent의 Collector로 마이그레이션][3]을 참조하세요.

## 전환 전{#before-you-switch}

1. DDOT Collector에 구성에서 사용하는 모든 구성 요소가 포함되어 있는지 확인합니다. 구성의 수신기, 프로세서, 익스포터, 커넥터 및 확장을 [포함된 구성 요소][4]와 비교합니다. 구성에 DDOT Collector에 포함되지 않은 구성 요소가 사용되면 Collector가 시작되지 않습니다.
1. [Datadog API 키 저장][5]에 설명된 대로 Datadog API 키를 Kubernetes 보안 비밀에 저장합니다. DDOT Collector는 자신과 호스트에 대한 데이터를 Datadog으로 전송하므로 파이프라인에서 Datadog Exporter를 사용하지 않더라도 API 키가 필요합니다.
1. Collector 환경에 Operator용 `spec.env`, Collector Helm 차트용 `extraEnvs`, kube-stack용 `collectors.<COLLECTOR_NAME>.env` 변수를 추가합니다. 파이프라인 구성을 변경할 필요가 없습니다.

   ```yaml
   - name: DD_API_KEY
     valueFrom:
       secretKeyRef:
         name: datadog-secret
         key: api-key
   - name: DD_SITE
     valueFrom:
       secretKeyRef:
         name: datadog-secret
         key: site
   - name: K8S_NODE_NAME
     valueFrom:
       fieldRef:
         fieldPath: spec.nodeName
   - name: DD_HOSTNAME
     value: $(K8S_NODE_NAME)-<CLUSTER_NAME>
   ```

   `DD_HOSTNAME`을 사용하면 각 노드에 일관된 호스트 이름이 지정됩니다. 이 설정이 없으면 클라우드 공급자 메타데이터가 없는 노드 등에서 호스트 이름을 감지할 수 없는 경우 Collector가 종료됩니다. Kubernetes는 목록에서 앞서 정의된 변수에서만 `$(K8S_NODE_NAME)` 값을 확장하므로 `K8S_NODE_NAME` 항목을 `DD_HOSTNAME` 항목 위에 둡니다. `<CLUSTER_NAME>` 항목을 클러스터 이름으로 바꿉니다.

   Helm 차트(Collector 또는 kube-stack) 중 하나를 사용할 때 `K8S_NODE_NAME` 항목을 생략하고 `DD_HOSTNAME` 값을 `$(OTEL_K8S_NODE_NAME)-<CLUSTER_NAME>` 값으로 설정합니다. 두 차트 모두 항목 앞에 `OTEL_K8S_NODE_NAME`을 정의합니다.

1. 이미지 태그를 선택한 다음, 다음 단계에서 `<DDOT_VERSION>` 항목을 해당 태그로 바꿉니다. 사용 가능한 태그는 Docker Hub의 [datadog/ddot-collector][6]를 참조하세요.

   최신 릴리스는 `{{% version key="ddot_version" %}}`, which is based on OpenTelemetry Collector `v{{% version key="collector_version" %}}`. 현재 실행 중인 OpenTelemetry Collector 버전을 유지하려면 [OpenTelemetry Collector 버전][8]에서 일치하는 DDOT 버전을 선택하세요.

   버전 7.84.0 이상을 사용하세요. 이전 버전은 구성에서 Datadog Exporter를 사용하지 않을 때 시작에 실패할 수 있습니다.

## 이미지 {#change-the-image} 변경

{{< tabs >}}
{{% tab "Operator" %}}
`OpenTelemetryCollector` 리소스에서 `spec.image`을 설정합니다. 이 작업은 이 Collector만 변경합니다.

```yaml
apiVersion: opentelemetry.io/v1beta1
kind: OpenTelemetryCollector
metadata:
  name: <COLLECTOR_NAME>
spec:
  image: datadog/ddot-collector:<DDOT_VERSION>
```

변경 사항을 적용합니다.

```shell
kubectl apply -f <COLLECTOR_FILE>
```
{{% /tab %}}
{{% tab "Helm" %}}
1. Collector 차트 values 파일에서 `image.repository`와 `image.tag`을 설정합니다.

   ```yaml
   image:
     repository: datadog/ddot-collector
     tag: <DDOT_VERSION>
   ```

1. values 파일에서 `command.name`을 설정한 경우, 해당 항목을 제거합니다. DDOT Collector 이미지에는 `otelcol-contrib`과 같은 업스트림 바이너리가 포함되어 있지 않습니다.
1. 릴리스 이름과 차트 버전을 찾습니다. `CHART` 열에는 `opentelemetry-collector-{{% version key="otel_collector_chart_version" %}}`:

   ```shell
   helm list
   ```

1. 릴리스를 업그레이드합니다. 업그레이드 시 이미지만 변경되도록 `--version`을 현재 실행 중인 차트 버전으로 설정합니다.

   ```shell
   helm upgrade <RELEASE_NAME> open-telemetry/opentelemetry-collector \
     --version <CHART_VERSION> -f <VALUES_FILE>
   ```
{{% /tab %}}
{{% tab "Kube-stack" %}}
1. `opentelemetry-kube-stack` values 파일에서 Operator의 기본 Collector 이미지를 설정합니다.

   ```yaml
   opentelemetry-operator:
     manager:
       collectorImage:
         repository: datadog/ddot-collector
         tag: <DDOT_VERSION>
   ```

   이 이미지는 자체 `image`을 설정하지 않은 릴리스의 모든 Collector에 적용됩니다.

1. 릴리스 이름과 차트 버전을 찾습니다. `CHART` 열에 버전이 표시됩니다.

   ```shell
   helm list
   ```

1. 릴리스를 업그레이드합니다. 업그레이드 시 이미지만 변경되도록 `--version`을 현재 실행 중인 차트 버전으로 설정합니다.

   ```shell
   helm upgrade <RELEASE_NAME> open-telemetry/opentelemetry-kube-stack \
     --version <CHART_VERSION> -f <VALUES_FILE>
   ```

Operator가 다시 시작된 후 각 Collector를 업데이트합니다. 1분 정도 걸릴 수 있습니다.
{{% /tab %}}
{{< /tabs >}}

{{% site-region region="gov,gov2" %}}
<div class="alert alert-info">FED의 경우 태그를 사용하세요 <code>&lt;DDOT_VERSION&gt;-fips</code> FIPS 규격을 준수하는 DDOT 이미지용으로. <a href="/agent/configuration/fips-compliance/">FIPS 규정 준수</a>를 참조하세요.</div>
{{% /site-region %}}

## 전환 확인 {#check-the-switch}

1. 새 파드가 실행될 때까지 기다립니다. `<DAEMONSET_NAME>`을 Collector의 DaemonSet 이름으로 바꿉니다.
   - Operator: `<COLLECTOR_NAME>-collector`
   - Collector Helm 차트: `<RELEASE_NAME>-opentelemetry-collector-agent`
   - Kube-stack: `<RELEASE_NAME>-<COLLECTOR_NAME>-collector`

   ```shell
   kubectl rollout status daemonset/<DAEMONSET_NAME> --timeout=5m
   ```

1. 파드가 DDOT Collector 이미지를 실행하는지 확인합니다.

   ```shell
   kubectl get daemonset <DAEMONSET_NAME> -o jsonpath='{.spec.template.spec.containers[0].image}'
   ```

1. [설정 확인][7]에 설명된 대로 데이터가 Datadog에 도달하는지 확인합니다. 파드가 시작되지 않으면 [문제 해결](#troubleshooting)을 참조하세요.

## 다시 전환 {#switch-back}

이전에 사용한 이미지를 복원하고 : Operator의 경우 `kubectl apply`을 사용하거나 Helm 차트의 경우 `helm upgrade`을 사용하여 동일한 방식으로 변경 사항을 적용합니다. Operator의 경우, `spec.image`을 제거하여 Operator의 기본 이미지를 사용할 수도 있습니다. Collector 차트 값에서 `command.name`을 제거했다면 복원합니다.

DDOT Collector를 위해 추가한 변수(예: `DD_HOSTNAME`)는 그대로 두어도 됩니다. 업스트림 Collector는 이를 무시합니다.

## 문제 해결 {#troubleshooting}

Collector의 로그에서 다음 오류를 확인합니다.

```shell
kubectl logs daemonset/<DAEMONSET_NAME>
```

`'receivers' unknown type: "<NAME>"`
: 구성에 DDOT Collector에 포함되지 않은 구성 요소가 사용됩니다. 오류에는 `receivers` 또는 `exporters`과 같은 구성 요소 유형이 명시됩니다. 구성 요소를 제거하거나 원래 이미지로 다시 전환합니다.

`panic: config was not properly validated`
: Collector가 API 키를 찾을 수 없습니다. `DD_API_KEY`이 보안 비밀에서 설정되었는지, 해당 보안 비밀이 Collector의 네임스페이스에 있는지 확인합니다.

`unable to reliably determine the host name`
: [전환 전](#before-you-switch)에 설명된 대로 `DD_HOSTNAME`을 설정합니다. `DD_HOSTNAME`이 설정되어 있는데도 오류가 계속되면, 해당 값에 확장되지 않은 `$(K8S_NODE_NAME)` 또는 `$(OTEL_K8S_NODE_NAME)`이 포함되어 있지 않은지 확인합니다.

`exec: "/otelcol-contrib": stat /otelcol-contrib: no such file or directory`
: Collector 차트 값이 `command.name`을 설정합니다. 제거합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/opentelemetry/setup/ddot_collector/
[2]: /ko/opentelemetry/setup/ddot_collector/kubernetes/
[3]: /ko/opentelemetry/migrate/ddot_collector/
[4]: /ko/opentelemetry/setup/ddot_collector/#opentelemetry-collector-components
[5]: /ko/opentelemetry/setup/ddot_collector/kubernetes/#store-your-datadog-api-key
[6]: https://hub.docker.com/r/datadog/ddot-collector/tags
[7]: /ko/opentelemetry/setup/ddot_collector/kubernetes/#verify-the-setup
[8]: /ko/opentelemetry/setup/ddot_collector/#opentelemetry-collector-versions
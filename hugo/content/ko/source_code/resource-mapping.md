---
description: 주석을 사용하여 Kubernetes 클러스터 리소스를 배포에 사용된 소스 코드에 연결하는 방법을 알아보세요.
title: Source Code Integration을 위한 Kubernetes 리소스 매핑
---
Datadog의 소스 코드 및 리소스 매핑을 사용하면 클러스터 리소스를 소스 코드에 연결할 수 있습니다.
Kubernetes 주석을 사용하여 해당 리소스를 배포하는 데 사용된 소스 코드에 연결합니다.

## 구성 {#configuration}

`origin.datadoghq.com/location`에는 리소스가 배포된 방식에 따라 서로 다른 내용이 포함됩니다.

`metadata.annotations` 아래에 적절한 주석을 추가하세요.

{{< tabs >}}
{{% tab "원시 Kubernetes YAML" %}}
`kubectl`로 리소스를 배포한 경우, 다음 주석 형식을 사용하세요.

```yaml
origin.datadoghq.com/location: '{
	"repo": {
		"url": "<repo URL>",
		"targetRevision": "<SHA for commit being deployed>",
		"path": "<file path of the resource>"
	}
}'
```

{{% /tab %}}
{{% tab "Helm 차트" %}}
`helm`로 리소스를 배포한 경우, 사용해야 하는 주석 형식은 `helm install`의 호출 방식에 따라 달라집니다.
가능한 방법은 다음과 같습니다.

{{% collapse-content title="차트 참조" level="h3" expanded=false id="chart-reference" %}}

차트가 압축 해제된 형태로 Git 저장소에 저장되어 있을 때 이 옵션을 사용하세요.

`helm install <release> <chart/path>` 설치 명령을 사용하세요.

다음 주석 형식을 사용하세요.

```yaml
origin.datadoghq.com/location: '{
  "helm": {
    "repoURL": "<repo where the chart and values.yaml files are stored>",
    "targetRevision": "<commit SHA of repoURL>",
    "valuesPath": ["location of values.yaml files relative to <repoURL>"],
    "chartPath": "<chart/path> relative to <repoURL>"
  }
}'
```

{{% /collapse-content %}}
{{% collapse-content title="패키지된 차트 경로" level="h3" expanded=false id="path-to-chart" %}}

차트가 아카이브 형태로 Git 저장소에 저장되어 있을 때 이 옵션을 사용하세요.

`helm install <release> <chart/path/arch-x.y.z.tgz>` 설치 명령을 사용하세요.

다음 주석 형식을 사용하세요.

```yaml
origin.datadoghq.com/location: '{
  "helm": {
    "repoURL": "<repo where the chart and values.yaml files are stored>",
    "targetRevision": "<commit SHA of repoURL>",
    "valuesPath": ["location of values.yaml files relative to <repoURL>"],
    "chartPath": "<chart/path/arch-x.y.z.tgz relative to repoURL>"
  }
}'
```

{{% /collapse-content %}}
{{% collapse-content title="압축 해제된 차트 디렉터리 경로" level="h3" expanded=false id="path-to-unpacked-chart" %}}

차트가 현재 Git 저장소 어딘가에 저장되어 있고 설치 중에 압축이 해제될 때 이 옵션을 사용하세요.

`helm install <release> <unpacked/path/dir>` 설치 명령을 사용하세요.

다음 주석 형식을 사용하세요.

```yaml
origin.datadoghq.com/location: '{
  "helm": {
    "chartURL": "<URL of the chart>",
    "repoURL": "<repo where the values.yaml files are stored>",
    "targetRevision": "<commit SHA of repoURL>",
    "valuesPath": ["location of values.yaml files relative to <repoURL>"],
    "chartPath": "<unpacked/path/dir relative to repoURL>"
  }
}'
```

{{% /collapse-content %}}
{{% collapse-content title="절대 URL" level="h3" expanded=false id="absolute-url" %}}

`helm install mynginx https://example.com/charts/nginx-1.2.3.tgz` 설치 명령을 사용하세요.

다음 주석 형식을 사용하세요.

```yaml
origin.datadoghq.com/location: '{
  "helm": {
    "chartURL": "<URL in the format https://example.com/charts/nginx-1.2.3.tgz>",
    "repoURL": "<repo where the values.yaml files are stored>",
    "targetRevision": "<commit SHA of repoURL>",
    "valuesPath": ["location of values.yaml files relative to <repoURL>"]
  }
}'
```

{{% /collapse-content %}}
{{% collapse-content title="차트 참조 및 리포지토리 URL" level="h3" expanded=false id="chart-reference-and-repo" %}}

`helm install --repo https://example.com/charts/ mynginx nginx` 설치 명령을 사용하세요.

다음 주석 형식을 사용하세요.

```yaml
origin.datadoghq.com/location: '{
  "helm": {
    "chartURL": "<URL in the format https://example.com/charts/nginx>",
    "repoURL": "<repo where the values.yaml files are stored>",
    "targetRevision": "<commit SHA of repoURL>",
    "valuesPath": ["location of values.yaml files relative to <repoURL>"]
  }
}'
```

{{% /collapse-content %}}
{{% collapse-content title="OCI 레지스트리" level="h3" expanded=false id="oci-registries" %}}

`helm install mynginx --version 1.2.3 oci://example.com/charts/nginx` 설치 명령을 사용하세요.

다음 주석 형식을 사용하세요.

```yaml
origin.datadoghq.com/location: '{
  "helm": {
    "chartURL": "<URL in the format oci://example.com/charts/nginx>",
    "repoURL": "<repo where the values.yaml files are stored>",
    "targetRevision": "<commit SHA of repoURL>",
    "valuesPath": ["location of `values.yaml` files relative to <repoURL>"]
  }
}'
```

{{% /collapse-content %}}

Helm 사용 사례의 경우, Datadog은 설치할 수 있는 오픈 소스 Helm 플러그인을 제공합니다.
이 플러그인을 사용하면 주석을 자동으로 추가할 수 있습니다. [GitHub](https://github.com/DataDog/helm-plugin)에서 플러그인 리포지토리를 확인하세요.

{{% /tab %}}
{{< /tabs >}}
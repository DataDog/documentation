---
description: アノテーションを使用して、Kubernetes クラスターリソースをそれらのデプロイに使用されたソースコードに接続する方法を学びます。
title: ソースコード統合のための Kubernetes リソースマッピング
---
Datadog のソースコードとリソースのマッピングを使用すると、クラスターリソースを
Kubernetes アノテーションを使って、そのデプロイに使用されたソースコードに関連付けることができます。

## 構成 {#configuration}

`origin.datadoghq.com/location`には、リソースがどのようにデプロイされたかに応じて異なるコンテンツが含まれます。

`metadata.annotations`の下に、適切なアノテーションを以下のように追加します。

{{< tabs >}}
{{% tab "生の Kubernetes YAML(YAML Ain't Markup Language)" %}}
`kubectl`を使用してリソースをデプロイした場合は、次のアノテーション形式を使用します。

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
{{% tab "Helm チャート" %}}
`helm`を使用してリソースをデプロイした場合、使用する必要があるアノテーション形式は`helm install`の呼び出し方法によって異なります。
これを行うには、以下の方法があります。

{{% collapse-content title="チャート参照" level="h3" expanded=false id="chart-reference" %}}

チャートが Git リポジトリに展開された形式で保存されている場合は、このオプションを使用します。

インストールコマンド`helm install <release> <chart/path>`を使用します。

次のアノテーション形式を使用します。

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
{{% collapse-content title="パッケージ化されたチャートへのパス" level="h3" expanded=false id="path-to-chart" %}}

チャートが Git リポジトリにアーカイブ形式で保存されている場合は、このオプションを使用します。

インストールコマンド`helm install <release> <chart/path/arch-x.y.z.tgz>`を使用します。

次のアノテーション形式を使用します。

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
{{% collapse-content title="展開されたチャートディレクトリへのパス" level="h3" expanded=false id="path-to-unpacked-chart" %}}

チャートが現在の Git リポジトリ内のどこかに保存されており、インストール中に展開される場合は、このオプションを使用します。

インストールコマンド`helm install <release> <unpacked/path/dir>`を使用します。

次のアノテーション形式を使用します。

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
{{% collapse-content title="絶対 URL(Uniform Resource Locator)" level="h3" expanded=false id="absolute-url" %}}

インストールコマンド`helm install mynginx https://example.com/charts/nginx-1.2.3.tgz`を使用します。

次のアノテーション形式を使用します。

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
{{% collapse-content title="チャート参照およびリポジトリ URL" level="h3" expanded=false id="chart-reference-and-repo" %}}

インストールコマンド`helm install --repo https://example.com/charts/ mynginx nginx`を使用します。

次のアノテーション形式を使用します。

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
{{% collapse-content title="OCI(Open Container Initiative) レジストリ" level="h3" expanded=false id="oci-registries" %}}

インストールコマンド`helm install mynginx --version 1.2.3 oci://example.com/charts/nginx`を使用します。

次のアノテーション形式を使用します。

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

Helm のユースケースでは、Datadog が提供するオープンソースの Helm プラグインをインストールして、
アノテーションを自動的に追加するために使用できます。[GitHub](https://github.com/DataDog/helm-plugin) のプラグインリポジトリを確認します。

{{% /tab %}}
{{< /tabs >}}
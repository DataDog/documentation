---
title: Infrastructure Monitoring を使用しない Cloud Security のセットアップ
---
## クラウドプロバイダーでの Cloud Security のセットアップ {#set-up-cloud-security-with-your-cloud-provider}

Agent の有無にかかわらず Cloud Security をセットアップできるほか、Infrastructure Monitoring を使用せずにセットアップすることもできます。これにより、Custom Metrics を含むメトリクスデータの送信が無効になり、ホストが Datadog に表示されなくなります。

### AWS {#aws}

1. Datadog の [AWS インテグレーション設定ページ][2] に移動します。
1. {{< ui >}}Configuration{{< /ui >}} タブで、Cloud Security を有効にするアカウントを選択します。<br />必要なアカウントが表示されない場合は、{{< ui >}}Add AWS Account(s){{< /ui >}} をクリックし、画面の指示に従って追加します。
1. 選択したアカウントで Infrastructure Monitoring をオフにするには、アカウント番号の下にある {{< ui >}}Metric Collection{{< /ui >}} タブに移動し、{{< ui >}}disable metric collection{{< /ui >}} リンクをクリックします。次に、{{< ui >}}Disable Metric Collection{{< /ui >}} をクリックして確定します。
1. {{< ui >}}Resource Collection{{< /ui >}} タブで、{{< ui >}}Enable Resource Collection{{< /ui >}} トグルをオンに切り替えます。
1. {{< ui >}}Save{{< /ui >}} をクリックしてセットアップを完了します。

**注**: Cloud Security の設定で [リソース評価フィルター][1] を設定し、セキュリティ保護が必要なホストの数を制限します。

### Azure {#azure}

1. Datadog の [Azure インテグレーション設定ページ][3] に移動します。
1. Cloud Security を有効にするクライアント ID またはサブスクリプションを選択します。<br />必要なクライアント ID が表示されない場合は、{{< ui >}}Add New App Registration{{< /ui >}} をクリックし、画面の指示に従って追加します。
1. 選択したアカウントで Infrastructure Monitoring をオフにするには、クライアント ID の下にある {{< ui >}}Metric Collection{{< /ui >}} タブに移動し、{{< ui >}}Enable Metric Collection{{< /ui >}} トグルをオフにします。
1. {{< ui >}}Resource Collection{{< /ui >}} タブで、{{< ui >}}Enable Resource Collection{{< /ui >}} トグルをオンにします。
1. {{< ui >}}Save{{< /ui >}} をクリックしてセットアップを完了します。

**注**: Cloud Security の設定で [リソース評価フィルター][1] を設定し、セキュリティ保護が必要なホストの数を制限します。

### Google Cloud Platform {#google-cloud-platform}

1. Datadog の [Google Cloud Platform 設定ページ][4] に移動します。
1. Cloud Security を有効にするサービスアカウントを選択します。<br />必要なアカウントが表示されない場合は、{{< ui >}}Add GCP Account{{< /ui >}} をクリックし、画面の指示に従って追加します。
1. 選択したアカウントで Infrastructure Monitoring をオフにするには、アカウント名の下にある {{< ui >}}Metric Collection{{< /ui >}} タブに移動します。次に、[Metric Collection](メトリクス収集) テーブルの上にある {{< ui >}}Disable All{{< /ui >}} をクリックします。
1. {{< ui >}}Resource Collection{{< /ui >}} タブで、{{< ui >}}Enable Resource Collection{{< /ui >}} トグルをオンに切り替えます。
1. {{< ui >}}Save{{< /ui >}} をクリックしてセットアップを完了します。

**注**: Cloud Security の設定で [リソース評価フィルター][1] を設定し、セキュリティ保護が必要なホストの数を制限します。

### Oracle Cloud Infrastructure {#oracle-cloud-infrastructure}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Oracle Cloud Infrastructure (OCI) は、選択したサイトではサポートされていません ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

1. Datadog の [Oracle Cloud Infrastructure 設定ページ][5] に移動します。
1. Cloud Security を有効にするテナンシーを選択します。<br />必要なテナンシーが表示されない場合は、{{< ui >}}Add New Tenancy{{< /ui >}} をクリックし、画面の指示に従って追加します。
1. 選択したテナンシーで Infrastructure Monitoring をオフにするには、テナンシー名の下にある {{< ui >}}Metric Collection{{< /ui >}} タブに移動します。次に、[Metric Collection] テーブルの上にある {{< ui >}}Disable All{{< /ui >}} をクリックします。
1. {{< ui >}}Resource Collection{{< /ui >}} タブで、{{< ui >}}Enable Resource Collection{{< /ui >}} トグルをオンに切り替えます。
1. {{< ui >}}Save{{< /ui >}} をクリックしてセットアップを完了します。

**注**: Cloud Security の設定で [リソース評価フィルター][1] を設定し、セキュリティ保護が必要なホストの数を制限します。

## Datadog Agent のセットアップ {#set-up-the-datadog-agent}

Datadog Agent を使用している場合は、Agent 7.46 以降を実行する必要があります。

{{< tabs >}}
{{% tab "ホスト " %}}

1. [datadog.yaml 設定ファイル][1] を開きます。
2. 設定ファイルの任意の場所に、以下の設定で `enable_payloads` をトップレベル属性として追加します。

    ```yaml
    enable_payloads:
        series: false
        events: false
        service_checks: false
        sketches: false
    ```

3. [Agent を Cloud Security 用に構成する][2]。
4. [Agent を再起動する][3]。

[1]: /ja/agent/configuration/agent-configuration-files/
[2]: /ja/security/cloud_security_management/setup/agent
[3]: /ja/agent/configuration/agent-commands/#restart-the-agent
{{% /tab %}}
{{% tab "Docker" %}}

Docker コンテナ化された Agent を使用している場合は、[Agent の Cloud Security 設定][4] に以下の環境変数を追加し、それぞれの値を `false` に設定します。

```shell
-e DD_ENABLE_PAYLOADS_EVENTS=false \
-e DD_ENABLE_PAYLOADS_SERIES=false \
-e DD_ENABLE_PAYLOADS_SERVICE_CHECKS=false \
-e DD_ENABLE_PAYLOADS_SKETCHES=false \
```

[4]: /ja/security/cloud_security_management/setup/agent/docker/

{{% /tab %}}
{{% tab "Kubernetes" %}}

Kubernetes で Agent をデプロイしている場合は、[Agent の Cloud Security 設定][5] に加えて、Helm チャートに以下の変更を加えます。

```yaml
datadog:
[...]
  processAgent:
    processCollection: false
    containerCollection: false
[...]
  env:
    - name: DD_ENABLE_PAYLOADS_EVENTS
      value: "false"
    - name: DD_ENABLE_PAYLOADS_SERIES
      value: "false"
    - name: DD_ENABLE_PAYLOADS_SERVICE_CHECKS
      value: "false"
    - name: DD_ENABLE_PAYLOADS_SKETCHES
      value: "false"
```
[5]: /ja/security/cloud_security_management/setup/agent/kubernetes?tab=helm
{{% /tab %}}
{{< /tabs >}}

[1]: /ja/security/cloud_security_management/guide/resource_evaluation_filters/
[2]: https://app.datadoghq.com/integrations/amazon-web-services
[3]: https://app.datadoghq.com/integrations/azure
[4]: https://app.datadoghq.com/integrations/google-cloud-platform
[5]: https://app.datadoghq.com/integrations/oracle-cloud-infrastructure
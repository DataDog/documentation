---
description: AWS PrivateLink エンドポイントを構成し、クロスリージョン設定を含む内部 VPC 接続を介して Datadog にテレメトリデータを安全に送信します。
further_reading:
- link: https://www.datadoghq.com/architecture/using-cross-region-aws-privatelink-to-send-telemetry-to-datadog/
  tag: アーキテクチャセンター
  text: クロスリージョン AWS PrivateLink を使用して Datadog にテレメトリを送信する
- link: /agent/logs
  tag: ドキュメント
  text: Agent によるログ収集を有効にする
- link: /integrations/amazon_web_services/#log-collection
  tag: ドキュメント
  text: AWS サービスからログを収集する
- link: https://www.datadoghq.com/architecture/connect-to-datadog-over-aws-privatelink/
  tag: アーキテクチャセンター
  text: AWS PrivateLink を介して Datadog に接続する
- link: https://www.datadoghq.com/architecture/connect-to-datadog-over-aws-privatelink-using-aws-transit-gateway/
  tag: アーキテクチャセンター
  text: AWS Transit Gateway を使用して AWS PrivateLink 経由で Datadog に接続する
- link: https://www.datadoghq.com/architecture/connect-to-datadog-over-aws-privatelink-using-aws-vpc-peering/
  tag: アーキテクチャセンター
  text: AWS VPC ピアリングを使用して AWS PrivateLink 経由で Datadog に接続する
- link: https://www.datadoghq.com/blog/datadog-aws-cross-region-privatelink/
  tag: ブログ
  text: AWS PrivateLink を使用したクロスリージョンの Datadog 接続でコストを削減し、セキュリティを強化する
title: AWS PrivateLink を介して Datadog に接続する
---
{{% site-region region="us3,us5,eu,gov,gov2" %}}
<div class="alert alert-danger">Datadog PrivateLink は、選択された Datadog サイトをサポートしていません。</div>
{{% /site-region %}}

{{% site-region region="us,ap1,ap2,uk1" %}}

## 概要 {#overview}

このガイドでは、Datadog で使用するための [AWS PrivateLink][11] の構成方法について説明します。全体的なプロセスは、ローカルの Datadog Agent がデータを送信できる内部エンドポイントを VPC に構成する手順で構成されます。その後、VPC エンドポイントは Datadog の VPC 内にあるエンドポイントとピアリングされます。

{{< img src="agent/guide/private_link/vpc_diagram_schema.png" alt="VPC ダイアグラムスキーマ" >}}

Datadog は、**{{< region-param key="aws_region" >}}** で AWS PrivateLink のエンドポイントを公開します。
- 同じリージョンで Datadog トラフィックをルーティングする必要がある場合は、[同じリージョンから接続する](#connect-from-the-same-region)の手順に従ってエンドポイントを設定します。
- 他のリージョンから {{< region-param key="aws_region" >}} にある Datadog の PrivateLink サービスにトラフィックをルーティングするには、Datadog は[クロスリージョン PrivateLink エンドポイント](?tab=crossregionprivatelinkendpoints#connect-from-other-regions)を推奨します。[クロスリージョン PrivateLink][11] を使用すると、異なる AWS リージョンにまたがる VPC 間の接続を確立できます。これにより、異なるリージョンの VPC リソース同士がプライベート IP アドレスで通信できるようになります。または、[VPC ピアリング](?tab=vpcpeering#connect-from-other-regions)を使用します。

## 同じリージョンから接続する {#connect-from-the-same-region}

1. AWS マネジメントコンソールを任意のリージョンに接続します。
1. VPC ダッシュボードの {{< ui >}}PrivateLink and Lattice{{< /ui >}} で {{< ui >}}Endpoints{{< /ui >}} を選択します。
1. {{< ui >}}Create Endpoint{{< /ui >}} をクリックします。
   {{< img src="agent/guide/private-link-vpc.png" alt="VPC ダッシュボードのエンドポイントページ" style="width:90%;" >}}
1. [{{< ui >}}Find service by name{{< /ui >}}] (名前でサービスを検索) を選択します。
1. [_Service Name_] (サービス名) テキストボックスに、AWS PrivateLink を構築するサービスの名前を入力します。

    {{< img src="agent/guide/private_link/vpc_service_name.png" alt="VPC サービス名" style="width:70%;" >}}

{{% site-region region="ap1" %}}
AP1 の DNS レコードおよび VPC サービスエンドポイントをすべて確認するには、「[VPC エンドポイントサービス ID](#vpc-endpoint-service-ids)」を参照してください。
{{% /site-region %}}
{{% site-region region="us" %}}
US1 の DNS レコードおよび VPC サービスエンドポイントをすべて確認するには、「[VPC エンドポイントサービス ID](#vpc-endpoint-service-ids)」を参照してください。
{{% /site-region %}}
{{% site-region region="ap2" %}}
AP2 の DNS レコードおよび VPC サービスエンドポイントをすべて確認するには、「[VPC エンドポイントサービス ID](#vpc-endpoint-service-ids)」を参照してください。
{{% /site-region %}}

{{% site-region region="uk1" %}}
UK1 の DNS レコードおよび VPC サービスエンドポイントをすべて確認するには、「[VPC エンドポイントサービス ID](#vpc-endpoint-service-ids)」を参照してください。
{{% /site-region %}}

4. [{{< ui >}}Verify{{< /ui >}}] (検証) をクリックします。_Service name found_ と表示されない場合は、[Datadog サポート][14]にお問い合わせください。
5. Datadog の VPC サービスエンドポイントとピアリングする VPC およびサブネットを選択します。
6. [{{< ui >}}Enable DNS name{{< /ui >}}] (DNS 名を有効化) で、[_Enable for this endpoint_] (このエンドポイントに対して有効化する) がオンになっていることを確認します。

   {{< img src="agent/guide/private_link/enabled_dns_private.png" alt="DNS プライベートを有効にする" style="width:80%;" >}}

7. 任意のセキュリティグループを選択し、この VPC エンドポイントにトラフィックを送信できる送信元の範囲を指定します。

    **注**: **セキュリティグループは、TCP ポート `443`** のインバウンドトラフィックを許可する必要があります。

8. 画面下部の [{{< ui >}}Create endpoint{{< /ui >}}] (エンドポイントの作成) をクリックします。作成が完了すると、以下が表示されます。

   {{< img src="agent/guide/private_link/vpc_endpoint_created.png" alt="VPC エンドポイントが作成されました" style="width:60%;" >}}

9. VPC エンドポイントの ID をクリックして、ステータスを確認します。
10. ステータスが [_Pending_] (保留中) から [_Available_] (使用可能) に変わるまで待ちます。これには最大で 10 分かかることがあります。[_Available_] と表示されたら、AWS PrivateLink を利用できます。

    {{< img src="agent/guide/private_link/vpc_status.png" alt="VPC ステータス" style="width:60%;" >}}

11. バージョン v6.19 または v7.19 より古い Datadog Agent を実行している場合、ログデータを収集するには、Agent が HTTPS 経由でログを送信するように構成されていることを確認してください。データがまだない場合は、[Agent `datadog.yaml` コンフィギュレーションファイル][15]に以下を追加します。

    ```yaml
    logs_config:
        force_use_http: true
    ```

    If you are using the container Agent, set the following environment variable instead:

    ```
    DD_LOGS_CONFIG_FORCE_USE_HTTP=true
    ```

    This configuration is required when sending logs to Datadog with AWS PrivateLink and the Datadog Agent, and is not required for the Lambda Extension. For more details, see [Agent log collection][16].

12. Lambda Extension で、環境変数 `DD_API_KEY_SECRET_ARN` で指定した ARN を使って AWS Secrets Manager から Datadog API キーを読み込む場合、[Secrets Manager 用の VPC エンドポイントを作成][17]する必要があります。

13. [Agent を再起動][13]し、AWS PrivateLink 経由で Datadog にデータを送信します。

## 他のリージョンから接続する {#connect-from-other-regions}

{{< tabs >}}
{{% tab "クロスリージョン PrivateLink エンドポイント" %}}
1. AWS マネジメントコンソールを任意のリージョンに接続します。
1. VPC ダッシュボードの {{< ui >}}PrivateLink and Lattice{{< /ui >}} で {{< ui >}}Endpoints{{< /ui >}} を選択します。
1. {{< ui >}}Create Endpoint{{< /ui >}} をクリックします。
   {{< img src="agent/guide/private-link-vpc.png" alt="VPC ダッシュボードのエンドポイントページ" style="width:90%;" >}}
1. VPC インターフェイスエンドポイントの設定を構成する
   1. オプションで、[{{< ui >}}Name tag{{< /ui >}}] (名前タグ) を入力します。
   1. [{{< ui >}}Type{{< /ui >}}] (タイプ) で、[{{< ui >}}PrivateLink Ready partner services{{< /ui >}}] (PrivateLink 対応パートナーサービス) を選択します。
1. クロスリージョンサポート付きのインターフェイスエンドポイントを検出し、構成します。
   1. [{{< ui >}}Service name{{< /ui >}}] (サービス名) で、以下の[テーブル](#privatelink-service-names)から有効な PrivateLink サービス名をサービス名欄に入力します。
   1. [{{< ui >}}Service region{{< /ui >}}] (サービスリージョン) で、[{{< ui >}}Enable Cross Region endpoint{{< /ui >}}] (リージョン間エンドポイントの有効化) をクリックし、[**{{< region-param key="aws_private_link_cross_region" >}}**] を選択します。
   1. [{{< ui >}}Verify service{{< /ui >}}] (サービスの検証) をクリックし、_サービス名が確認されました_という通知が表示されるまで待ちます。
      **注**: 上記の手順を完了した後もサービスの確認ができない場合は、[Datadog サポート][1]にお問い合わせください。
1. [{{< ui >}}Network Settings{{< /ui >}}] (ネットワーク設定) で、VPC インターフェイスエンドポイントをデプロイするための VPC を選択します。
1. [{{< ui >}}Enable DNS name{{< /ui >}}] オプションがチェックされていることを確認します。
1. [{{< ui >}}Subnets{{< /ui >}}] (サブネット) で、インターフェイスエンドポイント用 VPC の 1 つ以上のサブネットを選択します。
1. [{{< ui >}}Security Groups{{< /ui >}}] (セキュリティグループ) で、VPC エンドポイントにトラフィックを送信できるセキュリティグループを選択します。

   **注**: セキュリティグループは、TCP ポート 443 のインバウンドトラフィックを許可する必要があります。
1. オプションで、[{{< ui >}}Name tag{{< /ui >}}] を指定し、[{{< ui >}}Create endpoint{{< /ui >}}] (エンドポイントを作成) をクリックします。
1. エンドポイントステータスが [{{< ui >}}Pending{{< /ui >}}] から [{{< ui >}}Available{{< /ui >}}] に更新されるまで数分待ちます。これには最大で 10 分かかることがあります。予想以上に時間がかかる場合は、[Datadog サポート][1]にお問い合わせください。

エンドポイントステータスが [{{< ui >}}Available{{< /ui >}}] に更新された後、このエンドポイントを利用し、クロスリージョン AWS PrivateLink エンドポイントを使用して Datadog にテレメトリを送信できます。

## PrivateLink サービス名 {#privatelink-service-names}

{{% site-region region="ap1" %}}
AP1 の DNS レコードおよび VPC サービスエンドポイントをすべて確認するには、「[VPC エンドポイントサービス ID](#vpc-endpoint-service-ids)」を参照してください。
{{% /site-region %}}
{{% site-region region="ap2" %}}
AP2 の DNS レコードおよび VPC サービスエンドポイントをすべて確認するには、「[VPC エンドポイントサービス ID](#vpc-endpoint-service-ids)」を参照してください。
{{% /site-region %}}

{{% site-region region="us" %}}
US1 の DNS レコードおよび VPC サービスエンドポイントをすべて確認するには、「[VPC エンドポイントサービス ID](#vpc-endpoint-service-ids)」を参照してください。
{{% /site-region %}}
{{% site-region region="uk1" %}}
UK1 の DNS レコードおよび VPC サービスエンドポイントをすべて確認するには、「[VPC エンドポイントサービス ID](#vpc-endpoint-service-ids)」を参照してください。
{{% /site-region %}}

**注**: クロスリージョン PrivateLink は CloudWatch メトリクスを送信しません。詳細については、[AWS PrivateLink の CloudWatch メトリクス][2]を参照してください。

[1]: /ja/help/
[2]: https://docs.aws.amazon.com/vpc/latest/privatelink/privatelink-cloudwatch-metrics.html
{{% /tab %}}

{{% tab "VPC ピアリング" %}}
1. AWS Console をリージョン **{{< region-param key="aws_region" >}}** に接続し、VPC エンドポイントを作成します。

{{< img src="agent/guide/private_link/create_vpc_endpoint.png" alt="VPC エンドポイントを作成する" style="width:80%;" >}}

2. [{{< ui >}}Find service by name{{< /ui >}}] を選択します。
3. [_Service Name_] テキストボックスに、AWS PrivateLink を構築するサービスの名前を入力します。

{{< img src="agent/guide/private_link/vpc_service_name.png" alt="VPC サービス名" style="width:90%;" >}}

{{% site-region region="ap1" %}}
AP1 の DNS レコードおよび VPC サービスエンドポイントをすべて確認するには、「[VPC エンドポイントサービス ID](#vpc-endpoint-service-ids)」を参照してください。
{{% /site-region %}}
{{% site-region region="us" %}}
US1 の DNS レコードおよび VPC サービスエンドポイントをすべて確認するには、「[VPC エンドポイントサービス ID](#vpc-endpoint-service-ids)」を参照してください。
{{% /site-region %}}
{{% site-region region="ap2" %}}
AP2 の DNS レコードおよび VPC サービスエンドポイントをすべて確認するには、「[VPC エンドポイントサービス ID](#vpc-endpoint-service-ids)」を参照してください。
{{% /site-region %}}

{{% site-region region="uk1" %}}
UK1 の DNS レコードおよび VPC サービスエンドポイントをすべて確認するには、「[VPC エンドポイントサービス ID](#vpc-endpoint-service-ids)」を参照してください。
{{% /site-region %}}

4. [{{< ui >}}Verify{{< /ui >}}] (検証) をクリックします。_Service name found_ と表示されない場合は、[Datadog サポート][1]にお問い合わせください。

5. 次に、Datadog の VPC サービスエンドポイントとピアリングする VPC およびサブネットを選択します。VPC ピアリングでは DNS を手動で構成する必要があるため、[{{< ui >}}Enable DNS name{{< /ui >}}] は選択しないでください。

6. 任意のセキュリティグループを選択し、この VPC エンドポイントにトラフィックを送信できる送信元の範囲を指定します。

    **注**: **セキュリティグループは、TCP ポート `443`** のインバウンドトラフィックを許可する必要があります。

7. 画面下部の [{{< ui >}}Create endpoint{{< /ui >}}] をクリックします。作成が完了すると、以下が表示されます。

{{< img src="agent/guide/private_link/vpc_endpoint_created.png" alt="VPC エンドポイントが作成されました" style="width:80%;" >}}

8. VPC エンドポイントの ID をクリックして、ステータスを確認します。
9. ステータスが [_Pending_] から [_Available_] に変わるまで待ちます。これには最大で 10 分かかることがあります。
10. エンドポイントが作成されたら、VPC ピアリングを使って、別のリージョンでも PrivateLink エンドポイントを利用して PrivateLink 経由で Datadog にテレメトリを送信できるようにします。詳しくは、AWS の [VPC ピアリング接続での作業][2]ページをご覧ください。

{{< img src="agent/guide/private_link/vpc_status.png" alt="VPC ステータス" style="width:80%;" >}}

### Amazon Route53 {#amazon-route53}

1. AWS PrivateLink のエンドポイントを作成した各サービスに対して、[Route53 プライベートホストゾーン][3]を作成します。そのプライベートホストゾーンを {{< region-param key="aws_region" code="true" >}}の VPC に関連付けます。

{{< img src="agent/guide/private_link/create-a-route53-private-hosted-zone.png" alt="Route53 プライベートホストゾーンを作成する" style="width:80%;" >}}

以下のリストを使用して、サービスおよび DNS 名を Datadog の各部にマッピングします。

{{% site-region region="ap1" %}}
AP1 の DNS レコードおよび VPC サービスエンドポイントをすべて確認するには、「[VPC エンドポイントサービス ID](#vpc-endpoint-service-ids)」を参照してください。
{{% /site-region %}}
{{% site-region region="us" %}}
US1 の DNS レコードおよび VPC サービスエンドポイントをすべて確認するには、「[VPC エンドポイントサービス ID](#vpc-endpoint-service-ids)」を参照してください。
{{% /site-region %}}
{{% site-region region="ap2" %}}
AP2 の DNS レコードおよび VPC サービスエンドポイントをすべて確認するには、「[VPC エンドポイントサービス ID](#vpc-endpoint-service-ids)」を参照してください。
{{% /site-region %}}

{{% site-region region="uk1" %}}
UK1 の DNS レコードおよび VPC サービスエンドポイントをすべて確認するには、「[VPC エンドポイントサービス ID](#vpc-endpoint-service-ids)」を参照してください。
{{% /site-region %}}

  また、AWS API の `DescribeVpcEndpointServices` を問い合わせるか、次の CLI コマンドを使用してもこの情報を見つけることができます。

  ```bash
  aws ec2 describe-vpc-endpoint-services --service-names <service-name>`
  ```

  たとえば、次のリージョンの Datadog メトリクスエンドポイントの場合 ( {{< region-param key="aws_region" code="true" >}}):

<div class="site-region-container">
  <div class="highlight">
    <pre tabindex="0" class="chroma"><code class="language-bash" data-lang="bash"><span class="line">aws ec2 describe-vpc-endpoint-services --service-names {{< region-param key="aws_private_link_metrics_service_name" >}} | jq '.ServiceDetails[0].PrivateDnsName'</span></code></pre>
  </div>
</div>

これは、Agent トラフィックの発信元となる VPC と関連付けるために必要な、プライベートホストゾーン名である <code>metrics.agent.{{< region-param key="dd_site" >}}</code>を返します。このレコードを上書きすると、メトリクスに関連するインテークホスト名がすべて取得されます。

2. それぞれの新しい Route53 プライベートホストゾーン内に、同じ名前で A レコードを作成します。[{{< ui >}}Alias{{< /ui >}}] (エイリアス) オプションをオンにし、[{{< ui >}}Route traffic to{{< /ui >}}] (トラフィックのルーティング先) で、[{{< ui >}}Alias to VPC endpoint{{< /ui >}}] (VPC エンドポイントのエイリアス)、[**{{< region-param key="aws_region" >}}**] を選択し、DNS 名と関連付けられた VPC エンドポイントの DNS 名を入力します。**注**:
      - DNS 名を取得するには、「[エンドポイントサービスのプライベート DNS 名構成ドキュメントを表示する][4]」を参照してください。
      Agent はバージョン付きのエンドポイント (例:<code>[version]-app.agent.{{< region-param key="dd_site" >}}</code> ) にテレメトリを送信します。エンドポイントでは CNAME エイリアスを通じて <code>metrics.agent.{{< region-param key="dd_site" >}}</code> に解決されます。そのため、ユーザー側で行う必要があるのは、 <code>metrics.agent.{{< region-param key="dd_site" >}}</code>のプライベートホストゾーンの設定のみです。

{{< img src="agent/guide/private_link/create-an-a-record.png" alt="A レコードを作成する" style="width:90%;" >}}

3. Datadog PrivateLink のエンドポイントを含む {{< region-param key="aws_region" code="true" >}} の VPC と、Datadog Agent を実行する地域の VPC の間で、VPC ピアリングとルーティングを構成します。

4. VPC が異なる AWS アカウントにある場合、続行する前に Datadog Agent を含む VPC が Route53 プライベートホストゾーンとの関連付けを許可されている必要があります。Datadog Agent が実行する VPC のリージョンと VPC ID を使用して、各 Route53 プライベートホストゾーンに対して [VPC 関連付け承認][5]を作成します。このオプションは、AWS Console では利用できません。AWS CLI、SDK、または API を使用して構成する必要があります。

5. Route53 ホストゾーンを編集して、他のリージョンの VPC を追加します。

{{< img src="agent/guide/private_link/edit-route53-hosted-zone.png" alt="Route53 プライベートホストゾーンを編集する" style="width:80%;" >}}

6. プライベートホストゾーン (PHZ) が接続されている VPC では、特定の設定、特に `enableDnsHostnames` と `enableDnsSupport` をオンにする必要があります。「[プライベートホストゾーンを使用する際の注意点][6]」を参照してください。

7. [Agent を再起動][7]し、AWS PrivateLink 経由で Datadog にデータを送信します。

#### DNS の解決と接続のトラブルシューティング{#troubleshooting-dns-resolution-and-connectivity}

DNS 名が、 {{< region-param key="aws_region" code="true" >}}の VPC の CIDR ブロックに含まれる IP アドレスに解決され、`port 443` への接続に成功するはずです。

{{< img src="agent/guide/private_link/successful-setup.png" alt="443 番ポートへの接続に成功" style="width:80%;" >}}

DNS がパブリック IP アドレスに解決している場合、Route53 ゾーンが代替地域の VPC に関連付けられて**いない**か、A レコードが存在しないことが原因です。

DNS は正しく解決されているのに、`port 443` への接続に失敗する場合、VPC のピアリングまたはルーティングの構成が間違っているか、または {{< region-param key="aws_region" code="true" >}}で、ポート 443 で VPC の CIDR ブロック宛ての送信が許可されていない可能性があります。

プライベートホストゾーン (PHZ) が接続されている VPC は、いくつかの設定をオンにする必要があります。具体的には、PHZ が関連付けられている VPC で、`enableDnsHostnames` と `enableDnsSupport` がオンになっている必要があります。「[Amazon VPC 設定][6]」を参照してください。

### Datadog Agent {#datadog-agent}

1. ログデータを収集する場合は、Agent が HTTPS 経由でログを送信するように構成されていることを確認してください。データがまだない場合は、[Agent `datadog.yaml` コンフィギュレーションファイル][8]に以下を追加します。

    ```yaml
    logs_config:
        force_use_http: true
    ```

    If you are using the container Agent, set the following environment variable instead:

    ```
    DD_LOGS_CONFIG_FORCE_USE_HTTP=true
    ```

    This configuration is required when sending logs to Datadog with AWS PrivateLink and the Datadog Agent, and is not required for the Lambda Extension. For more details, see [Agent log collection][9].

2. Lambda Extension で、環境変数 `DD_API_KEY_SECRET_ARN` で指定した ARN を使って AWS Secrets Manager から Datadog API キーを読み込む場合、[Secrets Manager 用の VPC エンドポイントを作成][10]する必要があります。

3. [Agent を再起動][7]します。

[1]: /ja/help/
[2]: https://docs.aws.amazon.com/vpc/latest/peering/working-with-vpc-peering.html
[3]: https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/hosted-zones-private.html
[4]: https://docs.aws.amazon.com/vpc/latest/privatelink/view-vpc-endpoint-service-dns-name.html
[5]: https://docs.amazonaws.cn/en_us/Route53/latest/DeveloperGuide/hosted-zone-private-associate-vpcs-different-accounts.html
[6]: https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/hosted-zone-private-considerations.html#hosted-zone-private-considerations-vpc-settings
[7]: /ja/agent/configuration/agent-commands/?tab=agentv6v7#restart-the-agent
[8]: /ja/agent/configuration/agent-configuration-files/#agent-main-configuration-file
[9]: /ja/agent/logs/?tab=tailexistingfiles#send-logs-over-https
[10]: https://docs.aws.amazon.com/secretsmanager/latest/userguide/vpc-endpoint-overview.html
{{% /tab %}}
{{< /tabs >}}

[11]: https://aws.amazon.com/privatelink/
[12]: https://docs.aws.amazon.com/vpc/latest/peering/what-is-vpc-peering.html
[13]: /ja/agent/configuration/agent-commands/#restart-the-agent
[14]: /ja/help/
[15]: /ja/agent/configuration/agent-configuration-files/#agent-main-configuration-file
[16]: /ja/agent/logs/?tab=tailexistingfiles#send-logs-over-https
[17]: https://docs.aws.amazon.com/secretsmanager/latest/userguide/vpc-endpoint-overview.html

{{% site-region region="us" %}}
## VPC エンドポイントサービス ID {#vpc-endpoint-service-ids}

US1 では、PrivateLink に 2 階層の DNS アーキテクチャを採用しています。顧客向けの各 DNS レコードは、専用の `color.intake.datadoghq.com` VPC エンドポイントアドレスにマッピングされます。特定のアンカーアドレスに対して VPC エンドポイントを設定すると、そのアドレスにマッピングされるすべての顧客向けレコードが対象となります。

使用する Datadog 機能に合わせて設定すべき VPC エンドポイントを特定するには、以下のテーブルを使用してください。ワイルドカードのエントリは、リストに記載されていない任意のサブドメインに一致します。

**注**: 以下のテーブルにおいて、`---` は中間アンカーアドレスのない直接的な VPC サービスエンドポイントであることを示します。
| 名前 | アンカー | VPC エンドポイントサービス ID |
|---|---|---|
| `webhook-intake.datadoghq.com` | `azure.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-02bee2072b5c3c226` |
| `webhooks-http-intake.logs.datadoghq.com` | `azure.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-02bee2072b5c3c226` |
| `metrics.agent.datadoghq.com` | `beige.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-0df08d4bc4daa83d4` |
| `process.datadoghq.com` | `bisque.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-092ee1696115128a7` |
| `*.integrations.otlp.datadoghq.com` | `brown.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-00192e92115cbcc75` |
| `opamp.datadoghq.com` | `brown.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-00192e92115cbcc75` |
| `otlp.datadoghq.com` | `brown.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-00192e92115cbcc75` |
| `mcp.datadoghq.com` | `cornsilk.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-058a75ceea85a9175` |
| `agenthealth-intake.datadoghq.com` | `cyan.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-0b3292e3efce2a445` |
| `ci-intake.datadoghq.com` | `cyan.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-0b3292e3efce2a445` |
| `cicodescan-intake.datadoghq.com` | `cyan.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-0b3292e3efce2a445` |
| `citestcov-intake.datadoghq.com` | `cyan.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-0b3292e3efce2a445` |
| `citestcycle-intake.datadoghq.com` | `cyan.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-0b3292e3efce2a445` |
| `cloudplatform-intake.datadoghq.com` | `cyan.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-0b3292e3efce2a445` |
| `contimage-intake.datadoghq.com` | `cyan.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-0b3292e3efce2a445` |
| `contlcycle-intake.datadoghq.com` | `cyan.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-0b3292e3efce2a445` |
| `cws-intake.datadoghq.com` | `cyan.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-0b3292e3efce2a445` |
| `debugger-intake.datadoghq.com` | `cyan.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-0b3292e3efce2a445` |
| `error-tracking-intake.datadoghq.com` | `cyan.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-0b3292e3efce2a445` |
| `event-management-intake.datadoghq.com` | `cyan.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-0b3292e3efce2a445` |
| `event-platform-intake.datadoghq.com` | `cyan.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-0b3292e3efce2a445` |
| `feed-intake.datadoghq.com` | `cyan.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-0b3292e3efce2a445` |
| `instrumentation-telemetry-intake.datadoghq.com` | `cyan.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-0b3292e3efce2a445` |
| `kubeops-intake.datadoghq.com` | `cyan.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-0b3292e3efce2a445` |
| `llmobs-intake.datadoghq.com` | `cyan.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-0b3292e3efce2a445` |
| `ndm-intake.datadoghq.com` | `cyan.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-0b3292e3efce2a445` |
| `ndmflow-intake.datadoghq.com` | `cyan.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-0b3292e3efce2a445` |
| `netpath-intake.datadoghq.com` | `cyan.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-0b3292e3efce2a445` |
| `ocimetrics-intake.datadoghq.com` | `cyan.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-0b3292e3efce2a445` |
| `resources-intake.datadoghq.com` | `cyan.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-0b3292e3efce2a445` |
| `sbom-intake.datadoghq.com` | `cyan.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-0b3292e3efce2a445` |
| `sds-intake.datadoghq.com` | `cyan.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-0b3292e3efce2a445` |
| `sentry-intake.datadoghq.com` | `cyan.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-0b3292e3efce2a445` |
| `snmp-traps-intake.datadoghq.com` | `cyan.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-0b3292e3efce2a445` |
| `softinv-intake.datadoghq.com` | `cyan.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-0b3292e3efce2a445` |
| `http-intake.logs.datadoghq.com` | `gold.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-0771479c6e0a3e78c` |
| `lambda-http-intake.logs.datadoghq.com` | `gold.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-0771479c6e0a3e78c` |
| `obpipeline-intake.datadoghq.com` | `gold.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-0771479c6e0a3e78c` |
| `iam-rum-intake.datadoghq.com` | `gray.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-0a3b2d86676122d8d` |
| `rum-http-intake.logs.datadoghq.com` | `gray.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-0a3b2d86676122d8d` |
| `rum.browser-intake-datadoghq.com` | `gray.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-0a3b2d86676122d8d` |
| `cireport-intake.datadoghq.com` | `khaki.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-0e90293b1d7e07493` |
| `data-obs-intake.datadoghq.com` | `lime.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-0ee865cd1c0a7ba32` |
| `trace.agent.datadoghq.com` | `lime.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-0ee865cd1c0a7ba32` |
| `orchestrator.datadoghq.com` | `linen.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-0fdf3a096bf56cc3c` |
| `network-devices.datadoghq.com` | `olive.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-05e3bfec4501e714d` |
| `*.datadoghq.com` | `orange.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-0b67fd56f90bd3c41` |
| `*.api.datadoghq.com` | `orchid.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-07895350fd0109264` |
| `*.synthetics.datadoghq.com` | `orchid.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-07895350fd0109264` |
| `api.datadoghq.com` | `orchid.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-07895350fd0109264` |
| `intake.synthetics.datadoghq.com` | `orchid.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-07895350fd0109264` |
| `quota.browser-intake-datadoghq.com` | `orchid.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-07895350fd0109264` |
| `synthetics.datadoghq.com` | `orchid.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-07895350fd0109264` |
| `sourcemap-intake.datadoghq.com` | `plum.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-064ac68ae9d8cd604` |
| `runtime-security-http-intake.logs.datadoghq.com` | `red.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-0578c90bbd36f1258` |
| `cspm-intake.datadoghq.com` | `snow.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-0846d60dc799572f5` |
| `aws-kinesis-http-intake.logs.datadoghq.com` | `tan.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-03803a9b8cd428b32` |
| `eventbridge-intake.logs.datadoghq.com` | `tan.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-03803a9b8cd428b32` |
| `awsmetrics-intake.datadoghq.com` | `teal.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-0dcc91a63c64b565e` |
| `config.datadoghq.com` | `violet.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-07e4b660e69dd78e3` |
| `dbm-metrics-intake.datadoghq.com` | `white.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-0453781fcd06eb283` |
| `dbquery-intake.datadoghq.com` | `white.intake.datadoghq.com` | `com.amazonaws.vpce.us-east-1.vpce-svc-0453781fcd06eb283` |
| `agent-http-intake.logs.datadoghq.com` | `---` | `com.amazonaws.vpce.us-east-1.vpce-svc-025a56b9187ac1f63` |
| `intake.profile.datadoghq.com` | `---` | `com.amazonaws.vpce.us-east-1.vpce-svc-022ae36a7b2472029` |

{{% /site-region %}}

{{% site-region region="ap2" %}}
## VPC エンドポイントサービス ID {#vpc-endpoint-service-ids-1}

AP2 では、PrivateLink に 2 階層の DNS アーキテクチャを採用しています。顧客向けの各 DNS レコードは、専用の `color.intake.ap2.datadoghq.com` VPC エンドポイントアドレスにマッピングされます。特定のアンカーアドレスに対して VPC エンドポイントを設定すると、そのアドレスにマッピングされるすべての顧客向けレコードが対象となります。

使用する Datadog 機能に合わせて設定すべき VPC エンドポイントを特定するには、以下のテーブルを使用してください。具体的な DNS レコードがワイルドカードより優先されます。たとえば、`*.agent.ap2.datadoghq.com` が `beige.intake.ap2.datadoghq.com` を指している場合でも、`trace.agent.ap2.datadoghq.com` は `lime.intake.ap2.datadoghq.com` に解決されます。

| 名前 | アンカー | VPC エンドポイントサービス ID |
|---|---|---|
| `gcp-intake.logs.ap2.datadoghq.com` | `aqua.intake.ap2.datadoghq.com` | `com.amazonaws.vpce.ap-southeast-2.vpce-svc-01b61a61d21fc7273` |
| `*.agent.ap2.datadoghq.com` | `beige.intake.ap2.datadoghq.com` | `com.amazonaws.vpce.ap-southeast-2.vpce-svc-06a30d6a016b746ff` |
| `agent.ap2.datadoghq.com` | `beige.intake.ap2.datadoghq.com` | `com.amazonaws.vpce.ap-southeast-2.vpce-svc-06a30d6a016b746ff` |
| `process.ap2.datadoghq.com` | `bisque.intake.ap2.datadoghq.com` | `com.amazonaws.vpce.ap-southeast-2.vpce-svc-0c26ca335d93a68b5` |
| `*.integrations.otlp.ap2.datadoghq.com` | `brown.intake.ap2.datadoghq.com` | `com.amazonaws.vpce.ap-southeast-2.vpce-svc-04c61207a01a73496` |
| `opamp.ap2.datadoghq.com` | `brown.intake.ap2.datadoghq.com` | `com.amazonaws.vpce.ap-southeast-2.vpce-svc-04c61207a01a73496` |
| `otlp.ap2.datadoghq.com` | `brown.intake.ap2.datadoghq.com` | `com.amazonaws.vpce.ap-southeast-2.vpce-svc-04c61207a01a73496` |
| `agenthealth-intake.ap2.datadoghq.com` | `cyan.intake.ap2.datadoghq.com` | `com.amazonaws.vpce.ap-southeast-2.vpce-svc-0d936da0e6a30d3cd` |
| `awsmetrics-intake.ap2.datadoghq.com` | `cyan.intake.ap2.datadoghq.com` | `com.amazonaws.vpce.ap-southeast-2.vpce-svc-0d936da0e6a30d3cd` |
| `ci-intake.ap2.datadoghq.com` | `cyan.intake.ap2.datadoghq.com` | `com.amazonaws.vpce.ap-southeast-2.vpce-svc-0d936da0e6a30d3cd` |
| `cicodescan-intake.ap2.datadoghq.com` | `cyan.intake.ap2.datadoghq.com` | `com.amazonaws.vpce.ap-southeast-2.vpce-svc-0d936da0e6a30d3cd` |
| `cireport-intake.ap2.datadoghq.com` | `cyan.intake.ap2.datadoghq.com` | `com.amazonaws.vpce.ap-southeast-2.vpce-svc-0d936da0e6a30d3cd` |
| `citestcov-intake.ap2.datadoghq.com` | `cyan.intake.ap2.datadoghq.com` | `com.amazonaws.vpce.ap-southeast-2.vpce-svc-0d936da0e6a30d3cd` |
| `citestcycle-intake.ap2.datadoghq.com` | `cyan.intake.ap2.datadoghq.com` | `com.amazonaws.vpce.ap-southeast-2.vpce-svc-0d936da0e6a30d3cd` |
| `cloudplatform-intake.ap2.datadoghq.com` | `cyan.intake.ap2.datadoghq.com` | `com.amazonaws.vpce.ap-southeast-2.vpce-svc-0d936da0e6a30d3cd` |
| `contimage-intake.ap2.datadoghq.com` | `cyan.intake.ap2.datadoghq.com` | `com.amazonaws.vpce.ap-southeast-2.vpce-svc-0d936da0e6a30d3cd` |
| `contlcycle-intake.ap2.datadoghq.com` | `cyan.intake.ap2.datadoghq.com` | `com.amazonaws.vpce.ap-southeast-2.vpce-svc-0d936da0e6a30d3cd` |
| `cspm-intake.ap2.datadoghq.com` | `cyan.intake.ap2.datadoghq.com` | `com.amazonaws.vpce.ap-southeast-2.vpce-svc-0d936da0e6a30d3cd` |
| `cws-intake.ap2.datadoghq.com` | `cyan.intake.ap2.datadoghq.com` | `com.amazonaws.vpce.ap-southeast-2.vpce-svc-0d936da0e6a30d3cd` |
| `debugger-intake.ap2.datadoghq.com` | `cyan.intake.ap2.datadoghq.com` | `com.amazonaws.vpce.ap-southeast-2.vpce-svc-0d936da0e6a30d3cd` |
| `error-tracking-intake.ap2.datadoghq.com` | `cyan.intake.ap2.datadoghq.com` | `com.amazonaws.vpce.ap-southeast-2.vpce-svc-0d936da0e6a30d3cd` |
| `event-management-intake.ap2.datadoghq.com` | `cyan.intake.ap2.datadoghq.com` | `com.amazonaws.vpce.ap-southeast-2.vpce-svc-0d936da0e6a30d3cd` |
| `instrumentation-telemetry-intake.ap2.datadoghq.com` | `cyan.intake.ap2.datadoghq.com` | `com.amazonaws.vpce.ap-southeast-2.vpce-svc-0d936da0e6a30d3cd` |
| `intake.profile.ap2.datadoghq.com` | `cyan.intake.ap2.datadoghq.com` | `com.amazonaws.vpce.ap-southeast-2.vpce-svc-0d936da0e6a30d3cd` |
| `kubeops-intake.ap2.datadoghq.com` | `cyan.intake.ap2.datadoghq.com` | `com.amazonaws.vpce.ap-southeast-2.vpce-svc-0d936da0e6a30d3cd` |
| `llmobs-intake.ap2.datadoghq.com` | `cyan.intake.ap2.datadoghq.com` | `com.amazonaws.vpce.ap-southeast-2.vpce-svc-0d936da0e6a30d3cd` |
| `ndm-intake.ap2.datadoghq.com` | `cyan.intake.ap2.datadoghq.com` | `com.amazonaws.vpce.ap-southeast-2.vpce-svc-0d936da0e6a30d3cd` |
| `ndmflow-intake.ap2.datadoghq.com` | `cyan.intake.ap2.datadoghq.com` | `com.amazonaws.vpce.ap-southeast-2.vpce-svc-0d936da0e6a30d3cd` |
| `netpath-intake.ap2.datadoghq.com` | `cyan.intake.ap2.datadoghq.com` | `com.amazonaws.vpce.ap-southeast-2.vpce-svc-0d936da0e6a30d3cd` |
| `ocimetrics-intake.ap2.datadoghq.com` | `cyan.intake.ap2.datadoghq.com` | `com.amazonaws.vpce.ap-southeast-2.vpce-svc-0d936da0e6a30d3cd` |
| `resources-intake.ap2.datadoghq.com` | `cyan.intake.ap2.datadoghq.com` | `com.amazonaws.vpce.ap-southeast-2.vpce-svc-0d936da0e6a30d3cd` |
| `sbom-intake.ap2.datadoghq.com` | `cyan.intake.ap2.datadoghq.com` | `com.amazonaws.vpce.ap-southeast-2.vpce-svc-0d936da0e6a30d3cd` |
| `sds-intake.ap2.datadoghq.com` | `cyan.intake.ap2.datadoghq.com` | `com.amazonaws.vpce.ap-southeast-2.vpce-svc-0d936da0e6a30d3cd` |
| `sentry-intake.ap2.datadoghq.com` | `cyan.intake.ap2.datadoghq.com` | `com.amazonaws.vpce.ap-southeast-2.vpce-svc-0d936da0e6a30d3cd` |
| `snmp-traps-intake.ap2.datadoghq.com` | `cyan.intake.ap2.datadoghq.com` | `com.amazonaws.vpce.ap-southeast-2.vpce-svc-0d936da0e6a30d3cd` |
| `softinv-intake.ap2.datadoghq.com` | `cyan.intake.ap2.datadoghq.com` | `com.amazonaws.vpce.ap-southeast-2.vpce-svc-0d936da0e6a30d3cd` |
| `webhook-intake.ap2.datadoghq.com` | `cyan.intake.ap2.datadoghq.com` | `com.amazonaws.vpce.ap-southeast-2.vpce-svc-0d936da0e6a30d3cd` |
| `agent-http-intake.logs.ap2.datadoghq.com` | `gold.intake.ap2.datadoghq.com` | `com.amazonaws.vpce.ap-southeast-2.vpce-svc-06460db30a7cfdace` |
| `aws-kinesis-http-intake.logs.ap2.datadoghq.com` | `gold.intake.ap2.datadoghq.com` | `com.amazonaws.vpce.ap-southeast-2.vpce-svc-06460db30a7cfdace` |
| `eventbridge-intake.logs.ap2.datadoghq.com` | `gold.intake.ap2.datadoghq.com` | `com.amazonaws.vpce.ap-southeast-2.vpce-svc-06460db30a7cfdace` |
| `http-intake.logs.ap2.datadoghq.com` | `gold.intake.ap2.datadoghq.com` | `com.amazonaws.vpce.ap-southeast-2.vpce-svc-06460db30a7cfdace` |
| `lambda-http-intake.logs.ap2.datadoghq.com` | `gold.intake.ap2.datadoghq.com` | `com.amazonaws.vpce.ap-southeast-2.vpce-svc-06460db30a7cfdace` |
| `obpipeline-intake.ap2.datadoghq.com` | `gold.intake.ap2.datadoghq.com` | `com.amazonaws.vpce.ap-southeast-2.vpce-svc-06460db30a7cfdace` |
| `runtime-security-http-intake.logs.ap2.datadoghq.com` | `gold.intake.ap2.datadoghq.com` | `com.amazonaws.vpce.ap-southeast-2.vpce-svc-06460db30a7cfdace` |
| `data-obs-intake.ap2.datadoghq.com` | `lime.intake.ap2.datadoghq.com` | `com.amazonaws.vpce.ap-southeast-2.vpce-svc-0f3e01f4180b2ae09` |
| `trace.agent.ap2.datadoghq.com` | `lime.intake.ap2.datadoghq.com` | `com.amazonaws.vpce.ap-southeast-2.vpce-svc-0f3e01f4180b2ae09` |
| `orchestrator.ap2.datadoghq.com` | `linen.intake.ap2.datadoghq.com` | `com.amazonaws.vpce.ap-southeast-2.vpce-svc-031da3ffac78ef902` |
| `*.ap2.datadoghq.com` | `orange.intake.ap2.datadoghq.com` | `com.amazonaws.vpce.ap-southeast-2.vpce-svc-01911394f8bac8056` |
| `*.synthetics.ap2.datadoghq.com` | `orchid.intake.ap2.datadoghq.com` | `com.amazonaws.vpce.ap-southeast-2.vpce-svc-06ec78b291ce8020a` |
| `api.ap2.datadoghq.com` | `orchid.intake.ap2.datadoghq.com` | `com.amazonaws.vpce.ap-southeast-2.vpce-svc-06ec78b291ce8020a` |
| `quota.browser-intake-ap2-datadoghq.com` | `orchid.intake.ap2.datadoghq.com` | `com.amazonaws.vpce.ap-southeast-2.vpce-svc-06ec78b291ce8020a` |
| `synthetics.ap2.datadoghq.com` | `orchid.intake.ap2.datadoghq.com` | `com.amazonaws.vpce.ap-southeast-2.vpce-svc-06ec78b291ce8020a` |
| `sourcemap-intake.ap2.datadoghq.com` | `plum.intake.ap2.datadoghq.com` | `com.amazonaws.vpce.ap-southeast-2.vpce-svc-028e4348e80fa73f5` |
| `config.ap2.datadoghq.com` | `violet.intake.ap2.datadoghq.com` | `com.amazonaws.vpce.ap-southeast-2.vpce-svc-01f8f80f4cb97bd10` |
| `dbm-metrics-intake.ap2.datadoghq.com` | `white.intake.ap2.datadoghq.com` | `com.amazonaws.vpce.ap-southeast-2.vpce-svc-094469ee7a178f448` |
| `dbquery-intake.ap2.datadoghq.com` | `white.intake.ap2.datadoghq.com` | `com.amazonaws.vpce.ap-southeast-2.vpce-svc-094469ee7a178f448` |
{{% /site-region %}}

{{% /site-region %}}

{{% site-region region="ap1" %}}
## VPC エンドポイントサービス ID {#vpc-endpoint-service-ids-2}

AP1 では、PrivateLink に 2 階層の DNS アーキテクチャを採用しています。顧客向けの各 DNS レコードは、専用の `color.intake.ap1.datadoghq.com` VPC エンドポイントアドレスにマッピングされます。特定のアンカーアドレスに対して VPC エンドポイントを設定すると、そのアドレスにマッピングされるすべての顧客向けレコードが対象となります。

使用する Datadog 機能に合わせて設定すべき VPC エンドポイントを特定するには、以下のテーブルを使用してください。具体的な DNS レコードがワイルドカードより優先されます。たとえば、`*.agent.ap1.datadoghq.com` が `beige.intake.ap1.datadoghq.com` を指している場合でも、`trace.agent.ap1.datadoghq.com` は `lime.intake.ap1.datadoghq.com` に解決されます。

| 名前 | アンカー | VPC エンドポイントサービス ID |
|---|---|---|
| `gcp-intake.logs.ap1.datadoghq.com` | `aqua.intake.ap1.datadoghq.com` | `com.amazonaws.vpce.ap-northeast-1.vpce-svc-09f7e6da6e5ec2113` |
| `*.agent.ap1.datadoghq.com` | `beige.intake.ap1.datadoghq.com` | `com.amazonaws.vpce.ap-northeast-1.vpce-svc-05e201c57e0c97bcc` |
| `agent.ap1.datadoghq.com` | `beige.intake.ap1.datadoghq.com` | `com.amazonaws.vpce.ap-northeast-1.vpce-svc-05e201c57e0c97bcc` |
| `process.ap1.datadoghq.com` | `bisque.intake.ap1.datadoghq.com` | `com.amazonaws.vpce.ap-northeast-1.vpce-svc-03d339b15a9b93f40` |
| `*.integrations.otlp.ap1.datadoghq.com` | `brown.intake.ap1.datadoghq.com` | `com.amazonaws.vpce.ap-northeast-1.vpce-svc-05640166b98113e6f` |
| `opamp.ap1.datadoghq.com` | `brown.intake.ap1.datadoghq.com` | `com.amazonaws.vpce.ap-northeast-1.vpce-svc-05640166b98113e6f` |
| `otlp.ap1.datadoghq.com` | `brown.intake.ap1.datadoghq.com` | `com.amazonaws.vpce.ap-northeast-1.vpce-svc-05640166b98113e6f` |
| `agenthealth-intake.ap1.datadoghq.com` | `cyan.intake.ap1.datadoghq.com` | `com.amazonaws.vpce.ap-northeast-1.vpce-svc-0bd6602ff16778f3d` |
| `awsmetrics-intake.ap1.datadoghq.com` | `cyan.intake.ap1.datadoghq.com` | `com.amazonaws.vpce.ap-northeast-1.vpce-svc-0bd6602ff16778f3d` |
| `ci-intake.ap1.datadoghq.com` | `cyan.intake.ap1.datadoghq.com` | `com.amazonaws.vpce.ap-northeast-1.vpce-svc-0bd6602ff16778f3d` |
| `cicodescan-intake.ap1.datadoghq.com` | `cyan.intake.ap1.datadoghq.com` | `com.amazonaws.vpce.ap-northeast-1.vpce-svc-0bd6602ff16778f3d` |
| `cireport-intake.ap1.datadoghq.com` | `cyan.intake.ap1.datadoghq.com` | `com.amazonaws.vpce.ap-northeast-1.vpce-svc-0bd6602ff16778f3d` |
| `citestcov-intake.ap1.datadoghq.com` | `cyan.intake.ap1.datadoghq.com` | `com.amazonaws.vpce.ap-northeast-1.vpce-svc-0bd6602ff16778f3d` |
| `citestcycle-intake.ap1.datadoghq.com` | `cyan.intake.ap1.datadoghq.com` | `com.amazonaws.vpce.ap-northeast-1.vpce-svc-0bd6602ff16778f3d` |
| `cloudplatform-intake.ap1.datadoghq.com` | `cyan.intake.ap1.datadoghq.com` | `com.amazonaws.vpce.ap-northeast-1.vpce-svc-0bd6602ff16778f3d` |
| `contimage-intake.ap1.datadoghq.com` | `cyan.intake.ap1.datadoghq.com` | `com.amazonaws.vpce.ap-northeast-1.vpce-svc-0bd6602ff16778f3d` |
| `contlcycle-intake.ap1.datadoghq.com` | `cyan.intake.ap1.datadoghq.com` | `com.amazonaws.vpce.ap-northeast-1.vpce-svc-0bd6602ff16778f3d` |
| `cspm-intake.ap1.datadoghq.com` | `cyan.intake.ap1.datadoghq.com` | `com.amazonaws.vpce.ap-northeast-1.vpce-svc-0bd6602ff16778f3d` |
| `cws-intake.ap1.datadoghq.com` | `cyan.intake.ap1.datadoghq.com` | `com.amazonaws.vpce.ap-northeast-1.vpce-svc-0bd6602ff16778f3d` |
| `debugger-intake.ap1.datadoghq.com` | `cyan.intake.ap1.datadoghq.com` | `com.amazonaws.vpce.ap-northeast-1.vpce-svc-0bd6602ff16778f3d` |
| `error-tracking-intake.ap1.datadoghq.com` | `cyan.intake.ap1.datadoghq.com` | `com.amazonaws.vpce.ap-northeast-1.vpce-svc-0bd6602ff16778f3d` |
| `event-management-intake.ap1.datadoghq.com` | `cyan.intake.ap1.datadoghq.com` | `com.amazonaws.vpce.ap-northeast-1.vpce-svc-0bd6602ff16778f3d` |
| `instrumentation-telemetry-intake.ap1.datadoghq.com` | `cyan.intake.ap1.datadoghq.com` | `com.amazonaws.vpce.ap-northeast-1.vpce-svc-0bd6602ff16778f3d` |
| `intake.profile.ap1.datadoghq.com` | `cyan.intake.ap1.datadoghq.com` | `com.amazonaws.vpce.ap-northeast-1.vpce-svc-0bd6602ff16778f3d` |
| `kubeops-intake.ap1.datadoghq.com` | `cyan.intake.ap1.datadoghq.com` | `com.amazonaws.vpce.ap-northeast-1.vpce-svc-0bd6602ff16778f3d` |
| `llmobs-intake.ap1.datadoghq.com` | `cyan.intake.ap1.datadoghq.com` | `com.amazonaws.vpce.ap-northeast-1.vpce-svc-0bd6602ff16778f3d` |
| `ndm-intake.ap1.datadoghq.com` | `cyan.intake.ap1.datadoghq.com` | `com.amazonaws.vpce.ap-northeast-1.vpce-svc-0bd6602ff16778f3d` |
| `ndmflow-intake.ap1.datadoghq.com` | `cyan.intake.ap1.datadoghq.com` | `com.amazonaws.vpce.ap-northeast-1.vpce-svc-0bd6602ff16778f3d` |
| `netpath-intake.ap1.datadoghq.com` | `cyan.intake.ap1.datadoghq.com` | `com.amazonaws.vpce.ap-northeast-1.vpce-svc-0bd6602ff16778f3d` |
| `ocimetrics-intake.ap1.datadoghq.com` | `cyan.intake.ap1.datadoghq.com` | `com.amazonaws.vpce.ap-northeast-1.vpce-svc-0bd6602ff16778f3d` |
| `resources-intake.ap1.datadoghq.com` | `cyan.intake.ap1.datadoghq.com` | `com.amazonaws.vpce.ap-northeast-1.vpce-svc-0bd6602ff16778f3d` |
| `sbom-intake.ap1.datadoghq.com` | `cyan.intake.ap1.datadoghq.com` | `com.amazonaws.vpce.ap-northeast-1.vpce-svc-0bd6602ff16778f3d` |
| `sds-intake.ap1.datadoghq.com` | `cyan.intake.ap1.datadoghq.com` | `com.amazonaws.vpce.ap-northeast-1.vpce-svc-0bd6602ff16778f3d` |
| `sentry-intake.ap1.datadoghq.com` | `cyan.intake.ap1.datadoghq.com` | `com.amazonaws.vpce.ap-northeast-1.vpce-svc-0bd6602ff16778f3d` |
| `snmp-traps-intake.ap1.datadoghq.com` | `cyan.intake.ap1.datadoghq.com` | `com.amazonaws.vpce.ap-northeast-1.vpce-svc-0bd6602ff16778f3d` |
| `softinv-intake.ap1.datadoghq.com` | `cyan.intake.ap1.datadoghq.com` | `com.amazonaws.vpce.ap-northeast-1.vpce-svc-0bd6602ff16778f3d` |
| `webhook-intake.ap1.datadoghq.com` | `cyan.intake.ap1.datadoghq.com` | `com.amazonaws.vpce.ap-northeast-1.vpce-svc-0bd6602ff16778f3d` |
| `agent-http-intake.logs.ap1.datadoghq.com` | `gold.intake.ap1.datadoghq.com` | `com.amazonaws.vpce.ap-northeast-1.vpce-svc-0b5c8477c05c8bbdb` |
| `aws-kinesis-http-intake.logs.ap1.datadoghq.com` | `gold.intake.ap1.datadoghq.com` | `com.amazonaws.vpce.ap-northeast-1.vpce-svc-0b5c8477c05c8bbdb` |
| `eventbridge-intake.logs.ap1.datadoghq.com` | `gold.intake.ap1.datadoghq.com` | `com.amazonaws.vpce.ap-northeast-1.vpce-svc-0b5c8477c05c8bbdb` |
| `http-intake.logs.ap1.datadoghq.com` | `gold.intake.ap1.datadoghq.com` | `com.amazonaws.vpce.ap-northeast-1.vpce-svc-0b5c8477c05c8bbdb` |
| `lambda-http-intake.logs.ap1.datadoghq.com` | `gold.intake.ap1.datadoghq.com` | `com.amazonaws.vpce.ap-northeast-1.vpce-svc-0b5c8477c05c8bbdb` |
| `obpipeline-intake.ap1.datadoghq.com` | `gold.intake.ap1.datadoghq.com` | `com.amazonaws.vpce.ap-northeast-1.vpce-svc-0b5c8477c05c8bbdb` |
| `runtime-security-http-intake.logs.ap1.datadoghq.com` | `gold.intake.ap1.datadoghq.com` | `com.amazonaws.vpce.ap-northeast-1.vpce-svc-0b5c8477c05c8bbdb` |
| `data-obs-intake.ap1.datadoghq.com` | `lime.intake.ap1.datadoghq.com` | `com.amazonaws.vpce.ap-northeast-1.vpce-svc-0126c3bb53b5655bb` |
| `trace.agent.ap1.datadoghq.com` | `lime.intake.ap1.datadoghq.com` | `com.amazonaws.vpce.ap-northeast-1.vpce-svc-0126c3bb53b5655bb` |
| `orchestrator.ap1.datadoghq.com` | `linen.intake.ap1.datadoghq.com` | `com.amazonaws.vpce.ap-northeast-1.vpce-svc-0ef5fc837fc1ca22b` |
| `*.ap1.datadoghq.com` | `orange.intake.ap1.datadoghq.com` | `com.amazonaws.vpce.ap-northeast-1.vpce-svc-0526180aeb5173dcb` |
| `*.synthetics.ap1.datadoghq.com` | `orchid.intake.ap1.datadoghq.com` | `com.amazonaws.vpce.ap-northeast-1.vpce-svc-0e847a2951a0d615d` |
| `api.ap1.datadoghq.com` | `orchid.intake.ap1.datadoghq.com` | `com.amazonaws.vpce.ap-northeast-1.vpce-svc-0e847a2951a0d615d` |
| `quota.browser-intake-ap1-datadoghq.com` | `orchid.intake.ap1.datadoghq.com` | `com.amazonaws.vpce.ap-northeast-1.vpce-svc-0e847a2951a0d615d` |
| `synthetics.ap1.datadoghq.com` | `orchid.intake.ap1.datadoghq.com` | `com.amazonaws.vpce.ap-northeast-1.vpce-svc-0e847a2951a0d615d` |
| `sourcemap-intake.ap1.datadoghq.com` | `plum.intake.ap1.datadoghq.com` | `com.amazonaws.vpce.ap-northeast-1.vpce-svc-076c5c7eb3510acb8` |
| `config.ap1.datadoghq.com` | `violet.intake.ap1.datadoghq.com` | `com.amazonaws.vpce.ap-northeast-1.vpce-svc-00b64297ce9465d1e` |
| `dbm-metrics-intake.ap1.datadoghq.com` | `white.intake.ap1.datadoghq.com` | `com.amazonaws.vpce.ap-northeast-1.vpce-svc-00f42cb7530f78bdf` |
| `dbquery-intake.ap1.datadoghq.com` | `white.intake.ap1.datadoghq.com` | `com.amazonaws.vpce.ap-northeast-1.vpce-svc-00f42cb7530f78bdf` |
{{% /site-region %}}

{{% site-region region="uk1" %}}
## VPC エンドポイントサービス ID {#vpc-endpoint-service-ids-3}

UK1 では、PrivateLink に 2 階層の DNS アーキテクチャを採用しています。顧客向けの各 DNS レコードは、専用の `color.intake.uk1.datadoghq.com` VPC エンドポイントアドレスにマッピングされます。特定のアンカーアドレスに対して VPC エンドポイントを設定すると、そのアドレスにマッピングされるすべての顧客向けレコードが対象となります。

使用する Datadog 機能に合わせて設定すべき VPC エンドポイントを特定するには、以下のテーブルを使用してください。具体的な DNS レコードがワイルドカードより優先されます。たとえば、`*.agent.uk1.datadoghq.com` が `beige.intake.uk1.datadoghq.com` を指している場合でも、`trace.agent.uk1.datadoghq.com` は `lime.intake.uk1.datadoghq.com` に解決されます。

| 名前 | アンカー | VPC エンドポイントサービス ID |
|---|---|---|
| `gcp-intake.logs.uk1.datadoghq.com` | `aqua.intake.uk1.datadoghq.com` | `com.amazonaws.vpce.eu-west-2.vpce-svc-099b74a86151e7f91` |
| `*.agent.uk1.datadoghq.com` | `beige.intake.uk1.datadoghq.com` | `com.amazonaws.vpce.eu-west-2.vpce-svc-058a9de2dbf6959f9` |
| `agent.uk1.datadoghq.com` | `beige.intake.uk1.datadoghq.com` | `com.amazonaws.vpce.eu-west-2.vpce-svc-058a9de2dbf6959f9` |
| `process.uk1.datadoghq.com` | `bisque.intake.uk1.datadoghq.com` | `com.amazonaws.vpce.eu-west-2.vpce-svc-0fe52c96bfb6c5d0e` |
| `*.integrations.otlp.uk1.datadoghq.com` | `brown.intake.uk1.datadoghq.com` | `com.amazonaws.vpce.eu-west-2.vpce-svc-0d7e1e795a19787c9` |
| `opamp.uk1.datadoghq.com` | `brown.intake.uk1.datadoghq.com` | `com.amazonaws.vpce.eu-west-2.vpce-svc-0d7e1e795a19787c9` |
| `otlp.uk1.datadoghq.com` | `brown.intake.uk1.datadoghq.com` | `com.amazonaws.vpce.eu-west-2.vpce-svc-0d7e1e795a19787c9` |
| `mcp.uk1.datadoghq.com` | `cornsilk.intake.uk1.datadoghq.com` | `com.amazonaws.vpce.eu-west-2.vpce-svc-0d345b92b8a5e8743` |
| `agenthealth-intake.uk1.datadoghq.com` | `cyan.intake.uk1.datadoghq.com` | `com.amazonaws.vpce.eu-west-2.vpce-svc-01f4f12969c768c0c` |
| `awsmetrics-intake.uk1.datadoghq.com` | `cyan.intake.uk1.datadoghq.com` | `com.amazonaws.vpce.eu-west-2.vpce-svc-01f4f12969c768c0c` |
| `ci-intake.uk1.datadoghq.com` | `cyan.intake.uk1.datadoghq.com` | `com.amazonaws.vpce.eu-west-2.vpce-svc-01f4f12969c768c0c` |
| `cicodescan-intake.uk1.datadoghq.com` | `cyan.intake.uk1.datadoghq.com` | `com.amazonaws.vpce.eu-west-2.vpce-svc-01f4f12969c768c0c` |
| `cireport-intake.uk1.datadoghq.com` | `cyan.intake.uk1.datadoghq.com` | `com.amazonaws.vpce.eu-west-2.vpce-svc-01f4f12969c768c0c` |
| `citestcov-intake.uk1.datadoghq.com` | `cyan.intake.uk1.datadoghq.com` | `com.amazonaws.vpce.eu-west-2.vpce-svc-01f4f12969c768c0c` |
| `citestcycle-intake.uk1.datadoghq.com` | `cyan.intake.uk1.datadoghq.com` | `com.amazonaws.vpce.eu-west-2.vpce-svc-01f4f12969c768c0c` |
| `cloudplatform-intake.uk1.datadoghq.com` | `cyan.intake.uk1.datadoghq.com` | `com.amazonaws.vpce.eu-west-2.vpce-svc-01f4f12969c768c0c` |
| `contimage-intake.uk1.datadoghq.com` | `cyan.intake.uk1.datadoghq.com` | `com.amazonaws.vpce.eu-west-2.vpce-svc-01f4f12969c768c0c` |
| `contlcycle-intake.uk1.datadoghq.com` | `cyan.intake.uk1.datadoghq.com` | `com.amazonaws.vpce.eu-west-2.vpce-svc-01f4f12969c768c0c` |
| `cspm-intake.uk1.datadoghq.com` | `cyan.intake.uk1.datadoghq.com` | `com.amazonaws.vpce.eu-west-2.vpce-svc-01f4f12969c768c0c` |
| `cws-intake.uk1.datadoghq.com` | `cyan.intake.uk1.datadoghq.com` | `com.amazonaws.vpce.eu-west-2.vpce-svc-01f4f12969c768c0c` |
| `debugger-intake.uk1.datadoghq.com` | `cyan.intake.uk1.datadoghq.com` | `com.amazonaws.vpce.eu-west-2.vpce-svc-01f4f12969c768c0c` |
| `error-tracking-intake.uk1.datadoghq.com` | `cyan.intake.uk1.datadoghq.com` | `com.amazonaws.vpce.eu-west-2.vpce-svc-01f4f12969c768c0c` |
| `event-management-intake.uk1.datadoghq.com` | `cyan.intake.uk1.datadoghq.com` | `com.amazonaws.vpce.eu-west-2.vpce-svc-01f4f12969c768c0c` |
| `instrumentation-telemetry-intake.uk1.datadoghq.com` | `cyan.intake.uk1.datadoghq.com` | `com.amazonaws.vpce.eu-west-2.vpce-svc-01f4f12969c768c0c` |
| `intake.profile.uk1.datadoghq.com` | `cyan.intake.uk1.datadoghq.com` | `com.amazonaws.vpce.eu-west-2.vpce-svc-01f4f12969c768c0c` |
| `kubeops-intake.uk1.datadoghq.com` | `cyan.intake.uk1.datadoghq.com` | `com.amazonaws.vpce.eu-west-2.vpce-svc-01f4f12969c768c0c` |
| `llmobs-intake.uk1.datadoghq.com` | `cyan.intake.uk1.datadoghq.com` | `com.amazonaws.vpce.eu-west-2.vpce-svc-01f4f12969c768c0c` |
| `ndm-intake.uk1.datadoghq.com` | `cyan.intake.uk1.datadoghq.com` | `com.amazonaws.vpce.eu-west-2.vpce-svc-01f4f12969c768c0c` |
| `ndmflow-intake.uk1.datadoghq.com` | `cyan.intake.uk1.datadoghq.com` | `com.amazonaws.vpce.eu-west-2.vpce-svc-01f4f12969c768c0c` |
| `netpath-intake.uk1.datadoghq.com` | `cyan.intake.uk1.datadoghq.com` | `com.amazonaws.vpce.eu-west-2.vpce-svc-01f4f12969c768c0c` |
| `ocimetrics-intake.uk1.datadoghq.com` | `cyan.intake.uk1.datadoghq.com` | `com.amazonaws.vpce.eu-west-2.vpce-svc-01f4f12969c768c0c` |
| `resources-intake.uk1.datadoghq.com` | `cyan.intake.uk1.datadoghq.com` | `com.amazonaws.vpce.eu-west-2.vpce-svc-01f4f12969c768c0c` |
| `sbom-intake.uk1.datadoghq.com` | `cyan.intake.uk1.datadoghq.com` | `com.amazonaws.vpce.eu-west-2.vpce-svc-01f4f12969c768c0c` |
| `sds-intake.uk1.datadoghq.com` | `cyan.intake.uk1.datadoghq.com` | `com.amazonaws.vpce.eu-west-2.vpce-svc-01f4f12969c768c0c` |
| `sentry-intake.uk1.datadoghq.com` | `cyan.intake.uk1.datadoghq.com` | `com.amazonaws.vpce.eu-west-2.vpce-svc-01f4f12969c768c0c` |
| `snmp-traps-intake.uk1.datadoghq.com` | `cyan.intake.uk1.datadoghq.com` | `com.amazonaws.vpce.eu-west-2.vpce-svc-01f4f12969c768c0c` |
| `softinv-intake.uk1.datadoghq.com` | `cyan.intake.uk1.datadoghq.com` | `com.amazonaws.vpce.eu-west-2.vpce-svc-01f4f12969c768c0c` |
| `webhook-intake.uk1.datadoghq.com` | `cyan.intake.uk1.datadoghq.com` | `com.amazonaws.vpce.eu-west-2.vpce-svc-01f4f12969c768c0c` |
| `agent-http-intake.logs.uk1.datadoghq.com` | `gold.intake.uk1.datadoghq.com` | `com.amazonaws.vpce.eu-west-2.vpce-svc-03fb3a3dd752ef336` |
| `aws-kinesis-http-intake.logs.uk1.datadoghq.com` | `gold.intake.uk1.datadoghq.com` | `com.amazonaws.vpce.eu-west-2.vpce-svc-03fb3a3dd752ef336` |
| `eventbridge-intake.logs.uk1.datadoghq.com` | `gold.intake.uk1.datadoghq.com` | `com.amazonaws.vpce.eu-west-2.vpce-svc-03fb3a3dd752ef336` |
| `http-intake.logs.uk1.datadoghq.com` | `gold.intake.uk1.datadoghq.com` | `com.amazonaws.vpce.eu-west-2.vpce-svc-03fb3a3dd752ef336` |
| `lambda-http-intake.logs.uk1.datadoghq.com` | `gold.intake.uk1.datadoghq.com` | `com.amazonaws.vpce.eu-west-2.vpce-svc-03fb3a3dd752ef336` |
| `obpipeline-intake.uk1.datadoghq.com` | `gold.intake.uk1.datadoghq.com` | `com.amazonaws.vpce.eu-west-2.vpce-svc-03fb3a3dd752ef336` |
| `runtime-security-http-intake.logs.uk1.datadoghq.com` | `gold.intake.uk1.datadoghq.com` | `com.amazonaws.vpce.eu-west-2.vpce-svc-03fb3a3dd752ef336` |
| `data-obs-intake.uk1.datadoghq.com` | `lime.intake.uk1.datadoghq.com` | `com.amazonaws.vpce.eu-west-2.vpce-svc-08989912d1ef253f4` |
| `trace.agent.uk1.datadoghq.com` | `lime.intake.uk1.datadoghq.com` | `com.amazonaws.vpce.eu-west-2.vpce-svc-08989912d1ef253f4` |
| `orchestrator.uk1.datadoghq.com` | `linen.intake.uk1.datadoghq.com` | `com.amazonaws.vpce.eu-west-2.vpce-svc-07f22a32140efaae5` |
| `*.uk1.datadoghq.com` | `orange.intake.uk1.datadoghq.com` | `com.amazonaws.vpce.eu-west-2.vpce-svc-0682567dcbfd55a95` |
| `custom-domains.uk1.datadoghq.com` | `orange.intake.uk1.datadoghq.com` | `com.amazonaws.vpce.eu-west-2.vpce-svc-0682567dcbfd55a95` |
| `*.synthetics.uk1.datadoghq.com` | `orchid.intake.uk1.datadoghq.com` | `com.amazonaws.vpce.eu-west-2.vpce-svc-05399db7fb3b28c77` |
| `api.uk1.datadoghq.com` | `orchid.intake.uk1.datadoghq.com` | `com.amazonaws.vpce.eu-west-2.vpce-svc-05399db7fb3b28c77` |
| `quota.browser-intake-uk1-datadoghq.com` | `orchid.intake.uk1.datadoghq.com` | `com.amazonaws.vpce.eu-west-2.vpce-svc-05399db7fb3b28c77` |
| `synthetics.uk1.datadoghq.com` | `orchid.intake.uk1.datadoghq.com` | `com.amazonaws.vpce.eu-west-2.vpce-svc-05399db7fb3b28c77` |
| `sourcemap-intake.uk1.datadoghq.com` | `plum.intake.uk1.datadoghq.com` | `com.amazonaws.vpce.eu-west-2.vpce-svc-04fbf10021b0308cd` |
| `config.uk1.datadoghq.com` | `violet.intake.uk1.datadoghq.com` | `com.amazonaws.vpce.eu-west-2.vpce-svc-0755097b02a34f9e7` |
| `dbm-metrics-intake.uk1.datadoghq.com` | `white.intake.uk1.datadoghq.com` | `com.amazonaws.vpce.eu-west-2.vpce-svc-03e170925a2baa029` |
| `dbquery-intake.uk1.datadoghq.com` | `white.intake.uk1.datadoghq.com` | `com.amazonaws.vpce.eu-west-2.vpce-svc-03e170925a2baa029` |
{{% /site-region %}}

{{% site-region region="us,ap1,ap2,uk1" %}}

## データが PrivateLink を使用して送信されていることを確認する{#verify-that-data-is-being-sent-using-privatelink}

PrivateLink のセットアップ後、データが PrivateLink を使用して送信されていることを確認するには、その VPC 上のマシンで `dig` コマンドを実行します。たとえば、エンドポイント `http-intake.logs.datadoghq.com` に PrivateLink を設定した場合は、このコマンドを実行します。

```
dig http-intake.logs.datadoghq.com
```

ログが PrivateLink 経由で送信されている場合、出力の `ANSWER Section` セクションには、次の例のように `http-intake.logs.datadoghq.com` が表示されます。**注**: 返される IP アドレスは[プライベート IP 空間][1]内のものである必要があります。

```
;; ANSWER SECTION:
http-intake.logs.datadoghq.com.	60 IN	A	172.31.57.3
http-intake.logs.datadoghq.com.	60 IN	A	172.31.3.10
http-intake.logs.datadoghq.com.	60 IN	A	172.31.20.174
http-intake.logs.datadoghq.com.	60 IN	A	172.31.34.135
```

ログが PrivateLink 経由で送信されていない場合、出力の `ANSWER SECTION` には、ログの送信先であるロードバランサー (`4-logs-http-s1-e721f9c2a0e65948.elb.us-east-1.amazonaws.com`) が表示されます。

```
;; ANSWER SECTION:
http-intake.logs.datadoghq.com.	177 IN	CNAME	http-intake-l4.logs.datadoghq.com.
http-intake-l4.logs.datadoghq.com. 173 IN CNAME	l4-logs-http-s1-e721f9c2a0e65948.elb.us-east-1.amazonaws.com.
l4-logs-http-s1-e721f9c2a0e65948.elb.us-east-1.amazonaws.com. 42 IN A 3.233.158.48
l4-logs-http-s1-e721f9c2a0e65948.elb.us-east-1.amazonaws.com. 42 IN A 3.233.158.49
l4-logs-http-s1-e721f9c2a0e65948.elb.us-east-1.amazonaws.com. 42 IN A 3.233.158.50
```
{{% /site-region %}}

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://en.wikipedia.org/wiki/Private_network#Private_IPv4_addresses
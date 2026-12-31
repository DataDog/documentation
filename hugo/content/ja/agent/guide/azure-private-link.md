---
description: エンドポイントのセットアップと DNS の構成を含め、Azure Private Link を構成して、パブリックインターネットを使用せずにテレメトリを
  Datadog に安全に送信します。
title: Azure Private Link経由でDatadogに接続する
---
{{% site-region region="us3" %}}

[Azure Private Link][1]を使用すると、パブリックインターネットを経由せずにDatadogへテレメトリを送信できます。

Datadog は、一部のデータインテークサービスを [Azure Private Link services][2] として公開しています。

Azure Private Link を構成すると、Datadog の各インテークサービスにプライベート IP アドレスを割り当て、このアドレスを通じてトラフィックを Datadog のバックエンドにルーティングできます。次に、Azure の [Private DNS Zone][3] を構成し、使用する各エンドポイントの製品に対応する DNS 名をオーバーライドできます。

## セットアップ {#setup}

### エンドポイントへの接続 {#connect-an-endpoint}

1. Azureポータルで、{{< ui >}}Private Link{{< /ui >}}に移動します。
2. 左側のナビゲーションメニューで、{{< ui >}}Private endpoints{{< /ui >}}を選択します。
3. {{< ui >}}Create{{< /ui >}}を選択します。
4. {{< ui >}}Create a private endpoint{{< /ui >}} > {{< ui >}}Basics{{< /ui >}}ページで、以下を構成します。
   - {{< ui >}}Project details{{< /ui >}}で、本番リソースがPrivate Linkにアクセスする際の{{< ui >}}Subscription{{< /ui >}}と{{< ui >}}Resource group{{< /ui >}}を選択します。
   - {{< ui >}}Instance details{{< /ui >}}で、{{< ui >}}Name{{< /ui >}}（例: `datadog-api-private-link`）を入力し、{{< ui >}}Region{{< /ui >}}を選択します。

   {{< ui >}}Next: Resource{{< /ui >}}を選択して続行します。
5. {{< ui >}}Create a private endpoint{{< /ui >}} > {{< ui >}}Resource{{< /ui >}}ページで、以下を構成します。
   - {{< ui >}}Connection method{{< /ui >}}には、{{< ui >}}Connect to an Azure resource by resource ID or alias{{< /ui >}}を選択します。
   - {{< ui >}}Resource ID or alias{{< /ui >}}には、使用するDatadogインテークサービスに対応するPrivate Linkサービス名を入力します。このサービス名は、[公開されているサービスの一覧](#published-services)で確認できます。
   - 必要に応じて、{{< ui >}}Request message{{< /ui >}}にDatadogアカウントに関連付けられたメールアドレスを入力できます。これにより、Datadogはリクエストを識別し、必要に応じてお客様にご連絡することができます。

   {{< ui >}}Next: Virtual Network{{< /ui >}}を選択して続行します。
6. {{< ui >}}Create a private endpoint{{< /ui >}} > {{< ui >}}Virtual Network{{< /ui >}}ページで、以下を構成します。
   - {{< ui >}}Networking{{< /ui >}}で、エンドポイントを配置する{{< ui >}}Virtual network{{< /ui >}}と{{< ui >}}Subnet{{< /ui >}}を選択します。通常、これはプライベートエンドポイントにアクセスする必要があるコンピューティングリソースと同じネットワーク内に配置されます。
   - {{< ui >}}Private DNS integration{{< /ui >}}で、{{< ui >}}No{{< /ui >}}を選択します。

   {{< ui >}}Next: Tags{{< /ui >}}を選択して続行します。
7. {{< ui >}}Create a private endpoint{{< /ui >}} > {{< ui >}}Tags{{< /ui >}}ページで、必要に応じてタグを設定できます。{{< ui >}}Next{{< /ui >}}を選択します。
8. {{< ui >}}Review + create{{< /ui >}}ページで、構成設定を確認します。次に、{{< ui >}}Create{{< /ui >}}を選択します。
9. プライベートエンドポイントが作成されたら、リストでそのエンドポイントを探します。このエンドポイントの {{< ui >}}Private IP{{< /ui >}} は次のセクションで使用するため、控えます。[Connection Status](接続状態) フィールドは [Pending](保留中) になっているはずです。
10. 次に、Datadogによる手動の承認が必要です。Datadog Support に連絡してプライベートリンクエンドポイントの承認を依頼し、エンドポイント名を伝えてください。
11. Datadog Support がエンドポイントの作成を確認したら、エンドポイントが正常に機能していることを確認します。Azureポータルで、{{< ui >}}Home{{< /ui >}} > {{< ui >}}Private Endpoints{{< /ui >}}に移動します。エンドポイント名をクリックし、[Connection Status] に {{< ui >}}Approved{{< /ui >}} と表示されていることを確認します。
12. {{< ui >}}Monitoring{{< /ui >}} > {{< ui >}}Metrics{{< /ui >}}に移動します。`Bytes In` と `Bytes Out` のメトリクスが 0 ではないことを確認します。これらのメトリクスは、Datadog Azureインテグレーションによって`azure.network_privateendpoints.pe_bytes_[in/out]`としても取得されるはずです。

### プライベート DNS ゾーンの作成{#create-a-private-dns-zone}
1. Azureポータルで、{{< ui >}}Private DNS zones{{< /ui >}}に移動します。
2. {{< ui >}}Create{{< /ui >}}を選択します。
3. {{< ui >}}Create Private DNS zone{{< /ui >}} > {{< ui >}}Basics{{< /ui >}}ページで、以下を構成します。
   - {{< ui >}}Project details{{< /ui >}}で、本番環境のリソースがそこからプライベートエンドポイントにアクセスする{{< ui >}}Subscription{{< /ui >}}と{{< ui >}}Resource group{{< /ui >}}を選択します。
   - {{< ui >}}Instance details{{< /ui >}}の{{< ui >}}Name{{< /ui >}}に、使用するDatadogインテークサービスに対応する_プライベートDNS名_を入力します。このサービス名は、[公開サービス一覧表](#published-services)で確認できます。

   {{< ui >}}Review create{{< /ui >}}を選択します。
4. 構成設定を確認します。次に、{{< ui >}}Create{{< /ui >}}を選択します。
5. Private DNSゾーンが作成されたら、リストからそれを選択します。
6. 開いたパネルで、{{< ui >}}\+ Record set{{< /ui >}}を選択します。
7. {{< ui >}}Add record set{{< /ui >}}パネルで、以下を構成します。
   - {{< ui >}}Name{{< /ui >}}に、`@`と入力します。
   - {{< ui >}}Type{{< /ui >}}に、{{< ui >}}A - Address record{{< /ui >}}を選択します。
   - {{< ui >}}IP address{{< /ui >}}に、前のセクションの最後に記録したIPアドレスを入力します。

   {{< ui >}}OK{{< /ui >}}を選択して完了します。
### メトリクスとトレースに必要な追加手順{#additional-required-steps-for-metrics-and-traces}
2 つの Datadog インテークサービスは、`agent.` のサブドメインです。{{< region-param key="dd_site" code="true" >}} ドメインのサブドメインです。このため、Private DNSゾーンは他のインテークとは若干異なります。

`agent.`の Private DNS ゾーンを作成{{< region-param key="dd_site" code="true" >}}。手順は上記のセクションで説明したとおりです。次に、以下の3つのレコードを追加します。

| DNS名 | リソースレコードタイプ | IPv4アドレス |
| -------- |----------------------| ------------ |
| `(apex)` | A                    | メトリクスエンドポイントのIPアドレス |
| `*`      | A                    | メトリクスエンドポイントのIPアドレス |
| `trace`  | A                    | トレースエンドポイントのIPアドレス |

**注**: このゾーンには、メトリクスエンドポイントの IP アドレスを指すワイルドカード (`*`) レコードが必要です。これは、Datadogエージェントがバージョン付きエンドポイント(`<version>-app.agent.`{{< region-param key="dd_site" code="true" >}}).


## 公開サービス {#published-services}

| Datadogインテークサービス | Private Linkサービス名 | プライベートDNS名 |
| --- | --- | --- |
| ログ (エージェント) | `logs-pl-1.9941bd04-f840-4e6d-9449-368592d2f7da.westus2.azure.privatelinkservice` | `agent-http-intake.logs.us3.datadoghq.com` |
| ログ (Datadogエクスポーター付きOTelコレクター) | `logs-pl-1.9941bd04-f840-4e6d-9449-368592d2f7da.westus2.azure.privatelinkservice` | `http-intake.logs.us3.datadoghq.com` |
| ログ (ユーザーHTTPインテーク) | `logs-pl-1.9941bd04-f840-4e6d-9449-368592d2f7da.westus2.azure.privatelinkservice` | `http-intake.logs.us3.datadoghq.com` |
| API | `api-pl-1.0962d6fc-b0c4-40f5-9f38-4e9b59ea1ba5.westus2.azure.privatelinkservice` | `api.us3.datadoghq.com` |
| メトリクス | `metrics-agent-pl-1.77764c37-633a-4c24-ac9b-0069ce5cd344.westus2.azure.privatelinkservice` | `agent.us3.datadoghq.com` |
| コンテナ  | `orchestrator-pl-1.8ca24d19-b403-4c46-8400-14fde6b50565.westus2.azure.privatelinkservice` | `orchestrator.us3.datadoghq.com` |
| プロセス| `process-pl-1.972de3e9-3b00-4215-8200-e1bfed7f05bd.westus2.azure.privatelinkservice` | `process.us3.datadoghq.com` |
| プロファイリング| `profile-pl-1.3302682b-5bc9-4c76-a80a-0f2659e1ffe7.westus2.azure.privatelinkservice` | `intake.profile.us3.datadoghq.com` |
| トレース| `trace-edge-pl-1.d668729c-d53a-419c-b208-9d09a21b0d54.westus2.azure.privatelinkservice` | `agent.us3.datadoghq.com` |
| リモート設定| `fleet-pl-1.37765ebe-d056-432f-8d43-fa91393eaa07.westus2.azure.privatelinkservice` | `config.us3.datadoghq.com` |
| データベース監視| `dbm-metrics-pl-1.e391d059-0e8f-4bd3-9f21-708e97a708a9.westus2.azure.privatelinkservice` | `dbm-metrics-intake.us3.datadoghq.com` |

{{% /site-region %}}

[1]: https://azure.microsoft.com/en-us/products/private-link
[2]: https://learn.microsoft.com/en-us/azure/private-link/private-link-service-overview
[3]: https://learn.microsoft.com/en-us/azure/dns/private-dns-privatednszone
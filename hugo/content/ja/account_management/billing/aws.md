---
aliases:
- /ja/integrations/faq/i-can-t-filter-out-my-elb-instances-will-i-be-charged-for-them/
title: AWS インテグレーションの課金
---
## 概要 {#overview}

Datadog は、Datadog Agent を実行している AWS ホストと、Datadog-AWS インテグレーションによって取得されたすべての EC2 インスタンスに対して課金します。AWS インテグレーションによって取得された EC2 インスタンスで Agent を実行している場合、**二重に課金されることはありません**。

**重要**: Datadog は EC2 インスタンスのメタデータを使用して、Agent を実行し、かつ AWS インテグレーションによってクロールされるホストへの二重課金を防ぎます。EC2 インスタンスで IMDSv1 ではなく[インスタンスメタデータサービスバージョン 2 (IMDSv2)][1]が必要な場合は、二重課金を防ぐために以下のいずれかを行います:
- Agent バージョン `7.64.0` 以降を使用します
- [Agent 構成][2]でパラメーター `ec2_prefer_imdsv2` を `true` に設定します

Fargate および Lambda インテグレーションタイル、ならびにカスタムメトリクスを設定すると、Datadog の請求に影響します。

ELB、RDS、DynamoDB などのその他の AWS リソースは、月額インフラストラクチャ課金の対象外であり、構成の除外設定は適用されません。

## AWS リソースの除外 {#aws-resource-exclusion}

一部のサービスについて、収集される AWS メトリクスを特定のリソースに制限できます。[Datadog-AWS インテグレーションページ][3]で、AWS アカウントを選択し、[{{< ui >}}Metric Collection{{< /ui >}}] タブをクリックします。[{{< ui >}}Limit Metric Collection to Specific Resources{{< /ui >}}] で、AWS サービスとリソースタイプを選択します。次に、それらのリソースに設定されたカスタムタグに基づいてフィルター式を入力します。[`* (all resource types)`] を選択して、そのサービスのすべてのリソースタイプにフィルターを適用します。サービスのフィルターに一致しないリソースは、メトリクスを送信しません。

フィルター式では、タグを `AND` または `OR` で結合し、`!` で除外し、括弧でグループ化し、`*` または `?` をワイルドカードとして使用します。例: `env:prod AND team:web`。

**注**: 除外表記 (`!`) を使用する場合は、リソースに指定されたタグが付いていないことを確認してください。

{{< img src="account_management/billing/aws-resource-exclusion.png" alt="Datadog AWS インテグレーションページの AWS アカウントにある [Metric Collection](メトリクス収集) タブ。AWS サービス、リソースタイプ、フィルター式を選択してメトリクスの収集を特定のリソースに制限するオプションを表示。" >}}

また、[v2 AWS Integration API][4]を使用して、`resource_type_tag_filters` フィールドで AWS メトリクスを制限することもできます。リソースタイプによるフィルタリングが名前空間ベースのフィルタリングに代わる仕組みの詳細については、[Changes to AWS Metric Tag Filtering][10]を参照してください。

**注**: EC2 (ホスト)、Lambda (アクティブな関数)、CloudWatch カスタムメトリクス (カスタムメトリクス)、および[コンテナ][9]のみが Datadog の課金対象です。フィルタリング可能な他のサービスから統合されたメトリクスには、Datadogの料金は発生しません。

### EC2 {#ec2}

EC2 メトリクスをフィルタリングするには、AWS サービスとして [`ec2`] を選択し、リソースタイプとして [`instance`] または [`* (all resource types)`] を選択してから、フィルター式を入力します。EC2 の場合、どちらのオプションも同じリソース (EC2 インスタンスおよびそれらにアタッチされた EBS ボリューム) に適用されます。EBSボリュームを個別のリソースタイプとして選択することはできません。

{{< img src="account_management/billing/aws-resource-exclusion-ec2.png" alt="AWS サービスとして ec2、リソースタイプとして instance、フィルター式として env:prod AND team:web を選択した AWS リソースフィルター。" >}}

既存の AWS アカウントに制限を追加すると、以前に検出されたインスタンスが [Infrastructure List][5] に最大 2 時間残る場合があります。移行期間中、EC2 インスタンスには [`???`] というステータスが表示されます。[`???`] ステータスのインスタンスは、課金対象にはなりません。

Agent が実行されているホストは引き続き表示され、課金対象に含まれます。EC2 フィルターを使用して、AWS からの `aws.ec2.*` メトリクス収集を制限し、AWS インテグレーションがホストとして報告する EC2 インスタンスを制限します。

#### 例{#examples}

次のフィルターは、`datadog:no` タグを含むすべての EC2 インスタンスを除外します。

```
!datadog:no
```

次のフィルターは、`env:prod` タグと `team:web` タグの両方を含む EC2 インスタンスからのみメトリクスを収集します。

```
env:prod AND team:web
```

次のフィルターは、`datadog:monitored`、`env:production`、**または** `instance-type:c1.*` のタグが付き、**かつ** `region:us-east-1` のタグが付いていない EC2 インスタンスから_のみ_メトリクスを収集します:

```
(datadog:monitored OR env:production OR instance-type:c1.*) AND !region:us-east-1
```

**注**: Datadog では、大文字は小文字に変更され、スペースはアンダースコアに置き換えられます。例えば、`Team:Frontend App` タグを持つ EC2 インスタンスからメトリクスを収集する場合、Datadog で適用されるタグは `team:frontend_app` である必要があります。
 
### Amazon Data Firehose を使用した CloudWatch メトリクスストリーム {#cloudwatch-metric-streams-with-amazon-data-firehose}

デフォルトの API ポーリング方法を使用する代わりに、[CloudWatch メトリクスストリームと Amazon Data Firehose を使用して CloudWatch メトリクスを Datadog に送信する][8]ことも可能です。AWS インテグレーションタイルで設定されたタグフィルタリングは、CloudWatch メトリクスストリーム**にも適用されます**。

## Agent または AWS によるホストの監視状況の確認 {#check-if-a-host-is-monitored-by-the-agent-or-aws}

[Infrastructure Host](インフラストラクチャーホスト) リストでは:

- **AWS インテグレーションによる監視**

  ホストに AWS のロゴのみが表示されている場合、またはメトリクスが `aws.*` 名前空間に限定されている場合、そのホストは AWS インテグレーションを通じてのみ監視されていることを示しています。

  {{< img src="account_management/billing/infra-aws.png" alt="AWS のロゴのみが表示され、AWS インテグレーションを通じて監視されている複数のホストを示す Infrastructure Host リスト。" >}}

- **Datadog Agent による監視**

  ホストに Datadog Agent のロゴが表示されているが AWS のロゴが表示されていない場合、またはメトリクスが Datadog Agent から収集されている場合（`datadog.*`、`system.*` など）、そのホストは Datadog Agent によって監視されています。

  {{< img src="account_management/billing/infra-agent.png" alt="Datadog Agent のロゴは表示されているが AWS のロゴは表示されず、Datadog Agent を通じて監視されているホストを示す Infrastructure Host リスト。" >}}

## トラブルシューティング {#troubleshooting}

技術的なご質問については、[Datadog サポート][6]までお問い合わせください。

請求に関するご質問については、担当の [Customer Success][7] マネージャーまでお問い合わせください。

[1]: https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/configuring-instance-metadata-service.html
[2]: /ja/agent/configuration/agent-configuration-files/
[3]: https://app.datadoghq.com/integrations/amazon-web-services
[4]: /ja/api/latest/aws-integration/
[5]: /ja/infrastructure/
[6]: /ja/help/
[7]: mailto:success@datadoghq.com
[8]: /ja/integrations/guide/aws-cloudwatch-metric-streams-with-kinesis-data-firehose/?tab=cloudformation#streaming-vs-polling
[9]: /ja/account_management/billing/containers/
[10]: /ja/integrations/guide/aws-tag-filtering-by-resource-type/
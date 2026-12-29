---
description: AWS メトリクスタグフィルターが名前空間単位のスコープからリソースタイプ単位のスコープへどのように移行するか、どのメトリクスの動作が変わるか、v1
  フィルタリング API から移行する方法について説明します。
further_reading:
- link: /integrations/amazon_web_services/
  tag: ドキュメント
  text: AWS インテグレーション
- link: /api/latest/aws-integration/
  tag: API
  text: AWS インテグレーション API
private: true
title: AWS メトリクスタグフィルタリングの変更
---
## 概要 {#overview}

Datadog は、AWS メトリクスタグフィルターの保存方法と評価方法を変更しています。以前は、タグフィルターは CloudWatch **名前空間**を対象とし、タグ条件をカンマで区切ったリストとして記述されていました。これらのフィルターは、以下をサポートする単一のフィールド `resource_type_tag_filters` に移行されます。

- 名前空間全体ではなく、特定の AWS **リソースタイプ** (ELB ロードバランサーや SQS キューなど) にフィルターを適用する
- 単純なカンマ区切りのリストではなく、明示的な `AND`、`OR`、`NOT` 演算子を使用して、より豊かなタグ式を記述する

ほとんどの組織では、この変更に伴う対応は不要であり、既存のフィルターは移行後も保持されます。一部のケースでは、特定のメトリックのスコープ方法が変更されます。詳細については、[メトリックの動作変更](#metric-behavior-changes)セクションを参照してください。

この変更の一環として、v1 AWS インテグレーションタグフィルタリング API と v2 の `tag_filters` フィールドは非推奨となります。詳細については、[v1 フィルタリング API および `tag_filters` フィールドからの移行](#migrate-off-the-v1-filtering-api-and-the-tag_filters-field)セクションを参照します。

## タイムライン {#timeline}

- **リソースタイプ単位のスコープ (2026-11-17 から利用可能)**: AWS メトリクスタグフィルターは、CloudWatch 名前空間単位のスコープからリソースタイプ単位のスコープへ移行します。[AWS インテグレーション設定][2]と[v2 AWS Integration API][1] (`resource_type_tag_filters`) を使用して、リソースタイプのタグフィルターを表示および設定します。
- **v1 フィルタリング API と `tag_filters` の廃止 (2027-03-17)**: v1 フィルタリング API と v2 の `tag_filters` フィールドは同じ従来のフィルターを管理しており、どちらも同日に廃止されます。廃止後は、Terraform を含むすべての設定方法で、API を介して AWS メトリクスタグフィルタリングを管理するためにサポートされるのは `resource_type_tag_filters` のみです。

## AWS メトリクスタグフィルタリングが変更される理由 {#why-aws-metric-tag-filtering-is-changing}

CloudWatch 名前空間には、複数種類のリソースのメトリクスが含まれる場合があります。フィルターのスコープを名前空間全体に設定すると、単一のリソースタイプを対象にできません。また、カンマ区切り形式では、単純な条件のリストしか表現できません。

リソースタイプ単位のスコープでは、フィルターを特定の 1 つのリソースタイプに適用でき、新しい式形式ではブール論理を使用できます。その結果、Datadog が収集する AWS メトリクスをより正確に制御できます。

## 影響を受けるユーザー{#who-is-affected}

以下の両方に該当する場合、影響を受けます。

- Datadog AWS インテグレーションがインストールされている。
- 1 つ以上の AWS メトリクスタグフィルターが設定されている。

影響を受ける組織のほとんどでは、収集されるメトリクスに変更はありません。フィルターが動作変更の対象となるケースに該当するかどうかを確認するには、[メトリクスの動作変更](#metric-behavior-changes)セクションを確認します。

## メトリクスの動作変更{#metric-behavior-changes}

組織でリソースタイプ単位のスコープが有効になった後も、既存のフィルターは引き続き適用されます。以下のケースは、影響を受けるメトリクスのスコープを従来と同じ方法で設定できなくなるため、例外です。

### Step Functions のアカウントレベルおよびサービス統合メトリクス {#step-functions-account-level-and-service-integration-metrics}

一部の Step Functions (`AWS/States`) メトリクスはアカウントレベルで報告され、特定のリソースには関連付けられていません。リソースタイプのフィルターには照合対象のリソースがないため、これらのメトリクスは除外されなくなり、Datadog が収集します。サービス統合メトリクスも特定の AWS リソースタイプに関連付けられていないため、同じフィルターでは除外されなくなります。

移行前に Step Functions のタグフィルターを使用していた場合、そのフィルターは以下のメトリクスを除外しなくなります。

#### アカウントレベルのメトリクス{#account-level-metrics}

- `aws.states.consumed_capacity`
- `aws.states.throttled_events`
- `aws.states.provisioned_bucket_size`
- `aws.states.provisioned_refill_rate`

#### サービス統合メトリクス{#service-integration-metrics}

- `aws.states.service_integrations_succeeded`
- `aws.states.service_integrations_failed`
- `aws.states.service_integrations_timed_out`
- `aws.states.service_integrations_started`
- `aws.states.service_integrations_scheduled`
- `aws.states.service_integration_time`
- `aws.states.service_integration_run_time`
- `aws.states.service_integration_schedule_time`

### Step Functions の Lambda 呼び出しメトリクス {#step-functions-lambda-invocation-metrics}

Lambda 呼び出しを記述する Step Functions のメトリクスは、`lambda/function` リソースタイプに対応付けられます。これらは Step Functions のフィルターではなく、**AWS Lambda** のタグフィルターと一致します。これは以下に影響します。

- `aws.states.lambda_functions_succeeded`
- `aws.states.lambda_functions_failed`
- `aws.states.lambda_functions_timed_out`
- `aws.states.lambda_functions_started`
- `aws.states.lambda_functions_scheduled`
- `aws.states.lambda_function_time`
- `aws.states.lambda_function_run_time`
- `aws.states.lambda_function_schedule_time`

### Amazon DocumentDB および Amazon Neptune のメトリクス {#amazon-documentdb-and-amazon-neptune-metrics}

Amazon DocumentDB および Amazon Neptune のメトリクスは `rds` リソースタイプに対応付けられるため、**Amazon RDS** のタグフィルターもこれらに適用されます。RDS フィルターでリソースを除外している場合、Datadog は該当する DocumentDB と Neptune のメトリクスの収集を停止します。

## フィルター条件の正規化 {#filter-term-normalization}

従来のカンマ区切りのフィルターが新しい式形式に移行すると、カンマは `AND` 演算子になり、各タグ条件は Datadog の標準タグ形式に正規化されます。タグ条件は小文字に変換され、スペースなどタグに使用できない文字はアンダースコアに変換されます。

例えば、従来のフィルター `datadog:monitored,env:prod team` は `datadog:monitored AND env:prod_team` になります。フィルターは引き続き同じメトリクスに一致し、変更されるのは保存されているテキストのみです。タグの書式設定ルールの全体については、[Getting Started with Tags][4]を参照します。

## v1 フィルタリング API および `tag_filters` フィールドからの移行 {#migrate-off-the-v1-filtering-api-and-the-tag-filters-field}

v1 AWS インテグレーションタグフィルタリング API は非推奨となっており、2027-03-17 に廃止される予定です。

- **エンドポイント**: `/api/v1/integration/aws/filtering`
- **リファレンス**: [AWS Integration API ドキュメント][1]

Datadog の[AWS インテグレーション設定][2]または[v2 AWS Integration API][1]を使用して、AWS メトリクスタグフィルターを管理します。廃止日以降、v1エンドポイントはフィルターの作成、更新、削除を行わなくなります。既存のフィルターは保持されます。以降は、サポートされている方法で管理します。

v1 API と同様に、v2 AWS メトリクス設定の `tag_filters` フィールドは非推奨となり、代わりに `resource_type_tag_filters` フィールドを使用します。v1 エンドポイントと `tag_filters` フィールドは同じレガシーフィルターを管理するため、両方に同じ廃止日が適用されます。`tag_filters` フィールドは移行中も引き続き適用されますが、新しいフィルターは代わりに `resource_type_tag_filters` を使用して設定します。アカウントに `resource_type_tag_filters` を設定すると、そのアカウントで収集されるメトリクスは `tag_filters` で制御されなくなります。

### Terraform を使用している場合 {#if-you-use-terraform}

Datadog Terraform プロバイダーで AWS タグフィルターを管理している場合、移行方法はプロバイダーのバージョンによって異なります。Datadog Terraform プロバイダーのバージョン 4.30.0 以降では、`datadog_integration_aws_account` リソースの `resource_type_tag_filters` ブロックを通じてリソースタイプのタグフィルターがサポートされます。`tag_filters` ブロックは非推奨となり、代わりに `resource_type_tag_filters` を使用しますが、1 つのアカウントで両方を併用することはできません。以前のプロバイダーバージョンでは、既存の `tag_filters` 設定は変更されず、2027-03-17 の v1 廃止まで適用され続け、その後は `tag_filters` でフィルタリングするメトリクスを制御できなくなります。

<div class="alert alert-warning">組織でリソースタイプスコーピングが有効になった後、Terraform の <code>tag_filters</code> 設定は、Datadog UI または v2 API を通じてリソースタイプのタグフィルターを手動で変更するまで、フィルタリングを制御し続けます。その時点以降は、Terraform の <code>tag_filters</code> 設定はメトリクスのフィルタリングを制御しなくなります。Terraform で引き続きフィルターを管理するには、設定を <code>resource_type_tag_filters</code>.</div>

## 次のステップ {#next-steps}

1. Step Functions、Amazon RDS、AWS Lambda の AWS メトリクスタグフィルターを、[メトリクスの動作の変更](#metric-behavior-changes)セクションのケースと照らし合わせて確認します。
2. [メトリクスの動作の変更](#metric-behavior-changes)セクションに記載されているメトリクスが期待どおりに収集またはフィルタリングされていることを確認し、それらに依存するダッシュボードやモニターを更新します。
3. スクリプト、CI ジョブ、その他のツールから v1 フィルタリングエンドポイントを呼び出している場合は、それらの呼び出しを [v2 AWS Integration API][1] に移行するか、代わりに [AWS インテグレーション設定][2] でフィルターを管理します。
4. Terraform でフィルターを管理している場合は、プロバイダーのバージョン `4.30.0` 以降にアップグレードし、`tag_filters` 設定を `resource_type_tag_filters` に移行します。

## サポートが必要な場合{#need-help}

ご利用のフィルター、モニター、ダッシュボードのうち、どれが影響を受けているかを確認する際にサポートが必要な場合は、[Datadog Support][3] までお問い合わせください。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/api/latest/aws-integration/
[2]: https://app.datadoghq.com/integrations/amazon-web-services
[3]: /ja/help/
[4]: /ja/getting_started/tagging/#define-tags
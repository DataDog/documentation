---
description: Spot 移行を評価する AWS Auto Scaling グループの特定、推定削減額の比較、互換性のあるインスタンスタイプの確認
further_reading:
- link: integrations/amazon_web_services/
  tag: ドキュメント
  text: AWS インテグレーション
- link: cloud_cost_management/setup/aws/
  tag: ドキュメント
  text: AWS Cloud Cost Management のセットアップ
title: Spot 移行に向けた AWS Auto Scaling グループの評価
---
{{< callout url="https://www.datadoghq.com/product-preview/spot-migration-assessment/" header="false" >}}
Spot 移行アセスメントは Preview 版です。フォームに記入してアクセスをリクエストしてください。
{{< /callout >}}

## 概要 {#overview}

<!-- vale Datadog.words_case_insensitive = NO -->
Spot 移行アセスメントは、On-Demand Instances から Spot Instances への移行候補となる Amazon EC2 Auto Scaling グループ (ASG) を特定します。これを使用して、接続された AWS アカウントとリージョン全体で、推定月間削減額を比較し、Spot の可能性を確認し、互換性のある代替インスタンスタイプを調べます。
<!-- vale Datadog.words_case_insensitive = YES -->

このアセスメントでは、Datadog が収集する AWS リソースデータ、最大 30 日間の ASG メトリクス、および AWS の料金と中断データを使用します。利用可能な場合、Cloud Cost Management は現在のコンピューティングコストのベースラインを提供します。

Spot の可能性は、調査対象のグループに優先順位を付けるのに役立ちます。移行前に、アプリケーションが中断を許容でき、推奨されるインスタンスタイプで実行できることを確認してください。このアセスメントは AWS リソースを変更しません。

## セットアップ {#setup}

1. ASG を含む [AWS アカウントを接続][1] します。
2. [AWS インテグレーションのリソース収集権限][2] を使用して、それらのアカウントとリージョンのリソース収集を有効にします。このアセスメントには、ASG の情報と、それらのグループが使用する EC2 の起動設定が必要です。
3. AWS インテグレーションの **[Metric Collection](メトリクス収集)** タブで、`AWS/AutoScaling` 名前空間を有効にします。メトリクスフィルターに `aws.autoscaling.group_in_service_instances` が含まれていることを確認します。`AWS/EC2` 名前空間を有効にする必要はありません。
4. (推奨) 推定に実行中インスタンスの履歴を使用できるように、`GroupInServiceInstances` を含む [AWS でグループメトリクスを有効にする][3] 設定を行います。
5. (任意) 現在のコスト推定を実際の AWS コストに基づいて行うには、[AWS 向け Cloud Cost Management をセットアップ][8] します。ASG のコストデータがない場合、アセスメントでは公開されている On-Demand 価格を使用します。

推定値は、30 日分の履歴が揃っている場合に最も実態をよく反映します。インスタンス履歴がない場合、推定には可能な限り ASG に設定された希望キャパシティを使用します。

## 評価するグループの特定 {#find-groups-to-evaluate}

1. [[Spot migration assessment]][4] を開きます。
2. **[Assessed](評価済み)** のタイムスタンプで、アセスメントが最後に更新された日時を確認します。結果には、最後に完了したアセスメントが反映されます。
3. AWS アカウントまたはリージョンで絞り込むか、名前で ASG を検索します。**[Spot candidacy](Spot 候補)** を使用して、**[Spot potential](Spot の可能性)** の評価で絞り込みます。
4. 各グループの推定月間削減額と **[Spot potential]** を確認します。
5. ASG を選択して詳細を開きます。

このアセスメントは、On-Demand Instances のみを使用するよう構成された実行中のグループを対象とします。結果は、ASG の完全な一覧ではありません。以下のグループはアセスメントに表示されません。

- すでに Spot を使用するよう構成されているグループ
- 加重キャパシティまたは属性ベースのインスタンス選択を使用するグループ
- アセスメントを完了するために必要なリソースデータまたは市場データが不足しているグループ

キャパシティが不足しているグループは、デフォルトで非表示になっています。これらのグループを確認するには、**[Show ASGs outside migration scope](移行範囲外の ASG を表示)** を選択します (利用可能な場合)。

### [Spot potential] の評価の解釈 {#interpret-the-spot-potential-rating}

| [Spot potential] | 使用方法 |
| --- | --- |
| **[HIGH](高)** | 利用可能な代替インスタンスタイプ、中断データ、推定削減額から、このグループは Spot の有力な候補と判断されます。移行前にアプリケーションの動作を検証してください。|
| **[MEDIUM](中)** | このグループには Spot の可能性がありますが、一部の評価指標についてはさらに確認が必要です。移行前に、詳細パネルの説明と裏付けとなるデータを確認してください。|
| **[LOW](低)** | 詳細パネルの説明を確認します。このグループは、インスタンス数が十分でない、互換性のある代替インスタンスタイプの種類が少ない、または推定節約額がプラスでない可能性があります。|

評価が高くても、Spot のキャパシティやアプリケーションの耐障害性は保証されません。履歴がないことや、単一のアベイラビリティゾーンのみを使用していることだけで、そのグループが Spot に適さないとは限りません。

## グループの確認 {#review-a-group}

詳細パネルで以下を確認します: 

- **[Monthly costs](月額コスト)**: 現在のベースラインを予測コストおよび推定削減額と比較します。
- **[Projected cost at your Spot mix](Spot の混合比率に基づく予測コスト)**: Spot の割合を調整して、コストシナリオを比較します。
- **[Spot pricing by instance type](インスタンスタイプ別の Spot 価格)**: 推奨されるタイプ、公開されている時間単価、アベイラビリティゾーン、中断リスクを確認します。
- **[Spot potential]**: 観測されたキャパシティ、ロードバランサーの接続、代替インスタンスタイプの多様性など、評価の根拠を確認します。
- **[Instance and cost history](インスタンスとコストの履歴)**: データが利用可能な場合、実行中のインスタンスとコンピューティングコストの履歴を確認します。

代替タイプは、現在のインスタンスタイプとのハードウェア互換性について審査されます。使用前に、AMI のサポート、アプリケーションのパフォーマンス、ストレージ、ネットワークの要件を検証してください。AWS が利用できるキャパシティの選択肢を増やすため、適切なインスタンスタイプを複数設定します。

中断リスクは [AWS Spot Instance Advisor][6] に基づいており、過去の中断率の範囲を示します。これは、特定のインスタンスの中断を予測するものではありません。移行を計画する際は、複数のアベイラビリティゾーンの使用を検討し、[AWS Spot のベストプラクティス][7] に従ってください。

## 推定削減額の理解 {#understand-savings-estimates}

デフォルトのシナリオでは、キャパシティを **Spot 50%、On-Demand 50%** としてモデル化します。月次推定には 730 時間と、利用可能な場合は観測された実行中インスタンスの平均数を使用します。その履歴がない場合、公開価格に基づく推定では、設定された希望キャパシティが 1 か月間稼働すると想定します。

現在のコストベースラインは、利用可能なデータによって異なります: 

| ベースライン | 意味 |
| --- | --- |
| **[Current monthly](現在の月額)** | Cloud Cost Management に記録された AWS の正味償却コストから推定した月間コンピューティングコスト。カスタムのコスト調整は含みません。|
| **[Modeled current monthly](モデル化された現在の月額)** | 公開されている On-Demand 価格に基づき、入力した **[On-Demand discount](On-Demand 割引)** で調整した推定コンピューティングコスト。|

予測コストは、現在のベースラインの残りの割合に相当するコストと、代替インスタンスタイプの公開 Spot 価格に基づくコストを合算したものです。例えば、月額のベースラインを $1,000、同じキャパシティをすべて Spot で運用した場合の推定額を $400 とします。Spot の割合を 50% にすると、予測コストは月額 $700、推定削減額は $300 です。

公開価格に基づく推定では、実効 **[On-Demand discount]** を入力し、Spot と割引後の On-Demand 料金を比較します。この設定によって、Cloud Cost Management のコストにさらに割引が適用されることはありません。プラスの節約額を相殺する割引により、Spot potential が [**LOW**](低) に変わる可能性があります。

他の割合を確認するには、[**Projected cost at your Spot mix**](Spot ミックスでの予測コスト) で Spot の割合を調整します。これにより、選択したミックスの予測コストと推定節約額が更新されます。Spot potential は、デフォルトの 50% のシナリオを引き続き反映します。

公開価格の見積もりには Linux の価格が使用され、ソフトウェアライセンス料は含まれません。見積もりはコンピューティングコストを対象としており、AWS の請求額の削減を保証するものではありません。Cloud Cost Management のシナリオでは、移行によって解放されたコミットメントを他の場所で使用できると想定しています。推定節約額に基づいて対応する前に、Savings Plans と Reserved Instance の利用状況を確認します。

## 表示されない、または古い評価結果のトラブルシューティング {#troubleshoot-missing-or-stale-assessment-results}

| 表示内容| 確認事項|
| --- | --- |
| **[Assessment is being prepared](評価を準備中)** | 完了した評価はまだ利用できません。リソースの収集と権限を確認し、評価が完了してから再度確認します。|
| ASG が見つかりません | テーブルのフィルターをクリアし、[**Show ASGs outside migration scope**](移行範囲外の ASG を表示) を選択します。アカウントとリージョンの収集、実行中のインスタンス、サポートされているグループ構成を確認します。起動設定、価格設定、または中断データが不足していると、評価を実行できない場合があります。|
| 実行中のインスタンスの履歴がありません | AWS のグループメトリクスの公開と、Datadog による `aws.autoscaling.group_in_service_instances` の収集を確認します。収集を有効にした直後は、30 日分の完全な履歴は得られません。|
| Cloud Cost Management のコストではなく公開価格に基づく見積もり | [AWS Cloud Cost Management のセットアップ][8]と、評価期間中に ASG に帰属するコストデータを確認します。使用可能なコストデータがない場合、公開価格がフォールバックとして使用されます。|
| 履歴チャートが表示されません| データが利用できない場合、チャートは非表示になります。実行中のインスタンスの履歴がなくても、利用可能なコスト履歴は表示される場合があります。|
| **[Stale](古い)**結果 | 表示されている評価は 48 時間以上前のものです。収集設定を確認し、結果が古いままの場合は [Datadog Support][5] にお問い合わせください。ページを更新すると、完了済みの最新の評価が読み込まれます。|

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/getting_started/integrations/aws/
[2]: /ja/integrations/amazon_web_services/#resource-collection
[3]: https://docs.aws.amazon.com/autoscaling/ec2/userguide/ec2-auto-scaling-metrics.html#as-enable-group-metrics
[4]: https://app.datadoghq.com/integrations/amazon-web-services/spot-assessment
[5]: /ja/help/
[6]: https://aws.amazon.com/ec2/spot/instance-advisor/
[7]: https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/spot-best-practices.html
[8]: /ja/cloud_cost_management/setup/aws/
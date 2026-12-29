---
description: Cloudcraft のログオーバーレイを使用して、アーキテクチャ図上のクラウドリソースのログを表示および検索します。
further_reading:
- link: /datadog_cloudcraft/overlays/infrastructure/
  tag: ドキュメント
  text: インフラストラクチャ・オーバーレイ
- link: /datadog_cloudcraft/overlays/observability/
  tag: ドキュメント
  text: オブザーバビリティ・オーバーレイ
- link: /datadog_cloudcraft/overlays/apm/
  tag: ドキュメント
  text: APM オーバーレイ
- link: /logs/
  tag: ドキュメント
  text: ログ管理
site_support_id: cloudcraft_logs_overlay
title: ログ
---
## 概要 {#overview}

ログオーバーレイは、Cloudcraft の図上でクラウドリソースのログを表示します。これを使用すると、アーキテクチャ・ビューを離れることなく、リソースのログを調査できます。

オーバーレイを開くには、図の上部にあるオーバーレイセレクターの {{< ui >}}Logs{{< /ui >}} タブをクリックします。

オーバーレイは、ログを持つサポート対象の各リソースにピンを追加します。ピンには、そのリソースの最も深刻なログ・ステータスと、そのステータスのログ数が表示されます。また、他のステータスのログの合計数も表示されます。例えば、ピンには **9 Emergency, 14k other** と表示されることがあります。

{{< img src="datadog_cloudcraft/overlays/cloudcraft_logs_overlay_diagram.png" alt="AWS の図上のリソースに、ログ検索パネルとステータス別の件数を示すログピンを表示した Cloudcraft のログオーバーレイ。" style="width:100%;" >}}

## 前提条件 {#prerequisites}

Datadog 組織でログ管理を有効にします。ログの収集を開始するには、[ログ収集とインテグレーション][1] を参照します。

## サポートされているリソースタイプ {#supported-resource-types}

ログオーバーレイは、以下のリソースタイプをサポートしています。

| プロバイダー | ホスト | コンテナ | サーバーレス | マネージドデータベース |
|----------|-------|------------|------------|-------------------|
| AWS | EC2 インスタンス | ECS サービス | Lambda 関数 | RDS インスタンス |
| Azure | VM インスタンス | なし | Azure Functions | Azure SQL Server |
| Google Cloud | Compute Engine インスタンス | なし | Cloud Run サービス、Cloud Run 関数 (旧 Cloud Functions) | なし |

Azure SQL Server の場合、サーバーとそのデータベースのログが、サーバーリソース上に表示されます。

ログオーバーレイは、Elastic Load Balancing (ELB) のロードバランサーをサポートしていません。

### ECS サービスからのログ {#logs-from-ecs-services}

ECS サービスの場合、オーバーレイには以下のログが表示されます。

- **AWS インテグレーションからの ECS イベント**: タスクの開始、定常状態を示すメッセージ、タスクの配置失敗などのイベント。これらのログは、メッセージが失敗を報告している場合でも、常に `info` ステータスになります。そのため、ECS サービスが正常に稼働していない場合でも、ピンに `info` が表示されることがあります。ログメッセージを読んで、サービスの状態を確認します。
- **Datadog Agent からのコンテナログ**: EC2 起動タイプで実行されるコンテナのアプリケーションログ。これらのログの収集方法については、[Amazon ECS Log Collection][3] を参照します。

オーバーレイには、以下の ECS ログは表示されません。

- Fargate 起動タイプで実行されるタスクのコンテナログ
- `awslogs` ログドライバーを通じて CloudWatch Logs に送信されたログ
- FireLens を通じて送信されたログ

## ログの調査 {#investigate-logs}

ログオーバーレイには、検索バー、ログ結果のリスト、および図上のピンが表示されます。

ログを調査するには: 

1. 検索バーにクエリを入力して、ログを絞り込みます。検索バーでは、標準の [ログ検索構文][2] を使用します。
1. (任意) 時間範囲を変更するには、{{< ui >}}Group Patterns{{< /ui >}} トグルの横にある時間セレクターを使用します。
1. (任意) {{< ui >}}Group Patterns{{< /ui >}} をオンにして、類似したログをグループ化します。詳細については、[ログをパターンにグループ化する][4] を参照します。
1. 結果リストでログをクリックすると、ログサイドパネルに詳細が表示されます。

現在のクエリを Log Explorer で開くには、結果リストの右上にある <i class="icon-external-link"></i> **(View in Explorer)** アイコンをクリックします。

## 参考文献 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/logs/log_collection/
[2]: /ja/logs/explorer/search_syntax/
[3]: /ja/containers/amazon_ecs/logs/
[4]: /ja/logs/explorer/analytics/patterns/
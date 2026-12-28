---
description: Amazon Athena を Datadog Data Observability に接続し、クエリ履歴、失敗したクエリ、パフォーマンス、コストを監視します。
further_reading:
- link: /data_observability/quality_monitoring/data_lakes/aws_glue/
  tag: ドキュメント
  text: AWS Glue
- link: /data_observability/lineage/
  tag: ドキュメント
  text: Data Observability Lineage
- link: /integrations/amazon-web-services/
  tag: ドキュメント
  text: AWS インテグレーション
- link: /monitors/types/data_observability/
  tag: ドキュメント
  text: Data Observability Monitor
title: Amazon Athena クエリ履歴
---
{{< callout url="#" btn_hidden="true" header="プレビュー" >}}
Amazon Athena クエリ履歴の監視はプレビュー版です。組織で有効にするには、Datadog 担当者にお問い合わせください。
{{< /callout >}}

## 概要 {#overview}

Amazon Athena インテグレーションは、Athena ワークグループで実行されるクエリの履歴を収集します。以下の目的で使用します。

- ワークグループやリージョン全体で、クエリ数、スキャンされたデータ量、実行時間を追跡します。
- 失敗したクエリや長時間実行されているクエリを特定します。
- Athena クエリのコンピューティングコストを見積もります。
- クエリが読み書きする AWS Glue テーブル間のリネージを構築します。

{{< img src="data_observability/amazon_athena/query-history-explorer.png" alt="ワークグループ、件数、実行時間、スキャンされたバイト数、推定コストを含む正規化されたクエリを表示する Data Observability の Athena クエリ。" style="width:100%;" >}}

Datadog は、Athena API(アプリケーションプログラミングインターフェース) からクエリメタデータを収集します。クエリ結果を読み取ったり、Amazon S3 のクエリ結果の場所にアクセスしたりすることはありません。

## 前提条件 {#prerequisites}

開始する前に、以下が準備されていることを確認してください。

- [Datadog に接続された AWS アカウント][1]。
- Datadog ロールのポリシーを変更するための IAM(アイデンティティとアクセス管理) 権限。
- (推奨) 同じ AWS アカウントに対して [AWS Glue インテグレーション][2] が構成されていること。これにより、Datadog はリネージでクエリを Glue テーブルに関連付けられます。

## 必要な IAM 権限を追加する {#add-required-iam-permissions}

AWS インテグレーション用に構成された Datadog IAM ロールに、以下のポリシーをアタッチします。

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "AthenaQueryHistory",
      "Effect": "Allow",
      "Action": [
        "athena:ListQueryExecutions",
        "athena:BatchGetQueryExecution",
        "athena:ListWorkGroups"
      ],
      "Resource": "*"
    }
  ]
}
```

## クエリ履歴を構成する {#configure-query-history}

1. [{{< ui >}}Datadog Data Observability{{< /ui >}} > {{< ui >}}Settings{{< /ui >}}][3]に移動します。
2. Amazon Athena の横にある {{< ui >}}Configure{{< /ui >}} をクリックします。
3. Datadog に既に接続されている AWS アカウントを選択するか、新しいアカウントを追加します。新しいアカウントの追加方法については、[AWS インテグレーションのドキュメント][1]を参照してください。次に、{{< ui >}}Next{{< /ui >}}をクリックします。
4. {{< ui >}}Athena query history{{< /ui >}}トグルを有効にします。
5. {{< ui >}}Add AWS Region{{< /ui >}}をクリックし、リージョンを選択します。
6. (オプション) そのリージョンで監視するワークグループ名を入力します。
   - **リストを空のままにする**と、後で作成されたワークグループを含め、そのリージョン内のすべてのワークグループが検出および監視されます。
   - **1 つ以上のワークグループ名を入力する**と、それらのワークグループのみが監視されます。

   Datadog はセットアップ中に AWS でワークグループ名を確認しないため、各ワークグループ名が既存のワークグループと一致していることを確認してください。
7. 追加の各リージョンについて、ステップ 5 と 6 を繰り返します。

   {{< img src="data_observability/amazon_athena/query-history-configuration.png" alt="クエリ履歴が有効で、リージョンが選択され、必要な IAM 権限が設定された Amazon Athena 構成。" style="width:100%;" >}}

8. {{< ui >}}Add Account{{< /ui >}}をクリックします。

リージョンの監視を停止するには、構成からそのリージョンを削除します。すべてのリージョンの監視を停止するには、{{< ui >}}Athena query history{{< /ui >}}トグルを無効にします。

## クエリ履歴の収集方法{#how-query-history-is-collected}

- Datadog は、構成された各ワークグループのクエリ履歴を 1 時間ごとに同期します。
- 最初の同期では、過去 24 時間に送信されたクエリが収集されます。Datadog は、古いクエリのバックフィルを行いません。
- Datadog は、クエリが完了(成功、失敗、またはキャンセル)した時点で収集します。クエリ履歴には、キューに入っているクエリや実行中のクエリは含まれません。

収集されたクエリは、同期スケジュールに対していつ完了したかによって、表示されるまでに 1 時間以上かかる場合があります。

### 収集されたデータ{#collected-data}

各クエリについて、Datadog は以下を収集します。

- SQL(構造化照会言語) テキスト、ステートメントタイプ、カタログ、およびデータベース。
- ワークグループ、AWS リージョン、および Athena エンジンバージョン。
- 最終状態と、失敗したクエリの場合はエラーのカテゴリとタイプ。
- 合計時間、キュー時間、計画時間、エンジン実行時間を含むタイミング統計。
- スキャンされたデータ量と、容量予約クエリの場合は DPU(データ処理ユニット) 数。
- Athena が以前のクエリ結果を再利用したかどうか。

## コスト見積もり{#cost-estimates}

Datadog は、Athena のコンピューティング課金方法に基づいて各クエリを分類します。

| 課金モード| 説明|
|--------------|-------------|
| オンデマンド| Athena は、スキャンされたデータ量に基づいてクエリに課金しました。|
| 容量予約| クエリはプロビジョニングされた容量で実行されました。|
| 不明| Athena は、クエリを分類するために十分な情報を返しませんでした。|

課金モードに基づいて、Datadog は 2 つのコスト指標を報告します。

- **推定オンデマンドコスト**: オンデマンドで課金されたクエリのコンピューティング料金の推定額です。予約コストは個々のクエリに帰属しないため、この指標は容量予約クエリについては報告されません。
- **オンデマンド相当額**: スキャンされたデータ量に基づき、オンデマンド料金が適用された場合のクエリのコストです。この指標は、オンデマンドクエリと容量予約クエリの両方で報告されます。これを使用して、ワークロードを比較したり、ワークグループが容量予約に適しているかどうかを評価したりできます。これは実際の支出を表すものではありません。

どちらの指標も、Athena クエリのコンピューティング料金のみを対象としています。これらには、予約容量の料金、Amazon S3 のストレージ料金とリクエスト料金、データ転送料金、AWS Glue Data Catalog の料金、フェデレーションコネクタの料金、割引、クレジット、個別に交渉された料金は含まれません。

## リネージ{#lineage}

Datadog は、収集されたクエリの SQL テキストを解析して、各クエリが読み書きする AWS Glue テーブル間のリネージを構築します。デフォルトの `AwsDataCatalog` カタログに対するクエリは、[AWS Glue インテグレーション][2]の対応するテーブルにリンクされます。詳細については、[リネージ][4]を参照してください。

## 詳細情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/integrations/amazon-web-services/
[2]: /ja/data_observability/quality_monitoring/data_lakes/aws_glue/
[3]: https://app.datadoghq.com/data-obs/settings/integrations
[4]: /ja/data_observability/lineage/
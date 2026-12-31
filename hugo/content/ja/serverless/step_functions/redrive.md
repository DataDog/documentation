---
further_reading:
- link: https://docs.aws.amazon.com/step-functions/latest/dg/redrive-executions.html
  tag: AWS 開発者ガイド
  text: Step Functions でのリドライブによるステートマシン実行の再開
- link: /actions/app_builder/
  tag: ドキュメント
  text: Datadog App Builder
title: AWS Step Functions の実行をリドライブ
---
このページでは、ステートマシンを再起動せずに、失敗した AWS Step Functions の実行を失敗した地点から継続するため、Datadog から直接実行を [リドライブ][1] する方法を説明します。

{{< img src="serverless/step_functions/redrive_2.png" alt="失敗した Step Function の実行の可視化。" style="width:100%;" >}}

## Datadog 内でリドライブを有効にする {#enable-redrive-within-datadog}
Datadog 内でリドライブを使用できるようにするには、[Datadog App Builder][4] を使用して [AWS Connection][3] を構成します。IAM ロールに、再試行アクション (`StartExecution`) のために Step Function を実行する権限、またはリドライブアクション (`RedriveExecution`) のために Step Function をリドライブする権限が含まれていることを確認してください。

## 使用方法 {#usage}
Datadog で Step Function に対してアクションを実行するには、次の手順に従います。
1. [Step Functions][2] ページに移動します。
2. リドライブする Step Function を見つけます。
3. この Step Function のサイドパネルを開きます。[{{< ui >}}Executions{{< /ui >}}] タブで、リドライブする失敗した実行を見つけます。
4. [{{< ui >}}Failed{{< /ui >}}] ピルをクリックして、リドライブのモーダルを開きます。
5. [{{< ui >}}Redrive{{< /ui >}}] ボタンをクリックします。

## リドライブのトレース {#tracing-redrives}
元の実行とリドライブの間隔が大きいと [{{< ui >}}Flame Chart{{< /ui >}}] ビューでは確認しにくくなるため、リドライブした実行を監視する際は [{{< ui >}}Waterfall{{< /ui >}}] ビューを使用します。

### 欠落したリドライブのトレースのトラブルシューティング {#troubleshooting-missing-redrive-traces}
リドライブした実行のサンプリング判定は、元の実行の判定と必ずしも同じではありません。リドライブした実行も確実にサンプリングされるようにするには、保持クエリで `@redrive:true` スパンタグを参照できます。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.aws.amazon.com/step-functions/latest/dg/redrive-executions.html
[2]: https://app.datadoghq.com/functions?cloud=aws&entity_view=step_functions
[3]: https://docs.aws.amazon.com/dtconsole/latest/userguide/welcome-connections.html
[4]: /ja/actions/app_builder/
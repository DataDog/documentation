---
title: Cloud Run ジョブのインスツルメンテーション
type: multi-code-lang
---
まず、[Datadog-Google Cloud インテグレーション][1]をセットアップして、Google Cloud サービスからメトリクスとログを収集します。`cloud asset viewer` ロールをサービスアカウントに追加し、Google Cloud で Cloud Asset Inventory API を有効にすることを忘れないでください。

次に、エージェントスキルを使用してアプリケーションをインスツルメントするか、手動で行います。

エージェントスキルを使用するには、プロジェクトディレクトリから、Claude Code、Cursor、Codex などのコーディングアシスタントにこのプロンプトを貼り付けます。

{{< code-block lang="text" >}}
Using the skill at https://github.com/datadog-labs/agent-skills/blob/main/dd-instrument-cloud-run/SKILL.md, set up Datadog Serverless Monitoring for my Cloud Run jobs.
{{< /code-block >}}

このスキルは Cloud Run ジョブを検出し、各ジョブのイメージに In-Container セットアップを適用します。コードと構成を編集しますが、デプロイは行いません。

手動でインスツルメントするには、以下からランタイムを選択します。

{{% container-languages path="google_cloud_run/jobs" jobs="true" %}}

[1]: /ja/integrations/google-cloud-platform/
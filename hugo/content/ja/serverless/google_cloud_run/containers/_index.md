---
further_reading:
- link: /integrations/google-cloud-run/
  tag: ドキュメント
  text: Google Cloud Run との統合
- link: https://www.datadoghq.com/blog/collect-traces-logs-from-cloud-run-with-datadog/
  tag: ブログ
  text: Cloud Run サービスからトレース、ログ、カスタムメトリクスを収集する
- link: /serverless/google_cloud_run/containers/in_container/
  tag: ドキュメント
  text: インコンテナ方式でコンテナをインスツルメントする
- link: /serverless/google_cloud_run/containers/sidecar/
  tag: ドキュメント
  text: サイドカー方式でコンテナをインスツルメントする
- link: https://www.datadoghq.com/blog/instrument-cloud-run-with-datadog-sidecar/
  tag: ブログ
  text: 新しい Datadog Agent サイドカーを使用して Google Cloud Run アプリケーションをインスツルメントする
- link: /mcp_server/tools/#serverless_onboarding
  tag: ドキュメント
  text: 'Datadog MCP Server: serverless_onboarding ツール'
title: コンテナのインスツルメンテーション方法の選択
---
## エージェントによるオンボーディングで設定する {#set-up-with-agentic-onboarding}

エージェントによるオンボーディングを使用して、AI の支援を受けながら Cloud Run コンテナのモニタリングを設定します。エージェントによるオンボーディングは、プロジェクトのフレームワークを検出し、必要な構成をその場で適用し、データが送信されていることを確認します。3 つの補完的な方法で、同じ Datadog アカウントを使用します: 

- **Pup CLI**: ターミナルから `pup setup` を実行します。独自のコーディングアシスタントや AI モデルを用意する必要がないため、セットアップで自身のモデルのトークンを消費しません。
- **エージェントスキル**: Claude Code、Cursor、Codex などのコーディングアシスタントに、Datadog スキルを指定するプロンプトを渡します。MCP サーバーは必要ありません。
- **MCP サーバー**: Claude Code や Cursor などのコーディングアシスタントを通じて、IDE(統合開発環境)から設定します。

{{< tabs >}}
{{% tab "Pup CLI" %}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">この機能は、選択した <a href="/getting_started/site">Datadog サイト</a> ではサポートされていません ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

プロジェクトディレクトリで `pup setup` を実行します (Node.js 22+ が必要です)。Datadog アカウントをリンクし、Cloud Run サービスをインスツルメントします: 

```shell
npx @datadog/pup setup --product serverless --serverless-compute-type=gcp-cloud-run
```

対話形式で実行するには `--product` を省略します。または、Datadog サイトを指定するには `--site` を追加します。

{{% /tab %}}
{{% tab "エージェントスキル" %}}

プロジェクトディレクトリから、Claude Code、Cursor、Codex などのコーディングアシスタントにこのプロンプトを貼り付けます: 

{{< code-block lang="text" >}}
Using the skill at https://github.com/datadog-labs/agent-skills/blob/main/dd-instrument-cloud-run/SKILL.md, set up Datadog Serverless Monitoring for my Cloud Run services.
{{< /code-block >}}

このスキルは、サービスのデプロイ方法 (Terraform、サービス YAML、または gcloud コマンドやソースからのデプロイ)を検出し、対応する Datadog のセットアップ (Terraform モジュール、YAML サイドカー、Datadog CLI、またはインコンテナ)を適用します。コードと構成を編集しますがデプロイは行わず、Datadog CLI が稼働中のリソースを変更する前に確認を求めます。

{{% /tab %}}
{{% tab "MCP サーバー" %}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">この機能は、選択した <a href="/getting_started/site">Datadog サイト</a> ではサポートされていません ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

Datadog MCP サーバーの [`serverless_onboarding`](https://docs.datadoghq.com/ja/agentic_onboarding/?tab=serverlessmonitoring#mcp-server) ツールを使用して、AI の支援を受けながら Cloud Run コンテナのモニタリングを設定します。接続後、次のようなプロンプトを試します: 

```
Help me monitor my GCP Cloud Run services with Datadog using Terraform.
```

{{% /tab %}}
{{< /tabs >}}

## 手動インスツルメンテーション {#manual-instrumentation}
Google Cloud Run コンテナを Datadog でインスツルメントするには、次の 2 つのオプションから選択します: 

{{% gcr-container-options %}}

- [**インコンテナ**][1]: アプリケーションコンテナを Datadog Agent でラップします。よりシンプルなセットアップ、低いコストオーバーヘッド、ログの直接転送を重視する場合は、このオプションを選択します。
- [**サイドカー**][2]: アプリコンテナと並べて、別のコンテナに Datadog Agent をデプロイします。1 つのサービス内に複数のコンテナがある場合、Datadog Agent の厳密な分離を優先する場合、またはパフォーマンスに敏感なワークロードがある場合は、このオプションを選択します。

### 比較: インコンテナとサイドカーのインスツルメンテーション {#comparison-in-container-versus-sidecar-instrumentation}

| 項目                        | インコンテナ                                               | サイドカー                                                                                                                                                      |
|-------------------------------|----------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------|
| デプロイメント                    | 1 つのコンテナ (アプリを Datadog Agent でラップ) | 2 つのコンテナ (アプリ、Datadog Agent)                                                                                                                    |
| イメージの変更                 | アプリイメージのサイズが増加します。                               | アプリイメージに変更はありません。                                                                                                                                     |
| コストオーバーヘッド                 | サイドカーより少ない (追加コンテナなし)。                 | Extra vCPU/memory.サイドカーの過剰な割り当てはコストの無駄になり、過小な割り当ては早期のスケーリングにつながります。                                                      |
| ログ記録                       | stdout/stderrへの直接アクセス。                            | 共有ボリュームと、ログライブラリを使ったログファイルへの出力。捕捉されないエラーは、ログライブラリによって自動的に処理されないため、追加の処理が必要です。|
| 障害の分離             | まれに Datadog Agent のバグがアプリに影響を与える可能性があります。  | Datadog Agent の障害は分離されています。                                                                                                                          |

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/serverless/google_cloud_run/containers/in_container
[2]: /ja/serverless/google_cloud_run/containers/sidecar
[3]: /ja/agentic_onboarding/
---
aliases:
- /ja/serverless/installation/installing_the_library/
- /ja/serverless/installation
- /ja/serverless/aws_lambda/installation
further_reading:
- link: /serverless/configuration/
  tag: ドキュメント
  text: Serverless Monitoring の構成
- link: /integrations/amazon_lambda/
  tag: ドキュメント
  text: AWS Lambda インテグレーション
- link: https://learn.datadoghq.com/courses/visibility-aws-lambda
  tag: ラーニングセンター
  text: Datadog で Serverless Monitoring 用 AWS Lambda を構成する
- link: /mcp_server/tools/#serverless_onboarding
  tag: ドキュメント
  text: 'Datadog MCP サーバー: serverless_onboarding ツール'
title: AWS Lambda アプリケーションのインスツルメンテーション
---
## 概要 {#overview}

Datadog Lambda Extension を使用して、トレース、拡張メトリクス、およびカスタムメトリクスを収集するために、AWS Lambda アプリケーションをインスツルメントします。Datadog Lambda Extension は、ホストベースのインフラストラクチャーおよびアプリケーションに対して Datadog Agent と Datadog SDK を用いる場合と同様の機能を提供します。

{{< img src="serverless/serverless_tracing_installation_instructions.png" alt="Datadog がインスツルメンテーション済みの AWS Lambda アプリケーションからテレメトリを受信する方法を示す図。Datadog Lambda Library でインスツルメントされた Lambda アプリケーションからログ、トレース、拡張メトリクス、およびカスタムメトリクスが Datadog Lambda Extension に送信され、そのデータが Datadog にプッシュされます。" style="width:100%;" >}}

## クイックスタート {#quick-start}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">この機能は、選択した <a href="/getting_started/site">Datadog サイト</a> ({{< region-param key="dd_site_name" >}})。</div>
{{< /site-region >}}

最初に、まだアカウントがない場合は [Datadog アカウントに登録][1]します。次に、AWS Lambda の [Fleet Automation のアプリ内インストールフロー][8]に従って、Lambda 関数をインスツルメントします。このクイックスタート構成により、関数でリアルタイムのメトリクス、ログ、およびトレースを Datadog に送信できるようになります。

サンプルアプリケーションが [GitHub][6] で提供されており。複数のランタイムと Infrastructure-as-Code ツールを使用してデプロイする方法が紹介されています。

クイックスタートプロセスでは、Lambda 関数をその場で構成します。Lambda 関数を永続的にインスツルメントするには、以下のエージェントによるオンボーディングまたは手動インスツルメンテーションのセクションを参照してください。

## エージェントによるオンボーディングでセットアップ {#set-up-with-agentic-onboarding}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">この機能は、選択した <a href="/getting_started/site">Datadog サイト</a> ({{< region-param key="dd_site_name" >}}) では Datadog MCP Server はサポートされません。</div>
{{< /site-region >}}

エージェントによるオンボーディングを使用し、AI の支援を受けながら Lambda 関数のモニタリングを設定してください。エージェントによるオンボーディングは、プロジェクトのフレームワークを検出し、必要な構成をその場で適用し、データが流れていることを確認します。2 つの補完的な方法で、同じ Datadog アカウントを使用します:

- **Pup CLI**: ターミナルから `pup setup` を実行してください。独自のコーディングアシスタントや AI モデルを必要としないため、セットアップでご自身のモデルのトークンが消費されることはありません。
- **MCP サーバー**: Claude Code や Cursor などのコーディングアシスタントを通じて IDE からセットアップしてください。

{{< tabs >}}
{{% tab "Pup CLI" %}}

プロジェクトディレクトリで `pup setup` を実行してください (Node.js 22 以上が必要です)。Datadog アカウントをリンクしてから、Lambda 関数をインスツルメントします:

```shell
npx @datadog/pup setup --product serverless --serverless-compute-type=aws-lambda
```

対話形式で実行するには `--product` を省略し、Datadog サイトを指定するには `--site` を追加してください。

{{% /tab %}}
{{% tab "MCP サーバー" %}}

Datadog MCP サーバーの [`serverless_onboarding`](https://docs.datadoghq.com/ja/agentic_onboarding/setup/?tab=serverlessmonitoring#mcp-server) ツールを使用し、AI の支援を受けながら Lambda 関数のモニタリングを設定してください。接続したら、次のようなプロンプトを試してください。

```
Help me monitor my AWS Lambda functions with Datadog.
```

{{% /tab %}}
{{< /tabs >}}

## 手動インスツルメンテーション {#manual-instrumentation}

{{< card-grid card_width="30%" image_width="200" >}}
  {{< image-card href="/serverless/installation/python/" src="integrations_logos/python.png" alt="Python" >}}
  {{< image-card href="/serverless/installation/nodejs/" src="integrations_logos/nodejs.png" alt="Node.js" >}}
  {{< image-card href="/serverless/installation/ruby/" src="integrations_logos/ruby.png" alt="Ruby" >}}
  {{< image-card href="/serverless/installation/java/" src="integrations_logos/java.png" alt="Java" >}}
  {{< image-card href="/serverless/installation/go/" src="integrations_logos/go-metro.png" alt="go" >}}
  {{< image-card href="/serverless/installation/dotnet/" src="integrations_logos/dotnet_text.png" alt=".NET" >}}
{{< /card-grid >}}

## 高度な構成 {#advanced-configurations}

インスツルメンテーションが完了し、テレメトリ収集のセットアップが終わったら、[AWS Lambda のためのサーバーレスモニタリングの構成][3]に従って次のことが可能です。

- タグを使ってメトリクス、トレース、ログを関連付けてください
- API Gateway、AppSync、Step Functions などの AWS リソースからテレメトリを収集してください
- 個々の Lambda 呼び出しのリクエストとレスポンスのペイロードを取得してください
- Lambda 関数のエラーをソースコードにリンクしてください
- ログまたはトレースから機密情報をフィルタリングまたはスクラブしてください

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/signup/
[3]: /ja/serverless/aws_lambda/configuration/
[4]: /ja/serverless/aws_lambda/fips-compliance/
[5]: /ja/serverless/aws_lambda/remote_instrumentation
[6]: https://github.com/DataDog/serverless-sample-app
[8]: https://app.datadoghq.com/fleet/install-agent/latest?platform=lambda
[9]: /ja/mcp_server/tools/#serverless_onboarding
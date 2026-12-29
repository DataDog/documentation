---
description: Datadog MCP Server を使用して、AI エージェントを GPU Monitoring データに接続します。
further_reading:
- link: /mcp_server
  tag: ドキュメント
  text: Datadog MCP Server
- link: /mcp_server/setup
  tag: ドキュメント
  text: Datadog MCP Serverのセットアップ
- link: /mcp_server/tools/#gpu-monitoring
  tag: ドキュメント
  text: GPU Monitoring ツールリファレンス
- link: /gpu_monitoring/inference
  tag: ドキュメント
  text: GPU Monitoring による推論ワークロードの監視
- link: /gpu_monitoring/setup
  tag: ドキュメント
  text: GPU Monitoring のセットアップ
title: GPU Monitoring MCP ツール
---
{{< callout url="#" btn_hidden="true" >}}
GPU Monitoring MCP ツールは Early Access Preview です。アクセスについては、カスタマーサクセスマネージャーにお問い合わせください。
{{< /callout >}}

## 概要 {#overview}

[Datadog MCP Server][1] を使用すると、AI エージェントは Model Context Protocol (MCP) を介して [GPU Monitoring][2] データにアクセスできます。`gpu-monitoring` ツールセットを使用すると、エージェントはセルフホスト型の LLM(大規模言語モデル) 推論デプロイメントを一覧表示し、そのサービング性能を測定し、構成を調べ、フォワードパスをプロファイリングし、GPU カーネルをランク付けして追跡できます。これらのツールは、Claude Code、Codex CLI、Cursor、Claude Desktop などの MCP 互換クライアントで使用します。

## セットアップ {#setup}

`gpu-monitoring` ツールセットを有効にして、MCP 互換クライアントを Datadog MCP Server に接続します。

<div class="alert alert-info"> 他のクライアント向けの手順を含む詳細なセットアップ手順については、<a href="/mcp_server/setup/">Datadog MCP Server のセットアップ</a>を参照します。</div>

### 前提条件 {#prerequisites}

-  組織が GPU Monitoring MCP ツールの Preview にアクセスできること。
-  組織が [GPU Monitoring][3] を使用していること。
-  Datadog ユーザーが MCP Server にアクセスでき、`timeseries_query` および `apm_read` の [権限][4] を持っていること。
-  MCP 互換クライアント(例: Claude Code、Codex CLI、Cursor、Claude Desktop)。

### エンドポイント {#endpoint}

MCP Server のエンドポイントは、[Datadog サイト][5] によって異なります。{{< ui >}}Datadog Site{{< /ui >}} セレクターを使用して、サイトのエンドポイントを表示します。

`gpu-monitoring` ツールセットはデフォルトでは有効になっていないため、`toolsets` クエリパラメーターで指定する必要があります。コアの Datadog ツールを維持し、GPU Monitoring ツールを追加するには、`?toolsets=core,gpu-monitoring` を付加します。

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
選択したサイトのエンドポイント({{< region-param key="dd_site_name" >}}):
<pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=core,gpu-monitoring</code></pre>
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger"> この製品は、選択したサイト({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

Datadog MCP Server がすでに設定されている場合は、2 つ目のサーバーを追加する代わりに、既存のサーバー URL の `toolsets` パラメーターに `gpu-monitoring` を追加します。

###  接続 {#connect}

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
**Claude Code** (コマンドライン):

<pre><code>claude mcp add --transport http datadog "{{< region-param key="mcp_server_endpoint" >}}?toolsets=core,gpu-monitoring"</code></pre>

次に Claude Code を起動し、`/mcp` を実行して、ブラウザで Datadog へのログインを完了します。

**Codex CLI** (コマンドライン):

<pre><code>codex mcp add datadog --url "{{< region-param key="mcp_server_endpoint" >}}?toolsets=core,gpu-monitoring"
codex mcp login datadog</code></pre>

**Cursor、Claude Desktop、およびその他の JSON で設定するクライアント**:

<pre><code>{
  "mcpServers": {
    "datadog": {
      "type": "http",
      "url": "{{< region-param key="mcp_server_endpoint" >}}?toolsets=core,gpu-monitoring"
    }
  }
}
</code></pre>

クライアントを再起動し、ログインを求められたら Datadog にログインします。
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger"> この製品は、選択したサイト({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

###  接続の確認 {#verify-the-connection}

1. ツールが一覧表示されていることを確認します。
   -  Claude Code で `/mcp` を実行し、`datadog` サーバーを選択して、そのツールを表示します。
   -  他のクライアントでは、MCP Server のツール一覧を開きます。

   GPU Monitoring 用のツール名は `gpu_monitoring_` で始まります。エージェントに「名前が gpu_monitoring で始まる Datadog ツールを一覧表示して」と尋ねることもできます。

2. テスト呼び出しを実行します。エージェントに次のように尋ねます。

   ```
   Use gpu_monitoring_list_inference_deployments to list my inference deployments from the last hour.
   ```

   スループット、レイテンシー、ヘルス判定を含むデプロイメントのリストが表示されれば、接続は正常に機能しています。リストが空の場合も、結果は成功です。これは、その時間帯にセルフホスト型の vLLM、SGLang、Dynamo のデプロイメントからデータが報告されなかったことを意味します。

## 利用可能なツール {#available-tools}

`gpu-monitoring`ツールセットには、以下のツールが含まれています。必要な権限とプロンプトの例については、[Datadog MCP Server Tools の GPU Monitoring セクション][6]を参照します。

`gpu_monitoring_list_inference_deployments`
:  セルフホスト型の LLM 推論デプロイメント(vLLM、SGLang、NVIDIA Dynamo)を、スループット、レイテンシー、エラー率、KV キャッシュ使用率、ヘルス判定とともに、状態が悪い順に一覧表示します。ホスト型モデルプロバイダーは対象外です。

`gpu_monitoring_get_inference_perf_summary`
:  一定期間における推論ワークロードのサービング性能: リクエスト数、最初のトークンまでの時間、トークン間レイテンシー、スループット、プレフィックスキャッシュヒット、キューイング、KV キャッシュ使用率を測定します。`gpu_monitoring_list_inference_deployments`のスコープを使用します。

`gpu_monitoring_get_inference_configuration`
:  推論デプロイメントのエンジン(vLLM、SGLang)について、モデル、並列処理、KV キャッシュ、バッチ処理、スケジューリングの構成: および各設定値の出典を報告します。

`gpu_monitoring_get_inference_forward_pass_profile`
:  推論エンジンのフォワードパスにかかる時間について、: デコードとプリフィルの内訳、バッチサイズとスケジュールされたトークン数に応じたパス時間の増加、投機的デコーディングが実行されているかどうかを表示します。

`gpu_monitoring_find_inference_forward_pass_traces`
: 推論エンジン(vLLM、SGLang)の個々のフォワードパスを、フェーズ、バッチサイズ、スケジュールされたトークン数で絞り込み、最新または最も遅い順に検索します。

`gpu_monitoring_rank_gpu_kernels`
: トレーニングまたは推論ワークロードが実行した GPU カーネルを、カーネルレベルでプロファイリングされたカーネルスパンに基づき、合計時間の順にランク付けします。

`gpu_monitoring_get_gpu_kernel_trend`
: トレーニングまたは推論ワークロードの 1 つの GPU カーネルを、カーネルレベルでプロファイリングされたトレースを通じて時系列で追跡します。`gpu_monitoring_rank_gpu_kernels`のカーネルを使用します。
## トラブルシューティング {#troubleshooting}

| 問題 | 考えられる原因 |
|-------|--------------|
|  `gpu_monitoring_` ツールが一覧に表示されません。| `gpu-monitoring` がサーバー URL の `toolsets` パラメーターに含まれていないか、組織で Preview が有効になっていません。|
|  組織が GPU Monitoring にオンボーディングされていないというエラーが表示されます。|  組織で GPU Monitoring が設定されていません。[GPU Monitoring のセットアップ][3]を参照します。|
|  不足している権限の名前を示すエラーが表示されます。|  Datadog ユーザーにその権限がありません。Datadog 管理者にその権限の付与を依頼してください。|
|  ログインを求めるメッセージが繰り返し表示されます。|  Claude Code では `/mcp` を、Codex CLI では `codex mcp login datadog` を実行して再度ログインします。|

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/mcp_server/
[2]: /ja/gpu_monitoring/
[3]: /ja/gpu_monitoring/setup/
[4]: /ja/account_management/rbac/permissions/
[5]: /ja/getting_started/site/
[6]: /ja/mcp_server/tools/#gpu-monitoring
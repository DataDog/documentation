---
algolia:
  rank: 65
  tags:
  - mcp
  - mcp server
  - code execution
  - code-exec
description: エージェントが作成した JavaScript を、1 回の MCP ツール呼び出しで Datadog API に対して実行し、問題を調査してサポートされているリソースを変更します。
further_reading:
- link: mcp_server
  tag: ドキュメント
  text: Datadog MCP Server
- link: mcp_server/setup
  tag: ドキュメント
  text: Datadog MCP Server のセットアップ
- link: mcp_server/tools
  tag: ドキュメント
  text: Datadog MCP Server のツール
title: MCP Server でのコード実行
---
## 概要 {#overview}

Datadog MCP Server でのコード実行により、AI エージェントは API リクエストごとにツールを呼び出す代わりに、1 回の MCP ツール呼び出しで JavaScript を作成し、Datadog API に対して実行できます。エージェントが生成したコードは、Datadog が管理するサンドボックス内で実行されます。エージェントに返されるデータは、コードが返す値のみです。これにより、大規模な API レスポンスがモデルのコンテキストに含まれるのを防ぎます。

複数の Datadog 製品にまたがる調査や、エージェントが複数の呼び出しで得たデータを結合、フィルタリング、要約する必要がある調査には、コード実行を使用します。例として、同じサービスと時間枠のエラーログと APM レイテンシーを関連付けることが挙げられます。

`execute_code_write` を使用すると、エージェントはサポートされている Datadog リソースを作成、更新、削除し、同じワークフロー内で調査結果に基づく対応もできます。例えば、エージェントはエラーの急増を調査し、ケースを作成し、1 つのスクリプトでケースの詳細を確認できます。

## コード実行を使用する理由 {#why-use-code-execution}

コード実行を使用しない場合、エラーログが最も多いサービスのデータに APM レイテンシーデータを追加するよう指示されたエージェントは、サービスごとに個別のツール呼び出しを行う必要があります。また、結果を結合するために追加のターンも必要になります。これらの呼び出しやターンはそれぞれ、コンテキストウィンドウのスペースを消費します。

コード実行を使用すると、エージェントは同じ調査を1つのスクリプトとして表現できます。

1. 指定された期間内のログをクエリし、エラーログが最も多いサービスを特定します。
1. 返された各サービスについて、レイテンシーデータを得るためにスパンをクエリします。
1. 2 つの結果セットを結合し、コンパクトなオブジェクトを返します。

MCP Server はスクリプトを実行し、結合された結果のみを返します。エージェントは、サービスごとに 1 回ではなく、1 回のツール呼び出しで調査を完了します。

## 利用可能なツール {#available-tools}

`core` および `code-exec` のツールセットは以下を提供します:

| <span style="display:inline-block; min-width:20ch">ツール</span> | 説明 |
| --- | --- |
| [`execute_code`][1] | 調査および分析のために、サンドボックス内で読み取り専用の API アクセス権を持つ JavaScript を実行し、構造化された結果を返します。 |
| [`execute_code_write`][7] | サンドボックス内で JavaScript を実行して、サポートされている Datadog リソースの作成、更新、削除を行い、構造化された結果を返します。 |
| [`search_datadog_sdk`][2] | SDK の操作、リクエストタイプ、レスポンスタイプを検索します。|

権限とプロンプトの例については、MCP Server Tools リファレンスのリンク先のエントリを参照します。

生成されるコードは、公開されている [Datadog API Client for TypeScript][3] に基づく JavaScript です。

## サンドボックスがアクセスできるもの {#what-the-sandbox-can-access}

コード実行スクリプトは、ユーザーの ID を使用して Datadog API に対して実行されます。すべての API 呼び出しは、既存の [ロール権限][4] によって個別に認可されます。コード実行によって、それらの権限を超えるアクセス権が付与されることはありません。

- `execute_code`調査と分析のために、読み取り専用の Datadog API 呼び出しを提供します。
- `execute_code_write`モニター、SLO、ログ設定、インシデント、ケースなど、サポートされているリソースを作成、更新、削除できます。`search_datadog_sdk` と `target: "execute_code_write"` を使用して、利用可能な操作を確認します。
- チームへのアクセスは読み取り専用です。チームの作成や更新、メンバーシップの変更、その他のチームに対する書き込み操作は、コード実行を通じては利用できません。
- ダッシュボードとノートブックの作成および更新は、コード実行では利用できません。これらの操作には、[`upsert_datadog_dashboard`][8] と専用の [ノートブックツール][9] を使用します。コード実行は、ダッシュボードとノートブックの読み取りおよび削除をサポートしています。
- 認証情報の管理、ユーザーとロールの管理、およびその他の機密性の高い管理 API は、Datadog の他の場所からアクセスできる場合でも、利用できません。
- サンドボックスは分離されています。スクリプトは、ローカルマシン、ファイルシステム、任意のネットワーク宛先、Datadog の生の認証情報にアクセスできません。
- 生の API レスポンスは、スクリプトが処理している間、サンドボックス内に留まります。エージェントに返されるデータは、コードが返す値のみです。元データが、ログに保存された顧客データなどの機密情報である場合は、スクリプトが返す内容を確認してください。

## コード実行を有効にする {#enable-code-execution}

デフォルトの `core` ツールセットには、`execute_code`、`execute_code_write`、`search_datadog_sdk` の 3 つのコード実行ツールすべてが含まれています。

コード実行ツールのみを有効にするには、AI クライアントを Datadog MCP Server に接続する際に `toolsets=code-exec` を設定します。クライアント固有の接続手順については、[Datadog MCP Server のセットアップ][5] を参照します。ツールセットの選択によって、必要な [ロール権限][4] は変わりません。

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
選択した [Datadog サイト][6] ({{< region-param key="dd_site_name" >}}) に基づき、この URL ではコード実行ツールのみが有効になります: 

<pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=code-exec</code></pre>

`toolsets=all` にも、3 つのコード実行ツールすべてが含まれています。

[6]: /ja/getting_started/site/
{{< /site-region >}}

### 書き込み操作を有効にする {#enable-write-operations}

`execute_code_write` ツールは、`core` と `code-exec` のツールセット、および `toolsets=all` に含まれています。

書き込み操作を使用するには: 

1. 組織管理者に依頼して、[Organization Settings](組織設定) で [**MCP Write Access**](MCP 書き込みアクセス) を有効にしてもらいます。無効になっている場合、MCP Server はすべてのユーザーに対して書き込みツールを非表示にします。[書き込みツールが見つからない](/mcp_server/setup/#write-tools-are-missing) を参照します。
1. ご自身のロールに `mcp_write` 権限と、変更対象のリソースに必要な権限を割り当てます。例えば、モニターを作成するには `mcp_write` に加えて `Monitors Write` が必要です。
1. ロールに `mcp_write` が付与される前に AI クライアントが接続された場合は、MCP 接続を再認可し、追加の書き込みスコープへの同意を行います。

## 書き込み操作の安全な確認と再試行{#review-and-retry-write-operations-safely}

<div class="alert alert-warning"><code>execute_code_write</code> データの上書きや削除が行われる可能性があり、スクリプトを再実行すると変更が重複する可能性があります。スクリプトはトランザクションではありません。後の操作が失敗またはタイムアウトした場合でも完了した書き込みは保持され、応答が失われると書き込みの結果が不明になる可能性があります。</div>

AIクライアントの通常の承認動作が適用されます。MCP Server は、別途確認ステップを追加しません。

スクリプトを再試行する前に: 

1. 部分的な失敗に関する診断情報を含め、ツールの結果を確認します。
1. 影響を受けるリソースを調べ、どの操作が完了したかを確認します。
1. スクリプト全体を再実行するのではなく、未完了の操作のみを再試行します。

慎重な取り扱いが必要な変更については、書き込みの前にエージェントに計画を示すよう依頼してください。範囲を絞ったプロンプトを使用し、影響を受けるリソース ID と完了したアクションを含む簡潔な結果を要求します。

## プロンプトの例 {#example-prompts}

以下のプロンプトでは、`execute_code_write` を使用して Datadog リソースを変更します。

- 5 分間のエラー率が 5% を超えた場合にアラートを送信する `checkout-api` のモニターを作成します。モニター ID を返し、そのクエリと通知メッセージを確認します。
- 90 日間通知が行われていない、`payments-team` が所有するモニターを検索します。提案された変更を表示し、承認されたモニターのみをミュートします。
- 現在のインシデントのケースを作成し、オンコールチームに割り当て、関連するトレースとログへのリンクを含めます。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/mcp_server/tools/#execute_code
[2]: /ja/mcp_server/tools/#search_datadog_sdk
[3]: https://github.com/DataDog/datadog-api-client-typescript
[4]: /ja/account_management/rbac/permissions/
[5]: /ja/mcp_server/setup
[7]: /ja/mcp_server/tools/#execute_code_write
[8]: /ja/mcp_server/tools/#upsert_datadog_dashboard
[9]: /ja/mcp_server/tools/#notebooks
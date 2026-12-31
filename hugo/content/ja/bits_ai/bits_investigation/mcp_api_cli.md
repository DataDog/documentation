---
description: MCP (Model Context Protocol) ツール、Bits AI API、および pup を使用して、AI アシスタント、アプリケーション、コマンドラインから
  Bits Investigation を利用します。
title: MCP、API、CLI
---
AI アシスタント、アプリケーション、コマンドラインから Bits Investigation を使用して、既存の調査の検索と読み取り、新しい調査のトリガー、および追加のコンテキストによる実行中の調査の制御を行います。

## 要件{#requirements}

調査のトリガーと制御には、`Bits Investigations Write` [権限][1] が必要です。調査の検索と取得には、`Bits Investigations Read` が必要です。

## Datadog MCP Server{#datadog-mcp-server}

Datadog Model Context Protocol (MCP) Server の `investigator` ツールセットには、既存の調査とその調査結果を検索および読み取るための読み取りツールが含まれています。また、AI アシスタントは、モニターアラート、インシデント、または自然言語による説明に基づいて調査をトリガーし、追加のコンテキストを使用して実行中の調査を制御できます。

利用可能なツール、必要な権限、およびプロンプトの例については、[MCP ツールリファレンスの Investigations][2] を参照します。

### セットアップとテスト{#setup-and-testing}

ツールの可用性を確認し、調査を試すには、AI アシスタントに次のプロンプトを入力します。セットアップの詳細については、[Datadog MCP Server のセットアップ][3] を参照します。

{{< code-block lang="text" wrap="true" >}}
Check whether Bits Investigation tools, such as trigger_bits_ai_investigation, are available. If they aren't available, help me set them up by following https://docs.datadoghq.com/mcp_server/setup/. The investigator toolset is included in toolsets=all.

Once the tools are available, help me find a monitor that is currently alerting and trigger a Bits investigation to figure out what's wrong.
{{< /code-block >}}

## Bits AI API{#bits-ai-api}

Bits AI API を使用して、アプリケーションや自動化スクリプトから調査のトリガー、一覧表示、取得を行います。リクエストパラメータ、認証、およびコード例については、[Bits AI API リファレンス][4] を参照します。

## Pup CLI{#pup-cli}

Datadog のコマンドラインツールである [pup][5] を使用して、調査の一覧表示、取得、トリガーを行います: `pup investigations list`、`pup investigations get`、`pup investigations trigger`。trigger コマンドは、`--file` を使用して JSON ファイルから調査リクエストを受け付けます。

コマンドの使用方法とオプションについては、`pup investigations --help` を実行します。

[1]: /ja/account_management/rbac/permissions/#bits-ai
[2]: /ja/mcp_server/tools/#investigations
[3]: /ja/mcp_server/setup/
[4]: /ja/api/latest/bits-ai/
[5]: https://github.com/DataDog/pup
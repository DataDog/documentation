---
description: Datadog MCP Server、Pup CLI、およびパイプラインビルダー内の Bits AI を使用して、Observability
  Pipelines で AI エージェントによるパイプラインの構築、検査、更新、削除を行う方法を学びます。
disable_toc: false
further_reading:
- link: mcp_server/tools/#observability-pipelines
  tag: ドキュメント
  text: Observability Pipelines MCP ツール
- link: cli/
  tag: ドキュメント
  text: Pup CLI
- link: https://docs.datadoghq.com/api/latest/observability-pipelines/
  tag: ドキュメント
  text: Observability Pipelines API
title: AI エージェントによる Observability Pipelines の管理
---
## 概要 {#overview}

AI エージェントを使用して、以下の方法でパイプラインを構築および保守できます。

- [パイプラインビルダー内の Bits](#bits-in-the-pipeline-builder): Observability Pipelines UI で Bits に依頼し、パイプラインの検査、検証、構築、編集を行います。Bits は、MCP Server ツールセットができるすべてのことに加え、パイプラインの更新も可能です。各変更は、デプロイする前に確認できます。
- [Datadog MCP Server](#datadog-mcp-server): Claude Code や Cursor などの AI エージェントを `observability-pipelines` ツールセットに接続し、パイプラインの検査、検証、作成を行います。
- [Pup CLI](#pup-cli): AI エージェントに Pup コマンドを実行させ、パイプラインの一覧表示、作成、更新、削除など、API で利用可能なあらゆるアクションを実行します。

| アクション | パイプラインビルダー内の Bits | MCP Server | Pup CLI |
|---|---|---|---|
| パイプラインの一覧表示と検査 | {{< X >}} | {{< X >}} | {{< X >}} |
| 設定の検証 | {{< X >}} | {{< X >}} | {{< X >}} |
| パイプラインの作成 | {{< X >}} | {{< X >}} | {{< X >}} |
| パイプラインの更新 | {{< X >}} | | {{< X >}} |
| パイプラインの削除 | | | {{< X >}} |

新しいパイプラインは、[Worker をインストール][1]するまでデータを処理しません。変更には、UI で行われる変更と同じ[権限][2]が適用されます。

アクティブなパイプラインへの更新方法は、変更に使用するツールによって異なります。

- **パイプラインビルダー内の Bits**: 変更はパイプラインの [Edit](編集) ページに保持されます。パイプラインは、{{< ui >}}Next: Deploy changes{{< /ui >}} をクリックするまで、デプロイ済みの構成で実行され続けます。
- **Pup CLI および API**: レビューやデプロイのステップはありません。新しい構成は Worker にプッシュされ、パイプラインを実行しているすべての Worker で **即座に有効になります**。

<div class="alert alert-warning">エージェントにパイプラインを更新させる前に、<a href="#risks-of-updating-pipelines-with-pup-or-the-api">Pup または API を使用したパイプライン更新のリスク</a>を参照します。</div>

## パイプラインビルダー内の Bits {#bits-in-the-pipeline-builder}

{{< callout url="#" btn_hidden="true">}}
パイプラインビルダー内の Bits はプレビュー版です。アクセスをリクエストするには、アカウントマネージャーにお問い合わせください。
{{< /callout >}}

Bits でパイプラインを作成するには: 

1. [{{< ui >}}Create pipeline{{< /ui >}}][8] ページで、必要なパイプラインを記述するか、提案されたパイプラインから 1 つ選択するか、{{< ui >}}Let Bits guide you{{< /ui >}} をクリックします。Bits はパイプラインビルダーでドラフトを開き、コンポーネントを 1 つずつ構築します。各ステップはキャンバス上でプレビューされ、追加または変更されるコンポーネントが強調表示されます。
1. 強調表示されたコンポーネントをクリックして設定を確認し、そのステップを承認または拒否します。カスタム関数とフィルタークエリを注意深く確認します。ステップを自動的に承認するには、Bits で {{< ui >}}Auto-approve{{< /ui >}} をオンにします。
1. Bits が完了したら、パイプラインを確認し、{{< ui >}}Next: Install{{< /ui >}} をクリックして Worker をインストールし、パイプラインをデプロイします。Bits がドラフトをデプロイすることはありません。

デプロイ済みのパイプラインを更新するには: 

1. パイプラインを開き、Bits に変更を依頼します。Bits はキャンバス上で各ステップをプレビューし、変更されるコンポーネントを強調表示します。
1. 強調表示されたコンポーネントをクリックして設定を確認し、ステップを承認または拒否します。カスタム関数とフィルタークエリを注意深く確認します。承認されたステップは自動的にデプロイされるわけではなく、パイプラインは現在の構成で実行を継続します。
1. 承認された変更をデプロイするには、{{< ui >}}Next: Deploy changes{{< /ui >}} をクリックします。ページを離れるかリロードすると、デプロイされていない変更は破棄されます。

## Datadog MCP Server {#datadog-mcp-server}

`observability-pipelines`ツールセットを使用すると、AIエージェントはパイプラインの一覧表示と説明、各ソース、プロセッサ、宛先のフィールドの検索、構成の検証、およびパイプラインの作成を行うことができます。このツールセットでは、既存のパイプラインの更新や削除はできません。パイプラインを更新するには、[パイプラインビルダー内の Bits](#bits-in-the-pipeline-builder) の使用を Datadog は推奨しています。

1. [Datadog MCP Server をセットアップします][4]。
1. MCP Server エンドポイントの `toolsets` クエリパラメータに `observability-pipelines` を追加します。例: 
   
1. エージェントにパイプラインについて尋ねます。例: 
   - 「Prod Agent Logs パイプラインの動作を説明してください。」
   - 「Datadog Agent からログを受信し、デバッグログを破棄して、残りを Datadog に送信するログパイプラインを作成してください。」

ツールのリストと各ツールが必要とする権限については、[Observability Pipelines ツール][5]を参照します。

## Pup CLI {#pup-cli}

<div class="alert alert-danger"><code>pup obs-pipelines update</code> デプロイ手順や自動ロールバックなしで、新しい構成を稼働中の Worker に直接プッシュします。パイプラインを実行しているすべての Worker が最新バージョンであり、構成が参照するすべてのシークレット、環境変数、およびファイル(TLS 証明書、エンリッチメントテーブルファイル、資格情報ファイルなど)が各 Worker ホスト上に存在する場合にのみ使用してください。<a href="#risks-of-updating-pipelines-with-pup-or-the-api">Pup または API でパイプラインを更新する際のリスク</a>を参照します。</div>

[Pup][6] は、AI エージェントおよび自動化のための Datadog のコマンドラインインターフェースです。その `obs-pipelines` コマンドは、更新や削除を含むパイプラインのライフサイクル全体をカバーしています。

| コマンド | 説明 |
|---|---|
| `pup obs-pipelines list` | パイプラインを一覧表示します。|
| `pup obs-pipelines get` | パイプラインの構成を JSON として取得します。|
| `pup obs-pipelines validate` | 構成を作成せずに検証します。|
| `pup obs-pipelines create` | JSON ファイルからパイプラインを作成します。|
| `pup obs-pipelines diff` | JSON ファイルと稼働中のパイプラインを比較します。|
| `pup obs-pipelines update` | JSON ファイルからパイプラインを更新します。変更は直ちに反映されます。|
| `pup obs-pipelines delete` | デプロイ済みのパイプラインを含め、パイプラインを削除します。|

Pup は [Observability Pipelines API][3] 形式を使用します。各コマンドの引数とオプションについては、[Pup コマンドリファレンス][12]を参照するか、`pup obs-pipelines --help` を実行します。

### Pup または API でパイプラインを更新する際のリスク {#risks-of-updating-pipelines-with-pup-or-the-api}

- **変更は直ちに反映されます。**Pup は新しい構成を Worker にプッシュします。ドラフト、レビュー、デプロイのステップはなく、自動ロールバックもありません。
- **古い Worker の場合、検証だけでは不十分です。**`pup obs-pipelines validate` は、最新の Worker バージョンに対して構成をチェックします。検証を通過した構成であっても、古い Worker と互換性がない場合があります。パイプラインビルダーの UI は追加のチェックを実行し、構成が Worker のバージョンと互換性がない場合に警告を表示しますが、Pup と API は警告を表示しません。
- **読み込みに失敗した構成は、パイプラインを停止させます。**Worker が新しい構成を読み込めない場合、前の構成にフォールバックするのではなく、パイプラインの実行を停止します。修正された構成をプッシュするまで、パイプラインはその Worker でデータを処理しません。これにより、すべての Worker が同じ構成を使用してデータを処理することが保証されます。
- **Pup は Worker のエラーを報告しません。**`pup obs-pipelines update` は、API が構成を受け入れるとすぐに成功します。Workers がその構成を読み込んだかどうかは分かりません。

Pup でパイプラインを更新するには:

1. [パイプラインを実行しているすべての Worker を最新バージョンにアップグレードします][9]。それができない場合は、代わりに [パイプラインビルダーの Bits](#bits-in-the-pipeline-builder) または UI で変更します。
1. 現在の構成を `pup obs-pipelines get` でバックアップファイルに保存し、復元できるようにします。レガシーな `processors` フィールドがまだ存在する場合は、API が両方を含む構成を拒否するため、ファイルからそのフィールドを削除し、`processor_groups` を残します。
1. バックアップのコピーを作成し、プロセッサの設定を変更するなどして編集します。
1. 構成が参照するすべてのシークレット、ファイル、[環境変数][10] が各 Worker ホストに存在することを確認します。
1. `pup obs-pipelines validate` と `pup obs-pipelines diff` で変更内容を確認します。
1. `pup obs-pipelines update` で変更内容を適用します。
1. ソース、送信先、または対応するシークレットを追加、更新、削除した場合は、変更を有効にするために Worker を再起動します。[既存のパイプラインの更新][7] を参照します。
1. Workers が新しい構成を読み込み、データが流れていることを確認します。問題を調査するには、[監視とトラブルシューティング][11] を参照します。データが流れていない場合は、すぐに `pup obs-pipelines update` でバックアップを復元します。

AI エージェントが代わりに Pup を実行する場合は、`pup obs-pipelines update` または `pup obs-pipelines delete` を実行する前に承認を求めるようにエージェントを設定します。

## 関連資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/observability_pipelines/configuration/install_the_worker/
[2]: /ja/observability_pipelines/configuration/access_control/
[3]: /ja/api/latest/observability-pipelines/
[4]: /ja/mcp_server/setup/
[5]: /ja/mcp_server/tools/#observability-pipelines
[6]: /ja/cli/
[7]: /ja/observability_pipelines/configuration/update_existing_pipelines/
[8]: /ja/observability_pipelines/configuration/set_up_pipelines/
[9]: /ja/observability_pipelines/guide/upgrade_worker/
[10]: /ja/observability_pipelines/guide/environment_variables/
[11]: /ja/observability_pipelines/monitoring_and_troubleshooting/
[12]: https://github.com/DataDog/pup/blob/main/docs/COMMANDS.md
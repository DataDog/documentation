---
description: Bits CLI を使用して、ターミナルで Bits とチャットします。Bits は Datadog のデータとローカルプロジェクトのファイルにアクセスできます。
further_reading:
- link: /bits_ai/bits_chat/
  tag: ドキュメント
  text: Bits Chat
- link: https://github.com/datadog-labs/bits-cli
  tag: GitHub
  text: Bits CLI リポジトリ
- link: /account_management/billing/ai_credits/
  tag: ドキュメント
  text: AI Credits
title: Bits CLI
---
{{< callout url="#" btn_hidden="true" header="false">}}
  Bits CLI はプレビュー版です。
{{< /callout >}}

## 概要 {#overview}

Bits CLI は、ターミナルで Bits を利用できるようにします。自然言語で Bits に質問すると、Bits は Datadog のデータと現在のプロジェクト内のファイルを使用して回答します。Bits は、ファイルの編集やマシン上でのコマンド実行も可能です。

{{< img src="bits_ai/bits_chat/bits_cli.png" alt="ターミナルの Bits CLI 開始画面には、バージョン、サイト、プロジェクトディレクトリ、再開可能な最近の会話の一覧、Ask Bits プロンプトが表示されています。" style="width:80%;" >}}

macOS または Linux で Bits CLI を試すには、以下を実行します: 

```shell
brew install datadog-labs/pack/bits && bits
```

Windows およびその他のインストールオプションについては、[インストール](#install)を参照します。

Bits CLI のソースコード、リリース、イシュートラッカーは、[bits-cli GitHub リポジトリ][1]にあります。

Bits CLI を使用して、以下のことができます。

- アラートやインシデントの原因となったコードを確認しながら、調査を行います。
- ターミナルを離れることなく、ログ、メトリクス、トレースをクエリします。
- Bits に修正案の提示と適用を依頼し、Bits が変更を行う前に各変更を承認します。
- Datadog の Bits Chat での会話をターミナルで継続するか、ターミナルでの会話を Datadog で開きます。

### Bits CLI の使用場面 {#when-to-use-bits-cli}

Bits CLI は Datadog 独自のエージェントです。Datadog のツールが組み込まれており、Bits CLI はローカルファイルやコマンドと連携します。他の Datadog コマンドラインオプションは動作が異なります。

- **[Datadog MCP Server][3]**: Claude Code や Codex など、他のベンダーのエージェントに Datadog のツールへのアクセス権を付与します。すでに使用しているエージェントで作業を続けたい場合は、MCP Server を使用します。
- **[Pup][4]**: Datadog API 用のコマンドラインクライアントです。Pup には Bits は含まれていません。

Bits CLI は、次のような Bits 固有の機能が必要な場合に使用します。

- `@`を使ってサービス、モニター、インシデント、ダッシュボードに言及し、質問に追加するなど、Datadog 固有のコンテキストをプロンプトに追加する
- ターミナルと Datadog の両方から Bits Chat とやり取りし、同じ会話内で両者を切り替えることもできる
- API キーを作成したり、他のエージェント用の接続を設定したりせずに、Datadog アカウントでサインインする

## 要件 {#requirements}

- macOS (Intel または Apple silicon)、Linux (x86_64 または arm64)、または Windows (x86_64)。
- **Bits Chat Access** 権限を持つロールの Datadog ユーザー。[Bits Chat の権限][5]を参照します。

Bits CLI は、Bits Chat と同様に、Datadog のロールを使用してデータを取得します。Bits CLI は、ユーザーのロールで許可されている Datadog リソースのみを読み取りまたは変更できます。

Bits CLI を使用すると、[AI Credits][6]が消費されます。

## インストール {#install}

macOS または Linux では、Homebrew を使用して Bits CLI をインストールします: 

```shell
brew tap datadog-labs/pack
brew install datadog-labs/pack/bits
```

Windows、スタンドアロンバイナリ、および更新手順については、bits-cli リポジトリの[インストール][7]を参照します。

## サインイン {#sign-in}

`bits`を初めて実行するときは、[Datadog サイト][8]を選択し、ブラウザからサインインします。Bits CLI は OAuth を使用するため、API キーを作成または管理する必要はありません。Bits CLI は、サインイン情報をオペレーティングシステムの資格情報ストアに保存します。

サインイン後、Bits CLI は Bits Chat と同じ Datadog ツールを使用できます。

## Bits CLI の使用 {#use-bits-cli}

作業対象のプロジェクトから Bits CLI を起動します: 

```shell
cd <PROJECT_DIRECTORY>
bits
```

プロンプトを入力し、<kbd>Enter</kbd> キーを押します。Datadog のコンテキストを追加するには、`@`と入力してサービス、モニター、インシデント、またはダッシュボードを検索します。画像を添付するには、プロンプトの入力欄に画像をドロップします。

## Bits CLI コマンド {#bits-cli-commands}

Bits CLI セッションで以下のコマンドを使用します: 

| コマンド | 説明 |
| --- | --- |
| `/new` | 新しい会話を開始します。|
| `/resume` | 最近の会話を選択して続行します。|
| `/fork`または`/branch` | 現在の会話をコピーし、そのコピーで会話を続行します。元の会話は変更されません。|
| `/rename` | 現在の会話の名前を変更します。|
| `/web` | 現在の会話を Datadog で開きます。|
| `exit`、`quit`、または <kbd>Ctrl</kbd>+<kbd>D</kbd> |  で Bits CLI を終了します。|

すべてのコマンドとフラグについては、`bits --help`を実行します。

## Datadog とターミナル間での会話の継続 {#continue-a-conversation-between-datadog-and-your-terminal}

Bits CLI の会話は Bits Chat の会話であるため、いつでも Datadog の Bits Chat とターミナルの間で会話を移動できます。例えば、Bits Chat でアラートの調査を開始します。次に、サービスのリポジトリから同じ会話を開き、アラートの原因となったコードを見つけて修正するよう Bits に依頼します。

- **Datadog からターミナルへ**: `/resume`を実行して会話を選択するか、会話 ID を指定して Bits CLI を起動します。Bits は会話の全履歴を保持します。

  ```shell
  bits --conversation <CONVERSATION_ID>
  ```

- **ターミナルから Datadog へ**: `/web`を実行して、現在の会話を Datadog で開きます。

元の会話を変更せずに別のアプローチを試すには、`/fork`を実行して会話のコピーで続けます。

会話は[Bits Chat の履歴][9]に残り、デフォルトでは非公開で、他の Bits Chat の会話と同じ共有ルールに従います。

## アクションの承認 {#approve-actions}

Bits は、プロジェクト内のファイルを読み取る前、ファイルを編集する前、またはコマンドを実行する前に、ユーザーの承認を求めます。各リクエストには、ファイルまたは完全なコマンドと、それが実行される場所が表示されます。

| アクション | Bits が承認を求めるタイミング | 備考 |
| --- | --- | --- |
| ファイルの読み取り | プロジェクト内のファイルを読み取る前 | Bits は、承認されたファイルの内容を会話の一部として受け取ります。|
| ファイルの編集 | プロジェクト内のファイルを作成または変更する前 | Bits は変更の差分を表示します。|
| コマンドの実行 | シェルコマンドを実行する前 | コマンドはユーザーの権限でマシン上で実行されます。|

Bits が承認を求めた際は、そのアクションだけを承認するか、セッションが終了するまで同じ種類のアクションを承認するかを選べます。セッションの残りのすべてのアクションをプロンプトなしで承認するには、{{< ui >}}Switch to full access{{< /ui >}}を選択します。

<div class="alert alert-warning">ファイルツールはプロジェクトディレクトリ内に限定されますが、シェルコマンドはそうではありません。シェルコマンドは、ユーザーアカウントがアクセスできるものであれば、何でも読み取りや変更が可能です。各コマンドを承認する前に、必ず内容を確認してください。</div>

## プロジェクトの指示とスキル {#project-instructions-and-skills}

ビルドやテストの方法など、プロジェクトに関する指示を Bits に与えるには、`AGENTS.md` または `CLAUDE.md` ファイルをプロジェクトのルートに追加します。Bits CLI は、各セッションの開始時に承認プロンプトなしでファイルを自動的に読み込みます。

追加したスキルは、スラッシュコマンドとして表示されます。現在のセッションで使用可能なスキルを確認するには、`/` と入力します。

## フィードバック {#feedback}

[GitHub Issues][10] でバグを報告し、機能をリクエストします。各バージョンのリリースノートは、[GitHub Releases][11] を参照します。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/datadog-labs/bits-cli
[2]: /ja/integrations/guide/source-code-integration/
[3]: /ja/mcp_server/
[4]: /ja/cli/
[5]: /ja/bits_ai/bits_chat/#permissions
[6]: /ja/account_management/billing/ai_credits/
[7]: https://github.com/datadog-labs/bits-cli#installation
[8]: /ja/getting_started/site/
[9]: /ja/bits_ai/bits_chat/#chat-history
[10]: https://github.com/datadog-labs/bits-cli/issues
[11]: https://github.com/datadog-labs/bits-cli/releases
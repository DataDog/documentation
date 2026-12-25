---
aliases:
- /ja/continuous_integration/setup_tests/go
- /ja/continuous_integration/tests/go
- /ja/continuous_integration/tests/setup/go
- /ja/tests/setup/go/
code_lang: go
code_lang_weight: 10
further_reading:
- link: /continuous_integration/tests/containers/
  tag: ドキュメント
  text: コンテナ内のテストに対する環境変数の転送
- link: /continuous_integration/tests
  tag: ドキュメント
  text: テスト結果とパフォーマンスの調査
- link: /tests/test_impact_analysis/go
  tag: ドキュメント
  text: Test Impact Analysis によるテストジョブの高速化
- link: /continuous_integration/troubleshooting/
  tag: ドキュメント
  text: CI Visibility のトラブルシューティング
title: Go テスト
type: multi-code-lang
---
## 互換性 {#compatibility}

サポートされているテストフレームワーク: 

- `testing` パッケージ
-  [Testify][3] スイート

`ddtest instrument` には Go 1.25 以降のツールチェーンが必要で、Linux、macOS、Windows で実行されます。プロジェクトの `go.mod` ファイルでは Go 1.21 以降を指定できます。プロジェクトが `github.com/DataDog/dd-trace-go/v2` に依存している場合は、v2.10.0 以降を使用します。

<div class="alert alert-info">Bazel を使用して Go テストを実行する場合は、Datadog の <a href="/tests/setup/bazel/go/">Go テスト用の Bazel ルール</a>を使用します。</div>

## レポート方法の設定 {#configuring-reporting-method}

テスト結果を Datadog にレポートするには、`ddtest instrument` が結果を送信する方法を設定します: 

{{< tabs >}}

{{% tab "CI(継続的インテグレーション) プロバイダーによる自動インスツルメンテーションのサポート" %}}
{{% ci-autoinstrumentation %}}
{{% /tab %}}

{{% tab "クラウド CI プロバイダー" %}}
{{% ci-agentless %}}
{{% /tab %}}

{{% tab "オンプレミス CI プロバイダー" %}}
{{% ci-agent %}}
{{% /tab %}}

{{< /tabs >}}

## ddtest のインストール {#installing-ddtest}

`ddtest` は Datadog のコマンドラインツールです。`ddtest instrument` コマンドは、プロジェクトに依存関係を追加したり、ソースコードや `go.mod` ファイルを変更したりせずに、コンパイル時に Go テストに Test Optimization を追加します。

[最新リリース][1]から `ddtest` をインストールします: 

```bash
curl -fsSL https://github.com/DataDog/ddtest/releases/latest/download/install.sh | bash
```

PowerShell で以下を実行します: 

```powershell
irm https://github.com/DataDog/ddtest/releases/latest/download/install.ps1 | iex
```

インストールスクリプトは実行ファイルを `~/.local/bin` に配置し、リリースの `SHA256SUMS` ファイルと照合します。このディレクトリを `PATH` に追加します。GitHub Actions では、スクリプトが後続のステップで使用できるようにこのディレクトリを追加します。

CI でリリースを固定するには、`--version` を渡します: 

```bash
curl -fsSL https://github.com/DataDog/ddtest/releases/latest/download/install.sh | bash -s -- --version v1.14.0
```

## テストのインスツルメンテーション {#instrumenting-tests}

`ddtest instrument` を設定するには、テストプロセスを開始する前に以下の環境変数を設定します。並列テストランナーの場合は、すべてのワーカーが継承できるように親プロセスに設定します。

`DD_SERVICE`(オプション)
:  テスト対象のサービスまたはライブラリの名前。<br/>
**デフォルト**: リポジトリ名

`DD_ENV` (オプション)
:  テストを実行する環境の名前。<br/>
**デフォルト**: `(empty)`<br/>
**例**: `local`、`ci`

`DD_CIVISIBILITY_AGENTLESS_ENABLED=true` (エージェントレスモードでは必須)
:  エージェントレスモードを有効にして、テスト結果を Datadog に直接送信します。<br/>
**デフォルト**: `false`

`DD_API_KEY` (エージェントレスモードでは必須)
: テスト結果のアップロードの認証に使用する Datadog API(アプリケーションプログラミングインターフェース) キー。この変数はエージェントレスモードを有効にしません。<br/>
**デフォルト**: `(empty)`

`DD_SITE` (エージェントレスモードではオプション)
: テスト結果のアップロード先となる [Datadog サイト][2]。US1 以外のサイトを使用する場合は、この設定を行います。<br/>
**デフォルト**: `datadoghq.com`

`DD_TRACE_AGENT_URL` (Datadog Agent を使用する場合のみ)
: トレース収集用の Datadog Agent の URL。形式は `http://hostname:port` です。<br/>
**デフォルト**: `http://localhost:8126`

`DD_TEST_SESSION_NAME` (オプション)
: `unit-tests`、`integration-tests`、`smoke-tests`などのテストグループを識別します。<br/>
**デフォルト**: CI ジョブ名とテストコマンド。CI ジョブ名を取得できない場合は、テストコマンド。<br/>
**例**: `unit-tests`、`integration-tests`、`smoke-tests`

テスト対象の Go モジュールから、`go test` コマンドの前に `ddtest instrument` を追加します: 

```bash
ddtest instrument go test -race ./...
```

このコマンドは、`go test` の出力、終了ステータス、テストキャッシュを保持します。Go テストキャッシュから結果を取得したパッケージは、テストをレポートしません。実行のたびにすべてのテストをレポートするには、`-count=1` を追加します: 

```bash
ddtest instrument go test -count=1 ./...
```

その他のオプションについては、[`ddtest instrument` のドキュメント][4]を参照します。

### テストラッパー {#test-wrappers}

gotestsum でテストを実行する場合は、gotestsum コマンドの前に `ddtest instrument` を追加します: 

```bash
ddtest instrument gotestsum --format testname -- ./...
ddtest instrument go tool gotestsum -- ./...
```

`go test` を実行するほかのコマンド(`make` やスクリプトなど)では、`--go-shim` オプションを使用します: 

```bash
ddtest instrument --go-shim make test
```

`--go-shim` を使用する場合、`PATH` 上で見つかった `go` コマンドのみがテスト結果をレポートします。`$GOROOT/bin/go` をフルパスで実行するか、独自の `PATH` を設定するスクリプトは、Test Optimization なしで `go test` を実行します。

### Orchestrion からの移行 {#migrating-from-orchestrion}

`orchestrion go test` でテストを実行する場合は、コマンドを `ddtest instrument go test` に置き換えます。Orchestrion を Test Optimization のためだけに使用している場合は、`orchestrion.tool.go` ファイルを削除し、`go.mod` から Orchestrion への依存関係を削除することもできます。

テスト対象のアプリケーションのトレースにも Orchestrion を使用している場合は、まず `github.com/DataDog/dd-trace-go/v2` を v2.10.0 以降にアップグレードします。Orchestrion を維持し、コマンドの前に `ddtest instrument` を追加します: 

```bash
ddtest instrument orchestrion go test ./...
```

`ddtest instrument` がテストをレポートし、Orchestrion がアプリケーションをインスツルメントします。デフォルトでは、テスト中に作成された `dd-trace-go` スパンはテストのトレースに加わり、Test Optimization にのみ送信されます。APM(アプリケーションパフォーマンスモニタリング) にも送信するには、`DD_CIVISIBILITY_APM_SPANS_ENABLED=true` を設定します。

## 既知の制限事項{#known-limitations}

- テストファイルを直接指定する `go test` コマンド(`go test foo_test.go` など)は、インスツルメンテーションなしで実行され、警告を表示します。
- Go 標準ライブラリのテストはサポートされていません。

[1]: https://github.com/DataDog/ddtest/releases/latest
[2]: /ja/getting_started/site/
[3]: https://github.com/stretchr/testify
[4]: https://github.com/DataDog/ddtest/tree/main/ddto#readme

## 詳細情報{#further-reading}
{{< partial name="whats-next/whats-next.html" >}}
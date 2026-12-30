---
disable_toc: false
private: true
title: Agent 6 構成ファイル
---
## Agent のメイン構成ファイル {#agent-main-configuration-file}

Agent チェックおよびインテグレーション用の構成ファイルは `conf.d` ディレクトリに格納されています。

Agent v6 構成ファイルでは、Checks でも YAML 構成ファイルを使用するため、複雑な構成をより適切にサポートし、一貫した構成体験を提供するために **YAML** を使用します。そのため、`datadog.conf`（v5）は廃止され、`datadog.yaml`（v6）が採用されています。

`conf.d` ディレクトリの場所はオペレーティングシステムによって異なります。

| プラットフォーム                             | コマンド                              |
|:-------------------------------------|:-------------------------------------|
| Linux                                | `/etc/datadog-agent/datadog.yaml`    |
| macOS                                | `~/.datadog-agent/datadog.yaml`      |
| Windows                              | `%ProgramData%\Datadog\datadog.yaml` |

## Agent 構成ディレクトリ {#agent-configuration-directory}

Datadog Agent の以前のリリースでは、構成ファイルは `/dd-agent/conf.d/` に保存されていました。6.0 リリース以降、構成ファイルは `conf.d` ディレクトリに保存されます。ディレクトリの場所はオペレーティングシステムによって異なります。

| プラットフォーム                             | コマンド                        |
|:-------------------------------------|:-------------------------------|
| Linux                                | `/etc/datadog-agent/conf.d/`   |
| CentOS                               | `/etc/datadog-agent/conf.d/`   |
| Debian                               | `/etc/datadog-agent/conf.d/`   |
| Fedora                               | `/etc/datadog-agent/conf.d/`   |
| macOS                                | `~/.datadog-agent/conf.d/`     |
| RedHat                               | `/etc/datadog-agent/conf.d/`   |
| Source                               | `/etc/datadog-agent/conf.d/`   |
| Suse                                 | `/etc/datadog-agent/conf.d/`   |
| Ubuntu                               | `/etc/datadog-agent/conf.d/`   |
| Windows                              | `%ProgramData%\Datadog\conf.d` |

### チェック構成ファイル {#check-configuration-files}

各 Agent チェック構成ファイルの例は、対応する `<CHECK_NAME>.d/` フォルダー内の `conf.yaml.example` ファイルにあります。このファイルの名前を `conf.yaml` に変更して、関連するチェックを有効にします。**注**: Agent は、`/etc/datadog-agent/conf.d/<CHECK_NAME>.d/` フォルダー内の有効な YAML ファイルを読み込みます。これにより、複雑な構成を複数のファイルに分割できます。たとえば、`http_check` の構成は次のようになります:

```text
/etc/datadog-agent/conf.d/http_check.d/
├── backend.yaml
└── frontend.yaml
```

特別なケースは、`.default` がサフィックスの YAML ファイルです。これらのファイルはデフォルトで Agent によって読み込まれ、常に有効化される基本的なチェック (CPU、メモリ、稼働時間など) を定義するために使用されます。そのチェックに対して別の構成が見つかった場合は無視されるため、そのまま無視して構いません。デフォルトのチェックの 1 つを無効にしたい場合は、そのファイルを削除してください。これらのチェックを構成するには、`conf.yaml.example` をベースとして使用する必要があります。

Autodiscovery テンプレートファイルは、`auto_conf.yaml` ファイルとして構成フォルダーに保存されます。たとえば、Redis チェックの場合、`redisdb.d/` 内の構成は次のようになります。

```text
/etc/datadog-agent/conf.d/redisdb.d/
├── auto_conf.yaml
└── conf.yaml.example
```

ログ収集の場合、Agent は同じログソースを指す複数の YAML ファイルを受け入れず、重複したログが Datadog に送信されるのを防ぎます。同じログソースを指す YAML ファイルが複数ある場合、Agent はアルファベット順にファイルを処理し、最初のファイルを使用します。

後方互換性を維持するため、Agent は引き続き `/etc/dd-agent/conf.d/<CHECK_NAME>.yaml` という形式の構成ファイルを読み込みますが、新しいレイアウトへの移行を強く推奨します。

## JMX 構成ファイル {#jmx-configuration-file}

JMX Agent チェックには、構成フォルダーに追加の `metrics.yaml` ファイルがあります。これは、Datadog Agent がデフォルトで収集するすべての Bean のリストです。そのため、[Docker ラベルや k8s アノテーション][2] を通じてチェックを設定する際に、すべての Bean を手動でリストアップする必要がありません。

[2]: /ja/agent/kubernetes/integrations/#configuration
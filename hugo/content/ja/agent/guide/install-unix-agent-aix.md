---
algolia:
  tags:
  - uninstall
  - uninstalling
description: IBM AIX システムで Datadog UNIX Agent をインストールおよび管理し、インフラストラクチャの監視とカスタムメトリクスの収集を行います。
further_reading:
- link: /agent/architecture/#agent-architecture
  tag: ドキュメント
  text: Agent のアーキテクチャの詳細
- link: /agent/configuration/network#configure-ports
  tag: ドキュメント
  text: インバウンドポートの設定
- link: https://www.datadoghq.com/blog/announcing-ibm-aix-agent/
  tag: ブログ
  text: Datadog UNIX Agent による AIX の監視
title: AIX 用 Datadog UNIX Agent
---
このページでは、レガシーの Datadog UNIX Agent について説明します。Datadog では、最新の機能と継続的なサポートを利用するため、[AIX 上の Agent 7][12] のインストールまたはそれへのアップグレードを推奨しています。Agent 7 がサポートする AIX のバージョンについては、[サポート対象プラットフォーム][5]を参照してください。

## 概要 {#overview}
[Datadog UNIX Agent][4] は IBM AIX (PowerPC 8+) にホストレベルの監視機能を提供し、システムメトリクスの可視化、Datadog の追加製品の有効化、オンプレミスで稼働するサービスのトラブルシューティングを可能にします。

UNIX Agent は、[DogStatsD][11] を使用したインフラストラクチャ監視とカスタムメトリクスをサポートしています。APM、Live Process Monitoring、Cloud Network Monitoring、Log Management などの他の製品は、UNIX Agent ではサポートされていません。サポートされている AIX バージョンの完全なリストについては、[サポート対象プラットフォーム][5]を参照してください。

このページでは、AIX 上での Datadog UNIX Agent のインストール、運用、削除の手順を説明します。

## インストール {#installation}

### 前提条件 {#prerequisites}
- 各ホストの root 権限 (または sudo)
- `.datadoghq.com` へのアウトバウンド HTTPS (443) 接続
- curl または ksh (AIX にデフォルトで付属)
- ホストで[サポート対象の AIX バージョン][5]が稼働していることを確認します

### エージェントのインストール {#install-the-agent}

AIX にエージェントをインストールするには、`<DATADOG_API_KEY>` を [Datadog API キー][8]に置き換えて、次のコマンドを実行します: 

```shell
DD_API_KEY=<DATADOG_API_KEY> DD_SITE="{{< region-param key="dd_site" >}}" ksh -c "$(curl -L https://raw.githubusercontent.com/DataDog/datadog-unix-agent/master/scripts/install_script.sh)"
```

### インストールログファイル {#installation-log-files}

エージェントのインストールログは `dd-aix-install.log` ファイルにあります。このログ記録を無効にするには、インストールコマンドから `-e dd-aix-install.log` パラメータを削除します。

## コマンド {#commands}

| 説明   | コマンド (root ユーザーとして)           |
|---------------|-----------------------------|
| エージェントの起動   | `startsrc -s datadog-agent` |
| エージェントの停止    | `stopsrc -s datadog-agent`  |
| エージェントサービスのステータス | `lssrc -s datadog-agent`|
| エージェントのステータスページ | `datadog-agent status`      |
| フレアの送信 | `datadog-agent flare` |
| すべてのコマンドを表示 | `datadog-agent --help`  |


## エージェントの設定 {#configure-the-agent}

[Datadog エージェント設定ファイル][7]は `/etc/datadog-agent/datadog.yaml` にあります。この YAML ファイルには、Datadog にデータを送信する際に使用する、以下のようなホスト共通の接続情報が記載されています。
- `api_key`: 組織の [Datadog API キー][8]
- `site`: 対象の Datadog リージョン ([Datadog サイト][1]を参照)
- `proxy`: アウトバウンドトラフィック用の HTTP/HTTPS プロキシエンドポイント ([Datadog Agent プロキシ設定][9]を参照)
- デフォルトのタグ、ログレベル、Datadog の設定

`/etc/datadog-agent/datadog.yaml.example` にある詳細なコメント付きのリファレンスファイルには、比較やコピー＆ペーストに利用できるすべてのオプションが記載されています。

または、利用可能なすべての設定オプションについては、[datadog.yaml.example ファイル][10]を参照してください。


### インテグレーションファイル {#integration-files}

インテグレーションの設定ファイルは `/etc/datadog-agent/conf.d/` にあります。
各インテグレーションには独自のサブディレクトリ `<INTEGRATION>.d/` があり、以下が含まれています。
- `conf.yaml`: インテグレーションがメトリクスとログを収集する方法を制御するアクティブな設定
- `conf.yaml.example`: サポートされているキーとデフォルト値を示すサンプル


## 利用可能なインテグレーション {#available-integrations}

すぐに使えるインテグレーション
: `cpu`
: `filesystem`
: `iostat`
: `load`
: `memory`
: `uptime`
: `disk`
: `network`

その他のインテグレーション
: `process`
: `lparstats`
: `ibm_was` (WebSphere Application Server)


**注:** メトリクスのカバレッジは、UNIX、Linux、Windows、macOS のインテグレーションとは異なる場合があります。


## エージェントの稼働時間の監視 {#monitor-agent-uptime}

メトリクス `datadog.agent.running` を使用して、エージェントの稼働時間を監視できます。エージェントが Datadog にデータを送信している場合、このメトリクスは値 `1` を出力します。

## エージェントのアンインストール {#uninstall-the-agent}

インストール済みのエージェントを削除するには、次の `installp` コマンドを実行します: 

{{< code-block lang="shell" >}}
installp -e dd-aix-uninstall.log -uv datadog-unix-agent
{{< /code-block >}}

**注:** エージェントのアンインストールログは、`dd-aix-uninstall.log` ファイルにあります。このログ出力を無効にするには、アンインストールコマンドから `-e` パラメータを削除します。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/getting_started/site/#access-the-datadog-site
[4]: https://github.com/DataDog/datadog-unix-agent/blob/master/README.md
[5]: /ja/agent/supported_platforms/?tab=aix
[7]: /ja/agent/configuration/agent-configuration-files/#agent-main-configuration-file
[8]: https://app.datadoghq.com/organization-settings/api-keys
[9]: /ja/agent/configuration/proxy/
[10]: https://github.com/DataDog/datadog-unix-agent/blob/master/docs/datadog.yaml.example
[11]: /ja/extend/dogstatsd/?tab=hostagent
[12]: /ja/agent/supported_platforms/aix/
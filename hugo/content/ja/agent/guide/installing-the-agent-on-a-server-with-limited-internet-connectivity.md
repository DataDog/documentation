---
algolia:
  tags:
  - airgap
  - airgapped
  - air gap
  - air gapped
  - air-gap
  - air-gapped
aliases:
- /ja/agent/faq/how-do-i-install-the-agent-on-a-server-with-limited-internet-connectivity/
description: プロキシ設定やオフラインパッケージなどの代替手段を使用して、インターネットアクセスが制限されているサーバーに Datadog Agent
  をインストールしてください。
further_reading:
- link: /agent/
  tag: ドキュメント
  text: Datadog Agentの詳細
- link: /agent/configuration/proxy/
  tag: ドキュメント
  text: プロキシの詳細
title: インターネット接続が制限されているサーバーへの Agent のインストール
---
[Agentインストール手順][1]で提供されている1行のインストールコマンドは、正常に機能するためにいくつかの異なるエンドポイントへのアウトバウンドHTTPSアクセスを必要とします。そのため、インターネットアクセスが制限されているサーバーでは機能しない可能性があります。具体的には、以下の通りです。

* Debian/Ubuntuシステムへのインストールの場合：
  * https://keys.datadoghq.com - Datadog公開署名鍵の保存場所。
  * https://apt.datadoghq.com - Datadog APTパッケージリポジトリ。
* RedHatおよびSUSEベースのシステムへのインストールの場合：
  * https://keys.datadoghq.com - Datadog公開署名鍵の保存場所。
  * https://yum.datadoghq.com - Datadog RPMパッケージリポジトリ。
* AIXシステムへのインストールの場合：
  * https://dd-agent-aix.s3.amazonaws.com - Datadog AIX package repository.

インターネットへの直接アクセスがないサーバーの場合、Agentをプロキシ経由でルーティングするように設定できます。[Agentプロキシ設定][2]を参照してください。アウトバウンドのインターネット接続が制限されているサーバーの場合、サーバーのOSに対応するパッケージを使用してAgentをインストールできます。[Agentインストール手順][1]には、1行のインストールコマンドの下にステップバイステップの手順が記載されています。

ターゲットシステムからパッケージリポジトリへの直接アクセスがブロックされている場合は、別のサーバーを使用してリポジトリからパッケージをダウンロードし、ターゲットシステムに転送してローカルインストールを行ってください。

Agent 6用のRPMパッケージは[https://yum.datadoghq.com/stable/6/][3]で、Agent 7用は[https://yum.datadoghq.com/stable/7/][4]で入手可能です。また、DEBパッケージは[https://apt.datadoghq.com/pool/d/da/][5]で入手可能です。

**注**：このパッケージには、Agentおよびチェック（インテグレーションが有効かどうかにかかわらず）を実行するために必要なすべてのリソースがバンドルされています。必須要件としては、Python 2.7以降とsysstatが必要です。その他の依存関係は、有効にするチェックに応じて必須となります。

AIXシステムの場合、Agent 7はBFFパッケージとして配布されており、[https://dd-agent-aix.s3.amazonaws.com/stable/][8]から入手できます（例：`datadog-agent-7-latest.aix.ppc64.bff`）。BFFパッケージには、組み込みのPythonランタイム、OpenSSL、およびその他の依存関係がバンドルされているため、ターゲットホスト上でシステムPythonや追加のライブラリは必要ありません。

パッケージをターゲットシステムに転送したら、適切なパッケージマネージャーコマンドを使用してローカルにインストールできます。yumの場合、コマンドは以下のパターンに従います。

```bash
sudo yum localinstall datadog-agent-<AGENT_VERSION>-1.<CPU_ARCHITECTURE>.rpm
```

Debianベースのディストリビューションで現在のディレクトリにあるdebファイルをインストールするには：

```bash
sudo apt install ./datadog-agent_<AGENT_VERSION>-1_amd64.deb
```

AIXで現在のディレクトリにあるBFFファイルをインストールするには：

```bash
sudo installp -acXYd datadog-agent-7-latest.aix.ppc64.bff datadog-agent
```

インストールが完了したら、`datadog.yaml.example`をコピーして`datadog.yaml`ファイルを追加します。次に、組織の[API キー][6]を使用して`datadog.yaml`を更新します。これは、単一のコマンドで実行できます。

```bash
sudo sh -c "sed 's/api_key:.*/api_key: <YOUR_DATADOG_API_KEY>/' /etc/datadog-agent/datadog.yaml.example > /etc/datadog-agent/datadog.yaml"
```

その後、お使いのシステムに適したコマンドを使用して[Agentを起動][7]します。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/account/settings/agent/latest
[2]: /ja/agent/configuration/proxy
[3]: https://yum.datadoghq.com/stable/6
[4]: https://yum.datadoghq.com/stable/7
[5]: https://apt.datadoghq.com/pool/d/da
[6]: https://app.datadoghq.com/organization-settings/api-keys
[7]: /ja/agent/configuration/agent-commands/#start-the-agent
[8]: https://dd-agent-aix.s3.amazonaws.com/stable/
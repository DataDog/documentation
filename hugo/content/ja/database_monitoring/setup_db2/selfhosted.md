---
description: セルフホスト型 IBM Db2 向けの Database Monitoring をインストールして設定します。
further_reading:
- link: /integrations/ibm-db2/
  tag: ドキュメント
  text: IBM Db2 インテグレーション
- link: /database_monitoring/
  tag: ドキュメント
  text: Database Monitoring
- link: /database_monitoring/guide/database_identifier/
  tag: ドキュメント
  text: データベース識別子の指定
title: セルフホスト型 IBM Db2 向け Database Monitoring のセットアップ
---
<div class="alert alert-info">
この機能はプレビュー版であり、Datadog Agent v7.86 以降が必要です。Datadog Database Monitoring for IBM Db2 のプレビューに参加するお客様には、プレビュー期間中の利用について <strong>料金は請求されません</strong>。アクセスをリクエストするには、Datadogアカウントチームにお問い合わせください。
</div>

Datadog Database Monitoring (DBM) for IBM Db2 は、データベースインスタンスのメタデータ、クエリのパフォーマンスメトリクス、難読化された SQL を収集し、データベースのパフォーマンス調査に役立ちます。

このガイドは、Amazon EC2 などのクラウド仮想マシン上で実行されるデータベースを含む、セルフホスト型 Db2 データベースを対象としています。

## 始める前に {#before-you-begin}

サポートされている IBM Db2 のバージョン
: 11.1、11.5、および12.1。

サポートされている Agent のバージョン
: 7.86以降。Agent には `ibm_db` Python ドライバーがバンドルされていません。[ステップ 3](#step-3-install-the-agent-and-the-ibm_db-driver)で説明されている手順に従ってドライバーをインストールします。

サポートされているプラットフォーム
: IBM Db2 for Linux, UNIX, and Windows (Db2 LUW)。

ネットワークアクセス
: Agent が各 Db2 サーバーの直接アドレスにある Db2 サービスポート(デフォルトでは `50000`)に接続できるようにします。[Datadog][23] へのアウトバウンド HTTPS 接続を許可します。Amazon EC2 では、Agent ホストから Db2 サーバーへの接続を許可するようにセキュリティグループと VPC ルーティングを設定します。

## 収集されるデータ{#data-collected}

Database Monitoring は、IBM Db2 から以下のデータを収集します。

**データベースインスタンス**
: データベースのバージョン、ホスト名、ポートを含み、5 分ごとに収集されるインスタンス情報。カスタムタグは、フィルタリングとグループ化をサポートしています。

**クエリメトリクス**
: 正規化されたクエリの集計パフォーマンスメトリクスで、デフォルトでは 10 秒ごとに Db2 パッケージキャッシュから収集されます。メトリクスには、実行回数、実行時間、CPU 時間、読み取り行数、返された行数、ロック待機回数、ロック待機時間が含まれます。

**完全なクエリテキスト**
: クエリシグネチャによってクエリメトリクスに関連付けられた難読化済みの SQL テキスト。

## セットアップ{#setup}

### ステップ 1: モニタリングの有効化{#step-1-enable-monitoring}

Db2 インスタンス管理者として、IBM Db2 インテグレーションの [モニタリング有効化手順][1] で説明されているモニタースイッチを有効にします。

高可用性災害復旧(HADR)のスタンバイを含む各サーバーの各監視対象データベースで、アクティビティメトリクスとリクエストメトリクスの設定を確認します。`<DB_NAME>` を、監視するデータベースの名前に置き換えます: 

```shell
db2 get db cfg for <DB_NAME> | grep -i MON_
```

`MON_ACT_METRICS` と `MON_REQ_METRICS` は `BASE` または `EXTENDED` である必要があります。Db2 のデフォルトは `BASE` です。いずれかの設定が `NONE` の場合は、管理者としてデータベースに接続し、`BASE` に設定します: 

```shell
db2 connect to <DB_NAME>
db2 UPDATE DB CFG FOR <DB_NAME> USING <PARAMETER> BASE
```

この接続により、構成の更新をオンラインで有効にできます。クエリメトリクスはアクティビティメトリクスを通じて記録されるコーディネーター実行数に依存するため、`MON_ACT_METRICS` を有効にする必要があります。

詳細については、IBM の [UPDATE DATABASE CONFIGURATION コマンド][2]、[アクティビティメトリクスパラメーター][3]、[リクエストメトリクスパラメーター][4] を参照します。

### ステップ 2: Datadog ユーザーの作成とアクセス権の付与{#step-2-create-the-datadog-user-and-grant-access}

Db2 が使用するオペレーティングシステムまたは認証プロバイダーに専用の `datadog` ユーザーを作成します。監視する各データベースに `ACCESSCTRL` または `SECADM` 権限を持つユーザーとして接続し、監視機能へのアクセス権を付与します: 

```sql
GRANT CONNECT ON DATABASE TO USER datadog;
GRANT EXECUTE ON FUNCTION SYSPROC.MON_GET_INSTANCE TO USER datadog;
GRANT EXECUTE ON FUNCTION SYSPROC.MON_GET_DATABASE TO USER datadog;
GRANT EXECUTE ON FUNCTION SYSPROC.MON_GET_BUFFERPOOL TO USER datadog;
GRANT EXECUTE ON FUNCTION SYSPROC.MON_GET_TABLESPACE TO USER datadog;
GRANT EXECUTE ON FUNCTION SYSPROC.MON_GET_TRANSACTION_LOG TO USER datadog;
GRANT EXECUTE ON FUNCTION SYSPROC.MON_GET_PKG_CACHE_STMT TO USER datadog;
```

これらの権限には、テーブルへの読み取りアクセス権は含まれません。詳細については、[データベースの権限][5]を参照してください。

#### パスワードの安全な保管{#securely-store-your-password}

{{% dbm-secret %}}

### ステップ 3: Agent と `ibm_db` ドライバーのインストール{#step-3-install-the-agent-and-the-ibm-db-driver}

Agent を Db2 サーバー上、または各データベースサーバーの直接アドレスにネットワーク経由でアクセスできる別のホストにインストールします。ホストにインストールされた Agent は、Docker または Kubernetes で実行される Db2 も監視できます。

Agent のデプロイ方法を選択します: 

{{< tabs >}}
{{% tab "ホスト" %}}

1. [Datadog Agent をインストール][6] し、バージョン 7.86 以降を使用します。
2. Linux では、Agent に組み込まれた Python パッケージインストーラーを使用して IBM ドライバーをインストールします: 

   ```shell
   sudo -Hu dd-agent /opt/datadog-agent/embedded/bin/pip install ibm_db==3.2.6
   ```

   コンパイラとライブラリの要件については、[依存関係][7]を参照してください。ネットワークが制限されている場合は、[`ibm_db` クライアントライブラリをオフラインでインストールする][8] を参照します。

   Windows の場合は、IBM Db2 インテグレーションの [Windows ドライバーのインストール手順][13] に従います。

[6]: /ja/agent/
[7]: /ja/integrations/ibm-db2/#dependencies
[8]: /ja/integrations/ibm-db2/#installing-ibm_db-client-library-offline
[13]: /ja/integrations/ibm-db2/#windows

{{% /tab %}}
{{% tab "Docker" %}}

ホストのオペレーティングシステム向けの手順に従って Docker をインストールします。Amazon Linux の場合は、Docker グループのメンバーシップ変更を適用するための再接続も含め、[AWS Docker インストール手順][24] に従います。

Agent コンテナイメージには `ibm_db` ドライバーは含まれていません。ドライバーを含むカスタムイメージをビルドします。

```dockerfile
FROM registry.datadoghq.com/agent:<AGENT_VERSION>
RUN /opt/datadog-agent/embedded/bin/pip install ibm_db==3.2.6
```

`<AGENT_VERSION>` を `7.86.0` 以降に置き換えます。Dockerfileを保存し、同じディレクトリからイメージをビルドします。

```shell
docker build -t dd-agent-db2:<AGENT_VERSION> .
```

`ibm_db` をインストールすると IBM CLI ドライバーがダウンロードされるため、イメージのビルドには IBM へのネットワークアクセスが必要です。ネットワークアクセスが制限されている環境については、[`ibm_db` クライアントライブラリをオフラインでインストールする][8] を参照します。

[ステップ 4](#step-4-configure-the-agent) の共通のチェックとドライバーの設定に進み、その後 [Agent コンテナを実行](#run-the-agent-in-docker)します。その他の Docker Agent オプションについては、[Docker Agent のドキュメント][21] を参照します。マウントした設定ファイルの代わりにコンテナラベルでチェックを設定するには、[Docker Autodiscovery の手順][9] に従い、インテグレーション名として `ibm_db2` を指定します。

[8]: /ja/integrations/ibm-db2/#installing-ibm_db-client-library-offline
[9]: /ja/containers/docker/integrations/
[21]: /ja/containers/docker/
[24]: https://docs.aws.amazon.com/AmazonECS/latest/developerguide/create-container-image.html#create-container-image-install-docker

{{% /tab %}}
{{% tab "Kubernetes" %}}

**Docker** タブにある Dockerfile を使用してカスタム Agent イメージをビルドし、クラスターからアクセスできるレジストリにプッシュします。このイメージを使用するように [Kubernetes Agent][22] を設定します。

インテグレーションの設定については、[Kubernetes Autodiscovery][12]または[クラスターチェックの手順][11]に従ってください。インテグレーション名として `ibm_db2` を指定し、[ステップ 4](#step-4-configure-the-agent) に示されているデータベース接続設定を使用します。

チェックを実行する Agent 上で [シークレットバックエンド][10] をセットアップします。クラスターチェックの場合、チェックを実行するのは Cluster Checks Runner であり、カスタムイメージと [自動クライアントリルート(ACR)設定](#disable-automatic-client-reroute) も必要です。

[10]: /ja/agent/configuration/secrets-management/
[11]: /ja/containers/cluster_agent/clusterchecks/
[12]: /ja/containers/kubernetes/integrations/
[22]: /ja/containers/kubernetes/

{{% /tab %}}
{{< /tabs >}}

### ステップ 4: Agent の設定{#step-4-configure-the-agent}

Linux ホストまたは [Docker Agent](#run-the-agent-in-docker) の場合は、この設定を Agent ホストの `/etc/datadog-agent/conf.d/ibm_db2.d/conf.yaml` に保存します。ディレクトリが存在しない場合は作成します。その他のホストプラットフォームについては、[Agent 設定ディレクトリ][20] を参照します。Kubernetes の場合は、ステップ 3 で選択した設定方法を使用してインスタンス設定を適用します。

各サーバーの各データベースに対して、チェックインスタンスを 1 つ設定します。データベースモニタリングには `host` と `port` が必要です。この例では、アドレスがそれぞれ異なる固定アドレスを持つ 2 台のサーバー上にある、同じ名前のデータベースを監視します:

```yaml
init_config: {}
instances:
  - dbm: true
    host: db2-a.example.com
    port: 50000
    db: <DB_NAME>
    username: datadog
    password: "ENC[datadog_user_database_password]"
    service: <SERVICE>
    database_identifier:
      template: "$resolved_hostname:$port"
    tags:
      - env:<ENV>

  - dbm: true
    host: db2-b.example.com
    port: 50000
    db: <DB_NAME>
    username: datadog
    password: "ENC[datadog_user_database_password]"
    service: <SERVICE>
    database_identifier:
      template: "$resolved_hostname:$port"
    tags:
      - env:<ENV>
```

各サーバーでそれぞれ Agent を実行する場合は、そのサーバーのエントリだけを各サーバーの構成に含めます。追加のデータベースごとにエントリを追加します。

- 各サーバーの直接アドレスを使用します。仮想 IP (インターネットプロトコル)、ロードバランサー、またはフェイルオーバー DNS (ドメインネームシステム) 名は使用しないでください。[固定サーバーへの接続][14]を参照してください。
- Agent の IBM ドライバーの ACR (自動クライアントリルート) を無効にします。[自動クライアントリルートの無効化](#disable-automatic-client-reroute)を参照してください。
- プライマリとスタンバイの役割が切り替わっても、各サーバーの識別子を変えないでください。サーバー間でクラスター識別子を共有しないでください。[HADR設定][16]を参照してください。
- 同じサーバー上の同じデータベースからデータを収集するために、2つのエージェントや重複するチェックインスタンスを設定しないでください。

#### 自動クライアントリルートを無効にする {#disable-automatic-client-reroute}

HADR (高可用性災害時リカバリー) のテイクオーバー後も各コレクターが設定されたサーバーに接続し続けられるよう、Agent の IBM ドライバーの自動クライアントリルートを無効にします。直接アドレスを指定するだけでは、ドライバーが別のサーバーへ再ルーティングされるのを防ぐことはできません。再ルーティングを行うと、2つのサーバーのワークロードが1つの識別子の下に混在します。

1. Agent のドライバー用に `db2dsdriver.cfg` ファイルを作成します(例: `/etc/datadog-agent/db2dsdriver.cfg`)。構成された各データベース、ホスト、ポートに対して、`enableAcr`と`enableAlternateServerListFirstConnect`の両方を`false`に設定します。完全な例については、[自動クライアントリルートの無効化][15]を参照してください。
2. Agent サービスの環境で `DB2DSDRIVER_CFG_PATH` 環境変数をファイルの絶対パスに設定します。シェルで変数を設定しても、Agent サービスには影響しません。
   - **Linux (systemd)**: `sudo systemctl edit datadog-agent`を実行し、以下を追加します。

     ```ini
     [Service]
     Environment="DB2DSDRIVER_CFG_PATH=/etc/datadog-agent/db2dsdriver.cfg"
     ```

   - **Windows**: `HKEY_LOCAL_MACHINE\SYSTEM\CurrentControlSet\Services\datadogagent`レジストリキーの`Environment`複数文字列値に`DB2DSDRIVER_CFG_PATH=<PATH>`を追加します。
   - **コンテナ**: `db2dsdriver.cfg`をイメージにコピーするか、コンテナにマウントします。`DB2DSDRIVER_CFG_PATH`をコンテナ内のファイルの絶対パスに設定します。

これらの設定は、アプリケーションのドライバー構成ではなく、Agent のドライバー構成に適用します。

ホストにインストールされた Agent の場合は、チェック、ドライバー、シークレットバックエンドを構成した後、[Agent を再起動][17]します。Kubernetes の場合は、チェックを実行する Agent に更新した構成を適用します。

#### Docker での Agent の実行{#run-the-agent-in-docker}

チェック構成と`db2dsdriver.cfg`を準備した後、次のコマンドを実行します。`<DATADOG_API_KEY>`をDatadog APIキーに、`<DATADOG_SITE>`をお使いの {{< region-param key=dd_site code="true" >}}、`<AGENT_VERSION>`をステップ3でビルドしたタグに置き換えます。

```shell
docker run -d --name dd-agent \
  --restart unless-stopped \
  --cgroupns host \
  --pid host \
  -e DD_API_KEY="<DATADOG_API_KEY>" \
  -e DD_SITE="<DATADOG_SITE>" \
  -e DB2DSDRIVER_CFG_PATH=/etc/datadog-agent/db2dsdriver.cfg \
  -v /var/run/docker.sock:/var/run/docker.sock:ro \
  -v /proc/:/host/proc/:ro \
  -v /sys/fs/cgroup/:/host/sys/fs/cgroup:ro \
  -v /etc/datadog-agent/conf.d/ibm_db2.d:/etc/datadog-agent/conf.d/ibm_db2.d:ro \
  -v /etc/datadog-agent/db2dsdriver.cfg:/etc/datadog-agent/db2dsdriver.cfg:ro \
  dd-agent-db2:<AGENT_VERSION>
```

このコマンドは、チェック構成とドライバー構成をコンテナにマウントし、Agent プロセスに `DB2DSDRIVER_CFG_PATH` を設定します。ホストのシェルや`datadog.yaml`の設定は、コンテナに自動的に反映されません。

`datadog` ユーザーのパスワードがプレーンテキストで公開されるのを防ぐため、Agent の[シークレット管理パッケージ][10]を使用し、`ENC[]` 構文でパスワードを宣言します。あるいは、[自動検出テンプレート変数のドキュメント][25]を参照し、パスワードを環境変数として指定します。

### ステップ 5: 検証{#step-5-validate}

チェックを実行する Agent のステータスコマンドを実行します:

{{< tabs >}}
{{% tab "ホスト" %}}

```shell
datadog-agent status
```

{{% /tab %}}
{{% tab "Docker" %}}

```shell
docker exec dd-agent agent status
```

{{% /tab %}}
{{% tab "Kubernetes" %}}

[Kubernetes Agent のステータス確認手順][26]に従ってください。クラスターチェックの場合は、Db2 チェックを実行する Cluster Checks Runner のステータスを確認します。

[26]: /ja/agent/configuration/agent-commands/#agent-information

{{% /tab %}}
{{< /tabs >}}

[**Checks**](チェック)の下で `ibm_db2` を探し、チェックにエラーがないことを確認します。Datadog で [**Database Monitoring > Databases**](データベースモニタリング > データベース)を開き、インスタンスを探します。[**Database Monitoring > Queries**](データベースモニタリング > クエリ)を開き、[**IBM Db2**]を選択してクエリメトリクスを表示します。

## データベース識別子のカスタマイズ{#customize-the-database-identifier}

`database_identifier.template` オプションは、DBM (Database Monitoring) でのインスタンスの表示方法を制御します。サーバーと、1 つのホスト上にある複数の Db2 インスタンスを区別するため、明示的に `$resolved_hostname:$port` に設定します。テンプレート変数には、`$resolved_hostname`、`$host`、`$port`、および`$env`などの設定済みタグキーが含まれます。

`host: db2-a.example.com`、`port: 50000`、およびタグ`env:production`の場合：

| テンプレート| 結果|
| -------- | ------ |
| `$resolved_hostname:$port` | `db2-a.example.com:50000` |
| `$env-$resolved_hostname:$port` | `production-db2-a.example.com:50000` |

HADR ペアの両方のメンバーを含め、異なるサーバーには異なる識別子を使用します。[データベース識別子の指定][18]を参照してください。

## 設定リファレンス{#configuration-reference}

すべての統合オプションについては、[サンプル設定][19]を参照してください。

### データベースモニタリング設定{#database-monitoring-settings}

| フィールド | 型 | デフォルト | 説明 |
| ----- | ---- | ------- | ----------- |
| `dbm` | ブール値 | `false` | データベースモニタリングを有効にします。クエリメトリクスおよびクエリ全文の収集に必要です。|

### データベース識別子 {#database-identifier}

| フィールド | 型 | デフォルト | 説明 |
| ----- | ---- | ------- | ----------- |
| `database_identifier.template` | 文字列 | `$resolved_hostname` | データベース識別子のテンプレート。`$resolved_hostname`、`$host`、`$port`、および設定済みのタグキーをサポートします。直接接続の場合は、明示的に `$resolved_hostname:$port` に設定します。|

### クエリメトリクス {#query-metrics}

| フィールド | 型 | デフォルト | 説明 |
| ----- | ---- | ------- | ----------- |
| `query_metrics.enabled` | ブール値 | `true` | クエリメトリクスとクエリ全文の収集を有効にします。`dbm: true`が必要です。|
| `query_metrics.collection_interval` | 数値 | `10` | クエリメトリクス収集の間隔（秒単位）。0より大きくする必要があります。|
| `query_metrics.query_timeout` | 整数 | `10` | 各カウンタースキャンまたはステートメントテキスト検索のタイムアウト（秒単位）。収集の合計時間を制限したり、他のコレクターに影響を与えたりすることはありません。0より大きくする必要があります。|

## 制限事項 {#limitations}

- クエリメトリクスは、累積パッケージキャッシュカウンター間の差分です。新しいキャッシュエントリでは、以降の実行がメトリクスに反映される前に、ベースラインが確立されます。収集と収集の間にパッケージキャッシュから追い出されたステートメントの実行は、収集されない場合があります。
- HADRスタンバイからクエリメトリクスを収集するには、スタンバイでの読み取りを有効にします。各サーバーは、それぞれのクエリワークロードを報告します。[高可用性災害時リカバリー (HADR)][16]を参照してください。

## 参考文献 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/integrations/ibm-db2/#enable-monitoring
[2]: https://www.ibm.com/docs/en/db2/12.1.x?topic=commands-update-database-configuration
[3]: https://www.ibm.com/docs/en/db2/12.1.x?topic=parameters-mon-act-metrics-monitoring-activity-metrics
[4]: https://www.ibm.com/docs/en/db2/12.1.x?topic=parameters-mon-req-metrics-monitoring-request-metrics
[5]: /ja/integrations/ibm-db2/#database-permissions
[10]: /ja/agent/configuration/secrets-management/
[14]: /ja/integrations/ibm-db2/#connect-to-a-fixed-server
[15]: /ja/integrations/ibm-db2/#disable-automatic-client-reroute
[16]: /ja/integrations/ibm-db2/#high-availability-disaster-recovery-hadr
[17]: /ja/agent/configuration/agent-commands/#restart-the-agent
[18]: /ja/database_monitoring/guide/database_identifier/
[19]: https://github.com/DataDog/integrations-core/blob/master/ibm_db2/datadog_checks/ibm_db2/data/conf.yaml.example
[20]: /ja/agent/configuration/agent-configuration-files/#agent-configuration-directory
[23]: /ja/agent/configuration/network/#destinations
[25]: /ja/containers/guide/template_variables/
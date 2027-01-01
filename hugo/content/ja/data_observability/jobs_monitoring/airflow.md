---
aliases:
- /ja/data_jobs/airflow
description: Data Observability の Jobs Monitoring を使用し、Kubernetes、Amazon MWAA などのプラットフォームで
  OpenLineage プロバイダーを介して Apache Airflow DAG のワークフローを監視します。
further_reading:
- link: https://www.datadoghq.com/blog/data-jobs-monitoring/
  tag: ブログ
  text: Data Jobs Monitoring によるデータ処理ワークロードのトラブルシューティングと最適化
- link: https://www.datadoghq.com/blog/data-observability-monitoring
  tag: ブログ
  text: Datadog によるデータライフサイクルの監視
- link: /data_jobs
  tag: ドキュメント
  text: 'Data Observability: Jobs Monitoring'
- link: /monitors/types/data_observability/
  tag: ドキュメント
  text: Data Observability Monitor
title: 'Apache Airflow 向け Data Observability: Jobs Monitoring を有効にする'
---
[Data Observability: Jobs Monitoring][1] は、Apache Airflow DAG によって実行されるワークフローのパフォーマンスと信頼性に関する可視性を提供します。

## セットアップ {#setup}

Airflow プラットフォームを選択し、セットアップ手順に従います。

{{< tabs >}}
{{% tab "Kubernetes" %}}
### 要件 {#requirements}

* [Apache Airflow 2.7][1] 以降 (Airflow 3 を含む)
* [apache-airflow-providers-openlineage][2]

### セットアップ {#setup-1}

開始するには、以下の手順に従います。

1. デプロイメントで使用されている Airflow のバージョンを確認します。例えば、Airflow のイメージタグ、Helm の値、デプロイメントマニフェスト、または Airflow UI に表示されるバージョンを確認します。

2. [OpenLineage プロバイダーのバージョンリファレンス](#openlineage-provider-version-reference)と[OpenLineage プロバイダーの変更履歴](https://airflow.apache.org/docs/apache-airflow-providers-openlineage/stable/changelog.html)を使用して、お使いの Airflow バージョンをサポートする最新のプロバイダーリリースを確認します。

3. `openlineage`プロバイダーを**Airflow スケジューラーと Airflow ワーカーの両方**にインストールするには、`requirements.txt`ファイル、または Airflow の依存関係を管理している場所でプロバイダーのバージョンを固定します: 

    ```text
    apache-airflow-providers-openlineage==<PROVIDER_VERSION>
    ```

   デプロイメントで制約を使用している場合は、Airflow 制約ファイルの `apache-airflow-providers-openlineage` を同じバージョンに設定します。また、そのプロバイダーリリースで必要なすべての OpenLineage 依存関係を、[OpenLineage プロバイダーのバージョンリファレンス](#openlineage-provider-version-reference)に記載されている最小バージョンに更新します。

4. `openlineage`プロバイダーを設定します。以下の設定オプションから 1 つを選択して環境変数を設定し、Airflow スケジューラーと Airflow ワーカーを実行するポッドで使用できるようにします: 

   **オプション 1: Datadog Transport (推奨)**

   **要件**: `apache-airflow-providers-openlineage` バージョン 2.7.3 以降、および `openlineage-python` バージョン 1.37.0 以降が必要です。

   ```shell
   export DD_API_KEY=<DD_API_KEY>
   export DD_SITE=<DD_SITE>
   export OPENLINEAGE__TRANSPORT__TYPE=datadog
   # OPENLINEAGE_NAMESPACE sets the 'env' tag value in Datadog. You can hardcode this to a different value
   export OPENLINEAGE_NAMESPACE=${AIRFLOW_ENV_NAME}
   ```
   * `<DD_API_KEY>`を有効な [Datadog API キー][4] に置き換えます。
   * `<DD_SITE>`を Datadog サイトに置き換えます (例: {{< region-param key="dd_site" code="true" >}}).

   **オプション 2: コンポジットトランスポート**

   **要件**: `apache-airflow-providers-openlineage` バージョン 1.11.0 以降、および `openlineage-python` バージョン 1.37.0 以降が必要です。

   OpenLineage を他のシステムですでに使用しており、Datadog も送信先に加えたい場合は、このオプションを使用します。コンポジットトランスポートは、設定されたすべてのトランスポートにイベントを送信します。

   例えば、HTTP トランスポートを使用して他のシステムにイベントを送信している場合: 

   ```shell
   # Your existing HTTP transport configuration
   export OPENLINEAGE__TRANSPORT__TYPE=composite
   export OPENLINEAGE__TRANSPORT__TRANSPORTS__EXISTING__TYPE=http
   export OPENLINEAGE__TRANSPORT__TRANSPORTS__EXISTING__URL=<YOUR_EXISTING_URL>
   export OPENLINEAGE__TRANSPORT__TRANSPORTS__EXISTING__AUTH__TYPE=api_key
   export OPENLINEAGE__TRANSPORT__TRANSPORTS__EXISTING__AUTH__API_KEY=<YOUR_EXISTING_API_KEY>

   # Add Datadog as an additional transport
   export DD_API_KEY=<DD_API_KEY>
   export DD_SITE=<DD_SITE>
   export OPENLINEAGE__TRANSPORT__TRANSPORTS__DATADOG__TYPE=datadog
   # OPENLINEAGE_NAMESPACE sets the 'env' tag value in Datadog. You can hardcode this to a different value
   export OPENLINEAGE_NAMESPACE=${AIRFLOW_ENV_NAME}
   ```
   * `<DD_API_KEY>`を有効な [Datadog API キー][4] に置き換えます。
   * `<DD_SITE>`を Datadog サイトに置き換えます (例: {{< region-param key="dd_site" code="true" >}}).
   * `<YOUR_EXISTING_URL>`と`<YOUR_EXISTING_API_KEY>`を、既存の OpenLineage トランスポート設定に置き換えます。

   この例では、OpenLineage イベントは既存のシステムと Datadog の両方に送信されます。各トランスポートに一意の名前 (上記の例の `EXISTING` や `DATADOG` など) を付けることで、複数のトランスポートを設定できます。

   **オプション 3: シンプルな設定**

   このオプションは URL ベースの設定を使用し、OpenLineage プロバイダーのすべてのバージョンで動作します: 

   ```shell
   export OPENLINEAGE_URL=<DD_DATA_OBSERVABILITY_INTAKE>
   export OPENLINEAGE_API_KEY=<DD_API_KEY>
   # OPENLINEAGE_NAMESPACE sets the 'env' tag value in Datadog. You can hardcode this to a different value
   export OPENLINEAGE_NAMESPACE=${AIRFLOW_ENV_NAME}
   ```
   * `<DD_DATA_OBSERVABILITY_INTAKE>`を`https://data-obs-intake.`に置き換えます{{< region-param key="dd_site" code="true" >}}.
   * `<DD_API_KEY>`を有効な [Datadog API キー][4] に置き換えます。

   * **Airflow v2.7 または v2.8**を使用している場合は、前述の環境変数に加えて、これら 2 つの環境変数も追加します。これは、`apache-airflow-providers-openlineage` v1.7 で修正された OpenLineage の設定上の問題に対処するもので、Airflow v2.7 と v2.8 ではそれ以前のバージョンが使用されます。
      ```shell
      #!/bin/sh
      # Required for Airflow v2.7 & v2.8 only
      export AIRFLOW__OPENLINEAGE__CONFIG_PATH=""
      export AIRFLOW__OPENLINEAGE__DISABLED_FOR_OPERATORS=""
      ```

   `openlineage`プロバイダーでサポートされているその他の設定については、公式ドキュメント [configuration-openlineage][3] を確認します。

5. Airflow ポッドの更新をトリガーし、完了するまで待機します。

6. オプションとして、Data Observability: Jobs Monitoring でタスクログと DAG の実行を関連付けるためのログ収集を設定します。ログを関連付けるには、ログディレクトリが[デフォルトのログファイル名形式][5]に従っている必要があります。

   **注:** ログを関連付けるには、Airflow タスクのコンテキスト属性 (DAG ID、run ID、task ID、試行回数) を Datadog のタスクログに構造化ファセットとして挿入します。[Airflow タスクコンテキストをログに挿入する][11] を参照します。

   `PATH_TO_AIRFLOW_LOGS`の値は標準的なデプロイメントでは`$AIRFLOW_HOME/logs`ですが、カスタマイズされている場合は異なる可能性があります。ポッドに次のアノテーションを追加します。
   ```yaml
   ad.datadoghq.com/base.logs: '[{"type": "file", "path": "PATH_TO_AIRFLOW_LOGS/*/*/*/*.log", "source": "airflow"}]'
   ```

   `"source": "airflow"`を追加すると、[Airflowインテグレーション][7]のログパイプラインで、ログの関連付けに必要な属性を抽出できるようになります。

   これらのファイルパスは、Agentコンテナからの相対パスです。Agent がログファイルにアクセスできるように、ログファイルを含むディレクトリをアプリケーションコンテナと Agent コンテナの両方にマウントします。詳細については、[コンテナのローカルログファイルからログを収集する][9] を参照します。

   **注**: ログ収集には、Datadog Agent が Kubernetes クラスターに既にインストールされている必要があります。まだインストールしていない場合は、[Kubernetes インストールドキュメント][8] を参照します。

   Kubernetes でログ収集を設定するその他の方法については、[Kubernetes およびインテグレーション設定セクション][6] を参照します。


[1]: https://github.com/apache/airflow/releases/tag/2.7.0
[2]: https://airflow.apache.org/docs/apache-airflow-providers-openlineage/stable/index.html
[3]: https://airflow.apache.org/docs/apache-airflow-providers-openlineage/stable/configurations-ref.html#configuration-openlineage
[4]: https://docs.datadoghq.com/ja/account_management/api-app-keys/#api-keys
[5]: https://airflow.apache.org/docs/apache-airflow/2.9.3/configurations-ref.html#log-filename-template
[6]: /ja/containers/kubernetes/integrations/?tab=annotations#configuration
[7]: /ja/integrations/airflow/?tab=containerized
[8]: /ja/containers/kubernetes/installation/?tab=datadogoperator#installation
[9]: /ja/containers/kubernetes/log/?tab=datadogoperator#from-a-container-local-log-file
[11]: /ja/data_observability/jobs_monitoring/airflow_log_context/

### 検証 {#validation}

Datadog で [Data Observability: Jobs Monitoring][2] ページを表示し、セットアップ後に Airflow のジョブ実行リストを確認します。

### トラブルシューティング {#troubleshooting}

OpenLineage クライアントとその子モジュール用に以前設定した他の環境変数とともに、`OPENLINEAGE_CLIENT_LOGGING`を`DEBUG`に設定します。これは、`openlineage`プロバイダーの設定中にトラブルシューティングを行う際に役立ちます。

OpenLineage セットアップの自動チェックを実行するには、[OpenLineage 検証 DAG を使用した Airflow セットアップのトラブルシューティング][10] を参照します。

[10]: /ja/data_observability/jobs_monitoring/airflow_troubleshooting_dag/

{{% /tab %}}

{{% tab "Amazon MWAA" %}}
### 要件 {#requirements-1}

* [Apache Airflow 2.7.0][1] 以降 (Airflow 3 を含む)
* [apache-airflow-providers-openlineage][2]

### セットアップ {#setup-2}

<div class="alert alert-info"><strong>Airflow 2.7.2、2.8.1、または 2.9.2 を使用している場合</strong>: これらのバージョンの Apache Airflow 制約ファイルでは、古い <code>apache-airflow-providers-openlineage</code> バージョンに固定されています。これらのバージョンには、Data Observability の利用に支障をきたす可能性がある既知の問題が含まれています。修正を含むプロバイダーバージョンにアップグレードするには、<a href="/data_observability/jobs_monitoring/airflow_mwaa_upgrade/">Amazon MWAA 上の Airflow 2.7.2、2.8.1、および 2.9.2 で OpenLineage プロバイダーをアップグレードする</a>を参照します。</div>

開始するには、以下の手順に従います。

1. Amazon MWAA の Airflow バージョンを確認し、そのバージョンと互換性のある最新の OpenLineage プロバイダーリリースを選択します。

   環境で Airflow 2.7.2、2.8.1、または 2.9.2 を実行している場合は、[MWAA アップグレードガイド][11]に従って、トランスポートを構成する前に OpenLineage プロバイダーと関連する依存関係の制約を更新します。その他の Amazon MWAA バージョンについては、[OpenLineage プロバイダーのバージョンリファレンス](#openlineage-provider-version-reference)を使用します。

1. `requirements.txt`ファイルにプロバイダーを追加します: 

    ```text
    apache-airflow-providers-openlineage
    ```

1. `openlineage`プロバイダーを構成します。最も簡単な方法は、[Amazon MWAA スタートアップスクリプト][3]で次の環境変数を設定することです: 

   ```shell
   #!/bin/sh
   export OPENLINEAGE_URL=<DD_DATA_OBSERVABILITY_INTAKE>
   export OPENLINEAGE_API_KEY=<DD_API_KEY>
   # AIRFLOW__OPENLINEAGE__NAMESPACE sets the 'env' tag value in Datadog. ${AIRFLOW_ENV_NAME} is your MWAA environment name. You can hardcode this to a different value
   export AIRFLOW__OPENLINEAGE__NAMESPACE=${AIRFLOW_ENV_NAME}
   ```

   * `<DD_DATA_OBSERVABILITY_INTAKE>`を `https://data-obs-intake.` に完全に置き換えます{{< region-param key="dd_site" code="true" >}}.
   * `<DD_API_KEY>`を有効な [Datadog API キー][5]に完全に置き換えます。
   * スタートアップスクリプトで既に `AIRFLOW__OPENLINEAGE__NAMESPACE` が設定されている場合は、その値を保持します。名前空間は Datadog における各ジョブの識別情報の一部であるため、変更すると新しいジョブ履歴が開始されます。
   * スタートアップスクリプトで `AIRFLOW__OPENLINEAGE__TRANSPORT` を設定している場合、または環境の Airflow 構成オプションで `openlineage.transport` を設定している場合、そのトランスポート設定が `OPENLINEAGE_URL` および `OPENLINEAGE_API_KEY` よりも優先されます。これは、以前の OpenLineage セットアップの後に発生する可能性があります。MWAA は `openlineage.transport` を `AIRFLOW__OPENLINEAGE__TRANSPORT` としてエクスポートします。設定を削除するか、その URL と API キーをサイトの Datadog インテークおよび API キーに設定します。
   * **Airflow v2.7 または v2.8**を使用している場合は、これら 2 つの環境変数もスタートアップスクリプトに追加します。Airflow v2.7 および v2.8 では以前のバージョンが使用されるため、これは `apache-airflow-providers-openlineage` v1.7 で修正された OpenLineage の構成上の問題に対処します。
      ```shell
      #!/bin/sh
      # Required for Airflow v2.7 & v2.8 only
      export AIRFLOW__OPENLINEAGE__CONFIG_PATH=""
      export AIRFLOW__OPENLINEAGE__DISABLED_FOR_OPERATORS=""
      ```

   `openlineage`プロバイダーのその他のサポート対象の構成については、公式ドキュメント [configuration-openlineage][4] を確認します。

   `requirements.txt`に `--constraint` 行がない場合、MWAA は (2.8.1 を除き) Airflow バージョン用の Apache Airflow 制約ファイルを適用します。バージョンを固定していないプロバイダーには、そのファイルで固定されたバージョンがインストールされるため、`requirements.txt` で新しいバージョンのプロバイダーを指定するだけでは、そのバージョンをインストールできません。新しいリリースを使用するには、[MWAA アップグレードガイド][11]の制約パターンに従います。

1. 更新した `requirements.txt` と [Amazon MWAA スタートアップスクリプト][3]を、Amazon MWAA 環境用に構成された Amazon S3 バケットにアップロードします。次に、Amazon MWAA コンソールで環境を編集し、`requirements.txt` とスタートアップスクリプトの新しいオブジェクトバージョンを選択します。環境にまだスタートアップスクリプトがない場合は、まずその S3 パスを設定します。変更を保存します。環境の更新には通常 20〜30 分かかります。

1. 必要に応じて、Jobs Monitoring でタスクログと DAG の実行を関連付けるためのログ収集を設定します: 
   1. Amazon MWAA が[ログを CloudWatch に送信する][9]ように構成します。
   2. [ログを Datadog に送信します][10]。

[1]: https://github.com/apache/airflow/releases/tag/2.7.0
[2]: https://airflow.apache.org/docs/apache-airflow-providers-openlineage/stable/index.html
[3]: https://docs.aws.amazon.com/mwaa/latest/userguide/using-startup-script.html
[4]: https://airflow.apache.org/docs/apache-airflow-providers-openlineage/stable/configurations-ref.html#configuration-openlineage
[5]: https://docs.datadoghq.com/ja/account_management/api-app-keys/#api-keys
[6]: https://docs.aws.amazon.com/mwaa/latest/userguide/mwaa-create-role.html
[7]: https://app.datadoghq.com/data-jobs/
[8]: https://openlineage.io/docs/integrations/airflow/
[9]: https://docs.aws.amazon.com/mwaa/latest/userguide/monitoring-airflow.html#monitoring-airflow-enable
[10]: /ja/integrations/amazon_web_services/?tab=roledelegation#log-collection
[11]: /ja/data_observability/jobs_monitoring/airflow_mwaa_upgrade/

### 検証 {#validation-1}

環境の更新が完了したら、DAG の実行をトリガーします。Datadog で [[Data Observability: Jobs Monitoring][7]] ページを表示し、Airflow ジョブの実行一覧を確認します。実行には `env:<NAMESPACE>` というタグが付けられ、スタートアップスクリプトで `AIRFLOW__OPENLINEAGE__NAMESPACE` を別の値に設定していない限り、その値は MWAA 環境名です。

### トラブルシューティング{#troubleshooting-1}

Amazon MWAA 環境用に構成された実行ロールに、`requirements.txt` および [Amazon MWAA スタートアップスクリプト][3]に対する適切な権限があることを確認します。これは、独自の実行ロールを管理しており、それらのサポートファイルを初めて追加する場合に必要です。必要に応じて、詳細は公式ガイドの [Amazon MWAA execution role][6] を参照します。

DAG は実行されるが、Datadog にジョブの実行が表示されない場合: 

* **`requirements.txt` がインストールされていることを確認します。**MWAA は、pip が `requirements.txt` のインストールに失敗した場合でも環境の更新を成功として報告し、そこに記載されたパッケージも一切インストールしません。CloudWatch で、環境のワーカー (またはスケジューラー) ロググループ内の `requirements_install_*` ログストリームを開き、pip の `ResolutionImpossible` エラーなどの `ERROR` 行を検索します。原因と修正方法については、MWAA アップグレードガイドの[トラブルシューティング][13]を参照します。
* **インテーク URL と API キーを確認します。**`OPENLINEAGE_URL` が誤った Datadog サイトを指しているか、API キーが無効な場合、インテークは `401` エラーでイベントを拒否します。OpenLineage リスナーはデフォルトのログレベルではこれを記録せず、DAG の実行は成功したままになります。`OPENLINEAGE_URL` が `https://data-obs-intake.` であり、{{< region-param key="dd_site" code="true" >}} API キーがそのサイトの Datadog 組織に属していることを確認します。
* **`AIRFLOW__OPENLINEAGE__TRANSPORT` 変数があるか確認します。**スタートアップスクリプトでこの変数を設定している場合、または環境の Airflow 構成オプションで `openlineage.transport` を設定している場合、そのトランスポート設定が `OPENLINEAGE_URL` および `OPENLINEAGE_API_KEY` よりも優先されます。

OpenLineage クライアントとその子モジュールについては、[Amazon MWAA スタートアップスクリプト][3]で `OPENLINEAGE_CLIENT_LOGGING` を `DEBUG` に設定します。これは、`openlineage` プロバイダーの構成中にトラブルシューティングを行う際に役立ちます。

OpenLineage セットアップの自動チェックを実行するには、[OpenLineage 検証 DAG による Airflow セットアップのトラブルシューティング][12]を参照します。

[12]: /ja/data_observability/jobs_monitoring/airflow_troubleshooting_dag/
[13]: /ja/data_observability/jobs_monitoring/airflow_mwaa_upgrade/#troubleshooting

{{% /tab %}}

{{% tab "Astronomer" %}}

<div class="alert alert-danger">
Astro を利用している Astronomer のユーザー向けに、<a href=https://www.astronomer.io/docs/learn/airflow-openlineage#lineage-on-astro>Astro は Airflow OpenLineage プロバイダーを使用するリネージ機能を提供します</a>。Data Observability: Jobs Monitoring は同じ OpenLineage プロバイダーに依存し、<a href=https://openlineage.io/docs/client/python#composite>Composite</a> トランスポートを使用して別のトランスポートを追加します。
</div>

### 要件 {#requirements-2}

* [Astro Runtime 12.1.0+][1]
* [`apache-airflow-providers-openlineage` 1.11.0+][2]
* [`openlineage-python` 1.23.0+][8]

### セットアップ {#setup-3}

1. Astro Runtime に `apache-airflow-providers-openlineage` 1.11.0 以降および `openlineage-python` 1.23.0 以降が含まれていることを確認します。デプロイメントイメージで Airflow の依存関係を管理している場合は、トランスポートを設定する前に Dockerfile で互換性のあるバージョンを固定します。

2. OpenLineage プロバイダーをセットアップするには、以下の環境変数を定義します。

    ```shell
    OPENLINEAGE__TRANSPORT__TYPE=composite
    OPENLINEAGE__TRANSPORT__TRANSPORTS__DATADOG__TYPE=http
    OPENLINEAGE__TRANSPORT__TRANSPORTS__DATADOG__URL=<DD_DATA_OBSERVABILITY_INTAKE>
    OPENLINEAGE__TRANSPORT__TRANSPORTS__DATADOG__AUTH__TYPE=api_key
    OPENLINEAGE__TRANSPORT__TRANSPORTS__DATADOG__AUTH__API_KEY=<DD_API_KEY>
    OPENLINEAGE__TRANSPORT__TRANSPORTS__DATADOG__COMPRESSION=gzip
    ```

    * Replace `<DD_DATA_OBSERVABILITY_INTAKE>` with `https://data-obs-intake.`{{< region-param key="dd_site" code="true" >}}.
    * `<DD_API_KEY>` を有効な [Datadog API キー][7]に置き換えます。

    **Optional:**
    * Set `AIRFLOW__OPENLINEAGE__NAMESPACE` with a unique name for the `env` tag on all DAGs in the Airflow deployment. This allows Datadog to logically separate this deployment's jobs from those of other Airflow deployments.
    * Set `OPENLINEAGE_CLIENT_LOGGING` to `DEBUG` for the OpenLineage client and its child modules to log at a `DEBUG` logging level. This can be useful for troubleshooting during the configuration of an OpenLineage provider.

    You can configure these variables in your Astronomer deployment using either of the following methods:

    - [From the Astro UI][5]: Navigate to your deployment settings and add the environment variables directly.
    - [In the Dockerfile][11]: Define the environment variables in your `Dockerfile` to ensure they are included during the build process.

    See the [Astronomer official guide][10] for managing environment variables for a deployment. See Apache Airflow's [OpenLineage Configuration Reference][6] for other supported configurations of the OpenLineage provider.

3. デプロイメントの更新をトリガーし、完了するまで待ちます。

[1]: https://www.astronomer.io/docs/astro/runtime-release-notes#astro-runtime-1210
[2]: https://airflow.apache.org/docs/apache-airflow-providers-openlineage/stable/index.html
[3]: https://www.astronomer.io/docs/astro/runtime-provider-reference
[4]: https://www.astronomer.io/docs/astro/cli/develop-project
[5]: https://www.astronomer.io/docs/astro/manage-env-vars#using-the-astro-ui
[6]: https://airflow.apache.org/docs/apache-airflow-providers-openlineage/stable/configurations-ref.html#configuration-openlineage
[7]: https://docs.datadoghq.com/ja/account_management/api-app-keys/#api-keys
[8]: https://github.com/OpenLineage/OpenLineage/releases/tag/1.23.0
[9]: https://www.astronomer.io/docs/astro/runtime-provider-reference#astro-runtime-1210
[10]: https://www.astronomer.io/docs/astro/environment-variables/#management-options
[11]: https://www.astronomer.io/docs/astro/manage-env-vars#using-your-dockerfile

### 検証 {#validation-2}

セットアップ後に Datadog で [[Data Observability: Jobs Monitoring][2]] ページを表示すると、Airflow ジョブの実行一覧を確認できます。


### トラブルシューティング {#troubleshooting-2}
OpenLineage の環境変数が Astronomer デプロイメントに正しく設定されていることを確認します。

**注**: `.env` ファイルを使用して環境変数を追加しても、変数はローカルの Airflow 環境にのみ適用されるため機能しません。

OpenLineage セットアップの自動チェックを実行するには、[OpenLineage 検証 DAG による Airflow セットアップのトラブルシューティング][12]を参照します。

[12]: /ja/data_observability/jobs_monitoring/airflow_troubleshooting_dag/

{{% /tab %}}
{{% tab "Google Cloud Composer" %}}
<div class="alert alert-danger">
Airflow 向けの Data Observability: Jobs Monitoring は、現時点では <a href=https://cloud.google.com/composer/docs/composer-2/lineage-integration>Dataplex</a> のデータリネージと互換性がありません。Data Observability: Jobs Monitoring 用に OpenLineage をセットアップすると、既存の Dataplex トランスポート設定が上書きされます。
</div>

### 要件 {#requirements-3}

* [Cloud Composer 2][1]以降
* [apache-airflow-providers-openlineage][2]

### セットアップ {#setup-4}

開始するには、以下の手順に従います。

1. Cloud Composer 環境の Airflow バージョンと OpenLineage プロバイダーのバージョンを確認します。プロバイダーのバージョンを変更する必要がある場合は、環境パッケージを変更する前に、Google Cloud Composer のパッケージ管理ガイダンスと [OpenLineage プロバイダーのバージョンリファレンス](#openlineage-provider-version-reference)を確認します。

2. [{{< ui >}}Advanced Configuration{{< /ui >}}] タブの [{{< ui >}}Airflow configuration override{{< /ui >}}] で [{{< ui >}}Add Airflow configuration override{{< /ui >}}] をクリックし、以下を設定します: 

   - [Section 1](セクション 1) に `openlineage` と入力します。
   - [Key 1](キー 1) に `disabled` と入力します。
   - OpenLineage を有効にするため、[Value 1](値 1) に `False` と入力します。

   - [Section 2](セクション 2) に `openlineage` と入力します。
   - [Key 2](キー 2) に `transport` と入力します。
   - [Value 2](値 2) に以下を入力します: 

     ```text
     {
      "type": "http",
      "url": "<DD_DATA_OBSERVABILITY_INTAKE>",
      "auth": {
         "type": "api_key",
         "api_key": "<DD_API_KEY>"
      }
     }
     ```

   * `<DD_DATA_OBSERVABILITY_INTAKE>` を完全に `https://data-obs-intake.` に置き換えます{{< region-param key="dd_site" code="true" >}}.
   * `<DD_API_KEY>` を有効な [Datadog API キー][5] に完全に置き換えます。

**オプション:** Datadog の `env` タグの値を設定するには、OpenLineage 名前空間を設定します: 
   - [Section 3](セクション 3) に `openlineage` と入力します。
   - [Key 3](キー 3) に `namespace` と入力します。
   - [Value 3](値 3) に Composer 環境の値 (prod、dev、staging、test など) を入力します。
   
**注:** [Dataplex][6] が有効な場合、名前空間はデフォルトで Composer 環境名に設定されています。ここで OpenLineage 名前空間を手動で設定すると、必要に応じてこのデフォルト値を上書きできます。

Google Cloud Composer における `openlineage` プロバイダーのその他のサポート対象の構成については、[Airflow][4] および [Composer][3] の公式ドキュメントを確認します。

[1]: https://cloud.google.com/composer/docs/composer-versioning-overview
[2]: https://airflow.apache.org/docs/apache-airflow-providers-openlineage/stable/index.html
[3]: https://cloud.google.com/composer/docs/airflow-configurations
[4]: https://airflow.apache.org/docs/apache-airflow-providers-openlineage/stable/configurations-ref.html#configuration-openlineage
[5]: https://docs.datadoghq.com/ja/account_management/api-app-keys/#api-keys
[6]: https://cloud.google.com/composer/docs/composer-2/lineage-integration
[7]: https://app.datadoghq.com/data-jobs/

### 検証{#validation-3}

Datadog で [Data Observability: Jobs Monitoring][7] ページを表示し、セットアップ後の Airflow ジョブ実行の一覧を確認します。

### トラブルシューティング{#troubleshooting-3}

OpenLineage クライアントとその子モジュールについて、Composer ページの [{{< ui >}}Environment variables{{< /ui >}}] タブで `OPENLINEAGE_CLIENT_LOGGING` を `DEBUG` に設定します。これは、`openlineage`プロバイダーを構成する際のトラブルシューティングに役立ちます。

OpenLineage 設定の自動チェックを実行するには、[Troubleshoot Airflow Setup with the OpenLineage Validation DAG][8] を参照します。

[8]: /ja/data_observability/jobs_monitoring/airflow_troubleshooting_dag/

{{% /tab %}}
{{< /tabs >}}

## 既知の問題{#known-issues}

Airflow 2.x では、DAG 実行やタスクを手動で失敗としてマークしても、Data Observability: Jobs Monitoring でのそのステータスは更新されません。影響を受ける実行では、スパンの継続時間や継続時間のメトリクスが不正確になる可能性があります。

## OpenLineage プロバイダーのバージョンリファレンス{#openlineage-provider-version-reference}

Data Observability: Jobs Monitoring は、Apache Airflow OpenLineage プロバイダーを使用して Airflow DAG とタスクのイベントを出力します。最適な利用のため、Datadog は使用中の Airflow バージョンと互換性のある最新の OpenLineage プロバイダーバージョンを推奨します。

**Airflow 2.11 以降 (Airflow 3 を含む)**
: **推奨プロバイダーバージョン**: `2.20.3`
: **必要な依存関係の最低バージョン**:
: - `apache-airflow-providers-common-sql>=1.32.0`
: - `apache-airflow-providers-common-compat>=1.15.0`
: - `openlineage-integration-common>=1.47.0`
: - `openlineage-python>=1.47.0`
: - `openlineage-integration-common>=1.52.0`
: - `openlineage-python>=1.52.0`
: **注記**: これは最新のプロバイダーリリースです。プロバイダー `2.20.3` には Python 3.11 以降が必要です。プロバイダー `2.9.0` 以降には Airflow 2.11 以降が必要です。

**Airflow 2.10.x**
: **推奨プロバイダーバージョン**: `2.8.0`
: **必要な依存関係の最低バージョン**:
: - `apache-airflow-providers-common-sql>=1.20.0`
: - `apache-airflow-providers-common-compat>=1.8.0`
: - `openlineage-integration-common>=1.38.0`
: - `openlineage-python>=1.38.0`
: **注記**: これは Airflow 2.10 と互換性のある最新のプロバイダーリリースです。プロバイダー `2.9.0` 以降には Airflow 2.11 以降が必要です。

**Airflow 2.9.x**
: **推奨プロバイダーバージョン**: `2.2.0`
: **必要な依存関係の最低バージョン**:
: - `apache-airflow-providers-common-sql>=1.20.0`
: - `apache-airflow-providers-common-compat>=1.4.0`
: - `openlineage-integration-common>=1.31.0`
: - `openlineage-python>=1.31.0`
: **注記**: これは Airflow 2.9 と互換性のある最新のプロバイダーリリースです。プロバイダー `2.3.0` 以降には Airflow 2.10 以降が必要です。

**Airflow 2.8.x**
: **推奨プロバイダーバージョン**: `1.14.0`
: **必要な依存関係の最低バージョン**:
: - `apache-airflow-providers-common-sql>=1.20.0`
: - `apache-airflow-providers-common-compat>=1.2.1`
: - `openlineage-integration-common>=1.24.2`
: - `openlineage-python>=1.24.2`
: **注記**: これは Airflow 2.8 と互換性のある最新のプロバイダーリリースです。プロバイダー `2.0.0` 以降には Airflow 2.9 以降が必要です。

**Airflow 2.7.x**
: **推奨プロバイダーバージョン**: `1.10.0`
: **必要な依存関係の最低バージョン**:
: - `apache-airflow-providers-common-sql>=1.6.0`
: - `openlineage-integration-common>=1.16.0`
: - `openlineage-python>=1.16.0`
: **注記**: これは Airflow 2.7 と互換性のある最新のプロバイダーリリースです。プロバイダー `1.11.0` 以降には Airflow 2.8 以降が必要です。Airflow 2.7 および 2.8 の場合は、セットアップ手順に示された追加の設定変数を追加します。Amazon MWAA 2.7.2 を使用している場合は、Datadog がパッチを適用した wheel について MWAA アップグレードガイドを参照します。

プロバイダーのリリースによってサポート対象の Airflow の最小バージョンが変更されたり、必須の依存関係の制約が追加されたりする可能性があるため、アップグレード前に [OpenLineage プロバイダーの変更履歴](https://airflow.apache.org/docs/apache-airflow-providers-openlineage/stable/changelog.html)を確認します。

## 高度な設定{#advanced-configuration}

### dbt ジョブを Airflow タスクにリンクする{#link-your-dbt-jobs-with-airflow-tasks}

<div class="alert alert-info">以下で使用する <code>lineage_root_*</code> マクロには、 <code>apache-airflow-providers-openlineage</code> 2.3.0 以降が必要です。古いプロバイダーバージョン (たとえば Airflow 2.9.2 とプロバイダー 2.2.0) については、<a href="#backport-openlineage-lineage-macros-for-older-provider-versions">古いプロバイダーバージョン向けの OpenLineage リネージマクロのバックポート</a>を参照します。</div>

[OpenLineage dbt インテグレーション][6]を使用して、dbt テレメトリを対応する Airflow タスクに接続すると、Airflow で実行されている dbt ジョブを監視できます。

Airflow タスクと dbt ジョブのリンクを確認するには、以下の手順に従います:

1. `openlineage-dbt` をインストールします。仮想環境で dbt をセットアップするには、[Amazon MWAA での dbt の使用][7]を参照します。

```shell
pip3 install openlineage-dbt>=1.39.0
```

2. dbt の呼び出しを `dbt-ol` (dbt 用の OpenLineage ラッパー)に変更します。

また、--consume-structured-logs フラグを追加すると、コマンドの実行中に dbt ジョブを表示できます。

```bash
dbt-ol run --consume-structured-logs --project-dir=$TEMP_DIR --profiles-dir=$PROFILES_DIR
```

3. DAG ファイルで、dbt プロセスを実行する Airflow タスクに OpenLineage の親およびルート親の環境変数を設定し、dbt ジョブが Datadog 内の直接の親タスクと最上位の DAG 実行の両方にリンクされるようにします:

```python
dbt_run = BashOperator(
    task_id="dbt_run",
    dag=dag,
    bash_command=f"dbt-ol run --consume-structured-logs --project-dir=$TEMP_DIR --profiles-dir=$PROFILES_DIR",
    append_env=True,
    env={
        "OPENLINEAGE_PARENT_JOB_NAMESPACE": "{{ lineage_job_namespace() }}",
        "OPENLINEAGE_PARENT_JOB_NAME": "{{ lineage_job_name(task_instance) }}",
        "OPENLINEAGE_PARENT_RUN_ID": "{{ lineage_run_id(task_instance) }}",
        "OPENLINEAGE_ROOT_PARENT_JOB_NAMESPACE": "{{ lineage_root_job_namespace(task_instance) }}",
        "OPENLINEAGE_ROOT_PARENT_JOB_NAME": "{{ lineage_root_job_name(task_instance) }}",
        "OPENLINEAGE_ROOT_PARENT_RUN_ID": "{{ lineage_root_run_id(task_instance) }}",
    },
)
```

### Spark ジョブと Airflow タスクのリンク {#link-your-spark-jobs-with-airflow-tasks}

<div class="alert alert-info">これらの <code>lineage_root_*</code> マクロには <code>apache-airflow-providers-openlineage</code> 2.3.0以降が必要です。古いプロバイダーバージョン(例: Airflow 2.9.2 とプロバイダー 2.2.0)については、<a href="#backport-openlineage-lineage-macros-for-older-provider-versions">古いプロバイダーバージョン向けの OpenLineage リネージマクロのバックポート</a>を参照します。</div>

OpenLineage インテグレーションにより、Airflow の親ジョブ情報(名前空間、ジョブ名、実行 ID)を Spark アプリケーションのプロパティに自動的に注入できます。これにより、Airflow タスクと Spark ジョブの間に親子関係が作成され、両方のシステムのトラブルシューティングを 1 か所で行えるようになります。

**注**: この機能には `apache-airflow-providers-openlineage` バージョン 2.1.0 以降が必要です(Airflow 2.9 以降でサポート)。

1. **オペレーターの互換性を確認**: [Apache Airflow OpenLineage ドキュメント][8]を参照し、使用する Spark オペレーターがサポートされていることを確認します。この機能は、SparkSubmitOperator や LivyOperator などの特定のオペレーターでのみ動作します。

2. [Data Observability: Jobs Monitoring][2]を通じて Spark ジョブが監視されていることを確認します。

3. 以下の設定を行い、親ジョブ情報の自動注入を有効にします:

```shell
AIRFLOW__OPENLINEAGE__SPARK_INJECT_PARENT_JOB_INFO=true
```

これにより、サポートされているすべての Spark オペレーターに親ジョブのプロパティが自動的に注入されます。特定のオペレーターで無効にするには、そのオペレーターに `openlineage_inject_parent_job_info=False` を設定します。

#### サポートされていないオペレーターへの親ジョブ情報の手動注入 {#manually-inject-parent-job-information-for-unsupported-operators}

自動注入をサポートしていないオペレーター(例: AWS CLI を実行して Amazon EMR Serverless ジョブを開始する `BashOperator`)では、[OpenLineage Airflow リネージマクロ][4]を使用して、親およびルート親の識別子を Spark 構成プロパティとして渡します:

```python
from datetime import datetime

from airflow import DAG
from airflow.operators.bash import BashOperator

with DAG(
    dag_id="emr_serverless_with_openlineage_parent",
    start_date=datetime(2026, 1, 1),
    schedule_interval=None,
    catchup=False,
) as dag:

    submit = BashOperator(
        task_id="start_emr_serverless_job",
        bash_command=r"""
set -euo pipefail

aws emr-serverless start-job-run \
  --application-id <APPLICATION_ID> \
  --execution-role-arn <EXECUTION_ROLE_ARN> \
  --name <JOB_NAME> \
  --region <AWS_REGION> \
  --mode STREAMING \
  --job-driver '{"sparkSubmit": {
    "entryPoint": "<JAR_URL>",
    "entryPointArguments": ["--config-key", "<CONFIG_KEY>", "--stage", "<STAGE>"],
    "sparkSubmitParameters": "\
--conf spark.app.name=<APP_NAME> \
--conf spark.openlineage.parentJobNamespace={{ lineage_job_namespace() }} \
--conf spark.openlineage.parentJobName={{ lineage_job_name(task_instance) }} \
--conf spark.openlineage.parentRunId={{ lineage_run_id(task_instance) }} \
--conf spark.openlineage.rootParentJobNamespace={{ lineage_root_job_namespace(task_instance) }} \
--conf spark.openlineage.rootParentJobName={{ lineage_root_job_name(task_instance) }} \
--conf spark.openlineage.rootParentRunId={{ lineage_root_run_id(task_instance) }}\
"
  }}'
""",
    )
```

### Databricks ジョブと Airflow タスクのリンク {#link-your-databricks-jobs-with-airflow-tasks}

Databricks プロバイダーは、Airflow の親ジョブ情報を Databricks ジョブ実行に注入し、各 Databricks ジョブ実行を、それを開始した Airflow タスクにリンクできます。これは `DatabricksSubmitRunOperator` と `DatabricksRunNowOperator` の両方で機能します。

**要件**: 
- `apache-airflow-providers-databricks` 7.20.0 以降。バージョン 7.17.0 から 7.19.x では、`new_cluster` を作成する `DatabricksSubmitRunOperator` 実行のみをサポートします。
- Databricks ジョブは、[Data Observability: Jobs Monitoring][2]を通じて監視されます。

注入を有効にするには、Airflow 設定で以下を設定します:

```ini
[openlineage]
spark_inject_parent_job_info = True
```

または、同等の環境変数を設定します:

```shell
AIRFLOW__OPENLINEAGE__SPARK_INJECT_PARENT_JOB_INFO=true
```

単一のタスクで注入を有効にするか、タスクを注入対象から除外するには、オペレーターに `openlineage_inject_parent_job_info` を設定します:

```python
DatabricksRunNowOperator(
    task_id="run_databricks_job",
    job_id=<JOB_ID>,
    job_parameters={"env": "prod"},
    openlineage_inject_parent_job_info=True,
)
```

親ジョブ情報は、以下のように Databricks に渡されます:
- `DatabricksSubmitRunOperator`: 各 `new_cluster` の `spark_conf` 内の `spark.openlineage.parent*` および `spark.openlineage.rootParent*` プロパティとして、またノートブック、Python wheel、SQL、Run Job タスクの `OPENLINEAGE_CONTEXT` パラメータとして。Spark JAR、Spark Python、Spark Submit タスクは、`new_cluster` 上で実行される場合にのみリンクされます。
- `DatabricksRunNowOperator`: `OPENLINEAGE_CONTEXT` ジョブパラメータとして。ジョブでこのパラメータを宣言する必要はありません。

<div class="alert alert-info">いずれかの <code>spark.openlineage.parent*</code> プロパティをクラスターの <code>spark_conf</code>に手動で設定した場合、そのクラスターには Spark プロパティが注入されません。<code>DatabricksRunNowOperator</code> は、次のようなレガシーパラメータフィールドを使用する場合、注入をスキップします <code>notebook_params</code> または <code>jar_params</code>。パラメータは <code>job_parameters</code> instead.</div>

### 古いプロバイダーバージョン向けの OpenLineage リネージマクロのバックポート {#backport-openlineage-lineage-macros-for-older-provider-versions}

ルート親のリンク用に最上位の DAG 識別子を出力する `lineage_root_job_namespace`、`lineage_root_job_name`、`lineage_root_run_id` マクロは、`apache-airflow-providers-openlineage` 2.3.0 で追加されました。プロバイダーをアップグレードできない場合(例: Airflow 2.9.2 上の Amazon MWAA ではプロバイダー 2.2.0 に固定されます)、不足しているマクロを DAG に `user_defined_macros` として定義します:

```python
from __future__ import annotations

from datetime import datetime

from airflow import DAG
from airflow.operators.bash import BashOperator
from airflow.providers.openlineage import conf as ol_conf
from airflow.providers.openlineage.plugins.adapter import OpenLineageAdapter


def _logical_date(ti):
    return getattr(ti, "logical_date", None) or ti.execution_date


def _clear_number(ti) -> int:
    return ti.get_dagrun().clear_number


def _root_from_conf(ti, key):
    ol = (ti.get_dagrun().conf or {}).get("openlineage") or {}
    return ol.get(key) or None


def lineage_job_namespace():
    return ol_conf.namespace()


def lineage_job_name(ti):
    return f"{ti.dag_id}.{ti.task_id}"


def lineage_run_id(ti):
    return OpenLineageAdapter.build_task_instance_run_id(
        dag_id=ti.dag_id,
        task_id=ti.task_id,
        try_number=ti.try_number,
        logical_date=_logical_date(ti),
        map_index=ti.map_index,
    )


def lineage_root_job_namespace(ti):
    return _root_from_conf(ti, "rootParentJobNamespace") or ol_conf.namespace()


def lineage_root_job_name(ti):
    return _root_from_conf(ti, "rootParentJobName") or ti.dag_id


def lineage_root_run_id(ti):
    forwarded = _root_from_conf(ti, "rootParentRunId")
    if forwarded:
        return forwarded
    return OpenLineageAdapter.build_dag_run_id(
        dag_id=ti.dag_id,
        logical_date=_logical_date(ti),
        clear_number=_clear_number(ti),
    )


OL_MACROS = {
    "lineage_job_namespace": lineage_job_namespace,
    "lineage_job_name": lineage_job_name,
    "lineage_run_id": lineage_run_id,
    "lineage_root_job_namespace": lineage_root_job_namespace,
    "lineage_root_job_name": lineage_root_job_name,
    "lineage_root_run_id": lineage_root_run_id,
}


with DAG(
    dag_id="<YOUR_DAG_ID>",
    start_date=datetime(2026, 1, 1),
    schedule_interval=None,
    catchup=False,
    user_defined_macros=OL_MACROS,
) as dag:
    submit = BashOperator(
        task_id="<YOUR_TASK_ID>",
        bash_command="...",
    )
```

DAG に `user_defined_macros` を設定すると、`{{ lineage_*() }}` and `{{ lineage_root_*() }}` の呼び出しは、タスクテンプレート内で、プロバイダー 2.3.0 以降に付属する組み込みマクロと一致する値に解決されるため、後続の Spark ジョブや dbt ジョブを Datadog 内の Airflow ルート親にリンクできます。

### 特定の DAG を Jobs Monitoring から除外 {#exclude-specific-dags-from-jobs-monitoring}

この方法は、`apache-airflow-providers-openlineage` のバージョンによって異なります。

{{< tabs >}}
{{% tab "プロバイダー 2.19.0 以降" %}}
<div class="alert alert-info">この <code>emission_policy</code> 設定には <code>apache-airflow-providers-openlineage</code> 2.19.0 以降が必要で、これには Airflow 2.11 以降が必要です。</div>

特定の DAG が Datadog に OpenLineage イベントを送信しないようにするには、各 DAG に対する `emission_policy` ルールを Airflow 設定の `[openlineage]` セクションに追加します:

```ini
[openlineage]
emission_policy = [{"scope": {"dag_id": "<YOUR_DAG_ID>"}, "controls": {"emit": false}}]
```

`<YOUR_DAG_ID>` を除外する DAG の ID に置き換えます。

命名パターンを共有する複数の DAG を除外するには、`match_mode` を `regex` に設定します:

```ini
[openlineage]
emission_policy = [{"scope": {"dag_id": "^staging_.*"}, "match_mode": "regex", "controls": {"emit": false}}]
```

`emission_policy` は、Airflow 設定のオーバーライドや `AIRFLOW__OPENLINEAGE__EMISSION_POLICY` 環境変数など、プラットフォームの他の OpenLineage プロバイダーオプションと同じ方法で設定します。変更を適用するには、Airflow スケジューラーとワーカーを再起動します。

その他の適用範囲と制御については、[OpenLineage イベント送信ポリシーのドキュメント](https://airflow.apache.org/docs/apache-airflow-providers-openlineage/stable/emission_policy.html)を参照します。
{{% /tab %}}

{{% tab "以前のプロバイダーバージョン" %}}
<div class="alert alert-info">お使いの <code>apache-airflow-providers-openlineage</code> バージョンが 2.19.0 より前で、 <code>emission_policy</code>. この方法には <code>openlineage-python</code> 1.23.0 以降が必要です。</div>

Airflow スケジューラーとワーカーの両方で `OPENLINEAGE__FILTERS` 環境変数を設定し、**一致するすべての DAG 名を除外**します:

```
OPENLINEAGE__FILTERS=[{"type":"regex","regex":"^<YOUR_DAG_ID>(\\.|$)"}]
```

OpenLineage ジョブ名は、DAG 実行イベントの場合は `<dag_id>`、タスク実行イベントの場合は `<dag_id>.<task_id>` となるため、このパターンにより DAG とそのすべてのタスクが除外されます。複数の DAG を除外するには、`^(dag_one|dag_two)(\\.|$)` のような選択パターンを使用します。

`OPENLINEAGE__FILTERS`Airflow プロバイダーのオプションではなく、OpenLineage クライアントのオプションです。`AIRFLOW__OPENLINEAGE__FILTERS` を設定しても効果はありません。

変更を適用するには、Airflow スケジューラーとワーカーを再起動します。その他のフィルターオプションについては、[OpenLineage クライアント設定ドキュメント](https://openlineage.io/docs/client/python/configuration/)を参照します。
{{% /tab %}}
{{< /tabs >}}


## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/data_jobs
[2]: https://app.datadoghq.com/data-jobs/
[3]: https://airflow.apache.org/docs/apache-airflow/stable/configurations-ref.html#lazy-load-plugins
[4]: https://airflow.apache.org/docs/apache-airflow-providers-openlineage/stable/macros.html#lineage-job-run-macros
[5]: https://airflow.apache.org/docs/apache-airflow-providers-apache-spark/stable/_api/airflow/providers/apache/spark/operators/spark_submit/index.html#airflow.providers.apache.spark.operators.spark_submit.SparkSubmitOperator
[6]: https://openlineage.io/docs/integrations/dbt/
[7]: https://docs.aws.amazon.com/mwaa/latest/userguide/samples-dbt.html
[8]: https://airflow.apache.org/docs/apache-airflow-providers-openlineage/stable/spark.html#automatic-injection
---
description: Amazon MWAA Airflow 2.7.2、2.8.1、または 2.9.2 で apache-airflow-providers-openlineage
  をインストールする際の依存関係の競合を解決します。
further_reading:
- link: /data_observability/jobs_monitoring/airflow/?tab=amazonmwaa
  tag: ドキュメント
  text: 'データオブザーバビリティの有効化: Apache Airflow のジョブ監視'
title: Airflow 2.7.2、2.8.1、または 2.9.2 に対応した Amazon MWAA 上の OpenLineage プロバイダーのアップグレード
---
## 概要 {#overview}

Amazon MWAA 環境で Airflow `2.7.2`、`2.8.1`、または `2.9.2` を実行している場合は、このガイドを使用します。

これらの Airflow バージョンでは、Apache Airflow の制約ファイルによって、古い `apache-airflow-providers-openlineage` および OpenLineage パッケージのバージョンが固定されています。これらのバージョンは、既知の信頼性や互換性の問題を引き起こす可能性があり、データオブザーバビリティの利用体験を損なう恐れがあります。

これらの修正を含むプロバイダーバージョンを使用するには、制約ファイルと `requirements.txt` でアップグレード後のバージョンを固定します。使用する制約ファイルは、Airflow のバージョンと現在の `requirements.txt` によって異なります: 

- **Airflow 2.7.2 または 2.9.2 で、`requirements.txt`** に `--constraint` 行がない場合: お使いのバージョン用の Apache Airflow 制約ファイルをダウンロードし、その中の OpenLineage のバージョン固定を更新します。
- **Airflow 2.8.1 で、`requirements.txt`** に `--constraint` 行がない場合: OpenLineage のバージョン固定のみを含む `constraints.txt` ファイルを作成します。MWAA は 2.8.1 では Apache Airflow の制約ファイルを適用しないため、このファイルを使用しても他のパッケージは変更されません。MWAA はインストール中に `apache-airflow` を環境のバージョンに固定するため、Airflow 自体はアップグレードされません。
- **どのバージョンでも、`requirements.txt`** に `--constraint` 行がある場合: その制約ファイル内の OpenLineage のバージョン固定を更新します。

<div class="alert alert-warning">お使いの Airflow バージョンと一致する制約ファイルを使用します。一致しないファイルを使用すると、以下のようなピン留めされていないパッケージが <code>pandas</code> および <code>numpy</code> 新しいメジャーバージョンにアップグレードされたり (2.7.2 と 2.9.2 の場合)、他のパッケージと競合したり (2.8.1 の場合) する可能性があります。</div>

MWAA の依存関係と制約の動作の詳細については、[Python の依存関係][3]に関する AWS ドキュメントを参照してください。プロバイダーの互換性と要件を確認するには、[OpenLineage プロバイダーのドキュメント][4]を参照してください。

基本的なセットアップ手順については、[データオブザーバビリティの有効化: Apache Airflow のジョブ監視][1]を参照してください。

## その他の MWAA バージョンの場合{#for-other-mwaa-versions}

MWAA 環境で実行されている Airflow のバージョンがこのガイドに記載されていない場合、Datadog では、その Airflow バージョンと互換性のある最新の `apache-airflow-providers-openlineage` リリースを使用することを推奨しています。[Airflow OpenLineage プロバイダーの互換性表][8]を使用してそのリリースを選択し、次の制約ファイルのパターンに従います: 

1. 制約ファイル内で、OpenLineage プロバイダーのバージョン固定と、必要な OpenLineage 依存関係のバージョン固定を更新します。`requirements.txt` がすでに制約ファイルを参照している場合は、そのファイルを編集します。そうでない場合は、使用する Airflow と Python のバージョンに対応した Apache Airflow の制約ファイルをダウンロードして編集します。MWAA は Airflow 2.7.2 から 2.10.3 までは Python 3.11 を、Airflow 2.11 以降 (Airflow 3 を含む) では Python 3.12 を使用します。
2. `requirements.txt` で同じバージョンを固定し、その 1 行目が制約ファイルを参照していることを確認します。
3. 両方のファイルを MWAA の S3 バケットにアップロードし、MWAA 環境を更新します。

Airflow のバージョンによっては、`requirements.txt` で制約ファイルが指定されていない場合、MWAA はそのバージョン用の Apache Airflow の制約ファイルを適用します。そのファイルをベースにすることで、他のパッケージのバージョンを MWAA がインストールするバージョンに維持できます。

Datadog では、使用する Airflow バージョンで利用可能な最新の互換性のあるプロバイダーリリースを使用することを推奨しています。プロバイダーのリリースによって、サポートされる Airflow の最小バージョンや必要な依存関係のバージョンが変更される可能性があるため、更新前に [OpenLineage プロバイダーの変更履歴][9]を確認してください。

## 要件{#requirements}

- MWAA 環境用に構成された Amazon S3 バケットへのアクセス権
- `requirements.txt` および MWAA 環境構成を更新する権限

## 推奨バージョン{#recommended-versions}

次の表は、Apache Airflow の制約ファイルで固定されたデフォルトのバージョンと、各 Airflow バージョンで推奨されるアップグレード先のバージョンを示しています。

| パッケージ | Airflow 2.7.2 | Airflow 2.8.1 | Airflow 2.9.2 |
|---|---|---|---|
| `apache-airflow-providers-openlineage` | デフォルト: 1.1.0 <br/> アップグレード: **1.14.0** - [Datadog のパッチを適用したホイール][6] | デフォルト: 1.4.0 <br/> アップグレード: **1.14.0** | デフォルト: 1.8.0  <br/> アップグレード: **2.2.0** |
| `apache-airflow-providers-common-sql` | デフォルト: 1.7.2 <br/> アップグレード: 変更なし | デフォルト: 1.10.0 <br/> アップグレード: **1.20.0** | デフォルト: 1.14.0 <br/> アップグレード: **1.21.0** |
| `apache-airflow-providers-common-compat` | デフォルト: 該当なし <br/> アップグレード: **1.2.2** - [Datadog のパッチを適用したホイール][7] | デフォルト: 該当なし <br/> アップグレード: **1.2.1** | デフォルト: 該当なし <br/> アップグレード: **1.4.0** |
| `openlineage-integration-common` | デフォルト: 1.3.1 <br/> アップグレード: **1.24.2** | デフォルト: 1.7.0 <br/> アップグレード: **1.24.2** | デフォルト: 1.16.0 <br/> アップグレード: **1.31.0** |
| `openlineage-python` | デフォルト: 1.3.1 <br/> アップグレード: **1.24.2** | デフォルト: 1.7.0 <br/> アップグレード: **1.24.2** | デフォルト: 1.16.0 <br/> アップグレード: **1.31.0** |
| `openlineage-sql` | デフォルト: 1.3.1 <br/> アップグレード: **1.24.2** | デフォルト: 1.7.0 <br/> アップグレード: **1.24.2** | デフォルト: 1.16.0 <br/> アップグレード: **1.31.0** |

## 制約と要件の更新 {#update-constraints-and-requirements}

{{< tabs >}}
{{% tab "Airflow 2.7.2" %}}

Airflow 2.7.2 は、アップストリームの `apache-airflow-providers-openlineage` 1.14.0 パッケージと互換性がありません。Datadog は、MWAA 2.7.2 で使用するために、Airflow のバージョン制約を緩和したプロバイダーおよび `common-compat` パッケージのパッチ適用済みバージョンを提供しています。

1. パッチ適用済みのホイールファイルをダウンロードし、MWAA S3 バケットにアップロードします: 

   ```shell
   MWAA_BUCKET=<MWAA_BUCKET_NAME>
   curl -Lo apache_airflow_providers_openlineage-1.14.0-py3-none-any.whl \
     "https://docs.datadoghq.com/resources/whl/apache_airflow_providers_openlineage-1.14.0-py3-none-any.whl"
   curl -Lo apache_airflow_providers_common_compat-1.2.2-py3-none-any.whl \
     "https://docs.datadoghq.com/resources/whl/apache_airflow_providers_common_compat-1.2.2-py3-none-any.whl"
   aws s3 cp apache_airflow_providers_openlineage-1.14.0-py3-none-any.whl "s3://${MWAA_BUCKET}/dags/"
   aws s3 cp apache_airflow_providers_common_compat-1.2.2-py3-none-any.whl "s3://${MWAA_BUCKET}/dags/"
   ```

2. 制約ファイルを作成または更新します。

   **`requirements.txt` に `--constraint` 行** がない場合は、Airflow 2.7.2 用の Apache Airflow 制約ファイルをダウンロードし、その中の OpenLineage のピンを更新します。`requirements.txt` で制約ファイルを指定していない場合、MWAA はすでにこのファイルを適用しているため、他のパッケージは同じバージョンを維持します。

   ```shell
   curl -fsSL -o airflow-constraints.txt \
     "https://raw.githubusercontent.com/apache/airflow/constraints-2.7.2/constraints-3.11.txt" \
   && sed -E \
     -e 's/^apache-airflow-providers-openlineage==.*/apache-airflow-providers-openlineage==1.14.0/' \
     -e 's/^openlineage-integration-common==.*/openlineage-integration-common==1.24.2/' \
     -e 's/^openlineage-python==.*/openlineage-python==1.24.2/' \
     -e 's/^openlineage[-_]sql==.*/openlineage-sql==1.24.2/' \
     airflow-constraints.txt > constraints.txt \
   && echo "apache-airflow-providers-common-compat==1.2.2" >> constraints.txt
   ```

   結果として得られる `constraints.txt` は、これらのバージョンをピン留めします: 

   ```text
   apache-airflow-providers-openlineage==1.14.0
   apache-airflow-providers-common-compat==1.2.2
   openlineage-integration-common==1.24.2
   openlineage-python==1.24.2
   openlineage-sql==1.24.2
   ```

   **`requirements.txt` にすでに `--constraint` 行** がある場合は、その行が参照する制約ファイルを編集します。その行が URL を参照している場合は、そのファイルをダウンロードしてローカルコピーを編集します。
   - 上記のピンを設定し、それらのパッケージの既存のピンを置き換えます。ファイルで  がピン留めされていない場合は、`apache-airflow-providers-common-compat==1.2.2` を追加します。Apache Airflow の制約ファイルには含まれていません。
   - Apache Airflow の制約ファイルには、`openlineage-sql` が `openlineage_sql` として記載されています。ピンが重複するとインストールが失敗するため、パッケージの 2 つ目のピンを追加する代わりに、その行を置き換えます。
   - `apache-airflow-providers-common-sql` の変更は不要です (デフォルトの `1.7.2` は互換性があります)。

3. 制約ファイルを MWAA S3 バケットにアップロードします: 

   ```shell
   aws s3 cp constraints.txt "s3://${MWAA_BUCKET}/dags/constraints.txt"
   ```

4. `requirements.txt` を更新して、パッチ適用済みのホイールと制約を参照するようにします: 
   - `--constraint` 行を最初の行にし、既存の `--constraint` 行を置き換えます。
   - 以下のブロックにあるパッケージの既存の行を、`apache-airflow-providers-openlineage` および `apache-airflow-providers-common-compat` のバージョンピンを含めて置き換えます。ホイールパスがそれらのピンを置き換えます。
   - 他のパッケージはそのままにします。

   ```text
   --constraint /usr/local/airflow/dags/constraints.txt
   /usr/local/airflow/dags/apache_airflow_providers_openlineage-1.14.0-py3-none-any.whl
   /usr/local/airflow/dags/apache_airflow_providers_common_compat-1.2.2-py3-none-any.whl
   openlineage-integration-common==1.24.2
   openlineage-python==1.24.2
   openlineage-sql==1.24.2
   ```

5. 更新した `requirements.txt` ファイルをアップロードします: 

   ```shell
   aws s3 cp requirements.txt "s3://${MWAA_BUCKET}/requirements.txt"
   ```

{{% /tab %}}
{{% tab "Airflow 2.8.1" %}}

1. 制約ファイルを作成または更新します。

   **`requirements.txt` に `--constraint` 行** がない場合は、以下の行のみを含む `constraints.txt` ファイルを作成します: 

   ```text
   apache-airflow-providers-openlineage==1.14.0
   apache-airflow-providers-common-sql==1.20.0
   apache-airflow-providers-common-compat==1.2.1
   openlineage-integration-common==1.24.2
   openlineage-python==1.24.2
   openlineage-sql==1.24.2
   ```

   **`requirements.txt` にすでに `--constraint` 行** がある場合は、その行が参照する制約ファイルを編集します。その行が URL を参照している場合は、そのファイルをダウンロードしてローカルコピーを編集します。
   - 上記のピンを設定し、それらのパッケージの既存のピンを置き換えます。ファイルで  がピン留めされていない場合は、`apache-airflow-providers-common-compat==1.2.1` を追加します。Apache Airflow の制約ファイルには含まれていません。
   - Apache Airflow の制約ファイルには、`openlineage-sql` が `openlineage_sql` として記載されています。ピンが重複するとインストールが失敗するため、パッケージの 2 つ目のピンを追加する代わりに、その行を置き換えます。
   - `sqlparse==0.5.1`を設定します。`apache-airflow-providers-common-sql` 1.20.0 には `sqlparse` 0.5.1 以降が必要であり、Apache Airflow の制約ファイルは `sqlparse==0.4.4` をピン留めします。

2. 制約ファイルを MWAA S3 バケットにアップロードします: 

   ```shell
   MWAA_BUCKET=<MWAA_BUCKET_NAME>
   aws s3 cp constraints.txt "s3://${MWAA_BUCKET}/dags/constraints.txt"
   ```

3. `requirements.txt` を更新して、制約ファイルを参照し、アップグレードしたパッケージのバージョンをピン留めします: 
   - `--constraint` 行を最初の行にし、既存の `--constraint` 行を置き換えます。
   - 以下のブロックにあるパッケージの既存の行を置き換えます。
   - 他のパッケージはそのままにします。

   ```text
   --constraint /usr/local/airflow/dags/constraints.txt
   apache-airflow-providers-openlineage==1.14.0
   apache-airflow-providers-common-sql==1.20.0
   apache-airflow-providers-common-compat==1.2.1
   openlineage-integration-common==1.24.2
   openlineage-python==1.24.2
   openlineage-sql==1.24.2
   ```

4. 更新した `requirements.txt` ファイルをアップロードします: 

   ```shell
   aws s3 cp requirements.txt "s3://${MWAA_BUCKET}/requirements.txt"
   ```

{{% /tab %}}
{{% tab "Airflow 2.9.2" %}}

1. 制約ファイルを作成または更新します。

   **`requirements.txt` に `--constraint` 行** がない場合は、Airflow 2.9.2 用の Apache Airflow 制約ファイルをダウンロードし、その中の OpenLineage のピンを更新します。`requirements.txt` で制約ファイルを指定していない場合、MWAA はすでにこのファイルを適用しているため、他のパッケージは同じバージョンを維持します。

   ```shell
   curl -fsSL -o airflow-constraints.txt \
     "https://raw.githubusercontent.com/apache/airflow/constraints-2.9.2/constraints-3.11.txt" \
   && sed -E \
     -e 's/^apache-airflow-providers-openlineage==.*/apache-airflow-providers-openlineage==2.2.0/' \
     -e 's/^apache-airflow-providers-common-sql==.*/apache-airflow-providers-common-sql==1.21.0/' \
     -e 's/^openlineage-integration-common==.*/openlineage-integration-common==1.31.0/' \
     -e 's/^openlineage-python==.*/openlineage-python==1.31.0/' \
     -e 's/^openlineage[-_]sql==.*/openlineage-sql==1.31.0/' \
     -e 's/^sqlparse==.*/sqlparse==0.5.1/' \
     airflow-constraints.txt > constraints.txt \
   && echo "apache-airflow-providers-common-compat==1.4.0" >> constraints.txt
   ```

   結果として得られる `constraints.txt` は、これらのバージョンをピン留めします。また、`apache-airflow-providers-common-sql` 1.21.0 に必要な `sqlparse==0.5.1` も設定します: 

   ```text
   apache-airflow-providers-openlineage==2.2.0
   apache-airflow-providers-common-sql==1.21.0
   apache-airflow-providers-common-compat==1.4.0
   openlineage-integration-common==1.31.0
   openlineage-python==1.31.0
   openlineage-sql==1.31.0
   ```

   **`requirements.txt` にすでに `--constraint` 行** がある場合は、その行が参照する制約ファイルを編集します。その行が URL を参照している場合は、そのファイルをダウンロードしてローカルコピーを編集します。
   - 上記のピンを設定し、それらのパッケージの既存のピンを置き換えます。ファイルで  がピン留めされていない場合は、`apache-airflow-providers-common-compat==1.4.0` を追加します。Apache Airflow の制約ファイルには含まれていません。
   - Apache Airflow の制約ファイルには、`openlineage-sql` が `openlineage_sql` として記載されています。ピンが重複するとインストールが失敗するため、パッケージの 2 つ目のピンを追加する代わりに、その行を置き換えます。
   - `sqlparse==0.5.1`を設定します。`apache-airflow-providers-common-sql` 1.21.0 には `sqlparse` 0.5.1 以降が必要であり、Apache Airflow の制約ファイルは `sqlparse==0.5.0` をピン留めします。

2. 制約ファイルを MWAA S3 バケットにアップロードします: 

   ```shell
   MWAA_BUCKET=<MWAA_BUCKET_NAME>
   aws s3 cp constraints.txt "s3://${MWAA_BUCKET}/dags/constraints.txt"
   ```

3. `requirements.txt` を更新して、制約ファイルを参照し、アップグレードしたパッケージのバージョンをピン留めします: 
   - `--constraint` 行を最初の行にし、既存の `--constraint` 行を置き換えます。
   - 以下のブロックにあるパッケージの既存の行を置き換えます。
   - 他のパッケージはそのままにします。

   ```text
   --constraint /usr/local/airflow/dags/constraints.txt
   apache-airflow-providers-openlineage==2.2.0
   apache-airflow-providers-common-sql==1.21.0
   apache-airflow-providers-common-compat==1.4.0
   openlineage-integration-common==1.31.0
   openlineage-python==1.31.0
   openlineage-sql==1.31.0
   ```

4. 更新した `requirements.txt` ファイルをアップロードします: 

   ```shell
   aws s3 cp requirements.txt "s3://${MWAA_BUCKET}/requirements.txt"
   ```

{{% /tab %}}
{{< /tabs >}}

## {#deploy-and-validate} のデプロイと検証

1. MWAA コンソールで環境を編集し、`requirements.txt` の新しいオブジェクトバージョンを選択して、変更を保存します。
2. 環境の更新が完了するまで待ちます。20 分から 30 分かかります。
3. requirements のインストールログを確認します。CloudWatch で環境のワーカーロググループ (またはスケジューラーロググループ) を開き、`requirements_install_*` ログストリームを開いて、`ERROR` 行が含まれていないことを確認します。MWAA は、pip が `requirements.txt` のインストールに失敗した場合でも、環境の更新が成功したと報告します。
4. OpenLineage イベントを出力する DAG 実行をトリガーします。
5. Datadog で、[Data Observability: Jobs Monitoring][2] ページに実行が表示されることを確認します。

## トラブルシューティング{#troubleshooting}

- 更新後に OpenLineage イベントが届かない場合は、`requirements_install_*` ログストリームで、pip の `ResolutionImpossible` エラーなど、`ERROR` 行を確認します。pip が失敗すると、MWAA は `requirements.txt` 内のパッケージを一切インストールしません (独自のパッケージも含まれます)。一般的な原因は、使用中の制約と競合するピンです。これらは、お客様の制約ファイル、または Airflow のバージョンによっては、制約ファイルを指定しない場合に MWAA が適用する制約です。
- 依存関係の解決に失敗した場合は、`constraints.txt` と `requirements.txt` の両方で同じパッケージバージョンがピン留めされていることを確認します。また、`constraints.txt` が `openlineage-sql` や `openlineage_sql` のように同じパッケージを二重にピン留めしていないことも確認します。
- Airflow 2.8.1 および 2.9.2 では、Apache Airflow の制約ファイルに基づく制約ファイルで `sqlparse==0.5.1` を設定する必要があります。
- Airflow 2.8.1 で、完全な Apache Airflow 制約ファイルから `constraints.txt` を作成した場合、その古いピンが他の要件と競合する可能性があります。OpenLineage のピンのみを含むファイルに置き換えます。
- Airflow 2.7.2 および 2.9.2 では、`constraints.txt` に OpenLineage のピンのみが含まれていると、パッケージが予期しないバージョンにアップグレードされる可能性があります。OpenLineage のピンを更新した、お使いのバージョンに対応する Apache Airflow の制約ファイルに置き換えます。
- MWAA が古いバージョンをインストールする場合は、`requirements.txt` が `--constraint /usr/local/airflow/dags/constraints.txt` を指していること、およびそのファイルが S3 の `dags/` パスに存在することを確認します。
- アップロードまたは読み取りが失敗する場合は、MWAA 実行ロールが必要な S3 オブジェクトにアクセスできることを確認します。詳細については、[Amazon MWAA 実行ロール][5]を参照します。

## カスタムイメージを管理している場合{#if-you-manage-a-custom-image}

チームがカスタム Airflow イメージを通じてパッケージバージョンを管理している場合は、まずイメージ定義内のパッケージバージョンを更新してから、ビルドされたイメージから `requirements.txt` を再生成し、制約と要件を一致させます。

[1]: /ja/data_observability/jobs_monitoring/airflow/?tab=amazonmwaa
[2]: https://app.datadoghq.com/data-jobs/
[3]: https://docs.aws.amazon.com/mwaa/latest/userguide/connections-packages.html
[4]: https://airflow.apache.org/docs/apache-airflow-providers-openlineage/stable/index.html
[5]: https://docs.aws.amazon.com/mwaa/latest/userguide/mwaa-create-role.html
[6]: /ja/resources/whl/apache_airflow_providers_openlineage-1.14.0-py3-none-any.whl
[7]: /ja/resources/whl/apache_airflow_providers_common_compat-1.2.2-py3-none-any.whl
[8]: /ja/data_observability/jobs_monitoring/airflow/#openlineage-provider-version-reference
[9]: https://airflow.apache.org/docs/apache-airflow-providers-openlineage/stable/changelog.html
---
description: 'Private Action Runner を使用して、Private Link Connectivity でデプロイされた Databricks
  ワークスペース向けの Data Observability: Jobs Monitoring をセットアップします。'
further_reading:
- link: /data_observability/jobs_monitoring/databricks
  tag: ドキュメント
  text: 'Data Observability: Jobs Monitoring for Databricks'
- link: /actions/private_actions
  tag: ドキュメント
  text: Private Action Runners
title: Private Link Connectivity
---
[Private Link Connectivity][1] を使用してデプロイされた Databricks ワークスペースはパブリックインターネットから隔離されているため、Datadog は Databricks API に直接アクセスできません。これらのワークスペースを監視するには、環境内に [Private Action Runner][2] (PAR) をデプロイします。ランナーは Datadog にリクエストがないか定期的に問い合わせ、取得したリクエストをローカルで Databricks API に対して実行し、既存の [Datadog VPC Endpoint][3] を通じて結果を返送します。

## アーキテクチャ {#architecture}

Private Link 監視は、Private Action Runner の[ポーリングアーキテクチャ][4]に基づいています。Datadog は、Databricks API をクエリするための[スクリプト][5]を含む、Private Action Runner イメージのカスタムバージョンを提供しています。

{{< img src="data_jobs/databricks/privatelink-architecture-2.png" alt="Private Action Runner が Datadog にリクエストがないか定期的に問い合わせ、取得したリクエストを Databricks API に対して実行し、VPC Endpoint 経由で結果を返す様子を示すアーキテクチャ図" style="width:100%;" >}}

リクエストフローは以下の通りです。

1. [Private Action Runner][2] は Datadog バックエンドに接続し(パブリックインターネット経由、または [Private Link][3] を使用)、保留中のリクエストがないか問い合わせます。リクエストが見つかった場合、詳細がランナーに返されます。
1. Databricks の認証情報(クライアント ID とシークレット)がシークレットストレージから取得されます。その認証情報を使用してランナーからDatabricks APIを呼び出すことで、セッション用のトークンが生成されます。
1. ランナーは、取得したクエリをDatabricks APIに対して実行します。結果がランナーに返されます。
1. ランナーは、処理のために結果をDatadogバックエンドに転送します。

Datadogへのすべての認証は、基盤となるPrivate Action Runnerによって処理されます。インストール時にローカルで構成した許可リストがランナーに設定され、実行可能なアクションが必要なものだけに制限されます。Datadog内でアクセス制御を構成して、どのユーザーやチームがランナーを使用できるかを管理することもできます。詳細については、[Private Action Runners へのアクセス管理][16]を参照してください。

## インストール {#installation}

### ステップ 1: Datadog の前提条件 {#step-1-datadog-prerequisites}

1. 以下の**いずれか**の方法を使用して、VPC 内から Datadog API エンドポイントへの接続を確立します: 
   - パブリックインターネットへのエグレス(NAT ゲートウェイなどを経由)
   - Private Link VPC Endpoints またはサービスを介した Datadog へのエグレス: 
     - **AWS**: [VPC エンドポイントの設定][3] (US1、AP1、AP2 で利用可能)
     - **Azure**: [Private Link サービスの設定][6] (US3 でのみ利用可能)。これには、Datadog Azure アカウントでの承認が必要です。手順に記載されているとおり、Datadog サポートにお問い合わせください。
     - **GCP**: [Private Service Connect エンドポイントの設定][7] (US5 および EU1 で利用可能)
1. Datadog サービスアカウントを作成します: 
   1. [Service Accounts](サービスアカウント)[8] ページに移動します。
   1. [**New Service Account**](新しいサービスアカウント)をクリックします。
   1. サービスアカウントの名前とメールアドレスを入力します。
   1. [**Assign Roles**](ロールを割り当てる)で、[**Datadog Standard Role**](Datadog 標準ロール)を選択します。または、`Connections Resolve`権限を持つカスタムロールを選択します。
   1. [**Create Service Account**](サービスアカウントを作成)をクリックします。
1. Datadog アカウントで [Remote Configuration][17] が有効になっていることを確認してください。

### ステップ 2: Databricks の前提条件 {#step-2-databricks-prerequisites}

{{< tabs >}}

{{% tab "Databricks が管理するサービスプリンシパル" %}}

1. Databricks サービスプリンシパルを作成します([Databricks ドキュメント][9]): 
   1. ワークスペース管理者として、Databricks ワークスペースにログインします。
   1. トップバーのユーザー名をクリックし、[**Settings**](設定)を選択します。
   1. [**Identity and access**](ID とアクセス)タブをクリックします。
   1. [**Service principals**](サービスプリンシパル)の横にある [**Manage**](管理)をクリックします。
   1. [**Add service principal**](サービスプリンシパルを追加)をクリックし、[**Add new**](新規追加)をクリックして名前を入力します。
      - または、別のワークスペースのサービスプリンシパルを再利用する場合は、既存のサービスプリンシパルを選択して次のステップをスキップします。
   1. [**Add**](追加)をクリックします。
1. Databricks サービスプリンシパルのシークレットを生成します([Databricks ドキュメント][10]): 
   1. 上記で作成したサービスプリンシパルを選択します。
   1. [**Secrets**](シークレット)タブをクリックし、[**Generate secret**](シークレットを生成)をクリックします。
   1. シークレットの有効期間を日数で設定します(最大 730 日)。
   1. シークレットのスコープを`all-apis`に設定します。
   1. [**Generate**](生成)をクリックします。
   1. 以下の**いずれか**の方法を使用して、Databricks の認証情報をランナーで利用できるようにします: 
      - **クラウドシークレットストレージ**(AWS Secrets Manager、AWS Parameter Store、Azure Key Vault、または Google Cloud Secret Manager): 認証情報を JSON blob として保存します: 
        ```json
        {"client_id": "<CLIENT_ID>", "client_secret": "<CLIENT_SECRET>"}
        ```
        Make note of the secret path (AWS ARN, AKV URL, or Google Cloud resource name). You enter this in the integration tile or set it as the `DATABRICKS_SECRET_PATH` environment variable on the runner container or pod.
      - **Environment variables**: Set `DATABRICKS_CLIENT_ID` and `DATABRICKS_CLIENT_SECRET` directly on the runner container or pod. When using this method, leave the **Secret Path** field blank in the integration tile.
1. サービスプリンシパルにワークスペースへのアクセス権と利用権限を付与します。詳細は[権限][11]を参照してください。
   1. サービスプリンシパルに [**Workspace Admin**](ワークスペース管理者)権限を付与します。これにより、Datadog は init スクリプトのインストールと更新を自動的に管理できるようになります。または、ジョブ、クラスター、クエリの監視に必要な、より[きめ細かな権限][11]を割り当てることもできます。
      1. [**Identity and access**] タブをクリックします。
      1. [**Groups**](グループ)の横にある [**Manage**] をクリックします。
      1. [**admins**](管理者)グループを選択します。
      1. [**Add members**](メンバーを追加)をクリックし、上記で追加したサービスプリンシパルを選択します。
      1. [**Add**] をクリックします。
   1. Databricks のコストデータにアクセスするか、サーバーレスジョブを監視するには、サービスプリンシパルに SQL Warehouse での `CAN USE` 権限と、Unity Catalog の[システムテーブル][20]への読み取りアクセス権を付与します。詳細は[権限][11]を参照してください。
   1. サーバーレスジョブを監視するか、SQL ウェアハウスとクエリの監視を使用するには、サービスプリンシパルを `databricks_pii_access` アカウントレベルのグループに追加します。Databricks は、このグループ外のプリンシパルに対して SQL クエリテキストをマスクします。詳細は[クエリテキストへのアクセス][21]を参照してください。

[9]: https://docs.databricks.com/aws/en/admin/users-groups/manage-service-principals?language=Workspace%C2%A0admin%C2%A0settings#-add-service-principals-to-your-account
[10]: https://docs.databricks.com/aws/en/dev-tools/auth/oauth-m2m#-step-1-create-an-oauth-secret
[11]: /ja/data_observability/jobs_monitoring/databricks/#permissions
[20]: https://docs.databricks.com/aws/en/admin/system-tables/
[21]: /ja/data_observability/jobs_monitoring/databricks/#query-text-access

{{% /tab %}}

{{% tab "Microsoft Entra IDマネージドサービスプリンシパル" %}}

1. サービスプリンシパル用に Microsoft Entra ID アプリケーションを登録します([Microsoft Entra ドキュメント][22]): 
   1. 少なくともクラウドアプリケーション管理者として [Microsoft Entra admin center][23] にサインインします。
   1. [**Entra ID > App registrations**](Entra ID > アプリの登録) に移動し、[**New registration**](新規登録) をクリックします。
   1. 名前を入力し、[**Register**](登録) をクリックします。
   1. アプリケーションの [**Overview**](概要) ページで、[**Application (client) ID**](アプリケーション (クライアント) ID) と [**Directory (tenant) ID**](ディレクトリ (テナント) ID) をメモします。
1. アプリケーションのクライアントシークレットを生成します ([Microsoft Entra ドキュメント][22]): 
   1. アプリケーションのページで、[**Certificates & secrets**](証明書とシークレット) をクリックします。
   1. [**Client secrets**](クライアントシークレット) タブをクリックし、[**New client secret**](新しいクライアントシークレット) をクリックします。
   1. 説明と有効期間を入力し、[**Add**](追加) をクリックします。
   1. 生成されたシークレットの値をコピーします。これは一度しか表示されません。
   1. 以下の **いずれか** の方法を使用して、Databricks の認証情報をランナーが利用できるようにします: 
      - **クラウドシークレットストレージ** (AWS Secrets Manager、AWS Parameter Store、または Azure Key Vault): 認証情報を JSON blob として保存します: 
        ```json
        {"client_id": "<CLIENT_ID>", "client_secret": "<CLIENT_SECRET>", "tenant_id": "<TENANT_ID>"}
        ```
        Make note of the secret path (AWS ARN or AKV URL). You enter this in the integration tile or set it as the `DATABRICKS_SECRET_PATH` environment variable on the runner container or pod.
      - **Environment variables**: Set `DATABRICKS_CLIENT_ID`, `DATABRICKS_CLIENT_SECRET`, and `DATABRICKS_AZURE_TENANT_ID` directly on the runner container or pod. When using this method, leave the **Secret Path** field blank in the integration tile.
1. アプリケーションを Microsoft Entra ID マネージドサービスプリンシパルとして Databricks に追加します ([Databricks ドキュメント][24]): 
   1. ワークスペース管理者として、Databricks ワークスペースにログインします。
   1. トップバーのユーザー名をクリックし、[**Settings**](設定) を選択します。
   1. [**Identity and access**](ID とアクセス) タブをクリックします。
   1. [**Service principals**](サービスプリンシパル) の横にある [**Manage**](管理) をクリックします。
   1. [**Add service principal**](サービスプリンシパルを追加) をクリックし、[**Add new**](新規追加) をクリックします。
   1. [**Microsoft Entra ID managed**](Microsoft Entra ID マネージド) を選択し、前述の [**Application (client) ID**] を貼り付けます。
   1. 名前を入力し、[**Add**] をクリックします。
1. サービスプリンシパルに対して、ワークスペースへのアクセス権とエンタイトルメントをプロビジョニングします。詳細は[権限][11]を参照してください。
   1. サービスプリンシパルに**ワークスペース管理者**権限を付与します。これにより、Datadog は初期化スクリプトのインストールと更新を自動的に管理できるようになります。または、ジョブ、クラスター、クエリを監視するためのより[詳細な権限][11]を割り当てることもできます。
      1. [**Identity and access**] タブをクリックします。
      1. [**Groups**](グループ) の横にある [**Manage**] をクリックします。
      1. [**admins**](管理者) グループを選択します。
      1. [**Add members**](メンバーの追加) をクリックし、上記で追加したサービスプリンシパルを選択します。
      1. [**Add**] をクリックします。
   1. Databricks のコストデータへのアクセスやサーバーレスジョブの監視を行うには、SQL Warehouse でサービスプリンシパルに `CAN USE` を付与し、Unity Catalog の [システムテーブル][20] への読み取りアクセス権を付与します。詳細は[権限][11]を参照してください。
   1. サーバーレスジョブの監視、または SQL warehouse とクエリの監視を使用するには、サービスプリンシパルをアカウントレベルの `databricks_pii_access` グループに追加します。Databricks は、このグループ外のプリンシパルに対して SQL クエリテキストをマスクします。詳細は[クエリテキストへのアクセス][21]を参照してください。

[11]: /ja/data_observability/jobs_monitoring/databricks/#permissions
[20]: https://docs.databricks.com/aws/en/admin/system-tables/
[21]: /ja/data_observability/jobs_monitoring/databricks/#query-text-access
[22]: https://learn.microsoft.com/en-us/entra/identity-platform/howto-create-service-principal-portal
[23]: https://entra.microsoft.com
[24]: https://learn.microsoft.com/en-us/azure/databricks/admin/users-groups/manage-service-principals#add-service-principals-to-your-account

{{% /tab %}}

{{< /tabs >}}

### ステップ 3: Private Action Runner のセットアップ{#step-3-set-up-the-private-action-runner}

以下のオプションの **いずれか 1 つ** を使用して、Private Action Runner をセットアップします。

{{< tabs >}}

{{% tab "Helm (Kubernetes)" %}}

1. Private Action Runner を Kubernetes クラスターにインストールします ([追加ドキュメント][1]、[Helm チャート][2]): 
   1. [Private Action Runner のセットアップ][3] ページに移動します。
   1. [**Script**](スクリプト) オプションを選択し、[**Next**](次へ) をクリックします。
   1. [**Kubernetes**] の下にある手順に従います。
   1. Private Action Runner が下部に「successfully installed.」と表示されるはずです。
1. 既存の `values.yaml` を更新します ([Helm チャートの値][4]を参照): 
   1. `image.repository`を`gcr.io/datadoghq/dd-data-observability-par`に設定します。
   1. `image.tag`を`1.22.3-0`に設定します。
1. 以下のいずれかの方法を使用して、Private Action Runner で認証情報を設定します: 
    - ランナー上で `DATABRICKS_CLIENT_ID` と `DATABRICKS_CLIENT_SECRET` の環境変数を直接設定します。Microsoft Entra ID マネージドサービスプリンシパルを使用する場合は、`DATABRICKS_AZURE_TENANT_ID` も設定します。統合タイルの [Secret Path](シークレットパス) は空欄のままにします。
    - クラウドシークレットストレージを使用します。[ステップ 2](#step-2-databrick-prerequisites) で作成したシークレットを読み取る権限を持つ ID ([Azure Workload Identity][5]、[AWS IAM Role][6]、または [GKE Workload Identity][7]) がポッドに割り当てられていることを確認し、`DATABRICKS_SECRET_PATH` 環境変数または統合タイルの [Secret Path] フィールドでシークレットへのパスを指定します。
1. 変更を反映させるために、デプロイメントを再起動します。

[1]: https://docs.datadoghq.com/ja/actions/private_actions/set_up_standalone/?tab=kuberneteshelm#install-the-runner
[2]: https://github.com/DataDog/helm-charts/tree/main/charts/private-action-runner
[3]: https://app.datadoghq.com/actions/private-action-runners/new
[4]: https://github.com/DataDog/helm-charts/blob/main/charts/private-action-runner/values.yaml
[5]: https://learn.microsoft.com/en-us/azure/aks/workload-identity-deploy-cluster?tabs=new-cluster
[6]: https://docs.aws.amazon.com/eks/latest/userguide/pod-id-association.html
[7]: https://cloud.google.com/kubernetes-engine/docs/how-to/workload-identity

{{% /tab %}}

{{% tab "Docker (VM/EC2)" %}}

1. Docker を使用して Private Action Runner をインストールします ([追加ドキュメント][1]): 
   1. [Private Action Runner のセットアップ][2] ページに移動します。
   1. [**Script**] オプションを選択し、[**Next**] をクリックします。
   1. [**Docker**] の下にある手順に従います。

      **重要**: `gcr.io/datadoghq/private-action-runner:v1.22.3-large` を `gcr.io/datadoghq/dd-data-observability-par:1.22.3-0` に置き換えます。

   1. Private Action Runner が下部に「successfully installed.」と表示されるはずです。
1. 以下のいずれかの方法を使用して、Private Action Runner で認証情報を設定します: 
    - ランナー上で `DATABRICKS_CLIENT_ID` と `DATABRICKS_CLIENT_SECRET` の環境変数を直接設定します。Microsoft Entra ID マネージドサービスプリンシパルを使用する場合は、`DATABRICKS_AZURE_TENANT_ID` も設定します。統合タイルの [Secret Path] は空欄のままにします。
    - クラウドシークレットストレージを使用します。[ステップ 2](#step-2-databricks-prerequisites) で作成したシークレットを読み取る権限を持つ ID ([Azure Managed Identity][5]、[AWS IAM Role][6]、または [GCE Service Account][7]) がインスタンスに割り当てられていることを確認し、`DATABRICKS_SECRET_PATH` 環境変数または統合タイルの [Secret Path] フィールドでシークレットへのパスを指定します。

1. 変更を反映させるために、Docker コンテナを再起動します。

[1]: https://docs.datadoghq.com/ja/actions/private_actions/set_up_standalone/?tab=docker#install-the-runner
[2]: https://app.datadoghq.com/actions/private-action-runners/new
[3]: https://learn.microsoft.com/en-us/entra/identity/managed-identities-azure-resources/how-to-configure-managed-identities?pivots=qs-configure-portal-windows-vm
[4]: https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/attach-iam-role.html
[5]: https://learn.microsoft.com/en-us/entra/identity/managed-identities-azure-resources/how-to-configure-managed-identities?pivots=qs-configure-portal-windows-vm
[6]: https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/attach-iam-role.html
[7]: https://cloud.google.com/compute/docs/access/create-enable-service-accounts-for-instances

{{% /tab %}}

{{< /tabs >}}

**注:** `gcr.io` にアクセスできない場合は、他のミラーを利用できます: 
- `docker.io/datadog/dd-data-observability-par`
- `public.ecr.aws/datadog/dd-data-observability-par`
- `datadoghq.azurecr.io/dd-data-observability-par`
- `asia-docker.pkg.dev/datadoghq/asia.gcr.io/dd-data-observability-par`

### ステップ 4: Datadog の設定{#step-4-configure-datadog}

1. Private Action Runner に接続をアタッチします: 
   1. [Private Action Runners][12] ページに移動します。
   1. インストール済みのランナーを選択します。
   1. [**Finish Setup**](セットアップを完了) を選択します。
   1. [**Script**](スクリプト) を選択します。
   1. [**Path to File**](ファイルへのパス) を `/etc/data-observability/config/script.yaml` に設定します。
   1. [**Next, Confirm Access**](次へ、アクセスを確認) を選択します。
   1. [ステップ 1](#step-1-datadog-prerequisites)で作成したサービスアカウントを、**Resolver** アクセス権を付与して追加します。ランナーはこのサービスアカウントを使用して Datadog リクエストを認証し、これがないとインテグレーションは機能しないため、このステップは必須です。
   1. [**Create and Test**](作成してテスト) を選択します。テスト結果にエラーが返されないことを確認します。
1. Databricks インテグレーションをセットアップします:
   1. [Databricks インテグレーション][13] タイルに移動します。
   1. [**Credentials**](認証情報) で、[**Private Action Runner**] を選択します。
      1. [**Connection**](接続) で、前のステップで作成した接続を選択します。
      1. [**Service Account**](サービスアカウント) で、[ステップ 1](#step-1-datadog-prerequisites)で作成したサービスアカウントを選択します。
      1. [**Secret Path**](シークレットパス) で、[ステップ 2](#step-2-databricks-prerequisites)のシークレットパスを入力します。`DATABRICKS_CLIENT_ID` および `DATABRICKS_CLIENT_SECRET` 環境変数を使用して認証情報を設定した場合、またはランナー上で `DATABRICKS_SECRET_PATH` 環境変数を使用してパスを設定した場合は、このフィールドを空白のままにします。
   1. [Datadog-Databricks インテグレーションの構成][14] の説明に従って、残りのインテグレーションのセットアップを完了します:
      1. [**Workspace Name**](ワークスペース名)、[**Workspace URL**](ワークスペース URL)、[**System Tables SQL Warehouse ID**](システムテーブルの SQL ウェアハウス ID) を入力します。
      1. 関心のある製品を有効にします。
         **注:** 現時点では、Private Link 経由のモデルサービングはサポートされていません。
      1. [**Jobs Monitoring**] を有効にした場合は、Datadog Agent の初期化スクリプトをデプロイして、クラシックコンピュート上のジョブとクラスターを監視します。[Datadog Agent のインストール][19] の手順に従って初期化スクリプトを設定し、変更を反映させるために実行中のすべてのクラスターを再起動します。
   1. [**Save Databricks Workspace**](Databricks ワークスペースを保存) をクリックします。
   1. 保存時にエラーが発生していないことを確認します。

## 検証{#validation}

セットアップ完了後、[Data Observability: Jobs Monitoring][15]にジョブとクラスターの情報がまもなく表示されます。

## 参考資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.databricks.com/aws/en/security/network/front-end/front-end-private-connect
[2]: https://docs.datadoghq.com/ja/actions/private_actions/
[3]: https://docs.datadoghq.com/ja/agent/guide/private-link/?tab=crossregionprivatelinkendpoints&site=us
[4]: https://docs.datadoghq.com/ja/actions/private_actions/#private-action-runner
[5]: https://docs.datadoghq.com/ja/actions/private_actions/run_script/
[6]: https://docs.datadoghq.com/ja/agent/guide/azure-private-link/?site=us3
[7]: https://docs.datadoghq.com/ja/agent/guide/gcp-private-service-connect/?site=us5
[8]: https://app.datadoghq.com/organization-settings/service-accounts
[12]: https://app.datadoghq.com/actions/private-action-runners/
[13]: https://app.datadoghq.com/integrations?search=databr&configPage=new&integrationId=databricks
[14]: /ja/data_observability/jobs_monitoring/databricks/#configure-the-datadog-databricks-integration
[15]: https://app.datadoghq.com/data-jobs/
[16]: https://docs.datadoghq.com/ja/actions/private_actions/enroll_runner/#manage-access-to-owned-runners
[17]: https://app.datadoghq.com/organization-settings/remote-config
[19]: /ja/data_observability/jobs_monitoring/databricks/#install-the-datadog-agent
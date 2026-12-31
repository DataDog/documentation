---
aliases:
- /ja/continuous_integration/dora_metrics/setup/
- /ja/continuous_integration/dora_metrics/setup/deployments
- /ja/dora_metrics/setup/deployments
- /ja/dora_metrics/deployments/apm
- /ja/dora_metrics/deployments/deployment_api
- /ja/dora_metrics/deployments
- /ja/dora_metrics/setup/
description: APM Deployment Tracking、API、CLI を含む DORA Metrics のデプロイイベントデータソースを設定します。
further_reading:
- link: /delivery_performance/dora_metrics/
  tag: ドキュメント
  text: DORA Metrics について学ぶ
- link: /delivery_performance/dora_metrics/calculation/
  tag: ドキュメント
  text: DORA Metrics の計算方法を学ぶ
- link: /delivery_performance/dora_metrics/change_failure_detection/
  tag: ドキュメント
  text: Change Failure Detection について学ぶ
- link: /internal_developer_portal/catalog/
  tag: ドキュメント
  text: カタログについて学ぶ
- link: /internal_developer_portal/catalog/entity_model/v3_migration/
  tag: ドキュメント
  text: サービス定義を v3 に移行する
- link: https://github.com/DataDog/datadog-ci
  tag: ソースコード
  text: datadog-ci CLI ツールについて学ぶ
title: DORA Metrics のセットアップ
---
## 概要 {#overview}

DORA Metrics は、デプロイイベントを使用してソフトウェアデリバリーのパフォーマンスを追跡および測定します。これらのイベントは、デプロイ頻度、変更のリードタイム、変更失敗率、復旧時間という 4 つの主要な DORA Metrics の指標すべての基礎となります。

DORA Metrics の使用を開始するには、以下の手順に従います:

1. **[デプロイデータソースの設定](#configure-a-deployment-data-source)**: APM Deployment Tracking または DORA Metrics API/CLI を通じて、デプロイイベントを Datadog に送信する方法を選択します。

2. **[コミット情報によるデプロイの拡充](#enrich-deployments-with-commit-information)**: Git メタデータ(リポジトリ URL とコミット SHA)をデプロイイベントに追加し、リポジトリを Datadog と同期して、変更のリードタイムの計算を有効にします。

3. **[Change Failure Detection のカスタマイズ](#customize-change-failure-detection)**: DORA Metrics は、ロールバック(以前のバージョンの再デプロイ)によって失敗したデプロイを自動的に検知し、revert PR やホットフィックスラベルなど、一般的なロールフォワードパターンのデフォルトルールを備えています。これらのルールは、チーム固有のワークフローや修復パターンに合わせてカスタマイズできます。

設定が完了すると、デプロイイベントにより、チーム、サービス、環境、[カスタムタグ](#custom-tags)でフィルタリングされたパフォーマンスデータが [DORA Metrics ダッシュボード][1]に自動的に反映されます。

### 制限事項 {#limitations}

- データソースのオプション(APM Deployment Tracking など)を最初に選択すると、DORA Metrics はその時点以降のデータの蓄積を開始します。ソース A からソース B に切り替え、その後ソース A に戻した場合、ソース A の履歴データは、最初に選択した時点以降のもののみ利用できます。
- 同じサービスのデプロイが同じ秒に発生することはできません。

## デプロイデータソースの設定 {#configure-a-deployment-data-source}

DORA Metrics は、デプロイイベント用に以下のデータソースをサポートしています。

{{< tabs >}}
{{% tab "APM Deployment Tracking" %}}

[APM Deployment Tracking][1] は、DORA Metrics のデプロイのデータソースとして設定できます。

### 要件 {#requirements}

- {{< ui >}}APM Deployment Tracking{{< /ui >}} が [DORA settings][2](DORA 設定)で {{< ui >}}Deployments{{< /ui >}} イベントデータソースとして有効になっていること。
- サービスの [metadata][3] が Catalog で定義されていること。
- サービスで [unified service tagging][4] が有効になっていること。デプロイは `version` タグを使用して識別されます。

APM で追跡されるサービスのデプロイが変更のリードタイムに反映されるようにする方法については、[コミット情報によるデプロイの拡充](#enrich-deployments-with-commit-information)を参照してください。

[1]: /ja/tracing/services/deployment_tracking
[2]: https://app.datadoghq.com/ci/settings/dora
[3]: /ja/internal_developer_portal/catalog/entity_model/
[4]: /ja/getting_started/tagging/unified_service_tagging/?tab=kubernetes

{{% /tab %}}
{{% tab "API または CLI" %}}

独自のデプロイイベントを送信するには、[DORA Metrics API][1] または [`datadog-ci dora deployment`][2] コマンドを使用します。

### 要件 {#requirements-1}

- {{< ui >}}datadog-ci CLI / API{{< /ui >}} が [DORA settings][3] で {{< ui >}}Deployments{{< /ui >}} イベントデータソースとして有効になっていること。
- 以下の属性が必要です。
  - `started_at`: デプロイが開始された時刻。
  - `finished_at`: デプロイが終了した時刻。
  - `service`: デプロイされたサービス。指定したサービスがメタデータを設定した状態で [Catalog][4] に登録されている場合([Adding Metadata][5] を参照)、そのサービスの `team` が自動的に取得され、すべてのメトリクスに関連付けられます。

デプロイイベントには、任意で以下の属性を追加できます。

- `repository_url`: サービスのソースコードリポジトリ。変更のリードタイムの計算に必要です。
- `commit_sha`: デプロイに関連付けられた HEAD コミットの SHA。変更のリードタイムの計算に必要です。
- `team`: デプロイを、そのサービスについて自動的に検出されたものとは異なる `team` に関連付けます。
- `env`: [DORA Metrics][6] ページで DORA Metrics の指標を環境別にフィルタリングします。
- `id`: デプロイを識別します。この属性はユーザーが生成するもので、指定しない場合、エンドポイントは Datadog が生成した UUID を返します。
- `version`: デプロイのバージョン。
- `custom_tags`: [DORA Metrics][6] ページでイベントのフィルタリングに使用できる、`key:value` 形式のタグ。


### API (cURL) の例 {#api-curl-example}

完全な仕様と追加のコードサンプルについては、[DORA Metrics API リファレンスドキュメント][1]を参照してください。

以下の例では、URL 内の `<DD_SITE>` を次のように置き換えます。 {{< region-param key="dd_site" code="true" >}} また、`${DD_API_KEY}` を [Datadog API Key][7] に置き換えます:

```shell
  curl -X POST "https://api.<DD_SITE>/api/v2/dora/deployment" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -H "DD-API-KEY: ${DD_API_KEY}" \
  -d @- << EOF
  {
    "data": {
      "attributes": {
        "service": "shopist",
        "started_at": 1693491974000000000,
        "finished_at": 1693491984000000000,
        "git": {
          "commit_sha": "66adc9350f2cc9b250b69abddab733dd55e1a588",
          "repository_url": "https://github.com/organization/example-repository"
        },
        "env": "prod",
        "team": "backend",
        "version": "v1.12.07",
        "custom_tags": ["department:engineering", "app_type:backend"]
      }
    }
  }
EOF
```

### CLI の例 {#cli-example}

[`datadog-ci`][2] CLI ツールは、継続的インテグレーション環境内でデプロイイベントを送信するためのショートカットを提供します。

以下の例では、`DD_SITE` 環境変数を次のように設定します。 {{< region-param key="dd_site" code="true" >}} また、`DD_API_KEY` 環境変数を [Datadog API Key][7] に設定します:

```shell
export DD_SITE="<DD_SITE>"
export DD_API_KEY="<DD_API_KEY>"

export deploy_start=`date +%s`
./your-deploy-script.sh
datadog-ci dora deployment --service shopist --env prod \
    --started-at $deploy_start --finished-at `date +%s` \
    --version v1.12.07 --custom-tags department:engineering \
    --custom-tags app_type:backend \
    --git-repository-url "https://github.com/organization/example-repository" \
    --git-commit-sha 66adc9350f2cc9b250b69abddab733dd55e1a588
```

`--finished-at` が指定されていない場合、デプロイ終了時刻は自動的に現在時刻に設定されます。

デプロイ CI ジョブがデプロイ対象とまったく同じ Git リビジョンで実行されている場合、`git-repository-url` と `git-commit-sha` は省略でき、CI コンテキストから自動的に推定されます。

`--skip-git` オプションを指定すると、リポジトリ URL とコミット SHA の送信を無効にできます。このオプションを追加すると、Change Lead Time メトリクスは利用できなくなります。

[1]: /ja/api/latest/delivery-performance/#send-a-deployment-event
[2]: https://github.com/DataDog/datadog-ci?tab=readme-ov-file#how-to-install-the-cli
[3]: https://app.datadoghq.com/ci/settings/dora
[4]: /ja/internal_developer_portal/catalog/
[5]: /ja/internal_developer_portal/catalog/entity_model/
[6]: https://app.datadoghq.com/ci/dora
[7]: https://app.datadoghq.com/organization-settings/api-keys

{{% /tab %}}
{{< /tabs >}}

### カスタムタグ {#custom-tags}

デプロイに関連付けられたサービスがメタデータを設定した状態で [Catalog][2] に登録されている場合([Adding Metadata][3] を参照)、そのサービスの `languages` とすべての `tags` が自動的に取得され、イベントに関連付けられます。

## コミット情報によるデプロイの拡充 {#enrich-deployments-with-commit-information}

変更のリードタイムの計算を有効にするには、デプロイの Git 情報を設定し、リポジトリのメタデータを Datadog と同期します。これにより、DORA Metrics はコミットの作成からデプロイまでの所要時間を追跡できるようになります。

### デプロイへの Git 情報の追加 {#attach-git-information-to-deployments}

Datadog は、デプロイのヘッドコミット SHA の Git 情報(リポジトリ URL とコミット SHA)にアクセスする必要があります。要件は、デプロイデータのソースによって異なります。

{{< tabs >}}
{{% tab "APM Deployment Tracking" %}}

APM Deployment Tracking を通じて識別されるデプロイについては、トレース形式のアプリケーションテレメトリに Git 情報がタグ付けされていることを確認してください:

- [APM で][1] Git タグ付けを有効にするか、[ソースコードインテグレーションのドキュメント][2]を参照します。

**注**: APM で追跡されるデプロイの場合、変更のリードタイムはコミットの作成から、そのコミットが新しいバージョンで最初に観測されるまでの期間として計算されます。`Deploy Time` メトリクスは利用できません。

[1]: https://app.datadoghq.com/source-code/setup/apm
[2]: /ja/integrations/guide/source-code-integration/?tab=go#tag-your-telemetry-with-git-information

{{% /tab %}}
{{% tab "API または CLI" %}}

DORA Metrics API または `datadog-ci dora deployment` コマンドによって追跡されるデプロイについては、以下を確認してください:

- `repository_url` 属性と `commit_sha` 属性がデプロイイベントのペイロードに含まれていること

{{% /tab %}}
{{< /tabs >}}

### リポジトリのメタデータと Datadog の同期 {#synchronize-repository-metadata-to-datadog}

Datadogは、あるデプロイと前のデプロイの間にデプロイされたすべてのコミットを取得するために、リポジトリのメタデータ（コミット、ファイルパス）にアクセスする必要があります。Git プロバイダーに応じて同期方法を選択します:

{{< tabs >}}
{{% tab "GitHub" %}}

<div class="alert alert-danger">
<a href="https://docs.github.com/en/actions/using-workflows/events-that-trigger-workflows#pull_request"> で実行される GitHub ワークフロー<code>pull_request</code> </a> トリガーは、現在 GitHub インテグレーションではサポートされていません。
使用しているのが <code>pull_request</code> トリガーを使用している場合は、代替方法を使用します。
</div>

[GitHub インテグレーション][1]がまだインストールされていない場合は、[GitHub インテグレーションタイル][2]からインストールします。

GitHub アプリケーションを設定する際は:
1. {{< ui >}}Contents{{< /ui >}} と {{< ui >}}Pull Requests{{< /ui >}} に対して、少なくとも {{< ui >}}Read{{< /ui >}} のリポジトリ権限を選択します。
2. 少なくとも {{< ui >}}Push{{< /ui >}}、{{< ui >}}PullRequest{{< /ui >}}、{{< ui >}}PullRequestReview{{< /ui >}} のイベントをサブスクライブします。

設定が有効であることを確認するには、[GitHub インテグレーションタイル][2]で GitHub アプリケーションを選択し、{{< ui >}}Datadog Features{{< /ui >}} テーブルに {{< ui >}}Pull Request Information{{< /ui >}} がすべての要件を満たしていると表示されることを確認します。

[1]: /ja/integrations/github/
[2]: https://app.datadoghq.com/integrations/github/
{{% /tab %}}

{{% tab "GitLab" %}}
[GitLab Source Code インテグレーション][1]がまだインストールされていない場合は、[GitLab Source Code インテグレーションタイル][2]からインストールします。

**注**: サービスアカウントの個人アクセストークンのスコープは、少なくとも `read_api` である必要があります。

### GitLab グループとサブグループの処理 {#handling-gitlab-groups-and-subgroups}

リポジトリが [**GitLab グループまたはサブグループ**][3]の下に整理されている場合(例:
`https://gitlab.com/my-org/group(/subgroup)/repo`),
GitLabのネストされたグループ構造のため、自動サービスパス検出が正しく解決されない場合があります。

DORA Metrics がサービスのソースコードパスを正しく解決できるように、エンティティ定義でコードの場所を明示的に宣言します。[entity schema v3][4]で使用できる `datadog.codeLocations` 属性を使用します:

```yaml
apiVersion: v3
kind: service
metadata:
  name: shopist
datadog:
  codeLocations:
    # The repository that contains the service source code
    - repositoryURL: https://gitlab.com/my-org/group/subgroup/repo.git
      paths:
        # Paths related to this service (for monorepos)
        - src/apps/shopist/**
        - src/libs/utils/**
```

リポジトリ内のすべてのパスを含めるには、`paths` の唯一のエントリとして `**` を使用します。

エンティティ定義で v1、v2、v2.1、または v2.2 を使用している場合は、[サービス定義を v3 に移行する][5]を参照して変換します。

[1]: /ja/integrations/gitlab-source-code/
[2]: https://app.datadoghq.com/integrations/gitlab-source-code?subPath=configuration
[3]: https://docs.gitlab.com/user/group/
[4]: /ja/internal_developer_portal/catalog/entity_model/?tab=v30
[5]: /ja/internal_developer_portal/catalog/entity_model/v3_migration/

{{% /tab %}}

{{% tab "Azure DevOps" %}}

<div class="alert alert-danger">
インテグレーションが 2026-03-10 より前にインストールされた場合は、すべての DORA Metrics が正しく計算されるように、<a href="https://github.com/DataDog/azdevops-sci-hooks">Webhook インストールセットアップスクリプト</a>を再度実行します。エラーが発生した場合は、サポートに問い合わせる前にスクリプトを再実行します。
</div>

[Azure DevOps Source Code インテグレーション][1]がまだインストールされていない場合は、[Azure DevOps Source Code インテグレーションタイル][2]でインストールします。

インテグレーションをセットアップするには:

1. Datadog で [Azure DevOps Source Code インテグレーションタイル][2]を開きます。

2. {{< ui >}}Configuration{{< /ui >}}タブを選択し、{{< ui >}}Connect Microsoft Entra App{{< /ui >}}をクリックします。

3. セットアップ手順に従います。

4. {{< ui >}}Add Organizations{{< /ui >}}をクリックします。

5. リポジトリのインストール手順に従い、[**セットアップスクリプトを実行**][3]します。スクリプトを実行しない場合、プルリクエストが作成される前に行われたコミットは、そのプルリクエストに関連付けられません。

6. スクリプトが完了したら、タイルでインテグレーションのステータスを確認します。接続されたリポジトリとプロジェクトがリストに表示されます。

**注**: Azure DevOps はプルリクエストのラベルを Datadog に送信しません。[変更失敗検知][5]と [AI Impact における PR ラベル検知][4]の PR ラベルルールは、Azure DevOps リポジトリでは利用できません。

[1]: https://docs.datadoghq.com/ja/integrations/azure-devops-source-code/#connect-microsoft-entra-app
[2]: https://app.datadoghq.com/integrations?search=azure%20devops&integrationId=azure-devops-source-code&subPath=configuration
[3]: https://github.com/DataDog/azdevops-sci-hooks
[4]: /ja/delivery_performance/ai_impact/setup/#pr-label-detection

{{% /tab %}}

{{% tab "Bitbucket" %}}

<div class="alert alert-warning">
Bitbucket Cloud Premiumのみがサポートされています。Bitbucket Data Center と Bitbucket Server はサポート<strong>されていません</strong>。
</div>

[Bitbucket Cloud Source Code インテグレーション][1]がまだインストールされていない場合は、[Bitbucket Cloud Source Code インテグレーションタイル][2]でインストールします。

[セットアップ][3]中にワークスペースアクセストークンを作成する際は、少なくとも以下のスコープを付与します:

- {{< ui >}}Account{{< /ui >}}: {{< ui >}}Read{{< /ui >}}
- {{< ui >}}Repositories{{< /ui >}}: {{< ui >}}Read{{< /ui >}}
- {{< ui >}}Pull requests{{< /ui >}}: {{< ui >}}Read{{< /ui >}}
- {{< ui >}}Webhooks{{< /ui >}}: {{< ui >}}Read and write{{< /ui >}}

[1]: /ja/integrations/bitbucket-source-code/
[2]: https://app.datadoghq.com/integrations/bitbucket-source-code/
[3]: /ja/integrations/bitbucket-source-code/#setup

{{% /tab %}}

{{% tab "その他の Git プロバイダー" %}}

[`datadog-ci git-metadata upload`][1]コマンドを使用して、Gitリポジトリのメタデータをアップロードできます。
このコマンドが実行されると、DatadogはリポジトリURL、現在のブランチのコミットSHA、および追跡対象のファイルパスのリストを受け取ります。

新しいコミットごとに CI でこのコマンドを実行します。特定のコミット SHA に対してデプロイが実行される場合は、デプロイイベントが送信される**前**に、そのコミットに対して `datadog-ci git-metadata upload` コマンドが実行されるようにします。

<div class="alert alert-danger">
次の <code>--no-gitsync</code> オプションを <code>datadog-ci git-metadata upload</code> コマンドに指定しません。
そのオプションが含まれていると、コミット情報がDatadogに送信されず、変更のリードタイムメトリクスが計算されません。
</div>

コマンドの出力結果を確認することで、コマンドが正しく設定されているかを検証できます。正しい出力の例は以下のとおりです:

```
Reporting commit 007f7f466e035b052415134600ea899693e7bb34 from repository git@github.com:organization/example-repository.git.
180 tracked file paths will be reported.
✅  Handled in 0.077 seconds.
```

[1]: https://github.com/DataDog/datadog-ci/tree/master/packages/base/src/commands/git-metadata
{{% /tab %}}
{{< /tabs >}}

### 同一リポジトリ内の複数サービスへの対応 {#handling-multiple-services-in-the-same-repository}

複数のサービスのソースコードが同一リポジトリ内に存在する場合、デプロイされる特定のサービスに影響を与えるコミットのみを考慮して変更のリードタイムを計算するには、追加の操作が必要です。

サービスに影響を与えるコミットのみを測定対象とするには、以下のいずれかの方法で[エンティティ定義][4]にサービスのソースコードの場所を宣言します。

- **[コードの場所](#declare-code-locations-schema-v3) (推奨)**: `datadog.codeLocations` 属性は、サービスをリポジトリと glob パスパターンのリストに明示的にマッピングします。これには[エンティティスキーマv3][7]が必要です。
- **[リポジトリリンク](#declare-a-repository-link)**: リポジトリリンクは、完全なリポジトリ URL を使用してアプリケーションフォルダーを指します。単一のパスパターンがそれから自動的に導出されます。

両方がサービスに対して定義されている場合、コミットのフィルタリングには`datadog.codeLocations`のみが使用されます。

#### コードの場所を宣言する (スキーマ v3) {#declare-code-locations-schema-v3}

`datadog.codeLocations` 属性は、サービスコードを含むリポジトリと、そのリポジトリ内でサービスに属する `paths` を [globs][8] のリストとして指定します。

{{< code-block lang="yaml" filename="entity.datadog.yaml" >}}
apiVersion: v3
kind: service
metadata:
  name: shopist
datadog:
  codeLocations:
    - repositoryURL: https://github.com/organization/example-repository.git
      paths:
        - src/apps/shopist/**
        - src/libs/utils/**
{{< /code-block >}}

この例では、`shopist` サービスの DORA Metrics は、`src/apps/shopist/**` または `src/libs/utils/**` 内の変更を含む Git コミットのみを考慮します。リポジトリ内のすべてのパスを含めるには、`paths` の唯一のエントリとして `**` を使用します。

エンティティ定義で v1、v2、v2.1、または v2.2 を使用している場合は、[サービス定義を v3 に移行する][7]を参照して変換します。

#### リポジトリリンクを宣言する {#declare-a-repository-link}

エンティティ定義にアプリケーションフォルダーへの **完全な** リポジトリ URL が含まれている場合、単一のパスパターンが自動的に使用されます。リンクタイプは **repo** である必要があり、リンク名は "Source" またはサービス名(以下の例では `shopist`)である必要があります。`provider` をソースコードプロバイダーに設定します: `github`、`gitlab`、`azure`、または `bitbucket`。

**例(スキーマバージョン v2.2):**

{{< code-block lang="yaml" filename="service.datadog.yaml" >}}
links:
  - name: shopist
    type: repo
    provider: github
    url: https://github.com/organization/example-repository/tree/main/src/apps/shopist
{{< /code-block >}}

`shopist` サービスの DORA Metrics は、`src/apps/shopist/**` 内の変更を含む Git コミットのみを考慮します。

どのパスをサービスにマッピングするかをより詳細に制御するには、代わりに [コードロケーション](#declare-code-locations-schema-v3) を宣言します。

## Change Failure Detection {#customize-change-failure-detection}

DORA Metrics は、失敗したデプロイメントを自動的に識別し、変更失敗率と失敗したデプロイメントの復旧時間を計算します。

### 仕組み{#how-it-works}

[Change Failure Detection][5] は、修正のためのデプロイメントを識別し、その修正対象のデプロイメントと関連付けることで、設定なしで機能します。

**自動検知 (設定不要)**:
- **ロールバック**: 以前にデプロイされたバージョンが再デプロイされたときに自動的に検知されます。

**カスタムルール (カスタマイズ可能)**:
- **ロールフォワード**: リバート PR やホットフィックスラベルなどの一般的なパターンに一致するデフォルトルールによって検知されます。チーム固有のワークフローや修正パターンに合わせて、[[DORA settings] (DORA 設定)][6] でこれらのルールをカスタマイズできます。

検知の仕組みとルールのカスタマイズ方法について詳しくは、[Change Failure Detection のドキュメント][5] を参照します。

## 追加設定 {#additional-configuration}

Delivery Performance の全般設定では、リポジトリ内の自動化ボットも識別します。その設定は、DORA Metrics と AI Impact の両方に影響します。詳細については、[自動化ボットの識別][9] を参照します。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/ci/dora
[2]: /ja/internal_developer_portal/catalog/
[3]: /ja/internal_developer_portal/catalog/entity_model/
[4]: /ja/internal_developer_portal/catalog/entity_model/
[5]: /ja/delivery_performance/dora_metrics/change_failure_detection/
[6]: https://app.datadoghq.com/ci/settings/dora
[7]: /ja/internal_developer_portal/catalog/entity_model/v3_migration/
[8]: https://en.wikipedia.org/wiki/Glob_(programming)
[9]: /ja/delivery_performance/ai_impact/setup/#identify-automation-bots
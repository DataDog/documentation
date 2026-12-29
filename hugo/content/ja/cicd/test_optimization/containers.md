---
aliases:
- /ja/continuous_integration/setup_tests/containers
- /ja/continuous_integration/tests/containers
- /ja/tests/containers/
further_reading:
- link: /tests
  tag: ドキュメント
  text: テスト最適化について学ぶ
title: コンテナ内のテスト
---
## 概要 {#overview}

CI (継続的インテグレーション) ジョブが [`docker run`][1] や [`docker-compose`][2] のようなコマンドを使用して別のコンテナでテストプロセスを起動する場合は、このガイドを使用します。Datadog SDK (ソフトウェア開発キット) がビルド情報を検出できるように、CI プロバイダーの環境変数をテストコンテナに転送します。

CI プロバイダーの組み込み Docker ベースエグゼキューターは、ジョブの主要な実行環境です。そのジョブ内のコマンドが別のコンテナでテストを起動しない限り、このガイドは適用されません。また、コンテナがデータベースなどのサポートサービスのみを提供する場合には適用されません。

[言語ごとのテストインストルメンテーション手順][3] で必要とされるすべての変数を転送します。これには以下が含まれます。

- コンテナがアクセス可能な `DD_SERVICE`、`DD_ENV`、および有効な `DD_TRACE_AGENT_URL` などの SDK 設定
- `RUBYOPT`、`NODE_OPTIONS`、または Java ツールオプションなどのランタイムインジェクション変数

CI ジョブで設定された変数や自動インストルメンテーションステップによってエクスポートされた変数は、そのジョブによって起動されたコンテナ内では自動的に利用できません。

## インストルメンテーション方法の選択 {#choose-an-instrumentation-method}

自動インストルメンテーションは CI エグゼキューター上で実行され、別途起動されたテストコンテナには自動的に引き継がれません。

- **現在の CI ジョブでビルドされたイメージ:** イメージビルドの前に自動インストルメンテーションを実行します。この方法は、ビルドがインテグレーションによって生成されたトレーサーアーティファクトや依存関係の変更をコピーし、そのランタイム変数を転送する場合にのみ使用します。それ以外の場合は、手動インストルメンテーションを使用します。
- **事前ビルド済みイメージ:** ジョブがイメージタグまたはダイジェストをプルまたは参照するだけの場合は、手動インストルメンテーションを使用します。リポジトリ内の Dockerfile は、ジョブがテストイメージのビルドに使用しない限り、対象になりません。

## 環境変数の管理 {#manage-environment-variables}

この表は、SDK の設定に使用できる環境変数のリストであり、すべてを網羅したものではありません。

{{< tabs >}}
{{% tab "AppVeyor" %}}

| 環境変数                          | 説明                                                                                                 |
|-----------------------------------------------|-------------------------------------------------------------------------------------------------------------|
| `APPVEYOR`                                   | ビルドが AppVeyor 環境で実行されているかどうかを示します。`True` (Ubuntu イメージの場合は `true`) に設定します。   |
| `APPVEYOR_BUILD_ID`                          | AppVeyor ビルドの一意の識別子。                                                                 |
| `APPVEYOR_BUILD_NUMBER`                      | AppVeyor によって割り当てられ、新しいビルドごとに増加するビルド番号。                                 |
| `APPVEYOR_BUILD_FOLDER`                      | リポジトリがクローンされるディレクトリへのパス。                                                    |
| `APPVEYOR_REPO_PROVIDER`                     | リポジトリのソース管理プロバイダーを指定します (`github`、`bitbucket`、`kiln` など)。        |
| `APPVEYOR_REPO_NAME`                         | リポジトリの名前 (形式: `owner-name/repo-name`)。                                             |
| `APPVEYOR_REPO_BRANCH`                       | ビルド対象のリポジトリのブランチ。プルリクエストの場合、PR (プルリクエスト) がマージされるベースブランチとなります。   |
| `APPVEYOR_REPO_COMMIT`                       | 現在のビルドのコミット ID (SHA)。                                                                    |
| `APPVEYOR_REPO_TAG_NAME`                     | タグによって開始されたビルドのタグ名。この変数は、ビルドがタグによってトリガーされていない場合は未定義となります。 |
| `APPVEYOR_PULL_REQUEST_HEAD_REPO_BRANCH`     | プルリクエストの元となったリポジトリのブランチ。                                        |
| `APPVEYOR_REPO_COMMIT_MESSAGE`               | 現在のビルドに関連付けられたコミットメッセージ。                                                        |
| `APPVEYOR_REPO_COMMIT_MESSAGE_EXTENDED`      | 拡張コミットメッセージ (最初の改行以降のテキストを含む)。                                  |
| `APPVEYOR_REPO_COMMIT_AUTHOR`                | コミット作成者の名前。                                                                        |
| `APPVEYOR_REPO_COMMIT_AUTHOR_EMAIL`          | コミット作成者のメールアドレス。                                                                      |

AppVeyor がすべてのビルドに対して設定する環境変数の包括的なリストについては、[AppVeyor 公式ドキュメント][101] を参照してください。


[101]: https://www.appveyor.com/docs/environment-variables/

{{% /tab %}}
{{% tab "Azure Pipelines" %}}

| 環境変数                  | 説明                                                                                             |
|-------------------------------------------|-------------------------------------------------------------------------------------------------------------|
| `TF_BUILD`                                | ビルドが Azure Pipelines で実行されていることを示します。                                                    |
| `BUILD_DEFINITIONNAME`                    | ビルドパイプラインの名前。                                                                            |
| `BUILD_BUILDID`                           | 完了したビルドのレコード ID。                                                              |
| `BUILD_SOURCESDIRECTORY`                  | ソースコードファイルがダウンロードされるエージェント上のローカルパス。                                    |
| `BUILD_REPOSITORY_URI`                    | ビルドをトリガーしたリポジトリの URL。                                                                     |
| `BUILD_SOURCEBRANCH`                      | ビルドをトリガーしたリポジトリ内で、ビルドがキューに入れられたブランチ。                                                |
| `BUILD_SOURCEVERSION`                     | このビルドに含まれる、ビルドをトリガーしたリポジトリの最新のバージョン管理上の変更。                   |
| `BUILD_SOURCEVERSIONMESSAGE`              | ビルドをトリガーしたリポジトリのコミットまたはチェンジセットのコメント。                                            |
| `BUILD_REQUESTEDFORID`                    | ビルドをトリガーしたユーザーの ID。                                                                |
| `BUILD_REQUESTEDFOREMAIL`                 | ビルドをトリガーしたユーザーのメールアドレス。                                                             |
| `SYSTEM_TEAMFOUNDATIONSERVERURI`          | Team Foundation Server または Azure DevOps Services アカウントの URI。                                   |
| `SYSTEM_TEAMPROJECTID`                    | ビルドのチームプロジェクトの ID。                                                                  |
| `SYSTEM_JOBID`                            | 実行中のジョブの ID。                                                                          |
| `SYSTEM_TASKINSTANCEID`                   | ジョブ内のタスクインスタンスの ID。                                                                |
| `SYSTEM_PULLREQUEST_SOURCEREPOSITORYURI`  | プルリクエストのソースリポジトリの URL。                                                     |
| `SYSTEM_PULLREQUEST_SOURCEBRANCH`         | プルリクエストのソースブランチ。                                                                     |
| `SYSTEM_PULLREQUEST_SOURCECOMMITID`       | プルリクエストにおけるソースブランチのコミット ID。                                                    |
| `SYSTEM_STAGEDISPLAYNAME`                 | パイプラインにおけるステージの表示名。                                                             |
| `SYSTEM_JOBDISPLAYNAME`                   | パイプラインにおけるジョブの表示名。                                                               |

すべてのビルドに対して Azure DevOps Pipelines によって設定される環境変数の包括的なリストについては、[公式 Azure ドキュメント][101] を参照してください。


[101]: https://docs.microsoft.com/en-us/azure/devops/pipelines/build/variables?view=azure-devops
{{% /tab %}}
{{% tab "Bitbucket Pipelines" %}}

| 環境変数               | 説明                                                                                                                                                      |
|------------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `BITBUCKET_PIPELINE_UUID`          | パイプラインの UUID。                                                                                                                                       |
| `BITBUCKET_BUILD_NUMBER`           | ビルドの一意の識別子。これはビルドごとに増加し、一意のアーティファクト名を作成するために使用できます。                                               |
| `BITBUCKET_CLONE_DIR`              | Docker コンテナ内でリポジトリがクローンされるディレクトリの絶対パス。                                                               |
| `BITBUCKET_REPO_FULL_NAME`         | リポジトリのフルネーム (http://bitbucket.org/ の後に続くすべて)。                                                                            |
| `BITBUCKET_GIT_SSH_ORIGIN`         | SSH オリジン (例: `git@bitbucket.org:/<workspace>/<repo>.git`)。                                                                                      |
| `BITBUCKET_COMMIT`                 | ビルドを開始したコミットのコミットハッシュ。                                                                                                          |
| `BITBUCKET_BRANCH`                 | ソースブランチ。この値はブランチでのみ利用可能です。タグやカスタムパイプラインに対するビルドでは利用できません。                                        |
| `BITBUCKET_TAG`                    | ビルドを開始したコミットのタグ。この値はタグでのみ利用可能です。ブランチに対するビルドでは利用できません。                                 |


すべてのビルドに対して Bitbucket によって設定される環境変数の包括的なリストについては、[公式 Bitbucket ドキュメント][101] を参照してください。

[101]: https://support.atlassian.com/bitbucket-cloud/docs/variables-and-secrets/

{{% /tab %}}
{{% tab "Bitrise" %}}

| 環境変数                | 説明                                                                                                      |
|-------------------------------------|------------------------------------------------------------------------------------------------------------------|
| `BITRISE_BUILD_SLUG`                | bitrise.io 上のビルドを一意に識別するスラッグ。ビルド URL の一部です。                            |
| `BITRISE_TRIGGERED_WORKFLOW_ID`     | 手動か自動かを問わず提供される、トリガーされた Workflow の ID。|
| `BITRISE_BUILD_NUMBER`              | bitrise.io 上のビルドのビルド番号。                                                                        |
| `BITRISE_BUILD_URL`                 | bitrise.io 上のビルドの URL。                                                                             |
| `BITRISE_SOURCE_DIR`                | ベース作業ディレクトリへのパス。デフォルトでは、別の値を指定しない限り、Bitrise が実行されるディレクトリになります。|
| `GIT_REPOSITORY_URL`                | アプリをホストしている Git リポジトリの URL。                                                              |
| `BITRISE_GIT_COMMIT`                | 該当する場合、ビルドをトリガーした Git コミットのコミットハッシュ。                                    |
| `GIT_CLONE_COMMIT_HASH`             | ビルドが使用するコミット (クローンされたコミット) のハッシュ。                                                 |
| `BITRISEIO_GIT_BRANCH_DEST`         | プルリクエストによってトリガーされたビルドでのみ使用される、ビルドをトリガーしたプルリクエストの宛先またはターゲットブランチ。|
| `BITRISE_GIT_BRANCH`                | Bitrise によってビルドされる Git ブランチ (例: `main`)。                                                   |
| `BITRISE_GIT_TAG`                   | ビルドが Git タグによってトリガーされた場合、この環境変数に使用されたタグが格納されます。                                         |
| `BITRISE_GIT_MESSAGE`               | コミットメッセージ、プルリクエストのタイトル、または手動でビルドをトリガーした際に指定したメッセージです。       |
| `BITRISE_APP_TITLE`                 | bitrise.io 上のアプリのタイトルです。                                                                            |
| `GIT_CLONE_COMMIT_MESSAGE_SUBJECT`  | クローンされたコミットのコミットメッセージの件名です。                                                         |
| `GIT_CLONE_COMMIT_MESSAGE_BODY`     | クローンされたコミットのコミットメッセージの本文(内容)です。                                                  |
| `GIT_CLONE_COMMIT_AUTHOR_NAME`      | クローンされたコミットの作成者名です。                                                                    |
| `GIT_CLONE_COMMIT_AUTHOR_EMAIL`     | クローンされたコミットの作成者のメールアドレスです。                                                                   |
| `GIT_CLONE_COMMIT_COMMITER_NAME`    | クローンされたコミットのコミッターの名前です。                                                                 |
| `GIT_CLONE_COMMIT_COMMITER_EMAIL`   | クローンされたコミットのコミッターのメールアドレスです。                                                                |


すべてのビルドに対して Bitrise が設定する環境変数の包括的なリストについては、[Bitrise 公式ドキュメント][101]を参照します。


[101]: https://devcenter.bitrise.io/en/references/available-environment-variables.html

{{% /tab %}}
{{% tab "Buildkite" %}}

| 環境変数          | 説明                                                                                     |
|-------------------------------|-------------------------------------------------------------------------------------------------|
| `BUILDKITE`                   | 常に true。                                                                                  |
| `BUILDKITE_PIPELINE_SLUG`     | URL で使用される Buildkite 上のパイプラインスラッグ。                                                |
| `BUILDKITE_JOB_ID`            | このジョブに対して Buildkite が使用する内部 UUID。                                                  |
| `BUILDKITE_BUILD_ID`          | ビルドの UUID。                                                                         |
| `BUILDKITE_BUILD_NUMBER`      | ビルド番号。この番号はビルドごとに増加し、各パイプライン内で一意です。  |
| `BUILDKITE_BUILD_URL`         | Buildkite 上のこのビルドの URL。                                                            |
| `BUILDKITE_BUILD_CHECKOUT_PATH` | エージェントがこのビルドのためにコードをチェックアウトしたパス。                            |
| `BUILDKITE_REPO`              | パイプラインのリポジトリ。                                                                 |
| `BUILDKITE_COMMIT`            | ビルドの Git コミットオブジェクト。                                                             |
| `BUILDKITE_BRANCH`            | ビルド対象のブランチ。                                                                        |
| `BUILDKITE_TAG`               | タグからビルドがトリガーされた場合、ビルド対象のタグ名。                       |
| `BUILDKITE_MESSAGE`           | ビルドに関連付けられたメッセージ（通常はコミットメッセージ）。                            |
| `BUILDKITE_BUILD_AUTHOR`      | ビルド対象のコミットを作成したユーザーの名前。                                     |
| `BUILDKITE_BUILD_AUTHOR_EMAIL`| ビルド対象のコミットを作成したユーザーの通知用メールアドレス。                       |
| `BUILDKITE_BUILD_CREATOR`     | ビルドを作成したユーザーの名前。                                                    |
| `BUILDKITE_BUILD_CREATOR_EMAIL` | ビルドを作成したユーザーの通知用メールアドレス。                                    |
| `BUILDKITE_AGENT_ID`          | エージェントのUUID。                                                                         |
| `BUILDKITE_AGENT_META_DATA_*` | 各エージェントタグの値。タグ名は変数名の末尾に追加されます。          |


Buildkite がすべてのビルドに対して設定する環境変数の包括的なリストについては、[Buildkite 公式ドキュメント][101]を参照します。

[101]: https://buildkite.com/docs/pipelines/environment-variables

{{% /tab %}}
{{% tab "CircleCI" %}}

| 環境変数         | 説明                                                                                           |
|------------------------------|-------------------------------------------------------------------------------------------------------|
| `CIRCLECI`                    | ビルドが CircleCI で実行されているかどうかを示します。常に `true` に設定されます。                               |
| `CIRCLE_PROJECT_REPONAME`     | ビルド対象のリポジトリ名。                                                              |
| `CIRCLE_BUILD_NUM`           | 現在のジョブ番号。ジョブ番号は各ジョブで一意です。                                 |
| `CIRCLE_BUILD_URL`           | CircleCI 上の現在のジョブの URL。                                                             |
| `CIRCLE_WORKFLOW_ID`         | 現在のジョブのワークフローインスタンスの一意の識別子。                                     |
| `CIRCLE_WORKING_DIRECTORY`   | コードがチェックアウトされる作業ディレクトリへのパス。                                      |
| `CIRCLE_REPOSITORY_URL`      | ビルド対象のリポジトリの URL。                                                                |
| `CIRCLE_SHA1`                | 現在のビルドの最後のコミットの SHA1 ハッシュ。                                                |
| `CIRCLE_BRANCH`              | ビルド対象のリポジトリのブランチ。                                                             |
| `CIRCLE_TAG`                 | 現在のビルドがタグによってトリガーされた場合のタグ名で、それ以外の場合は空です。                     |
| `CIRCLE_JOB`                 | 現在のジョブ名。                                                                         |


すべてのビルドに対して CircleCI が設定する環境変数の包括的なリストについては、[CircleCI 公式ドキュメント][101]を参照します。


[101]: https://circleci.com/docs/variables/

{{% /tab %}}
{{% tab "Codefresh" %}}

| 環境変数         | 説明                                                                                           |
|------------------------------|-------------------------------------------------------------------------------------------------------|
| `CF_BUILD_ID`                | ビルドの一意の ID。                                                                          |
| `CF_PIPELINE_NAME`           | パイプラインのフルパス（プロジェクトが割り当てられている場合は、そのプロジェクトを含む）。                |
| `CF_BUILD_URL`               | Codefresh 内のビルドへの URL。                                                                   |
| `CF_STEP_NAME`               | ステップ名(例: 「MyUnitTests」)。                                                    |
| `CF_BRANCH`                  | 実行時のメインパイプラインに関連付けられた Git リポジトリのブランチ名またはタグ。|
| `CF_REVISION`                | 実行時のメインパイプラインの Git リポジトリのリビジョン。                  |


すべてのビルドに対して Codefresh が設定する環境変数の包括的なリストについては、[Codefresh 公式ドキュメント][101]を参照します。


[101]: https://codefresh.io/docs/docs/pipelines/variables/

{{% /tab %}}
{{% tab "GitHub Actions" %}}

| 環境変数       | 説明                                                                                           |
|----------------------------|-------------------------------------------------------------------------------------------------------|
| `GITHUB_ACTION`            | 現在実行中のアクション名、またはステップの ID。例: `repo-owner_name-of-action-repo`。|
| `GITHUB_SERVER_URL`        | GitHub サーバーの URL。例: `https://github.com`。                                      |
| `GITHUB_RUN_ID`            | リポジトリ内の各ワークフロー実行に対する一意の番号。例: `1658821493`。                |
| `GITHUB_RUN_NUMBER`        | リポジトリ内の特定のワークフローの各実行に対する一意の番号。例: `3`。             |
| `GITHUB_RUN_ATTEMPT`       | 特定のワークフロー実行の各試行に対する一意の番号。例: `3`。                     |
| `GITHUB_WORKFLOW`          | ワークフローの名前。例: `My test workflow`。                                           |
| `GITHUB_WORKSPACE`         | ランナー上のステップのデフォルト作業ディレクトリ。例: `/home/runner/work/my-repo-name/my-repo-name`。|
| `GITHUB_REPOSITORY`        | 所有者とリポジトリ名。例: `octocat/Hello-World`。                                   |
| `GITHUB_SHA`               | ワークフローをトリガーしたコミットSHA。例: `ffac537e6cbbf934b08745a378932722df287a53`。|
| `GITHUB_HEAD_REF`          | プルリクエストのヘッドリファレンスまたはソースブランチ（`pull_request`または`pull_request_target`イベントの場合のみ設定されます）。例: `feature-branch-1`。|
| `GITHUB_REF`               | ワークフローをトリガーしたブランチまたはタグの完全なリファレンス。例: `refs/heads/feature-branch-1`。|
| `GITHUB_JOB`               | 現在のジョブのジョブ ID。例: `greeting_job`。                                          |
| `JOB_CHECK_RUN_ID`         | 現在のジョブのチェックラン ID。Datadog Test Optimization GitHub Action は、後続のステップのためにこの変数をエクスポートします。手動で計測する場合は、`JOB_CHECK_RUN_ID: ${{ job.check_run_id }}`.|


GitHub Actions がすべてのビルドに設定する環境変数の包括的なリストについては、[GitHub 公式ドキュメント][101]を参照します。


[101]: https://docs.github.com/en/actions/writing-workflows/choosing-what-your-workflow-does/variables#default-environment-variables

{{% /tab %}}
{{% tab "GitLab CI" %}}

| 環境変数              | 説明                                                                                              |
|-----------------------|----------------------------------------------------------------------------------------------------------|
| `GITLAB_CI`           | CI/CD で実行されるすべてのジョブで使用可能です。`true` が利用可能な場合。                                       |
| `CI_PIPELINE_ID`      | 現在のパイプラインのインスタンスレベルの ID。この ID は、GitLab インスタンス上のすべてのプロジェクトで一意です。|
| `CI_PIPELINE_URL`     | パイプライン詳細の URL。                                                                      |
| `CI_PIPELINE_IID`     | 現在のパイプラインのプロジェクトレベルの IID (内部 ID)。現在のプロジェクト内でのみ一意です。     |
| `CI_PROJECT_PATH`     | プロジェクト名を含むプロジェクトの名前空間。                                                    |
| `CI_PROJECT_URL`      | プロジェクトの HTTP(S) アドレス。                                                                      |
| `CI_PROJECT_DIR`      | リポジトリのクローン先であり、ジョブの実行場所でもあるフルパス。                                  |
| `CI_JOB_STAGE`        | ジョブのステージ名。                                                                           |
| `CI_JOB_NAME`         | ジョブの名前。                                                                                    |
| `CI_JOB_URL`          | ジョブ詳細の URL。                                                                                    |
| `CI_JOB_ID`           | GitLab インスタンス内のすべてのジョブで一意となる、ジョブの内部 ID。                              |
| `CI_RUNNER_ID`        | 使用されているランナーの一意の ID。                                                                 |
| `CI_RUNNER_TAGS`      | ランナータグのカンマ区切りリスト。                                                             |
| `CI_REPOSITORY_URL`   | CI/CD ジョブトークンを使用してリポジトリを Git クローン(HTTP)するためのフルパスです。                                 |
| `CI_COMMIT_SHA`       | プロジェクトのビルド対象となるコミットリビジョンです。                                                           |
| `CI_COMMIT_REF_NAME`  | プロジェクトのビルド対象となるブランチ名またはタグ名です。                                                       |
| `CI_COMMIT_BRANCH`    | コミットのブランチ名です。ブランチパイプラインで使用可能です。                                                  |
| `CI_COMMIT_TAG`       | コミットのタグ名です。タグのパイプラインでのみ使用可能です。                                              |
| `CI_COMMIT_AUTHOR`    | Name <email> 形式のコミット作成者です。                                                        |
| `CI_COMMIT_MESSAGE`   | コミットメッセージの全文です。                                                                              |
| `CI_COMMIT_TIMESTAMP` | ISO 8601 形式のコミットのタイムスタンプです。例: 2022-01-31T16:47:55Z。デフォルトは UTC です。 |


GitLab CI がすべてのビルドに設定する環境変数の包括的なリストについては、[GitLab 公式ドキュメント][101]を参照します。


[101]: https://docs.gitlab.com/ee/ci/variables/predefined_variables.html
{{% /tab %}}
{{% tab "Jenkins" %}}

| 環境変数              | 説明                                                                                              |
|-----------------------|----------------------------------------------------------------------------------------------------------|
| `JENKINS_URL`         | ビルドを実行している Jenkins マスターの URL です。                                                |
| `BUILD_TAG`           | 識別しやすいように、`jenkins-${JOB_NAME}-${BUILD_NUMBER}` 形式の文字列です。                   |
| `BUILD_NUMBER`        | 「153」のような現在のビルド番号です。                                                                |
| `BUILD_URL`           | このビルドの結果を確認できる URL です(例: http://buildserver/jenkins/job/MyJobName/666/)。|
| `WORKSPACE`           | ワークスペースの絶対パスです。                                                                      |
| `JOB_NAME`            | このビルドのプロジェクト名です。                                                                 |
| `JOB_URL`             | ジョブ詳細の URL です。                                                                           |
| `GIT_URL`             | リポジトリに使用される Git URL です(git@github.com:user/repo.git や https://github.com/user/repo.git など)。|
| `GIT_URL_1`           | 複数のリポジトリが構成されている場合、最初の Git リポジトリの URL です。                           |
| `GIT_COMMIT`          | ビルドのためにチェックアウトされたコミットの Git ハッシュです。                                                   |
| `GIT_BRANCH`          | ビルドのためにチェックアウトされた Git ブランチです。                                                      |
| `NODE_NAME`           | ビルドが実行されているノードの名前です。マスターノードの場合は 'master' です。                      |
| `NODE_LABELS`         | ノードに割り当てられたラベルのカンマ区切りリストです。                                                  |
| `DD_CUSTOM_TRACE_ID`  | Jenkins Datadog Plugin がトレース ID 用に設定するカスタム変数です。                                       |
| `DD_CUSTOM_PARENT_ID` | Jenkins Datadog Plugin が親 ID 用に設定するカスタム変数です。                                       |


Jenkins がすべてのビルドに設定する環境変数の包括的なリストについては、[Jenkins 公式ドキュメント][101]を参照します。


[101]: https://www.jenkins.io/doc/book/pipeline/jenkinsfile/#using-environment-variables
[102]: https://github.com/jenkinsci/datadog-plugin

{{% /tab %}}
{{% tab "TeamCity" %}}

| 環境変数                     | 説明                                                                                                  |
|------------------------------|--------------------------------------------------------------------------------------------------------------|
| `TEAMCITY_VERSION`           | TeamCity サーバーのバージョンです。                                                                       |
| `TEAMCITY_BUILDCONF_NAME`    | 現在のビルドが属するビルド構成の名前です。                                          |
| `BUILD_URL`                  | 現在のビルドへのリンクです。                                                                            |

TeamCity がすべてのビルドに設定する環境変数の包括的なリストについては、[TeamCity 公式ドキュメント][101]を参照します。


[101]: https://www.jetbrains.com/help/teamcity/predefined-build-parameters.html

{{% /tab %}}
{{% tab "Travis CI" %}}

| 環境変数                     | 説明                                                                                           |
|------------------------------|-------------------------------------------------------------------------------------------------------|
| `TRAVIS`                     | ビルドが Travis CI 上で実行されていることを示すため、常に `true` に設定されます。                             |
| `TRAVIS_BUILD_ID`            | Travis CI が内部で使用する現在のビルドの ID です。                                            |
| `TRAVIS_BUILD_NUMBER`        | 現在のビルドの番号です。例：`4`。                                                   |
| `TRAVIS_BUILD_WEB_URL`       | ビルドログへのURLです。                                                                                |
| `TRAVIS_BUILD_DIR`           | ビルド対象のリポジトリがワーカー上にコピーされたディレクトリへの絶対パスです。   |
| `TRAVIS_JOB_WEB_URL`         | ジョブログへのURLです。                                                                                  |
| `TRAVIS_REPO_SLUG`           | 現在ビルド中のリポジトリのスラッグ(形式: `owner_name/repo_name`)です。                  |
| `TRAVIS_COMMIT`              | 現在のビルドがテストしているコミットです。                                                        |
| `TRAVIS_BRANCH`              | プッシュビルドの場合、ブランチ名です。PR ビルドの場合、PR のターゲットとなるブランチ名です。   |
| `TRAVIS_TAG`                 | 現在のビルドが Git タグに対するものである場合、この変数にはタグ名が設定され、それ以外の場合は空です。|
| `TRAVIS_PULL_REQUEST_SLUG`   | 現在のジョブがプルリクエストである場合、その PR の元となったリポジトリのスラッグです。       |
| `TRAVIS_PULL_REQUEST_BRANCH` | 現在のジョブがプルリクエストである場合、その PR の元となったブランチ名です。           |
| `TRAVIS_COMMIT_MESSAGE`      | コミットの件名と本文(折り返しなし)です。                                                              |



Travis CI がすべてのビルドに設定する環境変数の包括的なリストについては、[Travis CI 公式ドキュメント][101]を参照します。


[101]: https://docs.travis-ci.com/user/environment-variables/#default-environment-variables

{{% /tab %}}
{{% tab "Buddy CI" %}}

| 環境変数                                | 説明                                                                                           |
|-----------------------------------------|-------------------------------------------------------------------------------------------------------|
| `BUDDY`                                 | 現在の環境が Buddy 環境であるかどうかを表します。例: `true`。   |
| `BUDDY_SCM_URL`                         | プロジェクトと同期されているリポジトリの URL です。例: `https://github.com/githubaccount/repository`。|
| `BUDDY_EXECUTION_REVISION`              | 現在のパイプライン実行のコミットの SHA1 ハッシュです。例: `46c360492d6372e5335300776806af412755871`。|
| `BUDDY_EXECUTION_BRANCH`                | 現在のパイプライン実行の Git ブランチ名です。例: `main`。            |
| `BUDDY_EXECUTION_TAG`                   | 現在のパイプライン実行の Git タグ名です(タグ付けされている場合)。例: `v1.0.1`。   |
| `BUDDY_PIPELINE_ID`                     | 実行されたパイプラインの ID です。例: `1`。                                            |
| `BUDDY_EXECUTION_ID`                    | 現在のパイプライン実行の ID です。例: `1`。                                    |
| `BUDDY_PIPELINE_NAME`                   | 実行されたパイプラインの名前です。例: `Deploy to Production`。                       |
| `BUDDY_EXECUTION_URL`                   | 現在のパイプライン実行の URL です。例: `https://app.buddy.works/my-workspace/my-project/pipelines/pipeline/1`。|
| `BUDDY_EXECUTION_REVISION_MESSAGE`      | 現在実行中のリビジョンのコミットメッセージです。例: `we need to write unit tests!`。|
| `BUDDY_EXECUTION_REVISION_COMMITTER_NAME` | 現在実行中のリビジョンのコミッターの名前です。例: `Mike Benson`。     |
| `BUDDY_EXECUTION_REVISION_COMMITTER_EMAIL` | 現在実行中のリビジョンのコミッターのメールアドレスです。例: `mike.benson@buddy.works`。 |


</br>

Buddy CI がすべてのビルドに設定する環境変数の包括的なリストについては、[Buddy CI 公式ドキュメント][101]を参照します。


[101]: https://buddy.works/docs/pipelines/environment-variables#default-environment-variables
{{% /tab %}}
{{< /tabs >}}

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.docker.com/engine/reference/run/
[2]: https://docs.docker.com/compose/reference/
[3]: /ja/tests/#setup
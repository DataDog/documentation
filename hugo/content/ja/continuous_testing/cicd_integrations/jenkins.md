---
aliases:
- /ja/synthetics/cicd_integrations/jenkins
description: CI/CD(継続的インテグレーション/継続的デリバリー) パイプラインで Continuous Testing テストを実行するように Jenkins
  インスタンスを構成します。
further_reading:
- link: https://www.datadoghq.com/blog/jenkins-testing/
  tag: ブログ
  text: Jenkins パイプラインで Datadog Synthetic テストを実行する
- link: /continuous_integration/setup_pipelines/jenkins/
  tag: ドキュメント
  text: Jenkins パイプラインでトレーシングを設定する
title: Jenkins
---
## 概要 {#overview}

Jenkins 環境に Continuous Testing テストを追加します。

Datadog では、SRE(サイト信頼性エンジニアリング) チームおよびインフラストラクチャチームと相談し、既存の Jenkins アーキテクチャを反映し、ビジネス要件に合わせてインストールをカスタマイズできるソリューションを決定することを推奨しています。

## セットアップ {#setup}

Jenkins 環境で Docker を使用するには、[Pipeline で Docker を使用する][1]を参照します。

### 前提条件 {#prerequisites}

* Node.js v10.24.1+
* [Config File Provider][2] を通じて Jenkins インスタンスにアップロードされたグローバル JSON(JavaScript Object Notation) 構成ファイル。Synthetics テスト設定のグローバルプロパティを定義するには、このファイルが必要です。

環境変数は、グローバル構成ファイル内に直接保存するか、[認証情報を使用する][3]ことができます。テスト構成の詳細については、[テストを構成する][4]を参照します。

このページの例では、`datadog-access-token` という名前の Jenkins 認証情報から [サービスアクセストークン][6]を読み取り、`DD_ACCESS_TOKEN` 環境変数として公開します。これには `datadog-ci` v5.29.0 以降が必要です。それより前のバージョンでは、代わりに `DATADOG_APP_KEY` にアクセストークンを設定します。

{{< partial name="synthetics/access-token-enforcement.html" >}}

### `@datadog/datadog-ci` パッケージの実行 {#run-the-datadogdatadog-ci-package}

Jenkins Node.js プラグインを使用して、Jenkins 環境内で Node.js と npm のパッケージをインストールして実行します。

既存の Datadog-Jenkins インテグレーションの詳細については、[Jenkins パイプラインでトレーシングを設定する][5]を参照します。

### Node.js のインストールを追加 {#add-a-nodejs-installation}

Jenkins のグローバル {{< ui >}}Configuration{{< /ui >}} パネルに移動し、{{< ui >}}Node.js{{< /ui >}} のインストールを追加します。

{{< img src="synthetics/cicd_integrations/jenkins/nodejs-installation.png" alt="Jenkins での Node.js インストール" style="width:80%;">}}

関連するすべての Node.js インストールに対して、`@datadog/datadog-ci` をグローバルにインストールします。

#### タグ {#tags}

Jenkins の宣言型パイプラインでタグを使用して Continuous Testing テストを実行するには、次の手順に従います。

{{< code-block lang="groovy" disable_copy="false" collapsible="true" >}}
pipeline {
   agent any
   stages {
       stage('Run e2e tests') {
           steps {
               withCredentials([string(credentialsId: 'datadog-access-token', variable: 'DD_ACCESS_TOKEN')]) {
                   nodejs(nodeJSInstallationName: 'Node 10.24.x') {
                       configFileProvider(
                           [configFile(fileId: 'config-file-id', variable: 'DATADOG_CI_CONFIG')]) {
                           sh 'datadog-ci synthetics run-tests -s "tag:e2e" --config $DATADOG_CI_CONFIG'
                       }
                   }
               }
           }
       }
   }
{{< /code-block >}}

#### カスタムテストファイル {#custom-test-file}

Jenkins の宣言型パイプラインでカスタムテストファイルを使用して Continuous Testing テストを実行するには、次の手順に従います。

{{< code-block lang="groovy" disable_copy="false" collapsible="true" >}}
pipeline {
   agent any
   stages {
       stage('Run e2e tests') {
           steps {
               withCredentials([string(credentialsId: 'datadog-access-token', variable: 'DD_ACCESS_TOKEN')]) {
                   nodejs(nodeJSInstallationName: 'Node 10.24.x') {
                       configFileProvider(
                           [configFile(fileId: 'config-file-id', variable: 'DATADOG_CI_CONFIG'), configFile(fileId: 'test-file-id', variable: 'DATADOG_CI_TEST_FILE')]) {
                           sh 'datadog-ci synthetics run-tests -f $DATADOG_CI_TEST_FILE --config $DATADOG_CI_CONFIG'
                       }
                   }
               }
           }
       }
   }
}
{{< /code-block >}}

次のような出力が得られます。

{{< img src="synthetics/cicd_integrations/jenkins/example-test-run.png" alt="Jenkins でのテスト実行例" style="width:80%;">}}

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.jenkins.io/doc/book/pipeline/docker/#using-docker-with-pipeline
[2]: https://plugins.jenkins.io/config-file-provider/
[3]: https://www.jenkins.io/doc/book/using/using-credentials/#adding-new-global-credentials
[4]: /ja/continuous_testing/cicd_integrations/configuration#configure-tests
[5]: /ja/continuous_integration/pipelines/jenkins/
[6]: /ja/account_management/service-access-tokens/
---
aliases:
- /ja/synthetics/cicd_integrations/gitlab
description: GitLab インスタンスを設定し、CI/CD パイプラインで Continuous Testing のテストを実行できるようにします。
further_reading:
- link: https://www.datadoghq.com/blog/monitor-ci-pipelines/
  tag: ブログ
  text: GitLab パイプラインでの Datadog Synthetic テストの実行
- link: /continuous_integration/pipelines/gitlab/
  tag: ドキュメント
  text: GitLab パイプラインでのトレーシングの設定
title: GitLab
---
## 概要 {#overview}

[GitLab][1] パイプラインで Continuous Testing のテストを実行し、デプロイをブロックし、ロールバックをトリガーすることで、重要なビジネスワークフローが期待どおりに機能しているときにコードが本番環境に追加されるようにします。

Continuous Testing のテストを [GitLab パイプライン][2] と統合するには、[datadog-ci npm パッケージ][3] を使用できます。

## セットアップ {#setup}

開始するには: 

1. サービスアカウントの [サービスアクセストークン][5] を作成し、GitLab プロジェクトのマスクされた `DD_ACCESS_TOKEN` 変数として追加します。
2. GitLab ランナーに Node.js のバージョン 10.24.1 以上がインストールされていることを確認してください。

このページの例では `--accessToken` フラグを使用しており、これには `datadog-ci` v5.29.0 以降が必要です。それより前のバージョンでは、`--appKey` を使用してアプリケーションキーの代わりにアクセストークンを渡します。

{{< partial name="synthetics/access-token-enforcement.html" >}}

詳細については、[CI/CD 統合構成][4] を参照してください。

## シンプルな構成 {#simple-configuration}

### テスト ID を使用したテストの実行 {#run-tests-using-test-ids}

{{< code-block lang="yaml" >}}
stages:
  - test
synthetic-tests:
  stage: test
  script:
    - npm install -g @datadog/datadog-ci
    - datadog-ci synthetics run-tests --accessToken "$DD_ACCESS_TOKEN" --public-id xtf-w5p-z5n --public-id eif-van-tu7
{{< /code-block >}}

### タグを使用したテストの実行 {#run-tests-using-tags}

{{< code-block lang="yaml" >}}
stages:
  - test
synthetic-tests:
  stage: test
  script:
    - npm install -g @datadog/datadog-ci
    - datadog-ci synthetics run-tests --accessToken "$DD_ACCESS_TOKEN" -s 'tag:e2e-tests'
{{< /code-block >}}

### 変数オーバーライドを使用したテストの実行 {#run-tests-using-variable-overrides}

CI/CD 環境固有の異なるテストユーザーやデータがある場合は、`-v` コマンドを使用してこれらの変数をオーバーライドできます。詳細については、`datadog-ci` NPMパッケージの[Syntheticsコマンド](https://github.com/DataDog/datadog-ci/tree/master/packages/plugin-synthetics)を参照してください。

{{< code-block lang="yaml" >}}
stages:
  - test
synthetic-tests:
  stage: test
  script:
    - npm install -g @datadog/datadog-ci
    - datadog-ci synthetics run-tests --accessToken "$DD_ACCESS_TOKEN" -s 'tag:e2e-tests' -v PASSWORD="$PASSWORD"
{{< /code-block >}}

## 高度な設定 {#advanced-configuration}

### カスタム設定ファイルを使用したテストの実行 {#run-tests-using-a-custom-configuration-file}

カスタムの `config.json` ファイルをパイプラインリポジトリに追加し、パイプライン設定でそのファイルにアクセスします。

{{< code-block lang="yaml" >}}
stages:
  - test
synthetic-tests:
  stage: test
  script:
    - npm install -g @datadog/datadog-ci
    - datadog-ci synthetics run-tests --accessToken "$DD_ACCESS_TOKEN" --config synthetics_global.json -f synthetic_test.json
{{< /code-block >}}

### テスト出力 {#test-output}

この例では、パイプラインが設定ファイルを識別し、テストを実行している様子を示しています。

{{< img src="synthetics/cicd_integrations/gitlab/synthetic_test_run.png" alt="GitLab で実行されている Synthetic テスト" style="width:100%;" >}}

テストが成功すると、GitLab で以下の出力が返されます。

{{< img src="synthetics/cicd_integrations/gitlab/successful_test_run.png" alt="GitLab パイプラインでの Synthetic テストの実行成功結果" style="width:100%;" >}}


## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/integrations/gitlab/
[2]: https://docs.gitlab.com/ee/ci/pipelines/
[3]: https://www.npmjs.com/package/@datadog/datadog-ci
[4]: /ja/synthetics/cicd_integrations/configuration
[5]: /ja/account_management/service-access-tokens/
---
aliases:
- /ja/synthetics/ci
- /ja/synthetics/cicd_testing
- /ja/synthetics/cicd_integrations
description: CI/CD パイプラインで Continuous Testing テストをオンデマンドまたは事前に定義した間隔で実行します。
further_reading:
- link: https://www.datadoghq.com/blog/datadog-synthetic-ci-cd-testing/
  tag: ブログ
  text: Datadog Synthetic テストを CI/CD パイプラインに組み込む
- link: https://www.datadoghq.com/blog/shift-left-testing-best-practices/
  tag: ブログ
  text: シフトレフトテストのベストプラクティス
- link: https://learn.datadoghq.com/courses/synthetic-tests-ci-cd-pipeline
  tag: ラーニングセンター
  text: CI/CD パイプラインで Synthetic テストを実行する方法を学ぶ
- link: /synthetics/api_tests/
  tag: ドキュメント
  text: API テストの設定方法を学ぶ
- link: /synthetics/multistep
  tag: ドキュメント
  text: マルチステップ API テストの設定方法を学ぶ
- link: /synthetics/browser_tests/
  tag: ドキュメント
  text: ブラウザテストの設定方法を学ぶ
title: Continuous Testing と CI/CD
---
<div class="alert alert-info">このページでは、継続的インテグレーション (CI) および継続的デリバリー (CD) パイプラインで Continuous Testing テストを実行する方法について説明します。CI/CD のメトリクスやデータを Datadog ダッシュボードに取り込む場合は、<a href="/continuous_integration/" target="_blank">CI Visibility</a> セクションを参照してください。</div>

{{< partial name="synthetics/access-token-enforcement.html" >}}

## 概要 {#overview}

事前に定義した間隔でテストを実行するだけでなく、Datadog Synthetic テストを再利用し、`@datadog/datadog-ci` パッケージまたは API を使用してオンデマンドで実行することもできます。CI パイプラインで Datadog Continuous Testing テストを実行し、ブランチのデプロイによって本番環境のアプリケーションに問題が生じるのを防ぎます。

Continuous Testing と CI/CD を使用すると、継続的デリバリー (CD) プロセスの一環としてテストを実行し、デプロイ完了直後や新しいリリースの作成直後に、本番環境のアプリケーションやサービスの状態を評価することもできます。ユーザーに影響を与える可能性のある潜在的なリグレッションを検出し、重要なテストが失敗したときに自動的にロールバックをトリガーできます。

この機能により、バグやリグレッションをプロアクティブに早期発見できるため、本番環境での問題修正に費やす時間が短縮され、エンジニアリングチームは緊急性の低い作業に集中できるようになります。

開始するには、[インテグレーション](#integrations)を参照し、[API を使用する](#use-the-api)か、[オープンソースの CLI パッケージ](#use-the-cli)を使用します。

## インテグレーション {#integrations}

Continuous Testing と CI/CD を使用すると、任意の CI プラットフォームプロバイダーで Continuous Testing テストを実行できます。以下のインテグレーションに関する情報: 

{{< partial name="continuous_testing/ct-cicd-integrations.html" >}}

<br>

または、[Datadog CI NPM パッケージの設定][3]の詳細を参照します。

## CLI の使用 {#use-the-cli}

[`@datadog/datadog-ci` パッケージ][1]を使用すると、CI/CD パイプライン内で直接 Continuous Testing テストを実行できます。[`@datadog/datadog-ci` NPM パッケージ][2]を使用するには、[設定][3]を参照します。

タグで検索してテストをトリガーできます。例えば、`"ci": "datadog-ci synthetics run-tests --config fileconfig.json -s 'tag:staging'"` を使用します。このコマンドは引数として機能します。設定ファイル内では使用しないでください。

## API の使用 {#use-the-api}

Synthetics API エンドポイントを使用すると、ステージングおよびデプロイのライフサイクルのあらゆる段階でテストを開始できます。例えば、自動ロールバックを伴うカナリアデプロイの後などです。

API エンドポイントを使用して、新しいデプロイによってリグレッションが発生していないことを迅速に検証します。cURLまたはサポートされているクライアントを通じてCI内で使用するには、[CI/CDパイプラインからテストをトリガーする][4]および[バッチの詳細を取得する][5]エンドポイントを参照してください。

### CI/CD パイプラインからのテストのトリガー {#trigger-tests-from-cicd-pipelines}

テストトリガーエンドポイントは、1 回のリクエストで最大 100 個のテストをサポートします。

* **エンドポイント**: `https://api.{{< region-param key="dd_site" >}}/api/v1/synthetics/tests/trigger/ci`
* **メソッド**: `POST`
* **引数**: トリガーするすべてのテストのリストとその設定のオーバーライドを含む JSON オブジェクト。

#### リクエストデータ構造{#request-data-structure}

```json
{
    "tests": [TEST_TO_TRIGGER, TEST_TO_TRIGGER, ...]
}
```

`TEST_TO_TRIGGER` オブジェクトは、トリガーするテストに必要な `public_id` と、任意の設定のオーバーライドで構成されます。各フィールドの説明については、[テストの設定][6]を参照してください。

テストの公開識別子は、テストの詳細ページの URL にあるテストの識別子 (例: `https://app.datadoghq.com/synthetics/details/abc-def-ghi` の識別子は `abc-def-ghi`)、またはテストの詳細ページの完全な URL (例: `https://app.datadoghq.com/synthetics/details/abc-def-ghi`) のいずれかです。

詳細については、[Synthetics API エンドポイントのドキュメント][4]を参照します。

### バッチの詳細の取得 {#get-details-of-batch}

バッチ詳細取得エンドポイントは、CI/CD パイプラインでトリガーされたテストグループ (バッチとも呼ばれます) の結果を取得します。関連する CI 実行の `batch_id` を指定する必要があります。

* **エンドポイント**: `https://api.{{< region-param key="dd_site" >}}/api/v1/synthetics/ci/batch/{batch_id}`
* **メソッド**: `GET`
* **パラメータ**: 確認したいテスト結果のバッチの`batch_id`。

詳細については、[Synthetics API エンドポイントのドキュメント][5]を参照します。

## 関連情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/datadog-ci
[2]: https://www.npmjs.com/package/@datadog/datadog-ci
[3]: /ja/continuous_testing/cicd_integrations/configuration
[4]: /ja/api/latest/synthetics/#trigger-tests-from-cicd-pipelines
[5]: /ja/api/latest/synthetics/#get-details-of-batch
[6]: /ja/continuous_testing/cicd_integrations/configuration#configure-tests
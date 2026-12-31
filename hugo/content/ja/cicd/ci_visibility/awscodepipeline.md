---
aliases:
- /ja/continuous_integration/setup_pipelines/codepipeline
- /ja/continuous_integration/pipelines/awscodepipeline/
further_reading:
- link: /continuous_integration/pipelines
  tag: ドキュメント
  text: パイプライン実行の結果とパフォーマンスを調査する
- link: /continuous_integration/troubleshooting/
  tag: ドキュメント
  text: CI Visibility のトラブルシューティング
- link: /continuous_integration/search/
  tag: ドキュメント
  text: CI パイプラインの検索と管理
- link: https://www.datadoghq.com/blog/aws-codepipeline-ci-visibility/
  tag: ブログ
  text: Datadog CI Visibility を使用して AWS CodePipeline での CI/CD を監視および改善する
title: AWS CodePipeline の CI Visibility のセットアップ
---
## 概要 {#overview}

[AWS CodePipeline][1] は、アプリケーションやインフラストラクチャの更新を迅速かつ確実に行うためのリリースパイプラインの自動化を支援する、フルマネージド型の継続的デリバリーサービスです。

AWS CodePipeline の CI Visibility をセットアップして、パイプライン実行に関するデータを収集し、パフォーマンスのボトルネックや運用上の問題を分析し、デプロイワークフローを監視します。

### 互換性 {#compatibility}

| パイプラインの可視性 | プラットフォーム | 定義 |
|---|---|---|
| [部分的な再試行][14] | 部分的なパイプライン | 部分的に再試行されたパイプライン実行を表示します。 |
| *[実行中のパイプライン][15] | 実行中のパイプライン | 実行中のパイプライン実行を表示します。キューに入っている、または待機中のパイプラインは、Datadog 上では [Running](実行中) ステータスで表示されます。|
| **ログの相関 | ログの相関	| パイプラインとジョブのスパンをログに関連付けます。[Logs Storage](#logs-storage) が必要です。|
| [承認待ち時間][17] | 承認待ち時間 | ジョブやパイプラインが手動承認を待機している時間を表示します。|
| [カスタムスパン][18] | カスタムスパン | パイプラインのカスタムスパンを設定します。|
| [クリティカルパス上のCIジョブをフィルタリング][19] | クリティカルパス上のCIジョブをフィルタリング | クリティカルパス上のジョブでフィルタリングします。|
| [実行時間][20] | 実行時間 | パイプラインがジョブを実行している時間を確認します。|

*AWS CodePipeline で実行中のパイプラインには、完了するまで Git 情報が含まれません。\
**AWS CodePipeline のログの相関は、AWS CodeBuild アクションでのみ利用可能です。

### 用語 {#terminology}

この表は、Datadog CI Visibility と AWS CodePipeline の概念の対応関係を示しています。

| Datadog  | AWS CodePipeline |
|----------|------------------|
| パイプライン | パイプライン         |
| ステージ    | ステージ            |
| ジョブ      | アクション           |

## Datadog インテグレーションを設定する {#configure-the-datadog-integration}

[AWS CodePipeline][1] と Pipeline Visibility 間のインテグレーションを設定するには、2 つの AWS リソースを作成します。

[API Destination][2]
: Datadog のインテークに接続する HTTP エンドポイント。

[AWS EventBridge Rule][3]
: CodePipeline イベントを API Destination に転送するルール。

これらのリソースは、EventBridge ルールの作成プロセス中に、個別に作成することも、同時に作成することもできます。
パイプラインイベントの監視について詳しくは、[AWS 公式ガイド][4] を参照してください。

## API Destination の作成 {#create-the-api-destination}

1. AWS コンソールで、{{< ui >}}EventBridge{{< /ui >}} > {{< ui >}}API destinations{{< /ui >}} に移動し、{{< ui >}}Create API destination{{< /ui >}} をクリックします。
2. API Destination の名前を選択し(例: `datadog-ci-visibility-api`)、必要に応じて説明を追加します。
3. {{< ui >}}API destination endpoint{{< /ui >}}で、以下を入力します。 <code>https://webhook-intake.{{< region-param key="dd_site" >}}/api/v2/webhook</code>.
4. {{< ui >}}HTTP method{{< /ui >}}で、{{< ui >}}POST{{< /ui >}}を選択します。
5. 接続タイプで、{{< ui >}}Create a new connection{{< /ui >}} を選択します: 
   1. 接続の名前を選択し(例: `datadog-ci-visibility-connection`)、必要に応じて説明を追加します。
   2. {{< ui >}}Destination type{{< /ui >}}で、{{< ui >}}Other{{< /ui >}}を選択します。
   3. {{< ui >}}Authorization type{{< /ui >}}で、{{< ui >}}API key{{< /ui >}}を選択します。`DD-API-KEY` を {{< ui >}}API key name{{< /ui >}} として入力し、{{< ui >}}Value{{< /ui >}} フィールドに [Datadog API キー][5] を追加します。
6. {{< ui >}}Create{{< /ui >}}をクリックします。

## EventBridgeルールを作成する {#create-the-eventbridge-rule}

1. AWS コンソールで、{{< ui >}}EventBridge{{< /ui >}} > {{< ui >}}Rules{{< /ui >}} に移動し、{{< ui >}}Create Rule{{< /ui >}} をクリックします。
2. ルールの名前を選択し(例: `datadog-ci-visibility-integration`)、必要に応じて説明を追加します。
3. イベントバスは{{< ui >}}default{{< /ui >}}のままにし、{{< ui >}}Rule Type{{< /ui >}}で{{< ui >}}Rule with an event pattern{{< /ui >}}を選択します。{{< ui >}}Next{{< /ui >}}をクリックします。
4. {{< ui >}}Event Source{{< /ui >}}で{{< ui >}}AWS events or EventBridge partner events{{< /ui >}}を選択します。
5. {{< ui >}}Creation Method{{< /ui >}}で{{< ui >}}Custom pattern (JSON editor){{< /ui >}}を選択します。次に、{{< ui >}}Event Pattern{{< /ui >}}で以下を入力します。

   ```json
   {
     "source": ["aws.codepipeline"],
     "detail-type": ["CodePipeline Pipeline Execution State Change", "CodePipeline Action Execution State Change", "CodePipeline Stage Execution State Change"]
   }
   ```

   上記の JSON は、すべてのパイプラインに対するインテグレーションを設定します。パイプラインのセットを制限するには、
   以下の[特定のパイプラインのみを監視する](#only-monitor-specific-pipelines)セクションに従ってください。

6. {{< ui >}}Next{{< /ui >}}をクリックします。
7. {{< ui >}}Target Types{{< /ui >}}で{{< ui >}}EventBridge API destination{{< /ui >}}を選択します。次に、{{< ui >}}Use an existing API Destination{{< /ui >}}を選択し、前のステップで作成したAPI送信先を選択します。または、[API送信先を作成する](#create-the-api-destination)セクションで説明されている手順に従って、API送信先を作成することもできます。
8. {{< ui >}}Headers Parameters{{< /ui >}}で{{< ui >}}Add header parameter{{< /ui >}}をクリックします。キーとして`DD-CI-PROVIDER-AWSCODEPIPELINE`を、値として`true`を入力します。
9. {{< ui >}}Create a new role for this specific resource{{< /ui >}} を選択します(または既存のものを使用します)。
10. 情報が正しいことを確認し、ルールを作成します。

ルールを作成したら、Datadogでパイプラインを監視できます。

## 高度な設定 {#advanced-configuration}

### 特定のパイプラインのみを監視する {#only-monitor-specific-pipelines}

必要に応じて、Pipeline Visibilityによって監視されるパイプラインを制限できます。
これを行うには、EventBridge ルールを作成する際に定義されたルールイベントパターンに `detail.pipeline` フィルターを追加します。例: 

```json
 {
   "source": ["aws.codepipeline"],
   "detail-type": ["CodePipeline Pipeline Execution State Change", "CodePipeline Action Execution State Change", "CodePipeline Stage Execution State Change"],
   "detail": {
     "pipeline": ["first-pipeline", "second-pipeline"]
   }
 }
 ```

イベントパターンは、`first-pipeline` と `second-pipeline` のパイプラインに対してのみインテグレーションを設定します。

### パイプラインとテストを関連付ける {#correlate-pipelines-with-tests}

[Test Optimization][8] を使用しており、パイプラインにテストを実行するための [AWS CodeBuild][9] アクションが 1 つ以上含まれている場合は、Datadog Pipeline Visibility 内でテストを関連するパイプラインと関連付けることができます。手順については、[パイプライン実行 ID を追加する](#add-the-pipeline-execution-id-as-an-environment-variable) を参照してください。

### Logs Storage {#logs-storage}

AWS CodePipeline インテグレーションでは、**CodeBuild** アクションをそれぞれのジョブおよびパイプラインのスパンと関連付けることができます。CodeBuild アクションの Logs Storage を有効にするには、[AWS ログ転送ガイド][16] を参照してください。

<div class="alert alert-warning">CodeBuild アクションにカスタムの CloudWatch ロググループ名またはログストリーム名を使用している場合は、Datadog がカスタムのロググループとログストリームの設定を特定できるように、AWS インテグレーションで <a href="/integrations/amazon_web_services/#resource-collection">Cloud Resource Collection</a> を有効にします。</div>

Logs Storage は、CI Visibility とは別に課金されます。ログの保持、除外、およびインデックスは、[Log Management][21] で設定します。AWS CodeBuild のログは、`source:codebuild` タグと `sourcecategory:aws` タグで識別できます。

### パイプライン実行 ID の環境変数への追加 {#add-the-pipeline-execution-id-as-an-environment-variable}

パイプライン実行 ID は、Datadog がパイプライン実行を一意に識別するために必要な識別子です。パイプラインとテストおよびカスタムコマンドを関連付けるために、以下の手順を実行してパイプライン実行 ID を割り当てます。

1. AWS Console でパイプライン設定に移動し、[{{< ui >}}Edit{{< /ui >}}] をクリックします。
2. AWS CodeBuild アクションを含むステージに移動し、[{{< ui >}}Edit Stage{{< /ui >}}] をクリックしてから、該当するアクションを編集します。
3. [{{< ui >}}Environment variables{{< /ui >}}] で、環境変数を追加します。
変数名を `DD_PIPELINE_EXECUTION_ID`、値を `#{codepipeline.PipelineExecutionId}` に設定します。タイプは [_Plaintext_](プレーンテキスト) のままにします。
4. [{{< ui >}}Done{{< /ui >}}] をクリックして変更を保存します。

上記の手順により、パイプライン実行 ID を CodeBuild アクションの環境変数に追加できます。変数の操作に関する詳細については、[AWS 公式ガイド][10]を参照します。

## Datadog でのパイプラインデータの可視化 {#visualize-pipeline-data-in-datadog}

パイプラインの終了後、[**CI Pipeline List**][11] ページおよび [**Executions**][12] ページでデータを確認できます。

[{{< ui >}}CI Pipeline List{{< /ui >}}] ページには、各リポジトリのデフォルトブランチのデータのみが表示されます。詳細については、[CI パイプラインの検索と管理][13]を参照します。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://aws.amazon.com/codepipeline/
[2]: https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-api-destinations.html
[3]: https://aws.amazon.com/eventbridge/
[4]: https://docs.aws.amazon.com/codepipeline/latest/userguide/detect-state-changes-cloudwatch-events.html
[5]: https://app.datadoghq.com/organization-settings/api-keys
[8]: /ja/tests/
[9]: https://aws.amazon.com/codebuild/
[10]: https://docs.aws.amazon.com/codepipeline/latest/userguide/actions-variables.html
[11]: https://app.datadoghq.com/ci/pipelines
[12]: https://app.datadoghq.com/ci/pipeline-executions
[13]: /ja/continuous_integration/search/#search-for-pipelines
[14]: /ja/glossary/#partial-retry
[15]: /ja/glossary/#running-pipeline
[16]: /ja/logs/guide/send-aws-services-logs-with-the-datadog-lambda-function
[17]: /ja/glossary/#approval-wait-time
[18]: /ja/glossary/#custom-span
[19]: /ja/continuous_integration/guides/identify_highest_impact_jobs_with_critical_path/
[20]: /ja/glossary/#pipeline-execution-time
[21]: /ja/logs/guide/best-practices-for-log-management/
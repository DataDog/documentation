---
aliases:
- /ja/continuous_integration/explorer/search/
- /ja/continuous_integration/search/
description: CI(継続的インテグレーション) パイプラインの検索方法を学びます。
further_reading:
- link: /continuous_integration/explorer
  tag: ドキュメント
  text: パイプライン実行の検索とフィルタリング
- link: /continuous_integration/guides/identify_highest_impact_jobs_with_critical_path/
  tag: ドキュメント
  text: クリティカルパス上の CI ジョブの特定とパイプラインの所要時間の短縮
- link: /continuous_integration/guides/use_ci_jobs_failure_analysis/
  tag: ドキュメント
  text: ログ分析による失敗した CI ジョブの根本原因の特定
title: CI パイプラインの検索と管理
---
## 概要 {#overview}

[[Pipelines]][1](パイプライン) ページは、サービスのビルドパイプラインを監視したい開発者に役立ちます。

{{< img src="/continuous_integration/pipelines.png" text="CI Pipelines page" style="width:100%" >}}

このページでは、以下の質問に回答します。

- お使いのサービスのパイプラインは、特にデフォルトブランチで、パフォーマンスと信頼性が高いですか。
- そうでない場合、根本原因は何ですか。

以下のような高レベルの集計や傾向にアクセスできます。

- パイプラインの実行とブランチの集計統計を含む、ビルドシステム全体の健全性の概要。
- 本番環境向けパイプラインの障害など、差し迫った問題を迅速に発見して修正するための手がかり。
- 各パイプラインが時間の経過とともにどのように実行され、どのような結果や傾向を示しているか。
- 各ビルドステージでどこに時間が費やされているかの経時的な内訳。これにより、最も大きな改善効果が見込める箇所に注力できます。

## パイプラインを検索 {#search-for-pipelines}

パイプラインを表示するには、[[**Software Delivery**] > [**CI Visibility**] > [**CI Pipeline List**]][1] に移動します。

[[Pipelines]][1] ページには、選択した期間における各パイプラインのデフォルトブランチの集計統計と、最新のパイプライン実行のステータスが表示されます。このページを使用して、すべてのパイプラインを確認し、その健全性を一目で把握できます。このページには、デフォルトブランチ(通常は `main` または `prod` という名前)に関連付けられた Git 情報を持つパイプラインと、Git 情報を持たないパイプラインのみが表示されます。

表示されるメトリクスには、ビルド頻度、失敗率、所要時間の中央値、および所要時間の中央値の変化量と変化率が含まれます。この情報から、利用頻度が高くリソース消費量も多い可能性があるパイプラインや、性能が低下しているパイプラインを特定できます。最後のビルド結果、所要時間、および最後の実行時間から、最後のコミットの影響がわかります。

パイプライン名でページをフィルタリングして、最も関心のあるパイプラインを確認できます。低速または失敗しているパイプラインをクリックして詳細を確認し、どのコミットがパフォーマンスの低下やビルドエラーを引き起こした可能性があるかを調査します。[Datadog Teams][6] を使用している場合は、チームハンドルと一致する[カスタムタグ][7]を使用して、チームに関連付けられた特定のパイプラインをフィルタリングできます。

## パイプラインの詳細と実行 {#pipeline-details-and-executions}

特定のパイプラインをクリックして {{< ui >}}Pipeline Details{{< /ui >}} ページを表示すると、選択したパイプラインのデータを指定した期間にわたって確認できます。

{{< img src="ci/pipeline_branch_overview_updated.png" alt="単一パイプラインのパイプライン詳細ページ" style="width:100%;">}}

選択したパイプラインについて、経時的な合計実行数と失敗実行数、ビルド時間のパーセンタイル、エラー率、ステージごとの合計時間内訳などのインサイトを取得できます。ステージとジョブのサマリーテーブルもあり、実行時間、全体実行時間に占める割合、または失敗率に基づいてそれらをすばやく並べ替えることができます。

パイプライン実行リストには、選択した期間中に選択したブランチでそのパイプライン（またはそのステージやジョブ）が実行されたすべての履歴が表示されます。左側のファセットを使用して、リストを表示したいパイプライン、ステージ、またはジョブに絞り込みます。

### クリティカルパスをハイライト {#highlight-critical-path}

トレース上のクリティカルパスをハイライトするには、パイプライン実行ページの {{< ui >}}Critical path{{< /ui >}} チェックボックスをクリックします。

クリティカルパスは、パイプラインの全体的な実行時間を短縮したい場合に高速化が必要なスパンをハイライトします。CI ジョブがクリティカルパス上にある場合、それは実行時間の観点からトレース内の最長パスの一部であることを意味します。CI パイプラインを高速化するには、クリティカルパス上の CI ジョブを高速化することが不可欠です。

[こちらのガイド][11]を使用してクリティカルパス上の CI ジョブを特定し、CI パイプラインの全体的な実行時間を短縮するために優先すべきジョブを判断できます。

### サービス、リソース、ネットワークイベントへの接続を調査 {#explore-connections-to-services-resources-and-network-events}

実行のいずれかをクリックしてパイプライン実行ビューを開き、パイプラインとそのステージのフレームグラフまたはスパンリストを表示します。左側の {{< ui >}}Executions (n){{< /ui >}} リストから、同じコミットに対するパイプラインの各リトライのデータに素早くアクセスできます。

CI プロバイダーのリンク(次の画像の `gitlab-ci gitlab.pipeline > documentation`)をクリックして、特定のパイプライン、ステージ、またはジョブの [Resource](リソース)、[Service](サービス)、または [Analytics](分析) ページを調査します。完全なタグ情報やネットワーク監視イベントへのリンクを見つけることもできます。

{{< img src="ci/ci-pipeline-execution.png" alt="トレース情報とフレームグラフ表示を備えたパイプライン実行ビュー" style="width:100%;">}}

### ログとの関連を調べる {#explore-connections-to-logs}

CI プロバイダーで Logs Storage が有効になっている場合は、パイプライン実行スライドアウトパネルの {{< ui >}}Logs{{< /ui >}} タブで、特定のパイプライン実行に関連するログイベントを表示できます。

Logs Storage は、以下のプロバイダーでサポートされています。

- [AWS CodePipeline][8]
- [Azure][9]
- [Buildkite][13]
- [CircleCI][10]
- [GitHub Actions][3]
- [GitLab][4]
- [Jenkins][5]
- [TeamCity][14]
- [その他の CI プロバイダー][15]

### 関連ログに基づくログ分析 {#logs-analysis-based-on-relevant-logs}

CI Visibility は、LLM(大規模言語モデル)を使用して、失敗したすべての CI ジョブから収集された関連ログに基づき、詳細なエラーメッセージを生成し、それらをドメインとサブドメインに分類します。

[ログ分析][12]を使用して、CI ジョブの失敗の最も一般的な根本原因を特定します。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/ci/pipelines
[3]: /ja/continuous_integration/pipelines/github/#logs-storage
[4]: /ja/continuous_integration/pipelines/gitlab/#logs-storage
[5]: /ja/continuous_integration/pipelines/jenkins#logs-storage
[6]: /ja/account_management/teams/
[7]: /ja/continuous_integration/pipelines/custom_tags_and_measures/?tab=linux
[8]: /ja/continuous_integration/pipelines/awscodepipeline/#logs-storage
[9]: /ja/continuous_integration/pipelines/azure/#logs-storage
[10]: /ja/continuous_integration/pipelines/circleci/#logs-storage
[11]: /ja/continuous_integration/guides/identify_highest_impact_jobs_with_critical_path
[12]: /ja/continuous_integration/guides/use_ci_jobs_failure_analysis/
[13]: /ja/continuous_integration/pipelines/buildkite/#logs-storage
[14]: /ja/continuous_integration/pipelines/teamcity/#logs-storage
[15]: /ja/continuous_integration/pipelines/custom/#logs-storage
---
aliases:
- /ja/intelligent_test_runner/troubleshooting
- /ja/tests/test_impact_analysis/troubleshooting/
further_reading:
- link: /intelligent_test_runner
  tag: ドキュメント
  text: Test Impact Analysis について学ぶ
title: Test Impact Analysis のトラブルシューティング
---
## 概要 {#overview}

このページでは、Test Impact Analysis に関する問題をトラブルシューティングするための情報を提供します。追加のサポートが必要な場合は、[Datadog サポート][1] にお問い合わせください。

## Test Impact Analysis が機能しない {#test-impact-analysis-is-not-working}

[Test Impact Analysis][2] は、コミット履歴と過去のテスト実行に関するコードカバレッジ情報を分析し、どのテストを実行する必要があり、どのテストを安全にスキップできるかを判断します。Test Impact Analysis が正しく機能するには、以下の最低限の情報が必要です。

- `git` 実行可能ファイルが、テストを実行するホストで利用可能である必要があります。
- リポジトリには、過去 1 か月間に少なくとも 2 件のコミット履歴が必要です。
-  過去のコミットでテストコードカバレッジを収集している必要があります。これは、Test Impact Analysis が有効になっているテスト実行で行われます。
- git クローンには、コミット履歴とツリー履歴が含まれている必要があります。Test Impact Analysis は、履歴を含まない git クローンをアンシャロー化しようとします(`git clone --depth=1`)が、古いバージョンの git では機能しない場合があります。自動アンシャロー化には、一部の CI プロバイダーで追加の設定が必要になる場合があります(たとえば、Harness CI では、パイプラインが git コマンドを実行できるように[追加の構成][3]が必要です)。CI ジョブでシャロー git クローンを使用している場合は、次のコマンドを使用してパーシャル git クローンを使用するように変更できます: `git clone --filter=blob:none`。

これらの制限により、Test Impact Analysis を初めて有効にしたときは、スキップされたテストを確認できず、コードカバレッジが自動的に収集されるため、テスト実行時間が通常より長くなる可能性があります。

Test Impact Analysis は、過去 1 か月間のコミット履歴とテストコードカバレッジ情報のみを考慮します。さらに、コミットが行われてから 1 週間以上経過した後に生成されたコードカバレッジ情報は考慮されません。

### 予想よりもスキップされたテストが少ない {#fewer-tests-skipped-than-expected}

Test Impact Analysis が予想よりも少ないテストしかスキップしないエッジケースがあります。

- Datadog は最新の 30 件のコミットを分析するため、Git 履歴が長いとスキップされるテストが少なくなる可能性があります。この数は、分析対象のコードカバレッジデータの量によって異なる場合があります。
- 5,000 ファイルを超える変更を行うコミットは影響分析の対象外となるため、そのコミットのカバレッジ情報は無視されます。
- 16,000 ファイルを超える範囲をカバーするテストまたはスイートは、決してスキップされません。
- ごく一部のテスト(約 0.04%)は、スキップ可能であっても実行されることがあります。

Ruby を使用している場合は、スイートレベルの粒度に切り替えて `DD_TESTOPTIMIZATION_TIA_TEST_SKIPPING_MODE=suite` を設定すると、スキップされるテストの数を増やせます。詳細については、[テストの並列化設定][8]を参照します。

これらの動作の詳細については、[スケールと精度の制限][7]を参照します。

### GitHub の UI 経由でフォークを同期する {#synchronizing-a-fork-through-githubs-ui}

[GitHub の UI 経由でフォークを同期する][4]と、生成された同期コミットに対してすべてのテストが実行されます。

### プルリクエストイベントによってトリガーされる GitHub Actions CI でのカバレッジ収集 {#collecting-coverages-on-github-actions-ci-triggered-by-pull-request-events}

[`pull_request` トリガー][5]を使用して GitHub Actions CI で実行されるテストは、プルリクエストのブランチ内の後続のコミットではスキップされない場合があります。このトリガーは、Test Impact Analysis で考慮されない新しいマージコミットを使用して変更を導入します。

### コミットをスカッシュしてマージする {#squash-and-merge-your-commits}

[スカッシュしてマージ][6]を使用してコミットをベースブランチに統合すると、フィーチャーブランチの Git 履歴が失われます。その結果、Test Impact Analysis は、フィーチャーブランチで最近スキップされたテストをベースブランチでスキップしない場合があります。

## Test Impact Analysis が誤ってテストをスキップした {#test-impact-analysis-incorrectly-skipped-a-test}

Test Impact Analysis は、コードカバレッジに基づいてテストへの影響を分析し、特定のコミットまたは一連のコミットによってどのテストが影響を受けるかを判断します。この戦略は大部分のテストで機能しますが、Test Impact Analysis が実行すべきテストをスキップしてしまう既知のシナリオがあります: 

- ライブラリ依存関係の変更。
- コンパイラオプションの変更。
- 外部サービスの変更。
- データ駆動型テストにおけるデータファイルの変更。

これらのケースのいずれかを含むコミットを作成する場合は、Git コミットメッセージの任意の場所に `ITR:NoSkip` (大文字と小文字は区別されません)を追加すると、Test Impact Analysis によるテストのスキップを強制的に無効にできます。

### サードパーティとして誤って検出されたパッケージ {#packages-incorrectly-detected-as-third-party}

Python では、`sumy` や `sendgrid` などの一部のパッケージは、`test.*` または `tests.*` パッケージの名前空間にモジュールをインストールします。`dd-trace-py` のバージョン 3.16.1 より前では、テストが同じ名前のフォルダ内にある場合、テストがサードパーティパッケージとして検出される可能性があります。これらのパッケージのいずれかを使用している場合、テストのカバレッジデータが不完全になる可能性があり、実行されるべきテストがスキップされる原因となることがあります。Datadog では、`dd-trace-py` をバージョン 3.16.1 以降にアップグレードすることを推奨しています。

`dd-trace-py` の古いバージョンでこの問題を回避するには、`DD_THIRD_PARTY_DETECTION_EXCLUDES` 環境変数を、そのようなサードパーティパッケージのリスト(例: `DD_THIRD_PARTY_DETECTION_EXCLUDES=sumy,sendgrid`)に設定します。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/help/
[2]: /ja/tests/test_impact_analysis/
[3]: https://developer.harness.io/kb/continuous-integration/articles/using_git_credentials_from_codebase_connector_in_ci_pipelines_run_step/
[4]: https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/working-with-forks/syncing-a-fork#syncing-a-fork-branch-from-the-web-ui
[5]: https://docs.github.com/en/actions/using-workflows/events-that-trigger-workflows#pull_request
[6]: https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/incorporating-changes-from-a-pull-request/about-pull-request-merges#squash-and-merge-your-commits
[7]: /ja/tests/test_impact_analysis/#scale-and-accuracy-limits
[8]: /ja/tests/test_parallelization/configuration/#environment-variables
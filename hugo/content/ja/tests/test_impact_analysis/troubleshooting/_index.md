---
aliases:
- /ja/intelligent_test_runner/troubleshooting
further_reading:
- link: /intelligent_test_runner
  tag: ドキュメント
  text: Test Impact Analysis について
title: Test Impact Analysis のトラブルシューティング
---
## 概要 {#overview}

このページでは、Test Impact Analysis に関する問題をトラブルシューティングする上で役立つ情報を提供します。さらにサポートが必要な場合は、[Datadog サポート][1]にお問い合わせください。

## Test Impact Analysis が機能しない {#test-impact-analysis-is-not-working}

[Test Impact Analysis][2] は、コミット履歴と過去のテスト実行に関するコードカバレッジ情報を分析し、どのテストを実行する必要があってどのテストを安全にスキップできるかを判断することで機能します。Test Impact Analysis が正しく機能するには、次の情報が最低限必要です。

- `git` は、テストを実行するホストで利用できる必要があります。
- リポジトリには過去 1 か月間に少なくとも 2 つのコミットの履歴が必要です。
- 過去のコミットでテストコードカバレッジが収集されている必要があります。これは、Test Impact Analysis が有効なテスト実行時に行われます。
- git clone にコミット履歴とツリー履歴が含まれている必要があります。Test Impact Analysis は、履歴が含まれていない unshallow git clone を試みますが (`git clone --depth=1`)、古いバージョンの git では機能しない場合があります。自動的な unshallow には、一部の CI プロバイダーで追加の設定が必要になる場合があります (たとえば、Harness CI では、パイプラインで git コマンドを実行できるようにするために[追加の構成][3]が必要です)。CI ジョブで shallow git clone を使用している場合は、次のコマンドを使用して partial git clone を使用するように変更できます。`git clone --filter=blob:none`。

これらの制限により、Test Impact Analysis を初めて有効にしたときは、スキップされたテストを確認できず、コードカバレッジが自動的に収集されるため、テストの実行時間が通常より長くなる可能性があります。

Test Impact Analysis は、過去 1 か月間のコミット履歴とテストコードカバレッジ情報のみを考慮します。さらに、コミットが行われてから 1 週間を超えて生成されたコードカバレッジ情報は考慮されません。

### スキップされたテストが想定よりも少ない {#fewer-tests-skipped-than-expected}

Test Impact Analysis がスキップするテストが想定よりも少ないエッジケースがあります。

- Git の履歴が膨大な場合、Datadog は最新の 30 件のコミットを分析するため、スキップされるテストが少なくなる可能性があります。この数値は、分析対象となるコードカバレッジデータの量によって変動する可能性があります。
- 5,000 を超えるファイルを変更するコミットは影響分析の対象外となるため、そのコミットのカバレッジ情報は無視されます。
- 16,000 を超えるファイルをカバーするテストやスイートは、スキップされることはありません。
- ごく一部のテスト (約 0.04%) は、スキップ可能であった場合でも実行されることがあります。

Ruby を使用している場合、スイートレベルの粒度に切り替えることで、スキップされるテストの数を増やすことができます。`DD_TESTOPTIMIZATION_TIA_TEST_SKIPPING_MODE=suite` を設定してください。詳細については、[Test Parallelization の構成][8]を参照してください。

これらの動作の詳細については、[スケールと精度の制限][7]を参照してください。

### GitHub の UI を使用したフォークの同期 {#synchronizing-a-fork-through-githubs-ui}

[GitHub の UI を使用したフォークの同期][4]を行うと、生成された同期コミットに対してすべてのテストが実行されます。

### プルリクエストイベントによってトリガーされる GitHub Actions CI でのカバレッジの収集 {#collecting-coverages-on-github-actions-ci-triggered-by-pull-request-events}

[`pull_request` トリガー][5]を使用して GitHub Actions CI で実行されるテストは、プルリクエストのブランチ内の後続のコミットでスキップされない場合があります。このトリガーは、Test Impact Analysis で考慮されない新しいマージコミットを使用して変更を導入します。

### コミットをスカッシュしてマージする {#squash-and-merge-your-commits}

[スカッシュしてマージする][6]を使用してコミットをベースブランチに統合すると、機能ブランチの Git 履歴が失われます。その結果、Test Impact Analysis は、機能ブランチで最近スキップされたベースブランチ内のテストをスキップしない場合があります。

## Test Impact Analysis が誤ってテストをスキップした {#test-impact-analysis-incorrectly-skipped-a-test}

Test Impact Analysis は、コードカバレッジに基づいてテスト影響分析を実行し、特定のコミットまたはコミットセットによってどのテストが影響を受けるかを判断します。この方法はほとんどのテストで機能しますが、Test Impact Analysis が実行すべきテストをスキップする可能性がある、次のような既知のケースがあります。

- ライブラリの依存関係の変更。
- コンパイラオプションの変更。
- 外部サービスの変更。
- データ駆動型テストにおけるデータファイルの変更。

これらのケースのいずれかを含むコミットを作成する場合は、Git コミットメッセージの任意の場所に `ITR:NoSkip` (大文字と小文字は区別されません) を追加することで、Test Impact Analysis でのテストスキップを強制的に無効にできます。

### サードパーティとして誤って検出されたパッケージ {#packages-incorrectly-detected-as-third-party}

Python では、`sumy` や `sendgrid` などの一部のパッケージは、`test.*` または `tests.*` パッケージネームスペースの下にモジュールをインストールします。`dd-trace-py` の 3.16.1 より前のバージョンでは、テストが同じ名前のフォルダーにある場合、サードパーティパッケージとして検出される可能性があります。これらのパッケージのいずれかを使用している場合、テストのカバレッジデータが不完全になり、実行されるべきテストがスキップされる可能性があります。Datadog では、`dd-trace-py` をバージョン 3.16.1 以降にアップグレードすることを推奨しています。

`dd-trace-py` の古いバージョンでこの問題を回避するには、`DD_THIRD_PARTY_DETECTION_EXCLUDES` 環境変数をそのようなサードパーティパッケージのリスト (例: `DD_THIRD_PARTY_DETECTION_EXCLUDES=sumy,sendgrid`) に設定します。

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
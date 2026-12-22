---
aliases:
- /ja/tests/guides/setup_new_flaky_pr_gate/
description: New Flaky Test PR Gate の設定方法
further_reading:
- link: /tests
  tag: ドキュメント
  text: Test Optimization について学ぶ
- link: /tests/flaky_tests
  tag: ドキュメント
  text: 不安定なテストについて学ぶ
- link: /tests/flaky_management
  tag: ドキュメント
  text: Flaky Test Management について学ぶ
title: New Flaky Test PR Gate の設定
---
## 概要 {#overview}

[New Flaky Test PR Gate][3] は、少なくとも 1 つの新しい不安定なテストを導入するプルリクエストをブロックします。これは、デフォルトブランチに不安定なテストが混入するのを防ぐのに役立ちます。

新しい不安定なテストとは、以下の条件を満たすテストです: 

- プルリクエストブランチに追加され、他のブランチで実行されていないもの。
- [不安定な挙動][2]を初めて示したもの。

<div class="alert alert-info"><a href="/tests/flaky_tests/early_flake_detection">Early Flake Detection</a> および <a href="/tests/flaky_management/#confirm-fixes-for-flaky-tests">Attempt To Fix</a> による自動修正の検証は、ネイティブライブラリでのみサポートされ、<a href="/tests/setup/junit_xml/">JUnit XML アップロード</a> ではサポートされません。JUnit XML アップロードを使用している場合は、手動で修正を検証し、<a href="/tests/flaky_management">Flaky Tests Management</a> でそのテストを {{< ui >}}Fixed{{< /ui >}} としてマークします。</div>

始める前に: 

- お使いの言語向けに [Test Optimization][1] を設定します。
- 新しい不安定なテストの検出を改善するには、[Early Flake Detection][4] を有効にします。[サポートされる機能][5] を参照します。

## 仕組み {#how-it-works}

Datadog がフィーチャーブランチで少なくとも 1 つの新しい不安定なテストを検出すると、PR ゲートは失敗します。

## PR ゲートの設定 {#set-up-the-pr-gate}

1. [Create Rule](ルールを作成) に移動し、{{< ui >}}New Flaky Tests{{< /ui >}} を選択します。

{{< img src="pr_gates/setup/flaky_tests.png" alt="プルリクエストで少なくとも 1 つの新しい不安定なテストが導入された場合に失敗する PR ゲートルール" style="width:100%" >}}

2. ルールを評価するリポジトリを選択します。デフォルトでは、組織内のすべてのリポジトリに適用されます。

3. **オプション**: [Early Flake Detection][4] を有効にして、新しい不安定なテストの検出を改善します。

PR ゲートを作成すると、選択したリポジトリからのプルリクエストに新しいステータスチェックが表示されます。

{{< img src="pr_gates/setup/pr_gate_preview.png" alt="新しい不安定なテストの PR ゲートのプレビュー" style="width:100%" >}}

## プルリクエスト内 {#in-a-pull-request}

以下のスクリーンショットでは、GitHub を例として使用しています。ステータスチェックとオプションの PR コメントがプルリクエストに表示されます。

Datadog が新しい不安定なテストを検出すると、ステータスチェックが失敗します: 

{{< img src="pr_gates/setup/failed_pr_gate.png" alt="新しい不安定なテストが検出されたために失敗した GitHub プルリクエストのチェック" style="width:100%" >}}

[PR コメント][6] が有効な場合、Datadog は新しい不安定なテストとそのエラーメッセージを一覧にしたコメントを追加します: 

{{< img src="pr_gates/setup/new_flaky_test_pr_comment.png" alt="新しい不安定なテストを示す GitHub プルリクエストコメント" style="width:100%" >}}

失敗したチェックを開くと、Datadog は Datadog UI に PR ゲートの詳細を表示します: 

{{< img src="pr_gates/setup/pr_gate_detail.png" alt="Datadog PR ゲートの詳細ビュー" style="width:100%" >}}

## PR ゲートを通過させる方法 {#make-the-pr-gate-pass}

不安定なテストが [Flaky Tests Management][9] で {{< ui >}}Fixed{{< /ui >}} とマークされるまで、PR ゲートは赤色のままです。

新しい不安定なテストを [Fixed](修正済み) とマークする方法は 2 つあります: 

1. **(推奨)** 自動的に開始される [Attempt To Fix][8]
2. テストを手動で [Fixed][12] とマーク


### 自動的に開始される Attempt To Fix {#automatically-triggered-attempt-to-fix}

新しい不安定なテストが [サポートされているネイティブライブラリ][7] のいずれかによって報告された場合、検出後の次のテスト実行で [Attempt To Fix][8] が自動的に開始されます。ネイティブライブラリはテストを再試行し、不安定さが解消されたかどうかを確認します。想定されるフローは以下のとおりです: 

1. 開発者が新しいテストをプッシュします。
1. CI(継続的インテグレーション) が実行され、テストが新しい不安定なテストとして検出されます。
1. New Flaky PR Gate が失敗します。
1. 開発者が修正をプッシュします。
1. ネイティブライブラリが、新しく不安定になったテストを再試行して修正を確認します。
    - 修正が機能した場合、PR ゲートは通過します。
    - 修正が機能しなかった場合、PR ゲートは失敗します。

### テストを手動で [Fixed] とマークする方法 {#manually-mark-the-test-as-fixed}

**注**: テストが [サポートされているネイティブライブラリ][7] で報告されている場合、この操作は必要ありません。

新しい不安定なテストが [JUnit XML アップロード][10] で報告された場合は、修正を自分で確認してから、テストを手動で [Fixed] とマークする必要があります。想定されるフローは以下のとおりです: 

1. 開発者が新しいテストをプッシュします。
1. CI が実行され、テストが新しい不安定なテストとして検出されます。
1. New Flaky PR Gate が失敗します。
1. 開発者が修正をプッシュします。
1. CI を再実行する、またはプログラムによる再試行を使用するなどして、修正を手動で確認します。
    - 修正が機能した場合は、テストを手動で [Fixed] とマークします。PR ゲートが通過します。
    - 修正が機能しなかった場合は、修正作業を繰り返します。PR ゲートが失敗します。

#### 新しい不安定なテストを手動で [Fixed] とマークする方法 {#how-to-manually-mark-the-new-flaky-test-as-fixed}

Datadog UI で、PR ゲートの詳細からリンクをたどります: 

{{< img src="pr_gates/setup/pr_gate_detail_test.png" alt="Flaky Tests Management へのリンクがある Datadog PR ゲートの詳細ビュー" style="width:100%" >}}

このリンクをクリックすると、Datadog UI で [Flaky Tests Management][9] が開き、該当するテストが選択されます: 

{{< img src="pr_gates/setup/flaky_test_detail.png" alt="選択されたテストが表示された Datadog の Flaky Tests Management ビュー" style="width:70%" >}}

ステータスを {{< ui >}}Active{{< /ui >}} から {{< ui >}}Fixed{{< /ui >}} に変更します: 

{{< img src="pr_gates/setup/fix_flaky_test.png" alt="[Fixed] が表示されている Datadog の Flaky Tests Management ステータスメニュー" style="width:70%" >}}

## GitHub で PR ゲートを必須にする方法 {#require-the-pr-gate-in-github}

GitHub を使用している場合は、ブランチ保護設定で PR ゲートを必須のステータスチェックとしてマークできます。

デフォルトでは PR ゲートは任意であるため、新しい不安定なテストが検出されてもプルリクエストをマージできます: 

{{< img src="pr_gates/setup/github_required_check.png" alt="PR ゲートのステータスチェックを必須とする GitHub のブランチ保護ルール" style="width:70%" >}}

詳細については、[ステータスチェック][11] に関する GitHub のドキュメントを参照します。

## 詳細情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/tests/
[2]: /ja/tests/flaky_tests
[3]: https://app.datadoghq.com/ci/pr-gates/rule/create?dataSource=test_optimization
[4]: /ja/tests/flaky_tests/early_flake_detection
[5]: /ja/tests/#supported-features
[6]: /ja/source_code/pr-comments/
[7]: /ja/tests/#setup
[8]: /ja/tests/flaky_management/#confirm-fixes-for-flaky-tests
[9]: /ja/tests/flaky_management
[10]: /ja/tests/setup/junit_xml/
[11]: https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/collaborating-on-repositories-with-code-quality-features/about-status-checks
[12]: /ja/tests/flaky_management/#change-a-flaky-tests-state
---
algolia:
  tags:
  - ci visibility
  - ci visibility billing
  - ci visibility billing questions
  - ci visibility pricing
  - test optimization billing
  - test optimization pricing
further_reading:
- link: /continuous_integration/pipelines
  tag: ドキュメント
  text: Pipeline Visibility について
- link: /continuous_integration/guides/ingestion_control
  tag: ドキュメント
  text: Ingestion Controls for CI Visibility について
- link: /tests/
  tag: ドキュメント
  text: Test Optimization について
title: CI/CD Optimization の課金
---
## 概要 {#overview}

このガイドでは、[CI Visibility][1] と [Test Optimization][7] を含む CI/CD Optimization の課金上の考慮事項を、網羅的ではない形で紹介します。

## コミッターのカウント {#counting-committers}

コミッターとは、Git の作成者メールアドレスで識別される、アクティブな Git コントリビューターです。課金上、特定の月に 3 件以上のコミットを行ったコミッターが対象となります。

## ボットによるコミットや GitHub UI での操作に対する課金 {#billing-for-commits-made-by-bots-or-actions-performed-in-the-github-ui}

検証済みボットによるコミットや、GitHub UI で直接行われた操作によるコミットについて、Datadog は課金しません。これらは課金計算から自動的に除外されます。検証済みボットのみが課金対象から除外されます。

## 特定の人物のコミットを除外する {#excluding-commits-from-specific-people}

はい、[除外フィルター][2] を使用して特定の人物のコミットを除外できます。

## 課金エンリッチメント {#billing-enrichment}

課金エンリッチメントは、コミッターのメールアドレスを結合キーとして、課金対象コミッターのメトリクスと [参照テーブル][5] のデータを関連付けます。これにより、`vp_name` や `director_name` といったタグが課金データに追加され、組織構造ごとに課金データを分類できます。

課金エンリッチメントを設定するには: 

1. コミッターのメールアドレスを含む列と、タグとして公開する追加の列(`vp_name` など)を含む [参照テーブル][5] を作成します。
2. Datadog で [{{< ui >}}CI/CD Optimization{{< /ui >}} > {{< ui >}}Billing & Committers{{< /ui >}}][6] に移動します。
3. {{< ui >}}Enrich billing metrics{{< /ui >}} をオンにします。
4. 使用する {{< ui >}}Reference table{{< /ui >}} を選択します。
5. 課金メトリクスのタグとして公開する参照テーブルの列を指定する {{< ui >}}Enrichment columns{{< /ui >}} を選択します。すべての列を含める場合は空のままにします。

<div class="alert alert-info">参照テーブルの主キーは、コミッターのメールアドレスを含む列である必要があります。Datadog は主キーを使用して、課金データと参照テーブルを結合します。</div>

課金エンリッチメントを設定すると、参照テーブルの追加タグが、既存の課金対象コミッターのメトリクスとともに表示されます。

## 複数のメールアドレスにまたがるコミッターの重複排除 {#deduplicating-committers-across-email-addresses}

場合によっては、1 人の開発者のコミットが複数の Git 作成者メールアドレスにまたがることがあります。例えば、開発者がリポジトリごとに `git config user.email` を使用して異なるメールアドレスを設定している場合があります。それらのメールアドレスのうち複数が、前述の 3 件のコミットという課金しきい値を満たす場合、それぞれが別のコミッターとしてカウントされます。

GitHub でホストされているリポジトリでは、Datadog は各 Git 作成者メールアドレスを対応する GitHub ユーザーにマッピングできるため、異なるメールアドレスでプッシュしても、開発者は 1 人としてカウントされます。これには、対象のリポジトリに `Contents: Read` 権限を持つ Datadog [GitHub App][3] がインストールされている必要があります。

このマッピングは GitHub リポジトリでのみ利用できます。GitLab、Azure DevOps、または Bitbucket でホストされているリポジトリでは、重複排除されません。

GitHub リポジトリのコミッター数が予想より多い場合は、`Contents: Read` 権限を持つ Datadog GitHub App がそれらのリポジトリにインストールされていることを確認します。インストール状況は、[GitHub インテグレーションタイル][4] から確認できます。

## テストスパンのカウント {#counting-test-spans}

Test Optimization では、Test Optimization の機能によって生成されたテストスパンを除き、個々のテスト実行がすべてテストスパンとしてカウントされます。テストスパンが請求額に影響するのは、使用量がプランに含まれるコミッターごとのテストスパン割り当て数を超えた場合だけです。

### Test Optimization の機能によって生成されたテストスパン {#test-spans-generated-by-test-optimization-features}

Test Optimization の一部の機能は、ユーザーに代わってテストを実行または報告します。これらの機能によって生成されたテストスパンは、課金対象のテストスパンとしてカウントされません。

- [Auto Test Retries][8]、[Early Flake Detection][9]、および [Attempt to Fix][10] の修復フローによる再試行。テストの初回実行分は課金されますが、機能によって追加された再試行分は課金されません。
- [Test Impact Analysis][11] によってスキップされたテスト。

これらのテストスパンは、引き続き取り込まれ、インデックスが作成されます。他のテストスパンと同様に、[Test Optimization Explorer][12] で検索および分析できます。

以下のテストスパンは課金対象となります。

- テストフレームワークで設定された再試行。
- コードまたはテストフレームワークの設定でスキップしたテスト。

これらの例外は、コミッターのカウント方法には影響しません。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/continuous_integration/pipelines
[2]: /ja/continuous_integration/guides/ingestion_control
[3]: /ja/integrations/github/
[4]: https://app.datadoghq.com/integrations/github/
[5]: /ja/reference_tables/
[6]: https://app.datadoghq.com/ci/settings/ci-cd/billing-committers
[7]: /ja/tests/
[8]: /ja/tests/flaky_tests/auto_test_retries/
[9]: /ja/tests/flaky_tests/early_flake_detection/
[10]: /ja/tests/flaky_management/#confirm-fixes-for-flaky-tests
[11]: /ja/tests/test_impact_analysis/
[12]: /ja/tests/explorer/
---
description: Datadog がソースコード管理インテグレーションを通じてプルリクエストに自動コメントを投稿する方法を学びます。
further_reading:
- link: /source_code/source-code-management/
  tag: ドキュメント
  text: ソースコード管理プロバイダーのインテグレーションについて学ぶ
- link: /pr_gates/
  tag: ドキュメント
  text: PR Gates について学ぶ
title: PR コメント
---
PR コメントとは、Datadog の[ソースコード管理インテグレーション][10]によって追加される自動コメントであり、コード変更で検出された問題を開発者に通知し、場合によっては修正を提案します。

<div class="alert alert-warning">
  PR コメントは、パブリックリポジトリのプルリクエストや、ソースブランチとは異なるリポジトリの宛先ブランチをターゲットとするプルリクエスト (つまり、メインリポジトリへのマージを試みるフォークされたリポジトリ) ではサポートされていません。
</div>

ノイズや混乱を減らすため、1 つの PR に同時に付けられる固有のコメントは最大 31 件に制限されています。これらのコメントには以下が含まれます。
* Datadog が PR で検出したすべての問題を概観できるように、要約コメントが必ず 1 件投稿されます。このコメントは、新しいコミットが PR にプッシュされて結果が変わるたびに、Datadog によって編集されます。
* Code Security など、インラインコメントを投稿する製品の場合、最大 30 件のインラインコメントが投稿されます。各コメントは、違反をトリガーしたコード行に表示されます。PR の差分で 30 件を超える違反が発生した場合、重大度の高い順に 30 件の違反が投稿されます。
* PR コメント (または[PR Gates][11]) が有効になっている製品で結果の到着を待っている間、Datadog は PR の説明に 👀 リアクションを投稿します。すべての結果が届いた後は、次のようになります。
  * すべての結果が良好な場合、リアクションは 👍 に変更されます。
  * 少なくとも 1 件の検出結果がある場合、要約コメントに検出結果の詳細が含まれるため、👀 リアクションは削除されます。

## CI Visibility の PR コメント {#pr-comments-for-ci-visibility}

[ソースコード管理インテグレーション][10]が正しくインストールされている場合、[CI Visibility][7]への初回オンボーディング時に PR コメントがデフォルトで有効になります。Datadog は、プルリクエストで検出された失敗したジョブを要約するコメントを投稿します。

{{< img src="source_code_integration/ci-visibility-pr-comment.png" alt="CI Visibility によって検出された失敗したジョブを要約する PR コメント" style="width:100%;">}}

CI Visibility の PR コメントを無効にするには、次の手順に従います。

1. [{{< ui >}}CI/CD Optimization{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Repositories{{< /ui >}}][12] を開きます。
1. 設定の適用先を選択します: 
   - [{{< ui >}}Organization{{< /ui >}}] タブを選択して、すべてのリポジトリの PR コメントをデフォルトで無効にします。
   - [{{< ui >}}Repository-specific{{< /ui >}}] タブを選択して、単一のリポジトリの PR コメントを無効にします。
1. [{{< ui >}}General{{< /ui >}}] で、[{{< ui >}}PR Comments{{< /ui >}}] をオフにします。

[{{< ui >}}PR Comments{{< /ui >}}] 設定は、CI Visibility と Test Optimization の両方の PR コメントを制御します。

## Code Security の PR コメント {#pr-comments-for-code-security}

[ソースコード管理インテグレーション][10]が正しくインストールされている場合、[Code Security][8]への初回オンボーディング時に PR コメントがデフォルトで有効になります。Datadog は、プルリクエストに次の 2 種類のコメントを投稿します: 

1. プルリクエストで検出された新しい違反を要約する 1 件のコメント。

{{< img src="source_code_integration/code-security-summary-pr-comment.png" alt="Code Security によって検出された新しい違反を要約する PR コメント" style="width:100%;">}}

2. プルリクエストの差分内で、違反を引き起こしたコード行に直接配置される、検出された各違反に対するインラインコメント。

{{< img src="source_code_integration/code-security-inline-pr-comment.png" alt="Code Security によって検出された特定の違反に対するインラインコメント" style="width:100%;">}}

Code Security の PR コメントを無効にするには、[Code Security Repository Settings][13](Code Security のリポジトリ設定) に移動します。

## Test Optimization の PR コメント {#pr-comments-for-test-optimization}

[ソースコード管理インテグレーション][10]が正しくインストールされている場合、[Test Optimization][9]への初回オンボーディング時に PR コメントがデフォルトで有効になります。Datadog は、プルリクエストで検出された失敗したテストおよび不安定なテストを要約するコメントを投稿します。

{{< img src="source_code_integration/test-optimization-pr-comment.png" alt="Test Optimization によって検出された失敗したテストおよび不安定なテストを要約する PR コメント" style="width:100%;">}}

Test Optimization の PR コメントを無効にするには、[CI Visibility の PR コメント](#pr-comments-for-ci-visibility) セクションの説明に従い、[{{< ui >}}CI/CD Optimization{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Repositories{{< /ui >}}][12] で [{{< ui >}}PR Comments{{< /ui >}}] をオフにします。この設定は、CI Visibility の PR コメントも無効にします。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[7]: /ja/continuous_integration/
[8]: /ja/security/code_security/
[9]: /ja/tests/
[10]: /ja/source_code/source-code-management/
[11]: /ja/pr_gates
[12]: https://app.datadoghq.com/ci/settings/ci-cd/repositories
[13]: https://app.datadoghq.com/security/configuration/code-security/settings
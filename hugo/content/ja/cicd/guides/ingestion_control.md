---
aliases:
- /ja/continuous_integration/guides/ingestion_control/
description: 特定のイベントが CI Visibility で処理されないようにする条件の定義方法を学びます。
further_reading:
- link: https://www.datadoghq.com/blog/streamline-ci-testing-with-datadog-intelligent-test-runner/
  tag: ブログ
  text: Datadog Test Impact Analysis で CI テストを効率化する
- link: /continuous_integration/pipelines
  tag: ドキュメント
  text: Pipeline Visibility について学ぶ
title: CI Visibility の取り込み制御を設定する
---
## 概要 {#overview}

除外フィルターを使用すると、特定のイベントが Datadog で処理されないようにする条件を 1 つ以上定義でき、CI Visibility の予算をきめ細かく管理できます。

### 互換性 {#compatibility}
フィルターは Pipeline Visibility で利用できます。

## 除外フィルターの追加 {#adding-an-exclusion-filter}
Pipeline Visibility の設定に除外フィルターは必須ではありません。デフォルトでは、すべてのデータが取り込まれ、処理されます。

組織のフィルターを作成するには、ユーザーアカウントに`ci_ingestion_control_write` [permission][1]が必要です。

1. Datadogで、[{{< ui >}}CI/CD Optimization{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Ingestion{{< /ui >}}][6]を開きます。
2. {{< ui >}}Add an Exclusion Filter{{< /ui >}}を選択します。

{{< img src="ci/add-ci-exclusion-filter.png" alt="[Add an Exclusion Filter](除外フィルターを追加) ボタン" style="width:90%;">}}

3. フィルターに名前を付け、クエリを定義します。クエリを定義すると、入力フィールドの上のプレビューに、クエリに一致する取り込みデータが表示されます。フィルターが作成され有効になると、プレビューに表示されているようなイベントは取り込みから除外されます。

{{< img src="ci/exclusion-filter-pipeline.png" alt="特定のパイプラインの除外フィルターを作成する" style="width:100%;">}}

フィルターを追加すると、このページの各行に以下が表示されます。
- {{< ui >}}Filter name{{< /ui >}} - フィルターの名前
- {{< ui >}}Exclusion query{{< /ui >}} - そのフィルターに対して定義されたクエリ
- トグルで [フィルターを有効化/無効化](#enabling-and-disabling-filters) - 新しく作成したフィルターはデフォルトでオンになっています

1つ以上のフィルターに一致するすべてのスパンは、Datadogによって取り込まれず、処理もされません。

## 除外フィルターのクエリを定義する {#defining-queries-for-an-exclusion-filter}
フィルターは、クエリエディターインターフェースを通じて柔軟に定義されます。[タグ][3]と属性を使用してフィルターを作成します。

### 除外フィルターの例 {#example-exclusion-filters}
以下は、除外フィルターを使用して CI Visibility の利用状況と請求を最適化する方法の例です。

#### Git 作成者のメールアドレスでフィルターする {#filter-by-git-author-email-address}
Git 作成者のメールアドレス (`@git.commit.author.email`) でフィルターを定義することで、特定のコミッターを 1 人以上、監視対象から除外できます。下のスクリーンショットは、この特定の Git 作成者のメールアドレスからのコミットに関連付けられたすべてのスパンが取り込まれないフィルターを示しています。

{{< img src="ci/exclusion-filter-email.png" alt="メールアドレスの取り込み制御除外フィルター" style="width:100%;">}}

#### Git 作成者のメールアドレスドメインでフィルターする {#filter-by-git-author-email-domain}
また、メールアドレスドメインによって一度に多くのコミッターを除外することもできます (たとえば、監視対象のリポジトリにコミットする外部の貢献者を除外したい場合など)。下のスクリーンショットは、クエリ内のドメインと一致しないメールアドレスドメインからのコミットに関連付けられたすべてのスパンが取り込まれないフィルターを示しています。

{{< img src="ci/exclusion-filter-domain.png" alt="メールアドレスドメインの取り込み制御除外フィルター" style="width:100%;">}}

#### リポジトリでフィルターする {#filter-by-repository}
リポジトリ名 (`@git.repository.name`) または ID (`@git.repository.id`) を指定してフィルターを定義することで、特定のリポジトリを監視対象から除外できます (例: 社内テスト用リポジトリ)。下のスクリーンショットは、このリポジトリへのコミットに関連するすべてのスパンが取り込まれないフィルターを示しています。

{{< img src="ci/exclusion-filter-repo.png" alt="リポジトリの取り込み制御除外フィルター" style="width:100%;">}}

## 除外フィルターの更新 {#updating-exclusion-filters}
除外フィルターは、`ci_ingestion_control_write` [権限][4]を持つユーザーが有効化/無効化、更新、削除できます。これらは組織レベルで適用されます。Datadog [Audit Trail][5] を使用すると、誰が除外フィルターを変更したかについての詳細情報を確認できます。

### フィルターの有効化と無効化 {#enabling-and-disabling-filters}
各フィルターの右側にあるトグルを使用して、いつでもフィルターの有効化と無効化を切り替えることができます。新しく作成されたフィルターは、デフォルトで有効になっています。

**注**: ほとんどの場合、フィルターは有効化から 1 秒未満 (p95) で取り込まれたデータに適用されます。ただし、有効化されたフィルターが反映されるまでに数分かかる場合があります。

### フィルターの更新 {#updating-filters}
[{{< ui >}}CI/CD Optimization{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Ingestion{{< /ui >}}][6]ページでは、いつでもフィルター名の変更や除外フィルターのクエリの修正を行うことができます。

{{< img src="ci/exclusion-filter-edit.png" alt="取り込み制御の除外フィルター編集ボタン" style="width:90%;">}}

### フィルターの削除 {#deleting-filters}
削除アイコンをクリックすると、フィルターを削除できます。

{{< img src="ci/exclusion-filter-delete.png" alt="取り込み制御の除外フィルター削除ボタン" style="width:90%;">}}

## 関連資料 {#further-reading}
{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/account_management/rbac/permissions/#ci-visibility
[3]: /ja/getting_started/tagging/
[4]: /ja/account_management/rbac/permissions/#ci-visibility
[5]: /ja/account_management/audit_trail/events/#ci-visibility-events
[6]: https://app.datadoghq.com/ci/settings/ci-cd/ingestion
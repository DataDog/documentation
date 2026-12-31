---
description: すべての CI ジョブが実行されない場合でも、祖先コミットのカバレッジデータを再利用することで、プルリクエストごとに正確な合計カバレッジを維持します。
further_reading:
- link: /code_coverage
  tag: ドキュメント
  text: コードカバレッジ
- link: /code_coverage/setup
  tag: ドキュメント
  text: コードカバレッジのセットアップ
- link: /code_coverage/configuration
  tag: ドキュメント
  text: コードカバレッジの設定
- link: /code_coverage/flags
  tag: ドキュメント
  text: フラグによるカバレッジデータの整理
title: コードカバレッジのキャリーフォワード (Carryforward)
---
## 概要 {#overview}

大規模なリポジトリでは、CI パイプラインはプルリクエストで変更されたファイルに関連するテストジョブのサブセットのみを実行することがよくあります。例えば、フロントエンドのコードのみを変更する PR では、バックエンドのユニットテストや統合テストがスキップされる場合があります。その場合、一部のカバレッジレポートのみがコミットに対してアップロードされるため、スキップされたジョブのデータが不足し、合計カバレッジメトリクスが低下します。

Carryforward はこの問題を解決します。コミットのカバレッジレポートが不足している場合、Datadog は祖先コミットから最新の該当レポートを再利用するため、すべての CI ジョブが実行された場合の結果が合計カバレッジに反映されます。

Carryforward は [フラグ][1] 単位で機能します。ターゲットコミットにアップロードされたレポートがない各フラグについて、Datadog はコミットの祖先を遡り、そのフラグが付けられた最新のレポートを再利用します。

{{< img src="code_coverage/carryforward_overview.png" alt="2 つのアップロード済みレポートを持つコミット A と、1 つのアップロード済みレポートおよびコミット A から引き継がれた 1 つのレポートを持つコミット B を示す図。" style="width:80%" >}}

## 前提条件 {#prerequisites}

Carryforward は [コードカバレッジのフラグ][1] を基盤としています。Carryforward を有効にする前に、以下の手順を実行します。

- `datadog-ci coverage upload` の `--flags` オプションを使用して、すべてのカバレッジレポートに 1 つ以上のフラグを付けます。[カバレッジレポートにフラグを追加する][2] を参照してください。
- CI 実行間で一定のフラグセットを使用します。対応するテストやテスト対象のコードが変更されるたびに、同じフラグが生成される必要があります。CI がテストをワーカー間でランダムに分散させる場合や、実行ごとに異なるレポートセットを生成する場合、キャリーフォワードの結果は意味をなしません。

一貫性を保つために、カバレッジレポートごとに 1 つの CI ジョブを割り当てます。例えば、ユニットテスト、バックエンド統合テスト、UI(ユーザーインターフェース) テストにそれぞれ別のジョブを使用し、各ジョブのレポートに一貫して同じフラグを付けます。

## キャリーフォワードの有効化 {#enable-carryforward}

キャリーフォワードは、リポジトリのルートにある `code-coverage.datadog.yml` ファイルで設定します。

### すべてのフラグでのキャリーフォワードの有効化 {#enable-carryforward-for-all-flags}

トップレベルの `carryforward` フィールドを `true` に設定すると、リポジトリ内のすべてのフラグに対してキャリーフォワードが有効になります: 

{{< code-block lang="yaml" filename="code-coverage.datadog.yml" >}}
schema-version: v1
carryforward: true
{{< /code-block >}}

### 特定のフラグでのキャリーフォワードの有効化 {#enable-carryforward-for-specific-flags}

特定のフラグのサブセットに対してのみキャリーフォワードを有効にするには、トップレベルの `carryforward` フィールドを未設定 (または `false`) のままにし、`flags` マップを使用してフラグごとにオプトインします: 

{{< code-block lang="yaml" filename="code-coverage.datadog.yml" >}}
schema-version: v1
flags:
  unit-tests:
    carryforward: true
  integration-tests:
    carryforward: true
{{< /code-block >}}

### 特定のフラグでのキャリーフォワードの無効化 {#disable-carryforward-for-specific-flags}

リポジトリレベルでキャリーフォワードが有効になっている場合、個々のフラグに対して無効にすることができます。これは、不安定なテストスイートや、祖先のデータを再利用することが適切でないレポートタイプに役立ちます: 

{{< code-block lang="yaml" filename="code-coverage.datadog.yml" >}}
schema-version: v1
carryforward: true
flags:
  nightly-tests:
    carryforward: false
{{< /code-block >}}

この例では、`nightly-tests` を除くすべてのフラグにキャリーフォワードが適用されます。

## キャリーフォワードの仕組み {#how-carryforward-works}

キャリーフォワードが有効なリポジトリに新しいコミットがプッシュされると、Datadog は以下の手順を実行します: 

1. コミットの祖先を遡って確認します。
2. キャリーフォワードが有効なすべてのフラグについて、そのフラグがタグ付けされた最新のレポートを検索します。
3. 新しいコミットに対して、そのフラグの新しいレポートがアップロードされるまで、それらの祖先レポートのカバレッジデータを再利用します。

新しいコミットの同じフラグに対して実際のレポートがアップロードされるとすぐに、繰り越されたデータは自動的に置き換えられます。コミット上のマージされた合計カバレッジは、常に以下の組み合わせを反映しています: 

- コミット用にアップロードされた新しいレポート
- 新しいレポートがアップロードされなかったフラグの繰り越しレポート

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/code_coverage/flags
[2]: /ja/code_coverage/flags#add-flags-to-coverage-reports
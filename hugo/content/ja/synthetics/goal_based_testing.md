---
description: ユーザーが、プロンプトに基づいた非決定論的なエージェント型 Synthetic テストを使用して、アプリケーションで目標を達成できることを確認します。
further_reading:
- link: /synthetics/bits_testing/
  tag: ドキュメント
  text: Bits Testing
- link: /synthetics/browser_tests/
  tag: ドキュメント
  text: ブラウザテスト
- link: /synthetics/test_suites/
  tag: ドキュメント
  text: テストスイート
- link: https://www.datadoghq.com/pricing/?product=synthetic-monitoring#products
  tag: 料金
  text: Synthetic Monitoring の料金
private: true
title: 目標ベースのテスト
---
{{< callout url="https://www.datadoghq.com/product-preview/bits-testing/" >}}
目標ベースのテストはプレビュー版です。アクセスをリクエストして、承認をお待ちください。
{{< /callout >}}

## 概要 {#overview}

目標ベースのテストは、プロンプトに基づいた非決定論的なエージェント型テストを使用して、ユーザーがアプリケーションで特定の目標を達成できることを確認する Synthetic テストの一種です。これは、AI 機能のテストや、継続的なテストのメンテナンスが不要であることが望ましい、重要なユーザージャーニーの検証に適しています。

ブラウザテストとは異なり、目標ベースのテストは、記録された規定の手順に従うものではありません。代わりに、エージェントがアプリケーションを調べ、ユーザーが規定した目標を達成するために複数の方法を試します。

## 目標ベースのテストを作成する {#create-a-goal-based-test}

目標ベースのテストを作成するには、次の 2 つの方法があります。

- ジャーニーのテストスイートの一部として、[Bits Testing][1] で自動的に生成します。
- [{{< ui >}}New Test{{< /ui >}}] (新規テスト) をクリックし、[Goal-Based test] (目標ベースのテスト) を選択して手動で作成します。

{{< img src="synthetics/goal_based_testing/goal_based_test.png" alt="[Goal-Based Test] が選択されている [New Synthetics Test] (新しい Synthetic テスト) ダイアログ" style="width:60%;" >}}

### 手動でのテスト作成 {#manual-test-creation}

目標ベースのテストを手動で作成するには、次のようにします。

- テスト対象アプリケーションの **開始 URL** を入力します。
- 明確な言葉でプロンプトとして**目標**を記述します (例: 「サポートチャットボットに製品を推奨するよう依頼する」)。
- テストを実行する**場所**を選択します。「[サポートされている場所](#supported-locations)」を参照してください。
- 必要に応じて、ログイン資格情報などの変数を再利用するために[プロファイル][2]を選択します。
- [{{< ui >}}Run Now{{< /ui >}}] (今すぐ実行) をクリックします。

{{< img src="synthetics/goal_based_testing/new_goal_based_test.png" alt="開始 URL および目標フィールドが示されている [New Goal-Based Test] (新しい目標ベースのテスト) パネル" style="width:80%;" >}}

### サポートされている場所 {#supported-locations}

目標ベースのテストは、リモート実行を使用するプライベートロケーションを含め、Bits Testing と同じ場所から実行されます。「[Bits Testing ジョブのトリガー][4]」を参照してください。

## テスト実行の評価 {#evaluate-a-test-run}

目標ベースのテストを開始すると、エージェントは開始 URL から、ユーザーが目標を達成するために選択する可能性があるさまざまなパスに分岐しながら、アプリケーションを調べます。

実行が終了し、調査対象となった分岐のいずれかが目標を達成した場合は、テストで [**Pass**] (合格) の結果が報告されます。いずれの分岐も目標を達成しなかった場合、またはエージェントでエラーが発生した場合は、[**Fail**] (失敗) の結果が報告されます。目標ベースのテストでは、結果に加えて以下が表示されます。

- 合格または失敗の結果の根拠を説明する概要。
- エージェントが実行したアクションの手順を一つずつ示し、具体的に何が行われたのかを確認できる手順の説明。

{{< img src="synthetics/goal_based_testing/goal_based_test_run_result.png" alt="調査されたパス、失敗の理由、最終的なスクリーンショットが示されている、失敗した目標ベースのテスト実行" style="width:100%;" >}}

## テストのスケジュールと編集 {#schedule-and-edit-a-test}

最初の実行が完了したら、[{{< ui >}}Edit test{{< /ui >}}] (テストの編集) アイコンをクリックして次の操作を行います。

- テストを定期的に実行するようにスケジュールします。
- テスト名を編集します。
- タグを追加します。
- 選択したプロファイルを変更します。
- [{{< ui >}}Save Test{{< /ui >}}] (テストを保存) をクリックします。

{{< img src="synthetics/goal_based_testing/goal_based_test_schedule.png" alt="繰り返し間隔のオプションが表示された、目標ベースのテスト作成ウィザードのスケジュール設定ステップ" style="width:80%;" >}}

## 請求 {#billing}

料金については、「[Synthetic Monitoring の料金][3]」を参照してください。

## 参考資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/synthetics/bits_testing/
[2]: /ja/synthetics/bits_testing/#profiles
[3]: https://www.datadoghq.com/pricing/?product=synthetic-monitoring#products
[4]: /ja/synthetics/bits_testing/#trigger-a-bits-testing-job
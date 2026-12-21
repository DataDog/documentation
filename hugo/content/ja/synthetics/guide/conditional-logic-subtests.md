---
further_reading:
- link: /synthetics/browser_tests/advanced_options
  tag: ドキュメント
  text: ブラウザテストステップの詳細オプションの設定
- link: /synthetics/browser_tests/test_steps#subtests
  tag: ドキュメント
  text: ブラウザテストステップ
- link: /synthetics/multistep
  tag: ドキュメント
  text: マルチステップ API テスト
products:
- icon: browser
  name: ブラウザテスト
  url: /synthetics/browser_tests/
- icon: synthetics
  name: マルチステップ API テスト
  url: /synthetics/multistep/
- icon: mobile
  name: モバイルアプリテスト
  url: /synthetics/mobile_app_testing/
title: シンセティックテストにおける条件付きロジックの実装
---
{{< product-availability >}}

## 概要 {#overview}

条件分岐を使用すると、Synthetic Monitoring のテストをさまざまなアプリケーションの状態に適応させ、実行時の条件に基づいて異なるパスを実行できます。単一の直線的な順序に従う代わりに、テストでは実行またはスキップするステップや、失敗後に処理を続行するかどうかを決定できます。

このガイドでは、条件分岐の 3 つのユースケースについて説明します。各ユースケースには、以下のステップ実行オプションの 1 つ以上が適用されます。
- {{< ui >}}If this step fails, continue to next step{{< /ui >}}
- {{< ui >}}If this step fails, mark test as failed{{< /ui >}}
- {{< ui >}}If this step succeeds, stop this test and mark it as passed{{< /ui >}}
- {{< ui >}}Always run this step{{< /ui >}}

## アプリケーションの状態に応じた異なるテストパスの実行 {#run-different-test-paths-based-on-application-state}

このパターンは、A/B(エー・ビー) テストのようにアプリケーションが異なる UI(ユーザーインターフェース) の状態を表示する可能性があり、検出した状態に応じて異なるステップを実行する単一のテストが必要な場合に使用します。

**ロジックの例:**
- ジャーニー A のヘッダーが見つかった場合は、ジャーニー A のステップを実行します。
- それ以外で、ジャーニー B のヘッダーが見つかった場合は、ジャーニー B のステップを実行します。

このパターンの設定手順

1. ジャーニー A を表すサブテストを作成します。
   1. ジャーニー A の要素を確認するステップを追加します(例: ジャーニー A のヘッダーをアサートまたはクリックするステップ)。
   1. そのサブテスト内に、残りのジャーニー A のステップを追加します。
2. サブテストの高度なオプションで、以下を設定します。
   - {{< ui >}}If this step fails, continue to next step{{< /ui >}}: 失敗によってテスト全体が停止するのを防ぎます。
   - {{< ui >}}If this step fails, mark test as failed{{< /ui >}}: デフォルトで選択されています。ジャーニー A が見つからないときにテストが失敗しないように、このオプションをオフにします。
   - {{< ui >}}If this step succeeds, stop this test and mark it as passed{{< /ui >}}: ジャーニー A が見つかった場合にテストを終了し、他のジャーニーを実行しません。
3. ジャーニー B 用に 2 つ目のサブテストを追加します。ジャーニー B の要素を確認するステップの後に、ジャーニー B のステップを続けます。
4. ジャーニー B のサブテストで {{< ui >}}If this step fails, continue to next step{{< /ui >}} を選択します。どちらのジャーニーも見つからないときにテストが失敗するように、{{< ui >}}If this step fails, mark test as failed{{< /ui >}} を選択したままにします。
5. サブテストを、まずジャーニー A、次にジャーニー B を実行する順序に設定します。ジャーニー A が一致した場合、テストは停止し、合格となります。そうでない場合、ジャーニー A は失敗しますが、テスト全体は失敗せず、ジャーニー B が実行されます。

{{< img src="synthetics/guide/conditional_logic/subtests.png" alt="if/else ステップの実行オプションを示すサブテストの設定" style="width:60%;" >}}

サブテストの設定オプションの詳細については、[サブテスト][1]を参照してください。

## 最初に使用可能な要素の操作 {#interact-with-the-first-available-element}

在庫のある製品サイズを選択する場合や、リスト内の最初に使用可能な項目を選択する場合など、最初に使用可能なオプションを操作する必要があるときにこのパターンを使用します。

**ロジックの例:**
- 製品 A が利用可能な場合は、購入に進みます。
- そうでなく、製品 B が利用可能な場合は、製品 B で購入に進みます。
- そうでない場合は、次に利用可能な製品に進みます。

このパターンの設定手順

1. 対象の要素を操作するステップを追加します(例: {{< ui >}}Add to Cart{{< /ui >}}ボタンをクリックする、または {{< ui >}}Select a Size{{< /ui >}} ドロップダウンからサイズを選択する)。
2. ステップの高度なオプションで、利用可能な要素のみを対象とする XPath(XML Path Language) または CSS(カスケーディングスタイルシート) を使用して {{< ui >}}User Specified Locator{{< /ui >}} を設定します(例: `.size.available`、または在庫状況を示すクラス)。
3. 一致する要素が見つからない場合でもテストが継続されるように、{{< ui >}}If this step fails, continue to next step{{< /ui >}}を選択します。次に、テストが失敗しないように、{{< ui >}}If this step fails, mark test as failed{{< /ui >}}(デフォルトで選択されています)の選択を解除します。
4. 次のオプション(例: 別のサイズや製品)を試すフォローアップステップまたはサブテストを追加します。
5. UIにフィルターや検索機能がある場合は、ロケーターが適切な要素のみを対象にするよう、まず表示する項目を利用可能なものに絞り込むステップを追加します。

{{< img src="synthetics/guide/conditional_logic/if_this_step_fails.png" alt="[Continue to next step](次のステップに進む) が選択され、[Mark test as failed](テストを失敗としてマーク) の選択が解除されたステップの高度なオプション" style="width:60%;" >}}

## 特定のステップの常時実行 {#always-run-specific-steps}

ログアウト、リソースの解放、エラー状態のキャプチャなど、以前の結果に関係なく特定のステップを常に実行する必要がある場合は、このパターンを使用します。
**注**: Browser と Mobile App のテストにのみ適用されます。

このパターンの設定手順

1. テストの最後に、クリーンアップまたはティアダウンのステップのみを含むサブテストを追加します。
2. サブテストの高度なオプションで、{{< ui >}}Always run this step{{< /ui >}}を有効にします。
3. テストを保存します。クリーンアップのサブテストは、それより前のステップが失敗した場合でも実行されます。

{{< img src="synthetics/guide/conditional_logic/always_run_step.png" alt="[Always run this step](このステップを常に実行) が有効になっているサブテストの高度なオプション" style="width:60%;" >}}

詳細については、[実行動作の設定][2]を参照してください。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/synthetics/browser_tests/advanced_options#subtests
[2]: /ja/synthetics/browser_tests/advanced_options#set-execution-behavior
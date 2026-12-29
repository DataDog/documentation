---
description: Bits Investigation を使用して Error Tracking の課題を調査し、エラーの根本原因と影響を特定します。
further_reading:
- link: /bits_ai/bits_investigation/
  tag: ドキュメント
  text: Bits Investigationについて学ぶ
- link: /bits_ai/bits_investigation/chat_bits_investigation/
  tag: ドキュメント
  text: Bits Investigationとチャットする
- link: /bits_ai/bits_code/
  tag: ドキュメント
  text: Bits Codeでコード修正を生成する
- link: /source_code/
  tag: ドキュメント
  text: Source Code Integration を設定する
- link: /account_management/billing/ai_credits/
  tag: ドキュメント
  text: AIクレジット
title: Bits AI でエラーを調査する
---
## 概要 {#overview}

[Bits Investigation][1] は、本番環境の問題を調査する自律型 AI エージェントです。Error Tracking の課題から調査を開始すると、Bits はエラーのスタックトレースや関連するテレメトリを含めて分析します。[Source Code Integration][3] を設定すると、Bits はソースコードも分析します。その後、問題の根本原因として考えられるものと、その影響を報告します。

各調査には [AI クレジット][10] が使用されます。これには、Error Tracking モニターが自動的に開始する調査も含まれます。使用量を管理するために、管理者は [AI クレジット制限][11] を設定できます。調査を停止するには、[Bits Investigation を無効にする][12] を参照します。

Error Tracking から開始されたすべての調査を一覧表示するには、[Bits AI アクティビティ][9] を開き、`source:error-tracking-issue` でフィルタリングします。

## 前提条件 {#prerequisites}

- 調査を表示するには、[{{< ui >}}Bits Investigations Read{{< /ui >}} 権限][2] が必要です。調査を開始するには、[{{< ui >}}Bits Investigations Write{{< /ui >}} 権限][2] が必要です。
- エラー発生時に実行されていたコードを Bits が読み取れるようにするには、[Source Code Integration][3] を設定します。Bits はソースコードにアクセスできなくても調査できますが、根本原因分析の精度は低下します。
- コード修正を生成するには、リポジトリへの書き込みアクセス権と [{{< ui >}}Bits Code Write{{< /ui >}} 権限][2] が必要な [Bits Code][8] を設定します。

## Error Tracking の課題を調査する {#investigate-an-error-tracking-issue}

Bits Investigation を使用して Error Tracking の課題を調査するには、次の手順に従います。

1. [Error Tracking Explorer][4] で課題をクリックして、課題パネルを開きます。
1. {{< ui >}}Review{{< /ui >}} タブで、{{< ui >}}Bits Investigation{{< /ui >}} バナー内の {{< ui >}}Investigate this issue{{< /ui >}} をクリックします。

   {{< img src="error_tracking/bits_investigation/start_investigation.png" alt="Error Tracking の課題の [Review](レビュー) タブにある Bits Investigation バナー。[Uses AI Credits](AI クレジットを使用) ラベルと [Investigate this issue](この課題を調査) ボタンが表示されています。" style="width:100%;" >}}

   調査の実行中、バナーには進捗状況とトリガーしたユーザーが表示されます。調査には通常数分かかります。
1. 調査が完了したら、バナーで調査結果を確認します: 

   - **根本原因**: Bits が収集した証拠に基づく、エラーの最も可能性の高い原因を示します。
   - **影響**: エラーがユーザーやサービスに与える影響を示します。

   調査が完了すると、バナーに根本原因と影響が並べて表示されます: 

   {{< img src="error_tracking/bits_investigation/investigation_summary.png" alt="Error Tracking の課題の [Review] タブ。Bits Investigation によって特定された根本原因と影響が表示されています。" style="width:100%;" >}}

   結論を裏付けるためのデータが不足している場合、Bits はその調査を「結論が出せない」とマークします。
1. (任意) 調査の全容を確認するには、バナー内の {{< ui >}}View Investigation{{< /ui >}} をクリックします。

   調査ページには、結論、推奨される次のステップ、および証拠のタイムラインが表示されます。

   {{< img src="error_tracking/bits_investigation/investigation_report.png" alt="Error Tracking の課題の Bits Investigation ページ。結論、根本原因、影響、推奨される次のステップ、およびタイムラインが表示されています。" style="width:100%;" >}}

調査について追加で質問するには、Bits Chat を使用します。詳細については、[Chat with Bits Investigation][6] を参照します。

Bits がどのように結論に達するか、また調査手順を確認する方法について詳しくは、Investigate Issues の [How Bits investigates][5] を参照します。

## コード内の問題を修正{#fix-the-issue-in-code}

根本原因がコードにある場合、Bits Investigation は [Bits Code][7] を使用して修正を生成します。修正は、調査ページの次のステップの提案として表示され、変更の概要と差分が示されます。

コード修正の次のステップには、プルリクエストを開く、または修正作業を続けるためのアクションが含まれています。

{{< img src="error_tracking/bits_investigation/code_fix_next_step.png" alt="Bits Code によって生成されたコード修正を含む提案された次のステップ。概要、差分、[Create PR](PR を作成) ボタン、[View in Bits Code](Bits Code で表示) ボタンが表示されます。" style="width:100%;" >}}

次のステップから、以下の操作が可能です。

- {{< ui >}}Create PR{{< /ui >}} をクリックして、修正を含むプルリクエストを開きます。
- {{< ui >}}View Full Diff{{< /ui >}} をクリックして、変更されたすべてのファイルを確認します。
- {{< ui >}}View in Bits Code{{< /ui >}} をクリックして、Bits Code セッションで修正内容をさらに改善します。

Bits Code が変更を自動的にマージすることはありません。生成されたコードは、マージする前に確認およびテストしてください。

## 関連情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/bits_ai/bits_investigation/
[2]: /ja/account_management/rbac/permissions/#bits-ai
[3]: /ja/source_code/
[4]: https://app.datadoghq.com/error-tracking
[5]: /ja/bits_ai/bits_investigation/investigate_issues/#how-bits-investigates
[6]: /ja/bits_ai/bits_investigation/chat_bits_investigation/
[7]: /ja/bits_ai/bits_code/
[8]: /ja/bits_ai/bits_code/setup/
[9]: https://app.datadoghq.com/bits/autonomous-ops/activity?query=source%3Aerror-tracking-issue
[10]: /ja/account_management/billing/ai_credits/
[11]: /ja/account_management/billing/ai_credit_limits/
[12]: /ja/bits_ai/bits_investigation/configure/#disable-bits-investigation
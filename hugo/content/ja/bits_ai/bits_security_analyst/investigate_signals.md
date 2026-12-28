---
description: Bits Security Analyst による Cloud SIEM シグナルの調査を確認します。判定、証拠、調査手順、ユーザーへの連絡が含まれます。
further_reading:
- link: /bits_ai/bits_security_analyst/respond
  tag: ドキュメント
  text: Bits Security Analystで対応する
- link: /bits_ai/bits_security_analyst/knowledge_sources
  tag: ドキュメント
  text: ナレッジソース
title: Bits Security Analystで調査する
---
## Bits の調査方法 {#how-bits-investigates}

Bits Security Analyst の調査は自律的に行われます。Bits Security Analyst に対して検出ルールが有効になっている場合、Bits はそのルールが生成した対象シグナルをそれぞれ調査します。セキュリティシグナル、ログ、および接続されているサードパーティのソースにクエリを実行し、結果を分析して、以下のいずれかの判定を推奨します。

- 良性
- 疑わしい
- 悪意のある

Bits は調査中に[ナレッジソース][1]を適用するため、その推論には組織のポリシーと環境が反映されます。デフォルトでは、Bits は重大度が中以上のシグナルを調査します。Bits が調査するルールと重大度を変更するには、[Bits Security Analyst のセットアップ][2]を参照します。

## 調査を検索する {#find-investigations}

[Cloud SIEM Signals Explorer][3]で、[**Bits Security Analyst**] タブをクリックすると、Bits が調査したシグナルのみが表示されます。[**Severity**](重大度) 列の Bits AI ステータスは、Bits がシグナルを [**Benign**](良性)、[**Suspicious**](疑わしい)、または [**Malicious**](悪意のある) と判定するまで、[**Investigating**](調査中) と表示されます。

{{< img src="bits_ai/bits_security_analyst_signals_explorer_01.png" alt="Cloud SIEM シグナルエクスプローラーの Bits Security Analyst タブ" style="width:100%;" >}}

Cloud SIEM の通知を使用して新しいシグナルアラートを[通知プラットフォーム][8]に送信すると、Bits は結論と調査の全文へのリンクをその通知に自動的に追加します。調査の完了時に通知を受け取るには、[完了した調査の通知を受け取る](#get-notifications-for-completed-investigations)を参照します。

## 調査を確認する {#review-an-investigation}

Bits による調査がある行をクリックして、[**Bits AI Investigation**](Bits AI 調査) サイドパネルを開きます。サイドパネルには以下が表示されます。

[- **Conclusion**](結論): 判定と、Bits がその判定に至るために使用した主な証拠。
  {{< img src="bits_ai/bits_security_analyst_example_conclusion.png" alt="「AWS IAM AdministratorAccess ポリシーがユーザーに適用されました」というタイトルの、良性と評価された Bits Security Analyst による検出例。" style="width:100%;" >}}
[- **Suggested next steps**](推奨される次のステップ): ルールの調整や緩和策など、シグナルへの対応に関する推奨事項。詳細については、[Bits Security Analyst で対応する][5]を参照します。
  {{< img src="bits_ai/bits_security_analyst_example_tuning_suggestions_01.png" alt="調査の [Rule Tuning Recommendations](ルール調整の推奨事項) セクション。変更内容と理由を示す 2 つの抑制設定の提案が含まれ、それぞれに [Create Suppression](抑制を作成) ボタンがあります。" style="width:100%;" >}}
[- **Investigative steps**](調査ステップ): Bits が実行した各データクエリと、その埋め込み結果、クエリ全文へのリンク、各ステップの分析。Bits が状況に応じたコンテキストやスキルを適用した場合、上部の [**Organization context**](組織のコンテキスト) セクションにそれらが一覧表示されます。詳細については、[調査で Bits が知識を使用するタイミングを確認する][7]を参照します。
  {{< img src="bits_ai/bits_security_analyst_example_investigative_steps_01.png" alt="調査の [Investigative Steps] セクション。ユーザーの GitHub クローンアクティビティについて Bits が回答した質問と、各調査結果の概要およびその根拠となるクエリが表示されています。" style="width:100%;" >}}

### サイドパネルからアクションを実行する{#take-action-from-the-side-panel}

サイドパネルからは、次の操作も可能です。

- Bits の調査結果が事前入力されたケースを作成する
- SOARブループリントを使用してワークフローを実行する
- インシデントを宣言する
- ルール抑制を追加する
- シグナルをアーカイブするか、通常の Cloud SIEM インターフェースでシグナルを表示する
- Bits の分析に対するフィードバックを送信する

## ユーザーアウトリーチ {#user-outreach}

次の適切な対応が関係者への確認である場合、Bits はシグナルに関連付けられたユーザーに Slack で直接連絡し、そのアクティビティを実行したかどうかを尋ねることができます。例えば、ユーザーが通常とは異なる場所からサインインした場合、Bits はそのユーザーにサインインの確認を求めることができます。Bits は、クエリで取得したログやテレメトリとともに、その回答を調査の証拠として扱います。

ユーザーアウトリーチは Slack で利用できます。Bits は Datadog アプリを通じて Slack でユーザーにメッセージを送信します。

ユーザーアウトリーチは、調査において次のように表示されます。

- Bits が送信したメッセージ、送信先、および送信日時。
- ユーザーの回答、およびそれが判定に与えた影響。
- Bits がメッセージを送信しなかった場合、またはユーザーが返信しなかった場合、調査にはアウトリーチが完了しなかったこととその理由が表示されます。

[アウトリーチモード][6]に応じて、Bits は次のいずれかの方法でアウトリーチを送信します。

[- **Manual**](手動): Bits がアウトリーチを準備し、アナリストが確認して承認してから送信します。
[- **Automated**](自動): Bits は許可されたルールについてアウトリーチを自動的に送信します。アナリストは、どのルールに対しても手動でアウトリーチを開始できます。

アウトリーチモードの選択と許可するドメインの設定については、[ユーザーアウトリーチの設定][6]を参照します。

## 完了した調査の通知を受け取る {#get-notifications-for-completed-investigations}

Bits Security Analyst が調査を完了したときに通知を受け取るためのセキュリティ通知ルールを作成できます。[通知ルールの作成][4]の手順に従います。通知ルールをトリガーするために必要なタグと属性を指定する際に、タグ `@workflow.bits_investigator.state:*` を追加します。

## フィードバックを送信する {#give-feedback}

調査の終了時に、サイドパネルのフィードバックコントロールを使用して、Bits の結論と証拠が正しかったかどうかを伝えます。Bits が誤った場合は、正しい判定とその理由を伝えます。評価だけよりも、具体的なフィードバックの方が役立ちます。

フィードバックは確認され、今後の調査に役立てられます。

## さらに詳しく {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/bits_ai/bits_security_analyst/knowledge_sources
[2]: /ja/bits_ai/bits_security_analyst/configure#enable-bits-security-analyst
[3]: https://app.datadoghq.com/security/siem/signals
[4]: /ja/security/notifications/rules#create-notification-rules
[5]: /ja/bits_ai/bits_security_analyst/respond
[6]: /ja/bits_ai/bits_security_analyst/configure#configure-user-outreach
[7]: /ja/bits_ai/bits_security_analyst/knowledge_sources#view-when-bits-uses-knowledge-in-an-investigation
[8]: /ja/security/notifications/
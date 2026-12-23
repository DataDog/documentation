---
aliases:
- /ja/bits_ai/bits_ai_sre/remediate_issues/
- /ja/bits_ai/bits_investigation/remediate_issues/
- /ja/bits_ai/bits_ai_sre/take_action/
- /ja/bits_ai/bits_investigation/take_action/
description: Bits が根本原因の調査に対して、実行可能な修復の次のステップをどのように提示するかを確認します。
further_reading:
- link: https://www.datadoghq.com/blog/bits-ai-autonomous-ops/
  tag: ブログ
  text: Bits AI による本番環境の問題の自律的な発見と修正
- link: https://www.datadoghq.com/blog/bits-autonomous-operations-infrastructure/
  tag: ブログ
  text: Bits Autonomous Operations によるインフラストラクチャの問題の自動修正
site_support_id: bits_remediation
title: Bits Remediation
---
## Bits Remediation の概要 {#overview-of-bits-remediation}

Bits Remediation は、オンコールエンジニア、SRE、プラットフォームチームが、[Bits Investigation][1] によって特定された根本原因に対処できるよう支援します。調査結果に基づき、Bits はコードの修正案を生成し、トリアージアクションを実行し、インフラストラクチャに対してアクションを実行できます。管理者は、Bits が実行できるアクションと、その承認が必要な担当者を管理します。変更を承認して適用すると、Bits は問題が解決したことを検証します。

例えば、Bits はエラー率の上昇が不具合のある Kubernetes デプロイメントに起因することを突き止める場合があります。調査結果を基に、Bits を使用してインシデントを起票し、デプロイメントをロールバックして、根本的なエラーを修正するプルリクエストを生成できます。その後、Bits はエラー率が正常に戻ったことを検証できます。

この画像は、推奨される次のステップを含む Bits Investigation の修復計画を示しています: 

{{< img src="bits_ai/bits_remediation/remediation_plan.png" alt="Bits Investigation の修復計画で提案された 5 つの次のステップは、インシデントの宣言、Kubernetes デプロイメントの更新、Jira 課題の作成、コードの修正、完了とマークされた解決の検証です。その下には、モニターが [OK] に戻った後、問題のステータスが [Resolved](解決済み) になったことが示されています。" style="width:100%;" >}}

## 自動コード修正 {#automatic-code-fixes}

Bits は [Bits Code][2] と統合され、調査の修復計画の一環としてコード修正を生成します。Bits Code はソースコードプロバイダーに接続し、Datadog が検出した既存の問題に基づいて、本番環境に適用できるプルリクエストを作成、更新し、改善を重ねます。これにより、根本原因がコードにある問題を調査から直接解決できます。

### 自動コード修正の有効化 {#enable-automatic-code-fixes}

コード修正を有効にするには: 

1. [Bits Code のセットアップ][3]を行います。
1. (任意) Bits にプルリクエストを作成させるには、[auto-push][4] を有効にします。デフォルトでは、提案された修正からプルリクエストを作成します。

   Bits が問題の根本原因はコードにあると特定すると、Bits は修正案を自動的に生成します。

### 自動コード修正の無効化 {#disable-automatic-code-fixes}

デフォルトでは、Bits Code が構成されている場合、Bits は根本原因がコードにある調査に対して自動的にコード修正を生成します。

代わりに手動でコード修正を生成するには、次の手順を実行します。
* [{{< ui >}}Settings{{< /ui >}}][5] で自動コード修正の生成を無効にします。

### コード修正の確認と承認 {#review-and-approve-code-fixes}

調査からコード修正を確認して承認するには、次の手順を実行します。

1. {{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Investigations{{< /ui >}} に移動し、対象の調査を開きます。
1. 調査内の {{< ui >}}Next Steps{{< /ui >}} で、提案されたコード修正を確認します: 
   {{< img src="bits_ai/bits_remediation/code_fix.png" alt="[Next Steps](次のステップ) に表示されたコード修正案には、変更の概要、`login_controller.rb` の差分、プルリクエストの作成または Bits Code でのセッション表示を行うボタンがあります。" style="width:100%;" >}}
1. (任意) コードセッション内で Bits とチャットし、提案されたコード修正を更新します。
1. [auto-push][4] が無効になっている場合は、提案された修正からプルリクエストを作成します。
1. 準備ができたら、プルリクエストを確認してマージします。

## トリアージアクション {#triage-actions}

調査中、Bits は調査および接続されたインテグレーションから関連するコンテキストを取得し、Slack メッセージ、インシデントの説明、チケットのメタデータを事前入力します。これにより、手作業が減り、一貫性を確保しやすくなり、応答が速くなります。

### サポートされているトリアージアクション {#supported-triage-actions}

サポートされているトリアージアクションには、以下が含まれます。

- Slack メッセージの送信
- Datadog および PagerDuty でのインシデント作成
- Datadog On-Call を使用したエンジニアへのページング
- Datadog Work Management での作業項目の作成
- Jira チケットの起票

### トリアージアクションの実行 {#run-triage-actions}

調査からトリアージアクションを実行するには、次の手順を実行します。
1. {{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Investigations{{< /ui >}} に移動し、対象の調査を開きます。
1. 調査内の {{< ui >}}Next Steps{{< /ui >}} で、トリアージアクションを確認して実行します。

## インフラストラクチャアクション {#infrastructure-actions}

{{< callout url="https://www.datadoghq.com/product-preview/bits-autonomous-operations-preview-capabilities/" >}}
  自律的な修復と AWS アクションはプレビュー版です。[<strong>Request Access</strong>](アクセスをリクエスト) をクリックして、プレビュープログラムに参加します。
{{< /callout >}}

調査中、Bits は Kubernetes デプロイメントのロールバック、EC2 インスタンスの再起動、AWS Lambda 関数の呼び出しなど、インフラストラクチャに対して実行する修復アクションを推奨できます。インフラストラクチャアクションは、インフラストラクチャに関連する根本原因を解決したり、長期的な修正に取り組んでいる間に問題の影響を軽減したりすることができます。利用可能なアクションの詳細については、[アクションカタログ][6] を参照してください。

### 修復モード {#remediation-modes}

Bits は、インフラストラクチャアクションに対して以下のモードをサポートしています。

- **手動の推奨事項**: 調査の {{< ui >}}Next Steps{{< /ui >}} セクションから推奨コマンド(例: `kubectl patch` コマンド)をコピーし、自分の CLI で実行します。
- **ワンクリックアクション**: 調査の {{< ui >}}Next Steps{{< /ui >}} セクションで [{{< ui >}}Approve{{< /ui >}}] をクリックすると、Bits が調査コンテキストから推奨される修復アクションを直接実行します。Slack 通知を設定して、Slack から修復アクションを承認することもできます。ワンクリックアクションは、Kubernetes および AWS (プレビュー) のインフラストラクチャで利用可能です。Bits は、[ガードレール][9] がそのアクションと対象のリソースをカバーしている場合にのみ、インフラストラクチャアクションを実行できます。ワンクリックインフラストラクチャアクションを有効にする方法については、[インフラストラクチャアクション][7] を参照してください。

  {{< img src="bits_ai/bits_remediation/kubernetes_action_approve.png" alt="4 つの本番クラスターの同じ Kubernetes デプロイメントにパッチを適用する修復ステップが提案されており、各パッチに [Approve](承認) ボタンがあります。" style="width:100%;" >}}

- **自律的な修復(プレビュー)**: {{< ui >}}Allow{{< /ui >}} [ガードレール][9] がアクションと対象のリソースをカバーしている場合、Bits は人間の承認を待たずにアクションを実行します。ガードレールに Slack チャンネルが設定されている場合、Bits は承認なしでアクションを実行するたびに、そのチャンネルに通知を投稿します。すべての自律的なアクションは、[アクション履歴][8] にも記録されます。

## 問題の解決の検証 {#validate-that-issues-are-resolved}

Bits は、修復アクションが正常に適用されたかどうか、および元の問題が解決されたかどうかを検証できます: 

{{< img src="bits_ai/bits_remediation/verify_resolution.png" alt="[Verify resolution](解決を検証) ステップが完了して問題のステータスが [Resolved] になり、モニターが [OK] に戻ったことを説明する文と、エラー率がベースラインに戻ったことを示すグラフが表示されています。" style="width:100%;" >}}

問題が解決されたことを確認するには: 
* 対象の調査で [{{< ui >}}Verify Resolution{{< /ui >}}] をクリックします。

アクションの実行直後に検証すると、修正前のエラーがまだその時間枠に含まれている間は、ステータスが [**Not resolved yet**](まだ解決されていません) と表示される場合があります。関連するモニターが回復するまで待ってから、[{{< ui >}}Check Again{{< /ui >}}] をクリックします。

## アクション履歴の確認 {#review-action-history}

[Bits Settings](Bits 設定) の [{{< ui >}}Action History{{< /ui >}}][8] は、トリアージアクションやインフラストラクチャアクションを含む、Bits が実行したすべてのアクションを監査できる記録です。アクション、統合、または調査でリストをフィルタリングし、アクションをクリックして以下を確認します:

- **実行詳細**: ステータス、開始時刻と終了時刻、所要時間、および使用された接続。
- **範囲とポリシー**: アクションに適用されたガードレールと、誰がアクションを開始したか。
- **元の調査**: アクションに至った根本原因と影響、および調査へのリンク。

[1]: /ja/bits_ai/bits_investigation/
[2]: /ja/bits_ai/bits_code/
[3]: /ja/bits_ai/bits_code/setup/
[4]: /ja/bits_ai/bits_code/setup/#enable-auto-push
[5]: https://app.datadoghq.com/bits/settings/integrations
[6]: /ja/actions/actions_catalog/
[7]: /ja/bits_ai/bits_remediation/infrastructure_actions/
[8]: https://app.datadoghq.com/bits/settings/action-history
[9]: /ja/bits_ai/bits_remediation/guardrails/

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}
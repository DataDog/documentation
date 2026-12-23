---
description: 本番環境で機能フラグの変更を適用する前に、承認を必須にします。
further_reading:
- link: /feature_flags/concepts/scheduled_rollouts
  tag: ドキュメント
  text: スケジュールされたロールアウト
- link: /feature_flags/concepts/permissions
  tag: ドキュメント
  text: 権限とアクセス制御
- link: /feature_flags/concepts/environments
  tag: ドキュメント
  text: 環境
title: 機能フラグの承認
---
## 概要 {#overview}

承認機能を使用すると、機能フラグに対する変更内容と変更者を管理できます。[詳細なアクセス制御][1]に加えて、特定のフラグや本番環境でのフラグの変更について、変更が適用される前に承認を必須にすることができます。

## 環境で承認を必須にする {#require-approvals-on-an-environment}

1. [ [**Feature Flags > Settings > Environments**](機能フラグ > 設定 > 環境)][2] に移動します。
2. 設定する環境を選択します。
3. 本番環境でない場合は、[本番環境][3]としてマークします。
4. 承認を必須にするオプションを有効にします。

{{< img src="feature_flags/concepts/environment-approvals.png" alt="[Edit Environment](環境の編集) ダイアログに、[Mark as production environment](本番環境としてマーク) と [Require feature flag approval](機能フラグの承認を必須にする) のオプションが表示されています。" style="width:65%;" >}}

承認を有効にすると、その環境のアプリケーションの動作に影響を与える以降の変更は、適用前に承認が必要になります。変更は、そのフラグに対する書き込み権限を持つ別のユーザーによって承認される必要があります。環境に[環境権限][6]がある場合、承認者にはその環境への Editor アクセス権も必要です。例は以下の通りです。

- フラグの有効化または無効化
- ターゲティングルールの変更
- フラグのアーカイブ

## 機能フラグの承認を必須にする {#require-approvals-on-a-feature-flag}

### 新しいフラグ {#new-flag}

フラグを作成する際、[**Require approval on changes to this flag for all production environments**](すべての本番環境でこのフラグへの変更に承認を必須にする) をオンにすると、すべての本番環境でそのフラグに対する承認が有効になります。

{{< img src="feature_flags/concepts/configure-flag-approvals-on-creation-2.png" alt="[Require approval on changes to this flag for all production environments] が有効になっている [Approvals and notifications](承認と通知) を示す機能フラグ作成フロー。" style="width:100%;" >}}

### 既存のフラグ {#existing-flag}

<div class="alert alert-info">
既存のフラグで承認を有効にするには、[<strong>Feature Flag Config Write</strong>](機能フラグ設定の書き込み) 権限と、そのフラグに対する Contributor または Editor アクセス権が必要です。承認を無効にするには、[<strong>Feature Flag Approvals Override</strong>](機能フラグ承認の上書き) 権限も必要です。その権限により、権限を持つユーザーは承認ワークフローをオーバーライドすることもできます。詳細については、「<a href="#override-approvals">承認のオーバーライド</a>」を参照してください。
</div>

1. フラグの詳細ページに移動します。
2. [**Settings > Approvals**](設定 > 承認) を開きます。
3. [**Require approval on changes to this flag for all production environments**] を切り替えます。

## 承認ワークフロー {#approval-workflow}

### 変更をレビュー用に送信 {#submit-changes-for-review}

承認が必要な変更を行うと、[**Submit Changes For Review**](変更をレビュー用に送信) モーダルが表示されます。モーダルで次の操作を行うよう求められます。

- 変更の説明を入力する
- 承認リクエストの通知チャネル（SlackやMicrosoft Teamsなど）を選択する

送信後に保留中の変更を修正するには、その変更を削除してから新しい変更を送信します。

### 承認、拒否、または適用 {#approve-reject-or-apply}

承認者は、差分、変更の説明、および影響を受ける環境を確認します。承認リクエストから、次の操作を行うことができます。

[- **Reject**](拒否) を選択して変更の提案を拒否する
[- **Approve**](承認) を選択して変更の提案を適用せずに承認する
[- **Approve & apply**](承認して適用) を選択して変更を 1 ステップで承認して適用する

変更の提案を承認しても、その変更は適用されません。承認された変更はフラグ上で引き続き表示され、承認後であればいつでも適用できます。

変更に [スケジュールされたロールアウトの開始時刻](/feature_flags/concepts/scheduled_rollouts/)が含まれており、レビュー担当者が対応する時点でその時刻を過ぎている場合、ロールアウトは自動的に開始されません。レビュー担当者には警告バナーが表示され、変更を承認しようとすると、すぐに承認される代わりに [**Cancel**](キャンセル) と [**Start Now**](今すぐ開始) の選択肢がある確認モーダルが開きます。

{{< img src="feature_flags/concepts/scheduled-rollouts-approval.png" alt="開始時刻を過ぎたロールアウトを承認するための確認モーダル" style="width:70%;" >}}

### 承認済みの変更を適用する {#apply-approved-changes}

変更が承認されたら、影響を受ける環境で変更を有効にする準備ができたときに適用します。変更を再度レビューのために送信する必要はありません。

### 承認の上書き {#override-approvals}

[**Feature Flag Approvals Override**] 組織権限には、2 つの目的があります。

- **既存のフラグ:** [**Feature Flag Config Write**] および [Contributor または Editor アクセス権][1]に加えて、フラグの承認を無効にするために必要です。
- **ワークフローのバイパス:** このオプションが利用できる場合、この権限を持つユーザーは承認ワークフローをバイパスし、通常のレビューと承認の手順を経ずに変更を進めることができます。

この権限は慎重に扱い、承認要件を変更したりガバナンス上の例外を設けたりする必要がある担当者にのみ割り当ててください。組織の権限は、[Datadog roles][4]を通じて付与されます。関連する Feature Flags の権限については、[Permissions and Access Control][1] を参照してください。

## 実験の承認 {#experiment-approvals}

Datadog Feature Flags を使用する実験は、フラグとその環境に関する承認要件に従います。実験の開始、トラフィックの増加、勝利したバリエーションのロールアウト、またはキャンセルの承認をリクエストします。リクエストを適用せずに送信または承認しても、トラフィックは変更されません。サポートされている構成、権限、手順については、[Experiment Approvals][5] を参照してください。

実験をリンクする前に、フラグの承認要件を構成します。実験がリンクされていると、フラグの承認設定を変更できなくなります。

## 承認待ちのフラグを検索する {#find-flags-with-pending-approvals}

Feature Flags の検索ページで、[**Pending Approvals**](承認待ち) フィルターを切り替えると、承認待ちの変更があるフラグを表示できます。

## 詳細はこちら {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/feature_flags/concepts/permissions
[2]: https://app.datadoghq.com/feature-flags/settings/environments
[3]: /ja/feature_flags/concepts/environments/#production-environments
[4]: /ja/account_management/rbac/
[5]: /ja/experiments/approvals/
[6]: /ja/feature_flags/concepts/permissions/#environment-permissions
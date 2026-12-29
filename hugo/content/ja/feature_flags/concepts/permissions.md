---
description: Datadog でフィーチャーフラグと環境の読み取りおよび書き込みができるユーザーを制御します。
further_reading:
- link: /feature_flags/concepts/approvals
  tag: ドキュメント
  text: 承認
- link: /account_management/rbac/
  tag: ドキュメント
  text: ロールベースのアクセス制御
title: フィーチャーフラグの権限とアクセス制御
---
## 概要 {#overview}

Datadog Feature Flags は、組織レベルの権限と、フラグごとのきめ細かなアクセス制御をサポートしています。これらの制御を使用して、フラグの設定や環境を表示または変更できるユーザーを制限します。

## 組織レベルの権限 {#organization-level-permissions}

以下の権限を使用して、組織レベルでアクセスを制御します。

| 権限 | 説明 |
|------------|-------------|
| **[Feature Flag Config Read](フィーチャーフラグ設定の読み取り)** | フィーチャーフラグの設定を表示します |
| **[Feature Flag Config Write](フィーチャーフラグ設定の書き込み)** | フィーチャーフラグの設定を作成、複製、変更します |
| **[Feature Flag Environment Config Read](フィーチャーフラグ環境設定の読み取り)** | 環境設定を表示します |
| **[Feature Flag Environment Config Write](フィーチャーフラグ環境設定の書き込み)** | 環境を作成および変更します |
| **[Feature Flag Approvals Override](フィーチャーフラグ承認のオーバーライド)** | 既存のフラグの承認を無効にし、承認ワークフローをオーバーライドします |

これらの権限は、[Datadog のロール][1]を通じて割り当てます。

## 個々のフラグに対するきめ細かなアクセス制御 {#granular-access-on-individual-flags}

フラグの詳細ページで **[Settings](設定) > [Permissions](権限)** を選択して、特定のフラグへのアクセスを制限します。

{{< img src="feature_flags/concepts/flag-grace-modal-2.png" alt="ユーザー、サービスアカウント、ロール、チームに対するきめ細かなアクセス制御を示す、フィーチャーフラグの権限設定パネル。" style="width:65%;" >}}

個々のユーザー、サービスアカウント、ロール、またはチームに対して、以下のいずれかのアクセスレベルを付与します。

| アクセスレベル| 説明|
|--------------|-------------|
| **[Viewer](閲覧者)** | フラグを表示します。|
| **[Contributor](コントリビューター)** | フラグを表示し、レビューのために[変更案を送信][2]します。提案の承認や拒否、またはフラグの権限管理はできません。|
| **[Editor](エディター)** | フラグを表示し、レビューのために変更案を送信し、提案された変更を[承認または拒否][3]します。フラグの権限を管理することもできます。|

きめ細かなアクセス制御の対象でないユーザーでも、組織レベルの読み取り権限があれば、フラグを表示できます。

## 複製権限{#cloning-permissions}

フラグを複製するには、**[Feature Flag Config Write]** 権限と、複製元のフラグを表示するアクセス権が必要です。権限要件の詳細と、複製時に詳細なアクセス制御がどのようにコピーされるかについては、[Cloning Feature Flags][5]を参照してください。

## 実験承認権限{#experiment-approval-permissions}

実験の承認には、実験へのアクセス権も必要です。実験アクションの送信または適用には、`product_analytics_experiments_write`と、その実験に対するエディターアクセス権が必要です。リクエストを適用せずに承認する、またはリクエストを拒否するには、フラグに対する [Editor] アクセス権、または **[Feature Flag Approvals Override]** が必要です。どちらのアクションも、実験を編集する権限は必要ありません。権限マトリックスの詳細と、承認権限がなくても送信できるロール構成については、[Experiment Approvals][4]を参照してください。

## 詳細情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/account_management/rbac/
[2]: /ja/feature_flags/concepts/approvals/#submit-changes-for-review
[3]: /ja/feature_flags/concepts/approvals/#approve-reject-or-apply
[4]: /ja/experiments/approvals/#permissions
[5]: /ja/feature_flags/concepts/cloning/#permissions
---
aliases:
- /ja/security/identity_risks/
further_reading:
- link: /security/cloud_security_management/
  tag: ドキュメント
  text: Cloud Security について
- link: /security/cloud_security_management/setup
  tag: ドキュメント
  text: Cloud Security のセットアップ
- link: https://www.datadoghq.com/blog/datadog-ciem/
  tag: ブログ
  text: Datadog CIEM を使用してアイデンティティリスクを特定して修復する
- link: /integrations/jira/
  tag: ドキュメント
  text: Jira インテグレーションについて詳しく知る
- link: /actions/workflows/
  tag: ドキュメント
  text: Workflow Automation について詳しく知る
- link: https://www.datadoghq.com/blog/datadog-ciem-aws-iam-access-analyzer/
  tag: ブログ
  text: Datadog CIEM と AWS IAM Access Analyzer を使用して、AWS における権限のギャップを特定して修復する
- link: https://www.datadoghq.com/blog/detect-cross-account-risks-aws/
  tag: ブログ
  text: Datadog を使用して AWS におけるクロスアカウントアクセスのリスクを検知する
title: Cloud Security アイデンティティリスク
---
Cloud Security アイデンティティリスクは、クラウド全体の権限リスクを軽減するのに役立つ CIEM (Cloud Infrastructure Entitlement Management) 製品です。クラウドインフラストラクチャーを継続的にスキャンし、残存する管理者権限、権限昇格、権限のギャップ、大きな影響範囲、クロスアカウントアクセスなどの問題を検出します。また、アイデンティティリスクを継続的かつ未然に解決できるため、IAM ベースの攻撃からクラウドインフラストラクチャーを保護するために役立ちます。迅速に修復できるように、[縮小ポリシー](#remediate-identity-risks)、[Workflow Automation][3] ベースの修復、クラウドコンソールへのディープリンクが提案されます。

<div class="alert alert-info">Cloud Security アイデンティティリスクは、AWS、Azure、および GCP で利用可能です。</div>

## アイデンティティリスクを確認する {#review-identity-risks}

Cloud Security アイデンティティリスクでは、ユーザー、ロール、グループ、ポリシー、EC2 インスタンス、Lambda 関数が検出されます。組織のアクティブなアイデンティティリスクは、[アイデンティティリスクの検出結果ページ][1]で確認してください。
- クエリ検索バーまたはファセットパネルを使用して、特定の種類のアイデンティティリスクをフィルタリングします。
- [{{< ui >}}Group by{{< /ui >}}] (グループ化) の隣にある [{{< ui >}}Identity Risks{{< /ui >}}] (アイデンティティリスク)、[{{< ui >}}Resources{{< /ui >}}] (リソース)、または [{{< ui >}}Teams{{< /ui >}}] (チーム) を選択してアイデンティティリスクをグループ化 (または [{{< ui >}}None{{< /ui >}}] (なし) を選択してアイデンティティリスクを個別に表示) すると、それに応じて修復作業の優先順位を付けることができます。
- [{{< ui >}}Views{{< /ui >}}] (ビュー) にカーソルを合わせ、既存のビューを選択して適用するか、[{{< ui >}}Save as new view{{< /ui >}}] (新規ビューとして保存) をクリックして、後でエクスプローラーの設定を再利用できるようにします。
- アイデンティティリスクを 1 つ選択して影響を受けるリソースを最大 5 つ表示するか、[{{< ui >}}View All{{< /ui >}}] (すべて表示) をクリックしてすべて表示します。リソースを選択すると、サイドパネルで詳細を確認できます。

{{< img src="security/identity_risks/identity_risks_explorer_6.png" alt="Cloud Security アイデンティティリスクの検出結果ページ" width="100%">}}

## アイデンティティリスクを修復する {#remediate-identity-risks}

詳細な分析情報と修復のヘルプについては、[{{< ui >}}Remediation{{< /ui >}}] (修復) タブをクリックしてください。次の例では、[{{< ui >}}Remediation{{< /ui >}}] タブにプロビジョニングされた権限の使用状況が表示されています。

{{< img src="security/identity_risks/side_panel_remediation_tab_1.png" alt="アイデンティティリスクのサイドパネルにある [Remediation] タブに、プロビジョニングされた権限の使用状況が表示されています。" width="100%">}}

- アイデンティティリスクを修復するには、以下のようにします。
  - [{{< ui >}}Fix in \<cloud provider\>{{< /ui >}}] (<クラウドプロバイダー> で修復) をクリックして、クラウドプロバイダーコンソールで直接リソースを更新します。
  - [Workflow Automation][3] を使用して、アイデンティティリスクの自動ワークフローを作成する (人の介入の有無を問わない)
  - サポートされている Terraform リソースの場合:
    - アイデンティティリスクが存在するファイルと行を特定し、コードの所有者を特定します。
    - 根本的な誤構成を修正するコード変更を含むプルリクエストを GitHub で生成します。
- Jira の課題を作成してチームに割り当てるには、[{{< ui >}}Add Jira issue{{< /ui >}}] (Jira の課題を追加) をクリックします。詳細については、[チケットインテグレーション][2]を参照してください。
- 実際の使用状況に基づき提案される縮小ポリシーを表示するには、[{{< ui >}}View Suggested Policy{{< /ui >}}] (提案されたポリシーを表示) をクリックします。続けて、[{{< ui >}}Edit Policy in \<cloud provider\>{{< /ui >}}] (<クラウドプロバイダー> でポリシーを編集) をクリックして提案された変更を適用できます。

  {{< img src="security/identity_risks/downsized_policy_3.png" alt="[Suggested downsized policy] (提案される縮小ポリシー) ダイアログでポリシーの縮小に関する提案を確認する" width="100%">}}

## リスクのあるリソースアクセスを可視化する {#gain-visibility-into-at-risk-resource-access}

誤構成、アイデンティティリスク、セキュリティ受信トレイでは、[{{< ui >}}Access Insights{{< /ui >}}] (アクセスインサイト) タブをクリックして以下を確認できます。
- 使用しているすべてのアカウントについて、リソースがアクセスできるエンティティ
- リソースに直接的または間接的にアクセスできるプリンシパル

この例では、この AWS IAM ユーザーがアクセスできるすべてのアイデンティティが示されています。

{{< img src="security/csm/access_insights_3.png" alt="大きな権限ギャップがある AWS IAM ユーザーのリストが表示されている [Access Insights] パネル" width="100%">}}

[{{< ui >}}What can this resource access?{{< /ui >}}] (このリソースは何にアクセスできるか) セクションでは、次のことができます。
- 各エンティティに関連付けられたアカウントと、アクセスタイプに関する詳細を確認します。
- エンティティを検索するか、エンティティタイプまたはアカウントでフィルタリングします。
- 除外されたポリシーのリストを表示します。
- [{{< ui >}}All{{< /ui >}}] (すべて)、[{{< ui >}}Direct Access{{< /ui >}}] (直接アクセス)、および [{{< ui >}}Indirect Access{{< /ui >}}] (間接アクセス) タブを使用して、テーブルに表示するエンティティをフィルタリングします。
- エンティティの横にある [{{< ui >}}Actions{{< /ui >}}] (アクション) ドロップダウンをクリックして、Resource Catalog で表示するか、AWS IAM コンソールでその構成を更新します。

[{{< ui >}}Who can access this resource?{{< /ui >}}] (誰がこのリソースにアクセスできるか) セクションでは、次のことができます。
- [{{< ui >}}Risks{{< /ui >}}] (リスク) 列で各プリンシパルに関連付けられたリスクを確認できます。また、プリンシパルがリソースにアクセスする際に使用する [{{< ui >}}Path{{< /ui >}}] (パス) のタイプ (直接または間接) も確認できます。
- 名前、タイプ、パブリックアクセス可能性、または管理アクセス権でプリンシパルをフィルタリングします。
- [{{< ui >}}All{{< /ui >}}]、[{{< ui >}}Direct Access{{< /ui >}}]、および [{{< ui >}}Indirect Access{{< /ui >}}] タブを使用して、テーブルに表示するプリンシパルをフィルタリングします。
- プリンシパルの横にある [{{< ui >}}Actions{{< /ui >}}] ドロップダウンをクリックして、Resource Catalog で表示するか、AWS IAM コンソールでその構成を更新します。


## AWS IAM Access Analyzer とのインテグレーション {#aws-iam-access-analyzer-integration}

Datadog CIEM は [AWS IAM Access Analyzer][4] とのインテグレーションにより、Access Analyzer の使用されていないアクセス権の検出結果を使用して、縮小ポリシーを提案し、権限ギャップの検知を強化します。

このインテグレーションを使用して、Datadog の通常の権限ギャップ検出期間 (90 日間) より期間を長くすることもできます。解析期間を長く (180 日や 360 日など) するように Access Analyzer を構成して、アイデンティティリスクでこの長い期間の検出結果を表示できます。

<div class="alert alert-info">
AWS IAM Access Analyzer を初めて有効にする場合は、次の点に注意してください。
  <ul>
    <li>使用に伴い、追加の AWS コストが発生します。</li>
    <li>AWS IAM Access Analyzer のインサイトが Datadog で利用可能になるまでには、最大 2 時間かかることがあります。</li>
  </ul>
</div>

## 参考資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/security/identities
[2]: /ja/security/ticketing_integrations/?tab=jira
[3]: /ja/security/cloud_security_management/review_remediate/workflows/
[4]: /ja/integrations/iam-access-analyzer/
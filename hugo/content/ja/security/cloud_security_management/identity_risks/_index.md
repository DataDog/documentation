---
aliases:
- /ja/security/identity_risks/
further_reading:
- link: /security/cloud_security_management/
  tag: ドキュメント
  text: Cloud Security の詳細
- link: /security/cloud_security_management/setup
  tag: ドキュメント
  text: Cloud Security のセットアップ
- link: https://www.datadoghq.com/blog/datadog-ciem/
  tag: ブログ
  text: Datadog CIEM による ID リスクの特定と修復
- link: /integrations/jira/
  tag: ドキュメント
  text: Jira インテグレーションの詳細
- link: /actions/workflows/
  tag: ドキュメント
  text: Workflow Automation の詳細
- link: https://www.datadoghq.com/blog/datadog-ciem-aws-iam-access-analyzer/
  tag: ブログ
  text: Datadog CIEM と AWS IAM Access Analyzer による AWS の権限ギャップの特定と修復
- link: https://www.datadoghq.com/blog/detect-cross-account-risks-aws/
  tag: ブログ
  text: Datadog による AWS のクロスアカウントアクセスリスクの検出
title: Cloud Security Identity Risks
---
Cloud Security Identity Risks は、クラウド環境全体で権限リスクを軽減するのに役立つクラウドインフラストラクチャ権限管理(CIEM)製品です。クラウドインフラストラクチャを継続的にスキャンし、残存する管理者権限、権限昇格、権限のギャップ、大きな影響範囲、クロスアカウントアクセスなどの問題を検出します。また、IAM ベースの攻撃からクラウドインフラストラクチャを保護するために、ID リスクを継続的にプロアクティブに解決できるようにします。修復を迅速化するために、[権限を縮小したポリシー](#remediate-identity-risks)、[Workflow Automation][3] を使用した修復方法、クラウドコンソールへのディープリンクを提案します。

<div class="alert alert-info">Cloud Security Identity Risks は、AWS、Azure、および GCP で利用可能です。</div>

Identity Risks は、[クラウドインテグレーション][5] を使用して、クラウドの ID および権限データを収集します。エージェントレススキャンや Unified Datadog Agent は使用しません。データ収集方法の比較については、[Cloud Security Coverage and Data Collection Methods][6] を参照します。

## ID リスクの確認 {#review-identity-risks}

Cloud Security Identity Risk の検出対象には、ユーザー、ロール、グループ、ポリシー、EC2 インスタンス、Lambda 関数が含まれます。[Identity Risks Findings page][1] で、組織のアクティブな ID リスクを確認します。
- クエリ検索バーまたはファセットパネルを使用して、特定の種類の ID リスクをフィルタリングします。
- {{< ui >}}Group by{{< /ui >}} の横で、ID リスクを {{< ui >}}Identity Risks{{< /ui >}}、{{< ui >}}Resources{{< /ui >}}、または {{< ui >}}Teams{{< /ui >}} でグループ化するか、{{< ui >}}None{{< /ui >}} を選択して ID リスクを個別に表示し、修復作業の優先順位を決めます。
- {{< ui >}}Views{{< /ui >}} にカーソルを合わせて既存のビューを選択して適用するか、{{< ui >}}Save as new view{{< /ui >}} をクリックしてエクスプローラーの設定を今後も使用できるようにします。
- ID リスクを選択して影響を受けるリソースを最大 5 つ表示するか、{{< ui >}}View All{{< /ui >}} をクリックしてすべて表示します。追加の詳細をサイドパネルで表示するには、リソースを選択します。

{{< img src="security/identity_risks/identity_risks_explorer_6.png" alt="Cloud Security Identity Risks Findings ページ" width="100%">}}

## ID リスクの修復{#remediate-identity-risks}

詳細な分析情報と修復方法を確認するには、{{< ui >}}Remediation{{< /ui >}} タブをクリックします。次の例では、{{< ui >}}Remediation{{< /ui >}} タブにプロビジョニングされた権限の使用状況が表示されます。

{{< img src="security/identity_risks/side_panel_remediation_tab_1.png" alt="ID リスクのサイドパネルにある [Remediation](修復) タブに、プロビジョニングされた権限の使用状況が表示されます" width="100%">}}

- ID リスクを修復するには、次の操作を行います: 
  - {{< ui >}}Fix in \<cloud provider\>{{< /ui >}} をクリックして、クラウドプロバイダーのコンソールでリソースを直接更新します。
  - [Workflow Automation][3] を使用して、ID リスクに対する自動化ワークフローを作成します(人の介入の有無は問いません)。
  - サポートされている Terraform リソースの場合: 
    - ID リスクが存在するファイルと行を特定し、コード所有者を特定します。
    - 根本的な設定ミスを修正するコード変更を含むプルリクエストを GitHub で作成します。
- Jira 課題を作成してチームに割り当てるには、{{< ui >}}Add Jira issue{{< /ui >}} をクリックします。詳細については、[Ticketing Integrations][2] を参照します。
- 実際の使用状況に基づいた推奨される縮小ポリシーを表示するには、{{< ui >}}View Suggested Policy{{< /ui >}} をクリックします。次に、{{< ui >}}Edit Policy in \<cloud provider\>{{< /ui >}} をクリックして、提案された変更を適用します: 

  {{< img src="security/identity_risks/downsized_policy_3.png" alt="[Suggested downsized policy](推奨される縮小ポリシー) ダイアログに表示された、ポリシーの権限を縮小するための提案" width="100%">}}

## リスクのあるリソースアクセスの可視化 {#gain-visibility-into-at-risk-resource-access}

[Misconfigurations](構成ミス)、[Identity Risks]、[Security Inbox] では、{{< ui >}}Access Insights{{< /ui >}} タブをクリックすると、次の情報を確認できます: 
- リソースが複数のアカウントにわたってアクセスできるエンティティ
- どのプリンシパルがリソースに直接または間接的にアクセスできるか

この例は、この AWS IAM ユーザーがアクセスできるすべてのアイデンティティを示しています: 

{{< img src="security/csm/access_insights_3.png" alt="権限ギャップが大きい AWS IAM ユーザーのリストを表示する [Access Insights](アクセスインサイト) パネル" width="100%">}}

{{< ui >}}What can this resource access?{{< /ui >}} セクションでは、次の操作ができます: 
- 各エンティティに関連付けられたアカウントと、アクセスタイプに関する詳細を確認する
- エンティティを検索するか、エンティティタイプまたはアカウントでフィルタリングする
- 除外されたポリシーのリストを表示する
- {{< ui >}}All{{< /ui >}}、{{< ui >}}Direct Access{{< /ui >}}、{{< ui >}}Indirect Access{{< /ui >}} の各タブを使用して、テーブルに表示するエンティティをフィルタリングする
- エンティティの横にある {{< ui >}}Actions{{< /ui >}} ドロップダウンをクリックして、Resource Catalog で表示するか、AWS IAM コンソールでその構成を更新する

{{< ui >}}Who can access this resource?{{< /ui >}} セクションでは、次の操作ができます: 
- {{< ui >}}Risks{{< /ui >}} 列で各プリンシパルに関連付けられたリスクを確認するほか、プリンシパルがリソースにアクセスするために実行できる {{< ui >}}Path{{< /ui >}} のタイプ(直接または間接)を確認する
- 名前、タイプ、公開アクセスの可否、または管理者アクセス権でプリンシパルをフィルタリングする
- {{< ui >}}All{{< /ui >}}、{{< ui >}}Direct Access{{< /ui >}}、{{< ui >}}Indirect Access{{< /ui >}} の各タブを使用して、テーブルに表示するプリンシパルをフィルタリングする
- プリンシパルの横にある {{< ui >}}Actions{{< /ui >}} ドロップダウンをクリックして、Resource Catalog で表示するか、AWS IAM コンソールでその構成を更新する


## AWS IAM Access Analyzer との連携 {#aws-iam-access-analyzer-integration}

Datadog CIEM は [AWS IAM Access Analyzer][4] と連携し、Access Analyzer による未使用アクセスの検出結果を使用して、権限を縮小したポリシーを推奨し、権限ギャップの検出を強化します。

この連携により、通常は 90 日間を対象とする Datadog の権限ギャップ検出の対象期間を延長することもできます。Access Analyzer でより長い期間(たとえば 180 日または 360 日)を分析するよう設定し、その期間の検出結果を Identity Risks で確認できます。

<div class="alert alert-info">
AWS IAM Access Analyzer を初めて有効にする場合: 
  <ul>
    <li>使用すると、AWS の追加料金が発生します。</li>
    <li>AWS IAM Access Analyzer のインサイトが Datadog で利用可能になるまで、最大 2 時間かかる場合があります。</li>
  </ul>
</div>

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/security/identities
[2]: /ja/security/ticketing_integrations/?tab=jira
[3]: /ja/security/cloud_security_management/review_remediate/workflows/
[4]: /ja/integrations/iam-access-analyzer/
[5]: /ja/security/cloud_security_management/setup/cloud_integrations/
[6]: /ja/security/cloud_security_management/setup/coverage_data_collection_methods/
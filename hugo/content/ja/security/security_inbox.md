---
further_reading:
- link: /security/automation_pipelines/security_inbox
  tag: ドキュメント
  text: Security Inbox Rules に追加
- link: /security/automation_pipelines/set_due_date
  tag: ドキュメント
  text: 期限ルールの設定
- link: /security/cloud_security_management
  tag: ドキュメント
  text: Cloud Security の詳細はこちら
- link: /security/code_security/
  tag: ドキュメント
  text: Code Security の詳細はこちら
- link: /security/application_security/
  tag: ドキュメント
  text: App and API Protection の詳細はこちら
- link: /security/default_rules/#all
  tag: ドキュメント
  text: すぐに使える検出ルール
- link: https://www.datadoghq.com/blog/security-inbox-prioritization/
  tag: ブログ
  text: Datadog Security Inbox がセキュリティリスクに優先順位を付ける仕組み
products:
- icon: cloud-security-management
  name: Cloud Security
  url: /security/cloud_security_management/
- icon: security-code-security
  name: Code Security
  url: /security/code_security/
- icon: app-sec
  name: App and API Protection
  url: /security/application_security/
- icon: security-workload-security
  name: Workload Protection
  url: /security/workload_protection/
title: Security Inbox
---
{{< product-availability >}}

Security Inbox は、最も重要なセキュリティ検出結果を、対応可能な統合リストとして提供します。Datadog のセキュリティ製品全体から得られた検出結果(脆弱性、設定ミス、ID に関するリスク、攻撃経路)を関連付けて背景情報を加え、環境内のリスクを最も低減できる作業を優先順位付きの単一のビューに表示します。

Security Inbox は、次の 3 つの質問に答えます。

- **チームは次に何に取り組むべきか？**検出結果は、重大度、関連するリスク、影響を受けるリソースおよびサービスの数の順にランク付けされます。
- **期限を過ぎているものは何か？**期限ルールは検出結果に修正期限を設定するため、組織が遵守を約束したサービスレベル契約(SLA)に照らして進捗状況を追跡できます。
- **なぜこの検出結果が自分のインボックスにあるのか？**すべての検出結果は、インボックスルールを通じてインボックスに届きます。デフォルトのルールを確認し、組織に合わないものを無効にして、独自のルールを作成できます。

{{< img src="security/security_inbox_8.png" alt="Security Inbox には、重大度、トリアージステータス、修正に関する SLA の概要とともに、優先順位付けされたセキュリティ検出結果が表示されます。" width="100%">}}

{{% site-region region="gov" %}}
<div class="alert alert-danger">Security Inbox にデータを提供する製品の一部は、このサイトでは利用できません({{< region-param key="dd_site_name" >}}).Code Security の検出結果はインボックスに届かず、Linear はチケット発行に利用できません。</div>
{{% /site-region %}}

{{% site-region region="gov2" %}}
<div class="alert alert-danger">Security Inbox にデータを提供する製品の一部は、このサイトでは利用できません({{< region-param key="dd_site_name" >}}).Code Security および App and API Protection の検出結果はインボックスに届きません。Linear のチケット発行、Datadog Case Management、および担当者管理も利用できません。</div>
{{% /site-region %}}

## Security Inbox に表示される内容{#what-appears-in-security-inbox}

インボックスルールは、どの検出結果が Security Inbox に届くかを制御します。Datadog は、Datadog Security Research チームが作成した、実際のリスクを示す可能性が最も高い検出結果を表示するデフォルトのインボックスルールセットを提供しています。これらのルールを確認し、個々のルールをオフにしたり、独自のルールを追加したりできます。

ルールは順番に評価されます。各検出結果について、Datadogはルールを上から順に確認し、一致するルールが見つかった時点で確認を終了します。どのルールにも一致しない場合、その検出結果はインボックスに入りません。

インボックスに反映されるルールを確認するには、Security Inbox のフィルターバーにある [**Customize inbox**](インボックスをカスタマイズ)をクリックするか、[**Security**](セキュリティ) > [**Settings**](設定) > [[**Findings Automation**][24]](検出結果の自動化)に移動します。

### サポートされている検出結果タイプ {#supported-finding-types}

インボックスルールは、以下のいずれの検出結果タイプにも一致する可能性があります。

| 検出結果タイプ | ソース |
|---|---|
| [設定ミス][2] | Cloud Security |
| [アイデンティティリスク][3] | Cloud Security |
| [攻撃経路][1] | Cloud Security |
| [ホストの脆弱性][14] | Cloud Security |
| [コンテナイメージの脆弱性][14] | Cloud Security |
| [ワークロードアクティビティ][15] | Workload Protection |
| [ライブラリの脆弱性][4] | Code Security |
| [静的コードの脆弱性][16] | Code Security |
| [ランタイムコードの脆弱性][5] | Code Security |
| [Infrastructure as Code][17] | Code Security |
| [シークレット][18] | Code Security |
| [API セキュリティ][19] | App and API Protection |

Security Inbox には、読み取り権限を持つ検出結果タイプのみが表示されます。専用のエクスプローラーで開くことができない検出結果は、インボックスには表示されません。

### 検出されたリスク {#detected-risks}

Security Inbox は、検出結果を評価する際に、以下の検出されたリスクを考慮に入れます。

- **パブリックアクセス可能性**: 公開されているリソースは、特に脆弱性や設定ミスが含まれている場合、リスクが高まります。詳細は、[Datadog がリソースのパブリックアクセス可能性を判断する方法][6]を参照します。
- **特権アクセス**: 特権アクセスを持つリソースは、攻撃対象領域を拡大させる可能性のある高い権限を付与するため、リスクが高まります。
- **攻撃を受けている**: 不審なセキュリティアクティビティが確認されているリソースは、リスクが高まります。過去 15 日間にリソースでセキュリティシグナルが検出された場合、そのリソースには [Under Attack](攻撃を受けている)のフラグが立てられます。
- **エクスプロイト利用可能**: 公開されているエクスプロイトが存在する脆弱性は、リスクが高まります。公開されているエクスプロイトの有無は、[cisa.gov][7]、[exploit-db.com][8]、[nvd.nist.gov][9]などのさまざまなエクスプロイトデータベースで検証されます。
- **本番環境にある**: 本番環境における脆弱性は、リスクが高まります。環境は、`env` タグと `environment` タグから計算されます。

## Security Inbox の優先順位付けの仕組み {#how-security-inbox-prioritization-works}

Security Inbox は、検出結果の重大度を最初に考慮し、次に相関するリスクの数、その次に影響を受けるリソースおよびサービスの数を考慮して、検出結果をランク付けします。

- **重大度(Critical、High、Medium、Low)**: 重大度は、クラウドの設定ミスとアイデンティティリスクについては [Datadog Security Scoring Framework][10]によって、脆弱性については CVSS 3.1 によって決定されます。
- **検出されたリスクの数**: 2 つの検出結果の重大度が同じ場合、検出されたリスクの数が多い方が優先されます。
- **影響を受けるリソースおよびサービスの数**: 2 つの検出結果の重大度と検出されたリスクの数が同じ場合、より多くのリソースおよびサービスに影響を与える検出結果が優先されます。

**注**: 検出結果の種類、検出されたリスク、または影響を受けるリソースは、優先順位付けに影響しません。

## 期限に対する修復状況の追跡 {#track-remediation-against-due-dates}

[期限ルール][12]は、検出結果の重大度と種類に基づいて修復期限を割り当てます。期限が設定されている場合、Security Inbox の上部にある [**Remediation SLA**](修復 SLA)カードに、期限に対する進捗状況が表示されます。

| ステータス | 意味 |
|---|---|
[| Overdue| ](期限超過) 検出結果は修復期限を過ぎています。|
[| Due soon| ](期限間近) 検出結果の期限は今後 7 日以内です。|
[| Not due yet| ](期限まで余裕あり) 検出結果の期限は 7 日より先です。|

ステータスをクリックして、該当する検出結果にリストを絞り込みます。フィルターバーの [**Overdue Status**](期限超過ステータス) で絞り込むこともできます。

他の2つのカードは、同じ検出結果の集合を要約しています。

[- **Severity**](重大度): 重大度が [Critical](重大) または [High](高) の検出結果の数。
[- **Status**](ステータス): 
  [- **Pending triage**](トリアージ待ち): チケットも担当者もない検出結果の数。
  [- **In flight**](進行中): チケットまたは担当者が少なくとも 1 つある検出結果の数。

## 検出結果の調査 {#investigate-findings}

### フィルターとグループ化 {#filter-and-group}

フィルターを適用して、チーム、重大度、検出結果の種類、サービス、リソースなど、検出結果スキーマの任意のファセットでインボックスを絞り込みます。ファセットとして提供されていない属性で絞り込むには、[**Edit Filters**](フィルターの編集) メニューに属性名を入力し、カスタムフィルターとして追加します。

[**Group by**](グループ化) を使用して、一度に最大 2 つのフィールドで検出結果を集計します。インボックスはデフォルトで検出結果のタイトルごとにグループ化されるため、同じ根本的な問題が発生したすべてのケースが1行にまとめられます。検出結果を 1 行ずつ表示するには、[**Group by**] を [**None**](なし) に設定します。

### 列を変更{#change-the-columns}

テーブルの上の歯車アイコンをクリックして、列の追加、削除、または並べ替えを行います。デフォルトの列は、検出結果の種類、タイトル、重大度、リスク、リソース、トリアージステータスです。

<div class="alert alert-info">列のオプションは、グループ化されていないテーブル、および展開されたグループ内のテーブルで使用できます。グループ化されたビューの外側のテーブルでは使用できません。</div>

### 保存されたビュー {#saved-views}

現在のフィルター、グループ化、および列の組み合わせを保存されたビューとして保存すると、後でそのビューに戻ったり、チームと共有したりできます。保存されたビューは、[**Views**](ビュー) サイドバーに一覧表示されます。

### エクスポート{#export}

テーブルの上の [**Export**](エクスポート) をクリックして、検出結果を他のツールにエクスポートします: 

[- **Export to Sheets**](シートにエクスポート): 検出結果を [Datadog Sheets][21] に送信して、詳細な調査やレポート作成を行います。
[- **Open in DDSQL Editor**](DDSQL Editor で開く): 複雑な集計やカスタム分析を行うために、[DDSQL Editor][22] で同等のクエリを開きます。
[- **Download as CSV**](CSV としてダウンロード): 検出結果を CSV ファイルとしてダウンロードします。
[- **Copy as cURL**](cURL としてコピー): 同等の API リクエストをクリップボードにコピーします。

## トリアージと修復{#triage-and-remediate}

[**Triage**](トリアージ) 列には、個々の検出結果に対するアクションがあります。テーブルを離れずに、[**Assign**](割り当て) をクリックして [担当者][23] を設定するか、[**Add Ticket**](チケットを追加) をクリックしてチケットを作成またはリンクします。

複数の検出結果に一度にアクションを実行するには、対象を選択して次の機能を使用します: 

[- **Ticketing**](チケット発行): 選択した検出結果に対して Jira 課題、ServiceNow インシデント、Linear 課題、または Datadog セキュリティケースを作成するか、既存のもののリンクを解除します。セットアップおよび双方向同期については、[チケット発行統合][20]を参照してください。
[- **Assignee**](担当者): 選択した検出結果の [担当者][23] を設定またはクリアします。
[- **Muting**](ミュート): 評価して受け入れた検出結果をミュートします。
[- **Severity**]: 選択した検出結果の重大度を調整します。

一括選択は、グループ化されていないテーブルおよび展開されたグループ内で利用可能です。検出結果をクリックするとサイドパネルが開き、その検出結果の種類に関する検出の詳細と修復ガイダンスが表示されます。

## 修正ごとに検出結果をグループ化{#group-findings-by-fix}

[**Remediations**](修復) タブでは、リポジトリ内の 1 つのパッケージのアップグレードや 1 つのコンテナイメージの更新など、検出結果を解決する修正ごとにグループ化します。詳細については、[Remediation Inbox][26]を参照してください。

## インボックスに関するレポート {#report-on-your-inbox}

[**Dashboard**](ダッシュボード) タブには Security Inbox の傾向が時系列で表示されるため、修復が検出のペースに追いついているかどうかを追跡できます。

## Context Graph で攻撃パスを調査する {#investigate-attack-paths-with-context-graph}

サポートされている Cloud Security の攻撃パスに関する検出結果については、検出結果のサイドパネルにある **Context Graph** に、検出されたリスクに関与するリソースと関係が表示されます。

1. [**Finding Type**](検出結果の種類) リストで、**attack_path** の横にある [**Only**](のみ) をクリックして、Security Inbox の検出結果を絞り込みます。
1. 検出結果をクリックすると、サイドパネルに表示されます。Security Inbox でグループ化が適用されている場合は、グループを開き、その中の検出結果をクリックして表示します。
1. **Context Graph** までスクロールして、検出結果に関連付けられているリソースと関係を調査します。

{{< img src="security/csm/security_graph.png" alt="AWS EC2インスタンス、IAMロール、S3バケット間の関係を示すグラフ" width="100%">}}

グラフを検出結果の説明や修復ガイダンスと併せて使用し、リスクを把握して修復を計画します。詳細については、[Investigate attack paths with Security Graph][25]を参照してください。

## Security Inbox をカスタマイズする {#customize-security-inbox}

[Automation Pipelines][13] を使用すると、何がインボックスに届くか、また各検出結果の修復期限をいつにするかを決定するルールを設定できます。自動化を使用して、以下のことを行います。

- **デフォルトで捕捉されない検出結果を再表示する**: カスタムルールを使用して、デフォルトのルールでは一致しない検出結果を強調表示し、重要な検出結果が見落とされないようにします。
- **コンプライアンスを強化し、主要なシステム上の懸念に対処する**: 重大度に関係なく、規制コンプライアンスや重要なビジネスシステムに影響を与える懸念に対処します。
- **現在のリスクに優先順位を付ける**: インシデント後の ID に関するリスクや業界全体の脆弱性など、差し迫った脅威に焦点を当てます。
- **修復期限の遵守を徹底する**: 重大度別に期限を設定し、期限を過ぎた作業をチーム全体で確認できるようにします。

詳細については、[Add to Security Inbox Rules][11]および[Set Due Date Rules][12]を参照してください。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/security/default_rules/?category=all#all
[2]: /ja/security/cloud_security_management/misconfigurations/
[3]: /ja/security/cloud_security_management/identity_risks/
[4]: /ja/security/code_security/software_composition_analysis
[5]: /ja/security/code_security/iast
[6]: /ja/security/cloud_security_management/guide/public-accessibility-logic/
[7]: https://www.cisa.gov/
[8]: https://www.exploit-db.com/
[9]: https://nvd.nist.gov/
[10]: /ja/security/cloud_security_management/severity_scoring/#cloud-security-severity-scoring-framework
[11]: /ja/security/automation_pipelines/security_inbox
[12]: /ja/security/automation_pipelines/set_due_date
[13]: /ja/security/automation_pipelines/
[14]: /ja/security/cloud_security_management/vulnerabilities/
[15]: /ja/security/workload_protection/
[16]: /ja/security/code_security/static_analysis/
[17]: /ja/security/code_security/iac_security/
[18]: /ja/security/code_security/secret_scanning/
[19]: /ja/security/application_security/api_posture/
[20]: /ja/security/ticketing_integrations/
[21]: /ja/sheets/
[22]: /ja/ddsql_editor/
[23]: /ja/security/assignee_management/
[24]: https://app.datadoghq.com/security/configuration/findings-automation?opened-sections=add_to_inbox
[25]: /ja/security/cloud_security_management/security_graph/
[26]: /ja/security/remediation_inbox/
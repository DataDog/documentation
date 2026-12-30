---
aliases:
- /ja/tracing/software_catalog/integrations
- /ja/tracing/service_catalog/integrations
- /ja/service_catalog/integrations
- /ja/software_catalog/integrations
description: Internal Developer Portal を PagerDuty、Opsgenie、GitHub、GitLab、Jira、CI/CD
  プラットフォームなどのサードパーティツールと接続し、Catalog のメタデータを充実させ、アクションを自動化します。
further_reading:
- link: /internal_developer_portal/catalog/entity_model/
  tag: ドキュメント
  text: Service Definition API について学ぶ
- link: /integrations/opsgenie/
  tag: ドキュメント
  text: Opsgenie インテグレーションについて学ぶ
- link: /integrations/pagerduty/
  tag: ドキュメント
  text: PagerDuty インテグレーションについて学ぶ
title: インテグレーション
---
{{% site-region region="gov,gov2" %}}
<div class="alert alert-danger">
Internal Developer Portal の PagerDuty および Opsgenie インテグレーションは、 {{< region-param key=dd_datacenter code="true" >}} サイトではサポートされていません。
</div>
{{% /site-region %}}
  
## 概要 {#overview}

[Datadog インテグレーション][1]のサービスアカウントを設定すると、インテグレーションのメタデータを [Catalog][16] のエンティティ定義に組み込むことができます。そこから、[Action Catalog][31] を使用して、Datadog を離れることなく外部システムに問い合わせたり、インシデントの作成やチケットの更新などのアクションを実行したりできます。

{{< callout url="https://forms.gle/PzXWxrnGaQPiVf9M8" header="新しいインテグレーションをリクエストする" >}}
{{< /callout >}}

## コラボレーション、インシデント管理、チケット管理 {#collaboration-incident-management-and-ticketing}

| インテグレーション  | 説明    | アクション例 (Action Catalog) |
|--------------|----------------|----------------------------------|
| [PagerDuty][2] | PagerDuty のメタデータをサービスに追加すると、Catalog にそのサービスのオンコール担当者や進行中の PagerDuty インシデントなどの情報と、その情報へのリンクが表示されます。 | `Get current on-call`, `Trigger incident` <br> [利用可能なすべてのアクションを見る。][32] |
| [Opsgenie][3] | Opsgenie のメタデータをサービスに追加すると、Catalog にそのサービスのオンコール担当者などの情報と、その情報へのリンクが表示されます。 | `Acknowledge alert`, `Get current on call` <br> [利用可能なすべてのアクションを見る。][33] |
| [StatusPage][4] | インシデントやコンポーネントを作成・更新し、その詳細を取得します。 | `Create an incident`, `Update component status` <br> [利用可能なすべてのアクションを見る。][34] |
| [Freshservice][5] | Freshservice のチケットを作成、更新、照会します。 | `List tickets`, `Update ticket` <br> [利用可能なすべてのアクションを見る。][35] |
| [Slack][6] | インシデントのアラートや更新を Slack チャンネルに送信し、チャンネルを管理します。 | `Invite users to channel`, `Set channel topic` <br> [利用可能なすべてのアクションを見る。][36] |
| [Microsoft Teams][7] | インシデント対応での共同作業のために Teams チャンネルにメッセージやプロンプトを送信します。 | `Make a decision`, `Send a message` <br> [利用可能なすべてのアクションを見る。][37] |
| [Jira][8] | Datadog から直接課題を作成および更新します。 | `Create issue`, `Add comment` <br> [利用可能なすべてのアクションを見る。][38] |
| [Asana][9] | Asana のタスクを作成、更新し、ユーザーを割り当ててタグを適用します。 | `Add tag to task`, `Update task completed status` <br> [利用可能なすべてのアクションを見る。][39] |
| [LaunchDarkly][10] | フィーチャーフラグの変更を追跡し、開発者がプラットフォームを離れずに変更できるようにして、変更に基づく処理を自動化します | `Add expire user target date`, `Toggle feature flag` <br> [利用可能なすべてのアクションを見る。][40] |

### 設定例 {#setup-examples}

{{% collapse-content title="PagerDuty" level="h4" expanded=false id="pagerduty-setup" %}}

[PagerDuty Service Directory][63] にある任意のサービスを接続できます。Catalog の各サービスに 1 つの PagerDuty サービスをマッピングできます。

1. まだ設定していない場合は、[Datadog PagerDuty インテグレーション][2]を設定します。
1. [PagerDuty API アクセスキー][61]を取得します。
1. [PagerDuty Integration Setup][52] ページにキーを貼り付けます。

   {{< img src="tracing/software_catalog/pagerduty-token.png" alt="API キーのフィールドが強調表示された PagerDuty インテグレーション設定フォーム。" style="width:100%;" >}}

1. [エンティティ定義][82]に PagerDuty の情報を追加します: 
   ```
   ...
   integrations:
     pagerduty: https://www.pagerduty.com/service-directory/shopping-cart
   ...
   ```

{{% /collapse-content %}}

{{% collapse-content title="Opsgenie" level="h4" expanded=false id="opsgenie-setup" %}}

エンティティ定義に Opsgenie のメタデータを追加するには: 

1. まだ設定していない場合は、[Datadog Opsgenie インテグレーション][3]を設定します。
1. [Opsgenie API アクセスキー][62]を取得し、**構成アクセス**および**読み取り**権限があることを確認します。
3. [インテグレーションタイル][55]の下部でアカウントを追加し、Opsgenie API アクセスキーを貼り付けて、Opsgenie アカウントのリージョンを選択します。

   {{< img src="tracing/software_catalog/create_account1.png" alt="Opsgenie インテグレーションタイルの [Create New Account](新しいアカウントを作成) ワークフロー" style="width:80%;" >}}
   {{< img src="tracing/software_catalog/create_account2.png" alt="Opsgenie インテグレーションタイルの [Create New Account] ワークフロー" style="width:80%;" >}}

4. [エンティティ定義][82]を Opsgenie のメタデータで更新します。例: 

   ```yaml
   "integrations": {
     "opsgenie": {
           "service-url": "https://www.opsgenie.com/service/123e4567-x12y-1234-a456-123456789000",
           "region": "US"
     }
   }
   ```

これらの手順を完了すると、Catalog のサービスの **[Ownership](所有権)** タブに **[On Call](オンコール)** 情報ボックスが表示されます。

{{< img src="tracing/software_catalog/oncall_information.png" alt="Catalog で Opsgenie の情報を表示する [On Call] 情報ボックス" style="width:85%;" >}}

{{% /collapse-content %}}


## ソースコード管理{#source-code-management}

| インテグレーション  | 説明    | アクション例 (Action Catalog) |
|--------------|----------------|----------------------------------|
| [GitHub][11] | イシューや PR の作成、リポジトリ内のファイルの管理、チームアクセスの自動化を行います。 | `Add labels to pull request`, `Get team membership` <br> [利用可能なすべてのアクションを見る。][41] |
| [GitLab][12] | イシュー、マージリクエスト、ブランチ、コミットを管理します。 | `Approve merge request`, `Cherry pick commit` <br> [利用可能なすべてのアクションを見る。][42] |
| その他 (Bitbucket、Azure Repos) | Datadog Catalog または Action Catalog でネイティブにサポートされていないプラットフォームと連携します。| 該当なし。HTTP アクションとリクエストを使用してプラットフォームの API を呼び出します |

GitHub または GitLab を使用してエンティティ定義を管理し、GitHub インテグレーションまたは GitLab インテグレーションを設定して、定義を Catalog に自動的に取り込むこともできます。[エンティティ定義の作成と GitHub または GitLab からのインポート][83]の詳細を参照してください。

## CI/CD {#cicd}

| インテグレーション  | 説明    | アクション例 (Action Catalog) |
|--------------|----------------|----------------------------------|
| [GitHub Actions][11] | GitHub 上の CI/CD ワークフローを表示、起動、調整します。 | `Get latest workflow run`, `Trigger github actions workflow run` <br> [利用可能なすべてのアクションを見る。][47] |
| [GitLab Pipelines][12] | GitLab プロジェクトのパイプラインを管理し、ジョブをキャンセルまたは再試行し、パイプラインの結果を照会します。 | `Get latest pipeline`, `Retry jobs in a pipeline` <br> [利用可能なすべてのアクションを見る。][48] |
| [Jenkins][13] |  Jenkins ジョブをトリガーして管理します。 | `Submit Jenkins job`, `Get Jenkins job status` <br> [利用可能なすべてのアクションを見る。][43] |
| [CircleCI][14] | CI パイプラインと連携します。 | `Approve workflow job`, `Get job details` <br> [利用可能なすべてのアクションを見る。][44] |
| [Azure DevOps Pipelines (ADO)][15] | パイプラインをトリガーして実行データを取得でき、モニターのアクティビティに基づくデプロイや QA(品質保証) ワークフローの起動に最適です。| `Get pipeline`、`Run pipeline` <br> [利用可能なすべてのアクションを表示。][45] |

## CMDB(構成管理データベース) と社内開発者ポータル {#cmdbs-and-internal-developer-portals}


ServiceNow と Backstage から Datadog の Catalog にエンティティをインポートできます。詳細は、以下のドキュメントを参照します: 

- [ServiceNow からエントリをインポート][84]
- [Backstage からエントリをインポート][85]


## クラウドリソース {#cloud-resources}

Datadog の Infrastructure インテグレーションと [Resource Catalog][54] は、AWS(Amazon Web Services)、Azure、GCP(Google Cloud Platform) のインテグレーションを網羅したインベントリを提供します。また、[Action Catalog][31] にある Datadog の 1000 以上のアクションを利用して、カスタムの可視化、アクション、自動化を作成できます。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/integrations/
[2]: /ja/integrations/pagerduty/
[3]: /ja/integrations/opsgenie
[4]: /ja/integrations/statuspage/
[5]: /ja/integrations/guide/freshservice-tickets-using-webhooks/
[6]: /ja/integrations/slack
[7]: /ja/integrations/microsoft_teams
[8]: /ja/integrations/jira
[9]: /ja/integrations/asana
[10]: /ja/integrations/launchdarkly
[11]: /ja/integrations/github
[12]: /ja/integrations/gitlab
[13]: /ja/integrations/jenkins
[14]: /ja/integrations/circleci
[15]: /ja/integrations/azure_devops/
[16]: /ja/internal_developer_portal/catalog/
[31]: /ja/actions/actions_catalog/
[32]: /ja/actions/actions_catalog/?search=pagerduty
[33]: /ja/actions/actions_catalog/?search=opsgenie
[34]: /ja/actions/actions_catalog/?search=statuspage
[35]: /ja/actions/actions_catalog/?search=freshservice
[36]: /ja/actions/actions_catalog/?search=slack
[37]: /ja/actions/actions_catalog/?search=microsoft+teams
[38]: /ja/actions/actions_catalog/?search=jira
[39]: /ja/actions/actions_catalog/?search=asana
[40]: /ja/actions/actions_catalog/?search=launchdarkly
[41]: /ja/actions/actions_catalog/?search=github
[42]: /ja/actions/actions_catalog/?search=gitlab
[43]: /ja/actions/actions_catalog/?search=jenkins
[44]: /ja/actions/actions_catalog/?search=circleci
[45]: /ja/actions/actions_catalog/?search=azure+devops
[47]: /ja/actions/actions_catalog/?search=github+actions
[48]: /ja/actions/actions_catalog/?search=gitlab+pipelines
[51]: https://app.datadoghq.com/services
[52]: https://app.datadoghq.com/integrations/pagerduty
[53]: https://app.datadoghq.com/integrations/github
[54]: https://app.datadoghq.com/infrastructure/catalog
[55]: https://app.datadoghq.com/integrations/opsgenie
[61]: https://support.pagerduty.com/docs/api-access-keys
[62]: https://support.atlassian.com/opsgenie/docs/api-key-management/
[63]: https://support.pagerduty.com/docs/service-directory
[82]: /ja/internal_developer_portal/catalog/entity_model
[83]: /ja/internal_developer_portal/catalog/set_up/create_entities#github-and-gitlab-integrations
[84]: /ja/internal_developer_portal/catalog/set_up/import_entities#import-from-servicenow
[85]: /ja/internal_developer_portal/catalog/set_up/import_entities#entities-from-backstage
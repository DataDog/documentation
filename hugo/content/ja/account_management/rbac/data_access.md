---
description: アクセス制御のために制限付きデータセットを定義します。
further_reading:
- link: /data_security/
  tag: ドキュメント
  text: データ関連リスクの低減
is_public: true
title: Data Access Control
---
## 概要 {#overview}

Datadog 内のデータには機密データが含まれている可能性があるため、慎重に取り扱う必要があります。Datadog に機密データを取り込んでいる場合、Data Access Control を使用すると、Datadog 組織内の管理者およびアクセス管理者がこのデータへのアクセスを制御できます。Data Access Control を使用してクエリで機密データを特定し、特定の [Teams][1]、[Roles][2]、またはサポートされている [Bits AI エージェント](#agents)のみにアクセスを制限します。

_Restricted Dataset_ を定義すると、そのデータセットの境界内にあるデータはすべて制限されます。Restricted Dataset に含まれないデータは制限されず、適切な権限を持つユーザーがアクセスできます。Data Access Control は、アクセス管理者がデータセット内に含まれる機密データへのアクセスを許可されたユーザーのみに付与できる直感的なインターフェースを提供します。

## 前提条件 {#prerequisites}

### アクセス制御を構成する {#configure-access-controls}

Data Access Control は、組織の既存の Datadog アクセス制御設定に基づいて構築されます。Data Access Control を設定する前に、まず[アクセス制御][3]をセットアップします。

### 受信データにタグを付ける {#tag-incoming-data}

Data Access Control は、アクセス境界の定義に使用できるデータ内のタグと属性に依存します。タグが定義されていない場合は、Data Access Control を構成する前に[タグの概要][4]を参照してください。

## データアクセスを構成する {#configure-data-access}

Data Access Control を使用すると、Restricted Dataset を作成し、指定されたチーム、ロール、またはエージェントのみがアクセスできるデータを指定できます。

すべての Restricted Dataset を表示するには、[組織の設定][6]に移動します。左側のペインで、{{< ui >}}Access{{< /ui >}} の見出しの下にある [Access Control][7] を選択します。このアクションにより {{< ui >}}Data Access Control{{< /ui >}} タブが開きます。このタブには 3 つのセクションがあります。

- {{< ui >}}Restricted Datasets{{< /ui >}}: それぞれにアクセスできるチームまたはロールおよび対象となるデータを持つ組織内の Restricted Dataset。
- {{< ui >}}Unrestricted User Groups{{< /ui >}}: テレメトリタイプへの [無制限のアクセス権](#unrestricted-user-groups)を持つチームとロール。
- {{< ui >}}Data Hidden by Default{{< /ui >}}: [Restricted Dataset 外のデータ](#strict-mode)がデフォルトで非表示になるテレメトリタイプ。

### Restricted Dataset を作成する {#create-a-restricted-dataset}

Enterprise プランでは最大 100 件、その他のプランでは最大 10 件の Restricted Dataset を作成できます。テレメトリタイプを [Restricted](#strict-mode) に設定した Enterprise プランのユーザーは、最大 1,000 件の Restricted Dataset を作成できます。

Restricted Dataset を作成するには、以下の手順に従います。

1. Datadog Admin ロールを持つユーザー、または [`user_access_manage` 権限][5]が付与されたロールを持つユーザーとしてログインします。
1. [組織の設定][6]に移動します。
1. 左側のペインで {{< ui >}}Access{{< /ui >}} の下にある [Access Control][7] を選択します。
1. {{< ui >}}Restricted Datasets{{< /ui >}} セクションで、{{< ui >}}New Policy{{< /ui >}} をクリックします。

    {{< img src="/account_management/rbac/restricted_dataset-4.png" alt="新しいポリシーページでは Restricted Datasets タブが選択され、その横に無制限のユーザーグループタブがあり、データのスコープを選択する、アクセスを許可するユーザーを指定する、およびポリシーに名前を付ける各フィールドが表示されています。">}}

1. {{< ui >}}Choose Data Scope{{< /ui >}} で、制限するデータを定義します。
    1. {{< ui >}}In Product{{< /ui >}} の横で、製品を選択します。[サポートされているテレメトリタイプ](#supported-telemetry)を参照してください。
    1. {{< ui >}}Tagged{{< /ui >}} の横で、タグキーと 1 つ以上の値を選択します。Restricted Dataset には、最大 10 個の key:value ペアを含めることができます。さらに必要な場合は、別の Restricted Dataset を作成してください。
    1. (オプション) 同じデータセットに別の製品を追加するには、{{< ui >}}New Product{{< /ui >}} をクリックします。
1. {{< ui >}}Designate Users with Access{{< /ui >}} で、データにアクセスできるチーム、ロール、またはエージェントを選択します。エージェントは、エージェントおよび自動化されたプロセスの下に一覧表示されます。これらのグループのメンバーではないユーザーは、データにアクセスできません。Restricted Dataset には、最大 50 個のチーム、ロール、またはエージェントを追加できます。
1. {{< ui >}}Name Policy{{< /ui >}} で、データセットに含まれるデータがユーザーに伝わるようなわかりやすい名前を入力します。
1. ポリシーを保存します。

### サポートされているテレメトリタイプ {#supported-telemetry}

- Agent Observability トレース、実験、データセット、アノテーションキュー、評価器構成、およびマネージドプロンプト
- APM トレース
- クラウドコスト
- カスタムメトリクス
    - **注:**標準メトリクスはサポートされていません。
- Error Tracking の問題
- Event Management
- ログ
- RUM セッション
- Security シグナル (Cloud SIEM および Workload Protection のシグナル)
- Software Delivery リポジトリ情報 (CI Visibility パイプライン内)
- Workload Protection Agent Events

以下は、リクエストに応じてプレビューとして利用できます。
- Database Monitoring
- ホスト
- プロセス
- Containers
- Security の検出結果 (Cloud Security、Code Security、Workload Protection、および App and API Protection の検出結果)
- Serverless

## 高度な構成 {#advanced-configuration}

### Restricted Dataset に含まれていないデータ {#strict-mode}

各テレメトリタイプには、Restricted Dataset 外のデータを誰が閲覧できるかを制御する設定があります。{{< ui >}}Restricted{{< /ui >}} に設定されたテレメトリタイプは、[Access Control][7] ページの {{< ui >}}Data Hidden by Default{{< /ui >}} セクションに表示されます。{{< ui >}}Restricted{{< /ui >}} に設定されているテレメトリタイプがない場合、セクションには {{< ui >}}All Products Unrestricted{{< /ui >}} と表示されます。

{{< ui >}}Unrestricted{{< /ui >}}(デフォルト)
: Restricted Dataset に含まれていないデータおよびタグ付けされていないデータは、適切な権限を持つすべてのユーザーに表示されます。

{{< ui >}}Restricted{{< /ui >}}
: Restricted Dataset 外のデータは、明示的なアクセス権を持つユーザーにのみ表示されます。ユーザーは、Restricted Dataset へのアクセス権があるか、[無制限のアクセス権](#unrestricted-user-groups)を持っている場合にのみ、そのテレメトリタイプのデータを表示できます。

{{< ui >}}Restricted{{< /ui >}} 設定は、次のような場合に機密データの保護に役立ちます。
- テレメトリのタグ付けに一貫性がなく、{{< ui >}}Unrestricted{{< /ui >}} 設定で機密レコードが表示されたままになる可能性がある場合。
- 新しいタグ値が頻繁に追加され、既存の Restricted Dataset がすべての新しい値に一致することを保証できない場合。
- コンプライアンス要件により、テレメトリタイプに対してデフォルト拒否の姿勢が必要な場合。

テレメトリタイプを {{< ui >}}Restricted{{< /ui >}} に設定するには、その前に少なくとも 1 つの Restricted Dataset が必要です。これにより、意図しないアクセス権の喪失を防ぎます。テレメトリタイプが {{< ui >}}Restricted{{< /ui >}} に設定されている状態でそのすべての Restricted Dataset を削除した場合、[無制限のアクセス権](#unrestricted-user-groups)を持つチーム、ロール、およびエージェントのみがアクセス権を保持します。ほかのユーザーのアクセス権を復元するには、新しい Restricted Dataset を通じてアクセス権を付与するか、テレメトリタイプを {{< ui >}}Unrestricted{{< /ui >}} に戻してください。

Restricted Dataset を {{< ui >}}Unrestricted{{< /ui >}} と {{< ui >}}Restricted{{< /ui >}} の設定間で共有することはできません。各データセットは 1 つの設定に属します。

**テレメトリタイプを {{< ui >}}Restricted{{< /ui >}}** に設定する前に、そのテレメトリタイプで Restricted Dataset に含まれて_いない_データを特定してください。変更を保存すると、そのデータは [無制限のアクセス権](#unrestricted-user-groups)を持たないユーザーに対して非表示になります。カバレッジを確認するには、[Access Control][7] ページの {{< ui >}}Restricted Datasets{{< /ui >}} セクションを確認します。

テレメトリタイプの設定を変更するには、[`user_access_manage` 権限][5]が必要です。

1. [Access Control][7] に移動します。
1. {{< ui >}}Data Hidden by Default{{< /ui >}} セクションで、{{< ui >}}Add New{{< /ui >}} をクリックします。

### 無制限のアクセス権 {#unrestricted-user-groups}

高い権限を持つ管理者や、組織全体のデータにアクセスできる中央 Observability チームなど、一部のユーザーは、Restricted Datasets の有無にかかわらず、テレメトリタイプ全体を完全に可視化する必要があります。これらのユーザーを各 Restricted Dataset に個別に追加する代わりに、特定のテレメトリタイプに対して、そのユーザーのチームまたはロールに _Unrestricted Access_ を付与できます。サポートされている Bits AI エージェントに無制限のアクセス権を付与することもできます。

テレメトリタイプに対して無制限のアクセス権を持つチーム、ロール、またはエージェントは、Restricted Dataset の境界や Restricted Dataset に含まれないデータの設定に関係なく、そのテレメトリタイプのすべてのデータを表示できます。無制限のアクセス権は、チーム、ロール、またはエージェント (個々のユーザーではありません) に付与され、テレメトリタイプごとに設定されます。たとえば、あるロールは RUM へのアクセスに影響を与えることなく、ログに対する無制限のアクセス権を持つことができます。エージェントに複数のテレメトリタイプへの無制限のアクセス権を付与するには、各テレメトリタイプに個別にエージェントを追加してください。

無制限のアクセス権を付与するには、以下の手順に従います。

1. [Access Control][7] に移動します。
1. {{< ui >}}New Policy{{< /ui >}} をクリックし、{{< ui >}}Unrestricted User Groups{{< /ui >}} タブを選択します。
1. {{< ui >}}Designate User Groups{{< /ui >}} で、チーム、ロール、またはエージェントを追加します。
1. {{< ui >}}Choose Content Scope{{< /ui >}} で、{{< ui >}}Data{{< /ui >}}、{{< ui >}}Assets{{< /ui >}}、または {{< ui >}}Infrastructure{{< /ui >}} を選択します。{{< ui >}}Users can always view{{< /ui >}} の横で、1 つ以上のテレメトリタイプを選択します。
1. ポリシーを保存します。

{{< ui >}}Unrestricted User Groups{{< /ui >}} セクションには、これらのチーム、ロール、エージェントと、それぞれが表示できるテレメトリタイプが一覧表示されます。

**注:** 無制限のアクセス権を使用すると、エージェントはそのテレメトリタイプのすべてのデータを読み取ることができます。これには、後で作成される Restricted Datasets 内のデータも含まれます。エージェントが一部の制限付きデータのみを必要とする場合は、代わりに該当する Restricted Datasets にエージェントを追加します。無制限のアクセス権はテレメトリタイプのすべてのレコードを必要とするエージェントにのみ付与し、{{< ui >}}Unrestricted User Groups{{< /ui >}} セクションを定期的に確認してください。

無制限のアクセス権は {{< ui >}}Restricted{{< /ui >}} 設定と特に相性が良く、指定された管理者がすべてのデータセットに追加されることなく引き続き作業できるようにします。

**注:** ほかのアクセス制御方法 ([ログ制限クエリ][11]や[権限][3]など) は、無制限のアクセス権を持つチーム、ロール、およびエージェントにも引き続き適用されます。

## 使用上の制約 {#usage-constraints}

Data Access Control を有効にすると、Datadog は機密データへのアクセスを制御するために、ほかの機能を無効化または制限します。影響を受ける機能の一覧を以下で確認し、それらがどのように制限されるかを確認してください。

### Real User Monitoring (RUM) {#real-user-monitoring-rum}

#### Session Replay: 保持の延長 {#session-replay-extended-retention}
デフォルトでは、Session Replay データは 30 日間保持されます。保持期間を 15 か月に延長するには、個々の Session Replay で保持の延長を有効にします。RUM 用の Restricted Dataset を作成すると、Datadog は保持の延長オプションを無効にします。

#### Session Replay: プレイリスト {#session-replay-playlists}

プレイリストは、Session Replay をフォルダーのような構造でまとめられるコレクションです。RUM 用の Restricted Dataset を作成すると、Datadog は [Session Replay Playlists] を無効にします。

### ログ {#logs}
Data Access Control は、ログ制限クエリとしても知られる既存の [Logs RBAC 権限][11] 機能とは別の機能です。Datadog では、ログデータを制限するために単一のソリューションを使用することを推奨しています。Data Access Control とログ制限クエリの両方を使用してユーザーアクセスを制限した場合、両方の制限が適用されます。

### モニター {#monitors}
ユーザーは、アクティブなテレメトリに対してクエリを実行し、アラートを発するモニターを作成できます。ユーザーが直接クエリを実行できるのは、アクセスを許可されたデータのみですが、モニターはデータへのフルアクセス権を持つシステムユーザーとして動作します。

モニターを通じた不正なデータアクセスが懸念される場合、Datadog ではユーザーが作成したモニターを追跡することを推奨しています。その上で、機密データを読み取るモニターの作成へのアクセスを制限してください。

### Software Delivery リポジトリ情報 (CI Visibility パイプライン) {#software-delivery-repository-info-ci-visibility-pipelines}

* **サポートされているテレメトリ**: CI Visibility パイプラインのみがサポートされています。Test Optimizations のテストはサポートされていません。
* **CI ログ**: CI ログは Log Management 製品に保存されます。CI Logs へのアクセスを制限するには、ログデータセットを作成します。
* **サポートされている Dataset タグ**: 以下のタグのみがサポートされています。
  * `@git.repository_url`
  * `@git.repository.id`
  * `@git.repository.id_v2`
  * `@gitlab.groups`

### Agent Observability {#agent-observability}

* **サポートされているテレメトリ**:
  * トレース (任意のタグを使用)。
  * プロジェクトによって制限される実験、データセット、およびアノテーションキュー。プロジェクト ID に設定された `ml_app` フィルターは、そのプロジェクトおよびその実験、データセット、データセットレコード、スパン、評価メトリクス、アノテーションキューを、リストビュー、検索、および直接リンクから非表示にします。プロジェクトに属していないアノテーションキューは制限できません。[Agent Observability における Data Access Control][14] を参照してください。
  * アプリケーションによって制限された評価器構成。アプリケーション名に設定された `ml_app` フィルターは、許可されたチームまたはロール以外のユーザーがそのアプリケーションを対象とする評価器構成を表示、編集、または作成することを防ぎます。ほかのタグキーに対するフィルターは評価器構成を制限しません。[Agent Observability における Data Access Control][14] を参照してください。
  * アプリケーションによって制限されたマネージドプロンプト。アプリケーション名に設定された `ml_app` フィルターは、許可されたチームまたはロール以外のユーザーがそのアプリケーションに関連付けられた管理対象プロンプトにアクセスしたり変更したりすることを防ぎます。Prompt Management で直接作成されたプロンプトにはアプリケーションの関連付けがなく、制限することはできません。[Agent Observability における Data Access Control][14] を参照してください。
* **サポート対象外**: Agent Observability Restricted Dataset は、スパンコスト、トークン、評価メトリクスなどの `ml_obs.*` メトリクスを制限しません。これらはカスタムメトリクスではなく標準メトリクスであるため、カスタムメトリクスに対する Restricted Dataset でもこれらを制限することはできません。これらは、プロジェクト制限によって非表示になる実験実行の評価メトリクスとは別個のものです。メトリクスをクエリできるユーザーは、メトリクス API、ダッシュボード、およびモニターを通じて、制限された `ml_app` の `ml_obs.*` メトリクスをクエリできます。[Agent Observability における Data Access Control][14] を参照してください。
* **OpenTelemetry**: [OpenTelemetry インスツルメンテーション][13]を使用する場合、Agent Observability に送信される一部のデータは、APM トレース、メトリクス、およびモニターにも書き込まれる場合があります。Agent Observability で Restricted Dataset を使用して機密データを保護している場合は、APM、メトリクス、またはモニターでも、一致するデータ境界を持つ Restricted Dataset を構成することを検討してください。


## アクセス用のタグを選択する {#select-tags-for-access}

各 Restricted Dataset は、メトリクスなど、複数のタイプのデータへのアクセスを制御できます。複数のタイプのテレメトリ間で、同じタグまたは異なるタグを自由に使用できます。各テレメトリタイプ内では、アクセス戦略を定義するために_単一の_タグまたは属性を使用する必要があります。

タグや属性の組み合わせが多すぎてこれらの制約内に収まらない場合は、アクセス戦略をより適切に反映する新しいタグを定義するために、[タグ付けの見直し][4]を検討してください。

### サポートされている例 {#supported-example}

#### Restricted Dataset 1 {#restricted-dataset-1}
- テレメトリタイプ: RUM
   - フィルター: `@application.id:ABCD`

#### Restricted Dataset 2 {#restricted-dataset-2}
* テレメトリタイプ: RUM
    * フィルター: `@application.id:EFGH`
* テレメトリタイプ: Custom Metrics
    * フィルター: `env:prod`

### サポートされていない例 {#not-supported-example}

#### Restricted Dataset 1: {#restricted-dataset-1-1}
* テレメトリタイプ: RUM
    * フィルター: `@application.id:ABCD`

#### Restricted Dataset 2: {#restricted-dataset-2-1}
* テレメトリタイプ: RUM
    * フィルター: `env:prod`

Restricted Dataset 1 は RUM データのタグとして `@application.id` を使用しているため、新しい Restricted Dataset で別のタグに変更することはできません。代わりに、Restricted Dataset 2 を再構成して `@application.id` を使用するか、RUM データを含むすべての Restricted Dataset で別のタグを使用するように変更することを検討してください。

### サポートされていない例 {#not-supported-example-1}

#### Restricted Dataset 1: {#restricted-dataset-1-2}
* テレメトリタイプ: RUM
    * フィルター: `@application.id:ABCD`

#### Restricted Dataset 2: {#restricted-dataset-2-2}
* テレメトリタイプ: RUM
    * フィルター: `@application.id:IJKL` `env:prod`

この例では、Restricted Dataset 1 と同様に、RUM に対して `@application.id` タグが正しく使用されています。ただし、テレメトリタイプごとに使用できるタグは 1 つまでです。代わりに、`application.id` または `env` の_いずれか_を使用する Restricted Dataset を作成するか、これらの属性をより適切に組み合わせる別のタグを特定することを検討してください。

## ベストプラクティス {#best-practices}

### アクセス戦略 {#access-strategy}

Data Access Control を構成する前に、アクセス戦略を評価することが重要です。アクセス戦略を検討する際は、[データ関連リスクの低減][8]を確認することを検討してください。Datadog に到達する前に不要なデータや機密データを削除または削減することで、追加のアクセス設定の必要性を減らせます。

#### 既知の機密データを保護する {#protecting-known-sensitive-data}

保護が必要なデータをすでに特定している場合は、その特定のデータのみを対象として Data Access Control の構成を構築できます。これにより、機密性のないデータは一般的にユーザーが利用できる状態になり、ユーザーは協力して進行中の問題やインシデントを把握できます。

たとえば、Real User Monitoring (RUM) がインスツルメントされており、ユーザーからの機密入力を取得しているアプリケーションが 1 つだけある場合は、そのアプリケーション専用の Restricted Dataset を作成することを検討してください。
* {{< ui >}}Name dataset:{{< /ui >}} Restricted RUM データ
* {{< ui >}}Select data to be included in this Dataset:{{< /ui >}}
    * テレメトリタイプ: RUM
        * フィルター: `@application.id:<rum-app-id>`
* {{< ui >}}Grant access:{{< /ui >}}
    * この RUM データを閲覧できる Teams またはユーザーのロール

この構成例では、このアプリケーションからの RUM データを保護しつつ、このアプリケーションのほかのデータを組織内の既存ユーザーが利用できる状態にします。

#### サービスからのすべてのデータを保護する {#protecting-all-data-from-a-service}

特定のサービスからのデータを保護したい場合は、`service:` タグを中心に Data Access Control の構成を構築できます。

たとえば、Real User Monitoring (RUM) がインスツルメントされており、ユーザーからの機密入力を取得しているサービス `NewService` がある場合は、そのサービス専用の Restricted Dataset を作成することを検討してください。

* {{< ui >}}Name Dataset:{{< /ui >}} Restricted NewService データ
* {{< ui >}}Select data to be included in this Dataset:{{< /ui >}}
    * テレメトリタイプ: RUM
        * フィルター: `@service:NewService`
    * テレメトリタイプ: Custom Metrics
        * フィルター: `@service:NewService`
    * テレメトリタイプ: APM
        * フィルター: `@service:NewService`
    * テレメトリタイプ: ログ
        * フィルター: `@service:NewService`
* {{< ui >}}Grant access:{{< /ui >}}
    * サービスを所有するチーム

この構成例は、`NewService` からのサポートされているすべてのデータを保護します。

### Teams とロール {#teams-and-roles}

Data Access Control は、Datadog のロールまたは Teams を通じてユーザーに、また [Agent](#agents) に対してアクセス権を付与することをサポートしています。アクセス権を付与する際は、既存のアクセス制御構成とアクセス戦略を考慮してください。サービスベースのアプローチを採用しており、すでに[カタログのカスタマイズ][9]を行っている場合は、Data Access Control の構成の一部として Teams を使用することで、サービス所有権モデルを活用してください。

**注:** Data Access Control に使用する Teams は、ユーザーの追加や削除をチームメンバーまたは管理者のみが行えるように構成する必要があります。`Anyone in the organization` では行えません。

### Agents {#agents}

Bits AI Security Analyst などの自律型 Bits AI Agents は、Datadog 内で独自のアイデンティティを持っています。アクセス権を付与しない限り、それらの Agents が Restricted Dataset 内のデータを閲覧することはできません。Agents に制限付きデータを扱わせるには、チームやロールと同じ方法で必要な Restricted Datasets に Agent を追加してアクセス権を付与します。たとえば、Bits AI Security Analyst をセキュリティログの Restricted Dataset に追加すれば、その調査でそれらのログをクエリできるようになります。

アクセス構成をサポートする Agents のみがアクセスセレクターの {{< ui >}}Agents and Automated Processes{{< /ui >}} の下に表示されます。Agent に[無制限のアクセス権](#unrestricted-user-groups)を付与するのは、その Agent がテレメトリタイプのすべてのレコードを必要とする場合のみにしてください。

**注:** Agent がデータを表示する場合、その Agent を使用または操作できるユーザーは Restricted Dataset 内のデータを閲覧できる可能性があります。Agent に Restricted Dataset へのアクセス権を付与する前に、その Agent を使用できるユーザーを確認してください。

## アクセス強制 {#access-enforcement}

Data Access Control が有効な Datadog 組織のユーザーは、Dashboard、エクスプローラー、または API を通じて、アクセス権を持つデータのクエリ結果のみを閲覧できます。Restricted Dataset は、許可されていないユーザーに対して、すべての Datadog エクスペリエンスおよびエントリポイントで、Restricted Dataset に定義されたデータへのアクセスを削除します。

### データエクスプローラー {#data-explorers}

制限が有効な状態で Datadog を探索する場合、権限のないユーザーでもアセット名 (アプリケーションやメトリクス) のリストを閲覧できますが、データセットによって制限されているクエリ結果、トップタグ、またはファセットの詳細を閲覧することはできません。たとえば、制限付きデータを含むメトリクスをクエリすると、グラフが空白で表示され、クエリがどのデータにも一致しないように見えます。

### Dashboards と Notebooks {#dashboards-and-notebooks}

RUM Explorer や Metrics Explorer などのデータエクスプローラーでデータを探索する場合と同様に、Restricted Datasets が有効な組織のダッシュボードでデータを閲覧すると、ユーザーがアクセスできるデータのみが表示されます。ダッシュボードはほかのユーザーと共有できるオブジェクトであるため、異なるアクセス権を持つ 2 人のユーザーが同じダッシュボードまたはノートブックを同時に閲覧し、それぞれ異なるデータを表示する可能性があります。

**注**: [共有ダッシュボード][12]の閲覧者は、Dashboard に表示されるすべてのテレメトリデータを、作成者の権限に従って閲覧します。機密情報や秘密情報が公開されないよう、共有前にダッシュボードのコンテンツを確認してください。

### API {#apis}

制限が有効な状態で Datadog API を通じてデータをクエリする場合、権限のないユーザーには、Restricted Datasets によって制限されたクエリ結果は**表示されません**。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/account_management/teams/
[2]: /ja/account_management/rbac/?tab=datadogapplication#role-based-access-control
[3]: /ja/account_management/rbac/
[4]: /ja/getting_started/tagging/
[5]: /ja/account_management/rbac/permissions/#access-management
[6]: https://app.datadoghq.com/organization-settings/
[7]: https://app.datadoghq.com/organization-settings/access-controls
[8]: /ja/data_security/
[9]: /ja/internal_developer_portal/catalog/set_up/
[11]: /ja/logs/guide/logs-rbac/?tab=ui#restrict-access-to-logs
[12]: /ja/dashboards/sharing/shared_dashboards/
[13]: /ja/llm_observability/instrument/otel_instrumentation/
[14]: /ja/llm_observability/data_governance/access_control/
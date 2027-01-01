---
aliases:
- /ja/security/workload_protection/workload_security_rules/custom_rules
- /ja/security/threats/workload_security_rules/custom_rules
description: Workload Protection ポリシーを作成、デプロイし、適用範囲を設定して、インフラストラクチャ用のカスタム Agent ルールを作成します。
disable_toc: false
title: ポリシー管理
---
Agent ルールは、**ポリシー内で整理されます**。ポリシーは、まとめてデプロイし、**特定のインフラストラクチャ (ホスト、クラスターなど) に適用範囲を設定する** Agent ルールのセットです。

すぐに使える (OOTB) [デフォルトの Agent ルール][7]に加えて、標準の OOTB ルールだけでは Datadog が検出しないイベントを検出するために、**カスタム Agent ルール**を作成できます。

## ポリシー {#policies}

### ポリシーを作成 {#create-a-policy}

1. [Policies][3] に移動します。
2. {{< ui >}}New Policy{{< /ui >}}をクリックします。既存のポリシーを開いて{{< ui >}}Actions{{< /ui >}}をクリックし、クローンを作成することもできます。
3. ポリシー名を入力し、{{< ui >}}Create{{< /ui >}}をクリックします。
   新しいポリシーが作成されますが、有効化やデプロイはされません。
4. ポリシーをクリックして開きます。
5. {{< ui >}}New Rule{{< /ui >}}で、カスタムエージェントルールをポリシーに追加します。Agent ルールを作成するには、[カスタム Agent ルールの作成][14]を参照します。
6. {{< ui >}}Deployed on 0 agents{{< /ui >}}の横にある{{< ui >}}Edit{{< /ui >}}をクリックします。
7. 特定のインフラストラクチャをターゲットにするには、ポリシーに[タグ][17]を追加します。
8. ポリシーをデプロイするには、{{< ui >}}Policy is disabled{{< /ui >}}の横にあるスイッチを切り替えて確定します。これには、以下で詳しく説明する[Remote Configuration](#remote-configuration)を使用します。

### Datadog 管理ポリシーを現在のバージョンに固定 {#pin-a-datadog-managed-policy-to-its-current-version}

<div class="alert alert-info">ポリシーの固定は、Agent バージョン 7.71.0 以降でサポートされています。以前のバージョンの Agent は、引き続き最新のポリシー更新を自動的に受信します。</div>

Datadog 管理ポリシーが Datadog によって更新されると、ポリシーは自動的にインフラストラクチャにデプロイされます。

新しいポリシーバージョンがインフラストラクチャにデプロイされるタイミングを制御するには、ポリシーを現在のバージョンに固定できます。ポリシーバージョンを固定すると、Datadog が新しいポリシーバージョンをリリースした際に、ポリシーの更新が自動的に展開されなくなります。

ポリシーを固定するには、次の手順を実行します。

1. [Policies][3]に移動します。
2. Datadog 管理ポリシーをクリックします。
3. {{< ui >}}Version{{< /ui >}}で、固定オプションをクリックします。
   インフラストラクチャでバージョン 7.71.0 より前の Agent が実行されている場合、古い Agent に関する警告が表示されます。[Fleet Automation][18]で Agent のバージョンを確認し、アップグレードします。
4. {{< ui >}}Pin{{< /ui >}}をクリックします。ポリシーバージョンの固定を解除するには、固定オプションを再度クリックします。

### 競合するルール{#conflicting-rules}

同じホストにデプロイされた2つのポリシーに、ステータス（アクティブと非アクティブ）が異なる同じルールが含まれている場合、そのルールはアクティブとみなされます。

### タグの適用{#apply-tags}

タグは、環境、クラスター、ホストなど、ポリシーが適用される場所を定義します。ポリシーにタグを追加して、ルールをインフラストラクチャの一部に限定します。

1. [Agent Configuration][6]に移動します。
2. ポリシーを開き、{{< ui >}}Edit{{< /ui >}}をクリックします。
3. タグを入力し、{{< ui >}}Apply{{< /ui >}}をクリックします。ポリシーが有効な場合、そのポリシーはタグで指定された対象に適用されます。

タグを追加すると、Datadog はそのタグが対象とする Agent の数と、各 Agent を実行しているインフラストラクチャを表示します。例えば、`Tags match 144 agents`。

## カスタム Agent ルールの作成 {#create-a-custom-agent-rule}

カスタム Agent ルールを作成し、カスタムポリシーの一部としてデプロイできます。その後、カスタム[検出ルール][19]を定義する際に、カスタム Agent ルールを参照し、式のパラメーターを追加します。
カスタム Agent ルールは、カスタムポリシーの一部として Agent にデプロイされます。カスタムポリシーは、デフォルトの Agent ルールに基づいています。カスタムポリシーには、カスタム Agent ルールと、そのポリシー内でデフォルトの Agent ルールに加えた変更が含まれます。

1. [Agent Configuration][6]に移動します。
2. ポリシーを作成するか、既存のポリシーを開きます。
3. ポリシーを開いた状態で、{{< ui >}}Actions{{< /ui >}}の{{< ui >}}Manual rule creator{{< /ui >}}を選択して Agent ルールエディターを開きます。同じエディターは、Datadog の[Agent rules][21]ページからも利用できます。Agent ルールと脅威検出ルールの両方の作成手順を案内する{{< ui >}}Assisted rule creator{{< /ui >}}ウィザードを代わりに使用する場合は、[カスタム Agent ルールと検出ルールをまとめて作成][20]を参照します。
4. ルールの{{< ui >}}Name{{< /ui >}}と{{< ui >}}Description{{< /ui >}}を入力します。
5. {{< ui >}}Expression{{< /ui >}}で、[Datadog Security Language (SECL)][15]を使用して一致条件を定義します。
6. (任意) 変数や、ルールがイベントに一致したときに実行されるアクションを追加します。[変数とアクション][22]を参照します。
7. {{< ui >}}Create Agent Rule{{< /ui >}}をクリックします。ポリシーに戻ります。

カスタム Agent ルールを作成すると、その変更は他の保留中のルール更新とともに保存されます。変更を環境に適用するには、更新されたカスタムポリシーを Agent にデプロイします。

## ポリシーの有効化とデプロイ {#enable-and-deploy-policies}

有効化されたポリシーは、タグによって識別されるインフラストラクチャターゲットにルールを適用します。ポリシーを有効化することは、それをデプロイすることと同じです。

Datadog UI の**Remote Configuration**を使用して、ポリシータグによって指定されたホスト (すべてのホストまたは定義されたホストのサブセット) にカスタムポリシーを自動的にデプロイするか、各ホストの Agent にポリシーを**手動でデプロイ**できます。

### Remote Configuration {#remote-configuration}

**Remote Configuration**は、Datadog が Agent にポリシーを自動的に配信する仕組みです。署名および認証されたポリシーのみが Agent にプッシュされるよう、安全な仕組みを使用します。Remote Configuration を使用してポリシーをデプロイするには、「ポリシーの作成」に記載された手順に従います。

#### デプロイ戦略 {#deployment-strategies}

Remote Configuration を使用して Agent ルールやポリシーの変更を展開するには、すべてのホストに即座にデプロイする方法と、マネージドデプロイを使用して段階的にデプロイする方法の 2 つから選択できます。[Deployments page][23]でデプロイを監視します。

##### 即時デプロイ {#deploy-instantly}

即時デプロイでは、段階的な検証を行わずに、対象となるすべてのホストに更新されたポリシーを同時に送信します。これには通常数分かかり、変更をすぐにすべてのホストに適用したい場合に最適です。

{{< ui >}}Deploy instantly{{< /ui >}}を選択し、{{< ui >}}Update Policy{{< /ui >}}をクリックします。[Deployments page][23]で進捗状況を追跡します。

##### マネージドデプロイ {#managed-deployment}

マネージドデプロイでは変更を段階的に展開するため、インフラストラクチャ全体に適用する前に、一部のホストで検証できます。

1. ポリシーまたはルールを編集するときは、{{< ui >}}Start a managed deployment{{< /ui >}}を選択します。ポリシーまたはルールがすでに管理されたデプロイでロールアウトされている場合は、[{{< ui >}}Start from your last deployment{{< /ui >}}] を選択して、前回のデプロイのパラメータを再利用します。ルール変更の場合、再利用されるパラメータは、そのルールを含むポリシーの最後のデプロイのパラメータです。
2. [{{< ui >}}Customize deployment roll-out plan{{< /ui >}}] でデプロイのスコープを設定し、最大 10 個のステージを構成して変更を段階的にロールアウトします。各ステージを {{< ui >}}By percentage of hosts in scope{{< /ui >}} または {{< ui >}}By host tags{{< /ui >}} で定義します。
3. [{{< ui >}}Set up monitoring and delay time{{< /ui >}}] で、デプロイ中に確認するモニターを 1 つ以上選択します。デプロイの進行中にモニターがアラートを発すると、ロールアウトは一時停止します。次に、次のステージに進むまで待機する遅延時間を設定します。
4. [{{< ui >}}Set deployment window{{< /ui >}}] で、デプロイを実行できる曜日、時間帯、タイムゾーンを設定します。デプロイの実行中に許可された時間枠が終了すると、デプロイは一時停止し、次の時間枠で再開します。
5. (任意) [{{< ui >}}Add a description{{< /ui >}}] で、デプロイの説明を追加します。
6. [{{< ui >}}Update Policy{{< /ui >}}] をクリックして、ロールアウトを開始します。[Deployments page][23](デプロイページ) で進捗状況を追跡します。

### 手動デプロイ{#manual-deployment}

**手動デプロイ**では、各 Agent にポリシーファイルを自分でインストールします。Datadog UI でポリシーとそのルールを作成し、生成されたファイルを **ダウンロード**できます。ポリシーの構文をすでに理解している場合は、`.policy` ファイルを手作業で作成します。次に、以下の手順に従って、ポリシーを実行するすべての Agent にそのファイルをアップロードまたは同期します。

1. [{{< ui >}}Agent Configuration{{< /ui >}}] ページで、ポリシーを開きます。
2. [Actions](アクション) で、[{{< ui >}}Download Policy{{< /ui >}}] を選択します。Datadog は `policy.zip` アーカイブをダウンロードします。アーカイブ内の各カスタムポリシーは `<POLICY_ID>.policy` ファイルです。
3. アーカイブを展開します。

次に、以下の手順に従って、抽出したポリシーファイルを各ホストにアップロードします。

{{< tabs >}}
{{% tab "ホスト" %}}

抽出した `.policy` ファイルを、すべての `.policy` ファイルが含まれているターゲットホストの `/etc/datadog-agent/runtime-security.d` フォルダにコピーします。ファイルには、ホスト上の `root` ユーザーに対する `read` および `write` アクセス権が必要です。

変更を適用するには、次のうち **1 つ** を実行します:

-   ランタイムポリシーをリロードします(Agent の完全な再起動は不要):

    ```bash
    sudo /opt/datadog-agent/embedded/bin/system-probe runtime policy reload
    ```

-   または [Datadog Agent][27] を再起動します。

[27]: /ja/agent/configuration/agent-commands/?tab=agentv6v7#restart-the-agent

{{% /tab %}}

{{% tab "Helm" %}}

1. 抽出した `.policy` ファイルを含む ConfigMap を作成します。例えば、アーカイブを `policy` ディレクトリに抽出した場合は、`kubectl create configmap jdefaultpol --from-file=policy/` を実行します。
2. `datadog.securityAgent.runtime.policies.configMap` を使用して、ConfigMap (`jdefaultpol`) を `values.yaml` に追加します:

    ```yaml
    securityAgent:
        # [...]
        runtime:
            # datadog.securityAgent.runtime.enabled
            # Set to true to enable Security Runtime Module
            enabled: true
            policies:
                # datadog.securityAgent.runtime.policies.configMap
                # Place custom policies here
                configMap: jdefaultpol
        # [...]
    ```

3. `helm upgrade <RELEASENAME> -f values.yaml --set datadog.apiKey=<APIKEY> datadog/datadog` を使用して Helm チャートをアップグレードします。

    **注:** ポリシーファイルにさらに変更を加えるには、`kubectl edit cm jdefaultpol` を使用するか、`kubectl create configmap jdefaultpol --from-file=policy/ -o yaml --dry-run=client | kubectl replace -f -` を使用して ConfigMap を置き換えます。

{{% /tab %}}
{{< /tabs >}}

## デフォルトの Agent ルールの無効化{#disable-default-agent-rules}

1. Agent ルールを無効にするには、[{{< ui >}}Agent Configuration{{< /ui >}}][6] ページに移動し、そのルールを使用しているポリシーを選択します。
2. ポリシー内で、ルールを開きます。
3. ステータスを [{{< ui >}}Inactive{{< /ui >}}] に設定します。
4. [{{< ui >}}Save Changes{{< /ui >}}] をクリックします。

[Rules configuration][21](ルールの構成) からルールを削除すると、そのルールを含んでいた **すべてのポリシー** からも削除されます。

## カスタムルール管理のための RBAC(ロールベースアクセス制御){#rbac-for-custom-rule-management}

カスタムルールの RBAC に使用する重要な[ロールと権限][11]を以下に示します。

-   `security_monitoring_cws_agent_rules_actions` 権限を使用すると、ルールのブロッキングモードを有効にするための [Automated response][12] 機能をオンにして設定できます。
    -   `security_monitoring_cws_agent_rules_actions` 権限を使用するには、Datadog Admin ロールを持つユーザーが `security_monitoring_cws_agent_rules_actions` 権限を含むロールを作成し、Automated response を管理するユーザーのみをそのロールに追加する必要があります。
-   {{< ui >}}Datadog Standard{{< /ui >}} ロールを持つユーザーは、操作によってルールの **保護** 設定を変更しない限り、デフォルトでカスタムルールを作成または更新できます。

[3]: https://app.datadoghq.com/security/workload-protection/policies
[4]: https://app.datadoghq.com/security/configuration/agent-rules
[5]: /ja/security/notifications/variables/?tab=cloudsiem
[6]: https://app.datadoghq.com/security/configuration/workload/agent-rules
[7]: /ja/security/workload_protection/detect_and_monitor/agent_rules/#ootb-rules
[10]: https://app.datadoghq.com/notebook/list?type=runbook
[11]: /ja/account_management/rbac/permissions/
[12]: /ja/security/workload_protection/respond_and_report/#automated-response
[13]: #disable-default-agent-rules
[14]: #create-a-custom-agent-rule
[15]: /ja/security/workload_protection/detect_and_monitor/agent_rules/secl_guide/
[16]: #prioritize-policies
[17]: #apply-tags
[18]: https://app.datadoghq.com/fleet
[19]: /ja/security/workload_protection/detect_and_monitor/detection_and_finding_rules/detection_rules
[20]: /ja/security/workload_protection/detect_and_monitor/detection_and_finding_rules/detection_rules/#create-the-custom-agent-and-detection-rules-together
[21]: https://app.datadoghq.com/security/workload-protection/agent-rules
[22]: /ja/security/workload_protection/detect_and_monitor/agent_rules/variables_and_actions
[23]: https://app.datadoghq.com/security/workload-protection/deployments
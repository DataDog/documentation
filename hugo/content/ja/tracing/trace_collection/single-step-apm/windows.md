---
aliases:
- /ja/tracing/trace_collection/automatic_instrumentation/single-step-apm/windows
code_lang: windows
code_lang_weight: 30
further_reading:
- link: /tracing/metrics/runtime_metrics/
  tag: ドキュメント
  text: ランタイムメトリクスの有効化
title: Windows でのシングルステップ APM インスツルメンテーション
type: multi-code-lang
---
## 概要 {#overview}

シングルステップインスツルメンテーション (SSI) を使用すると、1 つの Datadog Agent インストールコマンドで、Windows VM 上の Java および .NET アプリケーションの APM を有効にできます。

{{< skill-callout
    title="エージェントを使用した APM のセットアップ"
    text="Install the `dd-apm` skill in your AI coding agent for guided APM setup."
    action_name="copy_dd_apm_skill_install_cmd" >}}
npx skills add https://github.com/datadog-labs/agent-skills --skill dd-apm --full-depth -y
{{< /skill-callout >}}

## Windows での APM の有効化 {#enable-apm-on-windows}

<div class="alert alert-info">先に進む前に、<a href="https://docs.datadoghq.com/tracing/trace_collection/automatic_instrumentation/single-step-apm/compatibility/">SSI 互換性ガイド</a>を確認し、環境に互換性があることを確かめてください。</div>

### 新しいエージェントのインストール {#new-agent-installation}

Datadog Agent がまだインストールされていない場合は、次の手順に従って Agent をインストールし、同時に SSI を有効にします。

Windows で APM を有効にするには、次の方法があります。
* IIS 上の .NET アプリケーションのみをインスツルメントする
* Windows ホスト全体のすべての Java および .NET アプリケーションをインスツルメントする

{{< tabs >}}
{{% tab "IIS" %}}

IIS で実行されている .NET アプリケーションのみをインスツルメントするには: 

1. Windows ホストで管理者権限の PowerShell セッションを開き、次のいずれかのコマンドを実行します。`<YOUR_DD_API_KEY>`を [Datadog API キー][2]に、`<YOUR_DD_SITE>`を Datadog サイトに置き換えます: {{< region-param key="dd_site" code="true" >}}.

   PowerShell インストーラーを使用します: 

   ```powershell
   [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072; $env:DD_API_KEY = '<YOUR_DD_API_KEY>'; $env:DD_SITE = '<YOUR_DD_SITE>'; $env:DD_APM_INSTRUMENTATION_ENABLED = 'iis'; $env:DD_APM_INSTRUMENTATION_LIBRARIES = 'dotnet:3'; (New-Object System.Net.WebClient).DownloadFile('https://install.datadoghq.com/datadog-installer-x86_64.exe', 'C:\Windows\SystemTemp\datadog-installer-x86_64.exe'); C:\Windows\SystemTemp\datadog-installer-x86_64.exe
   ```

   または、MSI を使用してインストールします: 

   ```powershell
   $p = Start-Process -Wait -PassThru msiexec -ArgumentList '/qn /norestart /i "https://windows-agent.datadoghq.com/datadog-agent-7-latest.amd64.msi" /log C:\Windows\SystemTemp\install-datadog.log APIKEY="<YOUR_DD_API_KEY>" SITE="<YOUR_DD_SITE>" DD_APM_INSTRUMENTATION_ENABLED="iis" DD_APM_INSTRUMENTATION_LIBRARIES="dotnet:3"'
   if ($p.ExitCode -ne 0) { Write-Host "msiexec failed with exit code $($p.ExitCode) please check the logs at C:\Windows\SystemTemp\install-datadog.log" -ForegroundColor Red }
   ```

   別の .NET バージョンをインストールするには、`dotnet:3`を変更するか、`DD_APM_INSTRUMENTATION_LIBRARIES`を省略して最新バージョンをインストールします。

   **注**: Chocolatey を使用したインストールでは SSI の設定が保持されないため、SSI を有効にすることはできません。

1. インスツルメントする IIS アプリケーションを再起動します。(IIS サーバー全体を再起動する必要はありません。)

その後、Datadog Agent はサポートされているアプリケーションプロセスに Datadog .NET SDK を自動的に読み込み、分散トレーシングを有効にします。

**Datadog からコマンドを生成**: API キーとサイトが事前入力されたコマンドを取得するには、[Install the Datadog Agent on Windows][1] に移動し、{{< ui >}}Customize your observability coverage{{< /ui >}}セクションで {{< ui >}}Application Performance Monitoring (APM){{< /ui >}}をオンにします。.NET SDK のバージョンを固定するには、{{< ui >}}Instrumentation Configuration{{< /ui >}}の下で {{< ui >}}Customize Library Versions{{< /ui >}}を選択します。次に、生成されたコマンドをコピーして実行します。

[1]: https://app.datadoghq.com/fleet/install-agent/latest?platform=windows
[2]: https://app.datadoghq.com/organization-settings/api-keys

{{% /tab %}}

{{% tab "ホスト全体 (プレビュー)" %}}

<div class="alert alert-info">
<strong>プレビューに参加しましょう！</strong><br>
Windows 向けのホスト全体のインスツルメンテーションはプレビュー段階であり、プレビュー参加者のみが利用できます。このタブで説明するインストールと構成のオプションは、登録後にのみ Datadog に表示されます。<a href="https://www.datadoghq.com/product-preview/single-step-instrumentation-on-windows-vms/" class="alert-link">アクセスをリクエスト</a>してプレビューに参加してください。
</div>

Windows ホスト全体で Java および .NET アプリケーションをインスツルメントするには: 

1. Datadog で、[Install the Datadog Agent on Windows][1] に移動します。
1. {{< ui >}}Customize your observability coverage{{< /ui >}}セクションで、{{< ui >}}Application Performance Monitoring (APM){{< /ui >}}を切り替えます。
1. (オプション) SDK バージョンを設定します: 
   
   デフォルトでは、Single Step Instrumentation は Datadog .NET SDK と Java SDK のサポート対象の最新バージョンをインストールします。特定のバージョンに固定する必要がある場合: 

   1. {{< ui >}}Instrumentation Configuration{{< /ui >}}で、{{< ui >}}Customize Library Versions{{< /ui >}}を選択します。
   1. .NET で、使用するバージョンを選択します。

1. 提示されたインストールコマンドをコピーし、Windows ホストで実行します。Datadog は、プレビューへの登録後にアプリ内でこのコマンドを生成します。
1. インスツルメンテーションルールを設定します。

   ホスト全体の SSI は、ホスト上のすべての Java アプリケーションと、IIS で実行されているすべての .NET アプリケーションを自動的にインスツルメントします。IIS 外で実行されている .NET アプリケーションをインスツルメントするには、それらを許可する[インスツルメンテーションルールを定義](#define-instrumentation-rules)する必要があります。インスツルメンテーションルールを使用して、ホスト上のどの Java アプリケーションや IIS 内のどの .NET アプリケーションをインスツルメントするかを細かく制御することもできます。

1. インスツルメントするサービスを再起動します。

[1]: https://app.datadoghq.com/fleet/install-agent/latest?platform=windows

{{% /tab %}}
{{< /tabs >}}

<div class="alert alert-info">SSI により、インスツルメントされたアプリケーションの起動時間がわずかに長くなります。このオーバーヘッドがユースケースで許容できない場合は、<a href="/help/">Datadog サポート</a>までお問い合わせください。</div>

### 既存の Agent のインストール {#existing-agent-installation}

Datadog Agent がすでにインストールされている場合は、Datadog からリモートで SSI を有効にできます。各ホストでコマンドを実行する必要はありません。

1. Datadog で、[**APM > Instrument a Service**][6] に移動します。
1. {{< ui >}}How do you want to instrument these hosts?{{< /ui >}}の下で {{< ui >}}Deploy on existing hosts{{< /ui >}}を選択し、Datadog Agent を通じてリモートでサービスをインスツルメントします。
1. {{< ui >}}Which hosts should we instrument?{{< /ui >}}の下で、スコープフィルター ({{< ui >}}Environments{{< /ui >}}、{{< ui >}}Hostname{{< /ui >}}、{{< ui >}}APM enabled{{< /ui >}}) を使用してホストを絞り込みます。次に、インスツルメントする Agent を {{< ui >}}Eligible for deployment{{< /ui >}}タブで選択します。インスツルメントできないホストは{{< ui >}}Excluded from deployment{{< /ui >}}タブに表示されます。
1. {{< ui >}}Configure SDKs installation{{< /ui >}}で {{< ui >}}Yes{{< /ui >}}をクリックし、Datadog にトレーシング SDK を自動的にインストールさせます。最新版ではなく特定の SDK バージョンに固定するには、{{< ui >}}Customize library versions{{< /ui >}}を展開します。
1. {{< ui >}}Configure rollout strategy{{< /ui >}}で、一度にデプロイする Agent の割合を選択します。Datadog には、デプロイの各ステージと所要時間の見積もりが表示されます。Agent が 3 台連続で失敗した場合、または失敗した Agent が全体の 10% に達した場合、デプロイメントは自動的に一時停止します。後でデプロイメントを再実行できます。
1. {{< ui >}}Review and apply APM instrumentation{{< /ui >}}で、{{< ui >}}Configuration Summary{{< /ui >}}を確認し ({{< ui >}}Summary{{< /ui >}}と {{< ui >}}YAML{{< /ui >}}を切り替えます)、{{< ui >}}Apply Instrumentation{{< /ui >}}をクリックします。
1. インスツルメンテーションルールを設定します。

   ホスト全体の SSI は、ホスト上のすべての Java アプリケーションと、IIS で実行されているすべての .NET アプリケーションを自動的にインスツルメントします。IIS 外で実行されている .NET アプリケーションをインスツルメントするには、それらを対象に含める[インスツルメンテーションルールを定義](#define-instrumentation-rules)する必要があります。インスツルメンテーションルールを使用して、ホスト上のどの Java アプリケーションや IIS 内のどの .NET アプリケーションをインスツルメントするかを細かく制御することもできます。

## インストールの確認 {#verify-the-installation}

1. 管理者権限の PowerShell セッションから、Agent が正常に動作し、APM Agent が実行されていることを確認します: 

   ```powershell
   & "$env:ProgramFiles\Datadog\Datadog Agent\bin\agent.exe" status
   ```

   出力の **APM Agent** セクションを確認します。

1. インスツルメントしたアプリケーションがトラフィックを受信したら、[APM Services ページ][7]にサービスが表示されることを確認します。数分以内に表示されない場合は、[SSI トラブルシューティングガイド][4]に従います。

## 統合サービスタグの設定 {#configure-unified-service-tags}

統合サービスタグ (USTs) は、トレース、メトリクス、ログに一貫したタグを適用し、オブザーバビリティデータの検索や関連付けを容易にします。[Windows サービス用に UST を設定する方法][2]を参照します。

## SDK に依存する製品と機能の有効化 {#enable-sdk-dependent-products-and-features}

SSI が Datadog SDK をアプリケーションに読み込み、分散トレーシングを有効にした後、SDK に依存する追加の製品を構成できます: 

{{< ssi-products >}}

製品を有効にするには、アプリケーション構成で[環境変数を設定][3]します。

## 高度なオプション{#advanced-options}

### インスツルメンテーションルールの定義 {#define-instrumentation-rules}

{{< site-region region="gov" >}}
<div class="alert alert-warning">選択した <a href="/getting_started/site">Datadog サイト</a>では、インストルメンテーションルールはサポートされていません ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
<div class="alert alert-info">インストルメンテーションルールは、ホスト全体のインストルメンテーションにのみ適用されます。IIS(インターネットインフォメーションサービス) のみのインストールではサポートされていません。</div>
{{< /site-region >}}

インストルメンテーションルールを使用すると、Windows ホスト上で SSI(シングルステップインストルメンテーション) が自動的にインストルメントするプロセスを制御できます。各ルールはプロセス属性を照合し、一致するプロセスのインストルメンテーションを許可またはブロックします。IIS の外部で実行される .NET アプリケーションをインストルメントするには、ルールが必要です。また、ホスト上のどの Java アプリケーションや IIS 内のどの .NET アプリケーションをインストルメントするかを細かく制御するのにも役立ちます。

ルールをすべての対象ホストにデプロイすることも、1 つ以上の [ホストグループ](#create-host-groups)に適用対象を絞ることもできます。

インストルメンテーションルールを表示および管理するには、{{< ui >}}APM{{< /ui >}} > {{< ui >}}Instrument a Service{{< /ui >}} > [{{< ui >}}Instrumentation Rules{{< /ui >}}][5]に移動します。

{{< img src="tracing/trace_collection/apm-instrumentation-rules-for-hosts.png" alt="APM(アプリケーションパフォーマンスモニタリング) の [Instrumentation Rules](インストルメンテーションルール) ページで、[Hosts](ホスト) が選択されています。インストルメンテーションルールの一覧の上に、[Default Behavior](デフォルトの動作)、[Hosts in Scope](対象ホスト)、[Deployment Status](デプロイステータス) のカードが表示されています" style="width:100%;" >}}

#### インストルメンテーションルールの前提条件{#prerequisites-for-instrumentation-rules}

- **Agent**: 各ホストに v7.73 以降が必要で、SSI と [Remote Configuration][8] が有効になっている必要があります。これらの要件を満たすホストは、インストルメンテーションルールの対象となります。
- **権限**: インストルメンテーションルールとホストグループの作成と管理に必要な **APM Workload Selection Write** [権限][9]。

#### デフォルトの動作の設定{#set-the-default-behavior}

デフォルトの動作は、どのインストルメンテーションルールにも一致しない対象ホスト上のプロセスに適用されます。また、ルールを 1 つも作成していない場合にも適用されます。

1. [Instrumentation Rules][5] ページで、{{< ui >}}Default Behavior{{< /ui >}}カードに移動し、{{< ui >}}Edit{{< /ui >}}をクリックします。
1. 以下のいずれかのオプションを選択します。
   - {{< ui >}}Allow everything else{{< /ui >}}: ルールによってブロックされない限り、サポートされているアプリケーションがインストルメントされます。ただし、IIS の外部で実行される .NET アプリケーションは例外で、ルールで許可されない限りブロックされたままです。
   - {{< ui >}}Block everything else{{< /ui >}}: ルールで許可されない限り、アプリケーションはインストルメントされません。
1. {{< ui >}}Save{{< /ui >}}をクリックします。

#### ホストグループの作成{#create-host-groups}

ホストグループは、インストルメンテーションルールのターゲットにできるホストの再利用可能なコレクションです。

ホストグループを作成するには、次の手順に従います。

1. [Instrumentation Rules][5] ページで、{{< ui >}}Hosts in Scope{{< /ui >}}カードに移動し、{{< ui >}}Manage host groups{{< /ui >}}をクリックします。
1. {{< ui >}}New Host Group{{< /ui >}}をクリックし、グループ名を入力します。
1. {{< ui >}}Add Hosts{{< /ui >}}をクリックし、追加するホストを検索して選択します。ホスト名、ファセット、またはホストタグで検索できます。

   <div class="alert alert-info">ホストグループは動的であるため、検索条件に一致する新しいホストは自動的にグループに追加されます。1 つのホストが複数のグループに属することは可能ですが、グループ内のすべてのホストは、Linux や Windows など、同じプラットフォームで実行されている必要があります。</div>

   {{< img src="tracing/trace_collection/instrumentation-rules-add-hosts.png" alt="新しいホストグループのフォーム。[Add Hosts](ホストの追加) リストで 3 つのホストのうち 2 つが選択されています" style="width:80%;" >}}

1. {{< ui >}}Save Group{{< /ui >}}をクリックします。

Datadogは{{< ui >}}All hosts{{< /ui >}}グループを自動的に維持します。これには、他のどのグループにも属していない対象ホストが一覧表示されるため、どのホストがグループ化されていないかを確認できます。そのホストリストを編集することはできません。

ホストグループを削除すると、Datadog はそのグループのルールを削除し、Agent は次に Remote Configuration をポーリングしたときに、それらのルールの適用を停止します。

ホストグループの順序を変更するには、グループリスト内でグループのハンドルをドラッグします。グループの順序は、[インストルメンテーションルールの評価方法](#how-instrumentation-rules-are-evaluated)に影響します。

{{< img src="tracing/trace_collection/instrumentation-rules-host-groups.png" alt="[Host Groups](ホストグループ) ページ。[All hosts](すべてのホスト) グループの上に [Canary](カナリア) グループが配置され、[Canary] グループのホストが表示されています" style="width:100%;" >}}

#### インストルメンテーションルールの作成{#create-instrumentation-rules}

**注**: Bits AI を使用して、自然言語でインストルメンテーションルールを作成できます。[Create instrumentation rule](インストルメンテーションルールの作成) ウィンドウで、{{< ui >}}Generate with Bits{{< /ui >}}をクリックし、インストルメントするプロセスを記述します。Bits AI が対応するルールを生成します。

インストルメンテーションルールを作成するには、次の手順に従います: 

1. [Instrumentation Rules][5] ページで、{{< ui >}}New Rule{{< /ui >}}をクリックします。または、[Host Groups] ページでグループを選択し、その {{< ui >}}Rules{{< /ui >}}タブを開いて {{< ui >}}Create a new rule{{< /ui >}}をクリックします。
1. 1つ以上の条件を定義し、{{< ui >}}Block Instrumentation{{< /ui >}}または{{< ui >}}Allow Instrumentation{{< /ui >}}を選択します。[ルール条件の定義](#define-rule-conditions)のセクションを参照してください。

   {{< img src="tracing/trace_collection/instrumentation-rules-create-rule.png" alt="[Create instrumentation rule] ウィンドウ。[Language](言語) が [Python] に等しいという条件、[Allow Instrumentation](インストルメンテーションを許可) アクション、[Rule Impact Preview](ルール影響プレビュー) パネルが表示されています" style="width:100%;" >}}

1. {{< ui >}}Set host targeting{{< /ui >}}の下で、{{< ui >}}All eligible hosts{{< /ui >}}または{{< ui >}}Select host groups{{< /ui >}}を選択します。

   複数のグループを選択した場合、それらのグループは単一のルールを共有し、後でそのルールを編集すると、選択したすべてのグループのルールが更新されます。

   {{< img src="tracing/trace_collection/instrumentation-rules-host-targeting.png" alt="[Set host targeting](ホストの対象設定) ステップ。[Select host groups](ホストグループを選択) が選択され、Test という名前のホストグループが選択されています" style="width:80%;" >}}

1. ルールに名前を付け、{{< ui >}}Next{{< /ui >}}をクリックします。
1. ルールを確認します。Datadogは、ターゲットグループのルールリストの最後に新しいルールを追加します。オプションとして、{{< ui >}}Set evaluation order{{< /ui >}}の下でルールをドラッグして、各グループ内での順序を変更できます。[インストルメンテーションルールの評価方法](#how-instrumentation-rules-are-evaluated)のセクションを参照してください。

   {{< img src="tracing/trace_collection/instrumentation-rules-review-order.png" alt="ルールの確認ステップ。ルールの概要と Test ホストグループでのルールの評価順序が表示されています" style="width:100%;" >}}

1. {{< ui >}}Create Rule{{< /ui >}}をクリックします。

Datadog は Remote Configuration を通じて、50 秒以内に対象ホストへルールをデプロイします。ルールのデプロイ後、変更を有効にするために影響を受けるサービスを再起動します。[Instrumentation Rules][5] ページの {{< ui >}}Deployment Status{{< /ui >}}カードには、現在のルールを受信した対象ホストの数が表示されます。

Remote Configuration が有効になっていないホストなどに手動でルールを適用するには、ルールリストの上にある {{< ui >}}Export{{< /ui >}}をクリックして構成ファイルをエクスポートし、ホストに適用します。

#### インストルメンテーションルールの評価方法{#how-instrumentation-rules-are-evaluated}

各プロセスについて、Datadogは以下の順序でインストルメンテーションルールを評価し、最初に一致したルールを適用します。

1. プロセスのホストが属するグループのルール（グループの順序に従って上から下へ）。各グループ内では、ルールは{{< ui >}}Set evaluation order{{< /ui >}}で設定された順序で評価されます。
1. {{< ui >}}All eligible hosts{{< /ui >}}を対象とするルール。これらのルールは、ホストグループ内のホストを含む、すべての対象ホストに適用されます。

ルールが一致しない場合は、[デフォルトの動作](#set-the-default-behavior)が適用されます。

#### ルール条件の定義{#define-rule-conditions}

各ルールは 1 つ以上の条件で構成されます。ルールが適用されるには、プロセスがルールのすべての条件に一致する必要があります。条件には以下の要素が含まれます。
- {{< ui >}}Attribute{{< /ui >}}: ルールが評価するプロセスプロパティ。
- {{< ui >}}Operator{{< /ui >}}: 比較ロジック (`equals`、`not equals`、`prefix`、または `contains`)。
- {{< ui >}}Value{{< /ui >}}: プロセス名やコマンドラインフラグなど、一致させるテキストまたはパターン。

サポートされている属性は次のとおりです。
| 属性 | 説明 | 例 |
| --------- | ----------- | ------- |
| オペレーティングシステム | ホストのオペレーティングシステム。| `windows` |
| 実行可能ファイル | プロセスの実行可能ファイル名です。| `w3wp.exe` |
| 実行可能ファイルのフルパス | 実行可能ファイルのフルパスです。| `C:\Windows\System32\inetsrv\w3wp.exe` |
| 引数 | プロセスの起動に使用されるコマンドライン引数です。| `--env=production` |
| 作業ディレクトリ | プロセスの作業ディレクトリです。| `C:\inetpub\wwwroot` |
| 言語 | プロセスに対して検出されたプログラミング言語です。| `dotnet` |
| エントリポイントファイル | アプリケーションの起動に使用される特定のファイルです。 | `MyService.dll`、`app.py` |
| IIS アプリケーションプール | ワーカープロセスをホストしている IIS アプリケーションプールです。すべての IIS ワーカーは `w3wp.exe` 実行可能ファイルを共有しているため、これが IIS 上の特定の .NET アプリを対象にする最も信頼性の高い方法です。 | `DefaultAppPool`、`MyWebApp` |

#### 使用例 {#example-use-cases}

インストルメンテーションルールの適用方法を示す次の例を確認します。

{{% collapse-content title="例 1: 特定のプロセスを除くすべてのプロセスのインストルメンテーション" level="h5" %}}

デフォルトですべてのプロセスをインストルメント化します。分析用の cron ジョブや Java バッチプロセッサなど、有益な情報をもたらさずノイズだけを増やすサービスを除外するためのブロックルールを追加します。

1. デフォルトの動作を {{< ui >}}Allow everything else{{< /ui >}} に設定します。
1. それぞれが {{< ui >}}All eligible hosts{{< /ui >}} を対象とする次のルールを作成します:

   | ルール名 | 条件 | アクション |
   | --------- | --------- | ------ |
   | 分析用 cron ジョブを除外 | <code>Working Directory</code> <code>contains</code> <code>analytics-service</code> | インストルメンテーションをブロック |
   | バッチサービスを除外 | <code>Entry Point File</code> <code>contains</code> <code>batch-processor.jar</code> | インストルメンテーションをブロック |

{{% /collapse-content %}}

{{% collapse-content title="例 2: 特定の IIS アプリケーションのみのインストルメンテーション" level="h5" %}}

デフォルトですべてのインストルメンテーションをブロックします。特定の IIS アプリケーションで APM を有効にするための許可ルールを追加します。すべての IIS ワーカーは同じ <code>w3wp.exe</code> 実行可能ファイルを共有するため、対象アプリケーションの識別には {{< ui >}}IIS Application Pool{{< /ui >}} を使用します。

たとえば、チェックアウトアプリケーションとカスタマーポータルのみをインストルメント化する場合:

1. デフォルトの動作を {{< ui >}}Block everything else{{< /ui >}} に設定します。
1. それぞれが {{< ui >}}All eligible hosts{{< /ui >}} を対象とする次のルールを作成します:

   | ルール名 | 条件 | アクション |
   | --------- | --------- | ------ |
   | チェックアウト | <code>IIS Application Pool</code> <code>equals</code> <code>CheckoutPool</code> | インストルメンテーションを許可 |
   | カスタマーポータル | <code>IIS Application Pool</code> <code>equals</code> <code>CustomerPortalPool</code> | インストルメンテーションを許可 |

{{% /collapse-content %}}

{{% collapse-content title="例 3: ホストグループを使用したインストルメンテーションの段階的な展開" level="h5" %}}

デフォルトですべてのインストルメンテーションをブロックし、少数のカナリアホストでのみ許可します。結果を検証した後、グループにホストを追加するか、すべての対象ホストをターゲットにするようにルールを変更します。

1. デフォルトの動作を {{< ui >}}Block everything else{{< /ui >}} に設定します。
1. という名前のホストグループを作成し、 <code>canary</code> 最初に計測対象とするホストを追加します。
1. 以下の設定でルールを作成します。

   | 設定| 値|
   | ------- | ----- |
   | 条件| <code>Language</code> <code>equals</code> <code>java</code> |
   | アクション| インストルメンテーションを許可|
   | ホストのターゲット設定 | ホストグループを選択:<code>canary</code> |

グループ内のホスト上の Java アプリケーションのみが、 <code>canary</code> インストルメンテーションされます。その他のアプリケーションはすべてインストルメンテーションされません。

{{% /collapse-content %}}

## Agent からの Single Step APM インストルメンテーションの削除 {#remove-single-step-apm-instrumentation-from-your-agent}

ホストで .NET の SSI を無効にするには、次を実行します:

```shell
&"C:\Program Files\Datadog\Datadog Agent\bin\datadog-installer.exe" remove datadog-apm-library-dotnet
```

## トラブルシューティング {#troubleshooting}

SSI で APM を有効にする際に問題が発生した場合は、[SSI トラブルシューティングガイド][4]を参照してください。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/fleet/install-agent/latest?platform=windows
[2]: /ja/integrations/windows-service/#tags
[3]: /ja/tracing/trace_collection/library_config/
[4]: /ja/tracing/trace_collection/automatic_instrumentation/single-step-apm/troubleshooting
[5]: https://app.datadoghq.com/apm/service-setup/workload-selection
[6]: https://app.datadoghq.com/apm/instrumentation
[7]: https://app.datadoghq.com/apm/services
[8]: /ja/remote_configuration/
[9]: /ja/account_management/rbac/permissions/
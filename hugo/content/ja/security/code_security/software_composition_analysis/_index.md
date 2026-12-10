---
aliases:
- /ja/security/application_security/software_composition_analysis/setup/
- /ja/security/application_security/software_composition_analysis/
- /ja/code_analysis/software_composition_analysis/
- /ja/security/application_security/vulnerability_management/
disable_toc: false
further_reading:
- link: /security/code_security/software_composition_analysis/setup_static/
  tag: ドキュメント
  text: Static SCA のセットアップ
- link: /security/code_security/software_composition_analysis/setup_runtime/
  tag: ドキュメント
  text: Runtime SCA のセットアップ
- link: /security/code_security/software_composition_analysis/library_inventory
  tag: ドキュメント
  text: ライブラリインベントリ
- link: /security/code_security/software_composition_analysis/cve_explorer
  tag: ドキュメント
  text: CVE Explorer
- link: /security/code_security/runtime_context/
  tag: ドキュメント
  text: 実行時のコンテキストを使用して検出結果に優先順位を付ける
- link: /pr_gates/
  tag: ドキュメント
  text: PR ゲート
- link: https://www.datadoghq.com/blog/code-security-secret-scanning
  tag: ブログ
  text: Datadog Secret Scanning で漏洩した認証情報を検出し、ブロックする
- link: https://www.datadoghq.com/blog/smart-vulnerability-remediation/
  tag: ブログ
  text: Datadog を活用して、よりスマートな脆弱性修復アプローチを採用する
- link: https://www.datadoghq.com/blog/remediate-faster-code-security
  tag: ブログ
  text: Datadog Software Composition Analysis で、推移的な依存関係に起因する脆弱性をより迅速に修復する
- link: https://www.datadoghq.com/blog/devsecops-2026-study-learnings
  tag: ブログ
  text: 2026 年版 State of DevSecOps 調査から得られた重要な知見
- link: https://www.datadoghq.com/blog/secure-your-github-ecosystem/
  tag: ブログ
  text: 'CI/CD セキュリティ: GitHub エコシステムを保護する方法'
title: Software Composition Analysis
---
## 概要 {#overview}

Software Composition Analysis (SCA) は、リポジトリと実行中のサービスの両方でオープンソースライブラリを検出し、開発から本番環境に至るまで、ライブラリの脆弱性とライセンス管理の包括的な可視性を提供します。

Software Composition Analysis を使用することで、組織は以下のメリットを得られます。
- オープンソースライブラリに影響を与える、新たな脆弱性および既知の脆弱性の特定
- 実行時の脆弱性検出に基づく、リスクベースの優先順位付けと修復
- OpenSSF 標準に基づく、悪意のあるパッケージ、サポート終了ライブラリ、およびライブラリのリスクの特定
- 検出されたライブラリのソフトウェア部品表 (SBOM) を CycloneDX 1.6 または SPDX 2.3 形式でエクスポート

## 仕組み {#how-it-works}

SCA は、2 つの補完的な検出モードをサポートしています。
- **静的検出**は、依存関係ファイル (ロックファイルおよびマニフェスト) を分析してリポジトリをスキャンします。デフォルトでは、有効化されたリポジトリ内でサポートされている依存関係マニフェストまたはロックファイルがコミットによって更新されたときにスキャンが実行されます。SCA は CI/CD パイプラインで実行することもできます (CI ジョブは `push` イベントでサポートされています)。開始するには、[Static SCA のセットアップ][1] を参照します。
- **ランタイム検出**は、Datadog APM のインストルメンテーションを使用して、実行時にサービスによってロードおよび使用されるライブラリを特定します。開始するには、[Runtime SCA のセットアップ][2] を参照します。

Datadog が新しいアドバイザリを取り込むと、そのアドバイザリが最後に把握されたライブラリインベントリと照合され、リポジトリを再スキャンしていなくても [Vulnerabilities Explorer](脆弱性エクスプローラー) に表示されます。[Repositories Explorer](リポジトリエクスプローラー) はコミット単位でスキャン実行時に判明していた内容を反映するため、Datadog がアドバイザリを取り込む前に実行されたスキャンでは、そのコミットの [Repositories Explorer] に新しく公開されたアドバイザリは表示されません。詳細については、[SCA ビューの理解](#understanding-sca-views)を参照します。

## コンポーネントタイプ別の検出カバレッジ {#detection-coverage-by-component-type}

静的検出とランタイム検出は、アプリケーションの異なる部分を分析します。各検出モードが何をカバーしているかを把握することで、セットアップを選択し、脆弱性がスタックに影響を及ぼした際にどこを確認すべきかを知ることができます。

| コンポーネント | Static SCA | Runtime SCA |
|---|---|---|
| オープンソースライブラリ | サポートされているロックファイルまたはマニフェストに記載されている場合に検出されます。| サービスがライブラリをロードしたときに検出されます。|
| Go および .NET ランタイム | 検出されます。| 検出されます。|
| PHP インタプリタや JVM などの他の言語ランタイム | 検出されません。| 検出されません。|
| オペレーティングシステムのパッケージおよびスタンドアロンバイナリ | 検出されません。| 検出されません。|

オペレーティングシステムのパッケージ、コンテナイメージ、およびオペレーティングシステムのパッケージマネージャーを通じてインストールされた言語ランタイムの脆弱性を検出するには、[Cloud Security Vulnerabilities][35] を使用します。Cloud Security Vulnerabilities は [公式のオペレーティングシステムベンダーパッケージのみ][38] をサポートしているため、ソースからコンパイルされた言語ランタイムは検出されません。

## 脆弱性インテリジェンス {#vulnerability-intelligence}

SCA の検出結果の背後にある脆弱性データによって、Datadog がどの脆弱性を検出するか、新しい脆弱性がどの程度の速さで表示されるか、どの検出結果を優先すべきかが決まります。

### 脆弱性ソース {#vulnerability-sources}

Datadogの脆弱性データベースの背後にあるソースの範囲によって、SCAが検出できる脆弱性と、新しく公開された脆弱性が検出結果に表示されるまでの時間が決まります。

Datadog SCAは、複数の公開ソースおよび非公開ソースから情報を収集し、厳選された独自のデータベースを構築しています。これらのソースには、[National Vulnerability Database (NVD)][21]、[GitHub Advisory Database][22]、[osv.dev][23]、[PyPA's Advisory Database][24] や [Global Security Database][25] などのエコシステム固有のアドバイザリ、[Datadog GuardDog][26]、および Datadog Security Research が含まれます。

Datadogはこれらのソースを使用して、サポートされているエコシステム全体で、既知の脆弱性、悪意のあるパッケージ、および新たなサプライチェーンの脅威を特定します。新しい脆弱性が公開されてからDatadogに表示されるまでの時間は最大1時間で、新たな脆弱性は通常数分以内にDatadogに表示されます。悪意のあるパッケージは6時間以内にDatadogで報告されます。

### 公開エクスプロイトソース {#public-exploit-sources}

Datadog は、CISA (Known Exploited Vulnerabilities Catalog)、Exploit-DB、NIST (National Vulnerability Database)、GitHub (公開エクスプロイトへの参照)、VulnCheck など、複数の公開ソースからデータを集約することで、脆弱性に既知の公開エクスプロイトが存在するかどうかを特定します。

Datadogがこれらのソースのいずれかから脆弱性の公開エクスプロイトを特定すると、その検出結果にフラグを立て、優先的な修正を支援します。

### 新たな脆弱性 {#emerging-vulnerabilities}

新たな脆弱性とは、セキュリティチームによる迅速な対応が必要な、深刻度が高く広く議論されている脆弱性のことです。Datadog Security Researchは、新たな脆弱性を追跡し、影響を受ける検出結果にフラグを立てるため、次回のスキャンを待たずに脆弱性への曝露を特定し、優先順位を付けることができます。

Datadog Security Researchは、[新たな脆弱性の基準][36]に基づいて、脆弱性を「新たな脆弱性」として分類します。新たな脆弱性ごとに、Datadogは以下を行います。

- [Security Research Feed][37]に、分析、利用者の環境内で該当する項目、および修復ガイダンスを含む記事を公開します。
- 一致するSCA検出結果に「新たな脆弱性」としてフラグを立てます。[Vulnerabilities Explorer] では、{{< ui >}}Emerging Vulnerability{{< /ui >}} ファセットでこれらの検出結果をフィルタリングできます。
- 新たな脆弱性がリポジトリやサービスに影響を与える場合、{{< ui >}}Vulnerabilities{{< /ui >}}タブにバナーを表示します。

脆弱性は、Datadogがフラグを立ててから2週間、「新たな脆弱性」として分類されたままになります。

新たな脆弱性の影響を受けているかどうかを確認するには、Security Research Feed で脆弱性の記事を開くか、[CVE Explorer][27] でその CVE を検索します。

## 主な機能 {#key-capabilities}

### 脆弱性の確認と優先順位付け {#review-and-prioritize-vulnerabilities}

[Vulnerabilities Explorer][11] は、SCA によって検出されたライブラリの脆弱性を、他の Code Security 機能 (SAST、IAST、Secrets Scanning、IaC) によって検出された脆弱性と併せて、脆弱性中心のビューで提供します。エクスプローラー内のすべての脆弱性は、スキャンされたリポジトリのデフォルトブランチの最新コミットで検出されたか、実行中のサービスに影響を与えているかのいずれかです。

#### Datadog Severity Score {#datadog-severity-score}

<!-- The Documentation link in the Severity Breakdown of the product targets #datadog-severity-score through the /security/application_security/vulnerability_management/ alias. Don't rename this heading without updating the product link. -->

**Datadog Severity Score** は、環境内で最も重要な脆弱性に集中するのに役立ちます。CVSS (共通脆弱性評価システム) の基本スコアがデフォルトです。Datadog は、脆弱性とその影響を受けるサービスに関するリスク要因に基づいてスコアを調整します。多くの場合、公開されているエクスプロイトが存在しない場合など、調整によってスコアは下がります。しかし、影響を受けるサービスが機密データにアクセスできる場合や特権アクセス権を持つ場合、調整によってスコアは上がります。

| リスク要因 | 評価方法 | スコアへの影響 |
| --- | --- | --- |
| ベーススコア | CVSS 3 または CVSS 4 による、脆弱性について公開された CVSS スコア。 | Datadog Severity Score の基準点。|
| 到達可能 | リポジトリレベルで静的に検出された、コードが脆弱な関数を使用しているかどうか。| 到達可能なコードはスコアを変更しません。{{< ui >}}Not Reachable{{< /ui >}} スコアを下げます。|
| 本番環境のサービス | 脆弱性の影響を受けるサービスが本番環境で実行されているかどうか。| {{< ui >}}Service Not In Production{{< /ui >}} スコアを下げます。|
| 攻撃を受けたかどうか | 脆弱性の影響を受けるサービスが、過去15日間に攻撃を受けたかどうか。| {{< ui >}}Not Exposed to Attacks{{< /ui >}}スコアを下げます。|
| 公開エクスプロイトの有無 | 脆弱性に対する公開エクスプロイトが存在するかどうか。詳細については、[Public exploit sources](#public-exploit-sources)セクションを参照してください。| {{< ui >}}Exploit Not Available{{< /ui >}}スコアを下げます。|
| | 脆弱性の EPSS (悪用予測スコアリングシステム) スコアが、悪用される可能性が高いことを示しているかどうか。| {{< ui >}}Low Exploitation Risk{{< /ui >}}スコアを下げます。|
| 機密データ | 脆弱性の影響を受けるサービスが、機密データにアクセスできるインフラストラクチャ上で実行されているかどうか。| スコアを上げます。|
| 特権アクセス | 脆弱性の影響を受けるサービスが、昇格された権限で実行されているか、または特権ロールを引き受けることができるかどうか。| スコアを上げます。|

{{< ui >}}Publicly Accessible{{< /ui >}}ランタイムリスクはフィルターとして利用できますが、スコアは変更されません。

SCA (ソフトウェア構成解析) がリポジトリ内で検出した脆弱性は、そのリポジトリにマッピングされたサービスからランタイムリスクを継承します。マッピングの詳細については、[検出結果がサービスにマッピングされる仕組み][39]を参照します。Code Security 製品全体でのランタイムリスクの仕組みについては、[ランタイムコンテキストを使用した検出結果の優先順位付け][40]を参照します。

Vulnerabilities Explorerの{{< ui >}}Severity{{< /ui >}}列では、スコアの横にある矢印が、そのスコアがベーススコアと異なることを示しています。下向きの矢印は{{< ui >}}Severity Lowered{{< /ui >}}を意味し、上向きの矢印は{{< ui >}}Severity Increased{{< /ui >}}を意味します。矢印にカーソルを合わせると、ベース重大度と調整後の重大度を確認できます。

どのリスク要因が脆弱性のスコアを変更したかを確認するには、サイドパネルの {{< ui >}}Severity Breakdown{{< /ui >}} セクションを開きます。このセクションには、Vulnerabilities Explorer でフィルターに一致する最も重大度の高い脆弱性インスタンスに対して、Datadog がどのようにスコアを計算したかが表示されます。フィルターを変更すると、内訳が変わる場合があります。内訳には以下が含まれます: 

- ベーススコア
- {{< ui >}}Lowering score{{< /ui >}}、{{< ui >}}No change to score{{< /ui >}}、または{{< ui >}}Raising score{{< /ui >}}とラベル付けされた各リスク要因のカード
- 最終的なDatadog Severity Score

単一リポジトリの内訳を確認するには、{{< ui >}}Repositories{{< /ui >}} セクションのリポジトリ行を展開します。

#### 脆弱性の詳細を表示{#view-vulnerability-details}

Vulnerabilities Explorer で脆弱性をクリックすると、サイドパネルが開きます。

##### リポジトリ{#repositories}

{{< ui >}}Repositories{{< /ui >}} セクションには、Static SCA がライブラリの脆弱性を検出したファイルとリポジトリが一覧表示されます。各検出結果について、関連するサービスとチーム、検出結果のステータス、トリアージアクションが表示されます。行を展開すると、重大度の内訳と、利用可能な場合は到達可能な場所を確認できます。

##### 影響を受けるサービス{#impacted-services}

{{< ui >}}Impacted services{{< /ui >}} セクションには、Runtime SCA がライブラリの脆弱性を検出したサービスが一覧表示されます。各サービスについて、環境、依存関係の詳細、到達可能性、関連するチーム、検出結果のステータス、および Datadog が最後に検出した日時が表示されます。

##### 影響を受けるインフラストラクチャ{#impacted-infrastructure}

Runtime SCA が影響を受けるサービスを検出すると、{{< ui >}}Impacted Infrastructure{{< /ui >}} セクションに、影響を受けるライブラリバージョンが実行されているホストが一覧表示されます。また、関連するサービス、環境、および最後にデプロイした日時も表示されます。

影響を受けるインフラストラクチャを調査するには: 

1. 影響を受けるホスト、サービス、環境、および最後にデプロイした日時を確認します。
1. {{< ui >}}View Host{{< /ui >}}を選択してホストを調査します。
1. {{< ui >}}View Vulnerabilities in Cloud Security{{< /ui >}}を選択して、ホストの未解決の脆弱性を確認します。

### リポジトリ別に検出結果を表示{#view-findings-by-repository}

[Repositories Explorer][12] は、静的アプリケーションセキュリティテスト (SAST)、ソフトウェア構成解析 (SCA)、Secrets Scanning、Infrastructure as Code (IaC) のすべてのスキャン結果をリポジトリ中心のビューで提供します。リポジトリをクリックして、選択したブランチとコミットに絞り込んだ SCA の {{< ui >}}Library Vulnerabilities{{< /ui >}} および {{< ui >}}Library Catalog{{< /ui >}} の結果を分析します。
* {{< ui >}}Library Vulnerabilities{{< /ui >}} タブには、Datadog SCA によって検出された脆弱なライブラリバージョンが含まれています。
* {{< ui >}}Library Catalog{{< /ui >}} タブには、Datadog SCA によって検出されたすべてのライブラリ (脆弱性の有無にかかわらず) が含まれています。

検出された脆弱性を修復するための推奨手順は、SCA の各脆弱性のサイドパネルで確認できます。ライブラリを最も安全な (脆弱性のない) バージョンにアップグレードする手順と、最も近いバージョンにアップグレードする手順が提供されています。

結果をフィルタリングするには、リストの左側にあるファセットまたは上部の検索バーを使用します。結果は、サービスまたはチームのファセットでフィルタリングできます。結果が Datadog のサービスやチームとどのようにリンクされるかについては、[検出結果を Datadog のサービスやチームにリンクする][18]を参照します。

各行は、ライブラリとバージョンの固有の組み合わせを表しています。各組み合わせは、ページ上部のフィルターで選択された特定のコミットおよびブランチに関連付けられています (デフォルトでは、選択したリポジトリのデフォルトブランチの最新のコミット)。

脆弱性のあるライブラリをクリックすると、修復手順に関する情報が含まれるサイドパネルが開きます。

<!-- {{< img src="code_security/software_composition_analysis/sca-violation.png" alt="SCA 違反のサイドパネル" style="width:80%;">}} -->

### 修復{#remediation}

Datadog SCA は、コーディングエージェントおよび [Bits Code][31] を使用して、脆弱なライブラリの修正を適用することをサポートしています。[Bits Code Automation][32] を使用して、脆弱性が発見された際やスケジュールに基づいて、脆弱性の修正を自動的に生成することもできます。

<div class="alert alert-info">Bits Code での SCA の修復には、ライブラリのアップグレードを適用するためにインターネットアクセスが必要です。インターネットアクセスの設定については、<a href="/bits_ai/bits_code/setup/#configure-internet-access">インターネットアクセスの設定</a>を参照してください。</div>

脆弱性を表示して修復するには: 

1. Datadog で [{{< ui >}}Security{{< /ui >}} > {{< ui >}}Code Security{{< /ui >}} > {{< ui >}}Vulnerabilities{{< /ui >}}][11] に移動し、{{< ui >}}Libraries (SCA){{< /ui >}} を選択します。
2. 脆弱性を選択して、検出結果と影響を受けるライブラリの詳細が記載されたサイドパネルを開きます。
3. {{< ui >}}Next Steps{{< /ui >}} > {{< ui >}}Remediation{{< /ui >}} セクションで、{{< ui >}}Remediate with AI{{< /ui >}} をクリックします。
4. Bits Code または別のコーディングエージェントを選択します。Bits Code では、以下から選択できます。
   - [{{< ui >}}Single fix{{< /ui >}}](#single-fix): この脆弱なライブラリの修正を生成します
     - 修正がすでに生成されている場合は、{{< ui >}}View fix and create PR{{< /ui >}} を選択して既存の [修復セッション](#remediation-session-details)を表示します。
   - [{{< ui >}}Create automation{{< /ui >}}](#create-automation): [Bits Code 自動化][32]を作成できるポップアップモーダルを開きます

#### [Single fix](個別の修正){#single-fix}

[**Single fix**] を使用して Bits Code セッションを開き、この脆弱性を修正します。提案された差分を確認し、追加の質問を行い、パッチを編集し、プルリクエストを作成してソースコードリポジトリに修正を適用できます。

すべてのBits Codeセッションは、{{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Bits Code{{< /ui >}} > [{{< ui >}}Sessions{{< /ui >}}][33]で表示できます。

#### [Create automation](自動化を作成){#create-automation}

[**Create automation**] を使用して [Bits Code 自動化][32]を作成し、SCA(ソフトウェア構成分析)の脆弱性に対する修正を、検出時またはスケジュールに従って自動的に生成します。

このオプションを選択すると、{{< ui >}}Remediate SCA vulnerabilities{{< /ui >}} アクションが事前入力された {{< ui >}}Automate with Bits{{< /ui >}} モーダルが開きます。トリガーと出力を指定するなどしてフォームに入力し、{{< ui >}}Create Automation{{< /ui >}} をクリックします。アクション、トリガー、出力の詳細については、[自動化][32]を参照してください。

すべての Bits Code 自動化は、{{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Bits Code{{< /ui >}} > [{{< ui >}}Automations{{< /ui >}}][34] で表示できます。

#### 修復セッションの詳細{#remediation-session-details}

各 Bits Code セッションには AI(人工知能)が生成した修正のライフサイクルが表示されるため、マージ前に変更を確認して検証できます。以下が含まれます: 

- 元のセキュリティ上の検出結果と提案されたコード変更
- Bits Code が修正を生成した方法と理由の説明
- パッチを安全にデプロイできるか検証するための CI(継続的インテグレーション)結果(有効な場合)
- 修正を調整するか、{{< ui >}}Create PR{{< /ui >}} を使用して変更をソースコードリポジトリに適用するためのオプション

[**Sessions**](セッション)[33] ですべての修復セッションを表示することもできます。

#### [Fix with Cursor](Cursor で修正){#fix-with-cursor}
Bits Code の代わりに、Cursor などの AI コーディングエージェントを使用して修正を生成できます。

1. {{< ui >}}Remediate with AI{{< /ui >}} ダイアログで、{{< ui >}}Coding agent{{< /ui >}} タブを選択します。
2. {{< ui >}}Generate your fix directly from Claude Code, Codex, or Cursor{{< /ui >}} の下で、{{< ui >}}Fix with Cursor{{< /ui >}} の横にある {{< ui >}}Open{{< /ui >}} をクリックします。Datadog は、脆弱性への対処に推奨されるライブラリのアップグレードを含む専用のプロンプトとともに、Cursor を開きます。

別のエージェントを使用するには、{{< ui >}}Copy fix prompt{{< /ui >}} の横にある {{< ui >}}Copy{{< /ui >}} をクリックし、選択したエージェントにプロンプトを貼り付けます。

このフローは、脆弱性のサイドパネルにある {{< ui >}}Remediation{{< /ui >}} セクション、または {{< ui >}}Repositories{{< /ui >}} テーブルから開始できます。表の各行は、脆弱なライブラリを含むリポジトリまたはファイルを表しています。

Cursor のディープリンクを処理するには、[VS Code および Cursor 用 Datadog 拡張機能](/ide_plugins/vscode/?tab=cursor)をインストールします。

{{< img src="code_security/software_composition_analysis/fix-with-cursor.png" alt="[Fix with Cursor] と [Copy fix prompt](修正プロンプトをコピー) のオプションが表示され、[Coding agent](コーディングエージェント) タブが選択された [Remediate with AI](AI で修復) ダイアログ" style="width:100%;" >}}

### PR Gates によるリスクのある変更の自動ブロック{#automatically-block-risky-changes-with-pr-gates}

[PR Gates][16] を使用して、変更がマージされる前にオープンソースライブラリのセキュリティ基準を適用します。Datadog は、各プルリクエストで導入された依存関係をスキャンし、設定された重大度しきい値を超える脆弱性やライセンス違反を特定して、GitHub または Azure DevOps に合格または不合格のステータスを報告します。

PR Gates は、以下の項目に基づいてブロックするように設定できます。
- **セキュリティ脆弱性**: 設定された重大度しきい値を超える既知の CVE(共通脆弱性識別子)があるライブラリ。
- **ライセンス違反**: 組織のポリシーに準拠しないライセンスを使用しているライブラリ。

PR Gates は、開発者がその PR で新たな違反を導入した場合にのみ、PR チェックを失敗としてマークします。PR ブランチの作成前からコードベースに存在していた違反によって、チェックが失敗することはありません。デフォルトでは、失敗したチェックは情報提供のみでマージをブロックしません。ただし、GitHub または Azure DevOps でブロックするように設定すると、重大な問題が検出された場合にマージを防止できます。設定手順については、[Set up PR Gate Rules][17] を参照します。

### ライブラリインベントリの管理{#manage-your-library-inventory}

[Library Inventory][8] を使用すると、コードベース全体で検出されたサードパーティライブラリを把握できます。Datadogは、以下の情報源からこの情報を収集します。

* **静的 SCA**(リポジトリ内で参照されているすべてのライブラリを特定)、および
* **ランタイム SCA** は、実行時にサービスによって実際に読み込まれ、使用されるライブラリを検出します。

Library Inventory を使用して、利用している依存関係、その使用箇所、既知の脆弱性やライセンスリスクの有無を把握します。

インベントリの生成方法、静的データとランタイムデータの違い、およびライブラリの詳細(使用状況、脆弱性、ライセンス、バージョン、OpenSSF スコア)の読み方については、[Library Inventory][14] を参照します。

### ソフトウェア部品表のエクスポート{#export-a-software-bill-of-materials}

[Library Inventory][8] からサードパーティライブラリの SBOM(ソフトウェア部品表)を直接エクスポートします。エクスポートされた SBOM には、静的(Static SCA を使用)および実行時(Runtime SCA を使用)に検出されたライブラリが含まれ、ソフトウェアサプライチェーンの包括的な全体像を 1 か所で把握できます。

Datadog は、以下の SBOM 形式をサポートしています。

- **CycloneDX 1.6**
- **SPDX 2.3**

エクスポートされた SBOM を使用して、依存関係データを下流の利用者と共有し、コンプライアンスや規制要件を満たし、他のサプライチェーンツールに取り込むことができます。

SBOM の生成およびダウンロード方法については、[Library Inventory][29] を参照します。

### CVE カタログ全体の探索{#explore-the-full-cve-catalog}

[CVE Explorer][15] を使用して、環境に影響しないものも含め、Datadog が追跡するすべての CVE とセキュリティアドバイザリを検索できます。これにより、新たに公開された脆弱性が検出結果に表示される前に、その脆弱性による影響を受ける可能性を評価できます。

スキャン済みのリポジトリやサービスで検出されたパッケージに影響する CVE には、Datadog が自動的に [Impacted](影響あり) ステータスを付けます。スキャンされていないアセットには、[Impacted] ステータスは表示されません。

各 CVE について、重大度スコア、エクスプロイトの有無、EPSS スコア、CISA KEV ステータス、影響を受けるパッケージ、修正バージョンを確認できます。詳細については、[CVE Explorer][27] を参照します。

### 検出結果からチケットを作成する {#create-tickets-from-findings}

任意の検出結果から直接JiraまたはServiceNowで双方向チケットを作成し、既存のワークフローで問題を追跡および修正できます。チケットのステータスは、Datadogとチケット管理ツール間で同期されたままになります。詳細については、[チケット管理ツールとの連携][19]を参照してください。

<div class="alert alert-info">チケット作成は、リポジトリで検出されたライブラリの脆弱性に関する検出結果 (Static SCA) に対してのみ利用できます。実行中のサービスでのみ検出された検出結果については、チケットを作成できません。</div>

### 検出結果のミュート {#mute-findings}

検出結果を抑制するには、検出結果詳細パネルで {{< ui >}}Mute{{< /ui >}} をクリックします。これによりワークフローが開き、タグの値（例: `repository`）に基づいてコンテキストに応じたフィルタリングを行うための[自動化ルールを作成][20]できます。検出結果をミュートすると、その結果は非表示になり、レポートから除外されます。

<div class="alert alert-info">ミュートは、リポジトリで検出されたライブラリの脆弱性に関する検出結果 (Static SCA) に対してのみ利用できます。実行中のサービスでのみ検出された検出結果はミュートできません。</div>

ミュートされた検出結果を復元するには、詳細パネルで {{< ui >}}Unmute{{< /ui >}} をクリックします。[脆弱性エクスプローラー][11]で {{< ui >}}Status{{< /ui >}} フィルターを使用して、ミュートされた検出結果を確認することもできます。

### APMにおけるライブラリの脆弱性コンテキスト {#library-vulnerability-context-in-apm}

SCAは、現在の脆弱性アドバイザリと一致するライブラリにフラグを立てることで、アプリケーションパフォーマンスモニタリング（APM）がすでに収集している情報を強化します。潜在的に脆弱なサービスは、[APMカタログ][10]のセキュリティビューで直接強調表示されます。

## SCA の各ビュー {#understanding-sca-views}

リポジトリエクスプローラーと脆弱性エクスプローラーは、互いに補完し合う一方で、それぞれ異なる目的を持っています。

リポジトリエクスプローラーには、スキャン時に検出されたライブラリと脆弱性のスナップショットが表示されます。これは、特定のコミット時にどのライブラリがリポジトリに存在していたか、およびスキャン時に判明していた脆弱性を示します。このビューは、スキャンの実行後に新しいアドバイザリが公開されても、遡及的に更新されることはありません。

脆弱性エクスプローラーは、最新のアドバイザリデータベースと継続的に照合されるライブビューを提供します。リポジトリスキャンの後に新しい脆弱性アドバイザリが公開された場合、リポジトリが再スキャンされていない場合や、前回のスキャンが古いコミットで行われた場合でも、そのアドバイザリは自動的に脆弱性エクスプローラーに表示されます。これにより、脆弱性への曝露状況が常に最新の状態に保たれます。

<div class="alert alert-info"><b>例</b>: 午前 10:00 にスキャンが実行され、リポジトリ内のライブラリに関する CVE アドバイザリが午後 4:00 に公開された場合、そのコミットの Repositories Explorer には CVE は表示されませんが、Vulnerabilities Explorer には、Datadog のデータベースでアドバイザリが利用可能になり次第、反映されます。</div>

### 遡及的なアドバイザリ照合 {#retroactive-advisory-matching}

Datadogは、新しく公開されたアドバイザリと、過去のスキャンから保存されたライブラリインベントリを継続的に照合します。これにより、元のRepositories Explorerのスナップショットを変更することなく、Vulnerabilities Explorerの脆弱性レコードが更新されます。つまり、次のとおりです:

- 新しく公開されたCVEをVulnerabilities Explorerに表示させるために、新しいスキャンをトリガーする必要はありません。
- Vulnerabilities Explorerは、古いコミットであっても、最後に確認されたライブラリインベントリに基づいて最新のリスクを反映します。
- Repositories Explorerは、スキャン時点で判明していた内容を示す固定の記録であり、新しいアドバイザリが公開されても更新されません。

### 脆弱性のライフサイクル {#vulnerability-lifecycle}

Datadogは、SCAの脆弱性がどこで検出されたかに応じて、異なる方法で追跡します。**Static SCA** の検出結果は **リポジトリ**の範囲に限定され、リポジトリスキャンに基づいています。**Runtime SCA** の検出結果は **サービス**の範囲に限定され、実行中のサービスによって読み込まれ、使用されているライブラリに基づいています。

Datadogが関連する範囲内で脆弱なライブラリを検出すると、脆弱性がオープンされます。Datadogがその製品のライフサイクルルールに従って脆弱性を検出しなくなると、脆弱性がクローズされます。

| 製品 | 範囲 | シナリオ | 脆弱性がオープンされるタイミング | 脆弱性がクローズされるタイミング |
|---|---|---|---|---|
| Static SCA | リポジトリ | リポジトリスキャン | Datadog がスキャン対象のリポジトリ内で脆弱なライブラリを検出したとき。| 最新のスキャン済みコミットでは脆弱性は検出されませんでした。|
| Runtime SCA | サービス | 長時間実行されるサービス | Datadog が実行中のサービス内で脆弱なライブラリを検出したとき。| 1日経過後、脆弱性が再度検出されず、かつ脆弱性が検出されたすべての環境でサービスが実行されている場合。|
| Runtime SCA | サービス | サービスのライフサイクルの後半に読み込まれるライブラリ | Datadog が実行中のサービス内で脆弱なライブラリを検出したとき。| 5日間経過後、その期間中に脆弱性が再度検出されなかった場合。|
| Runtime SCA | サービス | 短期間だけ実行されるサービスまたはジョブ | Datadog が実行中のサービス内で脆弱なライブラリを検出したとき。| 5日間経過後、その期間中に脆弱性が再度検出されなかった場合。|

## SCA の言語サポート {#sca-language-support}

Software Composition Analysis (SCA)は、以下の言語をサポートしています。

{{< card-grid image_width="80" >}}
  {{< image-card href="/security/code_security/software_composition_analysis/setup_static/?tab=github" src="integrations_logos/python_avatar.svg" alt="python" image_width="50" >}}
  {{< image-card href="/security/code_security/software_composition_analysis/setup_static/?tab=github" src="integrations_logos/javascript_large.png" alt="javascript" image_width="50" >}}
  {{< image-card href="/security/code_security/software_composition_analysis/setup_static/?tab=github" src="integrations_logos/java_avatar.svg" alt="java" image_width="50" >}}
  {{< image-card href="/security/code_security/software_composition_analysis/setup_static/?tab=github" src="integrations_logos/golang-avatar.png" alt="go" image_width="60" >}}
  {{< image-card href="/security/code_security/software_composition_analysis/setup_static/?tab=github" src="integrations_logos/ruby_avatar.svg" alt="ruby" image_width="50" >}}
  {{< image-card href="/security/code_security/software_composition_analysis/setup_static/?tab=github" src="integrations_logos/php_opcache.png" alt="php" >}}
  {{< image-card href="/security/code_security/software_composition_analysis/setup_static/?tab=github" src="integrations_logos/rust.png" alt="rust" >}}
  {{< image-card href="/security/code_security/software_composition_analysis/setup_static/?tab=github" src="integrations_logos/cpp.png" alt="c++" image_width="60" >}}
  {{< image-card href="/security/code_security/software_composition_analysis/setup_static/?tab=github" src="integrations_logos/dart.svg" alt="dart" image_width="50" >}}
  {{< image-card href="/security/code_security/software_composition_analysis/setup_static/?tab=github" src="integrations_logos/swift_avatar.svg" alt="swift" image_width="50" >}}
{{< /card-grid >}}

## 設定のカスタマイズ {#customize-your-configuration}

Datadog または `code-security.datadog.yaml` ファイルで `ignore-paths` を設定すると、Static SCA の分析からパスを除外できます。SCA設定の完全なリファレンスについては、[Software Composition Analysis (SCA) Configuration][30]を参照してください。設定の場所、優先順位、マージに関する情報については、[Code Security Configuration Reference][28]を参照してください。

## 次のステップ {#next-steps}

1. [Static SCA のセットアップ][1]を行い、リポジトリをスキャンします。
2. [Runtime SCA のセットアップ][2]を行い、実行中のサービスによって読み込まれたライブラリを検出します。
3. [Vulnerabilities Explorer][11] で検出結果を確認し、トリアージします。
4. [PR Gates][16]を設定して、リスクのある変更がマージされる前にブロックします。
5. [CVE Explorer][15]を使用して、新しく公開された脆弱性への曝露を事前に評価します。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: /ja/security/code_security/software_composition_analysis/setup_static/
[2]: /ja/security/code_security/software_composition_analysis/setup_runtime/
[3]: https://app.datadoghq.com/security/appsec/vm
[8]: https://app.datadoghq.com/security/appsec/inventory/libraries
[9]: /ja/account_management/rbac/permissions/#integrations
[10]: https://app.datadoghq.com/services?lens=Security
[11]: https://app.datadoghq.com/security/appsec/vm/library
[12]: https://app.datadoghq.com/ci/code-analysis
[13]: /ja/security/code_security/software_composition_analysis/setup_static/#upload-third-party-sbom-to-datadog
[14]: /ja/security/code_security/software_composition_analysis/library_inventory
[15]: https://app.datadoghq.com/security/code-security/detection-coverage/advisories
[16]: /ja/pr_gates/
[17]: /ja/pr_gates/setup
[18]: /ja/security/code_security/software_composition_analysis/setup_static/?tab=github#link-findings-to-datadog-services-and-teams
[19]: /ja/security/ticketing_integrations
[20]: /ja/security/automation_pipelines/mute
[21]: https://nvd.nist.gov/
[22]: https://docs.github.com/en/code-security/concepts/vulnerability-reporting-and-management/about-the-github-advisory-database
[23]: https://google.github.io/osv.dev/data/
[24]: https://github.com/pypa/advisory-database
[25]: https://github.com/cloudsecurityalliance/gsd-database
[26]: https://github.com/DataDog/guarddog
[27]: /ja/security/code_security/software_composition_analysis/cve_explorer/
[28]: /ja/security/code_security/guides/configuration/
[29]: /ja/security/code_security/software_composition_analysis/library_inventory/#export-a-software-bill-of-materials-sbom
[30]: /ja/security/code_security/software_composition_analysis/configuration/
[31]: /ja/bits_ai/bits_code
[32]: /ja/bits_ai/bits_code/automations
[33]: https://app.datadoghq.com/code
[34]: https://app.datadoghq.com/code/automations
[35]: /ja/security/cloud_security_management/vulnerabilities/
[36]: /ja/security/research_feed/#criteria-for-emerging-vulnerabilities
[37]: /ja/security/research_feed/
[38]: /ja/security/cloud_security_management/vulnerabilities/hosts_containers_compatibility/
[39]: /ja/security/code_security/runtime_context/#how-findings-are-mapped-to-services
[40]: /ja/security/code_security/runtime_context/
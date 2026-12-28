---
description: Static Code Analysis、Software Composition Analysis、Secret Scanning、IaC
  Security の検出結果が対応するサービスと、それらのサービスが抱える実行時リスクを確認します。
further_reading:
- link: /security/code_security/static_analysis/setup/#link-findings-to-datadog-services-and-teams
  tag: ドキュメント
  text: 検出結果と Datadog のサービスおよびチームの関連付け
- link: /software_catalog/
  tag: ドキュメント
  text: Software Catalog
- link: /integrations/guide/source-code-integration/
  tag: ドキュメント
  text: Datadog Source Code Integration
- link: /security/security_inbox/
  tag: ドキュメント
  text: Security Inbox
title: 実行時コンテキストによる検出結果の優先順位付け
---
静的スキャンは、テストコードや本番環境で実行されないモジュールを含め、リポジトリ内のあらゆる場所の問題を報告します。実行時コンテキストは各検出結果が対応するサービスと、そのサービスが抱える実行時リスクを表示するため、本番環境で公開されているサービス内の検出結果から優先的に修正できます。

実行時コンテキストは、以下で利用できます: 

- [Static Code Analysis (SAST)][1]
- [Software Composition Analysis (SCA)][2]
- [Secret Scanning][3]
- [Infrastructure as Code (IaC) Security][4]

## 実行時コンテキストの仕組み {#how-runtime-context-works}

実行時コンテキストは、各検出結果が対応するサービスから得られます。4つの製品すべてにおけるリポジトリスキャンの検出結果は、1つのサービスマッピングを共有します。実行時 SCA の検出結果は実行中のサービスで検出されるため、そのサービスに直接マッピングされます。詳細については、[検出結果がサービスにマッピングされる仕組み](#how-findings-are-mapped-to-services)のセクションを参照してください。

- **1 つのサービスにマッピングされた検出結果**: 各検出結果には、そのサービスの実行時リスクが適用されます。
- **複数のサービスにマッピングされた検出結果**: マッピングされたサービスのいずれかに実行時リスクがある場合、そのリスクが適用されます。
- **マッピングされていない検出結果**: リスクバッジは表示されず、現在の重大度が維持されます。Datadogは、マッピングされていない検出結果を低リスクとして扱うことはありません。

SCA の検出結果では、ほとんどの実行時リスクが Datadog Severity Score を調整します。詳細については、[SCA が Datadog Severity Score を計算する方法][9]を参照してください。SAST、Secret Scanning、IaC Security の検出結果では、実行時リスクは参考情報であり、Datadog Severity Score は変更されません。

## 実行時リスク {#runtime-risks}

実行時リスクは、マッピングされたサービスの実行状況に基づいて、優先的に修正する検出結果を判断するのに役立ちます。すべてのリスクがすべての製品で利用できるわけではありません。

| 実行時リスク | 評価方法 | SAST | SCA | Secret Scanning | IaC Security |
| --- | --- | --- | --- | --- | --- |
| 本番環境のサービス | サービスが本番環境で実行されています。| はい | はい | はい | はい |
| 攻撃にさらされているサービス | サービスが過去 15 日間に攻撃を受けています。| はい | はい | いいえ | はい |
| 機密データへのアクセス | サービスが機密データにアクセス可能なインフラストラクチャ上で実行されています。| はい | はい | いいえ | はい |
| 特権アクセス | サービスが昇格された権限で実行されているか、特権ロールを引き受けることができます。| はい | はい | はい | はい |
| パブリックアクセス可能 | サービスがインターネットから到達可能です。| はい | はい | はい | はい |

SCA の検出結果には、到達可能性、エクスプロイトの利用可能性、Exploit Prediction Scoring System (EPSS) のスコアなど、脆弱性そのものに関するシグナルも含まれます。詳細については、[SCA が Datadog Severity Score を計算する方法][9]を参照してください。

## 実行時コンテキストの使用 {#use-runtime-context}

実行時コンテキストは、一覧のフィルタリングから個々の検出結果の確認、[Summary](概要) ページでのリスクの追跡まで、検出結果を扱うあらゆる場面で表示されます。

### エクスプローラー内 {#in-the-explorers}

[{{< ui >}}Code Security{{< /ui >}}] > [{{< ui >}}Vulnerabilities{{< /ui >}}] で、[{{< ui >}}Static Code (SAST){{< /ui >}}]、[{{< ui >}}Libraries (SCA){{< /ui >}}]、[{{< ui >}}Secret Scanning (Secrets){{< /ui >}}]、[{{< ui >}}Infrastructure as Code (IaC){{< /ui >}}] のエクスプローラーを使用し、本番環境のサービスや攻撃にさらされているサービスの検出結果を絞り込んで、優先的にトリアージします。

- [{{< ui >}}Risks{{< /ui >}}] ファセットグループで、[{{< ui >}}Service in Production{{< /ui >}}] や [{{< ui >}}Service Exposed to Attacks{{< /ui >}}] など、製品に適用される各実行時リスクで絞り込みます。IaC エクスプローラーでは、これらのファセットは [{{< ui >}}In Production{{< /ui >}}] と [{{< ui >}}Exposed to Attacks{{< /ui >}}] です。
- 各検出結果のタイトルの下に、{{< ui >}}Service In Production{{< /ui >}} や {{< ui >}}Exposed to attacks{{< /ui >}} などのリスクバッジが表示されます。IaC Security の検出結果には、{{< ui >}}Service In Production{{< /ui >}} の代わりに {{< ui >}}In production{{< /ui >}} が表示されます。バッジにカーソルを合わせると、その意味が表示されます。

{{< img src="code_security/runtime_context/explorer-risks-facets.png" alt="2 つのリスクファセットで絞り込まれ、各検出結果に実行時リスクのバッジが表示された Static Code Analysis エクスプローラー" style="width:100%;" >}}

マッピングされていない検出結果は、実行時リスクのフィルターには一致しません。リスクフィルターで結果が返されない場合は、フィルターを解除して、より多くの検出結果を確認します。

### 検出結果のサイドパネル {#in-the-finding-side-panel}

検出結果のサイドパネルには、その検出結果が対応するサービスと、それらのサービスが抱える実行時リスクが表示されるため、検出結果の緊急性を判断できます。

- **{{< ui >}}Related To{{< /ui >}}**: SAST、Secret Scanning、IaC Security の検出結果については、その検出結果が対応するサービスが表示されます。ラベルにカーソルを合わせると、Datadog が検出結果をサービスにマッピングする方法と、誤ったマッピングの修正方法を確認できます。検出結果がどのサービスにもマッピングされていない場合、SAST と Secret Scanning の検出結果には {{< ui >}}Missing Service{{< /ui >}} が表示され、IaC Security の検出結果ではこの行が非表示になります。
- **{{< ui >}}Repositories{{< /ui >}}および {{< ui >}}Impacted services{{< /ui >}}**: SCA の検出結果については、{{< ui >}}Repositories{{< /ui >}} セクションに、リポジトリスキャンによる各検出結果にマッピングされたサービスが表示され、{{< ui >}}Impacted services{{< /ui >}} セクションには Runtime SCA がライブラリを検出したサービスが一覧表示されます。詳細については、[脆弱性の詳細を表示][10]を参照してください。
- **リスクバッジ**: SAST、Secret Scanning、IaC Security の検出結果では、パネルヘッダーに、その製品に適用される実行時リスクが表示されます。
- **{{< ui >}}Severity Breakdown{{< /ui >}}**: ベーススコア、各リスク要因によってスコアが下がったか、上がったか、変わらなかったかを示すカード、および最終的な Datadog Severity Score。SCA の検出結果については、{{< ui >}}Repositories{{< /ui >}} セクションの行を展開し、重大度の内訳を確認します。

{{< img src="code_security/runtime_context/side-panel-related-to.png" alt="2 つのサービスにマッピングされた検出結果のサイドパネルにある [Detected In](検出場所) セクションと [Related To](関連先) セクション" style="width:70%;" >}}

{{< img src="code_security/runtime_context/side-panel-severity-breakdown.png" alt="各実行時リスクが 1 行ずつ表示された検出結果のサイドパネルの [Severity Breakdown](重大度の内訳) タブ" style="width:100%;" >}}

### [Summary] ページ {#on-the-summary-page}

[{{< ui >}}Code Security Summary{{< /ui >}}][5] ページでは、実行時コンテキストにより、本番環境のサービスや攻撃にさらされているサービスに SAST と SCA の検出結果がいくつあるかが表示され、リポジトリやチーム全体のリスクを追跡できます。

- {{< ui >}}Code vulnerabilities{{< /ui >}} セクションで {{< ui >}}Static (SAST){{< /ui >}} を選択すると、SAST(静的アプリケーションセキュリティテスト)の検出結果のファネル({{< ui >}}Default branch{{< /ui >}}、{{< ui >}}In your services{{< /ui >}}、{{< ui >}}In Production{{< /ui >}}、{{< ui >}}Exposed to Attacks{{< /ui >}})が表示されます。
- {{< ui >}}Library vulnerabilities{{< /ui >}} セクションでは、SCA(ソフトウェア構成分析)の検出結果のファネル({{< ui >}}Default branch{{< /ui >}}、{{< ui >}}In Production{{< /ui >}}、{{< ui >}}Exploit Available{{< /ui >}}、{{< ui >}}Exposed to Attacks{{< /ui >}})が表示されます。
- 各ファネルの下には、{{< ui >}}Publicly Accessible{{< /ui >}}、{{< ui >}}Access to Sensitive Data{{< /ui >}}、{{< ui >}}Privileged Access{{< /ui >}} など、ファネルのステージではないランタイムリスクの件数が表示されます。一致する検出結果がないリスクは非表示になります。
- {{< ui >}}Code vulnerabilities grouped{{< /ui >}} セクションで {{< ui >}}Static (SAST){{< /ui >}} を選択すると、SAST の検出結果をリポジトリとチームごとにグループ化できます。

{{< img src="code_security/runtime_context/summary-funnel.png" alt="[Code Security Summary](コードセキュリティの概要) ページの静的コード脆弱性のファネル" style="width:100%;" >}}

ファネルのステージまたはリスクの件数をクリックして、該当する検出結果でフィルタリングされたエクスプローラーを開きます。

## 検出結果がサービスにマッピングされる仕組み{#how-findings-are-mapped-to-services}

Datadog は、Software Catalog のコードの場所、サービスからのランタイムデータ、リポジトリの分析、Error Tracking、サービス名など、複数のソースを組み合わせて検出結果をサービスにマッピングします。1つの検出結果が複数のサービスにマッピングされる場合があります。各ソースの詳細と、Software Catalog のコードの場所を使用してマッピングを制御する方法については、[検出結果を Datadog のサービスとチームにリンクする][6]を参照します。

マッピングは、検出結果のファイルがそのサービスに関連していることを意味します。これは、そのファイルがデプロイされているサービスのバージョンに含まれることを確認するものではありません。

IaC Security の検出結果の場合、サービスがマッピングされているとは、IaC(Infrastructure as Code)ファイルがそのサービスのリポジトリまたはデプロイファイルにあることを意味します。これは、実行中のサービスに設定ミスが存在することを確認するものではありません。

## 検出結果をより多くのサービスにマッピングする{#map-more-findings-to-services}

サービスがマッピングされていない検出結果にはランタイムコンテキストが付与されないため、より多くのコードをサービスにマッピングすることで、リスクに基づいて優先順位を付けられる検出結果が増えます。以下のいずれか、または両方の方法を使用します。

- **Software Catalog にコードの場所を追加する(推奨)**: [Software Catalog][8] にあるサービスの定義に `codeLocations` を追加します。これはマッピングを明示的に制御する唯一の方法であり、再デプロイは不要です。
- **サービスから Git メタデータを報告する**: リポジトリからビルドされた各サービスが Git メタデータを報告するように設定します。これにより、Datadog はサービスをそのリポジトリにリンクし、検出結果を自動的にマッピングできます。例えば、`DD_GIT_REPOSITORY_URL=github.com/<org>/<repo>` と `DD_GIT_COMMIT_SHA=$(git rev-parse HEAD)` を設定してからサービスを再デプロイし、新しい値を報告させます。[Datadog Source Code Integration][7]を参照します。

マッピングの変更が検出結果に反映されるまで、最大 24 時間かかる場合があります。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/security/code_security/static_analysis/
[2]: /ja/security/code_security/software_composition_analysis/
[3]: /ja/security/code_security/secret_scanning/
[4]: /ja/security/code_security/iac_security/
[5]: https://app.datadoghq.com/security/code-security/summary
[6]: /ja/security/code_security/static_analysis/setup/#link-findings-to-datadog-services-and-teams
[7]: /ja/integrations/guide/source-code-integration/
[8]: /ja/software_catalog/
[9]: /ja/security/code_security/software_composition_analysis/#datadog-severity-score
[10]: /ja/security/code_security/software_composition_analysis/#view-vulnerability-details
---
further_reading:
- link: /security/cloud_security_management/triage_and_prioritize/severity_scoring/
  tag: ドキュメント
  text: Cloud Securityの深刻度スコアリングを理解する
- link: /security/cloud_security_management/vulnerabilities/
  tag: ドキュメント
  text: Cloud Securityで脆弱性を検出し、修復する
- link: /security/security_inbox/
  tag: ドキュメント
  text: Security Inboxで優先順位付けされた調査結果を確認する
- link: https://www.datadoghq.com/blog/runtime-prioritization-engine/
  tag: ブログ
  text: Datadog Runtime Prioritization Engineでセキュリティ調査結果に優先順位を付ける
- link: https://www.datadoghq.com/blog/datadog-security/
  tag: ブログ
  text: AI時代のセキュリティ確保：統合されたセキュリティとオブザーバビリティでAIを活用した攻撃に先手を打つ
- link: https://www.datadoghq.com/blog/cisa-bod-26-04-vulnerability-prioritization/
  tag: ブログ
  text: CISAのBOD 26-04は脆弱性の優先順位付けをどのように変えるか
- link: https://www.datadoghq.com/blog/how-we-replaced-our-host-vulnerability-scanner-with-the-datadog-agent/
  tag: ブログ
  text: ホスト脆弱性スキャナーをDatadog Agentに置き換えた方法
- link: https://www.datadoghq.com/blog/prioritize-security-findings-crown-jewels/
  tag: ブログ
  text: Datadog Crown Jewelsでセキュリティ調査結果に優先順位を付ける
title: Runtime Prioritization Engine
---
セキュリティスキャナーは、環境ごとに数千もの調査結果を検出します。ほとんどのチームはCVSSの深刻度に基づいて優先順位を付けますが、静的なスコアでは、実際には悪用されない多くの調査結果まで「重大」と判定されてしまいます。実際のリスクは、その時点の状況によって決まります。脆弱なコードが実行されているか、悪用する手段が存在するか、影響を受けるリソースが機密データやビジネスに不可欠なワークフローに関わっているか、といった点です。

Datadog Runtime Prioritization Engineは、オブザーバビリティとセキュリティのデータから得られるランタイムの動作、悪用可能性、外部への公開状況、ビジネス上のコンテキストを組み合わせ、実際に悪用されるリスクのある調査結果を全体の5%に絞り込みます。そのため、重要なものだけに集中できます。

## 仕組み{#how-it-works}

Runtime Prioritization Engineは、判断の根拠を説明できるように設計されています。Datadogは各調査結果について、本番環境の状況を踏まえて5つのリスク要素を評価し、その調査結果を優先した理由を示します。

| 評価項目| 判断する内容| 判断材料の例|
|---|---|---|
| **到達可能性** | 脆弱なコンポーネントは実際に実行されていますか？| 本番環境のワークロードで実行されている影響を受けるイメージが観測されました。ランタイムに脆弱なパッケージが実行されていることが確認されました。|
| **外部への公開状況** | 攻撃者は脆弱なコンポーネントにアクセスできますか？| 静的ネットワーク分析により、リソースが外部からアクセス可能であることが判明。実際に行われている攻撃にさらされていることを示すランタイムの証拠。|
| **悪用可能性** | 攻撃者が悪用する可能性は高いですか？| 公開されているエクスプロイトコードが存在します。実環境で活発に悪用されている脆弱性の検出結果（[CISA KEV][1]に掲載）。高い悪用確率（[EPSS][2]）。|
| **ビジネス上の重要度** | 侵害された場合、大きな影響がありますか？| リソースは重要なビジネス機能を支えています ([Crown Jewel](#crown-jewels))。高い権限で実行され、機密データを処理しています。|
| **対応可能性** | 適切なチームが修正できますか？| サービス所有者が特定されました。修正または緩和策が利用可能です。|

Runtime Prioritization Engineは、これらのシグナルが環境における実際の悪用可能なリスクを示している場合に、検出結果の優先順位を上げます。優先順位付けの基準を満たさない検出結果は表示されたままですが、アクティブなトリアージキューからは除外されます。

## Crown Jewels {#crown-jewels}

[Crown Jewels][8] は、最も重要なビジネス機能 (サービス、ホスト、データベース、コンテナなど) を支えるリソースです。Datadogは、APMトレースフロー、サービス依存関係（ファンイン）、SLO、トラフィック、インシデントなどのオブザーバビリティデータから、それらを自動的に推論します。

Crown Jewels は、環境の変化に合わせて継続的に更新されます。Datadog Cloud Security で独自の Crown Jewels を手動で追加することもできます。

## 所有権 {#ownership}

[Ownership][7]は、セキュリティ上の検出結果の修正を担当するチームまたはサービス所有者を特定します。Datadogは、サービスタグ、チームタグ、デプロイメントメタデータ、オンコール設定、ソース管理リンク、サービスカタログエントリなどのオブザーバビリティメタデータから所有権を推測します。

所有権が判明している場合、エンジンはセキュリティチームが手動で修正担当者を追跡する代わりに、検出結果を適切なチームにルーティングできます。

## ランタイムシグナルで検出結果をフィルタリング {#filter-findings-by-runtime-signals}

Datadogは、観測したランタイムシグナルを脆弱性の検出結果に追加します。[Vulnerability Explorer][11]で、これらのシグナルを他の条件と組み合わせて使用します。

### パッケージが実行中 {#package-is-running}

[Runtime Package Prioritization][4]が有効な場合、Datadogは、オペレーティングシステムのパッケージマネージャーによってインストールされたパッケージ（`apt`、`yum`、または`apk`）のコンテナイメージの脆弱性検出結果に、パッケージレベルのランタイムコンテキストを追加します。これらのタグで検索、フィルタリング、グループ化を行います:

| ランタイムコンテキスト | タグ |
|---|---|
| パッケージが実行中 | `@risk.is_package_running:true` |
| ルートプロセスによるアクセスあり | `@package.is_running_as_root:true` |
| SUID バイナリが存在 | `@package.has_suid:true` |

Datadogは、ランタイムコンテキストを観測するとタグを追加します。タグが存在しない場合、Datadogはそのコンテキストを観測しなかったことを意味しますが、パッケージが使用されていないことを意味するわけではありません。タグを使用して、検出結果を除外するのではなく、何を最初に修正すべきかの優先順位を付けます。

例えば、パッケージが実行中で、修正が利用可能な重大度「高」および「緊急」の脆弱性:

```
@risk.is_package_running:true @severity:(high OR critical) @remediation.is_available:true
```

ランタイムコンテキストは、イメージバージョンの存続期間中保持されます。パッケージの実行が確認されると、そのイメージの検出結果にはランタイムコンテキストが保持されます。コンテナイメージは不変であるため、そのイメージ内で実行された内容が反映されます。イメージがデプロイされなくなると、その検出結果は期限切れとなりクローズされます。

### イメージが実行中 {#image-is-running}

Datadogは、追加のAgent設定なしで、すべてのコンテナイメージの脆弱性検出結果にコンテナイメージの実行コンテキストを追加します。このタグで検索、フィルタリング、グループ化を行います:

| ランタイムコンテキスト | タグ |
|---|---|
| 過去12時間以内に実行が検出されたイメージ | `@risk.is_image_running:true` |

このタグは、コンテナイメージの検出結果では常に`true`または`false`であり、ホスト、ホストイメージ、サーバーレスの検出結果には存在しません。すべての資産タイプで実行中のイメージに優先順位を付けるには、実行が検出されなかったコンテナイメージの検出結果を除外します。

```
-@risk.is_image_running:false
```

12 時間以外の期間については、最後に検出された時刻を示す `@risk_details.is_image_running.evidence.detected_at` をクエリします。

#### 実行コンテキストの決定方法{#how-the-running-context-is-determined}

Datadog は、Datadog Agent または Agentless Scanning を使用して実行中のイメージを検出しますが、両者ではコンテキストの取得元と更新頻度が異なります。

| | Agent | Agentless |
|---|---|---|
| **要件** | Agentで[Cloud Security vulnerability scanning][14]と[container monitoring][12]が有効になっていること。| クラウドアカウントでの[Agentless Scanning][13]。|
| **コンテキストのソース** | [Container monitoring][12]データ：Agentが監視するホスト上で実行中であることをDatadogが確認したコンテナ。| Agentless Scanning。スキャン実行時にリソース上で実行されているイメージを記録します。|
| **更新頻度** | 1時間ごと（Datadogがイメージの検出結果を再評価する際）。| リソースのエージェントレススキャンごとに 1 回(12 時間ごと)。|
| **コンテナレベルの詳細** | [[Vulnerability Explorer][11]](脆弱性エクスプローラー) の検出結果のサイドパネルには、最近そのイメージを実行したコンテナが一覧表示されます。| 利用できません。|

## CISA BOD 26-04 の修正期限 {#cisa-bod-26-04-remediation-timelines}

Runtime Prioritization Engine は、[CISA Binding Operational Directive (BOD) 26-04][15] のリスクベースのアプローチに従った修正期限を算出します。到達可能性、露出、悪用可能性([CISA KEV][1] ステータスを含む)、ビジネス上の重要性、および対応可能性に関するシグナルを組み合わせます。

Datadog は、この指令に従って各脆弱性の修正期限を算出し、以下のいずれかの値として検出結果に追加します。
- `three_days_and_forensic_triage`
- `three_days`
- `fourteen_days`
- `sixty_days`
- `fix_on_system_upgrade`

この修正期限に基づいて算出された期日は、脆弱性の検出結果に直接表示されます。また、Datadog は脆弱性の CVE が [CISA KEV catalog][1] に追加された日付を、検出結果に `@vulnerability.cisa.kev_added_at` タイムスタンプとして記録します。

詳細については、[How CISA's BOD 26-04 changes vulnerability prioritization][16] を参照します。

{{< img src="security/cloud_security_management/cisa_bod_26_04_remediation_timeline.png" alt="3 Days + Forensic Triage CISA BOD 26-04 remediation timeline ファセットでフィルタリングされ、remediation timeline 属性と kev_added_at 属性を組み合わせた検索バークエリが入力され、時間ヘルパーのドロップダウンが開いている Cloud Security Vulnerabilities Explorer です。" width="100%">}}

## はじめに {#get-started}

1. Agent で Runtime Package Prioritization を有効にすると、脆弱性の検出結果に [*Package is running*] シグナルが表示されます。[Kubernetes][4]、[Docker][9]、または [Linux][10] のデプロイで有効にする手順を参照します。[Setting Up Cloud Security][3] を参照します。
2. Datadog で [{{< ui >}}Cloud Security Summary{{< /ui >}}][5] を開きます。優先順位付けされた検出結果は、各ファネルの上部および [{{< ui >}}Security Inbox{{< /ui >}}][6] に表示されます。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.cisa.gov/known-exploited-vulnerabilities-catalog
[2]: https://www.first.org/epss/
[3]: /ja/security/cloud_security_management/setup/
[4]: /ja/security/cloud_security_management/setup/agent/kubernetes/#runtime-package-prioritization
[5]: https://app.datadoghq.com/security/csm
[6]: /ja/security/security_inbox/
[7]: /ja/security/cloud_security_management/review_remediate/ownership_agent/
[8]: /ja/security/cloud_security_management/crown_jewels/
[9]: /ja/security/cloud_security_management/setup/agent/docker/#runtime-package-prioritization
[10]: /ja/security/cloud_security_management/setup/agent/linux/#runtime-package-prioritization
[11]: https://app.datadoghq.com/security/csm/vm
[12]: /ja/containers/
[13]: /ja/security/cloud_security_management/setup/agentless_scanning/
[14]: /ja/security/cloud_security_management/vulnerabilities/
[15]: https://www.cisa.gov/news-events/directives/bod-26-04-prioritizing-security-updates-based-risk
[16]: https://www.datadoghq.com/blog/cisa-bod-26-04-vulnerability-prioritization/
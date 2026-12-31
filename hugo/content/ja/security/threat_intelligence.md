---
aliases:
- /ja/security/threat_intel
description: Datadog の脅威インテリジェンス
further_reading:
- link: /security/application_security/how-it-works/threat-intelligence/
  tag: ドキュメント
  text: AAP 脅威インテリジェンス
- link: /security/cloud_siem/threat_intelligence/
  tag: ドキュメント
  text: Cloud SIEM 脅威インテリジェンス
- link: https://www.datadoghq.com/blog/cloud-security-investigation-ai/
  tag: ブログ
  text: Bits Security Analyst を使用してクラウド認証情報の侵害を調査する方法
- link: https://www.datadoghq.com/blog/bits-threat-hunting/
  tag: ブログ
  text: Datadog Cloud SIEM で脅威ハンティングを自動化する
- link: /security/cloud_siem/ingest_and_enrich/muted_indicators/
  tag: ドキュメント
  text: Cloud SIEM で無害なインジケーターをミュートする
products:
- icon: siem
  name: Cloud SIEM
  url: /security/cloud_siem/
- icon: cloud-security-management
  name: Workload Protection
  url: /security/workload_protection/
- icon: app-sec
  name: App and API Protection
  url: /security/application_security/
title: 脅威インテリジェンス
---
{{< product-availability >}}

## 概要 {#overview}

脅威インテリジェンスとは、攻撃や侵害に対して対応者が情報に基づいた意思決定を行うのに役立つレピュテーション情報です。

Datadog は、商用、オープンソース、社内の脅威インテリジェンスの侵害指標を収集し、カテゴリとインテントに分類します。脅威インテリジェンスは、ソースごとに少なくとも 1 日 1 回更新されます。このデータは、ログやトレースに関連するレピュテーション情報を付加するために使用されます。

## 独自の脅威インテリジェンスを取り込む {#bring-your-own-threat-intelligence}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-warning">独自の脅威インテリジェンスの取り込みは、以下ではサポートされていません {{< region-param key="dd_site_name" >}}.</div>
{{< /site-region >}}

Datadog Security では、Datadog の参照テーブルに保存された脅威インテリジェンスの侵害指標を使用して、トレースに情報を付加し、トレースを検索できます。[参照テーブル][2] を使用すると、メタデータと Datadog 内の既存情報を組み合わせることができます。

脅威インテリジェンスがエンリッチメントとして利用可能な状態を維持する期間は、ソースによって異なります。
- OEM およびインテグレーションベースのフィード: 24 時間
  - Datadog は、これらのプロバイダーから少なくとも 1 日 1 回脅威インテリジェンスを再取得し、脅威インテリジェンス情報の保持はプロバイダーに依存します。
- 独自の脅威インテリジェンスの取り込み: インテリジェンスを利用可能にするよう設定した期間

詳細については、[独自の脅威インテリジェンスの取り込み][3] ガイドを参照します。

## 脅威インテリジェンスのライフサイクル {#threat-intelligence-lifecycle}

Datadogは、以下のエンティティタイプについて脅威インテリジェンスを収集します。各エンティティタイプには、固有の特性と有効な期間があります。データが脅威インテリジェンスに一致した場合、その重要性を評価する際には、この期間 (ライフサイクル) を考慮する必要があります。

### ファイルハッシュ: 固有のデジタルフィンガープリント {#file-hashes-unique-digital-fingerprints}

ファイルハッシュは、特定のファイルに対する固有のデジタルフィンガープリントとして機能します。ファイルハッシュがマルウェアとしてマークされている場合、そのファイルとまったく同じ内容が有害であることを示します。ハッシュはファイルの内容と結びついているため、その不変性によって一貫した識別が保証されます。その結果、マルウェアとしてタグ付けされたファイルハッシュは、その識別が真陽性であった場合に限り、この識別を保持します。

### アプリケーションパッケージ: 配布におけるマルウェアのリスク {#application-packages-malware-risk-in-distribution}

不変のファイルハッシュとは異なり、アプリケーションパッケージは、同じバージョン番号であっても内容やセキュリティが異なる場合があります。悪意のある攻撃者は、正規のパッケージを模倣した有害なパッケージをアップロードしたり、既存のパッケージにマルウェアを混入させて侵害したりする可能性があります。悪意のあるパッケージのライフサイクルは長期間にわたることが多いですが、不変ではありません。

### ドメイン: 一時的なシグネチャ {#domains-temporary-signatures}

ファイルハッシュとは異なり、悪意があると識別されたドメインは変更される可能性があります。それらは、さまざまなエンティティによって、修復、再割り当て、または再利用といったプロセスを経る場合があります。悪意のある、または疑わしいドメインのライフサイクルは、IP アドレスと比較すると多少長くなりますが、依然として一時的で変動しやすいものです。

### IP アドレス: 動的かつ一時的 {#ip-addresses-dynamic-and-transient}

IP アドレスは脅威インテリジェンスにおいて最も変動しやすい要素であり、多くの場合、24 時間以内にレピュテーションが変化します。特に複数のホストが関与する可能性のある家庭用ネットワークやモバイルネットワークでは、その動的な性質を考慮し、ステータスを定期的に再評価することが重要です。レピュテーションの低い IP アドレスに接続しているすべてのホストが本質的に悪意のあるものとは限らないため、相関分析が必要です。

## 脅威インテリジェンスにおけるベストプラクティス {#best-practices-in-threat-intelligence}

脅威インテリジェンスにおいてレピュテーションは重要ですが、他の証拠と併せて検討する必要があります。いくつかの例外を除き、IP やドメインのインテリジェンスのみに依存してトラフィックをブロックすることは推奨されません。バランスの取れた、証拠に基づいたアプローチが不可欠です。

[Detection Rules][1] で使用される脅威インテリジェンスは、カテゴリ (`@threat_intel.results.category`) やインテント (`@threat_intel.results.intention`) といった Datadog キーを参照する必要があります。他のキーは使用しないでください。

## 脅威インテリジェンスにおける透明性 {#transparency-in-threat-intelligence}

Datadog は、検知に関連する外部の脅威インテリジェンスソースへのリンクを提供することで、透明性を確保しています。Datadog がキュレーションした脅威インテリジェンスは、エンリッチメントおよび検知のために Datadog プラットフォームに取り込まれます。Datadog は、顧客データを脅威インテリジェンスソースに送信することはありません。

検知およびエンリッチメントは、UI およびイベント JSON で確認できます。

## 脅威インテリジェンスのファセット {#threat-intelligence-facets}

ソース、カテゴリ、およびインテントは、関連する製品エクスプローラーのファセットおよびフィルターとして利用できます。

### 脅威インテリジェンスソース {#threat-intelligence-sources}

| ソース | カテゴリ | ソースのユースケース | 主要製品 |
|--------|------------|-----------|------------------|
| Datadog Threat Research| scanners、Redis exploitation、Docker exploitation、malware、bruteforcer | ソフトウェア固有の脅威に焦点を当てたハニーポット | AAP、CWS、Cloud SIEM |
| [Datadog AAP](https://docs.datadoghq.com/ja/security/application_security/) | scanner | 複数の AAP 顧客を攻撃していることが観測された IP アドレスのリスト | AAP |
| [Spur](https://spur.us/) | residential_proxy | クレデンシャルスタッフィングおよび不正行為に関連するプロキシ | AAP、Cloud SIEM |
| [Spur](https://spur.us/) | malware_proxy | マルウェアのコマンド＆コントロールに関連するプロキシ | Cloud SIEM、Workload Protection |
| [Minerstat](https://minerstat.com/mining-pool-whitelist.txt) | cryptomining | 既知のマイニングプールを利用したコインマイナーの活動| Workload Protection、Cloud SIEM |
| Tor | tor | ユーザーアクティビティに関するポリシー違反 | App and API Protection、Cloud SIEM、Workload Protection |
| [Threatfox](https://threatfox.abuse.ch/) | malware | 既知のマルウェアインフラストラクチャと通信するホストの特定 | Cloud SIEM、Workload Protection |


### 脅威インテリジェンスのカテゴリ {#threat-intelligence-categories}

| カテゴリ | インテント | エンティティの種類 | 製品のユースケース | 主要製品 |
|----------|----------|--------------|----------|------------------|
| residential_proxy | suspicious | IP アドレス | クレデンシャルスタッフィングや不正行為に関与しているという評価 | AAP、Cloud SIEM |
| botnet_proxy | suspicious | IP アドレス | ボットネットの一部であり、分散型攻撃に関与しているという評価 | AAP、Cloud SIEM |
| malware | malicious | アプリケーションライブラリのバージョン、ファイルハッシュ | 悪意のあるパッケージおよびマイニングプールとの通信 | CWS |
| scanner | suspicious | IP アドレス | スキャナーとしての評価 | App and API Protection、Workload Protection、および Cloud SIEM |
| hosting_proxy | suspicious | IP アドレス | 分散型クレデンシャルスタッフィング攻撃などに悪用されているという評価のあるデータセンターの IP アドレス | AAP および Cloud SIEM |
| tor | suspicious | IP アドレス | ユーザーアクティビティに関する企業ポリシー違反 | App and API Protection、Workload Protection、および Cloud SIEM |
| disposable_email | suspicious | ドメイン | 使い捨てメールアドレスを使用した製品利用の検出 | AAP |
| corp_vpn | benign | IP アドレス | 企業 VPN に関連付けられた IP アドレス | AAP および Cloud SIEM |
| cryptomining | malicious | IP アドレス | 暗号資産マイニング活動に関連する IP アドレス | AAP、CWS、および Cloud SIEM |

### 脅威インテリジェンスのインテント {#threat-intelligence-intents}

| インテント | ユースケース |
|------------|----------------------------------------------|
| benign | 企業 VPN および情報の付加 |
| suspicious | 低いレピュテーション |
| malicious | 悪意があるというレピュテーション |

Cloud SIEM では、インジケーターをミュートすることで、組織におけるそのインジケーターのインテントを `benign` に変更できます。Datadog は、すべての組織に対して既知の良性インジケーターのリストもミュートします。詳細については、[ミュートされたインジケーター][4]を参照してください。


## エンティティタイプ {#entity-types}
| エンティティタイプ | 例 | ユースケース |
|-------------|---------|-----------------------------|
| IP アドレス | 128.66.0.1 | 攻撃、コマンド＆コントロール、スキャン活動に関連する IP アドレスを特定します |
| ドメイン | example.com、subdomain.example.com | 悪意のある使用に関連するドメイン。多くの場合、コマンド＆コントロールとしてマルウェアと共に使用されます |
| アプリケーションパッケージバージョン | (example_package, 1.0.0) | PyPi からダウンロードされた悪意のあるパッケージを特定します |
| ファイルハッシュ [SHA1、SHA256、ssdeep (Workload Protection のみ)] | 5f7afeeee13aaee6874a59a510b75767156f75d14db0cd4e1725ee619730ccc8 | マルウェアや侵害に関連する特定のファイルを特定します |

<div class="alert alert-info">脅威インテリジェンスのソースとカテゴリは設定できません。</div>

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/security/detection_rules/
[2]: /ja/integrations/guide/reference-tables
[3]: /ja/security/guide/byoti_guide
[4]: /ja/security/cloud_siem/ingest_and_enrich/muted_indicators/
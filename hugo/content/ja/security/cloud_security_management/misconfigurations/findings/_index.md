---
aliases:
- /ja/security_platform/findings
- /ja/security_platform/cspm/findings
- /ja/security/cspm/findings
- /ja/security/misconfigurations/findings
further_reading:
- link: security/default_rules
  tag: ドキュメント
  text: デフォルトの Cloud Security Misconfigurations クラウド構成コンプライアンスルールを調べる
- link: security/cloud_security_management/misconfigurations/frameworks_and_benchmarks
  tag: ドキュメント
  text: フレームワークと業界ベンチマークについて学ぶ
title: 誤構成の詳細を調べる
---
Cloud Security の誤構成の[検出結果ページ][1]では、以下を行うことができます。

- リソースの詳しい構成を確認する。
- Cloud Security の誤構成によってリソースに適用されたコンプライアンスルールを確認する。
- タグを確認して、リソースの所有者や環境内での場所に関する詳細なコンテキストを把握する。
- 業界の資料に基づいた、構成が誤っているリソースの修復に関する説明とガイドラインを読む。
- 時間セレクターを使用して、過去の任意の時点におけるセキュリティ構成の状態を詳しく調べる。

誤構成の確認と対応に加えて、不合格となった誤構成の通知を設定することや、[Cloud SIEM][2] や [Workload Protection][3] によって生成されるリアルタイムの脅威と同じビューで誤構成の関連付けとトリアージを行うためのシグナルを設定することができます。今日のクラウド侵害の多くは、誤って構成されたサービスを攻撃者が悪用することが根本原因となっているため、これによって調査にかかる時間を短縮できます。

## 誤構成 {#misconfigurations}

誤構成は、リソースに対するルール評価の基本的な要素です。リソースがルールに対して評価されるたびに、[**Pass**] (合格) または [**Fail**] (不合格) のステータスを持つ誤構成が生成されます。リソースは、タイプに応じて 15 分から 4 時間ごとに評価されます。Datadog はスキャンが完了するとすぐに新たな誤構成を生成し、過去 15 か月間のすべての誤構成の完全な履歴を保存するため、調査や監査の際に利用できます。

## クラウドの誤構成を調査する {#explore-your-cloud-misconfigurations}

誤構成は、[誤構成の検出結果ページ][1]に表示されます。
- [**Group by**] (グループ化) フィルターとクエリ検索バーを使用して、誤構成をルールごとに集計します。たとえば、`evaluation:fail` でフィルタリングすると、対処が必要な問題があるすべてのコンプライアンスルールにリストが絞り込まれます。
  - 誤構成を任意のファセット、カスタムプロパティ、またはタグでグループ化 (または [**None**] (なし) を選択して誤構成を個別に表示) することで、不合格になった誤構成のパターンを検出し、それに応じて修復作業に優先順位を付けることができます。
- [**Views**] (ビュー) にカーソルを合わせ、既存のビューを選択して適用するか、[**Save as new view**] (新規ビューとして保存) をクリックして、後でエクスプローラーの設定を再利用できるようにします。

{{< img src="security/csm/findings_page_2.png" alt="Cloud Security の誤構成の検出結果ページ" style="width:100%;">}}

[**View All**] (すべて表示) をクリックすると、誤構成の影響を受けるリソースすべてのリストが表示されます。1 つのリソースをクリックすると、その誤構成に関する詳細情報と推奨される修復手順を確認できます。

{{< img src="security/cspm/misconfigurations_explorer_4.png" alt="Cloud Security の誤構成の検出結果ページ" width="100%">}}

## 参考資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/security/compliance?time=now
[2]: /ja/security/cloud_siem/
[3]: /ja/security/workload_protection/
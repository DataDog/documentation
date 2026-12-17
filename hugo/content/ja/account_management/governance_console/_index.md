---
description: Datadog の利用状況と導入状況を一元的に確認できるセルフサービス型のビューを提供します。
further_reading:
- link: https://docs.datadoghq.com/account_management/audit_trail/
  tag: ドキュメント
  text: Datadog Audit Trail
- link: https://docs.datadoghq.com/cloud_cost_management/
  tag: ドキュメント
  text: Cloud Cost Management
- link: https://www.datadoghq.com/blog/governance-console/
  tag: ブログ
  text: Datadog Governance Console でオブザーバビリティ管理を一元化する
- link: https://www.datadoghq.com/blog/datadog-governance/
  tag: ブログ
  text: 'Datadog ガバナンスの基礎: 混沌から一貫性へ'
- link: https://www.datadoghq.com/blog/volkswagen-organizations/
  tag: ブログ
  text: 大規模な Datadog 組織を管理するためのベストプラクティス
title: Governance Console
---
{{< callout url="/help/" header="Governance Console の利用開始" >}}
Governance Console は、エンタープライズプランをご利用のお客様のみが利用可能です。アクセスをリクエストするには、サポートまでお問い合わせください。
{{< /callout >}}

## 概要 {#overview}

Governance Console は、複数のチームが利用する Datadog アカウントの構成とガバナンスを一元的に管理できます。Datadog のデプロイメント全体にわたる利用状況、導入状況、構成を統合して表示します。Governance Console は、ポリシーを適用し、デフォルト設定を適用して、組織のアクティビティを最適化に役立つインサイトに変換します。

### 必要な権限 {#required-permissions}

`governance_console_read` 権限は、Governance Console へのアクセスを制御します。ロールに `governance_console_read` が割り当てられているユーザーは、Governance Console の UI および関連するレポートやインサイトを表示できます。

製品固有の権限により、ユーザーが製品固有の設定を変更できるかどうかが制限されます。例えば、メトリクスの構成を変更または自動化するには、`metric_tags_write` 権限が必要です。

## Governance Console の使用 {#using-governance-console}

{{< img src="account_management/governance_console/governance-console-overview-3.png" alt="Governance Console の [Summary](サマリー) ページ。主要なメトリクスを可視化する [Org Usage Summary](組織の使用状況の概要) セクションを表示します。" style="width:100%;" >}}

### [Summary] {#summary}

[Summary page][1] には、組織による Datadog 製品の使用状況の概要が表示されます。

### [Products](プロダクト) {#products}

[Products page][2] には、組織で使用されている Datadog 製品と、各製品に関連するメトリクスが表示されます。{{< ui >}}View Details{{< /ui >}} を選択すると、制限やクォータなど、特定の製品の組織による使用状況に関する詳細情報が表示されます。

### [Insights](インサイト) {#insights}

[Summary] ページと [Products] ページには、非アクティブな API キーや受信者が設定されていないモニターなど、組織による Datadog の使用状況や構成に関するメトリクスであるインサイトが表示されます。利用可能なインサイトの全リストについては、[Governance Console Insights][5] を参照してください。

### [Controls](コントロール) {#controls}

Datadog Governance Controls は、構成のドリフトを特定して責任者に通知することで、Datadog 組織内でのポリシーの自動的な適用に役立ちます。各コントロールは、ベストプラクティスへの準拠を確立および維持するのに役立ちます。

[Controls page][3] にはコントロールのリストが表示され、検出、通知、自動適用を構成できます。詳細については、[Governance Console Controls][4] を参照してください。


## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/governance/summary
[2]: https://app.datadoghq.com/governance/products
[3]: https://app.datadoghq.com/governance/controls
[4]: /ja/account_management/governance_console/controls
[5]: /ja/account_management/governance_console/insights
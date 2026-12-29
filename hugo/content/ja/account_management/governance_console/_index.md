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
  text: Datadog Governance Console によるオブザーバビリティ管理の一元化
- link: https://www.datadoghq.com/blog/datadog-governance/
  tag: ブログ
  text: 'Datadog ガバナンスの基礎: 混沌から一貫性へ'
- link: https://www.datadoghq.com/blog/volkswagen-organizations/
  tag: ブログ
  text: 大規模な Datadog 組織を管理するためのベストプラクティス
title: Governance Console
---
## 概要 {#overview}

Governance Console は、複数チームで Datadog アカウントを利用する場合の構成管理とガバナンスを一元化します。Datadog のデプロイメント全体における利用状況、導入状況、構成の統合ビューを提供します。Governance Console は、ポリシーとデフォルト構成を適用し、組織のアクティビティを最適化に役立つインサイトに変換します。

### 必要な権限 {#required-permissions}

`governance_console_read` 権限は、Governance Console へのアクセスを制御します。`governance_console_read` がロールに割り当てられているユーザーは、Governance Console の UI および関連するレポートやインサイトを表示できます。

製品固有の権限により、ユーザーが製品固有の設定を変更できる範囲が制限されます。例えば、メトリクスの構成を変更または自動化するには、`metric_tags_write` 権限が必要です。

## Governance Console の使用 {#using-governance-console}

{{< img src="account_management/governance_console/governance-console-overview-3.png" alt="Governance Console の概要ページ。主要なメトリクスの可視化を含む組織の使用状況サマリーセクションを表示します。" style="width:100%;" >}}

### サマリー {#summary}

[Summary page][1](概要ページ)には、組織による Datadog 製品の使用状況の概要が表示されます。

### 製品 {#products}

[Products page][2](製品ページ)には、組織で使用されている Datadog 製品と、各製品に関連するメトリクスが表示されます。{{< ui >}}View Details{{< /ui >}} を選択すると、組織における特定の製品の使用状況について、制限やクォータを含む詳細情報が表示されます。

### インサイト {#insights}

[Summary page] と [Products page] には、非アクティブな API キーや受信者が設定されていないモニターなど、組織が Datadog をどのように使用および構成しているかを示すメトリクスであるインサイトが表示されます。利用可能なインサイトの全リストについては、[Governance Consoleのインサイト][5]を参照してください。

### コントロール {#controls}

Datadog Governance Controls は、構成ドリフトを特定して担当ユーザーに通知することで、Datadog 組織内でのポリシーの自動適用を支援します。各コントロールは、ベストプラクティスへの準拠を実現し、維持するのに役立ちます。

[Controls page][3](コントロールページ)にはコントロールの一覧が表示され、各コントロールの検出、通知、自動適用を設定できます。詳細については、[Governance Console Controls][4] を参照してください。


## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/governance/summary
[2]: https://app.datadoghq.com/governance/products
[3]: https://app.datadoghq.com/governance/controls
[4]: /ja/account_management/governance_console/controls
[5]: /ja/account_management/governance_console/insights
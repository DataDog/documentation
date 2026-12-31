---
further_reading:
- link: /security/cloud_security_management/triage_and_prioritize/runtime_prioritization_engine/
  tag: ドキュメント
  text: Runtime Prioritization Engine
- link: /security/cloud_security_management/triage_and_prioritize/severity_scoring/
  tag: ドキュメント
  text: 重大度スコアリング
- link: /security/security_inbox/
  tag: ドキュメント
  text: Security Inbox で優先順位付けされた検出結果の確認
title: トリアージと優先順位付け
---
Cloud Security は、脆弱性、設定ミス、ID リスクに関する検出結果を生成します。トリアージと優先順位付けには、ビジネス上重要なリソースを危険にさらす検出結果を特定するエンジンと、その判断を並べ替え、フィルタリング、ルーティングが可能な検出結果ごとの重大度スコアに変換するスコアリングフレームワークという、2つの関連機能が含まれています。

## Runtime Prioritization Engine {#runtime-prioritization-engine}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Runtime Prioritization Engine は、選択されたサイトでは利用できません({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

[Runtime Prioritization Engine][1] は、ランタイムの可観測性とセキュリティデータを組み合わせて、ビジネス上重要なリソースを実際に危険にさらしている ~5% の検出結果を特定します。到達可能性、露出、悪用可能性、ビジネス上の重要性、アクションの実行可能性という5つの側面から各検出結果を評価します。また、脆弱性の検出結果に対して、[CISA Binding Operational Directive 26-04][4] に基づく修正期限を算出します。

## 重大度スコアリング {#severity-scoring}

[重大度スコアリング][2] は、Runtime Prioritization Engine の出力を各検出結果の Datadog Severity Score に変換します。脆弱性については、[CVSS 4.0][3](共通脆弱性評価システム) のアルゴリズムに従い、基本スコアに時間的要因(進行中の悪用や悪用される確率など)と環境的要因(ランタイムコンテキスト、露出、影響を受けるリソースの重要度など)を加味します。設定ミスや ID リスクについては、攻撃者が検出結果を悪用する可能性と、その悪用によって生じる影響を考慮した、悪用の可能性 × 影響度のマトリックスを使用して重大度を算出します。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/security/cloud_security_management/triage_and_prioritize/runtime_prioritization_engine/
[2]: /ja/security/cloud_security_management/triage_and_prioritize/severity_scoring/
[3]: https://www.first.org/cvss/v4-0/
[4]: https://www.cisa.gov/news-events/directives/bod-26-04-prioritizing-security-updates-based-risk
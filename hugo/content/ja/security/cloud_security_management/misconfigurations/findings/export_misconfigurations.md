---
aliases:
- /ja/security/misconfigurations/findings/export_misconfigurations
further_reading:
- link: security/default_rules
  tag: ドキュメント
  text: デフォルトの Cloud Security Misconfigurations クラウド構成コンプライアンスルールを調べる
- link: security/cloud_security_management/misconfigurations/frameworks_and_benchmarks
  tag: ドキュメント
  text: フレームワークと業界ベンチマークについて学ぶ
title: 誤構成のエクスポート
---
[誤構成エクスプローラー][1]から誤構成のリストを CSV としてエクスポートするには、次の手順を実行します。
1. [**Group by**] (グループ化) の横にある [**None**] (なし) をクリックします。
1. [**Download as CSV**] (CSV としてダウンロード) をクリックします。
1. エクスポートする誤構成の最大数を選択します。最大 50,000 件の誤構成をエクスポートできます。
1. [**Download as CSV**] をクリックします。

{{< img src="security/cspm/findings/export-csv.png" alt="エクスポートする誤構成の最大数を指定するオプションがある、[Export Misconfigurations as CSV] (誤構成を CSV としてエクスポート) ダイアログボックス" style="width:65%;">}}

## 参考資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/security/compliance
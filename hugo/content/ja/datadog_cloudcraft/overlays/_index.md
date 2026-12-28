---
description: Cloudcraft オーバーレイを使用して、オブザーバビリティ、セキュリティ、コスト管理、インフラストラクチャなど、さまざまな視点からインフラストラクチャを表示します。
further_reading:
- link: https://www.datadoghq.com/blog/cloud-architecture-diagrams-cost-compliance-cloudcraft-datadog/
  tag: ブログ
  text: Cloudcraft (Standalone) による新しいアーキテクチャの計画とクラウドのフットプリントの追跡
- link: https://www.datadoghq.com/blog/cloudcraft-observability-overlay/
  tag: ブログ
  text: Datadog の Cloudcraft によるオブザーバビリティのギャップの視覚的な特定
title: オーバーレイ
---
## 概要 {#overview}

Cloudcraft は、複数のソースのデータを統合するオーバーレイをサポートしており、リアルタイムのインサイトでダイアグラムを強化します。これらのビューを使用すると、主要な属性ごとにリソースをグループ化およびフィルタリングできるため、トラブルシューティング、コスト最適化、セキュリティ分析など、アーキテクチャのさまざまな部分に集中できます。各オーバーレイは特定の運用目標に対処するように設計されているため、ニーズに合わせてダイアグラムを調整できます。

## 利用可能なオーバーレイ {#available-overlays}

Cloudcraft は、以下の組み込みオーバーレイを提供しています: 

- [インフラストラクチャ][1]: アーキテクチャ図やトラブルシューティングのために、アカウント、リージョン、VPC(仮想プライベートクラウド) ごとにグループ化されたリソースを表示します。
- [オブザーバビリティ][2]: Datadog Agent がどこにインストールされているか、またホストごとにどの機能が有効になっているかを確認します。
- [セキュリティ][3]: アーキテクチャ内のセキュリティ上のリスク、設定ミス、脆弱性を特定します。
- [Cloud Cost Management (CCM)][4]: リソースに直接表示されるコストに関する推奨事項から、コスト削減の機会を見つけます。
- [モニター][5] (プレビュー): リソースやサービスのモニター状態を表示し、Bits Investigation を使用してアラートを発しているモニターを調査します。
- [APM][6]: ダイアグラム上のクラウドリソース間の分散 APM トレースを可視化します (AWS のみ、プレビュー)。
- [ログ][7]: ダイアグラム上のクラウドリソースのログを表示および検索します。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/datadog_cloudcraft/overlays/infrastructure/
[2]: /ja/datadog_cloudcraft/overlays/observability/
[3]: /ja/datadog_cloudcraft/overlays/security/
[4]: /ja/datadog_cloudcraft/overlays/ccm/
[5]: /ja/datadog_cloudcraft/overlays/monitors/
[6]: /ja/datadog_cloudcraft/overlays/apm/
[7]: /ja/datadog_cloudcraft/overlays/logs/
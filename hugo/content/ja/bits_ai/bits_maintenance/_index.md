---
description: Bits Maintenance が環境ごとにアップグレードを評価、計画、展開し、Kubernetes クラスター上のソフトウェアを最新の状態に保つ方法を確認します。
further_reading:
- link: https://www.datadoghq.com/blog/bits-maintenance/
  tag: ブログ
  text: インフラストラクチャのパッチ適用とアップグレードを支援する AI (人工知能) チームメイト、Bits Maintenance の紹介
- link: /bits_ai/bits_maintenance/setup/
  tag: ドキュメント
  text: Bits Maintenance のセットアップ
- link: /bits_ai/bits_maintenance/campaigns_plans/
  tag: ドキュメント
  text: Bits Maintenance のキャンペーンとプラン
- link: /bits_ai/bits_maintenance/instructions_memories/
  tag: ドキュメント
  text: Bits Maintenance のアップグレード手順とメモリ
- link: /containers/monitoring/
  tag: ドキュメント
  text: Container Monitoring
title: Bits Maintenance
---
{{< callout url="https://www.datadoghq.com/product-preview/bits-maintenance/" btn_hidden="false" header="プレビューへの参加" >}}
Bits Maintenance は現在プレビュー段階です。アクセスをリクエストするには、このフォームを使用します。
{{< /callout >}}

Bits Maintenance は、オープンソースソフトウェア (OSS) やベンダー提供のプロジェクトを含め、Kubernetes クラスターで実行されているソフトウェアを最新の状態に保つのを支援します。プロジェクトが新しいバージョンをリリースすると、Bits Maintenance は変更内容を調査し、それがお客様の環境にどのような影響を与えるかを特定します。その後、チームの [指示][4] に基づいてアップグレード [キャンペーン][2] を生成し、お客様が設定した制約の範囲内で実行します。

OSS プロジェクトは、CVE (共通脆弱性識別子) への対処やサポート終了の決定に伴い、頻繁に新しいバージョンをリリースします。手動でのアップグレードは、変更内容を理解し、フリートに該当する破壊的変更を見つけ、構成を更新し、段階的に展開して結果を検証する必要があるため、時間がかかり、リスクも伴います。Bits Maintenance がこの作業を代行します。

{{< img src="bits_ai/maintenance/overview.png" alt="Bits Maintenance のランディングページ。Bits に接続されたサポート対象のソフトウェアプロジェクト、承認待ちのキャンペーン、開発およびステージングクラスターでのアップグレードが完了し、本番環境で人による承認を待っている cert-manager のアップグレードを表示" style="width:100%;" >}}

開始するには、[Bits Maintenance のセットアップ][6] を参照します。

## サポートされている OSS プロジェクト {#supported-oss-projects}

Bits Maintenance は、Redis、cert-manager、Argo CD など、特定の Kubernetes 向け OSS プロジェクトをサポートしています。サポートされているプロジェクトの全リストは、[{{< ui >}}Bits Maintenance{{< /ui >}} > {{< ui >}}Coverage{{< /ui >}}][5] で確認します。プロジェクトのサポートをリクエストするには、{{< ui >}}Coverage{{< /ui >}} ページでプロジェクトを検索し、{{< ui >}}Request Project Coverage{{< /ui >}} をクリックします。

Bits は、サポートされている各プロジェクトを監視しています。各リリースについて、ソースコード、リリースノート、ドキュメント、Helm チャートを収集および分析します。この知識とお客様のクラスターデータを組み合わせることで、Bits は新しいソフトウェアリリースがお客様のクラスターにどのような影響を与えるかを具体的に評価できます。

一部のプロジェクトは実験段階にあり、これは Datadog がそのプロジェクトのデータ品質とアップグレードの信頼性を評価中であることを意味します。実験的なプロジェクトには、プロジェクト名の横にフラスコのアイコンが表示されます。実験的なプロジェクトも、通常のレビューや承認と併せて利用できます。

## Bits Maintenanceの利用方法 {#ways-to-work-with-bits-maintenance}

Bits Maintenance は以下の方法で利用できます。
- Datadog ウェブアプリケーション内で
- Bits Maintenance のツールとスキルを備えた [Datadog MCP Server][3] を使用して
- [Bits Chat][1] および Slack 経由で (`@Datadog` を使用)

## 関連ドキュメント {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/bits_ai/bits_chat/
[2]: /ja/bits_ai/bits_maintenance/campaigns_plans/
[3]: /ja/mcp_server/
[4]: /ja/bits_ai/bits_maintenance/instructions_memories/#upgrade-instructions
[5]: https://app.datadoghq.com/bits-ai/maintenance/coverage
[6]: /ja/bits_ai/bits_maintenance/setup/
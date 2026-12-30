---
description: ネットワークデバイスの問題を検出し、NDM(Network Device Monitoring) の構成変更と関連付けます。
further_reading:
- link: /network_monitoring/devices/config_management
  tag: ドキュメント
  text: Network Configuration Management
- link: /bits_ai/bits_investigation/
  tag: ドキュメント
  text: Bits Investigation
- link: /network_monitoring/devices/troubleshooting
  tag: ドキュメント
  text: NDM のトラブルシューティング
- link: https://www.datadoghq.com/blog/end-to-end-network-operations-with-bits/
  tag: ブログ
  text: Datadog を使用して L7 から L1 までのネットワーク問題を解決する
title: Device Health
---
{{< callout url="https://www.datadoghq.com/product-preview/network-device-remediation-with-bits/" btn_hidden="false" header="Device Health のプレビュー版">}}
{{< /callout >}}

## 概要 {#overview}

[Device Health][1] は、インフラストラクチャ全体のネットワークデバイスの問題を可視化し、構成変更との関連付けを支援します。Device Health を使用すると、以下ができます: 

- フリート全体でパフォーマンスが低下しているデバイスと影響を受けているメトリクスを特定する
- メトリクスの異常と構成変更を共有タイムライン上で関連付ける
- [Bits Investigation][2] を起動して根本原因を特定する
- 調査フローから直接構成変更をロールバックして対処する

[{{< ui >}}Infrastructure{{< /ui >}} > {{< ui >}}Devices{{< /ui >}} > {{< ui >}}Health{{< /ui >}}][1] に移動すると、すべてのデバイスの問題をフリート全体で表示できます。特定のデバイスのアクティブな問題を確認するには、[Devices][3] (デバイス) のリストまたは NDM の可視化画面からデバイスを選択し、デバイスのサイドパネルでアクティブな問題を開きます。

## 問題を調査する {#investigate-an-issue}

問題を選択して問題パネルを開くと、以下が表示されます。

- 何が起きたのかを平易な言葉でまとめた概要
- 問題が発生した時刻とその深刻度を示す、影響を受けたメトリクスのグラフ
- デバイスで構成変更が行われた時刻を示すタイムラインオーバーレイ。メトリクスの異常と特定の変更を関連付けることができます

{{< img src="network_device_monitoring/health/investigate-issue.png" alt="インターフェース ge0/0 の帯域幅使用率の低下を示す Device Health の問題で、根本原因の概要、構成変更マーカー付きの時系列グラフ、Bits Investigation で詳細を調査するためのボタンが表示されます。" style="width:100%;" >}}

### Bits Investigation を開始する {#launch-a-bits-investigation}

選択した問題から、[Bits Investigation][2] を開始できます。Bits Investigation は問題を分析し、以下を提供します: 

- 調査の手順と結果を段階的にまとめた概要
- 平易な言葉による根本原因分析

Bits Investigation を開始するには、{{< ui >}}Investigate further with Bits{{< /ui >}} をクリックします。{{< ui >}}View full investigation{{< /ui >}} をクリックすると、調査の詳細が新しいタブで開きます。詳細については、[Bits Investigation][2] を参照してください。

Claude Code や Cursor などの AI(人工知能) エージェントからデバイスの状態を調査するには、Datadog MCP(Model Context Protocol) Server の [`get_ndm_device`][4] ツールと [`search_ndm_interfaces`][5] ツールを使用します。

### 提案された修正を適用する {#apply-a-proposed-fix}

提案された修正(構成を最後に信頼されたバージョンにロールバックするなど)を適用することで、問題パネルから直接対処できます。適用される構成変更の正確な差分を確認します。

{{< img src="network_device_monitoring/health/proposed-fix.png" alt="以前の構成バージョンへのロールバックを示す修正案パネルで、[Apply Fix](修正を適用) ボタンと、現在実行中の構成と提案された修正を並べて比較する差分が表示されます。" style="width:100%;" >}}

### 影響を受けたデバイスと依存関係を表示する {#view-impacted-devices-and-dependencies}

問題パネルには、同じ問題によって影響を受ける可能性がある他のデバイスや依存関係も表示されるため、ネットワーク全体への影響範囲を評価するのに役立ちます。さらに調査するには、図または影響を受けたデバイスのリストから任意のデバイスを選択して、そのデバイスの [Device](デバイス) ページを開きます。

{{< img src="network_device_monitoring/health/affected-devices-and-dependencies.png" alt="接続されているデバイスを示す ny-edge デバイスの依存関係マップと、すべて [degraded](機能低下) とマークされた影響を受けた 9 台のデバイスのリスト。" style="width:100%;" >}}

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/devices/health
[2]: /ja/bits_ai/bits_investigation/
[3]: https://app.datadoghq.com/devices
[4]: /ja/mcp_server/tools/#get_ndm_device
[5]: /ja/mcp_server/tools/#search_ndm_interfaces
---
description: Windows のメモリメトリクスと、それらが Datadog のシステムメトリクス、Live Processes、Windows パフォーマンスカウンターにどのように対応するかを理解します。
further_reading:
- link: /metrics/summary/
  tag: ドキュメント
  text: メトリクスカタログ
- link: /metrics/explorer/
  tag: ドキュメント
  text: メトリクスエクスプローラー
- link: /infrastructure/process/
  tag: ドキュメント
  text: Live Processes
- link: /integrations/windows_performance_counters/
  tag: ドキュメント
  text: Windows パフォーマンスカウンターインテグレーション
- link: /agent/basic_agent_usage/windows/
  tag: ドキュメント
  text: Windows での基本的なエージェントの使用方法
title: Datadog における Windows メモリメトリクス
---
## 概要 {#overview}

Windows には、物理 RAM 使用量の追跡から仮想メモリの割り当てやコミットチャージの把握まで、さまざまな監視目的に役立つ複数のメモリメトリクスが用意されています。

このガイドを使用して、以下のことを行います。
- 物理メモリ、仮想メモリ、コミットチャージ、コミット制限の主な違いを理解する
- どの Datadog メトリクスが特定の Windows メモリ概念に対応するかを特定する
- Datadog の監視ツールと Windows 標準のパフォーマンスカウンターに対応するメトリクスを見つける
- 特定の監視ニーズに適したメトリクスを選択する

Windows のメモリアーキテクチャに関する詳細は、Microsoft の [Memory Performance Information][1] ドキュメントを参照してください。

## 主要な用語 {#key-terms}

物理メモリ
: 使用中の実際の物理 RAM。「ワーキングセット」または RSS とも呼ばれます。

コミットチャージ
: RAM またはページングファイルで裏付けられる必要があるすべてのメモリの合計。「プライベートバイト」とも呼ばれることがあります。

コミット制限
: システム全体の最大コミットチャージであり、ページングファイルと物理 RAM の容量の合計です。

仮想メモリ
: プロセスによって使用されている仮想アドレス空間の量。仮想アドレスは実際にメモリを消費することなく予約できるため、この値は非常に大きくなる可能性があり、実際に使用されているメモリ量を正確に表していないことがよくあります。

**注**: Windows は、物理メモリが枯渇するかコミット制限に達すると、メモリ不足になる可能性があります。両方を監視することをお勧めします。

## メトリクスのマッピング: 主なメモリタイプと監視ソース {#metric-mapping-key-memory-types-to-monitoring-sources}

以下の表は、特定の Windows メモリタイプを監視するために使用する Datadog メトリクスを示しています。例えば、物理 RAM の使用量を監視するには、`system.mem.total`、`system.mem.usable`、または `system.processes.mem.rss` を使用します。コミットチャージ(プライベートバイト)を追跡するには、`system.mem.committed` または `system.processes.mem.vms` を使用します。

トラブルシューティング時や異なる監視ツール間でデータの関連付けを行う際は、Live Processes のメトリクスと Windows 標準のパフォーマンスカウンターの列を使用して、データを相互参照します。

| メモリタイプ | Datadog システムメトリクス | Live Processes メトリクス | Windows パフォーマンスカウンター |
| :---- | :---- | :---- | :---- | :---- |
| 物理メモリ | `system.mem.total` `system.mem.usable` `system.mem.pct_usable` `system.mem.used` `system.mem.shared` `system.processes.mem.rss` | RSS メモリ RSS メモリ % | `\Memory\Available Bytes` `\Process()\Working Set` `\Process()\Working Set - Private` |
| コミットチャージ | `system.mem.pagefile.*` `system.swap.*` `system.mem.committed` `system.processes.mem.vms` | 該当なし | `\Memory\Committed Bytes` `\Process()\Private Bytes` |
| コミット制限 | `system.mem.pagefile.total` `system.swap.total` | 該当なし | `\Memory\Commit Limit` |
| 仮想メモリ |  | 仮想メモリ | `\Process()\Virtual Bytes` |

### 例: Windows Process Explorer {#example-windows-process-explorer}

以下のスクリーンショットは、Windows Process Explorer に表示されるメモリ値が、上の表のメトリクスにどのように対応するかを示しています。Process Explorer で強調表示されている列には、Datadog のシステムメトリクスと Live Processes ビューに対応する Working Set (物理メモリ)、Private Bytes (コミットチャージ)、Virtual Size の各メトリクスが表示されています。

{{< img src="metrics/guide/windows_memory_metrics_in_datadog/windows_process_explorer.png" style="width:100%; background:none; border:none; box-shadow:none;" alt="agent.exe のプロパティを展開した Windows Process Explorer" caption="Private Bytes の値は system.processes.mem.vms に、Working Set の値は system.processes.mem.rss にマッピングされます。" >}}

{{< img src="metrics/guide/windows_memory_metrics_in_datadog/windows_system_information.png" style="width:100%; background:none; border:none; box-shadow:none;" alt="[System Information](システム情報) パネルの [Memory](メモリ) タブ。[Commit Charge](コミットチャージ) の下にある [Current](現在) の値は system.mem.pagefile.used と system.swap.used に、[Limit](上限) の値は system.swap.total と system.mem.pagefile にマッピングされます。[Physical Memory](物理メモリ) の下にある [Total](合計) の値は system.mem.total に、[Available](利用可能) の値は system.mem.available に、[Cache WS](キャッシュ WS) の値は system.mem.cached にマッピングされます。" >}}

## ページファイルのメトリクス名について {#understanding-pagefile-metric-names}

Windows では、ページファイルとスワップメモリは同じものとみなされるため、`system.swap.*` と `system.mem.pagefile.*` のメトリクスは同じ値を報告します。

`system.mem.pagefile.*`メトリクスが実際に何を測定しているかを理解することが重要です。Datadog Agent は、これらのメトリクスを Windows の [MEMORYSTATUS struct][2] から収集します。この構造体では、各メトリクスを以下のように定義しています。

* `dwTotalPageFile`: コミットされたメモリ制限の現在のサイズ（バイト単位）。これは物理メモリにページファイルのサイズを加え、そこからわずかなオーバーヘッドを差し引いたものです。 
* `dwAvailPageFile`: 現在のプロセスがコミットできるメモリの最大量（バイト単位）。この値は、システム全体で利用可能なコミット量よりも小さくなるはずです。この値を計算するには、[GetPerformanceInfo][3] を呼び出し、**CommitLimit** から **CommitTotal** の値を差し引きます。

これらの定義に基づくと、`system.mem.pagefile.*` メトリクスが測定するのは、ページファイル自体のサイズではなく、コミットされたメモリ(コミットチャージとコミット制限)です。Datadog は、一貫性を保つために Windows API の命名規則を維持しています。

各メトリクスの測定内容

* `system.mem.pagefile.total` = コミット制限(ページファイルサイズではなく、最大コミットチャージ)  
* `system.mem.pagefile.used` = 現在のコミットチャージ(ページファイルの使用量ではなく、すべてのプロセスによってコミットされたメモリ)  
* `system.mem.pagefile.free` = 利用可能なコミット量(ページファイルの空き容量ではなく、残りのコミット容量)

## Agent のバージョン別ページファイルメトリクス {#paging-file-metrics-by-agent-version}

{{< tabs >}}
{{% tab "Agent 7.76 以降(推奨)" %}}

**Datadog は、より明確で正確な名前のページファイルメトリクスを利用できるよう、Agent バージョン 7.76 以降へのアップグレードを推奨します**。`system.mem.pagefile.*` のメトリクス(実際にはコミットチャージを測定します)とは異なり、これらのメトリクスは pagefile.sys の使用量を直接監視します。

Agent バージョン `7.76` 以降では、ページファイル(pagefile.sys)の使用量を監視するために、次のメトリクスを利用できます。

| メトリクス | 説明 |
| :---- | :---- |
| `system.paging.total` | 割り当てられたページファイルの合計（バイト単位）。|
| `system.paging.used` | 使用されているページファイルの量（バイト単位） |
| `system.paging.pct_free` | 使用されていないページファイルの割合。|
| `system.paging.free` | 使用されていないページファイルの量（バイト単位）。 |

{{% /tab %}}
{{% tab "Agent バージョン 7.75 以前" %}}

Agent バージョン 7.76 より前を使用している場合、すべてのページファイル(pagefile.sys)の合計サイズは、次の式で計算できます([Metric Explorer][4] を開いて試します)。

```
system.mem.pagefile.total - system.mem.total
```

次のパフォーマンスカウンターも、Windows パフォーマンスカウンターインテグレーションを通じて収集できます。

* `\Paging File()% Usage`   
* `\Paging File()% Usage Peak`

[4]: https://app.datadoghq.com/metric/explorer?graph_layout=stacked&split_mode=single&state=H4sIAAAAAAAACl2RXYrDMAyE76LHxZSk7bbUV1mKMbGcCvyTWk4hDbn7oqTtwr5Jw-fRSJ7hgYUpJ9Cwb_ZH07amaUFBX-xwY9A_Mzj0lKiu0AyVakDQAGorDdNT-vb0UWygXgwD-iriNAhQKSJjIWRQUPA-ItdtQEEecmI0Ppdo63_2Pm6VoMlG8RJpkpjOVms4j6UTOWIt1L3fTKDBPnrNE1eMu24YdyNjmb8WWK4KZNgY7Ob7av6sl-tyXQTjIVA1jiImuZPgH7XLyVO_GgSKVEG3jQLOpcqlcnFYQIND7mD1krV8WVeYgasVrj2fm_3hdDgf28O3AkzurV0uL62gL8g3E7OTLTmQo9SDgsGOjA60t4FxUeApVCyviJ_I5kFP8_6EPATiCssvmYyBFvkBAAA&paused=false#N4Ig7glgJg5gpgFxALlAGwIYE8D2BXJVEADxQEYAaELcqyKBAC1pEbghkcLIF8qo4AMwgA7CAgg4RKUAiwAHOChASAtnADOcAE4RNIKtrgBHPJoQaUAbVBGN8qVoD6gnNtUZCKiOq279VKY6epbINiAiGOrKQdpYZAYgUJ4YThr42gDGSsgg6gi6mZaBZnHKGABuMMgaWBoIcKoAdOrN8hjwwmhwTQg4CBhowABUPCB8oJHRubFYAEyJyQNpGdnK+YXFILPlVTV1Dc2tvf2DI2M8ALpUru54mKHht6r3GDGl8QAEALSfswtXKj1LDdGQgdrdBANZRQHAwJyZB4aCCZRJoURwJxyRTKdLoqBojFOehMZQiNweNDjfgQeyYLBYhQ5EDokRKK48PggOniADCUmEMBQInuaB4QA
{{% /tab %}}
{{< /tabs >}}

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: https://learn.microsoft.com/windows/win32/memory/memory-performance-information
[2]: https://learn.microsoft.com/windows/win32/api/winbase/ns-winbase-memorystatus
[3]: https://learn.microsoft.com/windows/win32/api/psapi/nf-psapi-getperformanceinfo
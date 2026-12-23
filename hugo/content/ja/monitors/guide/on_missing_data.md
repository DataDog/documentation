---
description: メトリックモニターでの欠損データの処理を改善するため、従来の No Data 設定から [On Missing Data](データ欠落時)
  オプションに移行します。
further_reading:
- link: /api/latest/monitors/
  tag: API
  text: モニター API ドキュメント
title: '[On Missing Data] 設定への移行'
---
## 概要 {#overview}

メトリックモニターには、欠損データを処理するための強化されたオプションが用意されており、欠損データを障害モードとして扱うか、健全な状態として扱うかを区別できます。

これらのオプションは、ログ、イベント、CI (継続的インテグレーション)、データベース、エラー追跡など、他のモニタータイプで利用できるオプションと同じです。

## [On Missing Data] オプションを使用する利点 {#benefits-of-using-on-missing-data-options}

エラーなどの異常なイベント数を測定する場合、データが検出されなければ、モニターは [OK](正常) ステータスを示す必要があります。従来の No Data 設定では、モニターは [No Data](データなし) ステータスを報告していました。[On Missing Data] 設定オプションを使用すると、モニターが正常か異常かをより正確に反映でき、状態が分かりやすくなります。

## UI で管理されるモニター {#monitors-managed-through-the-ui}

UI でモニターを管理している場合、次回の編集時に設定が自動的に更新されます。[On Missing Data] 設定を早めに更新するには、以下の API を使用した調整に関するセクションを参照します。

## API または Terraform で管理されるモニター {#monitors-managed-through-the-api-or-terraform}

API または Terraform でモニターを管理している場合は、`notify_no_data` と `no_data_timeframe` を `on_missing_data` に置き換えます。`on_missing_data` は時間枠と同じ期間を使用するため、`no_data_timeframe` パラメータは不要です。 

**注**: Service Check モニターでは、欠損データウィンドウは 2 分に固定され、変更できません。

### API パラメータ {#api-parameters}

以前の No Data パラメータ `notify_no_data` は既存のモニターで引き続き利用できますが、新しい `on_missing_data` 機能には自動的にアップグレードされません。

| パラメータ                               | UI の説明                                                                                     |
|-----------------------------------------|----------------------------------------------------------------------------------------------------|
| `"on_missing_data": "show_and_notify_no_data"` | [If data is missing](データが欠落している場合) {{< ui >}}Show NO DATA and notify{{< /ui >}}<br>(以前は「{{< ui >}}Notify if data is missing{{< /ui >}}」)                       |
| `"on_missing_data": "show_no_data"`     | [If data is missing] {{< ui >}}Show NO DATA{{< /ui >}}<br>(以前は「{{< ui >}}Do not notify if data is missing{{< /ui >}}」)                           |
| `"on_missing_data": "resolve"`          | [If data is missing] {{< ui >}}Show OK{{< /ui >}}                                                                       |
| `"on_missing_data": "default"` sum または count 集計を使用する場合 | [If data is missing] {{< ui >}}Evaluate as 0{{< /ui >}} (またはその他のデフォルト値)                                  |
| `"on_missing_data": "default"` その他のすべての集計タイプを使用する場合 | [If data is missing] {{< ui >}}Show last known status{{< /ui >}} |

利用可能なすべてのフィールドについては、[API ドキュメント][1] を参照します。

以下は、これらのフィールドを含む JSON モニターの変更前と変更後の例です。

**変更前** 
{{< highlight yaml "hl_lines=11-12" >}}{ 
  "name": "CPU usage is high for host $host.value",  
    "type": "query alert",  
    "query": "avg(last_5m):100 - avg:system.cpu.idle{$host} > 90",  
    "message": "A high CPU usage has been detected for host $host.value, which can impact the system performance.",  
    "tags": [],  
    "options": {  
        "thresholds": { "critical": 90 },  
        "notify_audit": false,  
        "include_tags": false,  
        "notify_no_data": true,  
        "no_data_timeframe": 10  
    }  
}
{{< /highlight >}}


**変更後** 
{{< highlight yaml "hl_lines=11" >}}{
  "name": "CPU usage is high for host $host.value",  
    "type": "query alert",  
    "query": "avg(last_5m):100 - avg:system.cpu.idle{$host} > 90",  
    "message": "A high CPU usage has been detected for host $host.value, which can impact the system performance.",  
    "tags": [],  
    "options": {  
       "thresholds": { "critical": 90 },  
       "notify_audit": false,  
       "include_tags": false,  
       "on_missing_data": "show_and_notify_no_data"  
    }  
}  
{{< /highlight >}}

## モニターベースの SLO (サービスレベル目標) {#monitor-based-slos}

SLO は、このマッピングに従って稼働時間とダウンタイムを扱います。

| [On Missing Data] 設定 | モニターのステータス                 | SLO の扱い               |
|-------------------------------|--------------------------------|-----------------------------|
| {{< ui >}}Show OK{{< /ui >}}                       | [OK]                             | 稼働時間                      |
| {{< ui >}}Show No Data{{< /ui >}}                  | [No Data]                        | 稼働時間                      |
| {{< ui >}}Show No Data and Notify{{< /ui >}}       | [No Data]                        | ダウンタイム                    |
| {{< ui >}}Show last known status{{< /ui >}}        | 直前のステータス   | [OK] の場合は稼働時間<br>[Alert](アラート) の場合はダウンタイム |
| {{< ui >}}Evaluate as zero{{< /ui >}}              | しきい値設定による | [OK] の場合は稼働時間<br>[Alert] の場合はダウンタイム |

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.datadoghq.com/ja/api/latest/monitors/
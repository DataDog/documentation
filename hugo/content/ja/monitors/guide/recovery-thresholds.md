---
aliases:
- /ja/monitors/faq/what-are-recovery-thresholds
description: リカバリーしきい値を設定して、アラート状態からのモニターの復旧条件を追加し、アラートのフラッピングによるノイズを低減します。
further_reading:
- link: /monitors/types/metric/
  tag: ドキュメント
  text: メトリクスモニター
- link: /monitors/types/log/
  tag: ドキュメント
  text: ログモニター
title: リカバリーしきい値
---
## 定義 {#definition}

リカバリーしきい値は、モニターにアラート状態や警告状態からの復旧条件を追加するために使用するオプションのしきい値です。

リカバリーしきい値は、しきい値ベースのメトリクスモニターや、[Log][2]、[APM Trace Analytics][3]、[Audit Trail][4]、[CI][5]、[Error Tracking][6]、[Event][7]、[RUM][8] モニターなど、Datadog イベントプラットフォーム上に構築されたモニターで利用可能です。

## 動作 {#behavior}

リカバリーしきい値はモニターの復旧に条件を追加し、モニターはリカバリーしきい値を**通過**した場合にのみ復旧状態になります。リカバリーしきい値が設定されていない場合、アラート条件が満たされなくなった時点でモニターは復旧します。

復旧条件が満たされると、リカバリーしきい値も満たされます。復旧条件は、アラート条件によって異なります。

| アラート条件    | 復旧条件          |
|--------------------|-----------------------------|
| > アラートしきい値  | <= アラート復旧しきい値 |
| >= アラートしきい値 | < アラート復旧しきい値  |
| < アラートしきい値  | >= アラート復旧しきい値 |
| <= アラートしきい値 | > アラート復旧しきい値  |

## ユースケース {#use-case}

リカバリーしきい値は、フラッピングするモニターのノイズを低減します。これにより、復旧時にアラートを発したメトリクスが正常な状態に戻り、問題が解決したことをより確信できます。

## リカバリーしきい値の設定方法{#how-to-set-up-recovery-thresholds}

### ウェブサイト UI {#website-ui}

{{< ui >}}Set alert conditions{{< /ui >}} > {{< ui >}}Advanced Options{{< /ui >}}でモニターを作成する際に、アラートまたは警告のリカバリーしきい値を設定します。

### API {#api}

[API を使用してモニターを作成または編集][1]する際は、JSON モニターの `options.thresholds` 属性で `critical_recovery` 属性と `warning_recovery` 属性を使用します。

```text
"thresholds": {
                "critical": 80,
                "warning": 60,
                "critical_recovery": 70,
                "warning_recovery": 50
              }
```

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/api/v1/monitors/
[2]: /ja/monitors/types/log/
[3]: /ja/monitors/types/apm/?tab=traceanalytics
[4]: /ja/monitors/types/audit_trail/
[5]: /ja/monitors/types/ci/
[6]: /ja/monitors/types/error_tracking/
[7]: /ja/monitors/types/event/
[8]: /ja/monitors/types/real_user_monitoring/
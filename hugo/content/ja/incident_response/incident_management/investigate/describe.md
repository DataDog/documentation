---
aliases:
- /ja/service_management/incident_management/describe/
- /ja/incident_response/incident_management/describe
further_reading:
- link: /incident_response/incident_management/setup_and_configuration
  tag: ドキュメント
  text: '[Incident Settings](インシデント設定) でのインシデントのカスタマイズ'
- link: /incident_response/incident_management/notification
  tag: ドキュメント
  text: インシデント通知の設定
title: インシデントの説明
---
## 概要 {#overview}

どこで[インシデントを宣言][1]する場合でも、組織のインシデント管理プロセスに関与する他の人々と情報を共有するために、可能な限り詳細に説明することが重要です。インシデントの詳細には、以下の情報を含める必要があります。
- 何が起きたか
- なぜ起きたか
- インシデントに関連する属性

## インシデントの詳細 {#incident-details}

インシデントのステータスと詳細は、インシデントの [Overview](概要) タブで更新できます。インシデント内では、[Overview] タブに、インシデントの概要、顧客への影響、影響を受けるサービス、インシデント対応者、根本原因、検出方法、重大度などの関連情報を入力し、チームがインシデントの調査と解決に必要な情報をすべて得られるようにします。

影響セクションを更新して、顧客への影響（開始時刻と終了時刻を含む）を記録します。これらの影響はインシデント分析に反映され、組織がビジネスに対するインシデントの影響を分析するのに役立ちます。

独自のカスタムインシデントフィールドは、[Incident Settings Property Fields][2](インシデント設定のプロパティフィールド) ページで定義できます。

<!-- vale Datadog.words_case_insensitive = NO -->
### ライフサイクル {#status-levels}
<!-- vale Datadog.words_case_insensitive = YES -->

インシデントタイプによって、対応者が選択できるステータスが決まります。**[Active](アクティブ)** と **[Stable](安定)** は、組み込みの **[Live](ライブ)** ステータスです。**[Resolved](解決済み)** とオプションの **[Completed](完了)** ステータスは、それぞれ即時対応とフォローアップ作業の終了を示します。対応プロセスに合わせて利用可能なステータスを調整するには、[インシデントタイプのカスタムステータスを設定][3]します。

* [Active]: 他の人々に影響を及ぼしているインシデント。
* [Stable]: 他の人々への影響は解消されたものの、調査は完了していないインシデント。
* [Resolved]: 他の人々への影響が解消され、調査も完了したインシデント。
* [Completed]: すべての修復作業が完了。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/incident_response/incident_management/declare
[2]: https://app.datadoghq.com/incidents/settings#Property-Fields
[3]: /ja/incident_response/incident_management/setup_and_configuration/information/#status-levels
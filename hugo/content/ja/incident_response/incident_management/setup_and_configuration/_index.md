---
aliases:
- /ja/monitors/incident_management/notification_rules
- /ja/monitors/incident_management/incident_settings
- /ja/service_management/incident_management/incident_settings/
- /ja/incident_response/incident_management/incident_settings
description: Incident Management エクスペリエンスの設定とカスタマイズ
title: セットアップと構成
---
## 概要 {#overview}

[Incident Settings][1](インシデント設定) を使用して、組織全体の Incident Management エクスペリエンスをカスタマイズします。これらの設定により、Incident Management の使用方法を既存のプロセスに合わせることができます。

## インシデントタイプ {#incident-types}

インシデントタイプを使用すると、インシデントのクラスごとに異なる設定を適用できます。セキュリティインシデントへの対応は、サービス障害への対応とは大きく異なる場合があります。インシデントタイプを使用すると、各対応をカスタマイズできます。

インシデントタイプを作成するには: 
1. [Incidents Settings][1](インシデント設定) ページに移動します。
1. [**Add Incident Type**](インシデントタイプを追加) をクリックします。
1. [Incident Type Name](インシデントタイプ名) を指定します。
1. (任意) 説明を追加します。

## グローバル設定 {#global-settings}

| 設定     | 説明    |
| ---  | ----------- |
| [Analytics&nbsp;Dashboard](分析ダッシュボード) | [Incidents](インシデント) ホームページの [Analytics](分析) ボタン用のダッシュボードをカスタマイズします。デフォルトでは、[Analytics][1] 用のテンプレートである [Incident Management Overview](インシデント管理の概要) ダッシュボードにリンクしています。|
| [Monitor&nbsp;Automations](モニター自動化)| モニターがトリガーされたときにインシデントを自動作成するため、[モニターの通知メッセージ][2]で使用できるインシデントの @メンションを作成します。|

## インシデント対応のカスタマイズ {#customize-incident-response}

{{< whatsnext desc="以下について、追加のカスタマイズを設定します。">}}
    {{< nextlink href="/incident_response/incident_management/setup_and_configuration/information" >}}[Information](情報){{< /nextlink >}}
    {{< nextlink href="/incident_response/incident_management/setup_and_configuration/integrations" >}}[Integrations](統合){{< /nextlink >}}
    {{< nextlink href="/incident_response/incident_management/post_incident/follow-ups" >}}[Follow-ups](フォローアップ){{< /nextlink >}}
    {{< nextlink href="/incident_response/incident_management/setup_and_configuration/notification_rules" >}}[Notification Rules](通知ルール){{< /nextlink >}}
    {{< nextlink href="/incident_response/incident_management/setup_and_configuration/property_fields" >}}[Property Fields](プロパティフィールド){{< /nextlink >}}
    {{< nextlink href="/incident_response/incident_management/setup_and_configuration/transition_forms" >}}[Transition Forms](移行フォーム){{< /nextlink >}}
    {{< nextlink href="/incident_response/incident_management/setup_and_configuration/responder_roles" >}}[Responder Roles](レスポンダーの役割){{< /nextlink >}}
    {{< nextlink href="/incident_response/incident_management/setup_and_configuration/templates" >}}[Templates](テンプレート){{< /nextlink >}}
    {{< nextlink href="/incident_response/incident_management/setup_and_configuration/automations" >}}[Automations](自動化){{< /nextlink >}}
{{< /whatsnext >}}

[1]: https://app.datadoghq.com/incidents/settings
[2]: /ja/monitors/notify/
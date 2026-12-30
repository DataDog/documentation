---
aliases:
- /ja/service_management/incident_management/guides/statuspage
- /ja/service_management/incident_management/integrations/statuspage/
- /ja/incident_response/incident_management/integrations/statuspage/
further_reading:
- link: integrations/statuspage/
  tag: ドキュメント
  text: Atlassian Statuspage インテグレーションをインストールする
- link: https://app.datadoghq.com/integrations/statuspage
  tag: アプリ
  text: アプリ内の Statuspage インテグレーションタイル
- link: monitors/guide/integrate-monitors-with-statuspage/
  tag: ガイド
  text: モニターと Statuspage の統合
- link: /synthetics/notifications/statuspage/
  tag: ドキュメント
  text: Synthetic テストモニターを Statuspage と統合する
title: Atlassian Statuspage を Datadog インシデント管理と統合する
---
## 概要 {#overview}

Atlassian の Statuspage は、組織のサービスのリアルタイムのステータスをウェブページ上で伝えます。インテグレーションを有効にすると、Datadog のインシデント管理プラットフォーム内で Statuspage のインシデントを自動的にリンクして更新できます。インシデントコマンダーまたはレスポンダーは、以下のことができます。
- 正確で最新の情報を含む、顧客向けのメッセージを送信する
- Datadog プラットフォームを離れずに、インシデントの調査中に Statuspage を更新する
- Datadog のインシデントと、リンクされた Statuspage のインシデントを同時に解決する

## 前提条件 {#prerequisites}

[Statuspage インテグレーションタイル][1]からインテグレーションをインストールします。詳細については、[Statuspage インテグレーション][2]のドキュメントを参照してください。

インシデント管理で Atlassian Statuspage インテグレーションを有効にするには、Incident Settings Write 権限を持つロールが必要です。

## セットアップ {#setup}

1. [Integration Settings page][3]で、Atlassian Statuspage インテグレーションを探します。
1. [**Enable Atlassian Statuspage incident creation**](Atlassian Statuspage インシデントの作成を有効にする)をオンにします。

## Statuspage インシデントを追加{#add-a-statuspage-incident}

Statuspage インシデントを追加するには、Incidents Write および Integrations Read 権限を持つロールが必要です。

1. [Incidents page][4]で、既存のインシデントを開きます。
1. インシデントページの上部で、[**Add a Statuspage incident**](Statuspage インシデントを追加)をクリックします。
1. [Select a Statuspage](Statuspage を選択)、[Incident name](インシデント名)、[Incident status](インシデントのステータス)など、すべての必須フィールドに入力します。影響を受ける Statuspage コンポーネントを指定することもできます。

{{< img src="incident_response/incident_management/guides/statuspage/add_update_statuspage_form.png" alt="[Select a Statuspage]、[Incident name]、[Incident status] の必須フィールドを含む、Statuspage インシデントを追加または更新するためのフォーム" style="width:70%;" >}}

## ステータスの更新{#update-status}

Statuspage をインシデントに追加した後は、インシデントが解決するまで Statuspage を更新できます。

{{< img src="incident_response/incident_management/guides/statuspage/update_status_modal.png" alt="リンクされた Statuspage インシデントと、[Update Statuspage incident](Statuspage インシデントを更新)オプションを強調表示したインシデントの例" style="width:80%;" >}}

1. [Incidents page][4]で、更新したいインシデントを開きます。
1. 追加した Statuspage を探し、ボタンをクリックしてインテグレーションモーダルを開きます。Statuspage インテグレーションのリンク解除、影響範囲の変更、または Statuspage の更新を行うことができます。
1. [**Update Statuspage**](Statuspage を更新)をクリックして、リンクされた Statuspage の詳細を開き、変更を加えます。
1. [**Update**](更新)をクリックして、Statuspage インシデントを更新します。

## 関連資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/integrations/statuspage
[2]: /ja/integrations/statuspage/
[3]: https://app.datadoghq.com/incidents/settings?section=integrations
[4]: https://app.datadoghq.com/incidents
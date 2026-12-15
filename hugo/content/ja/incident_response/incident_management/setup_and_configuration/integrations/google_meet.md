---
description: Datadog インシデント用の Google Meet 会議をワンクリックまたは自動で作成し、AI による会議の要約とライブ文字起こしノートブックを生成します。
further_reading:
- link: /incident_response/incident_management/setup_and_configuration/integrations
  tag: ドキュメント
  text: インシデントインテグレーション設定
- link: /integrations/google-meet-incident-management/
  tag: ドキュメント
  text: Google Meet インシデント管理インテグレーション
- link: /incident_response/incident_management/investigate/meeting_summaries_and_transcripts
  tag: ドキュメント
  text: 会議の要約と文字起こし
title: Google Meet と Datadog Incident Management の統合
---
## 概要 {#overview}

Datadog Incident Management 向けの Google Meet インテグレーションを使用すると、チームはインシデント用の Google Meet 会議を開始できます。定義した条件に基づいて、ワンクリックまたは自動で会議を作成できます。また、インシデントの Google Meet 会議のライブ文字起こしノートブックや AI による要約を生成できます。

## 前提条件 {#prerequisites}

Incident Management の Google Meet 機能を使用するには、まず [Google Meet Incident Management インテグレーションをインストール][1] する必要があります。

インストール後、**[Incident Response > Incident Management > Settings > Integrations][2]**(インシデント対応 > インシデント管理 > 設定 > インテグレーション) に移動し、Incident Management 向けの Google Meet 機能を設定します。

## Google Meet 会議 {#google-meet-meetings}

### ワンクリックでの会議作成 {#one-click-meeting-creation}

インシデント用に Google Meet 会議のワンクリック作成を有効にするには:

1. [**Settings > Integrations**][2](設定 > インテグレーション) に移動し、[**Google Meet**] を選択します。
2. [**Enable Google Meet creation**](Google Meet の作成を有効にする) をオンにします。
3. 設定を保存します。

Google Meet 会議のワンクリック作成を有効にした後、インシデントヘッダーの [**Start Google Meet**](Google Meet を開始) をクリックして会議を開始します。ブラウザ経由で会議に参加するページにリダイレクトされます。

### 会議の自動作成 {#automatic-meeting-creation}

インシデント用に、条件に基づく Google Meet 会議の自動作成を有効にするには:

1. [**Settings > Integrations**][2] に移動し、[**Google Meet**] を選択します。
2. [**Enable Google Meet creation**] をオンにします。
   1. [**Automatically create Google Meet meetings**](Google Meet 会議を自動的に作成する) をオンにします。
   2. (任意) Google Meet 会議を作成するインシデントの条件を指定します。条件を空白のままにすると、Google Meet 会議がまだないインシデントに何らかの変更が加わったときに、Google Meet 会議が作成されます。
3. 設定を保存します。

### Slack ブックマーク {#slack-bookmark}

インシデントの Google Meet 会議を、そのインシデントの Slack チャンネルのブックマークに追加するには:

1. [**Settings > Integrations**][2] に移動し、[**Slack**] を選択します。
2. [**Add important links to the incident channel's bookmarks**](インシデントチャンネルのブックマークに重要なリンクを追加する) をオンにします。
3. 設定を保存します。

インシデントに Slack チャンネルがある場合、Datadog はそのチャンネルに Google Meet 会議のブックマークを追加します。

その他の Slack 機能については、[Slack と Datadog Incident Management の統合][3] を参照してください。

### 会議の要約と文字起こし {#meeting-summaries}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">会議の要約とライブ文字起こしは、選択した Datadog サイトでは利用できません ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

Incident AI は、インシデントの Google Meet 会議の要約を生成し、必要に応じて会議のライブ文字起こしを Datadog ノートブックに保存できます。

<div class="alert alert-info">会議の要約が有効になっている場合、Datadog の <a href="https://www.datadoghq.com/legal/subprocessors/">サブプロセッサ</a> が会議の音声を録音して文字起こしします。保持期間の詳細については、会議の要約と文字起こしの <a href="/incident_response/incident_management/investigate/meeting_summaries_and_transcripts/#retention-and-deletion">保持と削除</a> を参照してください。</div>

#### 会議の要約と文字起こしの前提条件 {#prerequisites-for-meeting-summaries-and-transcripts}

- 組織で AI 機能が有効になっている必要があります。
- インシデント設定を編集する権限を持つアカウントを使用する必要があります。

**注**: [**Generate meeting transcripts**](会議の文字起こしを生成) 設定が利用できない場合は、[Datadog Support][4] にお問い合わせください。

#### 会議の要約と文字起こしの有効化 {#enable-meeting-summaries-and-transcripts}

インシデントの Google Meet 会議で要約と文字起こしを有効にするには:

1. [**Settings > Integrations**][2] に移動し、[**Google Meet**] を選択します。
2. [**Enable Google Meet creation**] をオンにします。
3. [**Generate AI meeting summaries**](AI による会議の要約を生成) をオンにします。
4. (任意) 会議のライブ文字起こしを保存するには、[**Generate AI meeting summaries**] の下に表示される [**Generate meeting transcripts**] をオンにします。
5. (任意) 特定のインシデントが要約されないようにする条件を追加します。
6. 設定を保存します。

要約の確認、文字起こしの表示、文字起こしノートブックへのアクセス管理、文字起こし担当者の再招待については、[会議の要約と文字起こし][5] を参照してください。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/integrations/google-meet-incident-management/
[2]: https://app.datadoghq.com/incidents/settings?section=integrations
[3]: /ja/incident_response/incident_management/setup_and_configuration/integrations/slack
[4]: /ja/help/
[5]: /ja/incident_response/incident_management/investigate/meeting_summaries_and_transcripts
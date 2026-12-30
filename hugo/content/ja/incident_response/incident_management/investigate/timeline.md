---
aliases:
- /ja/service_management/incident_management/investigate/timeline/
further_reading:
- link: /incident_response/incident_management/investigate/
  tag: ドキュメント
  text: インシデントの調査
title: タイムライン
---
## 概要 {#overview}

{{< img src="/incident_response/incident_management/investigate/timeline/timeline_tab.png" alt="[Timeline](タイムライン) タブを表示しているインシデントの例" style="width:100%;" >}}

インシデントタイムラインは、インシデント発生中に行われた作業に関する主要な情報源です。アクションが実行されると、変更内容、変更を行った担当者、および変更が行われた時間を記録するために、時系列順に新しいセルがタイムラインに追加されます。

デフォルトでは、タイムラインのセルは `oldest first` 順に並びますが、タイムライン上部のボタンで `newest first` 順に変更できます。

## コンテンツタイプ {#content-types}

各セルには、そのセルに含まれる情報の種類を示す独自のコンテンツタイプがあります。

|  コンテンツタイプ      | 説明                                                                                            |
| ------------------ | ------------------------------------------------------------------------------------------------------ |
| レスポンダーノート     | インシデントレスポンダーが手動で作成したノート。レスポンダーノートには以下のサブタイプがあります。<br>- *グラフ*: レスポンダーノートには 1 つ以上の Datadog グラフが含まれます<br>- *リンク*: レスポンダーノートにはハイパーリンクが含まれます<br>- *コード*: レスポンダーノートには、コードブロック用の Markdown 構文で囲まれたテキストが含まれます
| インシデント更新    | インシデントのプロパティ (ステータスや重大度を含む) またはその影響に加えられた変更。
| インテグレーション更新 | Incident Management 製品の[インテグレーション][1]を通じて行われた変更。
| タスク               | [Incident Details](インシデント詳細) ページの [Post-Incident](インシデント後) セクションでインシデントタスクに加えられた変更。
| 通知送信済み  | インシデントレスポンダーによって手動通知が送信された際の更新。
| 会議チャット       | ビデオ会議のチャットで送信されたメッセージ。
| 会議の要約    | 会議中および会議後に投稿される、AI(人工知能) が生成したインシデント会議の要約。[会議の要約][2]を参照してください。
| 会議の文字起こし | 録画ステータス **LIVE** または **ENDED** が付いた、会議のライブ文字起こしノートブックへのリンク。[ライブ会議の文字起こし][3]を参照してください。

### レスポンダーノート {#responder-notes}

[Incident Details] ページのセクションタブの下にあるテキストボックスを使用して、タイムラインにレスポンダーノートを直接追加します。[Slackからタイムラインに][4]レスポンダーノートを追加することもできます。レスポンダーノートの作成時にタイムスタンプをカスタマイズすることで、タイムラインの時系列において過去の時点に関連していた重要な情報を記録できます。

作成したレスポンダーノートについては、内容やタイムスタンプを編集したり、ノートを完全に削除したりできます。特定のセルへのリンクをコピーして、チームメイトと共有することもできます。

### Graph cells {#graph-cells}

グラフ定義は、[Organization Settings][5](組織設定) で有効になっている場合、グラフの共有 URL を使用して保存されます。グラフセルがタイムラインに追加されてから 24 時間は、Dashboards、Notebooks、その他のページにあるものと同じ、完全にインタラクティブなホバーステートが保持されます。タイムラインに追加されてから 24 時間が経過すると、グラフは、そのグラフが表示していた内容をキャプチャした静止画像に置き換わります。これは、保持期間の短いデータを持つグラフについて、ライブデータが期限切れになった後でも閲覧できるバックアップを確実に確保するためです。

### 画像 {#images}

Datadog でホストされる画像をアップロードするには、タイムラインの上にあるテキストボックスに画像ファイルをドロップします。これにより、画像がタイムライン内の個別のセルとして追加されます。

既存のセルに画像を追加することもできます:  
{{< img src="/incident_response/incident_management/investigate/timeline/timeline_cell_add_image.png" alt="画像の説明" style="width:100%;" >}}
1. 鉛筆アイコンをクリックして、セルを編集します。 
2. 画像アイコンをクリックし、ファイルディレクトリから画像を選択します。 
3. Datadog でホストする画像をアップロードするには、以下のいずれかのオプションを使用できます。 
    * 画像ファイルをアップロードエリアにドロップします。
    * [**Choose File**](ファイルを選択) をクリックし、ファイルディレクトリから画像を選択します。
    * 一般公開されている画像の URL を貼り付けます。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: /ja/incident_response/incident_management/#integrations
[2]: /ja/incident_response/incident_management/investigate/meeting_summaries_and_transcripts/#meeting-summaries
[3]: /ja/incident_response/incident_management/investigate/meeting_summaries_and_transcripts/#live-meeting-transcripts
[4]: /ja/integrations/slack/?tab=slackapplicationus#using-datadog-incidents
[5]: https://app.datadoghq.com/organization-settings/public-sharing/settings
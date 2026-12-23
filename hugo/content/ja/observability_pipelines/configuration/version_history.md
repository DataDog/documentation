---
description: パイプラインのバージョンを表示し、バージョン間の変更を比較します。
disable_toc: false
further_reading:
- link: observability_pipelines/configuration/update_existing_pipelines/
  tag: ドキュメント
  text: 既存のパイプラインを更新する
- link: observability_pipelines/configuration/export_and_import_pipeline_configurations/
  tag: ドキュメント
  text: パイプライン構成を JSON または Terraform 形式でエクスポートまたはインポートする
- link: observability_pipelines/configuration/set_up_pipelines/
  tag: ドキュメント
  text: パイプラインをセットアップする
title: パイプラインのバージョン履歴
---
## 概要{#overview}

パイプラインに変更をデプロイするたびに、Observability Pipelines はそのパイプラインの新しいバージョンを保存します。[**Version History**](バージョン履歴) タブを使用して、誰がいつパイプラインを変更したかを確認し、バージョン間の変更を確認します。

## パイプラインのバージョン履歴を表示する{#view-the-version-history-of-a-pipeline}

1. [Observability Pipelines][1] に移動します。
1. パイプラインを選択します。
1. [**Version History**] タブをクリックします。

ページ左側にはパイプラインのバージョンが一覧表示され、最新のバージョンが一番上に表示されます。Observability Pipelines は、各パイプラインにつき最大 50 バージョンまで保持します。各バージョンには、バージョン番号、作成日、および作成したユーザーまたはサービスアカウントが表示されます。

バージョンを選択すると、そのパイプライングラフが表示されます。グラフのヘッダーには、バージョン番号、作成したユーザーまたはサービスアカウント、および作成日時が表示されます。

{{< img src="observability_pipelines/version_history/version_history_tab.png" alt="3 つのバージョンが一覧表示された [Version History] タブと、追加および削除されたコンポーネントが強調表示されたバージョン 2 のパイプライングラフ。" style="width:100%;" >}}

## バージョンの変更を確認する{#review-changes-in-a-version}

あるバージョンのパイプライングラフには、前のバージョンからの変更が表示されます。たとえば、バージョン 2 にはバージョン 1 からの変更が表示されます。グラフ内のコンポーネントには、変更に基づいてラベルが付けられます。

| ラベル | 説明 |
|-------|-------------|
| **追加** | このバージョンで新しく追加されたコンポーネントです。|
| **削除** | 前のバージョンにはありましたが、このバージョンにはないコンポーネントです。|
| **変更** | 両方のバージョンに存在しますが、構成が変更されたコンポーネントです。|
| **移動**    | 両方のバージョンに存在しますが、構成内の位置が異なるコンポーネントです。|

### 変更の概要を表示する {#see-a-summary-of-changes}

グラフ上部にある [**Since Version N**](バージョン N 以降) の概要には、追加および削除されたコンポーネントの数が表示されます。変更の全リストを表示するには、次の操作を行います。

1. 概要(例: [**5 added 4 removed**])をクリックします。
1. [**Show**](表示) ドロップダウンメニューを使用して、変更の種類でリストをフィルタリングします。
1. 項目をクリックすると、関連するコンポーネントが表示されます。

リスト内の各変更には、コンポーネント名、コンポーネントタイプ (ソース、プロセッサグループ、プロセッサ、または宛先)、および追加、削除、変更のいずれであるかが表示されます。

{{< img src="observability_pipelines/version_history/changes_dropdown.png" alt="追加および削除されたソース、プロセッサグループ、宛先を一覧表示する変更概要ドロップダウン。" style="width:60%;" >}}

### コンポーネントの構成を比較する{#compare-the-configuration-of-a-component}

バージョン間で単一のコンポーネントの構成を比較するには、次の操作を行います。

1. コンポーネントの **</>** アイコンをクリックします。
1. [**Diff**](差分) をクリックして、前のバージョンの構成と選択したバージョンの構成を並べて表示します。比較では、削除された行が赤で、追加された行が緑で強調表示されます。[**JSON**] をクリックすると、比較なしでコンポーネントの構成を確認できます。

追加されたコンポーネントの場合、差分には完全な構成が新しい行として表示されます。

{{< img src="observability_pipelines/version_history/source_diff.png" alt="追加された HTTP/S Server ソースの差分。構成が追加された行として表示されています。" style="width:80%;" >}}

削除されたコンポーネントの場合、差分には完全な構成が削除された行として表示されます。

{{< img src="observability_pipelines/version_history/removed_component_diff.png" alt="削除された Spike Protection プロセッサグループの差分。構成が削除された行として表示されています。" style="width:80%;" >}}

変更されたコンポーネントの場合、差分では変更された行が強調表示されます。

{{< img src="observability_pipelines/version_history/modified_component_diff.png" alt="変更された Spike Protection プロセッサの差分。変更された表示名が強調表示されています。" style="width:80%;" >}}

### 完全なパイプライン構成を比較する {#compare-the-full-pipeline-configuration}

あるバージョンの構成全体を前のバージョンと比較するには、[**View Diff**](差分を表示) をクリックします。パイプラインの JSON 構成が左右に並んで表示され、左側に前のバージョン、右側に選択したバージョンが表示されます。変更された行が強調表示されます。

{{< img src="observability_pipelines/version_history/view_diff.png" alt="バージョン 1 と比較したバージョン 2 の JSON 構成を表示する [View Diff] ウィンドウ。" style="width:100%;" >}}

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/observability-pipelines
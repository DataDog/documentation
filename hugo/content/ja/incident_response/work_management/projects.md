---
aliases:
- /ja/service_management/case_management/projects/
- /ja/incident_response/case_management/projects/
disable_toc: false
further_reading:
- link: incident_response/work_management/create_work_item
  tag: ドキュメント
  text: 作業項目を作成する
- link: https://www.datadoghq.com/blog/forms-case-management-requests/
  tag: ブログ
  text: Datadog Forms と Case Management によるリクエストフローの簡素化
title: プロジェクト
---
## 概要 {#overview}

プロジェクトは、一連の作業項目を保持するコンテナオブジェクトです。チーム、サービス、イニシアチブなど、組織にとって意味のあるグループに基づいて作業を整理します。各プロジェクトの作業項目は互いに分離されているため、関連する作業に集中できます。

## プロジェクトの作成 {#create-a-project}

プロジェクトを作成するには: 
1. [Projects](プロジェクト) ビューで [**New Project**](新規プロジェクト) を選択するか、左側のナビゲーションバーにある [**+**] アイコンをクリックします。このアイコンは [*Your Projects*](マイプロジェクト) の横にあります。
1. プロジェクト名とキーを入力します。プロジェクトキーは 1 文字から 10 文字である必要があります。作業項目の ID 番号には、例えば `NOC-123` のように、文字の組み合わせが接頭辞として付加されます。プロジェクトキーは変更できません。
1. [**Create Project**](プロジェクトを作成) をクリックします。

## プロジェクトの削除 {#delete-a-project}

<div class="alert alert-danger">削除された作業項目は復元できません。</div>

プロジェクトの [Settings](設定) ページからプロジェクトを削除できます。

プロジェクトを削除すると、その中のすべての作業項目も削除されます。作業項目を保持したい場合は、削除する前に作業項目を別のプロジェクトに移動することを Datadog は推奨しています。

プロジェクトを削除すると、そのプロジェクトに関連付けられているイベント相関パターンは自動的に無効になります。Datadog Workflows を通じた作業項目の作成や、モニターの `@case` メンションなど、その他の自動化も、リンクされたプロジェクトを削除すると機能しなくなります。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}
---
disable_toc: false
further_reading:
- link: /security/cloud_siem/detect_and_monitor/custom_detection_rules/create_rule
  tag: ドキュメント
  text: カスタムルールを作成する
title: バージョン履歴
---
## 概要 {#overview}

{{< img src="/security/security_monitoring/detection_rules/rule_version_history_20250207.png" alt="GitHub OAuth アクセストークンの侵害のバージョン履歴が表示されています" style="width:80%;" >}}

ルールのバージョン履歴は次の目的で使用します。

- 検出ルールの過去のバージョンを表示し、時間の経過に伴う変更を把握する。
- コラボレーションを改善するため、誰が変更を行ったかを確認する。
- 差分付きのバージョンを比較し、変更内容と影響を分析する。

## ルールのバージョン履歴を表示する {#see-version-history-of-a-rule}

ルールのバージョン履歴を表示するには、次のようにします。
1. [Detection Rules][1]に移動します。
1. 目的のルールをクリックします。
1. ルールエディターで{{< ui >}}Version History{{< /ui >}}をクリックして、過去の変更を確認します。
1. 特定のバージョンをクリックすると、行われた変更を確認できます。
1. {{< ui >}}Open Version Comparison{{< /ui >}}をクリックして、バージョン間の変更点を確認します。
1. 比較する2つのバージョンを選択します。
    - 赤色で強調表示されているデータは、変更または削除されたデータを示します。
    - 緑色で強調表示されているデータは、追加されたデータを示します。
1. 比較を同じパネルに表示するには、{{< ui >}}Unified{{< /ui >}}をクリックします。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/security/siem/rules
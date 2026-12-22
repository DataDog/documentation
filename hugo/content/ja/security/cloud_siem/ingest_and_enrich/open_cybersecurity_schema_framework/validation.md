---
description: OCSF 検証メトリクスと指摘事項ログを使用して、セキュリティログのマッピング品質を評価し、改善します。
disable_toc: false
further_reading:
- link: /security/cloud_siem/ingest_and_enrich/open_cybersecurity_schema_framework/
  tag: ドキュメント
  text: Cloud SIEM における Open Cybersecurity Schema Framework
- link: /security/cloud_siem/ingest_and_enrich/open_cybersecurity_schema_framework/ocsf_processor/
  tag: ドキュメント
  text: OCSF プロセッサの構成
- link: /logs/log_configuration/pipelines/
  tag: ドキュメント
  text: ログ処理パイプライン
title: OCSF ログ品質の監視
---
## 概要 {#overview}

Cloud SIEM は、OCSF にマッピングされたセキュリティログのサンプルを、各ログで宣言されたスキーマに対して検証します。[Cloud SIEM - OCSF Log Quality dashboard][3]は、マッピングに問題があるソースの特定と、変更後のログ品質の追跡に役立ちます。スキーマとサポートされているパイプラインの詳細については、[Open Cybersecurity Schema Framework in Cloud SIEM][1] を参照してください。

## 検証出力の構成 {#configure-validation-outputs}

1. **[Security](セキュリティ)** > **Cloud SIEM** > **[Settings](設定)** > [**[OCSF Validation](OCSF 検証)**][2] に移動します。
1. **[Enable OCSF validation outputs](OCSF 検証出力を有効にする)**をオンにして、検証メトリクスを組織に送信します。この設定はデフォルトでオンになっています。
1. 必要に応じて、**[Send detailed finding logs](詳細な指摘事項ログを送信する)**をオンにして、サンプリングされたレコードで見つかった検証エラーや警告ごとのログを受信します。この設定はデフォルトでオフになっています。

指摘事項ログを受信するには、検証出力を有効にする必要があります。検証出力をオフにすると、メトリクスと指摘事項ログの両方が停止します。変更はそれ以降の検証結果に反映され、既存のメトリクスとログは保持設定に従って引き続き利用できます。

## OCSF Log Quality ダッシュボードの確認 {#explore-the-ocsf-log-quality-dashboard}

[Cloud SIEM - OCSF Log Quality dashboard][3] を開き、検証結果が含まれる期間を選択します。`source` および `ocsf_version` フィルターを使用して、ログソースとスキーマバージョンに絞り込みます。`error_type` および `warning_type` フィルターを使用すると、対応する分析ウィジェットの表示対象を絞り込めます。ダッシュボードの件数と割合は、ソースからのすべてのログではなく、サンプリングされたログを表しています。

{{< img src="security/security_monitoring/ocsf/validation_dashboard.png" alt="フィルターと [Validation Quality] ウィジェットを表示する Cloud SIEM OCSF Log Quality ダッシュボードの上部" style="width:100%;" >}}

| ダッシュボードセクション | 表示内容 | 使用方法 |
| --- | --- | --- |
| [Validation Quality](検証品質) | - サンプリングされたログ、有効なログ、無効なログの件数<br />- アクティブな OCSF ソース<br />- 検証成功率(エラーのないサンプリングされたログの割合)<br />- 必須フィールドの平均カバレッジ(サンプリングされたログに存在する必須 OCSF フィールドの平均割合) | 成功率の推移を件数やフィールドカバレッジと比較し、品質が向上しているかどうかを確認します。|
| [Attribute Coverage](属性カバレッジ) | 必須フィールドと推奨フィールドの平均カバレッジの推移、およびソース別の平均カバレッジと最小カバレッジ。カバレッジは、フィールドの値が正しいかどうかではなく、フィールドが存在するかどうかを測定します。| フィールドが欠落しているソースを特定し、その平均カバレッジを観測された最低カバレッジと比較します。|
| [Failed Log Validation Groups](失敗したログ検証グループ) | 無効なサンプリングされたログが最も多いソースと、繰り返し発生する検証エラーログのパターン。ログパターンを表示するには、詳細な指摘事項ログを有効にする必要があります。| 影響を受けているソースを特定し、繰り返される失敗を調査します。|
| [Error Analysis](エラー分析) | エラータイプ別およびソース別の検証エラー数と、エラータイプ別の推移。エラーを含むログは無効であり、1 つのログから複数のエラーが発生する場合があります。| 最も一般的なスキーマの失敗と、それが影響を及ぼすソースを特定します。エラー数が無効なログの数を超える場合があります。|
| [Warning Analysis](警告分析) | 警告タイプ別およびソース別の警告数。それ以外は有効なログにも警告が発生する場合があり、1 つのログから複数の警告が発生する場合があります。| 検証エラーに対処した後、潜在的な品質のギャップを確認します。|

ダッシュボードにデータが表示されない場合は、選択した期間、ソースに OCSF にマッピングされたログがあるかどうか、検証出力が有効かどうかを確認します。データがないからといって、すべてのログが有効であるとは限りません。

### 検証に失敗したソースの調査 {#investigate-a-failed-source}

1. [OCSF Log Quality dashboard][3] で、`source` フィルターを無効なログがあるソース、またはフィールドカバレッジが低いソースに設定します。
1. ダッシュボードの **[Error Analysis]** セクションで、最も多いエラータイプを特定します。詳細な指摘事項ログが有効な場合は、**[Failed Log Validation Groups]** セクションの **[Validation Error Log Patterns](検証エラーログパターン)** を調査するか、Logs Explorer で `service:ocsf-runtime-validation` とソースを検索します。指摘事項ログには、検証メッセージ、タイプ、OCSF 属性パス、サンプリングされた元のログへの `log_url` リンクが含まれます。
1. 元のログを開き、その `ocsf` 属性を調査します。影響を受けたフィールドを、そのログのクラスとバージョンに対応する OCSF スキーマと比較します。`log_url` リンクは元のログを参照します。このログが引き続き利用可能で、アクセス権があることが必要です。
1. [カスタム OCSF プロセッサ][5] などの編集可能なソースマッピングを修正するか、ソースデータと関連する[インテグレーションパイプライン][4]を確認します。その後、次回以降の検証を実行した結果を、このソースの以前の結果と比較します。

## 詳細情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/security/cloud_siem/ingest_and_enrich/open_cybersecurity_schema_framework/
[2]: https://app.datadoghq.com/security/configuration/siem/ocsf
[3]: https://app.datadoghq.com/dash/integration/32530/cloud-siem---ocsf-log-quality
[4]: /ja/logs/log_configuration/pipelines/?tab=source#integration-pipelines
[5]: /ja/security/cloud_siem/ingest_and_enrich/open_cybersecurity_schema_framework/ocsf_processor/
---
disable_toc: false
further_reading:
- link: https://www.datadoghq.com/blog/detection-as-code-cloud-siem/
  tag: ブログ
  text: Datadog Cloud SIEM を使用して、コードとしての検出を構築、テスト、およびスケールする
- link: https://www.datadoghq.com/blog/cloud-siem-mitre-attack-map/
  tag: ブログ
  text: Datadog Cloud SIEM MITRE ATT&CK マップを使用して、検出カバレッジを強化するためのギャップを特定する
- link: https://www.datadoghq.com/blog/building-security-coverage-for-cloud-environments/
  tag: ブログ
  text: クラウド環境に十分なセキュリティカバレッジを構築する
- link: https://www.datadoghq.com/blog/writing-datadog-security-detection-rules/
  tag: ブログ
  text: Datadog Cloud SIEM でカスタム検出ルールを作成するためのベストプラクティス
- link: https://learn.datadoghq.com/courses/cloud-siem-detect-investigate-threats
  tag: ラーニングセンター
  text: Cloud SIEM で脅威を検出および調査する
- link: https://learn.datadoghq.com/courses/cloud-siem-custom-rules
  tag: ラーニングセンター
  text: カスタム Cloud SIEM 検出ルールを作成する
title: 検出とモニター
---
## 概要 {#overview}

Datadog テレメトリを監視し、[すぐに使える検出ルール](#out-of-the-box-detection-rules)を使用するか、[カスタムルールを作成](#custom-detection-rules)して脅威を検出します。脅威が検出されると、セキュリティシグナルが生成されます。さらに、[抑制](#suppressions)を追加して検出ルールを調整し、特定の条件下でシグナルが生成されないようにすることができます。これにより、生成されるセキュリティシグナルの精度と関連性を向上させることができます。

{{< img src="security/security_monitoring/detection_rules/detection_rule_side_panel.png" alt="シグナルをトリガーする条件が表示されている検出ルールのサイドパネル" style="width:100%;" >}}

## 検出ルール {#detection-rules}

### すぐに使える検出ルール {#out-of-the-box-detection-rules}

Cloud SIEM では、[すぐに使える検出ルール][1]の広範なリストを提供しています。Cloud SIEM コンテンツパックを有効にして構成すると、すぐに使える検出ルールによって、ログ、Audit Trail イベント、および Event Management イベントの分析が自動的に開始されます。

すぐに使える検出ルールを編集して、以下を行うことができます。

- ルールの名前を変更します。
- クエリを拡張します。元のクエリは編集できませんが、カスタムクエリを追加することは可能です。
- 重大度の設定を {{< ui >}}Set conditions{{< /ui >}} セクション内で変更します。
- プレイブックを変更します。

#### ルールの健全性を評価する {#assess-rule-health}

{{< callout url="#" btn_hidden="true" header="プレビュー">}}
ルールの健全性に関するインサイトはプレビュー版です。
{{< /callout >}}

ビジネスニーズが時間の経過とともに変化するにつれて、ルールの有効性が低下する場合があります。ルールのロジックのドリフトを監視することは本質的に困難です。ルールが生成するシグナルが少ない場合、それが設計上の意図によるものか、本来検出すべき問題を見逃しているのかを判断する必要があります。

[検出ルールエクスプローラー][8]では、**健全性ステータス**ファセットを使用するか、`healthStatus:needs_attention`を検索することで、Cloud SIEM が潜在的な問題を検出したルールに絞り込めます。

[検出ルールエクスプローラー]と、そのエクスプローラーで標準ルールをクリックすると表示されるサイドパネルでは、ルールの健全性に関する情報を確認できます。
- {{< ui >}}Health Insights{{< /ui >}}: ルールに含まれるフィールドが、Cloud SIEM が取り込むログに適切に存在するかどうかを示します。Datadog は、サポートされているルールを {{< ui >}}Monitoring{{< /ui >}} または {{< ui >}}Needs attention{{< /ui >}} に分類します。
- {{< ui >}}Signal activity{{< /ui >}}: 過去 30 日間にそのルールが生成したシグナル数のグラフ。

ルールサイドパネルでは、ルールで参照されている個々のフィールドに関する詳細情報を表示できます。各スコープ (クエリの `source` または `service`) について、以下を確認できます。
- {{< ui >}}Field{{< /ui >}}: Datadog が評価したフィールド。
- {{< ui >}}Presence rate{{< /ui >}}: 過去 24 時間にそのスコープで取り込まれたログのうち、そのフィールドを含むログの割合。
- {{< ui >}}Log count change{{< /ui >}}: 過去 24 時間にそのフィールドがログに表示された回数と、過去 29 日間の平均表示回数の比較。そのフィールドの表示頻度が増加しているか、減少しているか、または変化がないかを示します。
- {{< ui >}}Status{{< /ui >}}: Datadog によるフィールドの評価を示します。値には以下が含まれます。
  - {{< ui >}}Monitoring{{< /ui >}}: Datadog はフィールドに関する情報を収集中で、対応が必要な問題は特定されていません。
  - {{< ui >}}All zero{{< /ui >}}: 過去 30 日間、すべての値が 0 でした。これは、検出が一度もアクティブではなかったか、ルール作成後に非アクティブになったことを示している可能性があります。
  - {{< ui >}}Trailing silence{{< /ui >}}: このフィールドは、30 日間のルックバック期間の初期には頻繁に表示されていましたが、直近の連続する 15 営業日には表示回数が大幅に減少しました。
  - {{< ui >}}Drifting{{< /ui >}}: 3 日連続で、ログ内のフィールド表示回数がそれ以前の 27 日間における表示回数の中央値の 5% を下回りました。これは、フィールドのデータは存在していたものの、その後急激に減少したことを示しています。

フィールドのステータスが {{< ui >}}Trailing silence{{< /ui >}} または {{< ui >}}Drifting{{< /ui >}} の場合、{{< ui >}}Health Insights{{< /ui >}} の下で Datadog はそのルールを {{< ui >}}Needs attention{{< /ui >}} とマークするため、欠落している値や異常な値が問題を示しているかどうかを調査できます。

<div class="alert alert-info">フィールドのステータスを分析するサービスは、1 日 1 回実行されます。ルールを編集した場合、更新されたステータスはサービスが再実行された後に表示されます。</div>

##### ルール健全性アラートを調査する {#investigate-rule-health-alerts}

[検出ルールエクスプローラー][8]のサイドパネルで、特定のスコープまたはフィールドの横にある {{< ui >}}View{{< /ui >}} をクリックすると、ログエクスプローラーでその表示状況を確認できます。この情報を使用して、スコープやフィールドが変更されたかどうか、あるいはパイプラインの問題などほかに原因がある可能性があるかどうかを調査できます。

##### ルール健全性アラートをミュートまたはミュート解除する {#mute-or-unmute-rule-health-alerts}

ルールに関連付けられたアラートをミュートするには、以下の手順を実行します。
1. ルールサイドパネルの {{< ui >}}Health Insights{{< /ui >}} セクションで、{{< ui >}}Mute Alerts{{< /ui >}} をクリックします。アラートをミュートするウィンドウが開きます。
1. アラートを {{< ui >}}For 30 days{{< /ui >}} ミュートするか、{{< ui >}}Until this rule is updated{{< /ui >}} ミュートするかを選択します。
1. 必要に応じて、アラートをミュートする理由を説明するメモを追加します。
1. {{< ui >}}Mute Alerts{{< /ui >}} をクリックします。

ルールがミュートされている場合は、{{< ui >}}Unmute Alerts{{< /ui >}} をクリックすると、そのルールのアラートを再び受け取ることができます。

### カスタム検出ルール {#custom-detection-rules}

すぐに使える検出ルールは脅威シナリオの大半をカバーしていますが、特定のユースケースに合わせてカスタム検出ルールを作成することもできます。カスタム検出ルールでは、ログ検索構文を使用してログクエリを作成および結合することで、監視対象の個々のサービス、アカウント、またはイベントをターゲットにすることができます。また、IP アドレスの位置情報や HTTP リクエストのステータスコードなどの情報を使用して、これらのクエリを強化することもできます。

クエリに一致するログに対して、それが脅威であるかどうか、およびセキュリティシグナルを生成すべきかどうかを判断する条件を設定し、脅威の重大度を示すことができます。セキュリティシグナルは脅威に関する詳細を提供し、カスタマイズ可能なプレイブックを含みます。これには、セキュリティポリシーや修復ステップなどの情報が記載されています。

詳細については、[カスタム検出ルール][2]を参照してください。

### 検出ルールを Datadog に移行する {#migrate-detection-rules-to-datadog}

Splunk などのサードパーティ SIEM の検出ルールを Cloud SIEM 検出ルールに変換します。ルールエディターで単一のルールを変換するか、ルールを一括移行して、公開前に各ルールの提案を確認します。

詳細については、[検出ルールを Datadog に移行する][9]を参照してください。

### ルール非推奨 {#rule-deprecation}

すぐに使えるすべての検出ルールの定期的な監査を行い、高い忠実度のシグナル品質を維持します。非推奨のルールは、改善されたルールに置き換えられます。

ルール非推奨のプロセスは以下のとおりです。

1. 非推奨日が記載された警告がルールに表示されます。UI では警告は以下の場所に表示されます。
    - シグナルサイドパネルの {{< ui >}}Rule Details{{< /ui >}} > {{< ui >}}Playbook{{< /ui >}} セクション
    - その特定のルールの[ルールエディター][3]
2. ルールが非推奨になった後、そのルールは削除されるまで、保存期間中利用可能です。この期間中は、UI で[ルールを複製][3]することで、ルールを再度有効にできます。保存期間はご利用の [Cloud SIEM 製品][6]によって異なります。
    - Standalone
      - 12 か月 (365 日、使用量は GB 単位で測定)
      - 15 か月 (450 日、使用量は百万イベント単位で測定)
    - Flex Logs および Legacy を含むアドオン: 15 か月

    ギガバイト単位の使用量が導入される前に Standalone を導入した組織の保存期間は 15 か月です。
3. 一度削除されたルールは、複製して再度有効にすることはできません。

## 抑制 {#suppressions}

セキュリティシグナルはインフラストラクチャーに対する潜在的な脅威を警告しますが、誤検知が生成されることもあります。たとえば、アプリケーションの負荷テストによってリクエストが急増した場合、多数のセキュリティシグナルがトリガーされる可能性があります。このようなシナリオで誤検知を減らすため、検出ルールに抑制クエリを定義して、シグナルが生成されないようにすることができます。また、抑制ルールを作成して、複数の検出ルール全体に適用される一般的な抑制条件を設定することもできます。

詳細については、[抑制][4]を参照してください。

## 動的重大度 {#dynamic-severity}

セキュリティシグナルの重大度を、その影響を受けるアセットに基づいて調整できます。重大度レベルのカスタマイズやカスタムタグを適用したり、特定のルールにのみ変更が適用されるようにしたりすることができます。

詳細については、[動的重大度][7]を参照してください。

## MITRE ATT&CK マップ {#mitre-attck-map}

検出ルールを設定した後、Cloud SIEM [MITRE ATT&CK マップ][5]を使用して、MITRE ATT&CK フレームワークに対するルールを調査および可視化し、攻撃者の手法を把握できるようにします。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/security/default_rules/#cat-cloud-siem-log-detection
[2]: /ja/security/cloud_siem/detect_and_monitor/custom_detection_rules
[3]: /ja/security/detection_rules/#clone-a-rule
[4]: /ja/security/cloud_siem/detect_and_monitor/suppressions
[5]: /ja/security/cloud_siem/detection_rules/mitre_attack_map/
[6]: /ja/security/cloud_siem/guide/determine-cloud-siem-product/
[7]: /ja/security/cloud_siem/detect_and_monitor/dynamic_severity
[8]: https://app.datadoghq.com/security/siem/rules
[9]: /ja/security/cloud_siem/detect_and_monitor/migrate_detection_rules/
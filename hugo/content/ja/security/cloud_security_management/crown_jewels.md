---
further_reading:
- link: /security/cloud_security_management/misconfigurations/
  tag: ドキュメント
  text: Cloud Security の誤設定
- link: /security/cloud_security_management/vulnerabilities/
  tag: ドキュメント
  text: Cloud Security の脆弱性
- link: /security/sensitive_data_scanner/
  tag: ドキュメント
  text: Sensitive Data Scanner
- link: https://www.datadoghq.com/blog/runtime-prioritization-engine/
  tag: ブログ
  text: Datadog ランタイム優先順位付けエンジンを使用してセキュリティ所見に優先順位を付ける
- link: https://www.datadoghq.com/blog/cisa-bod-26-04-vulnerability-prioritization/
  tag: ブログ
  text: CISA の BOD 26-04 により脆弱性の優先順位付けはどう変わるか
title: Crown Jewels
---
## 概要 {#overview}

Crown Jewels は最も重要なクラウドリソースのインベントリです。これは、Datadog にすでに送信されているテレメトリから自動的に検出されます。このリストは、Cloud Security 全体での修正作業の優先順位を付けるための出発点になります。Crown Jewels に関連する脆弱性、誤構成、アイデンティティリスクを、他の所見とは異なる方法でソート、フィルタリング、ルーティングできます。

ほとんどのセキュリティチームは、対応できる以上の所見を持っていますが、どのリソースが最も重要かを知ることで、最初に注意が必要な所見のサブセットに取り組み始めることができます。

APM、ログ、クラウドストレージを含む既存のテレメトリを分析することにより、Datadog は初期リストを生成します。そこから、環境で最も重要なものに合わせてリストをキュレーションできます。

## 検出されるもの {#what-gets-detected}

Crown Jewels は、3 つのリソースタイプを評価します。

| リソースタイプ | 評価されたデータ |
|---|---|
| サービス | APM でインスツルメントされたサービスおよび推論されたサービス |
| データベース | APM および Database Monitoring によって観測されたデータベースインスタンス |
| バケット | Agentless スキャンおよび Sensitive Data Scanner によって観測された S3 バケット |

リソースがセンシティブデータを扱っている、資格情報を保持している、または環境内で構造的に重要な位置にあることを 1 つ以上の検出信号が示すときに、Datadog はリソースをリストに追加します。

### 検出シグナル {#detection-signals}

Crown Jewels は、特定のリソースに対して有効なテレメトリソースに基づいてのみ検出を行うことができます。カバレッジは、Datadog のインスツルメンテーションの深さに応じて拡大します。インスツルメンテーションが充実していればいるほど、Datadog が評価できる範囲が広がり、結果として自動的に検出されるリストの精度が向上します。

信号タイプのテレメトリソースが欠けていて、Datadog が関連リソースを自動的に補充できない場合、リソースを手動で追加することができます。

| シグナル | ソース | 例 |
|---|---|---|
| APM スパン内のシークレット | APM での Sensitive Data Scanner | スパン属性で AWS アクセスキーが観測されたサービス |
| ログ内の機密フィールド | ログでの Sensitive Data Scanner | ログイベントでクレジットカード番号、メールアドレス、または資格情報が検出されたサービス |
| 機密性の高い列名 | APM での Sensitive Data Scanner | `password`、`ssn`、`email` などの名前の列があるデータベース |
| 保存されている機密データ | Agentless スキャン + Sensitive Data Scanner | PII、資格情報、またはその他の機密コンテンツを含む S3 バケット |
| サービス依存関係のファンイン | APM サービスマップ | 幅広い依存関係を持つ、ファンインが高いサービスは侵害された場合の影響範囲が大きくなる |
| API トラフィック内の機密データ | App and API protection | PII などの機密データを持つエンドポイントが公開されているサービス |

## リストを使用して検出結果を絞り込む {#use-the-list-to-filter-findings}

Datadog のセキュリティデータモデルは、Crown Jewels リストのリソースにリンクされているすべての検出結果に `@risk.is_crown_jewel:true` タグを伝播します。以下はすべて Crown Jewel の検出結果です。

- Crown Jewel サービスにアタッチされている仮想マシンでの誤構成
- Crown Jewel サービスで使用されるコンテナイメージの脆弱性

この伝播により、`@risk.is_crown_jewel:true` を以下でフィルターまたはファセットとして使用できます。

- **脆弱性エクスプローラー**で使用すると、重要なリソースに関連する検出結果の修復のみに専念できます。
- **誤構成エクスプローラー**で使用すると、強化作業の対象を最も重要なアセットに限定できます。
- **通知**で使用すると、Crown Jewel アセットの通知の配信先を変えることができます。
- **検出結果の自動化**で使用すると、Crown Jewels に関連する検出結果に対してカスタム修復パターンを定義できます。

フィルターは他の条件と組み合わせて使用できます。たとえば、脆弱性エクスプローラーを `severity:critical` および `@risk.is_crown_jewel:true` でフィルタリングできます。

## リストを確認および編集する {#review-and-edit-the-list}

Crown Jewels を表示するには、[**Security**] (セキュリティ) > [**Settings**] (設定) > [**Cloud Security**] > [[**Crown Jewels**]][1] に移動します。Datadog は、以下の情報を示すエントリでリストに自動的に値を設定します。

- リソースタイプと名前。
- その結果が含まれる基となった検出シグナル。
- 裏付けとなる証拠の概要。

自動生成されたリストはドラフトとしてご利用ください。これを取捨選択して、貴社のビジネスにとって実際に重要な内容のリストを作成できます。以下の操作が可能です。

- **エントリの削除**: 実際には重要だと考えられないエントリ (価値が低い URL 文字列のためにフラグが付けられたサービスなど) を削除します。
- **リソースの追加**: Datadog で自動検出されなかったが、貴社のビジネスにとって重要であると考えるリソースを追加します。

## プライバシーとデータ処理 {#privacy-and-data-handling}

Crown Jewels は、すでに Datadog に送信されたテレメトリに基づいて実行されます。ご使用の Datadog アカウント外に移動されることや、第三者に送信されることはありません。検出は、他の Cloud Security データと同じ地域のインフラストラクチャーで実行されます。


## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/security/configuration/crown-jewels
---
further_reading:
- link: /security/cloud_security_management/misconfigurations/
  tag: ドキュメント
  text: クラウドセキュリティの設定ミス
- link: /security/cloud_security_management/vulnerabilities/
  tag: ドキュメント
  text: クラウドセキュリティの脆弱性
- link: /security/sensitive_data_scanner/
  tag: ドキュメント
  text: Sensitive Data Scanner
- link: https://www.datadoghq.com/blog/runtime-prioritization-engine/
  tag: ブログ
  text: Datadog Runtime Prioritization Engine でセキュリティ検出結果の優先順位を付ける
- link: https://www.datadoghq.com/blog/cisa-bod-26-04-vulnerability-prioritization/
  tag: ブログ
  text: CISA (サイバーセキュリティ・インフラセキュリティ庁) の BOD (拘束力のある運用指令) 26-04 は脆弱性の優先順位付けをどのように変えるか
- link: https://www.datadoghq.com/blog/prioritize-security-findings-crown-jewels/
  tag: ブログ
  text: Datadog Crown Jewels でセキュリティ検出結果の優先順位を付ける
title: Crown Jewels
---
## 概要 {#overview}

Crown Jewels は、Datadog にすでに送信しているテレメトリから自動的に検出される、最も重要なクラウドリソースのインベントリです。このリストは Cloud Security 全体で修復作業の優先順位を付けるための出発点となり、Crown Jewel に関連付けられた脆弱性、設定ミス、ID リスクを、その他の検出結果とは区別して並べ替え、フィルタリングし、ルーティングできます。

多くのセキュリティチームは、対応しきれないほどの検出結果を抱えていますが、どのリソースが最も重要かを把握することで、優先的に対応が必要な検出結果から着手できます。

Datadog は、APM (アプリケーションパフォーマンスモニタリング)、ログ、クラウドストレージなどの既存のテレメトリを分析して、初期リストを生成します。そこから、自分の環境で最も重要なものに合わせてリストを調整できます。

## 検出されるもの {#what-gets-detected}

Crown Jewels は、3 つのリソースタイプを評価します。

| リソースタイプ | 評価されるデータ |
|---|---|
| サービス | APMでインスツルメントされたサービスおよび推定されたサービス |
| データベース | APM と Database Monitoring を通じて観測されたデータベースインスタンス |
| バケット | Agentless Scanning と Sensitive Data Scanner によって観測された S3 (Amazon Simple Storage Service) バケット |

Datadog は、1 つ以上の検出シグナルが、リソースによる機密データの処理、認証情報の保持、または環境内での構造的に重要な位置付けを示している場合、そのリソースをリストに追加します。

### 検出シグナル {#detection-signals}

Crown Jewels は、対象リソースで有効になっているテレメトリソースに基づいてのみ検出できます。対象範囲は Datadog のインスツルメンテーションの充実度に応じて広がり、インスツルメンテーションが充実するほど Datadog が評価できる範囲が広がるため、自動検出されるリストの精度が高まります。

シグナルタイプに対応するテレメトリソースがなく、Datadog が関連リソースを自動的にリストに追加できない場合でも、リソースを手動で追加できます。

| シグナル | ソース | 例 |
|---|---|---|
| APM スパン内のシークレット | APM に対する Sensitive Data Scanner | スパン属性で AWS (Amazon Web Services) アクセスキーが観測されたサービス |
| ログ内の機密フィールド | ログに対する Sensitive Data Scanner | ログイベントでクレジットカード番号、メールアドレス、または認証情報が検出されたサービス |
| 機密性の高い列名 | APM に対する Sensitive Data Scanner | `password`、`ssn`、`email` などの名前の列を持つデータベース |
| 保存データ内の機密情報 | Agentless Scanning + Sensitive Data Scanner | PII (個人を特定できる情報)、認証情報、またはその他の機密コンテンツを含む S3 バケット |
| サービス依存関係のファンイン | APMサービスマップ | 広範な依存関係を持つファンインの高いサービスは、侵害された場合、影響が広範囲に及びます |

## リストを使用した検出結果のフィルタリング {#use-the-list-to-filter-findings}

Datadog のセキュリティデータモデルは、Crown Jewels リスト上のリソースに関連付けられたすべての検出結果に `@risk.is_crown_jewel:true` タグを伝播します。以下はすべて Crown Jewels に関連する検出結果です。

- Crown Jewels に登録されたサービスに接続されている仮想マシンの設定ミス
- Crown Jewels に登録されたサービスで使用されるコンテナイメージの脆弱性

この伝播により、以下で `@risk.is_crown_jewel:true` をフィルターまたはファセットとして使用できます。

- **Vulnerability Explorer** で、重要なリソースに関連する検出結果に修復作業を集中させます。
- **Misconfiguration Explorer** で、最も重要な資産に強化作業の範囲を絞り込みます。
- **Notifications** で、Crown Jewels に登録された資産の通知を別の方法でルーティングします。
- **Findings Automation** で、Crown Jewels に関連する検出結果に対するカスタムの修復パターンを定義します。

このフィルターは他の条件と組み合わせることができ、たとえば Vulnerability Explorer で `severity:critical` AND `@risk.is_crown_jewel:true` を条件にフィルタリングできます。

## リストの確認と編集 {#review-and-edit-the-list}

Crown Jewels を表示するには、[**Security**] (セキュリティ) > [**Settings**] (設定) > [**Cloud Security**] > [**Crown Jewels**][1] に移動します。Datadog は、以下の項目を示すエントリをリストに自動的に追加します。

- リソースのタイプと名前。
- リストへの追加のきっかけとなった検出シグナル。
- 判断の根拠となった証拠の概要。

自動生成されたリストは下書きとして扱い、ビジネスにとって実際に重要なものを反映するよう調整してください。以下の操作が可能です。

- **Remove**: 重要だと判断したものに該当しないエントリ (たとえば、価値の低い URL 文字列が原因でフラグが付けられたサービス) を削除します。
- **Add**: Datadog が自動検出しなかったものの、ビジネスにとって重要だとわかっているリソースを追加します。

## プライバシーとデータ処理{#privacy-and-data-handling}

Crown Jewels は、すでに Datadog に送信されているテレメトリを使用します。データが Datadog アカウントの外に移動されたり、第三者に送信されたりすることはありません。検出は、他の Cloud Security データと同じリージョンのインフラストラクチャで実行されます。


## 詳細はこちら{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/security/configuration/crown-jewels
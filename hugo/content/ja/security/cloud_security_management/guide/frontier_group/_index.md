---
further_reading:
- link: /security/cloud_security_management/misconfigurations/
  tag: ドキュメント
  text: Cloud Security Misconfigurations で誤構成の追跡を開始
- link: /security/cloud_security_management/identity_risks/
  tag: ドキュメント
  text: Cloud Security Identity Risks でアイデンティティの状況を理解する
- link: /security/cloud_security_management/vulnerabilities/
  tag: ドキュメント
  text: Cloud Security Vulnerabilities について
title: フロンティアグループ
---
{{< learning-center-callout header="フロンティアグループに参加する" hide_image="true" btn_title="サインアップ" btn_url="https://frontier-signup.vercel.app/">}}
フロンティアグループは、Datadog が開発している最新の AI 機能にアクセスできるオプトインプログラムです。弊社は、自社の内部セキュリティチームに対して安心して利用できるもののみを有効にします。
{{< /learning-center-callout >}}

## 含まれるもの {#whats-included}

### オーナーシップエージェント {#ownership-agent}

***ステータス:*** *一般提供*<br>
特定のリソースを所有しているユーザーと、そのリソースの修正に責任を持つべきユーザーを自動的に推論します。データソース、サポートされているリソースタイプ、修正ワークフローの概要についてはオーナーシップエージェント[1]を参照し、独自のデータでオーナーシップルールをカスタマイズするには[オーナーシップ設定のセットアップ][2]を参照してください。

[1]: /ja/security/cloud_security_management/review_remediate/ownership_agent/
[2]: /ja/security/cloud_security_management/review_remediate/ownership_preferences/

### 1クリックで Misconfigurations を修正 {#1-click-misconfigurations-remediation}

***ステータス:*** *フロンティアパートナーで利用可能*<br>
実行中のクラウドリソースおよびそれらの IaC 定義における自動修正 (ヒューマンインザループを除く)。

### 統合エクスプローラー {#unified-explorer}

***ステータス:*** *フロンティアパートナーで利用可能*<br>
誤構成、アイデンティティリスク、および 1 つのエクスプローラーに統合された攻撃経路。

### CLI の脆弱性 {#cli-vulnerabilities}

***ステータス:*** *フロンティアパートナーで利用可能*<br>
CI/CD の脆弱性スキャン、エージェントフィードバックのコマンドラインインテグレーション。

### コンテナのパブリックアクセシビリティ {#container-public-accessibility}

***ステータス:*** *近日リリース予定*<br>
EKS とランタイムデータを通じたコンテナのより正確なパブリックアクセス評価。

### 重要なアセット {#critical-assets}

***ステータス:*** *一般提供*<br>
observability データに基づく重要な資産の自動推定。推定されたリストは、resource を追加または削除して調整できます。検出シグナルの概要と、リストを使用して検出結果に優先順位を付ける方法については、[Crown Jewels][3] を参照してください。

[3]: /ja/security/cloud_security_management/crown_jewels/

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}
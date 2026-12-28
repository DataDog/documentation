---
further_reading:
- link: /security/cloud_security_management/misconfigurations/
  tag: ドキュメント
  text: Cloud Security Misconfigurations で設定ミスの追跡を開始する
- link: /security/cloud_security_management/identity_risks/
  tag: ドキュメント
  text: Cloud Security Identity Risks でアイデンティティの全体像を把握する
- link: /security/cloud_security_management/vulnerabilities/
  tag: ドキュメント
  text: Cloud Security Vulnerabilities の詳細を確認する
title: フロンティアグループ
---
{{< callout url="#" btn_hidden="true" header="フロンティアグループに参加する" >}}
フロンティアグループは、Datadog が開発中の最新の AI 機能にアクセスできるオプトインプログラムです。当社は、自社のセキュリティチームに対して有効にしても問題ないと判断したもののみを有効にします。
{{< /callout >}}

## 含まれるもの {#whats-included}

### オーナーシップエージェント {#ownership-agent}

***ステータス:*** *一般提供*<br>
特定のリソースの所有者と、その修正を担当すべき人を自動的に推定します。データソース、サポートされているリソースタイプ、修正ワークフローの概要については[Ownership Agent][1]を、独自のデータで所有権ルールをカスタマイズする方法については[Set Up Ownership Preferences][2]を参照してください。

[1]: /ja/security/cloud_security_management/review_remediate/ownership_agent/
[2]: /ja/security/cloud_security_management/review_remediate/ownership_preferences/

### 1 クリックでの設定ミス修正 {#1-click-misconfigurations-remediation}

***ステータス:*** *フロンティアパートナー向けに提供*<br>
人間が介在する部分を除き、稼働中のクラウドリソースとそれらの IaC 定義を自動的に修正します。

### 統合エクスプローラー {#unified-explorer}

***ステータス:*** *フロンティアパートナー向けに提供*<br>
設定ミス、アイデンティティリスク、攻撃パスを単一のエクスプローラーに統合します。

### CLI の脆弱性 {#cli-vulnerabilities}

***ステータス:*** *フロンティアパートナー向けに提供*<br>
CI/CD の脆弱性スキャンと、エージェントによるフィードバックのためのコマンドライン統合。

### コンテナのパブリックアクセス可能性 {#container-public-accessibility}

***ステータス:*** *近日公開*<br>
EKS とランタイムデータを使用した、コンテナのパブリックアクセスに関するより正確な評価。

### 重要な資産 {#critical-assets}

***ステータス:*** *一般提供*<br>
可観測性データに基づく重要な資産の自動推定。リソースを追加または削除して、推定されたリストを調整できます。検出シグナルの概要と、リストを使用して調査結果の優先順位を付ける方法については、[Crown Jewels][3] を参照します。

[3]: /ja/security/cloud_security_management/crown_jewels/

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}
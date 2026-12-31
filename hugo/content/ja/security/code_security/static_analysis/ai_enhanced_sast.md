---
aliases:
- /ja/security/code_security/static_analysis/malicious_pr_protection/
description: AI を活用して、静的解析ライフサイクル全体にわたるセキュリティの意思決定を強化します。
disable_toc: false
further_reading:
- link: https://www.datadoghq.com/blog/open-source-ai-sast/
  tag: ブログ
  text: オープンソースの AI ネイティブ SAST の紹介
- link: https://www.datadoghq.com/blog/ai-native-sast-detect-llm-vulnerabilities/
  tag: ブログ
  text: Datadog の AI ネイティブ SAST による LLM アプリケーションの脆弱性の検出
- link: https://www.datadoghq.com/blog/using-llms-to-filter-out-false-positives
  tag: ブログ
  text: LLMを使用して静的コード解析から誤検知を除外する
- link: https://www.datadoghq.com/blog/sast-triage-agentic-evaluation-bits-memories/
  tag: ブログ
  text: エージェントによる評価とBits MemoriesでSASTの誤検知を削減する
- link: https://www.datadoghq.com/blog/bitsai-dev-agent-code-security
  tag: ブログ
  text: コードセキュリティ向け Bits Code の紹介
title: AI強化型静的コード解析
---
静的コード解析 (SAST) は、AI を活用して脆弱性管理ライフサイクル全体にわたる検出、検証、修正を自動化します。

| ライフサイクルフェーズ | 機能                                                                                                                  | トリガーポイント                            | 影響                                                                        |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- | ------------------------------------------------------------------------------ |
| 検出       | [悪意のある PR(プルリクエスト) からの保護](#malicious-pr-protection)は、悪意のある可能性がある変更や疑わしい差分を検出します。                                       | PR 時                                | 新たなリスクのあるコードを導入する PR にフラグを立てます。                                      |
| 検出               | [AI ネイティブ SAST](#ai-native-sast)は、LLM ベースのテイント解析を使用して、より高い精度でセキュリティ脆弱性を検出します。                         | スキャン時 (Datadog ホスト型スキャンのみ)  | ルールベースの解析では見逃される、複雑なコンテキストを伴う脆弱性を特定します。|
| 検証     | [誤検知フィルタリング](#false-positive-filtering)は、実際の脆弱性である可能性が低い検出結果の優先度を下げます。                                                           | スキャン後 (Datadog ホスト型スキャンのみ) | ノイズを低減し、実際の問題に集中できるようにします。                                  |
| 検証 | [エージェント型誤検知フィルタリング](#agentic-false-positive-filtering)は、ファイル横断的なコンテキストを使用して、インジェクション関連ルールの一部について、実際の脆弱性である可能性が低い検出結果の優先度を下げます。| スキャン後 (Datadog ホスト型スキャンのみ) | サポートされているルールカテゴリについて、ファイル横断的な動作に依存する誤検知を低減します。|
| 修正                  | [修正](#remediation)では、Bits Code を使用して修正案を手動または自動で生成します。       | スキャン後                                | 開発者の労力を削減し、修正サイクルを加速させます。                             |

## 検出 {#detection}

検出機能には、プルリクエスト内の潜在的に悪意のある意図の特定や、LLMを使用したコードベース内の脆弱性のスキャンが含まれます。

### 悪意のある PR に対する保護 {#malicious-pr-protection}

{{< callout url="https://www.datadoghq.com/product-preview/malicious-pr-protection/" >}}
悪意のある PR に対する保護はプレビュー版であり、GitHub リポジトリのみをサポートしています。
{{< /callout >}}

悪意のある PR に対する保護は、LLM を使用して、リポジトリのデフォルトブランチに送信された PR をスキャンし、以下のような有害なコード変更を検出します: 

- コードインジェクション
- シークレット流出の試み
- 悪意のあるパッケージのプッシュ
- CI ワークフローの侵害

例については、[tj-actions/changed-files の侵害 (2025年3月)][2]、[難読化された悪意のある npm パッケージ (2025年9月)][3]、および [悪意のある PR に対する保護に関する発表ブログ記事][1] を参照します。

[Security Signals Explorer][4] で、{{< ui >}}Source{{< /ui >}} または {{< ui >}}Scope{{< /ui >}} のファセットを `datadog-code-security` に絞り込むことで、悪意のある PR の検出結果を見つけることができます。{{< ui >}}Code Security{{< /ui >}} > {{< ui >}}Scan Verdict{{< /ui >}} ファセットを使用して悪意のある判定または良性の判定でフィルタリングするか、直接検索します。

- `source:datadog-code-security`
- `@pr_security.scan.verdict:malicious`
- `@pr_security.scan.verdict:benign`

特定の脆弱性について、シグナルを調査に割り当てたり、セキュリティケースを作成したり、インシデントを宣言したり、ワークフローを実行したりできます。
  
### AI ネイティブ SAST {#ai-native-sast}

AI ネイティブ SAST は、Datadog ホスト型のスキャンでのみ利用可能です。

AI ネイティブ SAST は、LLM を使用して、コード内をデータがどのように流れるかを推論することでセキュリティ脆弱性を検出します。ルールベースの静的解析とは異なり、AI ネイティブ SAST は、次の 2 段階のアプローチで文脈を考慮して脆弱性を特定できます: 

1. **検出**: LLM が各ファイルをスキャンし、ユーザーが制御するデータがサニタイズされずに危険な操作に到達する可能性があるかどうかを推論します。
2. **検証**: 2 番目の LLM が、テイント解析を通じて検出結果の候補をそれぞれ独立して再評価し、各検出結果を確定または却下することで誤検知を減らします。

AI ネイティブ SAST を有効にするには、ソースコード管理の連携設定で {{< ui >}}Enable AI SAST{{< /ui >}} をオンにします。すべてのリポジトリ、または特定のリポジトリに対して有効にすることができます。

有効にすると、AI ネイティブ SAST がルールベースの静的解析と並行して実行され、両方の手法でカバーされる脆弱性の種類については、その検出結果が優先されます。

AI ネイティブ SAST は、以下の言語でサポートされています。

- C#
- C++
- Dart
- Elixir
- Go
- Java
- JavaScript
- Kotlin
- PHP
- Python
- Ruby
- Rust
- Swift
- TypeScript

{{% collapse-content title="対応している CWE" level="h4" expanded=false id="ai-native-sast-cwes" %}}
AI ネイティブ SAST は、以下の種類の脆弱性を検出します。

- [CWE-89: SQL Injection](https://cwe.mitre.org/data/definitions/89.html)
- [CWE-78: コマンドインジェクション](https://cwe.mitre.org/data/definitions/78.html)
- [CWE-79: クロスサイトスクリプティング (XSS)](https://cwe.mitre.org/data/definitions/79.html)
- [CWE-643: XPath インジェクション](https://cwe.mitre.org/data/definitions/643.html)
- [CWE-22: パストラバーサル](https://cwe.mitre.org/data/definitions/22.html)
- [CWE-73: Zip Slip](https://cwe.mitre.org/data/definitions/73.html)
- [CWE-74: 不適切な出力処理](https://cwe.mitre.org/data/definitions/74.html)
- [CWE-502: 安全でないデシリアライゼーション](https://cwe.mitre.org/data/definitions/502.html)
- [CWE-326: 不十分な暗号強度](https://cwe.mitre.org/data/definitions/326.html)
- [CWE-327: 脆弱な暗号方式](https://cwe.mitre.org/data/definitions/327.html)
- [CWE-328: 脆弱なハッシュ方式](https://cwe.mitre.org/data/definitions/328.html)
- [CWE-330: 脆弱な乱数生成](https://cwe.mitre.org/data/definitions/330.html)
- [CWE-614: 安全でないクッキー](https://cwe.mitre.org/data/definitions/614.html)
- [CWE-90: LDAP Injection](https://cwe.mitre.org/data/definitions/90.html)
- [CWE-94: コードインジェクション](https://cwe.mitre.org/data/definitions/94.html)
- [CWE-117: ログインジェクション](https://cwe.mitre.org/data/definitions/117.html)
- [CWE-190: 整数オーバーフローまたはラップアラウンド](https://cwe.mitre.org/data/definitions/190.html)
- [CWE-200: 機密情報の漏洩](https://cwe.mitre.org/data/definitions/200.html)
- [CWE-209: エラーメッセージによる情報漏洩](https://cwe.mitre.org/data/definitions/209.html)
- [CWE-250: 過剰な自律性](https://cwe.mitre.org/data/definitions/250.html)
- [CWE-501: 信頼境界の侵害](https://cwe.mitre.org/data/definitions/501.html)
- [CWE-284: 不適切なアクセス制御 (IDOR)](https://cwe.mitre.org/data/definitions/284.html)
- [CWE-345: データおよびモデルの汚染](https://cwe.mitre.org/data/definitions/345.html)
- [CWE-349: ベクトルおよび埋め込みの脆弱性](https://cwe.mitre.org/data/definitions/349.html)
- [CWE-400: 無制限の消費](https://cwe.mitre.org/data/definitions/400.html)
- [CWE-540: システムプロンプトの漏洩](https://cwe.mitre.org/data/definitions/540.html)
- [CWE-601: オープンリダイレクト](https://cwe.mitre.org/data/definitions/601.html)
- [CWE-829: サプライチェーンの脆弱性](https://cwe.mitre.org/data/definitions/829.html)
- [CWE-1321: プロトタイプ汚染](https://cwe.mitre.org/data/definitions/1321.html)
- [CWE-1426: 誤情報](https://cwe.mitre.org/data/definitions/1426.html)
- [CWE-1427: プロンプトインジェクション](https://cwe.mitre.org/data/definitions/1427.html)
  {{% /collapse-content %}}

AI-native SAST は、Code Security `sast` 設定で、言語固有のルールセット(例: `python-ai_sast`)を使用します。ルールセット名の全リストと、Datadog ホスト型スキャンでルールセットを選択または除外する方法については、[静的コード解析 (SAST) 設定][15]を参照してください。

## 検証 {#validation}

誤検知フィルタリングは、Datadog のデフォルトルールセットに含まれるセキュリティカテゴリの SAST ルールに、Datadog ホスト型スキャンでのみ適用されます。CI アップロードやカスタムルールからの検出結果は評価されません。

Datadog ホスト型スキャンが完了すると、2 つのフィルタリングレイヤーが実行されます。ベースライン誤検知フィルタリングは、対象となるすべての検出結果を評価します。エージェント型フィルタリングは、一部のルールについてファイル横断的なコンテキストを収集します。

### 誤検知フィルタリング {#false-positive-filtering}

[Bits AI][9] は SAST の検出結果をレビューし、真陽性と誤検知のどちらである可能性が高いかを評価して、その判断理由を簡潔に説明します。

[[Code Security SAST Vulnerabilities][6]](コードセキュリティ SAST の脆弱性)でトリアージリストを絞り込むには、{{< ui >}}Filter out false positives{{< /ui >}} を有効にすると、`-bitsAssessment:"False Positive"` クエリが適用されます。

### エージェント型誤検知フィルタリング {#agentic-false-positive-filtering}

エージェント型誤検知フィルタリングは、ベースラインの誤検知フィルタリングを強化したバージョンです。Bits AI は、対象のコードだけを評価するのではなく、ファイル横断的なコンテキストを収集します。関連ファイルを読み取り、シンボルを検索し、周辺のディレクトリ構造を調査します。

エージェント型誤検知フィルタリングは、SQL インジェクションやコマンドインジェクションなど、インジェクション関連の SAST ルールにのみ適用されます。

### カスタムコンテキスト {#custom-context}

*カスタムコンテキスト*を使用すると、Bits AI がすべての誤検知フィルタリングで検出結果を評価する際に使用する、ルール固有のガイダンスを追加できます。カスタムコンテキストを使用して、組織固有のフレームワーク、サニタイザー、検証パターン、またはコードベースの詳細を記述します。

カスタムコンテキストは組織レベルとルールレベルで適用され、Datadog のデフォルトルールセットに含まれるセキュリティカテゴリの SAST ルールのみが対象で、カスタムルールは対象外です。SAST ルールのサイドパネルで、カスタムコンテキストを確認または追加します。

## 修正 {#remediation}

[Bits Code][10] は、脆弱性に対するコード修正を、単一の修正または自動化として生成します。

1. [[Code Security SAST Vulnerabilities][6]] で脆弱性を選択すると、検出結果と影響を受けるコードの詳細を示すサイドパネルが開きます。
2. {{< ui >}}Next Steps{{< /ui >}} サイドバーで {{< ui >}}Remediate with AI{{< /ui >}} をクリックし、オプションを選択します。
    - {{< ui >}}Single fix{{< /ui >}}: 提案された差分を確認し、追加の質問を行い、パッチを編集して、単一の脆弱性を修正するプルリクエストを作成します。修正がすでに生成されている場合は、{{< ui >}}View fix and create PR{{< /ui >}} を選択して既存の修正セッションを表示します。
    - {{< ui >}}Create automation{{< /ui >}}: 脆弱性が検出されたとき、またはスケジュールに従って修正を自動生成します。このオプションを選択すると、{{< ui >}}Remediate SAST vulnerabilities{{< /ui >}} アクションが事前入力されたモーダルが開きます。トリガーと出力の指定を含め、フォームに入力してから {{< ui >}}Create Automation{{< /ui >}} をクリックします。

セッションの詳細を表示して、マージ前に変更内容を確認・検証できます。詳細には以下が含まれます: 

- 元のセキュリティ検出結果と提案されたコード変更。
- Bits Code が修正を生成した方法と理由の説明。
- パッチを安全にデプロイできることを検証するための CI 結果(有効な場合)。
- 修正を調整するオプション、または {{< ui >}}Create PR{{< /ui >}} を選択して変更をソースコードリポジトリに適用するオプション。

<div class="alert alert-tip">脆弱性を調査してセッションの詳細を表示します。{{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Bits Code{{< /ui >}} > {{< ui >}}Sessions{{< /ui >}} ですべての Bits Code セッションを表示します。{{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Bits Code{{< /ui >}} > {{< ui >}}Automations{{< /ui >}} ですべての Bits Code 自動化を表示します。</div>


## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.datadoghq.com/blog/engineering/malicious-pull-requests/
[2]: https://www.cisa.gov/news-events/alerts/2025/03/18/supply-chain-compromise-third-party-tj-actionschanged-files-cve-2025-30066-and-reviewdogaction
[3]: https://www.cisa.gov/news-events/alerts/2025/09/23/widespread-supply-chain-compromise-impacting-npm-ecosystem
[4]: https://app.datadoghq.com/security
[6]: https://app.datadoghq.com/security/code-security/sast
[9]: /ja/bits_ai/
[10]: /ja/bits_ai/bits_code
[15]: /ja/security/code_security/static_analysis/configuration/#configure-ai-native-sast
---
aliases:
- /ja/security/application_security/policies/
- /ja/security/application_security/threats/protection
disable_toc: false
title: ポリシー
---
サービスで[Remote Configuration を有効にした Datadog Agent と、それをサポートする SDK バージョン][2]を使用している場合、Datadog Agent や SDK を追加で構成することなく、Datadog UI から攻撃や攻撃者をブロックできます。

App and API Protection (AAP) Protect を使用すると、攻撃や攻撃者を_ブロック_して、その活動を抑制できます。セキュリティトレースは、Datadog SDK によってリアルタイムでブロックされます。ブロックは Datadog プラットフォームに保存され、インフラストラクチャにデプロイされた Datadog Agent によって自動的かつ安全に取得され、サービスに適用されます。

## 前提条件 {#prerequisites}

サービスで保護機能を使用するには:

- [Datadog Agent を更新][3]して、バージョン 7.41.1 以上にします。
- [AAP を有効にする][1]。
- [Remote Configuration を有効にする][2]。
- 保護を有効にするために必要な最小バージョン以上に SDK を更新します。詳細については、サービスで使用している言語の[互換性][12]の AAP 機能サポートセクションを参照してください。
- 認証済みユーザーのブロックを使用する予定がある場合は、[トレースにユーザー情報を追加][4]します。

## 攻撃者のブロック (IP アドレスと認証済みユーザー){#blocking-attackers-ips-and-authenticated-users}

AAP の[Security Signals][5]でフラグが立てられた攻撃者を、一時的または永続的にブロックできます。[Signals Explorer](シグナルエクスプローラー)でシグナルをクリックすると、そのシグナルを生成しているユーザーや IP アドレスを確認でき、必要に応じてブロックできます。

以降、AAP で保護されたすべてのサービスは、指定された期間、ブロック対象の IP アドレスまたはユーザーからのリクエストをブロックします。ブロックされたすべてのトレースには `security_response.block_ip` または `security_response.block_user` のタグが付けられ、[Trace Explorer][6]に表示されます。AAP が無効になっているサービスは保護されません。詳細については、[Security Signals の調査][20]を参照してください。

## 攻撃者のブロックを自動化して脅威にリアルタイムで対応 {#respond-to-threats-in-real-time-by-automating-attacker-blocking}

攻撃者の手動ブロックに加え、自動化ルールを構成して、Security Signals でフラグが立てられた攻撃者を AAP で自動的にブロックするように設定できます。

開始するには、{{< ui >}}Security{{< /ui >}} > {{< ui >}}App & API Protection{{< /ui >}} > {{< ui >}}Policies{{< /ui >}} > [{{< ui >}}Detection Rules{{< /ui >}}][14]に移動します。ルールを作成するか、既存のルールを編集できます。たとえば、Credential Stuffing 攻撃が検出されたときに `Critical` 重大度のシグナルをトリガーし、関連する攻撃者の IP アドレスを 30 分間自動的にブロックするルールを作成できます。

**注**: 認証済みの攻撃者をブロックできるようにするには、サービスに計測機能を組み込む必要があります。詳細については、[ユーザーの監視と保護][15]を参照してください。

## 境界で攻撃者をブロック - AAPを既存のWAFデプロイメントと統合 {#block-attackers-at-the-perimeter-integrate-aap-with-your-existing-waf-deployments}

Datadog AAPを使用すると、Security Signalから直接、境界で攻撃者をブロックできます。AAP は[Workflows][17]と統合されており、攻撃者の IP アドレスを境界に配置された Web アプリケーションファイアウォール (AWS WAF、Cloudflare、Fastly) に送信し、これらの攻撃者からのリクエストが顧客の環境に入る前にエッジで確実にブロックされるようにします。
利用可能な[ブループリント][18]からワークフローを作成し、AAP のシグナルサイドパネルから直接実行します。

## 拒否リスト {#denylist}

恒久的または一時的にブロックされた攻撃者のIPアドレスと認証済みユーザーは、_拒否リスト_に追加されます。[拒否リストページ][7]でリストを管理します。拒否リストは、個々の IP アドレスだけでなく、IP アドレスの範囲 (CIDR ブロック) のブロックもサポートしています。

**注**: デフォルトでは、拒否リストには最大 2,500 件のエントリ (IP アドレス、CIDR 範囲、認証済みユーザーの合計) を含めることができます。この制限を超えて追加されたエントリは Datadog UI 上では登録できますが、適用される拒否リストの設定には含まれないため、それらに対するブロックは有効になりません。この制限を超えるエントリをブロックする必要がある場合は、[Datadogサポート][21]に連絡して上限の引き上げをリクエストしてください。

## 許可リスト {#passlist}

_許可リスト_を使用すると、特定のIPアドレスからのアプリケーションへのアクセスを恒久的に許可できます。例えば、社内の IP アドレスや、アプリケーションのセキュリティ監査を定期的に実行する IP アドレスを許可リストに追加する場合があります。また、特定のパスを追加して、中断のないアクセスを確保することもできます。[許可リストページ][8]からリストを管理します。

## In-App WAFによる攻撃試行のブロック {#blocking-attack-attempts-with-in-app-waf}

AAP In-App WAF (Web アプリケーションファイアウォール) は、境界型 WAF の検出技術と Datadog が提供する豊富なコンテキストを組み合わせることで、チームが自信を持ってシステムを保護できるよう支援します。

AAP はアプリケーションのルートを認識しているため、すべてのアプリケーションやトラフィック全体ではなく、特定のサービスに対してきめ細かく保護を適用できます。このコンテキストを活用した効率性により、検査の負荷が軽減され、境界型 WAF と比較して誤検知率が低下します。ほとんどの Web フレームワークはルートの構造化されたマップを提供しているため、学習期間は必要ありません。AAP は、脆弱性が公開された直後に、脆弱なアプリケーションを対象として誤検知のリスクを抑えながら、ゼロデイ脆弱性に対する保護をチームが自動的に展開できるよう支援します。

### In-App WAF がセキュリティトレースをブロックする方法 {#how-in-app-waf-blocks-security-traces}

130 種類以上の In-App WAF ルールのそれぞれで提供される `monitoring` モードと `disabled` モードに加え、ルールには `blocking` モードもあります。各ルールは、ライブラリが何を疑わしいと見なすかを定義するために、受信リクエストに対する条件を指定します。特定のルールパターンが進行中の HTTP リクエストと一致すると、そのリクエストはライブラリによってブロックされます。

管理ポリシーは、一致した際の各 In-App WAF ルールの動作モード (`monitoring`、`blocking`、または `disabled`) を定義します。AAP はアプリケーションの完全なコンテキストを把握しているため、誤検知の数を抑えつつ、アプリケーションを保護するためにどのルールを適用すべきかを判断できます。

きめ細かな制御を行うために、Datadog 管理ポリシーを複製したり、カスタムポリシーを作成したりして、ニーズに合わせてモードを設定できます。ポリシーを `auto-updating` に設定すると、Datadog が展開する最新の検出機能によってアプリケーションが保護されます。また、ポリシーを特定のバージョンのルールセットに固定するオプションもあります。

In-App WAF ルールがモード間で切り替えられると、[Remote Configuration が有効][2]なサービスに対して、その変更がほぼリアルタイムで反映されます。その他のサービスについては、[In-App WAF ページ][9]でポリシーを更新し、[In-App WAF ルールを定義][10]することで、動作の変更を適用できます。

{{< ui >}}Security{{< /ui >}} > {{< ui >}}App & API Protection{{< /ui >}} > {{< ui >}}Policies{{< /ui >}} > [{{< ui >}}In-App WAF{{< /ui >}}][9]に移動して、In-App WAF を管理します。

`Blocked:true`ファセットでフィルタリングして、[Trace Explorer][11]でブロックされたセキュリティトレースを表示します。

<!-- {{< img src="security/application_security/app_sec_blocked.png" alt="Blocked ファセットを true に設定してフィルタリングした AAP Trace Explorer。" style="width:100%;" >}} -->

### In-App WAF の設定 {#configure-in-app-waf}

1. [**Remote Configuration を有効にする**][2]ことで、AAP 対応サービスが In-App WAF の下に表示されるようになります。これは、Datadog バックエンドからインフラストラクチャ内の SDK へ In-App WAF の構成を安全にプッシュするために必要です。

2. **AAP と Remote Configuration が有効なサービスをポリシーに関連付ける**。サービスで Remote Configuration が有効になったら、{{< ui >}}Security{{< /ui >}} > {{< ui >}}App & API Protection{{< /ui >}} > {{< ui >}}Policies{{< /ui >}} > [{{< ui >}}In-App WAF{{< /ui >}}][9] に移動します。サービスはデフォルトで _Datadog Monitoring-only_ ポリシーの下に表示されます。Datadog Monitoring-only は管理対象の読み取り専用ポリシーのため、個々のルールのステータス(監視、ブロック、無効)は変更できません。

   詳細な制御が必要な場合は、利用可能なポリシーのいずれかを複製してカスタムポリシーを作成し、そこでルールのステータスを変更できるようにします。1 つ以上のサービスをこのカスタムポリシーに関連付けます。

   サービスにデフォルトで適用されるポリシーを変更するには、デフォルトポリシーを更新します。In-App-WAF から、デフォルトとして設定するポリシーをクリックし、[**Actions**](アクション) > [**Set this policy as default**](このポリシーをデフォルトに設定) の順にクリックします。

## 保護動作のカスタマイズ{#customize-protection-behavior}

### ブロックされたリクエストへの応答のカスタマイズ{#customize-response-to-blocked-requests}

{{% asm-protection-page-configuration %}}

攻撃者に拒否ページを表示する際のデフォルトの HTTP 応答ステータスコードは `403 FORBIDDEN` です。応答をカスタマイズするには、{{< ui >}}Security{{< /ui >}} > {{< ui >}}App & API Protection{{< /ui >}} > {{< ui >}}Policies{{< /ui >}} > {{< ui >}}In-App Waf{{< /ui >}} > [{{< ui >}}Custom Responses{{< /ui >}}][16] に移動します。

拒否ページが表示される際に応答コードを `200 OK` または `404 NOT FOUND` に上書きすることで、攻撃者が検知されブロックされた事実を隠すこともできます。

また、オプションで攻撃者をカスタム拒否ページにリダイレクトし、重要なサービスやインフラストラクチャから遠ざけることもできます。リダイレクト URL とリダイレクトの種類を指定します: `301` (永続的)、`302` (発見)、`303` (他を参照)、`307` (一時的なリダイレクト)。リダイレクト URL は `http` または `https` の URL、あるいは `/` で始まるパスである必要があります。

### すべてのサービスでの保護の無効化 (保護モードの無効化) {#disable-protection-across-all-services-disabling-protection-mode}

保護モードはデフォルトで**オン**になっており、**すべて**のサービスでブロックを迅速に無効にするための切り替えスイッチです。Datadogでは、Security Signalsで攻撃者からのすべてのリクエストを、In-App WAFでセキュリティトレースをブロックできます。

保護をきめ細かく適用し、正当なユーザーがブロックされる可能性を減らすことは重要ですが、**すべて**のブロックを**すべて**のサービスで迅速に停止できる、シンプルなオフスイッチが必要になる場合もあります。保護をオフにするには、{{< ui >}}Security{{< /ui >}} > {{< ui >}}App & API Protection{{< /ui >}} > {{< ui >}}Policies{{< /ui >}} > [{{< ui >}}In-App WAF{{< /ui >}}][9] に移動し、[**Allow Request Blocking**](リクエストのブロックを許可) をオフに切り替えます。

[1]: /ja/security/application_security/setup/
[2]: /ja/tracing/guide/remote_config
[3]: /ja/agent/versions/upgrade_between_agent_minor_versions
[4]: /ja/security/application_security/how-it-works/add-user-info/#adding-authenticated-user-information-to-traces-and-enabling-user-blocking-capability
[5]: https://app.datadoghq.com/security/appsec/signals?query=%40workflow.rule.type%3A%22Application%20Security%22&column=time&order=desc&view=signal
[6]: https://app.datadoghq.com/security/appsec/traces?query=%40appsec.blocked%3Atrue
[7]: https://app.datadoghq.com/security/appsec/denylist
[8]: https://app.datadoghq.com/security/appsec/passlist
[9]: https://app.datadoghq.com/security/appsec/in-app-waf
[10]: /ja/security/application_security/threat_protection/policies/inapp_waf_rules/
[11]: https://app.datadoghq.com/security/appsec/traces
[12]: /ja/security/application_security/setup/compatibility/
[14]: https://app.datadoghq.com/security/appsec/detection-rules
[15]: /ja/security/application_security/how-it-works/add-user-info/?tab=set_user#adding-authenticated-user-information-to-traces-and-enabling-user-blocking-capability
[16]: https://app.datadoghq.com/security/appsec/in-app-waf?config_by=custom-responses
[17]: https://docs.datadoghq.com/ja/actions/workflows/
[18]: https://app.datadoghq.com/workflow/blueprints?selected_category=SECURITY
[20]: /ja/security/application_security/threat_protection/security_signals/
[21]: /ja/help/
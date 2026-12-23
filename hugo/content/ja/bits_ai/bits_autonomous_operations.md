---
description: 継続的な運用業務を Bits に割り当て、単一の運用ループで問題を検知、調査、修復できるようにします。
further_reading:
- link: /bits_ai/
  tag: ドキュメント
  text: Bits AI 概要
- link: /bits_ai/bits_detection/
  tag: ドキュメント
  text: Bits Detection
- link: /bits_ai/bits_investigation/
  tag: ドキュメント
  text: Bits Investigation
- link: /bits_ai/bits_remediation/
  tag: ドキュメント
  text: Bits Remediation
title: Bits Autonomous Operations
---
## 概要{#overview}

Autonomous Operations により、Bits は本番環境のアラートに対する初動対応者としてチームに加わります。Bits はアラートをトリアージし、対応が必要な問題を調査して、次のステップを提案します。修復アクションが承認されると、Bits はそのアクションを実行して問題が解決されたかどうかを検証します。これにより、アラートから解決までの時間が短縮され、システムの健全性が維持されます。

Autonomous Ops によって、[Bits Detection][1]、[Bits Investigation][2]、[Bits Remediation][3] が連携されます。エンドポイントでのエラー率やレイテンシーの増大などのアプリケーションの問題や、ホスト、コンテナ、サーバーレス機能に関するインフラストラクチャーの問題に対応できます。

Autonomous Ops は、Datadog や Slack、または [Datadog MCP Server][4] を介して使用できます。

## Autonomous Ops ワークフロー{#autonomous-ops-workflow}

次の図は、トリアージと調査から提案された修正の人間によるレビューまで、Bits Autonomous Ops が本番環境のアラートをどのように処理するかを示しています。

{{< img src="bits_ai/autonomous_ops_workflow.svg" alt="Bits は本番環境のアラートをトリアージし、注意が必要な問題を調査して、次のステップを推奨します。人間は、Bits がガードレールの範囲内で実行するアクションを承認することも、延期したり、拒否したりすることもできます。" style="width:100%;" >}}

トリアージステージで、Bits は各本番環境アラートを評価し、Bits の次のアクションを決定する以下のいずれかの結果を割り当てます。

- **結合**: アラートを既存の実行に結び付けます。
- **破棄**: アクションは不要です。
- **調査**: 考えられる原因と裏付けとなる証拠を見つけ、次のステップを推奨します。
- **結論が出ない**: 人間による判断を求めます。
- **監視**: 状況の変化に応じて再評価します。

調査ステージでは、Bits は [Bits Investigation][2] を使用して、考えられる原因に関する仮説を立て、メトリクス、トレース、ログ、最近の変更などのテレメトリに対してそれらをテストします。その後、Bits は根本原因、影響、および裏付けとなる証拠を含む結論を報告します。最後に、Bits はコード修正やインフラストラクチャーのアクションなど、次のステップを推奨します。

修復ステージでは、Bits はユーザーが設定した修復モードとガードレールに基づいて、提案された修正を処理します。この図は、人間がレビューする修復を示しています。この場合、Bits は、ユーザーがアクションを承認した後にのみ、構成されたガードレールの範囲内でサポートされているアクションを実行します。Bits がサポートするさまざまな修復モードの詳細については、「[修復モード](/bits_ai/bits_remediation/#remediation-modes)」を参照してください。

## 前提条件{#prerequisites}

- システムが正常でない可能性がある場合にアラートを送信する[モニターを作成][7]します。
- (オプション) [自動コード修正を有効][16]にして、Bits がコード修正のためのプルリクエストを作成できるようにします。
- (オプション) ユーザーによる承認後に Bits がインフラストラクチャーに対するアクションを実行できるようにするには、以下を行います。
  1. Bits が実行するアクションの種類を設定します。
     - Kubernetes については、「[Kubernetes アクション][20]」を参照してください。
     - Amazon EC2、Amazon ECS、AWS Lambda については、「[AWS アクション][21]」を参照してください。
  1. [1 つ以上のガードレールを作成][18]して、Bits がアクションを実行することを許可します。
- (推奨) [Slack インテグレーション][19]をインストールし、チームの運用チャンネルに Bits を追加します。

## スコープ{#scopes}

{{< callout url="#" btn_hidden="true" header="false" >}}
一部のスコープオプションはプレビュー版であり、所属する組織で利用できない場合があります。アクセスするには、アカウントマネージャーにお問い合わせください。
{{< /callout >}}

Autonomous Ops を有効にするには、1 つ以上の_スコープ_を作成します。各スコープは、Bits が健全性とパフォーマンスの問題を検知、トリアージ、調査する範囲を定義します。

### 要件{#requirements}

スコープの作成と管理には、以下の権限が必要です。

- Bits Investigations Read (Bits 調査読み取り)
- Bits Investigations Write (Bits 調査書き込み)
- Monitors Write (モニター書き込み)

Datadog で利用可能な権限については、「[Datadog ロールの権限][9]」を参照してください。

### スコープを作成する{#create-a-scope}

ここでは、Datadog でスコープを作成する手順を説明します。[Bits Chat][6]、Slack、または [Datadog MCP Server][4] から Bits にスコープの作成を指示することもできます。

スコープを作成するには、次のようにします。

1. [[{{< ui >}}Bits AI{{< /ui >}}] > [{{< ui >}}Autonomous Ops{{< /ui >}}]][24] に移動し、[{{< ui >}}Create scope{{< /ui >}}] (スコープの作成) をクリックします。
1. スコープのタイプを選択し、各フィールドに入力します。

   | スコープタイプ | 設定方法 |
   |---|---|
   | {{< ui >}}Watch&nbsp;parts&nbsp;of&nbsp;my&nbsp;system{{< /ui >}} (システムの一部を監視)| <ol><li>Bits の監視対象とするリソースのタグを入力します。</li><li>Bits で監視しないリソースタイプの選択を解除します。<div class="alert alert-info">ホストとサーバーレスのリソースタイプはプレビュー版です。</div></li><li>(オプション) 自動調査をオフにするには、[{{< ui >}}Investigate{{< /ui >}}] (調査) の選択を解除します。</li><li>(オプション) (プレビュー版) Bits によって自動的にサービスのモニターを作成および管理する場合は、[{{< ui >}}Enable Bits Managed Monitors for services{{< /ui >}}] (サービスで Bits 管理のモニターを有効にする) をオンにします。</li></ol> |
   | {{< ui >}}Watch&nbsp;monitor&nbsp;alerts{{< /ui >}} (モニターのアラートを監視) | Bits の監視対象とするモニターのタグまたはクエリを入力します。|
   | [{{< ui >}}Watch&nbsp;a&nbsp;Slack&nbsp;channel{{< /ui >}}] (Slack チャンネルを監視) | Bits が参加する Slack チャンネルを選択します。必要に応じて、タグでモニターを除外します。|

1. チームにとって最も重要なアラートを自然言語で記述します。Bits が従う特定のランブックの手順を追加することもできます。
1. このスコープで Bits が実行を開始したときに、1 つ以上の Slack チャンネルに投稿するように Bits を設定します。
1. [{{< ui >}}Create Scope{{< /ui >}}] をクリックします。

   スコープを作成すると、Bits はそのスコープ内のモニターまたは Slack チャンネルで問題を監視します。Bits は問題をトリアージして調査し、修復計画を作成します。Bits は、ユーザーが設定した[ガードレール][18]の範囲内で修復計画を適用できます。

AI クレジット使用量のクォータをスコープに追加する方法については、「[クレジット使用量を管理する](#manage-credit-usage)」セクションを参照してください。

### スコープを表示および管理する{#view-and-manage-scopes}

スコープを表示するには、[[{{< ui >}}Bits AI{{< /ui >}}] > [{{< ui >}}Autonomous Ops{{< /ui >}}] > [{{< ui >}}Scopes{{< /ui >}}]][24] に移動します。各スコープについて、リストにはそのステータス、対象範囲、最新の実行、およびそのスコープに対する Bits の実行回数が表示されます。リストから、スコープを検索、フィルタリング、ピン留めすることができます。また、スコープを開いて最近の実行を確認できます。

各スコープのページには、そのスコープにおける最近の実行が、各実行のトリアージ判定または修復手順とともに一覧表示されます。また、スコープの構成も表示されます。スコープの設定を変更するには、[{{< ui >}}Edit scope{{< /ui >}}] (スコープの編集) をクリックします。

<div class="alert alert-info">スコープを作成した後は、そのタイプを変更することはできません。たとえば、モニターアラートを監視するスコープを作成した場合、代わりにシステムの一部を監視するようにスコープを編集することはできません。他のサービス、モニター、または Slack チャンネルを対象にする場合は、追加のスコープを作成します。</div>

## クレジット使用量を管理する{#manage-credit-usage}

Autonomous Ops の実行は [AI クレジット][22]を消費します。

スコープで使用できる AI クレジットの数を制御するには、[[{{< ui >}}Bits AI{{< /ui >}}] > [{{< ui >}}Settings{{< /ui >}}] (設定) > [{{< ui >}}Credit Usage{{< /ui >}}] (クレジット使用量)][23] でクォータを設定します。

以下を設定できます。

- 各スコープに適用されるデフォルトのクォータ
- 個別のスコープに対するクォータ
- すべての Autonomous Ops 実行に対する合計クォータ

<a id="review-bits-activity"></a>

## 実行のレビュー{#review-runs}

Autonomous Ops の [{{< ui >}}Runs{{< /ui >}}] (実行) ビューには、スコープ全体での実行が表示されます。

実行をレビューするには:

1. [[{{< ui >}}Bits AI{{< /ui >}}] > [{{< ui >}}Autonomous Ops{{< /ui >}}] > [{{< ui >}}Runs{{< /ui >}}]][25] に移動します。[{{< ui >}}Scopes{{< /ui >}}] (スコープ) ビューからスコープを開いて、その実行をレビューすることもできます。
1. レビューする実行を見つけます。リストを絞り込むには、検索クエリを編集するか、[{{< ui >}}Filters{{< /ui >}}] (フィルター) をクリックするか、時間範囲を変更します。
1. 実行をクリックして詳細を開きます。トリアージ判定、Bits がテストした仮説、および根本原因と影響を含む結論を確認します。
1. [{{< ui >}}Remediation{{< /ui >}}] (修復) で、Bits からの次のステップを確認します。各ステップについて、アクションを承認するか、提供された手順に従って自分で問題を解決します。
1. 修正が適用されたら、次のステップである [{{< ui >}}Verify resolution{{< /ui >}}] (解決の確認) をクリックします。Bits によって、問題が解決されたかどうかが確認されます。詳細については、「[問題が解決されたことを検証する][12]」を参照してください。
1. (推奨) 結論と次のステップにある高評価または低評価のボタンを使用して、調査に関するフィードバックを Bits に送信します。

## 導入のベストプラクティス {#adoption-best-practices}

- **最初のスコープでは対象を絞り込む。**1 つのチームのサービス、本番環境のモニターのセット、または担当者が明確な運用チャンネルを選択します。最初の導入時には、関連のないサービスや対応手順を混在させないようにします。
- **運用コンテキストを提供する。**重要な顧客ワークフロー、アラート発生時に実行するチェック、および従うべきランブックについて説明します。調査でコンテキストが欠落している場合や、誤った問題に焦点が当てられている場合は、スコープガイダンスを更新します。
- **カバレッジを拡大する前に結果を確認する。**Bits が重要な問題を優先しているか、結論の裏付けとなる証拠があるか、適切な修正を提案しているかを確認します。フィードバックを使用してガイダンスを改善し、スコープを追加する前にクレジットの使用量を確認します。

たとえば、次のようなスコープガイダンスを追加します。

> チェックアウトに影響する本番環境のエラーを優先します。最近のデプロイメントと上流の依存関係を確認します。チェックアウトのインシデントランブックに従い、影響を受けるサービスと顧客への影響を調査の結論に含めます。

## よくある質問{#frequently-asked-questions}

### 既存のアラート通知は引き続き使用できますか。{#do-existing-alert-notifications-continue}

はい。Bits は、既存の通知と並行してアラートのトリアージを行います。Autonomous Ops の評価を行っている間、チームの通知および対応手順はそのまま維持してください。チームが Slack で作業している場合は、「[Slack で Bits を設定する][26]」を参照してください。

### 修復アクションなしで調査を実行できますか。{#can-investigations-run-without-remediation-actions}

はい。ワンクリックのインフラストラクチャーアクションを有効にしなくても、調査と推奨事項を使用できます。チームの準備が整ったら、それらのアクションを構成します。要件については、「[インフラストラクチャーアクション][27]」を参照してください。

### Bits が実行できるアクションは、何によって制御されますか。{#what-controls-which-actions-bits-can-run}

[ガードレール][18]は、Bits が実行できるインフラストラクチャーアクション、それらが適用されるリソース、およびそれらを承認できるユーザーを定義します。ガードレールは、アクションとそのターゲットリソースの両方に対応している必要があります。[{{< ui >}}Ask{{< /ui >}}] (確認) ガードレールは、Bits がアクションを実行する前に、指定された承認者による承認を要求します。スコープガイダンスは、その権限を付与するものではありません。

### 個々のモニターに対する自動調査とは、何が異なりますか。{#how-does-this-differ-from-automatic-investigations-on-individual-monitors}

[スコープ](#scopes)を使用すると、リソース、モニタークエリ、または Slack チャンネルのすべてについて自動化された作業を管理することができ、スコープのガイダンスを共有できます。チームの運用上の責任に合わせて対象範囲を定義します。Autonomous Ops の外部で自動調査に個別に登録されているモニターを管理するには、[Bits AI Settings] (Bits AI の設定) にある [[Legacy Monitor Investigations][28]] (従来のモニター調査) を使用します。

### スコープがクレジットの上限に達した場合はどうなりますか。{#what-happens-when-a-scope-reaches-its-credit-limit}

スコープは進行中の作業を完了させ、適用される上限が増やされるか、次の請求サイクルが始まるまで、新規の実行を一時停止します。クォータの管理手順については、「[クレジット使用量を管理する](#manage-credit-usage)」を参照してください。

### Bits が重要なアラートを却下した場合、または不適切なアクションを推奨した場合はどうすればよいですか。{#what-if-bits-dismisses-an-important-alert-or-recommends-an-inappropriate-action}

チームの対応手順に従ってアラートと関連するテレメトリを確認し、不足しているコンテキストを追加して、スコープガイダンスを更新します。調査については、[レビューワークフロー](#review-runs)を使用してフィードバックを提供します。提案されたアクションが不適切な場合は承認せず、チームの手順に従って問題を解決してください。

## 参考資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/bits_ai/bits_detection/
[2]: /ja/bits_ai/bits_investigation/
[3]: /ja/bits_ai/bits_remediation/
[4]: /ja/mcp_server/
[6]: /ja/bits_ai/bits_chat/
[7]: /ja/monitors/configuration/
[9]: /ja/account_management/rbac/permissions/
[12]: /ja/bits_ai/bits_remediation/#validate-that-issues-are-resolved
[16]: /ja/bits_ai/bits_remediation/#enable-automatic-code-fixes
[18]: /ja/bits_ai/bits_remediation/guardrails/
[19]: /ja/integrations/slack/
[20]: /ja/bits_ai/bits_remediation/infrastructure_actions/#kubernetes-actions
[21]: /ja/bits_ai/bits_remediation/infrastructure_actions/#aws-actions
[22]: /ja/account_management/billing/ai_credits/
[23]: https://app.datadoghq.com/bits/settings/usage
[24]: https://app.datadoghq.com/bits/autonomous-ops/scopes
[25]: https://app.datadoghq.com/bits/autonomous-ops/activity
[26]: /ja/bits_ai/bits_chat/usage/#slack
[27]: /ja/bits_ai/bits_remediation/infrastructure_actions/
[28]: https://app.datadoghq.com/bits/settings/legacy-monitor-investigations
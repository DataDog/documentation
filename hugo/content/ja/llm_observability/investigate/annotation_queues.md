---
aliases:
- /ja/llm_observability/evaluations/annotation_queues/
description: LLM トレースの体系的な人手によるレビューを可能にし、失敗モードの特定、自動評価の検証、ゴールデンデータセットの構築に役立てます。
further_reading:
- link: /llm_observability/investigate/evaluations/
  tag: ドキュメント
  text: 評価タイプについて学ぶ
- link: /llm_observability/configure/automation_rules
  tag: ドキュメント
  text: Automation Rules を使用してトレースをキューに自動的にルーティングする
- link: /llm_observability/improve/offline_experiments
  tag: ドキュメント
  text: オフライン実験を実行して改善をテストする
- link: /llm_observability/data_governance/access_control
  tag: ドキュメント
  text: キューを特定のチームまたはロールに制限する
- link: https://www.datadoghq.com/blog/automations-annotation-queues
  tag: ブログ
  text: Datadog LLM Observability を使用してトレースにアノテーションを付け、LLM の品質を向上させる
- link: /api/latest/agent-observability/
  tag: API
  text: Agent Observability API リファレンス
title: アノテーションキュー
---
## 概要 {#overview}

アノテーションキューは、LLM トレースを人間がレビューするための構造化されたワークフローを提供します。アノテーションキューを使用して、以下のことを行います: 
- スパン、メタデータ、ツール呼び出し、入力、出力、評価結果を含む完全なコンテキストでトレースをレビューする
- トレースに構造化されたラベルを付け、自由形式の所見を記録する
- 失敗パターンを特定および分類する
- LLM-as-a-Judge 評価器の精度を検証する
- テストおよび検証用に、人間が検証したラベル付きのゴールデンデータセットを構築する


## アノテーションキューの作成 {#creating-an-annotation-queue}

### ステップ 1: キュー設定の構成 {#step-1-configure-queue-settings}

1. [{{< ui >}}AI Observability{{< /ui >}} > {{< ui >}}Annotations{{< /ui >}}][2] に移動し、プロジェクトを選択します。
2. {{< ui >}}Create Queue{{< /ui >}} をクリックします。
3. {{< ui >}}About{{< /ui >}} タブで、以下を構成します: 
   - {{< ui >}}Name{{< /ui >}}: キューの目的を反映した説明的な名前(例: "Failed Evaluations Review - Q1 2026")
   - {{< ui >}}Project{{< /ui >}}: このキューが属する Agent Observability プロジェクト
   - {{< ui >}}Description{{< /ui >}} (オプション): キューの目的と、アノテーターへの特別な指示を説明します

4. 次に、{{< ui >}}Next{{< /ui >}} をクリックします。
5. {{< ui >}}Schema{{< /ui >}} タブで、新しいキューのラベルスキーマを定義します。ラベルを構成する際、[Preview](プレビュー) ペインを使用して、アノテーターにラベルがどのように表示されるかを確認します。各ラベルは必須としてマークでき、オプションで以下を含めることができます: 
   - {{< ui >}}Assessment criteria{{< /ui >}}: アノテーターがそのラベル値に対して合格/不合格を示せるようにする
   - {{< ui >}}Reasoning{{< /ui >}}: アノテーターが短い説明を追加できるようにする
6. キューの構成を確認し、{{< ui >}}Create{{< /ui >}} をクリックしてキューを作成します。

   {{< img src="llm_observability/evaluations/annotation_queues/schema_edit.png" alt="[Edit Queue](キューの編集) モーダルの [Schema](スキーマ) タブが表示され、左側にラベル設定、右側にプレビューペインが表示されています。左側のパネルには、hallucination、formatting_error、refusal の 3 つのカテゴリを持つ failure_type というカテゴリラベルを設定するためのフィールドが表示されています。チェックボックスで [Assessment Criteria](評価基準) と [Reasoning](推論) のオプションを有効にします。右側のプレビューペインには、各カテゴリのチェックボックス、[Pass]/[Fail] 評価ボタン、推論テキストフィールドを備えた、アノテーター向けのラベルの表示形式が表示されています。" style="width:100%;" >}}

#### 評価ラベルのインポート {#importing-evaluation-labels}

完了した実験からキューを作成すると、Datadog は実験の evaluator scorer を空の編集可能なラベルとして自動的に追加します。既存の評価結果の値はキューにコピーされません。キューを作成する前に、インポートされたラベルを確認し、必要に応じて編集または削除します。

その他のキュー作成フローでは、{{< ui >}}Schema{{< /ui >}} タブの {{< ui >}}Add Evaluation as Label{{< /ui >}} を使用して、利用可能な評価ラベルを手動で追加します。

### ステップ 2: アノテーション用トレースの選択 {#step-2-select-traces-for-annotation}

Trace Explorer から手動でトレースをキューに追加するか、Automation Rules を使用してキューにトレースを自動的に追加できます。

{{< tabs >}}

{{% tab "Trace Explorer から手動で追加する" %}}
Trace Explorer から手動でトレースをキューに追加します: 
1. [{{< ui >}}AI Observability{{< /ui >}} > {{< ui >}}Traces{{< /ui >}}][1] に移動します
2. 利用可能なファセット（評価結果、エラー状態、アプリケーション、時間範囲）を使用してトレースをフィルタリングします
3. 個別のトレースを選択するか、複数のトレースを一括選択します
4. {{< ui >}}Flag for Annotation{{< /ui >}}をクリックします
5. {{< ui >}}Create New Queue{{< /ui >}}を選択するか、既存のキューを選択します

[1]: https://app.datadoghq.com/llm/traces
{{% /tab %}}

{{% tab "Automation Rules の使用" %}}
トレースを手動で選択する代わりに、Automation Rules を使用して、フィルターやサンプリング基準に基づいてトレースをアノテーションキューに自動的にルーティングします。これにより、手動でトレースを選択することなく、継続的かつ自動的にキューにトレースを追加できます。サポートされているフィルターフィールドや制限事項など、機能の詳細については、[Automation Rules][5] を参照してください。

<div class="alert alert-info">自動化は今後適用されます。ルールに一致する新しいトレースは、到着時にキューにルーティングされます。フィルターに一致する既存のトレースは、遡及的に追加されることはありません。</div>

Automation Rule にアノテーションキューのアクションを追加するには、次の手順を実行します。
1. [{{< ui >}}AI Observability{{< /ui >}} > {{< ui >}}Traces{{< /ui >}}][1] に移動します。
2. ルーティングするトレースを特定するためにフィルターを適用します（評価の失敗、レイテンシのしきい値、特定のアプリケーションなど）。許可されている内容については、[Automation Rules > Supported filter fields][6] を参照してください。
3. {{< ui >}}Automate Query{{< /ui >}}をクリックします。
4. サンプリングレートを設定します(アノテーションキューでは最大 5%、例: 一致するトレースの 2%)。
5. {{< ui >}}Actions{{< /ui >}} で、{{< ui >}}Add to Annotation Queue{{< /ui >}} を選択します。
6. ターゲットキューを選択します。
7. ルールを保存します。

ルールのフィルターに一致するトレースは、到着時にキューに追加されます。アノテーションキューは最大1,000件のレコードを保持でき、キューがその制限に達すると自動化は一時停止します。

[1]: https://app.datadoghq.com/llm/traces
[5]: /ja/llm_observability/configure/automation_rules/
[6]: /ja/llm_observability/configure/automation_rules/#supported-filter-fields
{{% /tab %}}
{{< /tabs >}}


## トレースのアノテーション {#annotating-traces}

### キューへのアクセス {#accessing-your-queues}

[{{< ui >}}AI Observability{{< /ui >}} > {{< ui >}}Annotations{{< /ui >}}][2] に移動して、利用可能なすべてのアノテーションキューを確認します。キューをクリックしてトレースリストを表示し、{{< ui >}}Review{{< /ui >}} をクリックしてアノテーションを開始します。

**注**: 新たにアノテーションタスクが割り当てられると、Datadog はキュー名、割り当てたユーザー、割り当てられたインタラクションを開くための直接リンクを記載したメールを送信します。オプトアウトするには、[Personal Settings email subscriptions][15] で Agent Observability アノテーション割り当てメールを無効にします。

[Review Mode](レビューモード) には以下が表示されます: 
- {{< ui >}}Full trace context{{< /ui >}} (右パネル): 
  - 入力、出力、メタデータを含む完全なスパンツリー
  - ツール呼び出しと中間推論ステップ
  - トレースおよび個々のスパンに関する評価結果

- {{< ui >}}Annotation controls{{< /ui >}} (左パネル): 
  - このキュー用に設定されたラベル
  - キュー内の位置を示す進捗インジケーター
  - ナビゲーションコントロール([Previous](前へ)、[Next](次へ))

   {{< img src="llm_observability/evaluations/annotation_queues/review.png" alt="左側にアノテーションパネル、右側にトレース詳細を表示するアノテーションレビューインターフェース。左側のパネルには、hallucination、formatting_error、refusal の failure_type チェックボックスを含むラベル操作項目、[Pass] ボタンと [Fail] ボタンを備えた requires_escalation の評価項目、および下部に [Save](保存) ボタンが表示されます。右側のパネルには、citizen_agent のトレース詳細が表示され、スパンツリー、評価結果、および天気情報クエリに関する JSON 形式のデータを表示する [Input](入力) と [Output](出力) の展開可能なセクションが含まれています。" style="width:100%;" >}}

### ラベルの適用 {#applying-labels}

各トレースについて: 
1. **トレース全体のコンテキストを確認**: 入力、出力、ツール呼び出し、評価結果を理解するために、必要に応じてスパンを展開します。
2. **ラベルを適用**: 評価に基づいて設定されたラベルを入力します。
3. アノテーションは自動保存されます。

### コメントの追加 {#adding-comments}

{{< ui >}}Comments{{< /ui >}}パネルを使用して、アノテーション作業中に他のレビュアーとそのインタラクションについて話し合います。コメントはレビュー中のトレースに関連付けられます。スパン内のやり取りについては、コメントは対応するスパンに関連付けられます。

コメントを追加するには: 
1. {{< ui >}}Comments{{< /ui >}}パネルを展開します。
2. {{< ui >}}Add comment{{< /ui >}} をクリックします。
3. コメントを入力して {{< ui >}}Save{{< /ui >}} をクリックします。

作成したコメントは編集または削除できます。

### アノテーションのベストプラクティス {#best-practices-for-annotation}

**一貫性を保つ**: 
- 開始前に、キューの説明とラベルの定義を確認します。
- 複数のアノテーターが同じキューで作業する場合は、基準について共通認識を確立します。
- 判断が難しいケースについては、メモに根拠を記録します。

**根拠を示す**: 
- 自由形式のメモを使用して、特定のラベルを適用した理由を記録します。
- 複数のトレースで見られるパターンをメモします。
- 根拠は、評価基準を洗練させ、失敗モードを理解するのに役立ちます。

## アノテーションビュー {#annotation-views}

アノテーションビューは、レビュー中のインタラクションをアノテーションワークスペースにどのように表示するかを制御します。会話、構造化データ、または生成された Web ページ用の組み込みビューを選択します。レビューのワークフローで別の表示方法が必要な場合は、[Datadog Apps][18] を使用してカスタムビューを作成します。

個々のアノテーションを適用する場合や [最終スコア][24] をレビューする場合は、同じインタラクションビューを使用します。

### 組み込みビューの使用 {#use-a-built-in-view}

1. アノテーションキューでインタラクションを開きます。
2. ビューメニューを開きます。
3. {{< ui >}}Default Views{{< /ui >}} で、ビューを選択します。

   | ビュー | 使用目的 |
   |------|-----------|
   | {{< ui >}}Trace Conversation{{< /ui >}} | メッセージとツール呼び出しを会話としてレビューします。|
   | {{< ui >}}Data Explorer{{< /ui >}} | 選択したスパンの出力に含まれる JSON オブジェクトと配列を調べます。|
   | {{< ui >}}Web Page Renderer{{< /ui >}} | 選択したスパンの出力に含まれる HTML と CSS をプレビューします。|

{{< ui >}}Full Interaction{{< /ui >}} を選択して、標準のトレースまたはセッションビューに戻ります。

#### トレースの会話の確認 {#review-a-trace-conversation}

{{< ui >}}Trace Conversation{{< /ui >}} を使用して、トレース全体でメッセージとツール呼び出しを追跡します: 

- メッセージコンテンツ、スパン名、およびサービスを検索します。
- {{< ui >}}System messages{{< /ui >}} を有効にして、システムメッセージとコンテキストメッセージを含めます。
- メッセージまたはツール呼び出しを選択して、関連付けられたスパンを選択します。
- {{< ui >}}Chat{{< /ui >}} と {{< ui >}}Span{{< /ui >}} を切り替えて、会話、または選択したスパンの入力と出力を確認します。
- 個々のメッセージ、ツール呼び出し、入力、または出力をコピーして、さらに確認します。

プレビューのトレースには、切り詰められたスパンコンテンツが含まれている場合があります。会話を解釈する際は、プレビューの通知を確認してください。

#### 構造化出力の確認 {#explore-structured-output}

選択したスパンが JSON オブジェクトまたは配列を返す場合は、{{< ui >}}Data Explorer{{< /ui >}} を使用します: 

- キーまたは値を検索します。
- {{< ui >}}Structured{{< /ui >}} を使用して、ネストされたフィールドを調べ、オブジェクトや配列を展開または折りたたみます。
- 整形された JSON 出力を確認するには、{{< ui >}}JSON{{< /ui >}} を使用します。

別のスパンを選択すると、出力が更新され、検索および展開の状態がリセットされます。スパンにサポートされている構造化出力がない場合は、別のスパンを選択するか、{{< ui >}}Full Interaction{{< /ui >}} を使用します。

#### Web ページの出力のプレビュー {#preview-web-page-output}

{{< ui >}}Web Page Renderer{{< /ui >}} を使用して、生成されたページ出力を確認します。サポートされている形式には、生の HTML やコードフェンスで囲まれた HTML、および `document`、`html`、`code` のいずれかのフィールドを含む JSON があります。JSON には、個別の `css` と `javascript`、または `js` のフィールドを含めることもできます。

プレビューは、スクリプトを無効にした状態で HTML と CSS をレンダリングします。JavaScript や外部リソースに依存するコンテンツは、不完全に表示される場合があります。ページ出力を含むスパンを選択して、そのプレビューを表示します。

### 公開済みカスタムビューの使用 {#use-a-published-custom-view}

1. アノテーションキューのインタラクションでビューメニューを開きます。
2. {{< ui >}}My Custom Views{{< /ui >}} または {{< ui >}}All Custom Views{{< /ui >}} の下でビューを検索します。
3. ビューを選択すると、その App でインタラクションが表示されます。

カスタムビューの横にある星を選択すると、そのグループの先頭に固定されます。カスタムビューは [App の権限][20] に従います。

ワークスペースは、同じブラウザで、そのユーザーと組織について最後に正常に読み込まれたビューを記憶します。インタラクション URL をコピーして、選択したビューを共有します。受信者にはキューへのアクセス権が必要であり、カスタムビューの場合は App へのアクセス権も必要です。

### カスタムビューの作成 {#create-a-custom-view}

カスタムビューを作成するには、以下が必要です。

- ビューメニューの{{< ui >}}Create a custom view{{< /ui >}}へのアクセス権。
- ローカルコーディングエージェントおよびNode.jsバージョン20.12.0以降。[Datadog Apps の前提条件][19] を参照します。
- アノテーションをレビューする組織でDatadog Appsを作成および公開するための権限。[App の権限][20] を参照します。

アノテーションキューでインタラクションを開きます。ビューメニューで、{{< ui >}}Create a custom view{{< /ui >}}を選択します。

#### ステップ 1: スキルのインストール {#step-1-install-the-skill}

{{< ui >}}Install skill{{< /ui >}} タブで、インストールコマンドをコピーし、プロジェクトのターミナルで実行します: 

```shell
npx skills add datadog-labs/agent-skills --skill datadog-app --full-depth -y
```

スキルがエージェントに表示されない場合は、エージェントを再起動します。すでにスキルをインストールしている場合は、次のステップに進みます。

#### ステップ 2: ビューの構築と公開 {#step-2-build-and-publish-the-view}

1. {{< ui >}}Copy prompt{{< /ui >}}タブで、{{< ui >}}What would you like to see?{{< /ui >}}に説明を入力します。例: 

   ```text
   Show tool calls as a timeline, highlight failed steps, and display the final response alongside the original input.
   ```

2. 生成されたプロンプトをコピーし、ローカルのコーディングエージェントに貼り付けます。プロンプトには、ターゲット組織とDatadogサイトが含まれています。また、選択したインタラクションを読み取るための手順と、その App をアノテーションビューとして識別するタグも含まれています。
3. 求められたら、ブラウザでの認証を完了します。セットアップダイアログに表示されている組織を選択します。
4. エージェントと連携して、ビューをローカルで構築およびプレビューします。結果を確認し、ターゲット組織へのアップロードと公開を承認します。詳細については、[App の構築とアップロード][21] および [App の公開と管理][22] を参照します。
5. セットアップダイアログに戻り、{{< ui >}}Use your view{{< /ui >}}タブを開きます。

#### 代替手段: ブラウザ認証の代わりに API キーを使用 {#alternative-use-api-keys-instead-of-browser-authorization}

CI またはブラウザでのサインインが利用できない環境では: 

1. {{< ui >}}Copy prompt{{< /ui >}}タブで{{< ui >}}Use API keys instead{{< /ui >}}を有効にします。
2. APIキーを選択または作成し、アプリケーションキーを入力します。アプリケーションキーには、[Actions API Access][23] と、Apps を作成および公開する権限が必要です。
3. 生成されたコマンドをコピーし、エージェントを起動する前に、ターミナルで実行して `DD_SITE`、`DD_API_KEY`、`DD_APP_KEY` を設定します。
4. 更新されたプロンプトをエージェントにコピーし、ビューの構築を続けます。

認証情報はターミナル環境に保持してください。ソースコードやフロントエンドバンドルには追加しないでください。

#### ステップ 3: ビューのプレビューと適用 {#step-3-preview-and-apply-the-view}

1. {{< ui >}}Use your view{{< /ui >}} タブで、{{< ui >}}Refresh{{< /ui >}} を選択して公開済みの Apps を読み込みます。
2. {{< ui >}}Published App{{< /ui >}}ドロップダウン内を検索し、ビューを選択します。一致する公開済みの App が 1 つしかない場合は、自動的に選択されます。
3. 選択したインタラクションが App を使用して表示されるプレビューを確認します。
4. {{< ui >}}Use this view{{< /ui >}}を選択して、アノテーションワークスペースに適用します。

{{< ui >}}Use this view{{< /ui >}}を選択すると、ワークスペースが選択したビューに切り替わります。ビューを適用せずにダイアログを閉じると、現在の選択内容が保持されます。

### カスタムビューを更新する {#update-a-custom-view}

1. ローカルエージェントと連携して App を変更し、変更内容をローカルでプレビューします。
2. 同じ App の更新バージョンをアップロードして公開します。
3. アノテーションワークスペースのビューメニューから{{< ui >}}Create a custom view{{< /ui >}}を開き、{{< ui >}}Use your view{{< /ui >}}に移動します。
4. {{< ui >}}Refresh{{< /ui >}} を選択し、App を選択して、更新されたプレビューを確認します。
5. {{< ui >}}Use this view{{< /ui >}} を選択して適用します。

### アノテーションビューのトラブルシューティング{#troubleshoot-annotation-views}

#### 公開済みの App が表示されない {#the-published-app-does-not-appear}

- アノテーションワークスペースと同じ組織および Datadog サイトに App を公開したことを確認します。
- 生成されたプロンプトのアノテーションビュータグを App の設定に残してください。
- App を表示する権限があることを確認します。
- 公開後に {{< ui >}}Refresh{{< /ui >}} を選択します。公開済みの Apps がない場合は、{{< ui >}}Back to prompt{{< /ui >}} を選択してエージェントとの作業を続けます。

#### 公開済みの Apps が読み込まれない {#published-apps-fail-to-load}

{{< ui >}}Refresh{{< /ui >}} を選択してリストの読み込みを再試行します。

## 最終スコア{#final-scores}

最終スコアを使用して、キュー内のインタラクションに対するレビュー済みのラベル値セットを記録します。個々のアノテーターの回答を比較し、不一致を解決し、評価の正解データとして使用する値を保存します。

各最終値は、そのラベルの型 (ブール値、カテゴリ、スコア、またはテキスト) に従います。ラベルがサポートしている場合は、合格/不合格の評価を記録し、理由を追加することもできます。個々のアノテーションは、最終スコアを保存した後も利用可能です。

### 最終スコアへのアクセス要件{#final-score-access-requirements}

最終スコアをレビューして保存するには、以下が必要です。

- ラベルスキーマとレビュー用インタラクションを備えたアノテーションキュー。
- アノテーションワークスペース内の{{< ui >}}Final Score{{< /ui >}}へのアクセス。
- 最終スコアを保存または更新するためのキュー管理権限。キューへのアクセス権を持つ他のユーザーは、最終スコアを表示できます。

### 最終スコアの確認と保存 {#review-and-save-a-final-score}

1. アノテーションキューを開きます。
2. {{< ui >}}Final Scores{{< /ui >}}テーブルタブを選択し、インタラクションを開きます。すでに開いているインタラクションから、{{< ui >}}Annotate{{< /ui >}}の横にある{{< ui >}}Finalized Score{{< /ui >}}を選択します。
3. 各ラベルについて、回答の概要を確認します。回答数を選択して、個々のレビュアーの値を確認します。{{< ui >}}Disagreement{{< /ui >}}インジケーターは、回答が異なるラベルを強調表示します。
4. 提案値、評価、および根拠を確認します。各提案を承認または拒否するか、フィールドを編集してレビュー済みの結果を入力します。提案されたフィールドを編集すると、その提案が承認されます。
5. 必要に応じて、{{< ui >}}Accept all{{< /ui >}}または{{< ui >}}Reject all{{< /ui >}}を使用して、保留中のすべての提案を解決します。
6. 追加の最終値と根拠を入力し、{{< ui >}}Save{{< /ui >}}をクリックします。

保存する前に、保留中のすべての提案を解決してください。最終スコアには明示的な保存が必要です。保存済みの最終スコアを更新するには、そのフィールドを編集して再度{{< ui >}}Save{{< /ui >}}をクリックします。

[組み込みまたはカスタムのアノテーションビュー][25]を使用して、最終スコアをレビューしながらインタラクションを確認します。

### 回答の要約と提案を解釈する {#interpret-response-summaries-and-suggestions}

回答の要約には、分布や不一致を含む、アノテーターが送信した値が表示されます。数値スコアの要約には、平均値や中央値などの統計も表示されます。

インタラクションに保存された最終スコアがない場合、ワークスペースは利用可能な回答から提案値を準備します: 

| ラベルタイプ | 提案された最終値 |
|------------|-----------------------|
| ブール値 | 最も頻度の高い値。合格/不合格ラベルの場合、要約には利用可能な場合に多数決の評価が使用されます。|
| カテゴリ | そのラベルの値を提供したレビュアーの半数を超える人が選択したオプション。|
| スコア | 最も頻度の高い数値。|
| テキスト | 個別の回答を確認した後、最終的なテキスト値を入力します。|

ブール値と数値の提案は、複数の値が最多票で並んだ場合、空のままになります。合格/不合格の評価の提案は、合格と不合格の件数が同数の場合、空のままになります。

提案される根拠には、レビュアーの説明が発言者を示す情報とともにまとめられます。テキストラベルの場合、レビュアーのテキスト回答も含まれます。この内容を承認する前に確認し、編集します。

提案された最終値は、保存する前に確認が必要です。個別のアノテーションを集計するデータセットのエクスポートには、[別の集計方法][26] が使用されます。

### 最終スコアと評価を比較する {#compare-final-scores-with-evaluations}

利用可能な場合は {{< ui >}}Compare evaluations{{< /ui >}} を使用して、レビュー済みの最終値と自動評価の結果を比較します: 

1. キューの {{< ui >}}Final Scores{{< /ui >}} テーブルタブを開きます。
2. {{< ui >}}Compare evaluations{{< /ui >}}を有効にします。
3. 各ラベルの最終スコア列と評価列を確認します。評価結果にカーソルを合わせると、最終値と一致しているかどうかが表示されます。

この比較では、ラベル名と値の型に基づいて結果を対応付けます。一致する評価、最終値、または利用可能な評価結果がない場合、テーブルに比較が表示されない理由が示されます。セッションレベルのスナップショット評価は、この比較では利用できません。

エクスポートオプションについては、[アノテーション付きデータのエクスポート][27] および [データセットへの追加][26] を参照してください。

### 最終スコアのトラブルシューティング{#troubleshoot-final-scores}

#### 保存できない {#save-is-unavailable}

- 保留中の値、評価、および理由の提案をすべて承認または拒否します。
- キューを管理する権限があることを確認します。
- フィールドを変更するか、提案を承認して、保存する結果を作成します。

#### ラベルに提案された最終値がない {#a-label-has-no-suggested-final-value}

レビュアーが値を送信したか、回答が同数で並んでいるかを確認します。回答を確認した後、最終値を入力します。テキストラベルの場合は、最終的なテキストを入力する必要があります。

## キューの管理{#managing-queues}

### キューの進捗状況の追跡{#tracking-queue-progress}

[Annotations](アノテーション) リストページには、各キューの進捗バーが表示され、レビュー済みのインタラクションと合計インタラクションの比率が示されます。これを使用して、キュー全体のアノテーションの完了状況を一目で監視します。

### キューアクセスの管理 {#managing-queue-access}

キューの所有者は、キューの詳細からレビュアーリスト、アクセス設定、および割り当てを管理します。キューの所有者のみが、レビュアーリスト、アクセス設定、または割り当てを変更できます。

アクセス制限は個別に適用されるため、いずれか一方または両方の制限を有効にできます。
- レビュアー制限は、未割り当てのインタラクションを指定されたレビュアーに限定します。
- 担当者制限は、割り当てられたインタラクションを担当者に限定します。
- 両方の制限が有効な場合、レビュアーは未割り当てのインタラクションにアノテーションを付けることができ、担当者は割り当てられたインタラクションにアノテーションを付けることができます。

キューの所有者はアクセス権を保持し、すべてのインタラクションにアノテーションを付けることができます。

これらの設定は、誰がキューにアノテーションを付けられるかを制御するものであり、誰がキューを閲覧できるかを制御するものではありません。キューを閲覧できるチームやロールを制限するには、[Data Access Control][17] を使用して、そのキューが属するプロジェクトへのアクセスを制限します。

### アノテーションラベルによるトレースのフィルタリング {#filtering-traces-by-annotation-labels}

{{< ui >}}Annotation Labels{{< /ui >}}ファセットを使用して、アノテーションキューで適用されたラベルでトレースをフィルタリングします。これにより、以下のことが可能になります。
- 特定の障害モードでタグ付けされたすべてのトレースを検索する（例：`failure_type: hallucination`）
- ダウンストリームレビュー、データセットの作成、またはデータ分析用の CSV エクスポートに向けて、対象を絞ったサンプルを作成する

### キュースキーマの編集 {#editing-queue-schema}

作成後にキューのラベルスキーマを変更できます。
1. [{{< ui >}}AI Observability{{< /ui >}} > {{< ui >}}Annotations{{< /ui >}}][2]に移動します。
2. キューを開きます。
3. 詳細パネルが非表示の場合は、{{< ui >}}View Details{{< /ui >}}をクリックします。
4. {{< ui >}}Edit{{< /ui >}}をクリックします。
5. ラベルの追加、削除、または変更を行います。
6. {{< ui >}}Save Changes{{< /ui >}}をクリックします。

<div class="alert alert-info">スキーマを変更しても、すでに適用されているラベルには影響しませんが、アノテーターには今後更新されたスキーマが表示されます。</div>

### アノテーション済みデータのエクスポート {#exporting-annotated-data}

分析や他のワークフローで使用するために、アノテーション済みトレースをエクスポートします。

1. [{{< ui >}}AI Observability{{< /ui >}} > {{< ui >}}Annotations{{< /ui >}}][2]に移動します。
2. キューを開きます。
3. トレースを選択します(またはすべてを選択します)。
4. {{< ui >}}Export{{< /ui >}}をクリックします。

ファイルは `annotations_<queue-id>.csv` としてダウンロードされます。[Export API][5] を使用して、プログラムからスパンデータを取得することもできます。最終スコアが利用可能な場合、CSVダウンロードには保存された最終スコアも含まれます。

{{% collapse-content title="CSV 形式" level="h4" expanded=false id="csv-format" %}}

各行は、1 つのアノテーション済みインタラクションを表します。ファイルの先頭には、次の固定列があります: 

| 列| 説明|
|--------|-------------|
| `Content ID` | アノテーション済みコンテンツの ID (トレース ID やセッション ID など) |
| `Type` | インタラクションの種類: `trace`、`experiment_trace`、または `session` |
| `Input` | 入力の概要 (セッションインタラクションの場合は空) |
| `Output` | 出力の概要 (セッションインタラクションの場合は空) |
| `Expected Output` | {{< ui >}}Include Expected Output{{< /ui >}} が有効な場合にのみ存在し、実験トレースの場合にのみ値が入る |

固定列の後には、ラベルごとにレビュアー1人あたり1セットの列が続きます。レビュアーは表示名のアルファベット順に並びます(スペースはアンダースコアに置き換えられます)。ラベルはキューのスキーマで定義された順序に従います: 

| 列| 説明|
|--------|-------------|
| `{reviewer}_{label}` | ラベル値 (文字列、数値、ブール値、または JSON 配列) |
| `{reviewer}_{label}_assessment` | `pass` または `fail` (そのラベルの評価基準が有効な場合) |
| `{reviewer}_{label}_reasoning` | 自由記述の理由 (そのラベルで理由の記入が有効な場合) |

レビュアーが特定の行にアノテーションを付けていない場合、それらのセルは空になります。

**例**: レビュアーが Alice Johnson と Bob Smith、ラベルが `quality` (スコア)と `failure_type` (カテゴリ)のキューでは、次の列ヘッダーが生成されます: 

```
Content ID,Type,Input,Output,Alice_Johnson_quality,Alice_Johnson_quality_assessment,Alice_Johnson_quality_reasoning,Alice_Johnson_failure_type,Alice_Johnson_failure_type_assessment,Alice_Johnson_failure_type_reasoning,Bob_Smith_quality,...
```

{{% /collapse-content %}}

#### トレース ID またはセッション ID によるスパンの取得 {#retrieve-spans-by-trace-id-or-session-id}

アノテーションデータをエクスポートした後、[Export API][5] を使用して CSV 内のトレースまたはセッションの完全なスパンデータを取得し、アノテーションラベルと結合します。

**トレース ID 別**: 

{{< code-block lang="bash" >}}
curl -G "https://api.datadoghq.com/api/v2/llm-obs/v1/spans/events" \
  -H "DD-API-KEY: <YOUR_DATADOG_API_KEY>" \
  -H "DD-APPLICATION-KEY: <YOUR_DATADOG_APPLICATION_KEY>" \
  --data-urlencode "filter[trace_id]=<TRACE_ID>"
{{< /code-block >}}

**セッション ID 別**: 

{{< code-block lang="bash" >}}
curl -G "https://api.datadoghq.com/api/v2/llm-obs/v1/spans/events" \
  -H "DD-API-KEY: <YOUR_DATADOG_API_KEY>" \
  -H "DD-APPLICATION-KEY: <YOUR_DATADOG_APPLICATION_KEY>" \
  --data-urlencode "filter[query]=@session_id:<SESSION_ID>"
{{< /code-block >}}

### データセットへの追加{#adding-to-datasets}

アノテーション済みトレースを実験評価用のデータセットに転送します: 

1. [{{< ui >}}AI Observability{{< /ui >}} > {{< ui >}}Annotations{{< /ui >}}][2]に移動します。
2. キューを開きます。
3. 転送するトレースを選択します。
4. {{< ui >}}Add to Dataset{{< /ui >}}をクリックします。
5. データセットの {{< ui >}}expected output{{< /ui >}} を設定します: 
   - {{< ui >}}From interaction{{< /ui >}}: 各トレースの実際の出力を使用します。実験トレースの場合、{{< ui >}}Expected output{{< /ui >}} を選択して、実験のソースデータセットにある元の期待される出力を使用することもできます。
   - {{< ui >}}From annotation label{{< /ui >}}: アノテーターが適用した値を使用します。1 つ以上のラベルを選択します。レコードの `expected_output` は、選択内容に基づいて構築されます。
   - {{< ui >}}From final score{{< /ui >}}: アノテーター間で集計された値ではなく、各ラベルに記録された最終スコアを使用します。1 つ以上のラベルを選択します。レコードの `expected_output` は、選択したラベル名をキーとする JSON オブジェクトです。選択したラベルの最終スコアがないトレースも、そのラベルの値を `null` としてエクスポートされます。
6. 既存のデータセットを選択するか、新しいデータセットを作成します。

**期待される出力**がアノテーションラベルから構築される場合、エクスポートされる値はラベル名をキーとする JSON オブジェクトになります(例: `{ "is_harmful": false, "tone": ["neutral"], "topics": ["safety", "policy"] }`)。1 つのラベルを選択しても複数のラベルを選択しても、同じ形式になります。カテゴリラベルは、単一選択か複数選択かに関わらず、常に選択されたオプションの配列としてエクスポートされます。

{{% collapse-content title="アノテーター間でのアノテーション値の集計" level="h4" expanded=false id="annotation-aggregation" %}}

複数のアノテーターが同じトレースにアノテーションを付けた場合、各ラベルの値はコンセンサスによって次のように集計されます: 

| ラベルタイプ   | 集計                                                                |
| ------------ | -------------------------------------------------------------------------- |
| ブール値      | 多数決（同数の場合は`true`を優先）                              |
| カテゴリ  | 積集合: すべてのアノテーターが選択したオプションをソートした集合      |
| スコア        | 平均                                                                    |
| テキスト         | 回答のリスト                                                          |

カテゴリラベル (単一選択または複数選択)の場合、集計値は *すべて*のアノテーターが選択したオプションのソート済み配列になります。アノテーターの選択が1つでも異なる場合、値は空の配列になります。たとえ1人のアノテーターしかトレースにアノテーションを付けていない場合でも、結果は常に配列になります。

**例: カテゴリ (コンセンサス)**3 人のアノテーターが `tone` を評価し、全員の評価が一致しました: 

- アノテーター A: `polite`
- アノテーター B: `polite`
- アノテーター C: `polite`

集計結果: `["polite"]`。

**例: カテゴリカル (不一致)。**3 人のアノテーターが`tone`を評価し、1 人の評価が異なりました: 

- アノテーター A: `polite`
- アノテーター B: `rude`
- アノテーター C: `polite`

集計結果: `[]`。`rude`はすべてのアノテーターのセットに含まれていないため、積集合は空になります。

**例: カテゴリカル (複数選択)。**3 人のアノテーターが`topics`にタグを付けます (それぞれが複数のオプションを選択できます): 

- アノテーター A: `["safety", "policy"]`
- アノテーター B: `["safety", "billing"]`
- アノテーター C: `["safety", "policy"]`

集計結果: `["safety"]`。`safety`のみがすべてのアノテーターのセットに含まれ、`policy`は B の選択に、`billing`は A と C の選択に含まれていません。

**例: テキスト。**2 人のアノテーターがメモを残しています: 

- アノテーター A: `"Confusing phrasing"`
- アノテーター B: `"Tone too casual"`

集計結果: `["Confusing phrasing", "Tone too casual"]`。すべてのアノテーターの値が保持されます。

アノテーターごとの生の値は、アノテーターの識別情報とともに、各レコードのメタデータに保持されます。デフォルトのコンセンサスがワークフローに合わない場合は、別の戦略 (中央値、加重投票、レビュアーによる選択など) を使用して再計算できます。

{{% /collapse-content %}}

期待される出力として選択されなかったラベルも、最終的なスコアやその評価および理由とともに、各トレースのメタデータとして含まれます。

オフライン実験でのデータセットの使用に関する詳細については、[Datasets][3] を参照してください。

### キューの削除 {#deleting-queues}

キューを削除するには、次の操作を行います。
1. [{{< ui >}}AI Observability{{< /ui >}} > {{< ui >}}Annotations{{< /ui >}}][2]に移動します。
2. キューを開きます。
3. [Details](詳細) パネルの{{< ui >}}Delete{{< /ui >}}をクリックします。

<div class="alert alert-info">キューを削除すると、キューとラベルの関連付けは削除されますが、基になるトレースは Agent Observability から削除されません。トレースには引き続き Trace Explorer からアクセスできます。</div>

## API の使用 {#using-the-api}

アノテーションキューはプログラムで管理できます。以下のエンドポイントは、[Agent Observability API reference][4] で利用できます。

| エンドポイント | 説明 |
|----------|-------------|
| [アノテーションキューを一覧表示][6] | 組織内のすべてのアノテーションキューを一覧表示します。|
| [アノテーションキューを作成][7] | アノテーションキューを作成します。`name`と`project_id`は必須です。作成時にラベルを定義するためのオプションの`annotation_schema`を含めます。|
| [アノテーションキューを更新][8] | キューの`name`、`description`、または`annotation_schema`を部分的に更新します。|
| [アノテーションキューを削除][9] | IDを指定してアノテーションキューを削除します。 |
| [キューにインタラクションを追加][10] | レビューのために、1 つ以上のトレースをアノテーションキューに追加します。|
| [キューからインタラクションを削除][11] | インタラクション ID を指定して、キューから特定のインタラクションを削除します。 |
| [アノテーション付きインタラクションを取得][12] | キューのすべてのインタラクションと、それらに適用されたアノテーションラベルを取得します。|
| [ラベルスキーマを取得][13] | キューに設定されているラベルスキーマを取得します。|
| [ラベルスキーマを更新][14] | キューのラベルスキーマを作成または置換します。|

## データ保持 {#data-retention}


| データ              | 保持期間                                    |
| ----------------- | ----------------------------------------------------|
| キュー内のトレース  | アノテーションが付与されない限り、組織のスパン保持期間を超えて保持されません |
| アノテーション付きトレース  | アノテーション付与時から 90 日間、またはそれより長い場合はスパン保持期間 |
| アノテーションラベル | アノテーションが付与されたトレースと同じ期間           |

トレースにアノテーションを付与すると追加料金なしで保持期間が延長され、短いスパン保持期間では期限切れになるトレースも、アノテーション付与時から 90 日間保持されます。詳細については、[Data Governance][16] を参照してください。


## ワークフローの例 {#example-workflows}

{{% collapse-content title="エラー分析と失敗モードの発見" level="h3" expanded=true id="example-error-analysis-and-failure-mode-discovery" %}}
失敗したトレースをレビューして、繰り返されるパターンを特定し、本番環境でアプリケーションがどのように失敗するかを分類します。

1. Trace Explorer で、評価に失敗したトレースや特定のエラーパターンに該当するトレースを絞り込みます
2. 手動でトレースを選択し、アノテーションキューに追加します
3. アノテーターがトレースをレビューし、自由形式のメモに失敗の種類を記録します
4. 一般的なパターン (特定のコンテキストでのハルシネーション、フォーマットの問題、不適切な拒否など) が明らかになります
5. 特定された失敗モードのカテゴリラベルを作成し、トレースを再分類します
6. 失敗モードの分布を使用して修正の優先順位を付けます

#### キュー設定 {#queue-configuration}

- **ラベル**: 自由形式のメモ、カテゴリ`failure_type`ラベル、合格/不合格の評価
- **アノテーター**: プロダクトマネージャー、エンジニア、ドメインエキスパート

{{% /collapse-content %}}

{{% collapse-content title="LLM-as-a-Judge 評価器の検証" level="h3" expanded=true id="example-validating-llm-as-a-judge-evaluations" %}}

自動評価器の判定が不確か、または誤っている可能性のあるトレースを見つけ、人間に正解データを提供してもらいます。

1. 評価結果をサンプリングします: すべての結果、または指定したスコア/しきい値に該当する結果
2. 選択したトレースをアノテーションキューに追加します
3. アノテーターがトレースをレビューし、同じ基準に基づいて人手でスコアを付けます
4. 人間のラベルと自動評価スコアを比較します
5. 系統的な不一致 (評価者が厳しすぎる、寛容すぎる、または基準を誤解しているなど) を特定します
6. 不一致に基づいて評価者のプロンプトを改善します

#### キュー設定 {#queue-configuration-1}

- **ラベル**: 評価基準に対応する数値スコア (0-10)、カテゴリ`judge_accuracy`ラベル、評価根拠のメモ
- **アノテーター**: 評価基準を理解している当該分野の専門家

{{% /collapse-content %}}

{{% collapse-content title="ゴールデンデータセットの作成" level="h3" expanded=true id="example-golden-dataset-creation" %}}

回帰テストおよび継続的な検証のために、人間が検証したラベル付きのベンチマークデータセットを構築します。

1. Trace Explorer から多様な本番環境のトレースをサンプリングします (良例と悪例の両方)
2. アノテーションキューにトレースを追加します
3. アノテーターが複数の品質面からトレースをレビューし、ラベル付けを行います
4. 信頼性が高く、適切にラベル付けされた例をゴールデンデータセットに追加します
5. プロンプト変更の CI/CD 回帰テストにデータセットを使用します
6. 新しいエッジケースでデータセットを継続的に拡張します

#### キュー設定 {#queue-configuration-2}

- **ラベル**: 品質の各側面を網羅する複数のカテゴリラベル、数値スコア、合格/不合格の評価、メモ
- **アノテーター**: 一貫性を保つためのドメイン専門家チーム
{{% /collapse-content %}}

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/llm/traces
[2]: https://app.datadoghq.com/llm/annotations/queues
[3]: /ja/llm_observability/improve/datasets
[4]: /ja/api/latest/agent-observability/
[5]: /ja/llm_observability/investigate/export_api/?tab=model#api-standards
[6]: /ja/api/latest/agent-observability/#list-agent-observability-annotation-queues
[7]: /ja/api/latest/agent-observability/#create-an-agent-observability-annotation-queue
[8]: /ja/api/latest/agent-observability/#update-an-agent-observability-annotation-queue
[9]: /ja/api/latest/agent-observability/#delete-an-agent-observability-annotation-queue
[10]: /ja/api/latest/agent-observability/#add-annotation-queue-interactions
[11]: /ja/api/latest/agent-observability/#delete-annotation-queue-interactions
[12]: /ja/api/latest/agent-observability/#get-annotated-queue-interactions
[13]: /ja/api/latest/agent-observability/#get-annotation-queue-label-schema
[14]: /ja/api/latest/agent-observability/#update-annotation-queue-label-schema
[15]: /ja/account_management/#email-subscriptions
[16]: /ja/llm_observability/data_governance/
[17]: /ja/llm_observability/data_governance/access_control/
[18]: /ja/actions/datadog_apps/
[19]: /ja/actions/datadog_apps/build/#prerequisites
[20]: /ja/actions/app_builder/access_and_auth/#app-permissions
[21]: /ja/actions/datadog_apps/build/#build-and-upload-your-app
[22]: /ja/actions/datadog_apps/#publish-and-manage-your-apps
[23]: /ja/account_management/api-app-keys/#actions-api-access
[24]: #final-scores
[25]: #annotation-views
[26]: #adding-to-datasets
[27]: #exporting-annotated-data
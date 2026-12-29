---
aliases:
- /ja/llm_observability/monitoring/cost/
description: LLM のトークン使用量とコストを監視します。
title: コスト
---
{{< img src="llm_observability/ao_cost_overview.png" alt="Agent Observability のコスト概要" style="width:100%;" >}}

Agent Observability は、プロバイダーの公開価格モデルと LLM/埋め込みスパンに注釈付けされたトークン数を使用して、各 LLM リクエストの推定コストを自動的に計算します。

この情報をトレースやアプリケーション全体で集計することで、LLM モデルの利用パターンと、それが全体的な支出に与える影響についての洞察を得ることができます。

ユースケース: 
- モデル、リクエスト、アプリケーションの各レベルで、LLM の支出がどこから発生しているかを把握し、理解する
- トークン使用量とコストの経時的な変化を追跡し、将来の高額請求を未然に防ぐ
- LLM コストを、アプリケーション全体のパフォーマンス、モデルバージョン、モデルプロバイダー、プロンプトの詳細と単一のビューで関連付ける

## コスト監視の設定 {#setting-up-cost-monitoring}

Datadog では、LLM コストを監視するために 2 つの方法を提供しています。
- [自動](#automatic): [サポートされている LLM プロバイダー](#supported-providers)の公開料金を使用します。
- [手動](#manual): カスタム料金、セルフホストモデル、またはサポートされていないプロバイダーの場合は、独自のコスト値を手動で指定します。

### 自動 {#automatic}
LLM リクエストに [掲載されているサポート対象のプロバイダー](#supported-providers) が含まれている場合、Datadog は以下に基づいて各リクエストのコストを自動的に計算します。

- [自動インスツルメンテーション][1] またはユーザーによる手動アノテーションのいずれかによって提供される、LLM/埋め込みスパンに付加されたトークン数
- モデルプロバイダーの公開価格レート

### 手動 {#manual}
コスト情報を手動で指定するには、[SDK リファレンス][2] または [API][3] で説明されているインスツルメンテーションの手順に従います。コストを手動で設定する場合(例: `total_cost` の設定)、単位はドルである必要があります。ただし、コストはナノドル単位で保存されます。

<div class="alert alert-info">コスト情報の一部のみを提供した場合、Datadog は不足している情報を推定しようとします。例えば、合計コストは提供しても入力/出力コストの値を提供しなかった場合、Datadog はプロバイダーの料金設定とスパンに注釈付けされたトークン値を使用して、入力/出力コストの値を計算します。これにより、手動で提供した合計コストと、Datadog が計算した入力/出力コストの合計との間に不一致が生じる可能性があります。Datadog は、これらの値が異なる場合でも、提供された合計コストをそのまま表示します。</div>

#### トークン数の計算方法 {#how-token-counts-are-calculated}
トークン使用量フィールドには、以下の関係が適用されます。
{{< img src="llm_observability/llm_token_relationships.png" alt="Agent Observability がトークン数を計算する方法を示す図: total_tokens は input_tokens と output_tokens の合計です。input_tokens は non_cached_input_tokens、cache_read_input_tokens、および cache_write_input_tokens の合計です。reasoning_output_tokens は output_tokens のサブセットです。" style="width:100%;" >}}

トークンフィールドのすべてのサブコンポーネントが提供されている場合、Datadog は親トークンフィールドを自動的に計算するため、別途送信する必要はありません。

例: 
- `input_tokens` は `non_cached_input_tokens`、`cache_read_input_tokens`、および `cache_write_input_tokens` から推論できます
- `total_tokens` は input_tokens と output_tokens から推論できます

キャッシュ使用量に関する情報が利用可能な場合、Datadog はキャッシュトークンの内訳をすべて提供することを推奨しています。Datadog は、キャッシュされた入力のコストを計算する際、プロバイダー固有のキャッシュ読み取りとキャッシュ書き込みの料金単価を自動的に適用します。

`input_tokens` のみが提供された場合、Datadog はすべての入力トークンをキャッシュされていない入力トークンとして扱います。キャッシュの内訳を一部のみ提供すると、トークン数が不正確になったり、コストに不一致が生じたりする可能性があります。

## サポートされているプロバイダー {#supported-providers}
Datadog は、以下のサポートされているプロバイダーに対して行われた LLM リクエストのコストを、各公式ドキュメントで公開されている料金情報を使用して自動的に計算します。

Datadog は、OpenAI、Hugging Face、Gemini、Anthropic のモデルから OpenRouter 経由で提供されるモデルまで、[800 以上のモデル][4] の推定コストに対応しています。

## メトリクス {#metrics}

利用可能なコストおよびトークンメトリクスについては、[Agent Observability Metrics][5] を参照します。推定コストメトリクスは **ナノドル** 単位で測定され、トークンメトリクスは **トークン** 単位で測定されます。

コストメトリクスには、値の発生元を示す `source` タグが含まれます。
- `source:auto` — 自動計算された値
- `source:user` — 手動で提供

### コストとトークンの内訳 {#cost-and-token-breakdowns}

`ml_obs.span.llm.cost` および `ml_obs.span.llm.tokens` は、以下のタグによってコストとトークンの使用量を分割するカウントメトリクスです。コストには、LLM スパンと埋め込みスパン、およびユーザーが提供したツールスパンのコストが含まれます。トークンの使用量には、LLM スパンのみが含まれます。埋め込みトークンの使用量については、`ml_obs.span.embedding.input.tokens` を使用します。

OpenAI Realtime のトークン内訳を自動的に取得するには、Python では `ddtrace` 4.17.0 以降が必要です。Node.js の場合は、`dd-trace` 6.25.0 以降(v6)、または 5.136.0 以降(v5)を使用します。サポートされている統合については、[マルチモーダルインスツルメンテーション][11] を参照します。

プロバイダーのツール料金とは、LLM スパンにおけるウェブ検索などの組み込みツールに対する料金です。ユーザーが提供するツールスパンコストとは、ツールスパンに対してユーザーが手動で提供するコストです。

| タグ | 値 | 説明 |
|-----|--------|-------------|
| `io_type` | `input`、`output`、`unknown` | 入力または出力の寄与。 |
| `input_type` | `non_cached`、`cache_read`、`cache_write`、`unknown` | 入力値のキャッシュカテゴリ。その他の方向については省略されます。 |
| `output_type` | `reasoning`、`non_reasoning`、`unknown` | データからカテゴリを特定できる場合の、出力値の推論カテゴリ。トークン以外のツール料金では、このタグは省略されます。 |
| `token_modality` | `text`、`audio`、`image`、`unknown`、`other` | トークンのモダリティ。`other` は、プロバイダーのツール料金やユーザーが提供したツールスパンのコストなど、トークン以外のコスト寄与分にのみ適用されます。 |
| `ttl` | `5m`、`1h` | その内訳が利用可能な場合のキャッシュ書き込みの有効期間。その他の寄与分については省略されています。|

該当する内訳タグについて、詳細が利用できない場合は `unknown` を使用します。`unknown` の値は、使用量がゼロであることを意味するものではありません。例えば、プロバイダーがキャッシュ使用量を報告しない場合、入力トークンには `input_type:unknown` のタグが付けられます。キャッシュ使用量や推論使用量を個々のモダリティに割り当てることができない場合、値は既知のカテゴリを維持し、`token_modality:unknown` を使用します。

{{< img src="llm_observability/input_token_breakdown.png" alt="テキストとオーディオの使用量が非キャッシュトークンとキャッシュ読み取りトークンに分割されていることを示す入力トークンのツールチップ。" caption="モダリティおよびキャッシュカテゴリ別に分類された、LLM スパンの入力トークン。" style="width:100%;" >}}

### 合計メトリクスと内訳メトリクスの選択 {#choose-between-total-and-breakdown-metrics}

スパンごとの統計には合計メトリクスを使用し、カテゴリ間の使用量を比較するには内訳メトリクスを使用します。

#### スパンごとの合計の分析 {#analyze-totals-per-span}

スパンごとの平均値およびパーセンタイルには、`ml_obs.span.llm.total.cost` および `ml_obs.span.llm.total.tokens` の分布を使用します。各分布は、該当するスパンごとに1つの合計観測値を記録します。合計コストには、LLMスパンと埋め込みスパン、およびユーザーが提供したツールスパンのコストが含まれます。合計トークンには、LLMスパンのみが含まれます。

例として、スパンごとの平均コストと平均トークン使用量をグラフ化します: 

```text
avg:ml_obs.span.llm.total.cost{ml_app:my-app}
avg:ml_obs.span.llm.total.tokens{ml_app:my-app}
```

#### カテゴリ別に使用量を分析します {#analyze-usage-by-category}

カテゴリ間のコストとトークン使用量を比較するには、`ml_obs.span.llm.cost`および`ml_obs.span.llm.tokens`を使用します。`sum`と`.as_count()`を使用して、各項目の寄与分を集計します。これらのメトリクスは、スパンごとの平均値やパーセンタイルを提供しません。

例えば、以下のクエリは、入力または出力とモダリティ別のコスト、およびキャッシュカテゴリとモダリティ別の入力トークンをグラフ化します: 

```text
sum:ml_obs.span.llm.cost{ml_app:my-app} by {io_type,token_modality}.as_count()
sum:ml_obs.span.llm.tokens{ml_app:my-app,io_type:input} by {input_type,token_modality}.as_count()
```

{{< img src="llm_observability/cost_by_token_modality.png" alt="トークンモダリティ別の推定LLMコストの折れ線グラフ（オーディオとテキストをセント単位で表示）。" caption="トークンモダリティ別にグループ化された推定LLMコスト（セント単位で表示）。" style="width:100%;" >}}

有効な合計コストまたはトークン数を持つスパンの場合、その内訳値の合計は、その合計値と一致します。コストまたはトークンの合計が利用できない場合、内訳メトリクスは利用可能な入力または出力の値を保持します。対応する合計分布には観測値が含まれません。

合計を計算する際は、同じ使用量を二重にカウントするため、内訳メトリクスを対応する `.total.*` メトリクスに加算しません。

## コストおよびトークンメトリクスのカスタムタグ{#custom-tags-on-cost-and-tokens-metrics}

Datadog の LLM コストおよびトークンメトリクスには、`model_name`、`model_provider`、`ml_app` などの OOTB(out of the box) タグが付属しています。LLMの利用コストをアプリケーション固有の属性（チーム、顧客層、機能など）で分類するには、スパンタグの一部を、生成されるコストおよびトークンメトリクスのカスタムタグとして設定できます。

<div class="alert alert-info">カスタムタグは、LLM の <strong>コスト</strong> (<code>ml_obs.span.* cost</code>) および <strong>トークン</strong> (<code>ml_obs.span.* tokens</code>) メトリクスにのみ適用されます。その他のスパンメトリクス (例:  <code>ml_obs.span.duration</code>) は影響を受けません。</div>

### 仕組み{#how-it-works}

1. SDK の `tags` パラメータ (または自動インストルメンテーション) を使用して、LLM スパンにコストの内訳を表示したい属性のタグを付けます。
2. 同じアノテーション内で、それらのタグキーを `cost_tags` (Python) または `costTags` (Node.js) パラメータに渡すことで、どのタグキーをコストメトリクスに反映させるかを指定します。完全なインストルメンテーション構文とタイミングルールについては、[SDK Reference][7]を参照してください。OpenTelemetry インストルメンテーションでは、`_dd.ml_obs.cost_tags` スパン属性を設定します。[OpenTelemetry コストタグ][12]を参照します。
3. 伝播されると、それらのタグキーはLLMコストおよびトークンメトリクスのタグとして表示されます。これらのタグキーは、ダッシュボード、モニター、ノートブック、トレース検索など、これらのメトリクスを利用するDatadogのあらゆる場所で使用できます。

<div class="alert alert-warning">値の種類が限られているタグのみを設定してください（例： <code>team</code>,<code>customer_tier</code>、または <code>feature</code>).ユーザーIDやリクエストIDのように、値の種類に制限がない、またはカーディナリティが高いタグは完全にはサポートされておらず、生成されるメトリクスでは値が切り詰められたり、タグが省略されたりする可能性があります。</div>

### ユースケース: アプリケーション属性によるコストのフィルタリングとグループ化 {#use-case-filter-and-group-spend-by-an-application-attribute}

カスタムタグを使用して、標準のメトリクスタグに含まれていない属性ごとにコストを内訳表示します。`ml_obs.span.llm.total.cost`を`team`でグループ化したダッシュボードウィジェットを作成して、どのチームのLLM使用量が時間の経過とともに消費を押し上げているかを確認します。また、同じクエリにメトリクスモニターを設定し、使用量がしきい値を超えたときに各チーム（または顧客層、機能、環境）に対して個別にアラートを送信するようにします。

### ユースケース: プロンプトキャッシュの有効性の追跡 {#use-case-track-prompt-caching-effectiveness}

多くのLLMプロバイダーは、繰り返し処理を減らすために、再利用されるプロンプトプレフィックスをキャッシュします。"prompt_version" や "prompt_template_id," などのプロンプト識別子をスパンのタグに設定し、これらのタグで内訳を表示すると、次のことが可能です: 

- プロンプトのバリエーションを、プロバイダーのキャッシュをどれだけ効果的に再利用しているかで比較します。例えば、次の式を使用してキャッシュヒット率を追跡します。`ml_obs.span.llm.input.cache_read.tokens / ml_obs.span.llm.input.cache_write.tokens` 
- キャッシュにデータを書き込むものの、ほとんど再利用しないプロンプトを特定します。これは通常、プレフィックスが不安定であるか、頻繁に無効化されている兆候です。
- プレフィックスが短すぎてキャッシュの対象にならないか、呼び出しのたびに変わるため、キャッシュにまったくヒットしないプロンプトを見つけます。
- コストの増加につながる前に、トークンメトリクスに現れるキャッシュ効率の低下を検知してアラートを出します

{{< img src="llm_observability/cost_tags_cache.png" alt="カスタムの prompt_version タグでグループ化された、キャッシュから読み取った入力トークン、キャッシュに書き込んだ入力トークン、キャッシュされていない入力トークンを比較するダッシュボード。" style="width:100%;" >}}

## Agent Observability でのコスト表示 {#view-costs-in-agent-observability}
Agent Observability で、左側のナビゲーションから {{< ui >}}Cost{{< /ui >}} を選択し、[_Cost Overview_](コスト概要) を開きます。このページには、選択した期間におけるすべてのLLMアプリケーション、プロバイダー、およびモデル全体での推定AI支出が表示されます。

[Cost Overview] には以下が含まれます: 
- {{< ui >}}Spend breakdown{{< /ui >}}: 前の期間と比較した{{< ui >}}Total Estimated Spend{{< /ui >}}のサンキーダイアグラム。{{< ui >}}By app{{< /ui >}}、{{< ui >}}By provider{{< /ui >}}、または{{< ui >}}Custom Tags{{< /ui >}}を選択して、どのアプリケーション、プロバイダー、または[カスタムタグ](#custom-tags-on-cost-and-tokens-metrics)が支出を占めているかを分析します。各エントリには、支出額、総支出に占める割合、および前の期間からの変化が表示されます。
- {{< ui >}}Cost Savings Opportunity{{< /ui >}}: プロバイダーのプロンプトキャッシュを使用していないプロンプトなど、支出を削減する具体的な方法を特定する[Insights][8]。各インサイトには、影響を受けるアプリケーションと推定節約額が記載されています。[Frontier model sizing][9]は、より低コストなモデルでの試行を優先するために、プレミアムモデルの支出を強調表示します。
- {{< ui >}}Cost Trend{{< /ui >}}: 1つまたはすべてのアプリケーションにわたる支出の時系列データ。アプリケーション、サービス、モデル名、モデルプロバイダー、またはカスタムタグでグループ化し、フィルターを追加して結果を絞り込みます。
- {{< ui >}}Wasted Spend{{< /ui >}}: 失敗した呼び出し、低品質な応答、および [Insights][8] によって発見された問題に対する支出を、アプリケーション別に分類したもの。Insights によって特定された無駄については、その調査結果を開いて根本原因、影響を受けたトレース、および推奨される修正を確認します。[Insights が無駄な支出を測定する方法][10]を参照します。
- {{< ui >}}Cache Efficiency{{< /ui >}}: プロンプトキャッシュによる正味の節約額、キャッシュヒット率、キャッシュ再利用率、およびキャッシュされていない入力のコスト。正確なキャッシュメトリクスを得るには、完全な [キャッシュトークンの内訳](#how-token-counts-are-calculated)を提供します。

単一のアプリケーションのコストを表示するには、[Cost Overview] のサンキーダイアグラムでそのアプリケーションをクリックします。または、{{< ui >}}Applications{{< /ui >}}から選択して{{< ui >}}Cost{{< /ui >}}タブを開きます。アプリケーションの [_Cost view_](コストビュー) には、次の機能があります: 
- {{< ui >}}Filter{{< /ui >}}: コストビューを特定の属性に絞り込むためのオプション
- {{< ui >}}Total Cost (Estimated){{< /ui >}} および {{< ui >}}Total Tokens{{< /ui >}}: 出力、キャッシュされていない入力、キャッシュ読み取り入力、キャッシュ書き込み入力、埋め込みトークンを含む、トークンタイプ別の内訳サマリー
- {{< ui >}}Cost Trend{{< /ui >}}: モデル、プロバイダー、トークンタイプ、またはカスタムタグ別にグループ化した支出の推移
- {{< ui >}}Most Expensive LLM Calls{{< /ui >}}: コストが最も高いリクエストの一覧

{{< img src="llm_observability/cost_tracking_trace_v2.png" alt="トレース詳細におけるコストデータ。" style="width:100%;" >}}

コストデータはアプリケーションのトレースやスパン内でも利用できるため、リクエスト（トレース）レベルと操作（スパン）レベルの両方でコストを把握できます。
トレースまたはスパンをクリックすると、トレース全体と個々の LLM (大規模言語モデル) 呼び出しのコストメトリクスを含む詳細なサイドパネルが開きます。
トレースビューの上部にあるバナーには、推定コストや合計トークン数など、トレース全体の集計コスト情報が表示されます。これらの値にカーソルを合わせると、入力および出力のトークン数やコストの内訳が表示されます。

個別の LLM スパンを選択すると、その LLM リクエストのコストメトリクスが表示されます。

[Traces](トレース) ページでコスト関連のデータをクエリするには、左側の {{< ui >}}Cost{{< /ui >}} ファセットを使用します。

または、以下のスパン属性を直接クエリします。
- `@metrics.input_tokens` / `@metrics.estimated_input_cost`
- `@metrics.output_tokens` / `@metrics.estimated_output_cost`
- `@metrics.total_tokens` / `@metrics.estimated_total_cost`
- `@metrics.non_cached_input_tokens` / `@metrics.estimated_non_cached_input_cost`
- `@metrics.cache_read_input_tokens` / `@metrics.estimated_cache_read_input_cost`
- `@metrics.cache_write_input_tokens` / `@metrics.estimated_cache_write_input_cost`
- `@metrics.reasoning_output_tokens` / `@metrics.estimated_reasoning_output_cost`

## LLM コスト監視のトラブルシューティング {#troubleshoot-llm-cost-monitoring}

トレースに LLM のコスト値がない場合や、値が不正確に見える場合は、一般的な原因と修正方法について以下のセクションを参照してください。

### トレースに「PARTIAL COST」または「COST UNAVAILABLE」と表示される {#trace-shows-partial-cost-or-cost-unavailable}

トレース内の各 LLM スパンのコストは個別に計算されます。この警告は、トレース内の 1 つ以上の LLM スパンでコストの見積もりがない場合に表示されます。

- {{< ui >}}PARTIAL COST{{< /ui >}}: Datadog はトレース内の一部の LLM スパンのコストを計算しましたが、残りのスパンのコストは計算していません。{{< ui >}}Estimated Cost{{< /ui >}}の値は、コストが計算されたスパンのみの合計を反映しています。
- {{< ui >}}COST UNAVAILABLE{{< /ui >}}: Datadog は、トレース内のどの LLM スパンについてもコストを計算できませんでした。

警告にカーソルを合わせると、影響を受けるスパンの数、コストが欠落している理由、および影響を受けるスパンの名前が表示されます。理由は、次のいずれかのカテゴリに分類されます。

#### サポートされていないモデルプロバイダー{#unsupported-model-provider}

スパン上の LLM モデルのプロバイダーが [サポートされているプロバイダーのリスト](#supported-providers)に含まれていないため、Datadog には適用できる公開料金がありません。

修正方法: 
- スパンの `model_provider` がサポートされているプロバイダー識別子と一致していることを確認します。[サポートされているプロバイダーのリスト](#supported-providers)を参照します。
- スパンにコスト値を手動で指定します。[SDK (ソフトウェア開発キット) リファレンス][2]または [API][3] を参照します。

#### サポートされていないモデル名{#unsupported-model-name}

LLM プロバイダーはサポートされていますが、スパン上の `model_name` がプロバイダーの[価格カタログ][4]のどのエントリとも一致しません。これは通常、モデル名に誤記がある場合、省略形を使用している場合、または内部エイリアスを使用している場合に発生します。

修正方法: 
- スパンの`model_name`を更新して、プロバイダーの[価格カタログ][4]の正式名称と一致させます。
- サポートされているモデルのプライベートデプロイ版やカスタマイズ版については、スパンにコスト値を手動で指定します。[SDK リファレンス][2]または [API][3] を参照します。

#### トークン数の欠落 {#missing-token-counts}

スパンに `input_tokens` または `output_tokens` の注釈がないため、Datadog にはコスト計算に使用するトークン数がありません。(埋め込みスパンの場合、必要なのは `input_tokens` のみです。)

修正方法: 
- [自動計測][1]の場合は、プロバイダーと SDK のバージョンがサポートされていることを確認します。
- 手動計測の場合は、スパンに入力トークン数と出力トークン数を注釈として追加します。[SDK リファレンス][2]または [API][3] を参照します。

### プロンプトキャッシング有効時のコストの不正確さ {#inaccurate-cost-when-prompt-caching-is-enabled}

スパンに集計された `input_tokens` と `output_tokens` のみが含まれ、`cache_read_input_tokens`、`cache_write_input_tokens`、または `non_cached_input_tokens` がない場合、Datadog は標準の入力料金を `input_tokens` 全体に適用します。

プロンプトキャッシングをサポートするプロバイダーの場合、キャッシュ読み取り、キャッシュ書き込み、およびキャッシュされない入力は、それぞれ異なるレートで課金されます。この内訳がないと、入力コストの計算が不正確になる可能性があります。

修正方法: 
- [自動計測][1]の場合は、ご利用のプロバイダーと SDK のバージョンがキャッシュ固有のトークン数を出力することを確認します。
- 手動計測の場合は、`input_tokens` に加えて `cache_read_input_tokens`、`cache_write_input_tokens`、`non_cached_input_tokens` を注釈として追加します。[SDK リファレンス][2]または [API][3] を参照します。

[1]: /ja/llm_observability/instrument/auto_instrumentation
[2]: /ja/llm_observability/instrument/sdk/?tab=python#monitoring-costs
[3]: /ja/llm_observability/instrument/api/#metrics
[4]: https://github.com/pydantic/genai-prices/tree/main?tab=readme-ov-file#providers
[5]: /ja/llm_observability/investigate/metrics/#llm-cost-metrics
[7]: /ja/llm_observability/instrument/sdk/#adding-custom-tags-to-cost-and-tokens-metrics
[8]: /ja/llm_observability/investigate/insights/
[9]: /ja/llm_observability/investigate/insights/#frontier-model-sizing
[10]: /ja/llm_observability/investigate/insights/#wasted-spend
[11]: /ja/llm_observability/instrument/multimodal/#automatic-instrumentation
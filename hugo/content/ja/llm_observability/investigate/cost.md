---
aliases:
- /ja/llm_observability/monitoring/cost/
description: LLM のトークンとコストを監視します。
title: コスト
---
{{< img src="llm_observability/ao_cost_overview.png" alt="Agent Observability のコスト概要" style="width:100%;" >}}

Agent Observability は、プロバイダーの公開価格モデルと LLM/埋め込みスパンに注釈付けされたトークン数を使用して、各 LLM リクエストの推定コストを自動的に計算します。

この情報をトレースやアプリケーション全体で集計することで、LLMモデルの利用傾向と、それが全体的な支出に与える影響についての洞察を得ることができます。

ユースケース:
- モデル、リクエスト、アプリケーションの各レベルで、LLMの支出がどこから発生しているかを把握し、理解する
- トークン使用量とコストの経時的な変化を追跡し、将来の高額請求を未然に防ぐ
- LLMコストを、アプリケーション全体のパフォーマンス、モデルバージョン、モデルプロバイダー、プロンプトの詳細と単一のビューで関連付ける

## コスト監視の設定 {#setting-up-cost-monitoring}

Datadogでは、LLMコストを監視するために2つの方法を提供しています。
- [自動](#automatic): [サポートされているLLMプロバイダー](#supported-providers)の公開価格レートを使用します。
- [手動](#manual): カスタム価格レート、セルフホストモデル、またはサポートされていないプロバイダーの場合は、独自のコスト値を手動で指定します。

### 自動 {#automatic}
LLMリクエストで[掲載されているサポート対象プロバイダー](#supported-providers)のいずれかを使用している場合、Datadogは以下に基づいて各リクエストのコストを自動的に計算します。

- [自動インスツルメンテーション][1]またはユーザーによる手動アノテーションのいずれかによって提供される、LLM/埋め込みスパンに付加されたトークン数
- モデルプロバイダーの公開価格レート

### 手動 {#manual}
コスト情報を手動で提供するには、[SDK リファレンス][2]または [API][3]で説明されているインスツルメンテーションの手順に従います。コストを手動で設定する場合(例: `total_cost` の設定)、値はドル単位で指定する必要がありますが、保存時にはナノドル単位になります。

<div class="alert alert-info">コスト情報の一部のみを提供した場合、Datadogは不足している情報を推定しようとします。例えば、合計コストは提供しても入力/出力コストの値を提供しなかった場合、Datadogはプロバイダーの価格設定とスパンに注釈付けされたトークン値を使用して、入力/出力コストの値を計算します。これにより、手動で提供した合計コストと、Datadogが計算した入力/出力コストの合計との間に不一致が生じる可能性があります。Datadogは、これらの値が異なる場合でも、提供された合計コストをそのまま表示します。</div>

#### トークン数の計算方法{#how-token-counts-are-calculated}
トークン使用量フィールドには、以下の関係が適用されます。
{{< img src="llm_observability/llm_token_relationships.png" alt="Agent Observability がトークン数を計算する方法を示す図: total_tokens は input_tokens と output_tokens の合計、input_tokens は non_cached_input_tokens、cache_read_input_tokens、cache_write_input_tokens の合計で、reasoning_output_tokens は output_tokens のサブセットです。" style="width:100%;" >}}

トークンフィールドのすべてのサブコンポーネントが提供されている場合、Datadogは親トークンフィールドを自動的に計算するため、個別に送信する必要はありません。

例:
- `input_tokens`は`non_cached_input_tokens`、`cache_read_input_tokens`、および`cache_write_input_tokens`から算出できます
- `total_tokens`はinput_tokensとoutput_tokensから算出できます

キャッシュ使用量に関する情報が利用可能な場合は、キャッシュトークンの内訳をすべて提供することをDatadogは推奨しています。Datadogは、キャッシュされた入力コストを計算する際、プロバイダー固有のキャッシュ読み取りおよびキャッシュ書き込みの料金単価を自動的に適用します。

`input_tokens`のみが提供された場合、Datadogはすべての入力トークンをキャッシュされていない入力トークンとして扱います。キャッシュの内訳を一部のみ提供すると、トークン数が不正確になったり、コストに不一致が生じたりする可能性があります。

## サポートされているプロバイダー{#supported-providers}
Datadogは、公式ドキュメントで公開されている料金情報を使用して、以下のサポートされているプロバイダーに対して行われたLLMリクエストのコストを自動的に計算します。

Datadogは、OpenAI、Hugging Face、Gemini、AnthropicのモデルからOpenRouterで提供されるモデルまで、[800以上のモデル][4]の推定コストをサポートしています。

## メトリクス{#metrics}

利用可能なコストおよびトークンメトリクスについては、[Agent Observability Metrics][5]をご覧ください。推定コストメトリクスは**ナノドル**単位で測定され、トークンメトリクスは**トークン**単位で測定されます。

コストメトリクスには、値の発生元を示す`source`タグが含まれます。
- `source:auto` — 自動的に計算
- `source:user` — 手動で提供

### コストとトークンの内訳 {#cost-and-token-breakdowns}

`ml_obs.span.llm.cost`および`ml_obs.span.llm.tokens`は、コストとトークンの使用量を以下のタグで分割するカウントメトリクスです。コストには、LLMスパンと埋め込みスパン、およびユーザーが提供したツールスパンのコストが含まれます。トークンの使用量には、LLMスパンのみが含まれます。埋め込みトークンの使用量については、`ml_obs.span.embedding.input.tokens`を使用してください。

OpenAI Realtimeのトークン内訳を自動的に取得するには、Pythonでは`ddtrace` 4.17.0以降が必要です。Node.js の場合は、`dd-trace` 6.25.0 以降(v6)、または 5.136.0 以降(v5)を使用します。サポートされている統合については、[マルチモーダルインスツルメンテーション][11]を参照します。

プロバイダーのツール料金とは、LLMスパンにおけるウェブ検索などの組み込みツールの利用料金です。ユーザー提供のツールスパンコストとは、ツールスパンに対してユーザーが手動で提供するコストです。

| タグ | 値 | 説明 |
|-----|--------|-------------|
| `io_type` | `input`、`output`、`unknown` | 入力または出力の寄与。|
| `input_type` | `non_cached`、`cache_read`、`cache_write`、`unknown` | 入力値のキャッシュカテゴリ。他の方向については省略されます。|
| `output_type` | `reasoning`、`non_reasoning`、`unknown` | データからカテゴリを特定できる場合の、出力値の推論カテゴリ。トークン以外のツール料金では、このタグは省略されます。|
| `token_modality` | `text`、`audio`、`image`、`unknown`、`other` | トークンのモダリティ。`other`は、プロバイダーのツール料金やユーザーが提供したツールスパンのコストなど、トークン以外のコスト寄与分にのみ適用されます。|
| `ttl` | `5m`、`1h` | その内訳が利用可能な場合のキャッシュ書き込みの有効期間。その他の寄与分については省略されています。|

該当する内訳タグについて、詳細が利用できない場合は`unknown`を使用します。`unknown`の値は、使用量がゼロであることを意味するものではありません。例えば、プロバイダーがキャッシュ使用量を報告しない場合、入力トークンには`input_type:unknown`というタグが付けられます。キャッシュや推論の使用量を個々のモダリティに割り当てることができない場合、値は既知のカテゴリを維持し、`token_modality:unknown`を使用します。

{{< img src="llm_observability/input_token_breakdown.png" alt="テキストと音声の使用量が非キャッシュトークンとキャッシュ読み取りトークンに分割されていることを示す入力トークンのツールチップ。" caption="モダリティおよびキャッシュカテゴリ別に分類された、LLMスパンの入力トークン。" style="width:100%;" >}}

### 合計メトリクスと内訳メトリクスの選択 {#choose-between-total-and-breakdown-metrics}

スパンごとの統計には合計メトリクスを使用し、カテゴリ間の使用量を比較するには内訳メトリクスを使用します。

#### スパンごとの合計の分析 {#analyze-totals-per-span}

スパンごとの平均値およびパーセンタイルには、`ml_obs.span.llm.total.cost`および`ml_obs.span.llm.total.tokens`の分布を使用します。各分布は、該当するスパンごとに1つの合計観測値を記録します。合計コストには、LLMスパンと埋め込みスパン、およびユーザーが提供したツールスパンのコストが含まれます。合計トークンには、LLMスパンのみが含まれます。

例えば、スパンごとの平均コストと平均トークン使用量をグラフ化します:

```text
avg:ml_obs.span.llm.total.cost{ml_app:my-app}
avg:ml_obs.span.llm.total.tokens{ml_app:my-app}
```

#### カテゴリ別の使用量の分析 {#analyze-usage-by-category}

カテゴリ間のコストとトークン使用量を比較するには、`ml_obs.span.llm.cost` と `ml_obs.span.llm.tokens` を使用します。`sum` と `.as_count()` を使用して、寄与分を集計します。これらのメトリクスは、スパンごとの平均値やパーセンタイルを提供しません。

例えば、以下のクエリは、入力または出力とモダリティ別のコスト、およびキャッシュカテゴリとモダリティ別の入力トークンをグラフ化します。

```text
sum:ml_obs.span.llm.cost{ml_app:my-app} by {io_type,token_modality}.as_count()
sum:ml_obs.span.llm.tokens{ml_app:my-app,io_type:input} by {input_type,token_modality}.as_count()
```

{{< img src="llm_observability/cost_by_token_modality.png" alt="音声とテキストのコストをセント単位で示す、トークンモダリティ別の推定 LLM コストの折れ線グラフ。" caption="トークンモダリティ別にグループ化された推定 LLM コスト(セント単位で表示)。" style="width:100%;" >}}

有効な合計コストまたはトークン数を持つスパンの場合、その内訳値の合計は、その合計値と一致します。コストまたはトークンの合計が利用できない場合、内訳メトリクスは利用可能な入力または出力の値を保持します。対応する合計分布には観測値が含まれません。

合計を計算する際は、内訳メトリクスを対応する `.total.*` メトリクスに加算しません。同じ使用量が二重にカウントされるためです。

## コストとトークンメトリクスのカスタムタグ{#custom-tags-on-cost-and-tokens-metrics}

Datadog の LLM コストおよびトークンメトリクスには、`model_name`、`model_provider`、`ml_app` などの OOTB タグが付属しています。チーム、顧客層、機能など、アプリケーション固有の属性ごとに LLM の支出の内訳を表示するには、スパンタグの一部を生成されたコストおよびトークンメトリクスのカスタムタグとして昇格させることができます。

<div class="alert alert-info">カスタムタグは LLM の <strong>コスト</strong> (<code>ml_obs.span.* cost</code>) および <strong>トークン</strong> (<code>ml_obs.span.* tokens</code>) メトリクスにのみ適用されます。その他のスパンメトリクス (例: <code>ml_obs.span.duration</code>) は影響を受けません。</div>

### 仕組み{#how-it-works}

1. SDK の `tags` パラメーター (または自動インスツルメンテーション) を使用して、支出の内訳に用いる属性で LLM スパンにタグを付けます
2. 同じアノテーションで、`cost_tags` (Python) または `costTags` (Node.js) パラメーターにキーを渡し、それらのタグキーのうちコストメトリクスに伝播させるものを指定します。インスツルメンテーションの完全な構文とタイミングルールについては、[SDK リファレンス][7] を参照します
3. 伝播後、これらのタグキーは LLM コストおよびトークンメトリクスのタグとして表示されます。これらのタグは、ダッシュボード、モニター、ノートブック、トレース検索など、これらのメトリクスを使用する Datadog のあらゆる場所で使用できます

<div class="alert alert-warning">値の種類が限られているタグ (例: <code>team</code>,<code>customer_tier</code>, または <code>feature</code>).値の種類が無制限、またはカーディナリティが高いタグ (ユーザー ID やリクエスト ID など) は完全にはサポートされず、結果のメトリクスで値が切り詰められたり、タグが省略されたりする可能性があります。</div>

### ユースケース: アプリケーション属性による支出のフィルタリングとグループ化 {#use-case-filter-and-group-spend-by-an-application-attribute}

カスタムタグを使用して、OOTB メトリクスタグに含まれない属性ごとに支出の内訳を表示します。`ml_obs.span.llm.total.cost` を `team` でグループ化したダッシュボードウィジェットを作成し、どのチームの LLM 使用量が経時的な消費を押し上げているかを確認します。また、同じクエリにメトリクスモニターを設定し、使用量がしきい値を超えたときに各チーム (または顧客層、機能、環境) に個別にアラートを送信します。

### ユースケース: プロンプトキャッシングの有効性の追跡 {#use-case-track-prompt-caching-effectiveness}

多くの LLM プロバイダーは、処理の繰り返しを減らすため、再利用されるプロンプトのプレフィックスをキャッシュします。"prompt_version" や "prompt_template_id," などのプロンプト識別子でスパンにタグを付け、それらのタグで内訳を表示することで、次のことが可能になります:

- プロンプトのバリアントを、プロバイダーのキャッシュをどれだけ効果的に再利用しているかで比較します。例えば、式 `ml_obs.span.llm.input.cache_read.tokens / ml_obs.span.llm.input.cache_write.tokens`  を使用してキャッシュヒット率を追跡します
- キャッシュにデータを書き込むものの、ほとんど再利用しないプロンプトを特定します。これは通常、プレフィックスが不安定か、キャッシュが過度に無効化されている兆候です
- プレフィックスが短すぎてキャッシュの対象にならないか、呼び出しのたびに変わるため、キャッシュがまったく適用されないプロンプトを見つけます。
- コストの増加につながる前に、トークンメトリクスに表れるキャッシュ効率の低下を検知してアラートを送信します

{{< img src="llm_observability/cost_tags_cache.png" alt="カスタムの prompt_version タグでグループ化された、キャッシュ読み取り、キャッシュ書き込み、およびキャッシュされていない入力トークンを比較するダッシュボード。" style="width:100%;" >}}

## Agent Observability でのコストの表示 {#view-costs-in-agent-observability}
Agent Observability で、左側のナビゲーションから {{< ui >}}Cost{{< /ui >}} を選択し、[_Cost Overview_] を開きます。このページでは、選択した期間におけるすべての LLM アプリケーション、プロバイダー、およびモデル全体での推定 AI 利用料が表示されます。

[Cost Overview](コストの概要) には以下が含まれます:
- {{< ui >}}Spend breakdown{{< /ui >}}: 前の期間と比較した {{< ui >}}Total Estimated Spend{{< /ui >}} のサンキーダイアグラムです。{{< ui >}}By app{{< /ui >}}、{{< ui >}}By provider{{< /ui >}}、または {{< ui >}}Custom Tags{{< /ui >}} を選択して、どのアプリケーション、プロバイダー、または [カスタムタグ](#custom-tags-on-cost-and-tokens-metrics) が支出を占めているかを分析します。各エントリには、支出額、総支出に占める割合、および前の期間からの変化が表示されます。
- {{< ui >}}Cost Savings Opportunity{{< /ui >}}: プロバイダーのプロンプトキャッシュを使用しないプロンプトなど、支出を削減する具体的な方法を特定する [Insights][8] です。各インサイトには、影響を受けるアプリケーションと推定節約額が記載されています。[Frontier model sizing][9] は、プレミアムモデルの支出を強調表示し、低コストのモデルでの試行を優先できるようにします。
- {{< ui >}}Cost Trend{{< /ui >}}: 1 つのアプリケーションまたはすべてのアプリケーションの支出の時系列データです。アプリケーション、サービス、モデル名、モデルプロバイダー、またはカスタムタグでグループ化し、フィルターを追加して結果を絞り込むことができます。
- {{< ui >}}Wasted Spend{{< /ui >}}: 失敗した呼び出し、低品質の応答、[Insights][8] で見つかった問題にかかった費用をアプリケーション別に示します。Insights で特定された無駄については、検出結果を開き、根本原因、影響を受けたトレース、推奨される修正方法を確認します。[Insights が無駄な支出を測定する方法][10] を参照します。
- {{< ui >}}Cache Efficiency{{< /ui >}}: プロンプトキャッシングによる純節約額に加え、キャッシュヒット率、キャッシュ再利用率、およびキャッシュされていない入力コストが表示されます。正確なキャッシュメトリクスを得るには、完全な [キャッシュトークンの内訳](#how-token-counts-are-calculated) を提供します。

単一のアプリケーションのコストを表示するには、[Cost Overview] のサンキーダイアグラムでそのアプリケーションをクリックします。または、{{< ui >}}Applications{{< /ui >}} から選択して {{< ui >}}Cost{{< /ui >}} タブを開きます。アプリケーションの _Cost view_ には、次の機能があります:
- {{< ui >}}Filter{{< /ui >}}: [Cost view] を特定の属性に絞り込むオプション
- {{< ui >}}Total Cost (Estimated){{< /ui >}} と {{< ui >}}Total Tokens{{< /ui >}}: 出力、キャッシュされていない入力、キャッシュ読み取り入力、キャッシュ書き込み入力、埋め込みトークンを含む、トークンタイプ別のサマリー
- {{< ui >}}Cost Trend{{< /ui >}}: モデル、プロバイダー、トークンの種類、またはカスタムタグ別の経時的な支出
- {{< ui >}}Most Expensive LLM Calls{{< /ui >}}: 最もコストのかかっているリクエストのリスト

{{< img src="llm_observability/cost_tracking_trace_v2.png" alt="トレース詳細のコストデータ" style="width:100%;" >}}

コストデータはアプリケーションのトレースとスパンでも利用でき、リクエスト (トレース) と操作 (スパン) の両方のレベルでコストを把握できます。
トレースまたはスパンをクリックすると、トレース全体と個々の LLM 呼び出しのコストメトリクスを含む詳細なサイドパネルが開きます。
トレースビューの上部にあるバナーには、推定コストや合計トークン数など、トレース全体の集計されたコスト情報が表示されます。これらの値にカーソルを合わせると、入力と出力それぞれのトークン数とコストの内訳が表示されます。

個々の LLM スパンを選択すると、その LLM リクエストに固有の同様のコストメトリクスが表示されます。

[Traces](トレース) ページでコスト関連のデータをクエリするには、左側の {{< ui >}}Cost{{< /ui >}} ファセットを使用します。

または、以下のスパン属性を直接クエリします: 
- `@metrics.input_tokens` / `@metrics.estimated_input_cost`
- `@metrics.output_tokens` / `@metrics.estimated_output_cost`
- `@metrics.total_tokens` / `@metrics.estimated_total_cost`
- `@metrics.non_cached_input_tokens` / `@metrics.estimated_non_cached_input_cost`
- `@metrics.cache_read_input_tokens` / `@metrics.estimated_cache_read_input_cost`
- `@metrics.cache_write_input_tokens` / `@metrics.estimated_cache_write_input_cost`
- `@metrics.reasoning_output_tokens` / `@metrics.estimated_reasoning_output_cost`

## LLM コスト監視のトラブルシューティング {#troubleshoot-llm-cost-monitoring}

トレースに LLM コスト値がない場合や、値が不正確に見える場合は、以下のセクションで一般的な原因と対処方法を確認します。

### トレースに「PARTIAL COST」または「COST UNAVAILABLE」と表示される {#trace-shows-partial-cost-or-cost-unavailable}

トレース内の各 LLM スパンのコストは個別に計算されます。この警告は、トレース内の 1 つ以上の LLM スパンでコスト見積もりがない場合に表示されます: 

- {{< ui >}}PARTIAL COST{{< /ui >}}: Datadog はトレース内の一部の LLM スパンのコストを計算しましたが、残りのスパンのコストは計算していません。{{< ui >}}Estimated Cost{{< /ui >}}の値は、コストが計算されたスパンのコストのみの合計を反映しています。
- {{< ui >}}COST UNAVAILABLE{{< /ui >}}: Datadog はトレース内のどの LLM スパンについてもコストを計算できませんでした。

警告にカーソルを合わせると、影響を受けるスパンの数、コストが欠落している理由、および影響を受けるスパンの名前が表示されます。理由は、以下のいずれかのカテゴリに分類されます。

#### サポートされていないモデルプロバイダー {#unsupported-model-provider}

スパン上の LLM モデルプロバイダーが [サポートされているプロバイダーのリスト](#supported-providers)に含まれていないため、Datadog には適用できる公開料金がありません。

修正方法: 
- スパンの `model_provider` がサポートされているプロバイダー識別子と一致することを確認します。[サポートされているプロバイダーのリスト](#supported-providers)を参照します。
- スパンにコスト値を手動で指定します。[SDK リファレンス][2] または [API][3] を参照します。

#### サポートされていないモデル名 {#unsupported-model-name}

LLM プロバイダーはサポートされていますが、スパン上の `model_name` がプロバイダーの [価格カタログ][4] のどのエントリとも一致しません。これは通常、モデル名に誤記がある、省略されている、または内部エイリアスが使用されている場合に発生します。

修正方法: 
- スパンの `model_name` をプロバイダーの [価格カタログ][4] に記載された正式名称に更新します。
- サポートされているモデルをプライベート環境にデプロイした場合やカスタマイズした場合は、スパンにコスト値を手動で指定します。[SDK リファレンス][2] または [API][3] を参照します。

#### トークン数の欠落 {#missing-token-counts}

スパンに`input_tokens`と`output_tokens`のいずれのアノテーションもないため、Datadogにはコスト計算用のトークン値がありません。(埋め込みスパンの場合、必要なのは `input_tokens` のみです。)

修正方法: 
- [自動インスツルメンテーション][1] の場合は、プロバイダーと SDK のバージョンがサポートされていることを確認します。
- 手動インスツルメンテーションの場合は、スパンに入力と出力のトークン数をアノテーションとして付与します。[SDK リファレンス][2] または [API][3] を参照します。

### プロンプトキャッシングが有効な場合の不正確なコスト {#inaccurate-cost-when-prompt-caching-is-enabled}

スパンに集計された `input_tokens` と `output_tokens` のみが含まれ、`cache_read_input_tokens`、`cache_write_input_tokens`、または `non_cached_input_tokens` がない場合、Datadog は `input_tokens` 全体に標準の入力料金単価を適用します。

プロンプトキャッシングをサポートするプロバイダーの場合、キャッシュ読み取り、キャッシュ書き込み、およびキャッシュされない入力は、それぞれ異なるレートで課金されます。この内訳がないと、入力コストの計算が不正確になる可能性があります。

修正方法: 
- [自動インスツルメンテーション][1] の場合は、使用しているプロバイダーと SDK のバージョンがキャッシュ固有のトークン数を出力することを確認します。
- 手動インスツルメンテーションの場合は、`input_tokens` に加えて `cache_read_input_tokens`、`cache_write_input_tokens`、`non_cached_input_tokens` をスパンにアノテーションとして付与します。[SDK リファレンス][2] または [API][3] を参照します。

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
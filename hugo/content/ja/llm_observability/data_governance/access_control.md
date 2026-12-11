---
aliases:
- /ja/llm_observability/improve/access_control/
description: Data Access Control を使用して、Agent Observability のプロジェクト、エバリュエーター設定、アプリケーションに関連付けられた管理対象プロンプトへのアクセスを特定のチームまたはロールに制限します。
further_reading:
- link: /account_management/rbac/data_access/
  tag: ドキュメント
  text: Data Access Control
- link: /llm_observability/data_governance/
  tag: ドキュメント
  text: データガバナンス
- link: /account_management/rbac/permissions/#access-management
  tag: ドキュメント
  text: アクセス管理権限
title: Agent Observability における Data Access Control
---
## 概要 {#overview}

Agent Observability のプロジェクトには、データセットのプロンプトや期待される出力、実験実行からのトレース、評価結果、アノテーションキューでレビュー中のトレースなど、機密性の高い情報が含まれる場合があります。[Data Access Control][1] を使用すると、指定したチームまたはロールだけがプロジェクトを表示できるように制限できます。

プロジェクトが制限されている場合、アクセス権を付与されたチームやロールに属さないユーザーは、以下の操作を行えません。

- プロジェクト、またはそのオフライン実験、データセット、アノテーションキューを、リストビューや検索結果で表示すること
- 入力や期待される出力を含む、プロジェクトのデータセットレコードを読み取ること
- プロジェクトの実験実行によって生成された評価メトリクスを読み取ること
- SDK を通じて実行されたオフライン実験を除き、それらの実行によって生成されたスパンを読み取ること([制限事項](#limitations)を参照)
- レビュー中のトレースやそれに適用されたラベルを含む、プロジェクトのアノテーションキューを読み取ること
- 以前に入手した ID を使用した場合でも、プロジェクト内の項目を作成、変更、削除すること

これらのチームやロールに属さないユーザーが、プロジェクトまたはその内部の項目への直接リンクを開くと、*not found* という応答が返されます。

アプリケーションのトレースで実行されるエバリュエーター設定や、そのアプリケーションに関連付けられた管理対象プロンプトも制限できます。[アプリケーションスコープのデータの制限](#restrict-application-scoped-data)を参照します。

制限は、Datadog UI および API に適用されます。アプリケーションキーには、その所有者であるユーザーと同じ制限が適用されます。

## 前提条件 {#prerequisites}

- 組織に対して Data Access Control が構成されています。[Data Access Control][1] を参照します。
- Datadog Admin ロール、または[`user_access_manage` permission][2] を持つ別のロールが必要です。
- 制限するプロジェクトまたはアプリケーションは、Agent Observability に既に存在しています。

## UI でのプロジェクトの制限 {#restrict-a-project-in-the-ui}


1. [Organization Settings > Access Control][3](組織設定 > アクセス制御) に移動します。
2. {{< ui >}}Restricted Datasets{{< /ui >}} セクションで、{{< ui >}}New Policy{{< /ui >}} をクリックします。{{< ui >}}New Policy{{< /ui >}} ページで、{{< ui >}}Restricted Datasets{{< /ui >}} タブを選択します。
3. {{< ui >}}Choose Data Scope{{< /ui >}} で、製品として {{< ui >}}Agent Observability{{< /ui >}} を選択し、値のリストからプロジェクトを選択します。リストには、自分のプロジェクトと、Agent Observability にトレースを送信するアプリケーションの 2 つのグループがあります。プロジェクトグループから選択します。

    <div class="alert alert-warning"><ul><li>プロジェクト名を一部だけ入力した場合や、誤字を含めて入力した場合は、Offline Experiments のデータに一致しません。プロジェクトは誰にでも表示されたままであり、制限が機能しているように見えます。</li><li>別の Restricted Dataset に既に含まれているプロジェクトは、リストに表示されません。プロジェクトは一度に 1 つの Restricted Dataset にのみ属することができます。</li></ul></div>

4. {{< ui >}}Designate Users with Access{{< /ui >}} で、プロジェクトへのアクセス権を保持する必要があるチームまたはロールを追加します。1 つの Restricted Dataset には、最大 50 のチームまたはロールを割り当てることができます。
5. {{< ui >}}Name Policy{{< /ui >}} で、保護するプロジェクトを識別する名前を入力します（例: `Offline Experiments - Fraud Detection`）。
6. Restricted Dataset を保存します。

**注**: フィルターキーがロックされている可能性があります。Agent Observability はアプリケーションとプロジェクトの両方に 1 つのタグキー `ml_app` を使用し、Data Access Control ではテレメトリタイプごとに 1 つのタグキーを使用できます。組織に既に Agent Observability の Restricted Dataset がある場合、新しいものは同じキーを再利用します。

制限は、保存されるとすぐに有効になります。プロジェクトとそのオフライン実験、データセット、データセットレコード、およびアノテーションキューは、作成時期に関係なく、すぐに非表示になります。SDK を通じて実行されるオフライン実験からのスパンは例外です。[制限事項](#limitations)を参照してください。

## API を使用したプロジェクトの制限 {#restrict-a-project-through-the-api}

Data Access Control の [Datasets API][5] を使用して制限を作成することもできます。`ml_obs` プロダクトフィルターは、プロジェクト ID を `ml_app` の値として受け取ります: 

```json
{
  "data": {
    "type": "dataset",
    "attributes": {
      "name": "Offline Experiments - Fraud Detection",
      "product_filters": [
        {
          "product": "ml_obs",
          "filters": ["ml_app:3547f4ac-3af4-4733-9a70-8fe596e1e76d"]
        }
      ],
      "principals": ["team:f771276e-0847-4c24-a277-6744f8520bb4"]
    }
  }
}
```

## アプリケーションスコープのデータの制限 {#restrict-application-scoped-data}

エバリュエーター設定および管理対象プロンプトは、プロジェクト単位ではなくアプリケーション単位で制限されます。これらを制限するには、値がアプリケーション名の Agent Observability `ml_app` フィルターを使用して、Restricted Dataset を作成します: 

- [Access Control](アクセス制御) ページで、値リストのアプリケーショングループからアプリケーションを選択します。
- [Data Access Controls](データアクセス制御) ページまたは Datasets API で、アプリケーション名を `ml_app` の値として入力します。アプリケーション名による照合では、大文字と小文字は区別されません。

アプリケーションのデータにアクセスできるようにするチームまたはロールにアクセス権を付与してから、Restricted Dataset を保存します。

## アノテーションキュー{#annotation-queues}

プロジェクトに属するアノテーションキューは、そのプロジェクトの制限を継承します。プロジェクトを制限すると、そのプロジェクトのキュー、キューにレビュー用に保持されているトレース、レビュアーが適用したラベル、および各キューのラベルスキーマが非表示になります。許可されたチームまたはロールに属していないユーザーは、キューにアノテーションを付けたり、キューを編集または削除したりできず、アノテーション済みのインタラクションをデータセットや CSV にエクスポートすることもできません。

キュー独自の[アクセス設定][7]は別個のものです。レビュアーと担当者の制限は、ユーザーがすでに表示できるキューに対して誰がアノテーションを行えるかを制御します。データアクセス制御は、誰がそのキューを閲覧できるかを制御します。

作成するすべてのアノテーションキューは、プロジェクトに属している必要があります。この要件が有効になる前に作成されたキューには、プロジェクトが割り当てられていない場合があります。[制限事項](#limitations)を参照してください。

## エバリュエーター設定{#evaluator-configs}

カスタムLLM-as-a-judgeや管理対象エバリュエーター設定を含む[エバリュエーター設定][8]は、プロジェクト単位ではなくアプリケーション単位で制限されます。各エバリュエーター設定は1つのアプリケーションを対象とし、`ml_app`の値がそのアプリケーション名である制限付きデータセットに従います。アプリケーション名による照合では、大文字と小文字は区別されません。

許可されたチームまたはロールに属していないユーザーは、制限された `ml_app` またはプロジェクトを対象とするエバリュエーター設定を表示、編集、作成できません。

## 管理対象プロンプト {#managed-prompts}

[Prompt Tracking][11] から昇格された[管理対象プロンプト][9]は、追跡されたスパンのアプリケーション名を保持します。これらは、`ml_app` の値がそのアプリケーション名である Restricted Dataset に従います。

許可されたチームまたはロールに属していないユーザーは、管理対象プロンプトやそのバージョンの一覧表示、表示、取得、解決、更新、削除を行うことはできません。この制限は、Datadog UI、および Prompt Management API と SDK の操作に適用されます。制限されたプロンプトは、そのプロンプトへのアクセス権がない場合、[プロンプト構成][10] のソースとして使用することもできません。

Prompt Management UI、API、または SDK で直接作成されたプロンプトは、アプリケーションに関連付けられていません。これらは Data Access Control で制限できません。アプリケーションに関連付けられた管理対象プロンプトを作成するには、まず計装されたアプリケーションでプロンプトを追跡し、次に管理対象プロンプトレジストリに昇格させます。

## プロジェクトの ID {#find-a-projects-id}

Datasets API は、`ml_app` の値としてプロジェクト名ではなくプロジェクト ID を受け取ります。Offline Experiments のプロジェクトの URL、またはプロジェクトの一覧表示時に [Offline Experiments API][4] が返す `id` フィールドからプロジェクト ID を取得します。

## アクセス権の付与と取り消し {#grant-and-revoke-access}

Restricted Dataset のチームまたはロールを編集して、アクセス権を付与します。チームまたはロールを削除すると、即座に反映されます。Restricted Dataset を削除すると制限が完全に解除され、Agent Observability の読み取りアクセス権を持つ組織内のすべてのユーザーにプロジェクトが再び表示されます。

管理者であっても、制限の対象外にはなりません。`user_access_manage` 権限があれば Restricted Dataset を作成および編集できますが、制限されたプロジェクトにアクセスできるかどうかは、チームまたはロールのメンバーであるかどうかだけで決まります。許可されたチームやロールに属していない管理者には、他のユーザーとまったく同様に、プロジェクトが見つからないと表示されます。

## 制限事項 {#limitations}

- **SDK を通じて実行された実験のスパンは、プロジェクトの Restricted Dataset によって制限されません。**これらのスパンはプロジェクトではなく、実験を実行したアプリケーションに帰属します。プロジェクトの Restricted Dataset は、プロジェクトとそのデータセット、データセットレコード、評価メトリクスを非表示にしますが、それらのスパンの入力と出力は非表示にしません。それらのスパンも制限するには、同じ Restricted Dataset にアプリケーションの `ml_app` 値を対象とする 2 つ目のフィルターを追加します。
- **評価設定には、`ml_app` でフィルタリングする Restricted Dataset のみが適用されます。**他のタグキーを対象とする Restricted Dataset のフィルターは、アプリケーションのトレースを制限する場合でも、評価設定を制限しません。
- **アプリケーションに関連付けられた管理対象プロンプトのみを制限できます。**Prompt Management で直接作成されたプロンプトには `ml_app` 値がなく、Restricted Datasets 以外の Agent Observability データが [Restricted][6] に設定されている場合でも、必要な Agent Observability 権限を持つすべてのユーザーに引き続き表示されます。
- **プロジェクトに属さないアノテーションキューは、Agent Observability の読み取りアクセス権を持つすべてのユーザー**に表示され、Restricted Dataset で非表示にすることはできません。キューをプロジェクトに移動するか、プロジェクト内で再作成して、制限の対象にします。
- **Restricted Dataset がないプロジェクトは、Agent Observability の読み取りアクセス権を持つすべてのユーザー**に表示されます。組織が Restricted Datasets 以外の Agent Observability データを [Restricted][6] に設定しない限り、Data Access Control はデフォルトでアクセスを許可します。値がどのプロジェクトとも一致しない Restricted Dataset は、何も制限しません。新しい制限はすべて、アクセス権を付与されたチームやロールに属さないユーザーで確認します。
- **Agent Observability が [Restricted][6] に設定されている場合、Restricted Dataset でプロジェクト ID が指定されている場合にのみ、プロジェクトが表示されます。**アプリケーション名を指定した `ml_app` 値では Offline Experiments へのアクセス権は付与されないため、他の Restricted Datasets でアクセス権を付与されたチームやロールのメンバーを含め、誰にもプロジェクトは表示されません。[プロジェクトの ID](#find-a-projects-id) を参照します。
- **Restricted Datasets では `ml_obs.*` メトリクスを制限できません。**Agent Observability は、スパンからスパンのコスト、トークン、評価メトリクスなどの [`ml_obs.*` メトリクス][12] を生成します。これらは標準メトリクスであり、[Data Access Control][1] はカスタムメトリクスのみをサポートしているため、Agent Observability の Restricted Dataset も、カスタムメトリクスの Restricted Dataset も、これらを制限しません。これらは、プロジェクトの実験実行に対して表示される評価メトリクスとは別個のものです。メトリクスをクエリできるユーザーは、メトリクス API、ダッシュボード、モニターを通じて、制限された `ml_app` の `ml_obs.*` メトリクスをクエリできます。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/account_management/rbac/data_access/
[2]: /ja/account_management/rbac/permissions/#access-management
[3]: https://app.datadoghq.com/organization-settings/access-controls
[4]: /ja/llm_observability/guide/offline_experiments_api/
[5]: /ja/api/latest/datasets/
[6]: /ja/account_management/rbac/data_access/#strict-mode
[7]: /ja/llm_observability/investigate/annotation_queues/#managing-queue-access
[8]: /ja/llm_observability/investigate/evaluations/
[9]: /ja/llm_observability/configure/prompt_management/
[10]: /ja/llm_observability/configure/prompt_management/#reuse-prompts-with-composition
[11]: /ja/llm_observability/instrument/prompt_tracking/
[12]: /ja/llm_observability/investigate/metrics/
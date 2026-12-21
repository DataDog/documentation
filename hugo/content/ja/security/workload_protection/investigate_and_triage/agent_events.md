---
aliases:
- /ja/security/threats/investigate_agent_events
- /ja/security/workload_protection/investigate_agent_events
description: Datadog Agent が Agent イベントとして Datadog に送信するランタイムアクティビティを検索および分析します。
disable_toc: false
further_reading:
- link: /security/workload_protection/detect_and_monitor/detection_and_finding_rules/detection_rules
  tag: ドキュメント
  text: Workload Protection の検知ルールを試す
- link: /security/notifications/
  tag: ドキュメント
  text: セキュリティ通知について
- link: https://www.datadoghq.com/blog/check-ec2-workloads-imdsv2-readiness/
  tag: ブログ
  text: EC2 ワークロードが IMDSv2 に対応しているかどうかを確認する方法
title: Agent イベント
---
Datadog Agent は、Agent ホスト上のシステムアクティビティを評価します。アクティビティが Agent ルールの式に一致すると、Agent はイベントを生成し、それを Datadog バックエンドに渡します。

[Agent イベントエクスプローラー][13]を使用すると、シグナルとは別に Agent イベントを調査できます。イベントサイドパネルを使用して、何が起こったか、どこで発生したか、どの Agent ルールが一致したかを確認します。また、調査グラフ、イベントツリー、リモートアクセスセッション、生の JSON ペイロードを探索し、一致したルールのトリアージおよび対応手順を表示することもできます。

## Agent イベントを調査する {#investigate-agent-events}

Agent イベントを調査するには、以下の手順を実行します。

1. [Agent Events エクスプローラー][13]に移動します。Agent イベントは、Datadog [イベントエクスプローラー][14]の標準エクスプローラーコントロールを使用してクエリが実行され、表示されます。
2. Agent イベントを選択します。イベントの調査に役立つタブを含むサイドパネルが開きます。

### 概要 {#overview}

{{< ui >}}Overview{{< /ui >}} タブにはイベントの概要が表示され、多くの場合、調査を開始する上で最適な場所となります。

{{< img src="security/workload_protection/investigate_and_triage/agent_events/agent_event_overview_2.png" alt="What、Where、Agent rule、Investigation graph セクションを表示する Agent イベントサイドパネルの概要タブ" width="100%">}}

概要タブには、以下のセクションが含まれます。

- {{< ui >}}What{{< /ui >}}: 検出されたアクティビティの人間が読める説明。例: *ユーザーが clang コマンドをホスト i-0d85f97942d947ca9 上で実行しました*。
- {{< ui >}}Where{{< /ui >}}: クラウドプロバイダー、アカウント、リージョン、ホスト、Kubernetes クラスター、ネームスペース、Pod、コンテナ、イメージなど、イベントが発生したインフラストラクチャーのコンテキスト。
- {{< ui >}}Agent rule{{< /ui >}}: イベントに一致した Agent ルール (ルール名、イベント名、デプロイメントポリシー、ポリシーバージョン、ルール式を含む)。
- {{< ui >}}Investigation graph{{< /ui >}}: 概要タブの下部にある調査グラフのプレビュー。
- {{< ui >}}Event Tree{{< /ui >}}: イベントに関連付けられた実行系統、影響を受けるインフラストラクチャー、およびプロセス、ファイル、ネットワーク、またはカーネルアクティビティ。

#### 調査グラフ {#investigation-graph}

{{< ui >}}Investigation graph{{< /ui >}} は、イベントに関与するインフラストラクチャーとプロセスをマッピングするインタラクティブな視覚化です。これは、最も関連性の高いエンティティとプロセスを強調表示することで、攻撃チェーンのコンパクトな概要を提供します。

{{< img src="security/workload_protection/investigate_and_triage/agent_events/agent_event_investigation_graph.png" alt="ホスト、Kubernetes Pod、コンテナ、イメージ、およびメインプロセスの実行パスが表示されている調査グラフ" width="100%">}}

このグラフはホストから、Kubernetes Pod、レプリカセット、コンテナ、コンテナイメージなどの周辺インフラストラクチャーを経由し、プロセス実行パスに至るまでのイベントを追跡します。イベントに関与するメインプロセスは個別に表示されますが、関連性の低いプロセスはグループ化されたノード (例: **+7 プロセス**) に集約され、不審なアクティビティに焦点を当てたビューが維持されます。

調査グラフを使用して、ホスト上のすべてのプロセスを確認することなく、検出されたアクティビティがより広範なランタイムコンテキストにどのように適合するかを把握します。

#### イベントツリー {#event-tree}

{{< ui >}}Event Tree{{< /ui >}} は、システム init プロセスから中間プロセスを経て、一致したプロセス、ファイル、ネットワーク、またはカーネルアクティビティに至るまでの実行を追跡します。これを使用して、イベントに至るまでの実行パスを再構築し、影響を受けるインフラストラクチャーを特定します。

{{< img src="security/workload_protection/investigate_and_triage/agent_events/agent_event_tree.png" alt="Agent イベントについて、影響を受けるホスト、Pod、コンテナ、プロセス系統、およびファイルアクティビティを示すイベントツリー" width="100%">}}

各プロセスエントリには以下が表示されます。

- {{< ui >}}Path{{< /ui >}}: 実行可能ファイルのパスとコマンドライン引数。
- {{< ui >}}PID{{< /ui >}}: プロセス ID。
- {{< ui >}}User{{< /ui >}}: プロセスが実行されたユーザーコンテキスト。

プロセスエントリを展開すると、そのコマンド、資格情報、および実行可能ファイルのメタデータが表示されます。インフラストラクチャーエントリを展開すると、ステータス、タグ、セキュリティの詳細、関連するアクションなど、リソース固有の情報が表示されます。

{{< ui >}}Show infrastructure entries{{< /ui >}} トグルを使用して、影響を受けるホスト、Pod、コンテナの表示/非表示を切り替えます。

実行可能ファイルのパス、引数、PID、ユーザーなどの属性を使用して、関連する Agent イベントをフィルタリングします。プロセスまたはアクティビティエントリで {{< ui >}}View in JSON{{< /ui >}} を選択すると、生のイベント JSON 内の対応する場所が開きます。

### リモートアクセス {#remote-access}

Agent イベントがリモートアクセスセッション内で発生した場合、{{< ui >}}Remote Access{{< /ui >}} タブにはそのイベントが属するセッション全体が表示されます。これを使用して、イベントを個別に調査する代わりに周囲のアクティビティをスコープします。リモートアクセスセッションとは、SSH セッション、Kubernetes `kubectl exec` セッション、またはその両方を指します。

{{< img src="security/workload_protection/investigate_and_triage/agent_events/agent_event_remote_access.png" alt="Kubernetes セッションの詳細、実行されたホスト、およびセッション内の Agent イベントのタイムラインとテーブルが表示されたリモートアクセスタブ" width="100%">}}

このタブでは、以下のセッションタイプがサポートされています。

- {{< ui >}}SSH{{< /ui >}}: インタラクティブ SSH セッション。セッションの詳細には、セッション ID、クライアント IP、クライアントポート、認証方法、および認証キーが含まれます。
- {{< ui >}}Kubernetes{{< /ui >}}: `kubectl exec` セッション。セッションの詳細には、ユーザー名、グループ、セッション ID、および UID が含まれます。

各セッションのタブには、実行されたホスト、Agent イベントのタイムライン、およびそれらのイベントのテーブルも表示されます。タイムラインは関連イベントが発生した時期をグラフ化するため、セッション全体でアクティビティが急増した箇所を特定できます。タイムライン上でドラッグして範囲を選択し、テーブルをその期間に絞り込みます。テーブル内のイベントを選択して専用のサイドパネルで開き、セッションビューを離れることなく調査を継続できます。[Agent イベントエクスプローラー][13]で継続するには、{{< ui >}}Investigate all events in this session{{< /ui >}} を選択します。これにより、セッションでフィルタリングされたエクスプローラーが開くため、標準エクスプローラーコントロールを使用してセッション内のすべてのイベントをクエリおよびグループ化できます。

### JSON {#json}

{{< ui >}}JSON{{< /ui >}} タブには、Agent によって収集されたイベント属性の完全なセットを含む、生のイベントペイロードが表示されます。イベントデータの最も詳細な表示が必要な場合 ([Agent イベントエクスプローラー][13]で高度なクエリを作成したり、調査中に完全なイベントペイロードを共有したりする場合など) は、JSON を使用してください。JSON からフィールドをクリックすることで、任意のフィールドをフィルタリングして表示または非表示にすることができます。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[13]: https://app.datadoghq.com/security/agent-events
[14]: /ja/events/explorer/
---
aliases:
- /ja/service_management/workflows/private_actions/
- /ja/service_management/app_builder/private_actions/
description: プライベートアクションランナーをオンプレミスアクションの実行および認可レイヤーとして使用し、Datadog 製品からプライベートネットワーク内のサービスに対してアクションを実行します。
disable_toc: false
further_reading:
- link: /actions/private_actions/getting_started
  tag: ドキュメント
  text: プライベートアクションの開始方法
- link: /actions/private_actions/set_up_agent_based
  tag: ドキュメント
  text: プライベートアクションランナーのセットアップ
- link: /actions/private_actions/enroll_runner
  tag: ドキュメント
  text: 登録と所有権
- link: /actions/connections
  tag: ドキュメント
  text: 接続
- link: /actions/private_actions/authorize_private_actions/
  tag: ドキュメント
  text: プライベートアクションの認可
title: プライベートアクション
---
## 概要 {#overview}

プライベートアクションを使用すると、Kubernetes クラスター、内部ホスト、データベース、内部 API などのプライベートネットワーク内のサービスに対して、それらのサービスをパブリックインターネットに公開することなく、アクションを実行できます。これらは、Datadog Agent 内 (推奨) またはスタンドアロンランナーとして環境にデプロイするプライベートアクションランナーを通じて実行します。プライベートアクションを使用する Datadog 製品には、Workflow Automation、App Builder、Datadog MCP、Bits AI 調査などがあります。

プライベートアクションは、次の 2 つのレイヤーに依存しています。

- [**プライベートアクションランナー**](#private-action-runner)がアクションを実行します。これはお客様のネットワーク内で実行され、Datadog からアクションタスクを受信し、各タスクをターゲットサービスに対して実行し、その結果を Datadog に返します。
- [**認可レイヤー**](#authorization-models)は Datadog で管理されます。これは、どのユーザーや製品がどのランナーでどのアクションを実行できるかを定義し、アクションがランナーに到達する前に各アクションを許可または拒否します。ランナーが実行を許可されるアクションは、Agent の構成 (`datadog.yaml`) 内のアクション許可リストによって、Agent 側でも制限されます。

<div class="alert alert-danger">US1-FED および US2-FED サイトでは、<a href="/actions/private_actions/set_up_standalone">スタンドアロンランナー</a>がサポートされているプライベートアクションランナーであり、<a href="/actions/connections/">接続</a>がサポートされている認可モデルです。</div>

## プライベートアクションランナー {#private-action-runner}

プライベートアクションランナーは、プライベートアクションを実行するために環境内にデプロイするコンポーネントです。これは Datadog へのアウトバウンド接続を開き、アクションタスクをポーリングし、各タスクをターゲットサービスに対して実行し、結果を返します。

{{< img src="actions/private_actions/private_action_runner_-_diagram_workflow.png" alt="プライベートアクションの仕組みを示す概要図" style="width:90%;" >}}

プライベートアクションランナーは、以下の形式で利用可能です。

**Datadog Agent 内のランナー (推奨)**: 1 つの設定フラグで有効にする Datadog Agent のコンポーネントです。このオプションは、商用 Datadog サイトでの新規デプロイメント、特にすでに Agent を使用しており、Agent のライフサイクルを通じてランナーを管理したい場合に推奨されます。インストール手順については、[Datadog Agent でプライベートアクションランナーをセットアップする][1]を参照してください。

**スタンドアロンランナー**: Datadog Agent とは独立してインストールおよび管理する専用コンテナです。商用 Datadog サイトでは、Agent でまだ利用できないインテグレーションが必要な場合にこのオプションを使用します。スタンドアロンランナーは、メンテナンスモードでサポートされています。US1-FEDおよびUS2-FEDでは、これがプライベートアクションのサポートされているデプロイメントオプションです。インストール手順については、[スタンドアロンランナーをセットアップする][2]を参照してください。

## 認可モデル {#authorization-models}

Datadog は 2 つの認可モデルを提供しています。ランナーが使用するモデルはランナーの登録時に設定され、ランナーの所有権に基づきます。詳細については、[登録と所有権][3]を参照してください。

**実行ポリシー**は、Datadog Agent 内のランナーに適用され、大規模なアクセス管理のために構築されています。各ランナーの各インテグレーションに対して個別の接続を作成する代わりに、Agent タグを使用して 1 つまたは複数のランナーセットをターゲットにします。実行ポリシーでは、きめ細かな制御も可能です。特定のアクションやアクションセットの許可または拒否、および Kubernetes アクションに対するターゲット Kubernetes 名前空間などのインテグレーション固有のスコープの適用ができます。

**接続**はサービス認証情報を参照します。ランナーに紐付けられた接続は、そのランナーへのアクセスも許可し、Datadog Agent 内のランナーとスタンドアロンランナーの両方で利用できます。[認証情報のみの接続][9]にはランナーが紐付けられておらず、[実行ポリシー][5]によって許可されたアクションに認証情報を提供します。認証情報の設定については、[プライベートアクションの認証情報の取り扱い][8]を参照してください。

2 つのモデルを比較し、どちらがご使用のランナーに適用されるかを判断するには、[プライベートアクションの認可][4]を参照してください。

## 次のステップ {#next-steps}

- **プライベートアクションを初めて使用する場合**: [プライベートアクションの開始][7]に従ってランナーをデプロイし、最初のアクションを実行します。
- **Datadog Agent にランナーがあり、フリート全体でアクセス制御を行いたい場合**: [実行ポリシー][5]を使用して認可します。
- **Agent 内のランナーまたはスタンドアロンランナーがあり、単一のランナーを認可したい場合**: [接続][6]を使用して認可します。

## 詳細資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/actions/private_actions/set_up_agent_based/
[2]: /ja/actions/private_actions/set_up_standalone/
[3]: /ja/actions/private_actions/enroll_runner/
[4]: /ja/actions/private_actions/authorize_private_actions/
[5]: /ja/actions/execution_policies/
[6]: /ja/actions/connections/
[7]: /ja/actions/private_actions/getting_started/
[8]: /ja/actions/connections/private_action_credentials/
[9]: /ja/actions/private_actions/authorize_private_actions/#connections
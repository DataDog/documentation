---
aliases:
- /ja/software_catalog/developer_homepage
- /ja/internal_developer_portal/developer_homepage
description: Internal Developer Portal Homepage では、チームのエンティティ、GitHub のプルリクエスト、GitLab
  のマージリクエスト、Jira と Linear のチケット、Datadog Work Items を一元的に確認できます。
further_reading:
- link: https://www.datadoghq.com/blog/datadog-idp-homepage/
  tag: ブログ
  text: IDP Homepage で一日を始める
- link: /integrations/github/
  tag: ドキュメント
  text: GitHub インテグレーションについて学ぶ
- link: /integrations/gitlab-source-code/
  tag: ドキュメント
  text: GitLab インテグレーションについて学ぶ
- link: /integrations/jira/#configure-a-jira-webhook
  tag: ドキュメント
  text: Jira インテグレーションについて学ぶ
- link: /integrations/linear/#configure-a-linear-webhook
  tag: ドキュメント
  text: Linear インテグレーションについて学ぶ
site_support_id: idp
title: ホームページ
---
{{< img src="tracing/software_catalog/idp_homepage_2.png" alt="レビュー待ちのプルリクエストと割り当てられたチケットを表示する IDP Homepage。" style="width:100%;" >}}

## 概要 {#overview}

[IDP Homepage][5] では、チームのエンティティと日々のタスクを一元的に確認できます。 

このビューでは、以下のことができます。
- スコアカード、最近のデプロイ、モニター、課題、インシデント、ダッシュボード、オンコール状況など、チームのエンティティに関する主要な情報を確認できます。
- GitHub、GitLab、Jira、Linear にまたがる、自分に割り当てられたタスクを追跡できます。
- アラートが発生しているモニターや失敗したデプロイを特定できます。

## 前提条件 {#prerequisites}

Homepage は、Datadog インテグレーションからのデータを集約します。Homepage を使用する前に、以下を設定します。

[- **GitHub**]: [**Your PRs**] の [**GitHub**] タブに必要です。管理者が [GitHub インテグレーション][1] と webhook を設定し、各ユーザーが自身の GitHub アカウントでサインインします。
[- **GitLab**]: [**Your PRs**] の [**GitLab**] タブに必要です。管理者が [GitLab インテグレーション][2] と webhook を設定し、各ユーザーが自身の GitLab アカウントでサインインします。
[- **Jira**]: [**Your Tickets**] の [**Jira**] タブに必要です。管理者が [Jira webhook を設定][3] します。
[- **Linear**]: [**Your Tickets**] の [**Linear**] タブに必要です。管理者が [Linear webhook を設定][4] します。

## Homepage の設定 {#configure-the-homepage}

[IDP Homepage][5] の上部にある [**Configure**](設定) をクリックして、ページをカスタマイズします。[**Homepage settings**](ホームページ設定) パネルが開き、[**Section layout**](セクションレイアウト) と [**Integrations**](インテグレーション) の 2 つのタブが表示されます。変更後、[**Save**](保存) をクリックして適用するか、[**Cancel**](キャンセル) をクリックして破棄します。

### Section layout {#section-layout}

[**Section layout**] タブでは、Homepage に表示するセクションとその表示順序を設定します。利用可能なセクションは、[**Your PRs**]、[**Your Tickets**]、[**Services & Entities**](サービスとエンティティ)、[**Apps**](アプリ) です。

- セクションの順序を変更するには、ハンドルをドラッグして新しい位置に移動します。
- セクションを表示または非表示にするには、その横にある表示アイコンをクリックします。
- デフォルトのセクションと順序に戻すには、[**Reset Layout**](レイアウトをリセット) をクリックします。

### Integrations {#integrations}

[**Integrations**] タブでは、どのインテグレーションを有効にするか、また各インテグレーションが Homepage に何を表示するかを設定します。インテグレーションは、[**PRs**](プルリクエスト) や [**Work Items**](作業項目) など、データの表示先となるセクションごとにグループ化されています。

各連携には、有効または無効にするための切り替えスイッチがあります。インテグレーションを無効にすると、そのデータは Homepage に表示されなくなります。インテグレーションに応じて、以下の操作もできます。

- 表示する接続済みアカウント、インスタンス、または組織を選択します。例えば、GitLab インテグレーションには [**Instance**](インスタンス) セレクターがあります。
- 連携の設定を開いて、接続を管理します。例えば、GitHub インテグレーションには [**Configure**] オプションがあります。

## [Your PRs] {#your-prs}

[**Your PRs**] セクションには、ソース管理にある自分の対応事項が集約されるため、Homepage を離れることなく、自分に割り当てられたプルリクエストやマージリクエストを追跡できます。[**GitHub**] タブと [**GitLab**] タブを切り替えて、各ソースを表示します。

{{< img src="tracing/software_catalog/your_prs_table.png" alt="ステータスごとにグループ化された GitHub のプルリクエストを表示する [Your PRs] セクション。" style="width:100%;" >}}

### GitHub {#github}

[**GitHub**] タブには、レビュー状態ごとにグループ化された対応が必要なプルリクエストが表示されるため、Homepage を離れることなく対応できます。

GitHub アカウントでサインインすると、このタブにステータスごとにグループ化されたプルリクエストが読み込まれます。組織が GitHub インテグレーションを設定していない場合、このタブには空の状態と、[GitHub インテグレーションタイル][1] から有効にするよう促すメッセージが表示されます。GitHub から PR (プルリクエスト) を読み取るには、このインテグレーションに以下の権限が必要です。

- Members: Read
- Metadata: Read
- Pull Requests: Read
- Contents: Read
- Statuses: Read
- Checks: Read

Datadog で複数の GitHub 組織が接続されている場合、それらを切り替えるには [Integrations Read] 権限が必要です。

### GitLab {#gitlab}

[**GitLab**] タブには、レビュー状態ごとにグループ化された、対応が必要なマージリクエストが表示されます。それぞれについて、レビューと承認のステータス、パイプラインのステータスとマージのブロッカー、解決済みおよび未解決のディスカッション数が表示されます。

GitLab アカウントでサインインすると、タブにステータスごとにグループ化されたマージリクエストが読み込まれます。組織で GitLab インテグレーションが設定されていない場合、このタブには空の状態と、[GitLab インテグレーションタイル][2] から有効にするよう促すメッセージが表示されます。

Datadog 内で複数の GitLab インスタンスが接続されている場合は、[**Instance**] セレクターを使用して、表示するインスタンスを選択します。

## [Your tickets] {#your-tickets}

[**Your Tickets**] セクションでは、Jira、Linear、Datadog Work Management で自分に割り当てられた項目が集約されるため、Homepage を離れることなく未完了の作業を追跡できます。[**Jira**]、[**Linear**]、[**Work Items**] タブを切り替えて各ソースを表示し、[**Display**](表示) を使用して項目の表示方法を変更します。

{{< img src="tracing/software_catalog/your_tickets_table.png" alt="ステータスごとにグループ化された Jira チケットを表示する [Your Tickets] セクション。" style="width:100%;" >}}

### Jira {#jira}

[**Jira**] タブには、自分に割り当てられた Jira チケットがステータスごとに一覧表示されます。セットアップ後、割り当てられたチケットが自動的に表示されます。

### Linear {#linear}

[**Linear**] タブには、自分に割り当てられた Linear の課題がステータスごとに一覧表示されます。セットアップ後、割り当てられた課題が自動的に表示されます。

### [ Work Items{#work-items}](ワークアイテム)

[**Work Items**] タブには、ステータス別にグループ化された、自分に割り当てられた Datadog Work Management のワークアイテムが一覧表示されます。ワークアイテムは、あなたに割り当てられると自動的に表示されます。詳細については、[Work Management][6] を参照します。

## サービスとエンティティ{#services-and-entities}

{{< img src="tracing/software_catalog/services_entities_table_2.png" alt="スコアカード、モニター、オンコール情報を含むチームのサービスを表示する [Services and entities](サービスとエンティティ) セクションです。" style="width:100%;" >}}

[**Services & Entities**](サービスとエンティティ) セクションには、リンクされた Datadog 製品とインテグレーションから自動的に集約された、チームの主要なサービスとエンティティが表示されます。各エントリは、スコアカードの健全性、最近のデプロイ、モニターとインシデントのステータス、リンクされたダッシュボード、現在のオンコールなど、エンティティの運用コンテキストを要約します。最近表示したエンティティ、チームが所有するエンティティ、またはお気に入りに追加したエンティティでフィルタリングできます。

## カスタムアプリで [Homepage](ホームページ) を拡張{#extend-the-homepage-with-custom-apps}

組み込みセクションに加えて、[**Apps**](アプリ) セクションでは、カスタムアプリを [Homepage] に追加できます。これにより、Datadog、社内ツール、サードパーティーのサービスから、役立つデータやアクションを集約できます。Datadog では、これらのアプリを構築する方法を 2 つ提供しています。

- **App Builder**: 社内ツール向けのローコードのドラッグ＆ドロップビルダーです。アプリは、構築済みの UI(ユーザーインターフェース) コンポーネント、Datadog のデータソース(メトリクス、ログ、モニターなど)、GitHub、GitLab、AWS(Amazon Web Services) などのサービスですぐに使えるアクションを組み合わせたものです。詳細については、[App Builder][7] を参照します。
- **Datadog Apps**: CLI(コマンドラインインターフェース) と通常の開発ワークフローを使用し、React と TypeScript(または JavaScript) でローカルに構築するアプリ向けの、コードベースの開発方法です。ソース管理と CI/CD(継続的インテグレーション/継続的デリバリー) によるチームでの共同作業、AI(人工知能) を活用したローカル開発、Action Catalog 以外のサービスとのインテグレーション、またはアプリの UI とロジックを完全に制御する必要がある場合は、Datadog Apps を選択します。詳細については、[Datadog Apps][8] を参照します。

カスタムアプリをここで利用できるようにするには、まずアプリを公開し、チームが表示して使用できるように権限を設定します。

[Homepage] にアプリを追加するには: 

1. [**Apps**] セクションで、[**Add App**](アプリを追加) をクリックします。
2. 構築済みのアプリから始めるには [**blueprint**](ブループリント) を選択するか、組織がすでに構築した [**custom app**](カスタムアプリ) を選択します。
3. アプリを構成してから、[Homepage] に追加します。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}  

[1]: /ja/integrations/github/  
[2]: /ja/integrations/gitlab-source-code/
[3]: /ja/integrations/jira/#configure-a-jira-webhook
[4]: /ja/integrations/linear/#configure-a-linear-webhook
[5]: https://app.datadoghq.com/idp/home
[6]: /ja/service_management/case_management
[7]: /ja/actions/app_builder/
[8]: /ja/actions/datadog_apps
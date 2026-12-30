---
description: Datadog がどのようにサービスのエントリーポイントに対する APM モニターを作成、調整、削除するかを学びます。
further_reading:
- link: /monitors/types/apm/
  tag: ドキュメント
  text: APM モニター
- link: /monitors/draft/
  tag: ドキュメント
  text: ドラフトモニター
- link: /monitors/notify/notification_rules/
  tag: ドキュメント
  text: モニター通知ルール
- link: /monitors/guide/baseline-monitors-and-bits-detection/
  tag: ガイド
  text: Baseline Monitors と Bits Detection の比較
title: Baseline Monitors
---
{{< callout url="https://www.datadoghq.com/product-preview/baseline-monitors/" header="false" >}}
  Baseline Monitors 機能はプレビュー版です。この機能に関心がある場合は、フォームに記入してアクセスをリクエストしてください。
{{< /callout >}}

## 概要 {#overview}

Baseline Monitors を使用すると、対象となるすべての APM サービスに標準的なモニターセットが適用されます。Datadog はモニターを作成し、各サービスの本番環境での挙動に基づいてしきい値を設定し、サービスの変更に合わせて最新の状態に保ちます。

サービスの各エントリーポイントに対して、Datadog は 3 つの APM モニターを作成します。

| モニター | シグナル | アラートの条件 |
|---|---|---|
| 高いエラー率 | エラー | エントリーポイントのエラー率がしきい値を超えた場合。|
| 高いレイテンシー | レイテンシー | エントリーポイントのレイテンシーがしきい値を超えた場合。|
| 低いトラフィック | リクエスト | エントリーポイントのリクエスト率がしきい値を下回った場合。|

エントリーポイントとは、サービスの外部からリクエストを受け取るサーバーまたはコンシューマー操作 (`span.kind:server` または `span.kind:consumer`) のことです。Datadog は、ヘルスチェックと、7 日間のリクエスト数が 700 件未満のエントリーポイントをスキップします。

Datadog は、チームが作成したモニターを変更または削除しません。Datadog は、同じサービス、エントリーポイント、および環境について、チームが作成したモニターのいずれかがすでにシグナルをカバーしている場合、そのシグナルをスキップします。

## Baseline Monitors のセットアップ {#set-up-baseline-monitors}

Monitors Read (`monitors_read`) 権限を持つユーザーは、Baseline Monitors の設定を表示できます。設定を変更するには、Monitors Write (`monitors_write`) または Monitor Configuration Policy Write (`monitor_config_policy_write`) 権限が必要です。

### Baseline Monitors の有効化 {#enable-baseline-monitors}

1. [{{< ui >}}Monitors{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Automation & Agents{{< /ui >}}][1] に移動します。
1. {{< ui >}}Enable Baseline Monitors{{< /ui >}} トグルをクリックします。
1. {{< ui >}}Coverage{{< /ui >}} で、Datadog が Baseline Monitors を作成する場所を選択します。
   - {{< ui >}}Entire organization{{< /ui >}}: 新規サービスを含むすべての APM サービス。
   - {{< ui >}}Specific teams and services{{< /ui >}}: 追加したチームとサービスのみ。チームは、サービス定義でそのチームが所有するすべてのサービスをカバーします。
1. {{< ui >}}Environments{{< /ui >}} で、少なくとも 1 つの環境が選択されていることを確認します。[環境の選択](#choose-environments)を参照してください。

Datadog は、約 1 時間以内に最初のモニターを作成します。

### 環境の選択{#choose-environments}

Datadog は、選択した環境でのみ Baseline Monitors を作成します。サービスがデータを報告する各環境には、独自のモニターセットが作成されます。

<div class="alert alert-warning">少なくとも 1 つの環境を選択するまで、Datadog は Baseline Monitors を作成しません。</div>

Baseline Monitors を初めて有効にすると、Datadog は `prod`、`production`、および `prd` を選択しますが、サービスが報告するもののみが対象となります。サービスがそのいずれの環境でもデータを報告していない場合は、環境を追加します。環境はいつでも追加または削除できます。環境を削除すると、その Baseline Monitors も削除されます。[Baseline Monitors の削除](#delete-baseline-monitors)を参照してください。

## Datadog による Baseline Monitors の管理方法 {#how-datadog-manages-baseline-monitors}

Datadog は、有効化された各組織を 1 時間ごとにチェックします。各チェックにおいて、Datadog は不足しているモニターを作成し、既存のモニターを調整し、不要になったモニターを削除します。

### モニターの作成 {#monitor-creation}

Datadog は、以下の条件をすべて満たす場合にのみ、エントリーポイントのモニターを作成します。

- サービスがスコープ内にあること。
- サービスが、[選択した環境](#choose-environments)のいずれかでデータを報告していること。
- エントリーポイントが過去 7 日間に少なくとも 700 件 (1 日あたり約 100 件) のリクエストを受信していること。
- 既存のモニターのいずれも、そのエントリーポイントの同じシグナルをカバーしていないこと。

各モニターは、サービス、エントリーポイント、および環境にスコープ設定されます。そのメッセージには、何が起きているかが記述され、そのサービスに関連するテレメトリーへのリンクが含まれます。

### モニターの調整 {#monitor-tuning}

Datadog は、ドラフトおよび公開済みの各 Baseline Monitor のしきい値を約 7 日ごとにチェックします。Datadog は、以下のすべての条件が満たされた場合にのみ、しきい値を変更します。

- 新しく推奨されるしきい値が、現在のしきい値と 20% 以上異なること。
- Datadog が新しい推奨値に高い確信を持っていること。
- Datadog が過去 7 日間にそのモニターのしきい値を変更していないこと。
- 新しいしきい値が、Datadog がモニターを作成する前に実行する [ノイズチェック](#noise-protection)に合格すること。

Baseline Monitor のアラートしきい値を編集すると、Datadog はそのモニターの調整を停止します。

### タグポリシー {#tag-policies}

組織で[モニタータグポリシー][2]を使用している場合、Baseline Monitors は各サービスの[サービス定義][3]から必要なタグを取得します。各必須タグを、定義の `metadata.tags` リストで許可されているいずれかの値に設定します。例えば、タグポリシーで `cost-center` タグが必要な場合、以下の定義により、`shopping-cart` サービスのすべての Baseline Monitors に `cost-center:retail` が追加されます。

{{< code-block lang="yaml" filename="entity.datadog.yaml" >}}
apiVersion: v3
kind: service
metadata:
  name: shopping-cart
  owner: shopping-team
  tags:
    - cost-center:retail
{{< /code-block >}}

スキーマ v2.2 以前を使用するサービス定義には、`metadata` セクションがありません。それらの定義では、最上位の `tags` リストにタグを追加します。完全なスキーマについては、[Entity Model][3]を参照してください。

サービス定義が以下の状態である場合、Datadog は必須タグなしでモニターを作成します。

- タグが設定されていない場合。
- タグに複数の値が設定されている場合。
- タグポリシーで許可されていない値が設定されている場合。

Datadog はモニターを作成した後、ドラフトを含め、タグを最新の状態に保ちます。

- モニターに必須タグがない場合、ユーザーがそのタグを削除していた場合でも、Datadog はタグを追加します。
- サービス定義で値が変更された場合、Datadog はモニター上のタグを更新します。
- ユーザーがモニター上で別の値を設定した場合、Datadog はそのユーザーの値を保持します。

### 無効化された Baseline Monitors {#disabled-baseline-monitors}

Baseline Monitors を無効にすると、Datadog はそのモニターの管理を停止しますが、削除は行いません。Datadog は、Baseline Monitors の作成、調整、削除を停止し、ノイズの多いモニターをドラフトへ移動することも停止します。既存のモニターは評価を継続し、公開済みのモニターは通知の送信を継続します。

Baseline Monitors を再度有効にすると、Datadog は次回の実行時にモニターの管理を再開します。

モニターを削除するには、Baseline Monitors を無効にする前に削除します。[Delete Baseline Monitors](#delete-baseline-monitors)を参照します。

## Delete Baseline Monitors {#delete-baseline-monitors}

Baseline Monitor を自分で削除することはできません。Datadog は、Baseline Monitor がスコープから外れた場合、またはそのサービスと一致しなくなった場合に、そのモニターを削除します。Datadog は、チームが作成したモニターを削除することはありません。

### スコープを縮小する{#reduce-the-scope}

Datadog に Baseline Monitor を削除させるには、Baseline Monitors を有効にしたままスコープを縮小します。Datadog は次回の実行時に、約 1 時間以内にスコープから外れたモニターを削除します。

| 削除するモニターの対象 | 操作 |
|---|---|
| 特定の環境| 環境を対象から除外|
| すべての環境| すべての環境を対象から除外Datadog がモニターを削除した後、Baseline Monitors を無効にできます。|
| チームまたはサービス| {{< ui >}}Specific teams and services{{< /ui >}} を選択した状態で、そのチームまたはサービスを対象から除外リスト内の他のチームやサービスが引き続きカバーしているサービスについては、そのモニターが保持されます。|
| リストに含まれないすべてのチームとサービス| {{< ui >}}Entire organization{{< /ui >}} から {{< ui >}}Specific teams and services{{< /ui >}} に切り替え|

### 自動削除{#automatic-deletion}

Datadog は、次の場合にも Baseline Monitor を削除します:

- エントリーポイントがトラフィックを受信しなくなった場合。
- モニターが [**No Data**] 状態のまま 7 日を超えて経過した場合。
- モニターがそのサービス、エントリーポイント、または環境と一致しなくなった場合。例えば、ユーザーがクエリスコープから `service` または `env` タグを削除した場合です。

## 通知{#notifications}

### ドラフトおよび公開済みモニター{#draft-and-published-monitors}

Baseline Monitor は **ドラフト**または **公開済み**のいずれかです。ドラフトモニターと公開済みモニターはどちらもクエリを評価してステータスを表示しますが、通知を送信するのは公開済みモニターのみです。

デフォルトでは、Datadog はすべての Baseline Monitor をドラフトとして作成します。モニターを確認し、通知を送信させる場合は公開します。

### ノイズ保護{#noise-protection}

Datadog はモニターを作成する前に、過去 7 日間についてそのモニターを再実行します。その期間中にモニターが以下のいずれかに該当したと考えられる場合、Datadog はモニターをドラフトとして作成します:

- アラート状態に 3 回を超えて移行した。
- 期間の 10% を超える時間、アラート状態にあった。
- 期間終了時にアラート状態であった。

Datadog は公開済みの Baseline Monitor も継続的にチェックします。公開済みモニターのノイズが多すぎる場合、Datadog はまず新しいしきい値を試します。新しいしきい値でもノイズが解消されない場合、Datadog はモニターをドラフトに変更し、通知の送信を停止します。モニターとその履歴は引き続き確認できます。ユーザーが公開、編集、またはミュートしたモニターを、Datadog がドラフトに変更することはありません。

### アラートルーティング{#alert-routing}

すべての Baseline Monitor に `managed_monitor:true` タグが付いています。Baseline Monitors を有効にすると、Datadog はこのタグに一致する[モニター通知ルール][5]を 1 つ作成します。このルールは、各アラートをモニターのチームの通知チャネルに送信します。

Baseline Monitor のアラートを受信するには:

1. [サービス定義][3]で、各サービスに所有チームを割り当てます。
1. [Teams][6] で、各チームの通知チャネルを設定します。

モニターのチームに通知チャネルが設定されていない場合、アラートは誰にも送信されません。

組織のすべての Baseline Monitor の通知を停止するには、Baseline の通知ルールを無効にします。ルールを削除しても、Datadog は再作成します。

## Find Baseline Monitors {#find-baseline-monitors}

- [{{< ui >}}Automation & Agents{{< /ui >}}][1] タブでは、各チーム、サービス、環境について、エラー率、レイテンシー、トラフィックの各モニターの数が表示されます。件数をクリックして、該当するモニターを開きます。
- [{{< ui >}}Monitors{{< /ui >}} > {{< ui >}}List{{< /ui >}}][7] ページで `tag:"managed_monitor:true"` を検索します。

**注**: {{< ui >}}Automatically managed{{< /ui >}} ファセットの {{< ui >}}Auto-managed{{< /ui >}} 値には、Baseline Monitors、Bits Detection のモニター、その他の Datadog が管理するモニターが含まれます。Baseline Monitor のみを表示するには、タグ検索を使用します。

## Edit Baseline Monitors {#edit-baseline-monitors}

Datadog は Baseline Monitor のクエリと評価設定を管理しているため、編集フォームではこれらのフィールドがロックされます。以下のフィールドを変更できます:

- 名前、メッセージ、タグ、優先度
- ドラフトまたは公開ステータス
- アラートおよび警告しきい値
- クエリスコープ (フィルタータグ) とクエリのグループ化タグ

ロックされたフィールドを変更しようとすると、Datadog は更新を拒否します。

一部の編集を行うと、Datadog によるモニターの管理方法が変わります:

- **何らかの編集**: Datadog はモニターをドラフトに変更しなくなります。ドラフトの公開やモニターのドラフトへの移動は、編集としてカウントされません。
- **アラートしきい値**: Datadog はモニターの調整を停止します。
- **クエリスコープ**: タグを追加できます。`service` または `env` タグを削除すると、Datadog はモニターを削除して新しいモニターを作成します。

Baseline Monitor をミュートするには、[ダウンタイム][8]を使用します。

## Baseline Monitors と Bits Detection {#baseline-monitors-and-bits-detection}

Bits Detection も自動的にモニターを作成し、各機能がそれぞれ独自のモニターを作成します。両方の機能がカバーするエンドポイントには、2セットのモニターが存在する可能性があります。2 つの機能の違いについては、[Compare Baseline Monitors and Bits Detection][9]を参照します。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/monitors/settings/automation
[2]: /ja/monitors/settings/#tag-policies
[3]: /ja/internal_developer_portal/catalog/entity_model/
[4]: /ja/monitors/draft/
[5]: /ja/monitors/notify/notification_rules/
[6]: /ja/account_management/teams/manage/
[7]: https://app.datadoghq.com/monitors/manage
[8]: /ja/monitors/downtimes/
[9]: /ja/monitors/guide/baseline-monitors-and-bits-detection/
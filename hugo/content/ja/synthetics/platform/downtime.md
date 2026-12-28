---
description: 計画メンテナンス期間中は Synthetic テストの実行を一時停止し、可用性メトリクスの正確性を維持して、不要なテスト実行を減らします。
further_reading:
- link: /synthetics/platform/settings/
  tag: ドキュメント
  text: Synthetic Monitoring 設定
- link: /synthetics/browser_tests/
  tag: ドキュメント
  text: ブラウザテストの設定
- link: /synthetics/api_tests/
  tag: ドキュメント
  text: API テストの設定
- link: /synthetics/test_suites/
  tag: ドキュメント
  text: テストスイート
- link: /api/latest/synthetics/#list-synthetics-downtimes
  tag: API
  text: Synthetics Downtimes API
title: Scheduled Downtime
---
## 概要 {#overview}

Synthetic Monitoring Scheduled Downtime を使用すると、計画メンテナンス期間中に Synthetic テストの実行を一時停止できます。アラートをミュートするもののテストの実行は継続される[モニターのダウンタイム機能][1]とは異なり、Synthetic Monitoring Scheduled Downtime はテストの実行を完全に停止します。これにより、可用性とパフォーマンスのメトリクスを正確に保ち、予期された停止期間中の不要なテスト実行とそれに関連するコストを回避できます。

**注**: このページにおけるダウンタイムに関するすべての記述は、Synthetic Monitoring のみに適用されます。モニターレベルのダウンタイムの動作については、[ダウンタイム][1]を参照してください。

{{< img src="synthetics/settings/synthetics_downtimes_updated.png" alt="Synthetic Monitoring 設定の [Downtimes](ダウンタイム) ページ。左側に設定済みのダウンタイムの一覧、右側にスケジュールされた時間枠の月間カレンダーが表示されています。" style="width:100%;" >}}

Synthetic Monitoring Scheduled Downtime を使用すると、以下のことが可能です。

- デプロイ、インフラストラクチャの更新、またはサードパーティのサービス停止中にテストを一時停止する。
- 計画メンテナンスによって可用性やパフォーマンスのメトリクスが歪められるのを防ぐ。
- 既知のダウンタイム期間中にテスト実行を停止することでコストを削減する。
- 個別のテスト、複数のテスト、またはテストスイートに対して、一括でダウンタイムを適用する。
- ダウンタイム期間が終了したら、テストを自動的に再開する。

## ダウンタイムの作成{#create-a-downtime}

1. [{{< ui >}}Digital Experience{{< /ui >}} > {{< ui >}}Synthetic Monitoring & Testing{{< /ui >}} > {{< ui >}}Settings{{< /ui >}}][2] に移動し、左側のサイドバーで [{{< ui >}}Downtimes{{< /ui >}}] をクリックします。
2. [{{< ui >}}\+ New Downtime{{< /ui >}}] をクリックします。
3. ダウンタイムの名前を入力します。
4. 繰り返しスケジュールや複数の期間に対応するため、1 つ以上の時間枠を定義します。
5. ダウンタイムを適用する Synthetic テストを選択します。
6. 必要に応じて、タグ、環境、またはチームのメタデータを割り当てます。
7. [{{< ui >}}Save{{< /ui >}}] をクリックします。

ダウンタイムは、有効または無効の状態で保存でき、いつでも変更可能です。

## ダウンタイムの管理{#manage-downtimes}

[{{< ui >}}Downtimes{{< /ui >}}] ページでは、設定済みのすべてのダウンタイムをリスト形式およびカレンダー形式で確認できます。カレンダーを使用して、スケジュールされた時間枠が月間でどのように分散されているかを確認します。

{{< img src="synthetics/settings/synthetics_downtimes_updated.png" alt="Synthetic Monitoring 設定の [Downtimes](ダウンタイム) ページ。左側に設定済みのダウンタイムの一覧、右側にスケジュールされた時間枠の月間カレンダーが表示されています。" style="width:90%;" >}}

ページ上部のフィルターを使用して、特定のダウンタイムを検索します: 

- [{{< ui >}}Tag{{< /ui >}}]: 関連付けられたタグでフィルタリングします。
- [{{< ui >}}Environment{{< /ui >}}]: 環境でフィルタリングします。
- [{{< ui >}}Team{{< /ui >}}]: チームでフィルタリングします。
- [{{< ui >}}Status{{< /ui >}}]: 有効または無効のステータスでフィルタリングします。

ダウンタイムを削除せずに変更または無効にするには、ダウンタイムの行の横にある3点メニューをクリックします。

## テストへのダウンタイムの適用{#apply-downtime-to-tests}

### テスト作成中{#during-test-creation}

新しいSyntheticテストを作成する際、テスト設定フォームから既存のダウンタイムを関連付けることができます。

1. テスト作成フォームで、[{{< ui >}}Downtimes{{< /ui >}}] セクションに移動します。
2. [{{< ui >}}Select downtimes{{< /ui >}}] をクリックし、既存のダウンタイムを選択します。

テストは、ダウンタイムのスケジュールされた時間枠の間、自動的に一時停止します。

**注**: テスト作成フォームからダウンタイムを作成することはできません。作成するには、[{{< ui >}}Settings{{< /ui >}} > {{< ui >}}Downtimes{{< /ui >}}][2] に移動します。

{{< img src="synthetics/settings/add_downtime_to_test_2.png" alt="テスト作成フォームの [Downtimes](ダウンタイム) セクション。利用可能なダウンタイムが表示された [Select downtimes](ダウンタイムを選択) ドロップダウンと [Manage downtimes](ダウンタイムを管理) リンクが表示されています。" style="width:90%;" >}}

### [Tests](テスト) または [Test Suites](テストスイート) ページからの適用{#from-the-tests-or-test-suites-page}

複数のテストまたはテストスイートに既存のダウンタイムを一度に適用するには: 

1. [{{< ui >}}Digital Experience{{< /ui >}} > {{< ui >}}Synthetic Monitoring & Testing{{< /ui >}}][3] に移動します。
2. チェックボックスを使用して、1 つ以上のテストまたはテストスイートを選択します。
3. 一括操作バーの [{{< ui >}}Add to Downtime{{< /ui >}}] をクリックします。
4. リストから既存のダウンタイムを選択します。

{{< img src="synthetics/settings/bulk_add_downtimes.png" alt="2 つのテストが選択され、一括操作バーの [Add to Downtime](ダウンタイムに追加) ボタンが強調表示されている [Synthetic Monitoring Tests](Synthetic Monitoring のテスト) ページ" style="width:90%;" >}}

## 権限 {#permissions}

<!-- vale Datadog.words_case_sensitive = NO -->

ダウンタイムには、Synthetic テストやデフォルト設定とは別に、独自の権限があります。

- **Synthetics Downtime Read** (`synthetics_downtime_read`): ダウンタイムを表示します。
- **Synthetics Downtime Write** (`synthetics_downtime_write`): ダウンタイムを作成、編集、削除します。

[Datadog 管理ロール][5] には、以下のダウンタイム権限が含まれています。

| ロール | Synthetics Downtime Read | Synthetics Downtime Write |
|------|--------------------------|---------------------------|
| Datadog Admin Role | {{< X >}} | {{< X >}} |
| Datadog Standard Role | {{< X >}} | {{< X >}} |
| Datadog Read Only Role | {{< X >}} | |

[カスタムロール][6] を使用している場合は、ダウンタイムへのアクセスが必要なロールに **Synthetics Downtime Read** と **Synthetics Downtime Write** を追加します。

**Synthetics Downtime Read** 権限では、ダウンタイムを管理する Synthetic Monitoring の [{{< ui >}}Settings{{< /ui >}}] ページへのアクセスも許可されます。

<div class="alert alert-warning">2027-01-31 以降は、<strong>Synthetics Downtime Read</strong> と <strong>Synthetics Downtime Write</strong> の権限のみでダウンタイムにアクセスできます。それまでは、<strong>Synthetics Read</strong> と <strong>Synthetics Write</strong> の権限でもアクセスできます。組織でカスタムロールを使用している場合は、2027-01-31 までにロールへダウンタイム権限を追加して、ダウンタイムへのアクセスを維持します。</div>

<!-- vale Datadog.words_case_sensitive = YES -->

### アクセスの制限{#restrict-access}

[きめ細かなアクセス制御][7]を使用して、ロール、チーム、または個々のユーザーに基づいて、ダウンタイムを表示または編集できるユーザーを制限します。ダウンタイムは、次の2つのアクセスレベルをサポートしています。

- [{{< ui >}}Viewer{{< /ui >}}]: ダウンタイムを表示し、編集可能なテストに追加します。
- [{{< ui >}}Editor{{< /ui >}}]: ダウンタイムを編集または削除し、そのダウンタイムにテストを追加したり、テストを削除したりします。これらの操作には、ダウンタイムに関連付けられたすべてのテストに対する [{{< ui >}}Editor{{< /ui >}}] アクセス権も必要です。

[{{< ui >}}Viewer{{< /ui >}}] アクセス権がないダウンタイムは表示されません。

ダウンタイムへのアクセスを制限するには、次の手順を実行します。

1. ダウンタイムフォームの権限セクションを開きます。
2. [{{< ui >}}Edit Access{{< /ui >}}] をクリックします。
  {{< img src="synthetics/settings/grace_2.png" alt="フォームの [Permissions](権限) セクション。[Unrestricted access](無制限のアクセス) と説明文「Everyone in my org has full access」、[Edit Access](アクセス権を編集) ボタンが表示されています。" style="width:100%;" >}}
3. [{{< ui >}}Restrict Access{{< /ui >}}] をクリックします。
4. チーム、ロール、またはユーザーを選択します。
5. [{{< ui >}}Add{{< /ui >}}] をクリックします。
6. それぞれに関連付けるアクセスレベルを選択します。
7. {{< ui >}}Done{{< /ui >}}をクリックします。

### 各アクションに必要なアクセス権 {#access-required-for-each-action}

ダウンタイムとテストには、それぞれ独自のアクセス設定があります。次の表は、上記の RBAC(ロールベースのアクセス制御) 権限に加えて、各アクションに必要なアクセス権をまとめたものです。

| アクション | ダウンタイムへのアクセス権 | テストへのアクセス権 |
|--------|-----------------|-------------|
| ダウンタイムの表示 | 閲覧者 | なし |
| テストを含むダウンタイムの作成 | なし (`synthetics_downtime_write` が必要) | 選択した各テストの編集者 |
| ダウンタイムの編集または削除 | 編集者 | 関連付けられたすべてのテストの編集者 |
| ダウンタイムフォームからのテストの追加 | 編集者 | 追加するテストおよび関連付けられたすべてのテストの編集者 |
| ダウンタイムフォームからのテストの削除 | 編集者 | 関連付けられたすべてのテストの編集者 |
| テストフォームからのダウンタイムの追加 | 閲覧者 | 編集者 |
| テストフォームからのダウンタイムの削除 | なし | 編集者 |

ダウンタイムをテストに追加する場合、そのダウンタイムにすでに関連付けられている他のテストへのアクセス権は必要ありません。

**注**: ダウンタイムを編集すると、それに関連付けられたテストの実行タイミングが変更されます。関連付けられたテストのいずれかを編集できない場合、そのダウンタイムを編集または削除することはできません。そのテストへの {{< ui >}}Editor{{< /ui >}} アクセス権を持つユーザーに、テストをダウンタイムから除外するよう依頼してから、変更します。

## ベストプラクティス {#best-practices}

- 一貫したタグ付けを使用して、テストグループ全体へのダウンタイムの適用を簡素化します。
- 複数のダウンタイムが設定されているカレンダーを表示する場合は、特定のダウンタイムでフィルタリングして、表示が混雑しないようにします。
- 複雑な繰り返しパターンの場合は、要件を同じダウンタイム内の複数のタイムスロットに分割します。

## ダウンタイムをプログラムで管理する {#manage-downtimes-programmatically}

[Synthetics API][4] を使用して、Synthetic Monitoring のダウンタイムを作成、更新、一覧表示、削除できます。API を使用して、ダウンタイム管理をデプロイパイプラインや自動化スクリプトに統合します。

ダウンタイムへのアクセスをプログラムで管理するには、`synthetics-downtime` リソースタイプを指定して [Restriction Policies API][8] を使用します。

## 詳細資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/monitors/downtimes/
[2]: https://app.datadoghq.com/synthetics/settings/downtimes
[3]: https://app.datadoghq.com/synthetics/tests
[4]: /ja/api/latest/synthetics/#list-synthetics-downtimes
[5]: /ja/account_management/rbac/#datadog-default-roles
[6]: /ja/account_management/rbac/#custom-roles
[7]: /ja/account_management/rbac/granular_access/
[8]: /ja/api/latest/restriction-policies/
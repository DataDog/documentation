---
aliases:
- /ja/service_management/app_builder/tables/
- /ja/service_management/app_builder/components/tables
description: クライアントサイドフィルタリング、サーバーサイドフィルタリング、読み込みインジケーター、動的な値など、高度なテーブルコンポーネント機能。
disable_toc: false
further_reading:
- link: /actions/app_builder/components/
  tag: ドキュメント
  text: コンポーネント
- link: /actions/app_builder/build/
  tag: ドキュメント
  text: アプリの構築
title: テーブル
---
このページでは、App Builder アプリでテーブルコンポーネントを操作するために使用できる高度な機能について説明します。

## クライアントサイドフィルタリング{#client-side-filtering}

アイテムの全リストが既にあり、それらをフィルタリングしたい場合、クライアントサイドで実行する方法がいくつかあります。

### 列フィルタリング{#column-filtering}

{{< ui >}}Columns{{< /ui >}}で列を展開し、{{< ui >}}Filterable{{< /ui >}}オプションを有効にすると、ユーザーはその列の項目でフィルタリングできるようになります。有効にすると、テーブルヘッダーにドロップダウンメニューが表示され、ユーザーはその列から項目を選択してフィルタリングできます。

### 日付範囲によるフィルタリング{#filter-by-date-range}

日付範囲のフィルタリングを許可するには、{{< ui >}}Appearance{{< /ui >}}で{{< ui >}}Has Date Range Filter{{< /ui >}}オプションを有効にし、フィルタリング対象のデータパスを選択します。有効にすると、テーブルヘッダーにドロップダウンメニューが表示され、ユーザーはフィルタリング対象の期間を選択できます。

### 検索によるフィルタリング{#filter-with-search}

テーブルに検索バーを追加するには、{{< ui >}}Appearance{{< /ui >}}で{{< ui >}}Is Searchable{{< /ui >}}オプションを有効にします。

### テキスト入力または検索コンポーネントを使用してテーブルをフィルタリングする{#filter-a-table-with-a-text-input-or-search-component}

一般的な使用例として、テキスト入力コンポーネントの値を使用してテーブルコンポーネントをフィルタリングする方法があります。

例えば、テキスト入力コンポーネントを使用してフィルタリング可能なテーブルにダッシュボードの一覧を表示したい場合は、次のように操作します。

1. {{< ui >}}\+{{< /ui >}}ボタンを使用して新しいクエリを追加します。
1. 「list dashboards」を検索し、{{< ui >}}List Dashboards{{< /ui >}}アクションをクリックします。クエリに`listDashboards0`という名前を付けます。
1. アプリにテキスト入力または検索コンポーネントを追加します。それに`searchInput`という名前を付けます。
1. テーブルコンポーネントを追加します。
1. テーブルの{{< ui >}}data source{{< /ui >}}プロパティを、作成したテキスト入力または検索コンポーネントでフィルタリングされたデータに設定します。この例では、{{< ui >}}data source{{< /ui >}}を次の式に設定します。

    ```
    ${listDashboards0?.outputs.dashboards.filter(row => row.title.includes(searchInput.value))}
    ```

テキスト入力コンポーネントにテキストを入力すると、そのテキストによってテーブルの行がフィルタリングされます。

### セレクトコンポーネントでテーブルをフィルタリングする{#filter-a-table-with-a-select-component}

もう一つの一般的なユースケースは、セレクトコンポーネントを使用してテーブルをフィルタリングすることです。

例えば、セレクトコンポーネントを使用してフィルタリングできるテーブルにダッシュボードを一覧表示したい場合は、次のようにします。

1. {{< ui >}}\+{{< /ui >}}ボタンを使用して新しいクエリを追加します。
1. 「list dashboards」を検索し、{{< ui >}}List Dashboards{{< /ui >}}アクションをクリックします。クエリに`listDashboards0`という名前を付けます。
1. アプリにセレクトコンポーネントを追加します。それに`selectInput`という名前を付けます。
1. テーブルコンポーネントを追加します。
1. テーブルの{{< ui >}}data source{{< /ui >}}プロパティを、セレクトコンポーネントでフィルタリングされたデータに設定します。この例では、{{< ui >}}data source{{< /ui >}}を次の式に設定します。

    ```
    ${listDashboards0?.outputs.dashboards.filter(row => row.title.includes(selectInput.value))}
    ```

セレクトコンポーネントから値を選択すると、その値によってテーブルの行がフィルタリングされます。

### クエリ後の変換を使用してクエリ結果をフィルタリングする{#filter-query-results-using-a-post-query-transformation}

クエリ自体の結果をフィルタリングして、その結果をテーブルで使用するには、次の手順を実行します。

1. {{< ui >}}\+{{< /ui >}}ボタンを使用して新しいクエリを追加します。
1. 「list dashboards」を検索し、{{< ui >}}List Dashboards{{< /ui >}}アクションをクリックします。クエリに`listDashboards0`という名前を付けます。
1. アプリにテキスト入力または検索コンポーネントを追加します。それに`searchInput`という名前を付けます。
1. テーブルコンポーネントを追加し、その{{< ui >}}data source{{< /ui >}}プロパティを追加したクエリに設定します。
1. クエリの{{< ui >}}Advanced{{< /ui >}}セクションを展開し、{{< ui >}}Post-query Transformation{{< /ui >}}を見つけます。
1. `return outputs`を次の行に置き換えます。

    ```
    outputs.dashboards.filter(row => row.title.includes(searchInput.value))
    ```

テキスト入力コンポーネントにテキストを入力すると、そのテキストによってテーブルの行がフィルタリングされます。

変換されていない元のクエリ結果が必要な場合は、`${listDashboards0.rawOutputs}`として参照できます。

## サーバーサイドフィルタリング{#server-side-filtering}

場合によっては、値をサーバーサイドでフィルタリングし、ユーザーがテキスト入力コンポーネントなどの入力に値を入力したときに新しいリクエストを発行したいことがあります。

この場合、クエリを直接編集することでサーバーサイドフィルタリングを有効にできます。

例えば、[GitHub PR pipeline][4] ブループリントでは、`listOpenedPulls` クエリに次の URL を取得する入力があります。

```
https://api.github.com/search/issues?q=org:${organizationInput.value}+author:${userNameInput.value}+type:pr+state:open
```

GitHub API は、組織、作成者、またはプルリクエストの種類に基づいたフィルタリングのためのクエリパラメータを受け入れます。上記のクエリ入力 URL には、`organizationInput.value`（[Organization](組織) テキスト入力コンポーネントの値）と、`userNameInput.value`（[Username](ユーザー名) テキスト入力コンポーネントの値）のテンプレート式が含まれています。クエリの実行設定を auto に設定すると、これらのテンプレート式の値が変更されたときにクエリが自動的に更新され、テーブルの値も更新されます。


## 読み込みインジケーターを表示する{#showing-a-loading-indicator}

データ取得中にテーブルに読み込みインジケーターを表示したい場合は、_テーブルの_ `isLoading`の値を_クエリの_ `isLoading`プロパティと同じに設定します。例: 

1. [テキスト入力によるフィルタリング][2] の手順に従います。
1. テーブルのプロパティで、{{< ui >}}Appearance{{< /ui >}}の下にある{{< ui >}}Is Loading{{< /ui >}}の横の{{< ui >}}&lt;/&gt;{{< /ui >}}をクリックして、コードエディタを開きます。
1. テーブルの`isLoading`の値を次の式に設定します。

    ```
    ${listDashboards0.isLoading}
    ```

テキスト入力コンポーネントに新しいテキストを入力すると、テーブルに読み込みインジケーターが表示されます。

## 動的なテーブル値{#dynamic-table-values}

テーブルコンポーネントの{{< ui >}}data source{{< /ui >}}プロパティを使用すると、テーブルの値を動的に設定し、テーブルの列として取り込むオブジェクトを制限できます。

例えば、[GitHub PR Summarizer][3] ブループリントでは、一連の GitHub クエリを使用して、リポジトリ内のプルリクエストのリストを要約しています。このクエリは、以下のデータソースエントリを使用して、テーブルを `title`、`Summary`、`updated_at`、`user`、`html_url`、および `state` の 6 列に制限します。ハイライトされたコードは、各プルリクエストのユーザー列に、作成者のアバターと GitHub ユーザー名を動的に表示します。

{{< highlight js "hl_lines=17" >}}
${(() => {
    const summaryById = Object.fromEntries(
        summarizePulls.outputs.map(({id, summary}) => [id, summary])
    );
    return listPulls.outputs.map(result => {
        const {title, updated_at, user, state, html_url} = result;
        const updatedAt = new Date(result.updated_at);
        let summary;
        if (summarizePulls.isLoading) {
            summary = 'Summarizing';
        } else {
            summary = summaryById[result.id] ?? 'N/A';
        }
        return {
            title: `**${title}**`,
            updated_at: updatedAt.toLocaleString(),
            user: {label: user.login, src: user.avatar_url},
            summary,
            state, html_url};
    })
})()}
{{< /highlight >}}

テーブルでは、{{< ui >}}User{{< /ui >}} 列に各 PR 作成者のアバターと GitHub ユーザー名が表示されます。



## 参考資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

<br>ご質問やご意見はありますか？[Datadog Community Slack][0] の **#app-builder** チャンネルにご参加ください。

[0]: https://chat.datadoghq.com/
[1]: https://app.datadoghq.com/app-builder/apps/edit?activeTab=queries&showActionCatalog=false&template=pagerduty_oncall_manager&viewMode=preview
[2]: /ja/actions/app_builder/components/tables/#filtering-with-a-text-input
[3]: https://app.datadoghq.com/app-builder/apps/edit?viewMode=edit&template=github-pr-summarizer
[4]: https://app.datadoghq.com/app-builder/apps/edit?activeTab=queries&showActionCatalog=false&template=github-pr-dashboard&viewMode=preview
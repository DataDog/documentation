---
aliases:
- /ja/app_builder/variables
- /ja/service_management/app_builder/variables
description: 状態変数を使用してアプリのさまざまなコンポーネント間でデータを保存・操作し、アプリ内のロジックをカプセル化します。
disable_toc: false
further_reading:
- link: /actions/app_builder/build/
  tag: ドキュメント
  text: アプリの構築
- link: /actions/app_builder/expressions/
  tag: ドキュメント
  text: JavaScript Expressions
title: 状態変数
---
アプリ内のロジックをカプセル化したい場合は、状態変数を使用できます。

## 状態変数の作成{#create-a-state-variable}

Bits AI を使用して状態変数を追加するには: 
   1. {{< ui >}}Build with AI{{< /ui >}} アイコン (**<i class="icon-bits-ai"></i>**) をクリックします。
   1. 変数のカスタムプロンプトを入力するか、プロンプト `How can you help me with variables?` を試します。

状態変数を手動で追加するには: 

1. アプリで {{< ui >}}Data{{< /ui >}} ({{< ui >}}{&nbsp;}{{< /ui >}}) アイコンをクリックして、[Data](データ) タブを開きます。
1. プラス ({{< ui >}}\+{{< /ui >}}) をクリックし、{{< ui >}}Variable{{< /ui >}} を選択します。
1. 必要に応じて、変数名をクリックして名前を変更します。
1. 状態変数の初期値を定義します。

## サンプルアプリ{#example-app}

{{< img src="actions/app_builder/state-variables-example-app.mp4" alt="ボタンをクリックすると、コールアウトの値が緑色の「Pass」と赤色の「Fail」の間で切り替わります。" video="true" width="360px">}}

ボタンを使用してコールアウト値コンポーネントのスタイルと値を変更するアプリを作成するには、以下の手順に従ってください。

### 変数の作成{#create-the-variables}

1. アプリで {{< ui >}}Data{{< /ui >}} ({{< ui >}}{&nbsp;}{{< /ui >}}) アイコンをクリックして、[Data] タブを開きます。
1. プラス ({{< ui >}}\+{{< /ui >}}) をクリックし、{{< ui >}}Variable{{< /ui >}} を選択します。
1. 変数の名前を `callout_value` にし、その {{< ui >}}Initial Value{{< /ui >}} を `Pass` に設定します。
1. プラス ({{< ui >}}\+{{< /ui >}}) をクリックして、別の変数を作成します。
1. この変数の名前を `callout_color` にし、その {{< ui >}}Initial Value{{< /ui >}} を `green` に設定します。

### コンポーネントの作成{#create-the-components}

1. アプリにコールアウト値コンポーネントを追加します。以下の値を指定します。
    * {{< ui >}}Value{{< /ui >}}: `${callout_value.value}`
    * {{< ui >}}Style{{< /ui >}}: `${callout_color.value}`
1. アプリにボタンコンポーネントを追加し、そのラベルを `Change status` に設定します。
1. {{< ui >}}Events{{< /ui >}} の下にイベントを追加します。以下の値を指定します。
    * {{< ui >}}Event{{< /ui >}}: `click`
    * {{< ui >}}Reaction{{< /ui >}}: `custom`
    * {{< ui >}}Callback{{< /ui >}}:
        ```
        ${ () => {
            if(callout_color.value !== "green"){
                callout_color.setValue("green")
                callout_value.setValue("Pass")
            } else {
            callout_color.setValue("red")
            callout_value.setValue("Fail")
            }
        } }
        ```
1. {{< ui >}}Preview{{< /ui >}} をクリックしてアプリをプレビューします。<br>
    アプリ内の {{< ui >}}Change status{{< /ui >}} ボタンをクリックすると、コールアウト値要素の色とテキストが緑色の「Pass」と赤色の「Fail」の間で交互に切り替わります。

## 参考資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

<br>ご質問やフィードバックはありますか？[Datadog Community Slack][1] の **#app-builder** チャンネルに参加してください。

[1]: https://chat.datadoghq.com/
---
aliases:
- /ja/graphing/functions/arithmetic/
description: メトリクスに対して、絶対値、丸め、対数、指数、累積和などの数学的演算を実行します。
title: 算術演算
---
## 算術クエリ関数 {#arithmetic-query-functions}

グラフエディターで [**Modify > Arithmetic**](変更 > 算術演算) を選択し、これらの関数をクエリに適用します。

### 絶対値 {#absolute}

| 関数 | 説明 | 例 |
| :----    | :-------                                | :---------              |
| `abs()`  | メトリクスの絶対値をグラフ化します。| `abs(<METRIC_NAME>{*})` |

この正弦波の時系列 `sin{*}` を:

{{< img src="dashboards/functions/arithmetic/sinus.png" alt="正弦関数" style="width:80%;">}}

次の時系列 `abs(sin{*})` に変換します。

{{< img src="dashboards/functions/arithmetic/sinus_abs.png" alt="絶対値付き正弦関数" style="width:80%;">}}

### 対数 {#logarithm}

#### 底が 2 の対数 {#log-base-2}

| 関数 | 説明 | 例 |
| :----    | :-------                                  | :---------               |
| `log2()` | メトリクスの 2 を底とする対数をグラフ化します。| `log2(<METRIC_NAME>{*})` |

例

メトリクス `x{*}` がデータポイントごとに 1 ずつ増加する場合、`log2(x{*})` は次の形状になります。

{{< img src="dashboards/functions/arithmetic/log2.png" alt=" log2 関数" style="width:80%;">}}

#### 底が 10 の対数 {#log-base-10}

| 関数 | 説明 | 例 |
| :----     | :-------                                   | :---------                |
| `log10()` | メトリクスの 10 を底とする対数をグラフ化します。| `log10(<METRIC_NAME>{*})` |

例

メトリクス `x{*}` がデータポイントごとに 1 ずつ増加する場合、`log10(x{*})` は次の形状になります。

{{< img src="dashboards/functions/arithmetic/log10.png" alt="log10 関数" style="width:80%;">}}

### 累積和 {#cumulative-sum}

| 関数   | 説明                                                          | 例                    |
| :----      | :-------                                                             | :---------                 |
| `cumsum()` | 表示されている時間枠におけるメトリクスの累積和をグラフ化します。| `cumsum(<METRIC_NAME>{*})` |

例

メトリクス `const_1{*}` が値 `1` の定数である場合、`cumsum(const_1{*})` は次の形状になります。

{{< img src="dashboards/functions/arithmetic/cumsum.png" alt="絶対値付き累積和関数" style="width:80%;">}}

#### モニターにおける累積和 {#cumulative-sum-in-monitors}

累積和関数は視覚化のための関数なので、モニタークエリで累積和を使用することは避けます。ダッシュボードやノートブックで使用する場合、ポイントは選択された期間に基づいた値を反映します。モニターには使用する期間という概念がないため、モニターではうまく機能しません。

代わりに、モニターの評価期間で [Cumulative Time Windows][1] を設定します。

### 指数 {#exponent}

| 関数 | 説明 | 例 |
| :----    | :-------    | :------ |
| `pow()`  | メトリクスまたは定数の各ポイントを、別のメトリクスまたは定数の値でべき乗します。| `pow(<METRIC_NAME>{*}, CONSTANT)`、`pow(<METRIC_NAME>{*}, <METRIC_NAME>{*})`、`pow(CONSTANT, <METRIC_NAME>{*})`、`pow(CONSTANT, CONSTANT)` |

数式でべき乗が必要な場合は、`pow()` を使用します。例えば、`pow(<METRIC_NAME>{*}, 2)` でメトリクスを 2 乗したり、`pow(2, <METRIC_NAME>{*})` でメトリクスを指数として使用したりできます。

### 積分 {#integral}

| 関数     | 説明                       | 例                             |
| :----        | :-------                          | :---------                          |
| `integral()` | メトリクスの積分をグラフ化します。| `integral(<METRIC_NAME>{*})` |

**注**: Datadog の `integral()` は、指定したメトリクスについて、表示中の時間枠内で隣り合うすべてのポイントのペアに対する `[time delta] x [value delta]` の累積和です。

{{< img src="dashboards/functions/arithmetic/integral.png" alt="abs を使用した積分関数" style="width:80%;">}}

## 丸め{#rounding}

グラフエディターで [**Modify > Rounding**](変更 > 丸め) を選択し、これらの関数をクエリに適用します。

| 関数 | 説明 | 例 |
| :----    | :-------    | :------ |
| `ceil()` | メトリクスの各ポイントを切り上げて整数にします。| `ceil(<METRIC_NAME>{*})` |
| `floor()` | メトリクスの各ポイントを切り捨てて整数にします。| `floor(<METRIC_NAME>{*})` |
| `round()` | メトリクスの各ポイントを最も近い値に丸めます。必要に応じて精度を選択できます。| `round(<METRIC_NAME>{*})`、`round(<METRIC_NAME>{*}, <DECIMAL_PLACES>)` |

`round()` で省略可能な第 2 引数を使用し、保持する小数点以下の桁数を設定します。

## 数式関数{#formula-functions}

これらの関数をグラフエディターの数式フィールドに直接入力します。

### 最小値と最大値{#minimum-and-maximum}

| 関数 | 説明 | 例 |
| :---- | :------- | :--------- |
| `minimum()` | 2 つ以上の入力の各ポイントで最小値を返します。| `minimum(a, b, c)` |
| `maximum()` | 2 つ以上の入力の各ポイントで最大値を返します。| `maximum(a, b, c, d, 100)` |

時間範囲内の各ポイントについて、`minimum()` と `maximum()` は、指定されたクエリと定数の最小値または最大値を返します。

`minimum()` と `maximum()` は、2 つ以上の入力で使用します。これらの例では、`a`、`b`、`c`、`d` はグラフエディターで割り当てられたクエリラベルです。`minimum(a / 2, b, c)` のような算術式も使用できます。

**注**: デフォルトでは、`NaN` の値との比較は `NaN` を返します。`NaN` と比較したときに数値を返すには、最後の引数として `minimum()` に `'fmin'` を、または `maximum()` に `'fmax'` を追加します: 

```text
minimum(a, b, c, 'fmin')
maximum(a, b, c, d, 100, 'fmax')
```

すべての入力が `NaN` であるポイントは `NaN` のままです。

### 平均{#mean}

| 関数 | 説明 | 例 |
| :---- | :------- | :--------- |
| `mean()` | 1 つ以上の入力の各ポイントで平均を計算します。| `mean(a, b, c, d, 100)` |

時間範囲内の各ポイントについて、`mean()` は指定されたクエリと定数の平均を返します。`mean(a, b)` は `(a + b) / 2` と同等です。`mean()` は、`mean(a)`、`mean(a, b, c, d, 100)`、`mean(a, 10)` など、1 つ以上の入力で使用します。

例えば、`mean(a, b, c, d, 100)` は `((((a + b) + c) + d) + 100) / 5` と同等です。

## その他の関数{#other-functions}

{{< whatsnext desc="利用可能なその他の関数を参照します: " >}}
    {{< nextlink href="/dashboards/functions/algorithms" >}}アルゴリズム: メトリクスに異常検知または外れ値検知を実装します。{{< /nextlink >}}
    {{< nextlink href="/dashboards/functions/count" >}}カウント: メトリクスのゼロでも null でもない値をカウントします。{{< /nextlink >}}
    {{< nextlink href="/dashboards/functions/exclusion" >}}除外: メトリクスの特定の値を除外します。{{< /nextlink >}}
    {{< nextlink href="/dashboards/functions/interpolation" >}}補間: メトリクスの値を補完するか、デフォルト値を設定します。{{< /nextlink >}}
    {{< nextlink href="/dashboards/functions/rank" >}}ランク: メトリクスのサブセットのみを選択します。{{< /nextlink >}}
    {{< nextlink href="/dashboards/functions/rate" >}}レート: メトリクスのカスタム導関数を計算します。{{< /nextlink >}}
    {{< nextlink href="/dashboards/functions/regression" >}}回帰: メトリクスに機械学習関数を適用します。{{< /nextlink >}}
    {{< nextlink href="/dashboards/functions/rollup" >}}ロールアップ: メトリクスで使用する生データポイントの数を制御します。{{< /nextlink >}}
    {{< nextlink href="/dashboards/functions/smoothing" >}}平滑化: メトリクスの変動を平滑化します。{{< /nextlink >}}
    {{< nextlink href="/dashboards/functions/timeshift" >}}タイムシフト: メトリクスのデータポイントをタイムライン上でシフトします。{{< /nextlink >}}
{{< /whatsnext >}}

[1]: /ja/monitors/configuration/?tab=thresholdalert#cumulative-time-windows
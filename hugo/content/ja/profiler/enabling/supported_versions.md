---
disable_sidebar: true
further_reading:
- link: /profiler/enabling
  tag: ドキュメント
  text: プロファイラーの有効化
- link: /real_user_monitoring/enrich_rum_data/collect_frontend_profiles/
  tag: ドキュメント
  text: フロントエンドプロファイルの収集
title: プロファイラー機能の言語およびライブラリのバージョン
---
以下の表は、各言語ランタイムで利用可能な機能をまとめたものです。
- **最小バージョン**は、少なくとも1つの機能にアクセスするために必要です。これより前のバージョンを使用している場合、プロファイリングは利用できません。
- **機能が完全に利用可能なバージョン**では、**すべて**のサポート対象機能にアクセスできます。通常、すべての SDK を最新バージョンに更新することをお勧めします。

<div class="alert alert-info">詳細については、各表の言語見出しをクリックして、その言語のセットアップページに移動します。</div>

## ランタイムおよび SDK のバージョン {#runtime-and-sdk-versions}

Datadog Profiler を使用するには、次の表にまとめられている最小バージョン以上を使用します。バージョンごとのプロファイルタイプの利用可否については、[プロファイルタイプ](#profile-types)を参照します。

|                                   |  [Java][1]   |   [Python][2]    |    [Go][3]    |   [Ruby][4]    | [Node.js][5]  |  [.NET][6]  |   [PHP][7]    | [Rust/C/C++][8] |
|-----------------------------------|:------------:|:----------------:|:-------------:|:--------------:|:-------------:|:-----------------------------------------------------------------------:|:-------------:|:---------------:|
| <strong>最小ランタイムバージョン</strong> | [JDK&nbsp;8+][17]  | Python&nbsp;2.7+ | [1 つ前の Go のメジャーリリース][21] | Ruby&nbsp;2.5+ | Node.js&nbsp;18+ | .NET&nbsp;Core&nbsp;2.1+, .NET&nbsp;5+, .NET&nbsp;Framework&nbsp;4.6.1+ | PHP&nbsp;7.1+ |                 |
| <strong>機能が完全に利用可能なランタイムバージョン</strong>       | [JDK&nbsp;11+][17] | Python&nbsp;3.6+ | [最新の Go のメジャーリリース][21] | Ruby&nbsp;3.2+ | Node.js&nbsp;18+ |                              .NET&nbsp;7+                               | PHP&nbsp;8.0+ |                 |
| <strong>機能が完全に利用可能な SDK バージョン</strong>        | [最新][9]  |   [最新][10]   | [最新][11]  |  [最新][12]  | [最新][13]  |                              [最新][14]                               | [最新][15]  |  [最新][16]   |

## プロファイルタイプ {#profile-types}

次の表は、言語ごとのプロファイルタイプの利用可否を示しています。最適なパフォーマンスとすべての機能へのアクセスのために、Datadog ではお使いの言語の最新バージョンの SDK を使用することを推奨しています。特定のランタイムバージョンが指定されていない場合、プロファイルタイプは [ランタイムおよび SDK のバージョン](#runtime-and-sdk-versions)に記載されている最小ランタイムバージョンで使用可能です。


| <div style="width:150px"><div>    |                     [Java][1]                     | [Python][2]  |  [Go][3]   |  [Ruby][4] |   [Node.js][5]  |  [.NET][6]   |   [PHP][7]  | [Rust/C/C++][8] |
|-----------------------------------|:-------------------------------------------------:|:-------:|:------------:|:------:|:---------:|:-------:|:------:|:----------:|
| {{< ci-details title="CPU" >}}各関数/メソッドが CPU での実行に費やした時間。{{< /ci-details >}}   |                 {{< X >}}                 | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}}  | {{< tooltip glossary="プレビュー" case="title" >}} |
| {{< ci-details title="例外" >}}キャッチされたものを含む、発生した例外の数。{{< /ci-details >}}   |                 {{< X >}}                 | | | | | {{< X >}} | {{< X >}}  | |
| {{< ci-details title="割り当て" >}}各関数/メソッドによって行われたメモリ割り当ての数とサイズ（その後解放された割り当てを含む）。{{< /ci-details >}}   |                [JDK 11+][17]                 | Python 3.6+ | {{< X >}} | {{< X >}} | {{< tooltip glossary="プレビュー" case="title" >}}<br>Node.js 26+ | {{< tooltip glossary="プレビュー" case="title" >}}<br>.NET 6+ <br>(.NET 10 recommended)| {{< X >}} | {{< tooltip glossary="プレビュー" case="title" >}} |
| {{< ci-details title="ヒープ" >}}使用中の割り当て済みヒープメモリ量。{{< /ci-details >}}   | [JDK 11+][17] | Python 3.6+ | {{< X >}} | {{< tooltip glossary="プレビュー" case="title" >}}<br>Ruby 3.1+ | {{< X >}} | {{< tooltip glossary="プレビュー" case="title" >}}<br>.NET 7+ <br>(.NET 10 recommended) | | {{< tooltip glossary="プレビュー" case="title" >}} |
| {{< ci-details title="ウォールタイム" >}}各関数/メソッドの実行に要した時間。経過時間には、コードが CPU で実行されている時間、I/O 待ちの時間、および関数/メソッドの実行中に発生するその他すべての時間が含まれます。{{< /ci-details >}}   |                 {{< X >}}                 | {{< X >}} | | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | |
| {{< ci-details title="ロック" >}}各関数やメソッドがロックの待機および保持に費やした時間、および各関数がロックを取得した回数。{{< /ci-details >}}   |                 {{< X >}}                 | {{< X >}} | {{< X >}} | | | .NET 5+ | | |
| {{< ci-details title="I/O" >}}各メソッドがファイルやソケットの読み書きに費やした時間。{{< /ci-details >}}   |                 {{< X >}}                 | | | | | | {{< tooltip glossary="プレビュー" case="title" >}} | |

## その他の機能 {#other-features}

以下の表は、言語別の追加プロファイリング機能の概要です。すべての機能を利用し、最高のパフォーマンスを得るために、Datadog ではお使いの言語の SDK の最新バージョンを使用することを推奨しています。特定のランタイムバージョンが指定されていない場合、その機能は [ランタイムおよび SDK のバージョン](#runtime-and-sdk-versions)に記載されている最小ランタイムバージョンで使用可能です。

|                                   | [Java][1]  | [Python][2]  |  [Go][3]   |  [Ruby][4] |   [Node.js][5]  |  [.NET][6]   |   [PHP][7]  | [Rust/C/C++][8] |
|-----------------------------------|:-------:|:-------:|:------------:|:------:|:---------:|:-------:|:------:|:----------:|
| {{< ci-details title="トレースとプロファイリングの連携" >}}パフォーマンスの問題に関連する特定のコード行を見つけます。<a href="/profiler/connect_traces_and_profiles/#identify-code-hotspots-in-slow-traces">詳細はこちら</a>{{< /ci-details >}}   | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | |
| {{< ci-details title="エンドポイントプロファイリング" >}}ボトルネックとなっている、またはリソースを大量に消費しているエンドポイントを特定します。<a href="/profiler/connect_traces_and_profiles/#endpoint-profiling">詳細はこちら</a>{{< /ci-details >}}   | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | |
| {{< ci-details title="タイムラインビュー" >}}スパンの期間における時間ベースのパターンと作業の分散を明らかにします。<a href="/profiler/connect_traces_and_profiles/#span-execution-timeline-view">詳細はこちら</a>{{< /ci-details >}}   | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | |
| {{< ci-details title="メモリリーク" >}}メモリリークの調査を支援するガイド付きワークフロー。<a href="/profiler/guide/solve-memory-leaks/">詳細はこちら</a>{{< /ci-details >}}   | {{< X >}} | | {{< X >}} | | {{< X >}} | {{< X >}} | | |

## フロントエンドおよびモバイル (RUM) {#frontend-and-mobile-rum}

フロントエンドおよびモバイルアプリケーションの場合、プロファイリングは Real User Monitoring (RUM) を通じてサポートされています。サポートされているランタイムおよび SDK のバージョン、セットアップ手順、および利用可能な機能については、[フロントエンドプロファイルの収集][22]を参照します:

- [Chromium ベースのブラウザ][23]
- [iOS][24]
- [Android][25]

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/profiler/enabling/?prog_lang=java
[2]: /ja/profiler/enabling/?prog_lang=python
[3]: /ja/profiler/enabling/?prog_lang=go
[4]: /ja/profiler/enabling/?prog_lang=ruby
[5]: /ja/profiler/enabling/?prog_lang=node_js
[6]: /ja/profiler/enabling/?prog_lang=dot_net
[7]: /ja/profiler/enabling/?prog_lang=php
[8]: /ja/profiler/enabling/?prog_lang=rust
[9]: https://github.com/DataDog/dd-trace-java/releases
[10]: https://github.com/DataDog/dd-trace-py/releases
[11]: https://github.com/DataDog/dd-trace-go/releases
[12]: https://github.com/DataDog/dd-trace-rb/releases
[13]: https://github.com/DataDog/dd-trace-js/releases
[14]: https://github.com/DataDog/dd-trace-dotnet/releases
[15]: https://github.com/DataDog/dd-trace-php/releases
[16]: https://github.com/DataDog/ddprof/releases
[17]: /ja/profiler/enabling/?prog_lang=java#requirements
[18]: /ja/profiler/connect_traces_and_profiles/#identify-code-hotspots-in-slow-traces
[19]: /ja/profiler/connect_traces_and_profiles/#endpoint-profiling
[20]: /ja/profiler/connect_traces_and_profiles/#span-execution-timeline-view
[21]: https://go.dev/doc/devel/release
[22]: /ja/real_user_monitoring/enrich_rum_data/collect_frontend_profiles/
[23]: /ja/real_user_monitoring/enrich_rum_data/collect_frontend_profiles/?platform=browser
[24]: /ja/real_user_monitoring/enrich_rum_data/collect_frontend_profiles/?platform=ios
[25]: /ja/real_user_monitoring/enrich_rum_data/collect_frontend_profiles/?platform=android
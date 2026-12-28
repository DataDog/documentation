---
description: Session Replay を活用して事後分析を行い、エラーを視覚的に再現し、インシデント調査を効果的に記録します。
further_reading:
- link: https://www.datadoghq.com/blog/analyze-user-experience-frustration-signals-with-rum/
  tag: ブログ
  text: Datadog Frustration Signals でユーザーの不満点を検出する
- link: https://docs.datadoghq.com/notebooks/
  tag: ドキュメント
  text: Notebooks
title: 事後分析の重要なツールとして Session Replay を使用する
---
## 概要 {#overview}

Session Replay は、ユーザー分析とエラーの視覚的な再現との間のギャップを埋めます。このガイドでは、開発者が事後分析を記録する際の視覚的な補助として Session Replay を活用する方法の例を説明します。

## RUM(リアルユーザーモニタリング) を使用してユーザーの問題がどの程度広範囲に及んでいるかを特定する {#use-rum-to-identify-how-widespread-a-user-issue-is}

この例では、多くのユーザーが {{< ui >}}Checkout{{< /ui >}} ボタンをクリックした際に問題が発生すると報告していることに気づきました。[RUM フラストレーションシグナルダッシュボード][1] を調査した後、RUM Explorer で、この種のエラーがわずか 1 週間で 3,000 件近く発生していることを確認しました: 

{{< img src="real_user_monitoring/guide/using-session-replay-in-post-mortems/identify-widespread-user-issue-1.png" alt="RUM を使用して、1 週間に発生したその種類のエラーの件数を特定する" style="width:100%;">}}

## Session Replay でユーザーの問題を確認する {#watch-the-user-issue-in-a-session-replay}
上記のクエリからセッションをクリックした後、Session Replay を視聴してこのエラーが実際に発生する様子を確認し、ユーザーがその前後でどのような操作を行ったかを観察できます: 

{{< img src="real_user_monitoring/guide/using-session-replay-in-post-mortems/watch-user-issue.png" alt="Session Replay でユーザーが経験した問題をレビューする" style="width:100%;">}}

## ノートブックに共有 {#share-to-a-notebook}
この問題を調査している他のチームメンバーがこのコンテキストを確認できるように、共有ボタンを使用して、この Session Replay をノートブックに共有できます: 

{{< img src="real_user_monitoring/guide/using-session-replay-in-post-mortems/share-to-notebook.png" alt="Session Replay ビデオを事後分析用ノートブックに保存して共有する" style="width:60%;">}}

Session Replay をノートブックに送信することで、コメントを追加したり、このインシデントの他のテレメトリーデータを分析したり、事後分析を記録したりできます。

**注**: 事後分析用ノートブックのテンプレートは [こちら][2] から入手できます。

## 事後分析の記録 {#documenting-the-post-mortem}
リプレイをノートブックに共有した後、調査の記録を開始できます。

{{< img src="real_user_monitoring/guide/using-session-replay-in-post-mortems/document-the-post-mortem.png" alt="Notebooks では、リプレイ内の動作に関するコンテキストを追加したり、適切なグラフを含めたり、コメントで関係者にタグ付けしたりできます。" style="width:100%;">}}

リプレイ内の動作に関するコンテキストを追加し、影響を受けたユーザーの総数など、問題を最もよく表す適切なグラフを取り込むことができます。

さらに、Notebooks にコメントを追加することで、確認が必要な関係者にタグ付けできます。この場合、修正がバックログに追加されたことを確認するため、この機能の担当プロダクトマネージャーにタグ付けしました。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.datadoghq.com/blog/analyze-user-experience-frustration-signals-with-rum/
[2]: https://app.datadoghq.com/notebook/template/7/postmortem-ir-xxxx-outage-name
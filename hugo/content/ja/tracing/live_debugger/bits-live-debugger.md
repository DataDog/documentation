---
aliases:
- /ja/tracing/live_debugger/debug-with-bits/
description: Bits Code を使用して、会話型インターフェースから Live Debugger セッションを作成および管理します。
further_reading:
- link: /bits_ai/bits_code/
  tag: ドキュメント
  text: Bits Code
- link: /tracing/live_debugger/
  tag: ドキュメント
  text: Live Debugger
- link: /tracing/live_debugger/sensitive-data-scrubbing/
  tag: ドキュメント
  text: 機密データスクラビング
- link: https://www.datadoghq.com/blog/live-debugger/
  tag: ブログ
  text: Datadog Live Debugger を使用して、再デプロイせずに本番環境のコードをデバッグ
- link: https://www.datadoghq.com/blog/debug-production-code-freeze/
  tag: ブログ
  text: Live Debugger を使用して、コードフリーズ中に本番環境をデバッグ
title: Bits Live Debugger
---
{{< callout url="https://www.datadoghq.com/product-preview/debug-with-bits/" >}}
Bits Live Debugger はプレビュー版です。アクセスをリクエストして、ウェイティングリストに登録します。
{{< /callout >}}

## 概要 {#overview}

Bits Live Debugger は、Live Debugger に会話型インターフェースを追加し、自然言語で実行中のサービスを調査できるようにします。調査したい内容を記述すると、Bits がログポイントを配置し、変数スナップショットを取得して、結果を解釈します。Bits が根本原因を特定した後、コードの修正案を提示できます。

すべてのデバッグアクティビティは [Live Debugger][1] を通じて実行されるため、同じ [権限][2]、レート制限、自動失効の動作、および [機密データスクラビング][3] が適用されます。

<div class="alert alert-info">
Bits Live Debugger は、基盤となるエージェントとして <a href="/bits_ai/bits_code/">Bits Code</a> を使用します。Bits Live Debugger のプレビューフェーズ中は、Live Debugger を通じてセッションを開始しても、Bits Code AI Credits は課金されません。
</div>

## 前提条件 {#prerequisites}

Bits Live Debugger を使用する前に: 

- [Live Debugger][1] を対象サービスに対して有効にする必要があります。詳細は [Live Debugger を有効にする][7] を参照してください。
- Live Debugger を使用するには、アカウントに必要な [権限][2] が付与されている必要があります。
- Bits デバッグセッション用に選択されたサービスと環境は、[ターゲットリダクションモード][8] に設定されています。手動で作成された Live Debugger セッションは、厳格リダクションモードとターゲットリダクションモードの両方で機能します。
- [Bits Code][5] が組織内で利用可能である必要があります。
- [ソースコード統合][6] が対象サービスに対して設定されている必要があります。

## 利用可能なアクション {#available-actions}

Bits は、デバッグセッション中に以下の Live Debugger アクションを実行できます。

| アクション | 説明 |
|--------|-------------|
| サービスの検出 | 特定の環境でデバッグ可能なサービスを検索し、検証します。|
| ログポイントの作成 | 実行中のサービスの特定のコード位置にログポイントを追加します。|
| セッションログポイントの一覧表示 | デバッグセッションでアクティブなログポイントを表示します。|
| ログポイントの無効化 | デバッグセッション内のすべてのログポイントを無効にします。|
| スナップショットデータの取得 | アクティブなログポイントから、キャプチャされた変数値と実行コンテキストを取得します。|

Bitsによって作成されたログポイントは、手動で作成されたログポイントと同じルールに従います。これらは読み取り専用で、非ブロッキングであり、設定された時間制限 (10 分から 2 日、デフォルト: 60 分) が経過すると自動的に期限切れになります。Bits は、アプリケーションの状態や制御フローを変更できません。

## デバッグセッションの開始 {#start-a-debugging-session}

1. Datadog の [Live Debugger][4] に移動します。
1. Bits Live Debugger のチャットボックスで、調査したい問題を説明します。プロンプトを送信する前に、ターゲットサービスと環境を選択します。

   その後、Bits が自動的に調査を進めます: 
   - Bits は接続されたソースコードリポジトリ内の関連するコードパスを分析し、仮説を立てるために追加の質問をする場合があります。
   - Bits は必要な特定のデータを取得するために、関連するコード位置に最大 5 つのログポイントを設定し、有効化します。
   - Bits はアクティブなログポイントからログと変数スナップショットを取得・分析し、仮説を検証して回答を作成します。

1. Bits からの回答を確認し、必要に応じてログポイントの詳細、取得されたデータ、提案されたコード修正を調査します。必要に応じてチャットで返信し、調査を継続します。
1. いつでもログポイントを無効にするには、Bits に依頼するか、個々のログポイントまたはセッションにある {{< ui >}}Disable{{< /ui >}} ボタンをクリックします。

**注記**: Bits は通常、必要なデータを取得するとすぐに、自身が作成したログポイントを無効にします。ログポイントは、設定された制限時間が経過すると自動的に期限切れになります。

## 動作と制限事項 {#behavior-and-limitations}

**マルチバージョン環境**: ターゲット環境に複数のコードバージョンがデプロイされている場合、ターゲットファイルがバージョン間で異なることがあります。その場合、Bitsはログポイントを配置する前に、ターゲットバージョンの確認を求めます。これにより、ログポイントが誤った行番号に配置されるのを防ぎます。

**言語サポート**: 一部の機能は言語によって異なります。例えば、条件式はすべてのランタイムでサポートされているわけではありません。要求された機能がターゲットサービスの言語で利用できない場合、Bitsは通知します。

**機密データ**: Bits は、ターゲットリダクションモードに設定されたサービスと環境の組み合わせに対してのみ、デバッグセッションを開始します。厳格リダクションモードはサポートされていません。[ターゲットリダクション][8] は、Bits デバッグセッションによって生成されたログに適用されます。リダクションモードを変更するには、**Live Debugger Redaction Write** 権限が必要です。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/tracing/live_debugger/
[2]: /ja/tracing/live_debugger/#permissions
[3]: /ja/tracing/live_debugger/sensitive-data-scrubbing/
[4]: https://app.datadoghq.com/debugging/
[5]: /ja/bits_ai/bits_code/
[6]: /ja/source_code/source-code-management/
[7]: /ja/tracing/live_debugger/#enable-live-debugger
[8]: /ja/tracing/live_debugger/sensitive-data-scrubbing/#mode-based-redaction
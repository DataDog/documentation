---
description: カスタム LLM-as-a-judge 評価器を実行するために使用できる LLM プロバイダーと、プロバイダーおよびモデルの選択方法。
further_reading:
- link: /llm_observability/investigate/evaluations/llm_as_a_judge_evaluations
  tag: ドキュメント
  text: カスタム LLM-as-a-judge 評価器について学ぶ
- link: /llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/connect_to_account
  tag: ドキュメント
  text: LLM プロバイダーアカウントを接続する
- link: /llm_observability/improve/playground
  tag: ドキュメント
  text: Playground でプロンプトをテストする
title: LLM プロバイダー
---
## 概要 {#overview}

[カスタム LLM-as-a-judge 評価器][1] は、Agent Observability に接続した LLM プロバイダーアカウントのモデル上で実行されます。Datadog はお客様の認証情報を使用してモデルを呼び出すため、評価トークンの料金はプロバイダーからお客様に請求されます。接続済みアカウントは、[Playground][2] でも利用できます。

## サポートされているプロバイダー {#supported-providers}

| プロバイダー        | 使用可能なモデル                                                                                   | 出力タイプ                    | 画像および音声 |
|-----------------|------------------------------------------------------------------------------------------------------|---------------------------------|------------------|
| OpenAI          | Chat Completions API をサポートするモデル                                                         | 構造化、キーワード検索 (音声用) | 画像、音声 |
| Azure OpenAI    | お客様の Azure OpenAI デプロイメント。モデルは構造化出力をサポートしている必要があります。                            | 構造化                      | いいえ               |
| Anthropic       | Claude モデル                                                                                        | 構造化、キーワード検索      | 画像           |
| Amazon Bedrock  | AWS アカウントで有効化されているモデル (モデル名または推論プロファイル ARN による)                           | 構造化、キーワード検索      | いいえ               |
| Vertex AI       | Google Cloud プロジェクトおよびロケーションで利用可能なモデル                                           | 構造化                      | いいえ               |
| Baseten         | Baseten Model APIs によって提供されるモデル。専用デプロイメントはサポートされていません。                       | 構造化、キーワード検索      | いいえ               |
| Fireworks AI    | API キーで呼び出し可能なすべてのモデル (ファインチューニングされたモデルを含む)                                         | 構造化、キーワード検索      | いいえ               |
| Together AI     | API キーで呼び出し可能なすべてのモデル (ファインチューニングされたモデルを含む)                                         | 構造化、キーワード検索      | いいえ               |
| カスタムプロバイダー | AI ゲートウェイやセルフホスト型のモデルサーバーなど、OpenAI API と互換性のあるエンドポイントによって提供されるモデル | 構造化、キーワード検索 | いいえ        |

すべてのプロバイダーは、JSON 出力の [後処理][3] もサポートしています。各出力タイプの詳細については、[評価出力を定義する][4] を参照します。各プロバイダーがサポートする画像モデルおよび音声モデルについては、[画像および音声評価器][5] を参照します。

アカウントを接続するには、[LLM プロバイダーアカウントを接続する][6] を参照します。

## プロバイダーを選択{#choose-a-provider}

- **開発元から直接モデルを使用する**: OpenAI または Anthropic を接続します。
- **アプリケーションが既に実行されているクラウドアカウントを使用する**: Azure OpenAI、Amazon Bedrock、または Vertex AI を接続して、そのモデル、リージョン、クォータを使用します。
- **オープンウェイトモデルまたはファインチューニングされたモデルを使用する**: Baseten、Fireworks AI、または Together AI を接続して、DeepSeek、Qwen、GLM、Llama などのモデルを使用します。Fireworks AI および Together AI は、ファインチューニングしたモデルも提供します。
- **独自のエンドポイントを使用する**: カスタムプロバイダーを接続して、AI ゲートウェイまたはホストしているモデルを通じて評価をルーティングします。カスタムプロバイダーは、API キー、または ID プロバイダーからの OAuth 2.0 アクセストークンを使用して認証できます。

## モデルを選択{#select-the-model}

[評価器を作成][7] する際は、{{< ui >}}Account{{< /ui >}} を選択してから、{{< ui >}}Model{{< /ui >}} を選択します。一部のプロバイダーでは、追加の入力が必要です。

- **Amazon Bedrock**: アカウントに設定されているリージョンを選択します。次に、モデル名を選択するか、推論プロファイルのARNを指定します。
- **Vertex AI**: プロジェクトとロケーションを選択します。ロケーションの選択肢の詳細については、[Google の Vertex AI のロケーションに関するドキュメント][8] を参照します。
- **Baseten、Fireworks AI、および Together AI**: プロバイダーのリストからモデルを選択します。ファインチューニングされたモデルなど、リストにないモデルの場合は、そのモデル ID を入力して {{< ui >}}Use model ID{{< /ui >}} を選択します。

## ジャッジモデルを選択するためのヒント {#tips-for-choosing-a-judge-model}

- **公開前にテストする**: モデルによって、指示や出力スキーマに従う精度が異なります。評価器を有効にする前に、[テストとプレビュー][9] を使用してサンプルスパンで評価器を実行します。
- **キーワード検索出力をフォールバックとして使用する**: モデルの応答が出力スキーマと一致しない場合は、サポートされていればキーワード検索出力に切り替えます。
- **オフライン実験でジャッジモデルを比較する**: [オフライン実験][10] で評価器を実行し、1 つのデータセットで 2 つのジャッジモデルを比較します。
- **推論を有効にする**: モデルが各結果に至った理由を確認し、ルーブリックを誤読しているジャッジモデルを見つけやすくします。

## HIPAA {#hipaa}

Baseten、Fireworks AI、および Together AI は、HIPAA (医療保険の相互運用性と説明責任に関する法律) が有効になっている組織では利用できません。その他のプロバイダーについては、HIPAA の対象となる場合、業務提携契約 (BAA) の対象となるアカウントにのみ接続してください。そのアカウントは、すべての HIPAA コンプライアンス要件を満たしている必要があります。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations
[2]: /ja/llm_observability/improve/playground
[3]: /ja/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/#post-processing
[4]: /ja/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/#define-the-evaluation-output
[5]: /ja/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/image_and_audio_evaluations
[6]: /ja/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/connect_to_account
[7]: /ja/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/#configure-the-prompt
[8]: https://docs.cloud.google.com/gemini-enterprise-agent-platform/resources/locations
[9]: /ja/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/#test-and-preview
[10]: /ja/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/#using-in-offline-experiments
---
description: Python アプリケーションでミドルウェアを使用して、AI Guard の評価をスキップ、タグ付け、またはログに記録します。
title: ミドルウェアによる評価の制御
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">AI Guard は次の環境では利用できません {{< region-param key="dd_site_name" >}} site.</div>
{{< /site-region >}}

AI Guard ミドルウェアを使用すると、Python コードで AI Guard が評価するリクエストを決め、各評価の前後に独自のロジックを実行できます。ミドルウェアを使用して、信頼できるトラフィックの評価をスキップしたり、評価にカスタムタグを追加したり、評価結果をログに記録したりできます。サービスの AI Guard ポリシーが、何を安全でないと判断するか、および AI Guard が安全でないリクエストをブロックするかどうかを決定します。

## サポートされている SDK バージョン {#supported-sdk-versions}

ミドルウェアは、自動または手動のインテグレーション、あるいは SDK を使用してインストルメント化された Python アプリケーションでサポートされています。ミドルウェアには `dd-trace-py` 4.17.0 以降が必要です。

Node.js、Java、Ruby 向けの Datadog SDK はミドルウェアをサポートしていません。

## ミドルウェアの登録 {#register-middleware}

アプリケーションの起動時にミドルウェアを登録すると、それ以降のすべての AI Guard 評価の前後でミドルウェアが実行されます。

ミドルウェアクラスは、登録された順序で実行されます。

ミドルウェアのエラーによってアプリケーションが停止することはありません。フックが例外を発生させた場合、SDK はその例外を無視し、デバッグレベルでログに記録します。`should_evaluate` が例外を発生させた場合、AI Guard はリクエストを評価します。

**始める前に**: アプリケーションで [AI Guard をセットアップ][1]します。

1. `AIGuardMiddleware` のサブクラスを作成し、以下のフックの 1 つ以上をオーバーライドします: 

   | フック | 実行タイミング | フックの用途 |
   | --- | --- | --- |
   | `should_evaluate(context)` | 評価が開始される前、AI Guardがスパンを作成する前に実行されます。| `False`を返すことで評価をスキップします。`None`を含むその他の戻り値は、評価を実行させます。|
   | `pre_evaluate(context)` | AI Guardスパン内、AI Guardへのリクエストの直前。| AI Guardスパンにタグを追加するか、`post_evaluate`で使用する値を保存します。|
   | `post_evaluate(context)` | 評価終了後、AI Guardがリクエストを許可、拒否、ブロックしたか、あるいはリクエストが失敗したかに関わらず、1回実行されます。| 結果をログに記録、カウント、またはタグ付けします。|

   各フックが`context`から読み取れる値については、[フック属性](#hook-attributes)セクションを参照してください。

1. アプリケーションの起動時に、`register_middleware`を使用してミドルウェアクラスのインスタンスを登録します。

   ```python
   from ddtrace.aiguard.middleware import AIGuardMiddleware, EvaluationDirection, register_middleware


   class InputOnly(AIGuardMiddleware):
       """Evaluate the messages sent to the model, not the model responses."""

       def should_evaluate(self, context):
           return context.request.direction is EvaluationDirection.INPUT


   register_middleware(InputOnly())
   ```

   LiteLLM Proxy を使用する場合は、プロキシの背後にあるエージェントではなく、プロキシプロセスにミドルウェアを登録します。プロキシがインポートできる専用の Python モジュール (プロキシの `PYTHONPATH` にあるモジュールなど) でミドルウェアを定義します。次に、AI Guardガードレールをインポートする`guardrails.py`ファイルからそのモジュールをインポートします。LiteLLM Proxyは`guardrails.py`を複数回読み込むことができますが、Pythonはモジュールを1回しかインポートしないため、ミドルウェアは1回だけ登録されます。

   ```python
   # aiguard_middleware.py, on the proxy's PYTHONPATH
   from ddtrace.aiguard.middleware import AIGuardMiddleware, register_middleware


   class InputOnly(AIGuardMiddleware):
       ...


   register_middleware(InputOnly())
   ```

   ```python
   # guardrails.py
   import aiguard_middleware  # noqa: F401
   from ddtrace.aiguard.integrations.litellm import DatadogAIGuardGuardrail

   __all__ = ["DatadogAIGuardGuardrail"]
   ```

登録されたミドルウェアの登録を解除することはできません。ミドルウェアを削除するには、コードから `register_middleware` の呼び出しを削除します。

## 信頼できるトラフィックの評価のスキップ {#skip-evaluations-for-trusted-traffic}

1 つのインテグレーションを経由する呼び出しや内部ルートへのリクエストなど、信頼できるトラフィックの評価をスキップします。

<div class="alert alert-warning">スキップされたリクエストは評価なしでモデルに送信され、AI Guardスパンにはスキップされたリクエストは記録されません。信頼できるリクエストのみをスキップしてください。</div>

**始める前に**: `dd-trace-py` 4.17.0 以降を使用する Python アプリケーションで [ミドルウェアを登録](#register-middleware)します。

1. リクエストをスキップするには、ミドルウェアクラスで`should_evaluate`をオーバーライドし、スキップする各リクエストに対して`False`を、その他のすべてのリクエストに対して`True`を返すようにメソッドを設定します。

   [フック属性](#hook-attributes)セクションの値 (インテグレーションを示す `context.request.integration` や `context.local_root_span` の HTTP ルートなど) を使用して、各リクエストを識別できます。

ミドルウェアクラスがリクエストをスキップした後は: 

- SDK の呼び出しでは、理由が `skipped by middleware` で、攻撃カテゴリや Sensitive Data Scanner の検出結果を含まず、元のメッセージを含む `ALLOW` アクションが返されます。スキップされたリクエストはAI Guardに到達しないため、機密データのマスキングは適用されません。`result.messages`をモデルに転送すると、モデルはマスキングされていないメッセージを受け取ります。
- 後で登録されたミドルウェアクラスは、リクエストをチェックしません。
- `post_evaluate` フックは、そのリクエストに対して実行されません。

どのリクエストがスキップされるかを確認するには、[ミドルウェアの検証](#verify-middleware)セクションを参照してください。

例えば、このミドルウェアクラスは LangChain インテグレーション経由の呼び出しと `/internal/summarize` ルートへのリクエストをスキップします: 

```python
from ddtrace.aiguard.middleware import AIGuardMiddleware, register_middleware


class SkipInternalTraffic(AIGuardMiddleware):
    def should_evaluate(self, context):
        # Skip calls made through the LangChain integration.
        if context.request.integration == "langchain":
            return False
        # Skip requests served by an internal route.
        root = context.local_root_span
        if root is not None and root.get_tag("http.route") == "/internal/summarize":
            return False
        return True


register_middleware(SkipInternalTraffic())
```

## 評価のタグ付けとログ記録{#tag-and-log-evaluations}

インテグレーションからの評価には SDK 呼び出しと同じカスタムタグを付け、失敗した評価や AI Guard が許可しなかった評価の記録を保持します。

<div class="alert alert-info">SDKは、ミドルウェアがAI Guardスパンに設定したタグをフィルタリングしません。キーは設定せず <code>ai_guard</code> また、次の <code>ai_guard.</code> プレフィックスが付いたキーも設定しないでください。これらのキーを使用すると、Datadog で評価が誤って報告されます。</div>

**始める前に**: `dd-trace-py` 4.17.0 以降を使用する Python アプリケーションで [ミドルウェアを登録](#register-middleware)します。

1. ミドルウェアクラスで、これらのフックのいずれか、または両方をオーバーライドします。

   - **評価にタグを付けるには**、`pre_evaluate`をオーバーライドし、`context.ai_guard_span`にタグを設定します。タグ値がアプリケーションリクエストから取得される場合は、`context.local_root_span`から値を読み取ります。
   - **評価結果をログに記録するには**、`post_evaluate`をオーバーライドし、`context.result`を読み取ります。リクエストが失敗した場合、`context.result`は`None`となり、`context.error`に例外が保持されます。

カスタムタグで評価を検索するには、[カスタムタグによる評価の検索][2]を参照してください。

例えば、このミドルウェアクラスはテナントタグをアプリケーションのリクエストスパンから AI Guard スパンにコピーし、失敗した評価や AI Guard が許可しなかった評価をすべてログに記録します: 

```python
import logging

from ddtrace.aiguard.middleware import AIGuardMiddleware, register_middleware

log = logging.getLogger(__name__)


class TenantTagging(AIGuardMiddleware):
    def pre_evaluate(self, context):
        root = context.local_root_span
        tenant = root.get_tag("tenant") if root is not None else None
        if tenant:
            context.ai_guard_span.set_tag("tenant", tenant)

    def post_evaluate(self, context):
        if context.result is None:
            log.warning("AI Guard evaluation failed: %s", context.error)
        elif context.result["action"] != "ALLOW":
            log.info(
                "AI Guard %s on %s %s: %s",
                context.result["action"],
                context.request.integration,
                context.request.target.value,
                context.result["reason"],
            )


register_middleware(TenantTagging())
```

## ミドルウェアの検証{#verify-middleware}

ミドルウェアを検証して、AI Guardが期待通りのリクエストを評価し、信頼できるリクエストのみをスキップしていることを確認します。スキップされたリクエストはAI Guardスパンを作成しないため、標準的なセットアップ検証ではスキップされたリクエストは表示されません。

**始める前に**: 自動または手動のインテグレーションからのスキップを検証するには、メソッドが `False` を返す直前に `should_evaluate` で各スキップをログに記録するか、カウントします。統合は評価をコードに返さないため、独自のログまたはカウンターがスキップの唯一の記録となります。

1. ミドルウェアがスキップしないリクエストを送信し、[セットアップの検証][3]で説明されているように、AI Guardスパンが表示されることを確認します。

   ミドルウェアがタグを設定する場合、そのタグはAI Guardスパンに表示されます。

1. ミドルウェアがスキップするリクエストを送信し、スキップされたことを確認します: 

   - **SDK 呼び出しの場合**、evaluate メソッドが理由 `skipped by middleware` とともにアクション `ALLOW` を返すことを確認します。
   - **自動統合および手動統合の場合**、`should_evaluate`内のログまたはカウンターがスキップを記録していることを確認します。

## フック属性{#hook-attributes}

フック属性は、リクエストの送信元、リクエストの内容、および AI Guard がリクエストをどのように評価したかを記述するため、ミドルウェアは各リクエストに対して何を行うかを決定できます。1 回の評価のすべてのフックは、同じ `AIGuardContext` オブジェクトを共有します。

| 属性| 説明| 利用可能な場所|
| --- | --- | --- |
| `request.source` | `"sdk"` (SDK 呼び出しの場合)。`"auto"` (自動統合または手動統合の場合)。| すべてのフック|
| `request.integration` | 評価をトリガーした統合: `"openai"`、`"anthropic"`、`"langchain"`、`"strands"`、または `"litellm"`。`"none"` (SDK 呼び出しの場合)。| すべてのフック|
最後のメッセージがアシスタントからのものである場合は | `request.direction` | `EvaluationDirection.OUTPUT`、それ以外の場合は `EvaluationDirection.INPUT`。| すべてのフック|
ツール呼び出しまたはツールの結果の場合は | `request.target` | `EvaluationTarget.TOOL`、それ以外の場合は `EvaluationTarget.PROMPT`。| すべてのフック|
| `request.messages` | 評価対象のメッセージの順序付きリスト。リストを変更しないでください。| すべてのフック|
| `local_root_span` | HTTP リクエストスパンなど、アプリケーショントレースのローカルルートスパン、または `None`。| すべてのフック|
| `ai_guard_span` | AI Guard スパン。`should_evaluate` では `None` (スパンがまだ存在しないため)。| `pre_evaluate`、`post_evaluate` |
| `result` | リクエストがブロックされた場合を含め、AI Guard が返した評価。リクエストが失敗した場合は `None`。結果を変更しないでください。結果を変更しても、SDK 呼び出しがコードに返す評価だけが変わり、AI Guard がリクエストをブロックするかどうかは変わりません。| `post_evaluate` |
| `error` | evaluate メソッドが送出しようとしている例外: リクエストがブロックされた場合は `AIGuardAbortError`、リクエストが失敗した場合は `AIGuardClientError`。それ以外の場合は `None`。| `post_evaluate` |
| `state` | 1 つの評価のフック間で値を共有するための辞書。| すべてのフック|

[1]: /ja/security/ai_guard/setup/
[2]: /ja/security/ai_guard/setup/sdk/?prog_lang=python#find-evaluations-by-custom-tag
[3]: /ja/security/ai_guard/setup/#verify
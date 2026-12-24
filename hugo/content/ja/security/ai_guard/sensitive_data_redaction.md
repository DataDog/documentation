---
aliases:
- /ja/security/ai_guard/setup/sensitive_data_redaction/
description: AI Guard が評価するメッセージがモデルに到達する前に、そのメッセージから個人情報や機密情報をマスキングします。
further_reading:
- link: /security/ai_guard/setup/
  tag: ドキュメント
  text: AI Guard のセットアップ
- link: /security/ai_guard/setup/sdk/
  tag: ドキュメント
  text: AI Guard SDK
- link: /security/sensitive_data_scanner/scanning_rules/
  tag: ドキュメント
  text: 機密データスキャンルール
title: 機密データのマスキング
---
{{< site-region region="gov,gov2" >}}<div class="alert alert-danger">AI Guard は次の環境では利用できません {{< region-param key="dd_site_name" >}} site.</div>
{{< /site-region >}}

AI Guard は Sensitive Data Scanner を使用して、AI Guard が評価するメッセージ内の個人識別情報(PII)、認証情報、機密情報などの機密データを特定します。一致したデータは、モデルに送信される前に、ハッシュ化、カスタムテキストへの置換、または部分的なマスキングを行うことができます。各一致箇所をラベルまたは `****` に置き換えるには、[**Redact**](マスキング) アクションを使用し、置換テキストとして値を入力します。

<div class="alert alert-warning">機密データのマスキングは、SDK を直接呼び出す場合と HTTP API を使用する場合にのみ機能します。OpenAI や Anthropic などの自動統合では、Sensitive Data Scanner の検出結果は報告されますが、アプリケーションがモデルに送信するメッセージはマスキングされません。手動統合では、機密データのスキャンはサポートされていません。機密データをマスキングするには、SDK を直接呼び出すか HTTP API を使用し、マスキング後のコンテンツをモデルに送信します。<a href="/security/ai_guard/setup/sdk/">AI Guard SDK</a> および <a href="/security/ai_guard/setup/http_api/">HTTP API</a> を参照してください。</div>

## サポートされている SDK バージョン {#supported-sdk-versions}

| 言語   | 最小バージョン     |
|------------|---------------------|
| Python     | dd-trace-py 4.14.0  |
| JavaScript | dd-trace-js 6.13.0  |
| Java       | dd-trace-java 1.67.0 |
| Ruby       | dd-trace-rb 2.44.0  |

## セットアップ {#setup}

機密データのマスキングを有効にするには、AI Guard のマスキングルールを設定し、サービスに対して機密データスキャンを有効にして、AI Guard から返された置換内容を適用します。

### 1. マスキングルールの設定 {#1-configure-redaction-rules}

AI Guard の機密データスキャナールールは、組織レベルで設定されます。AI Guard がどのデータをマスキングし、どのように置き換えるかを選択するには: 

1. {{< ui >}}Security{{< /ui >}} > {{< ui >}}Sensitive Data Scanner{{< /ui >}} > {{< ui >}}Configuration{{< /ui >}} > [{{< ui >}}AI Guard{{< /ui >}}][1] に移動します。
1. AI Guard スキャングループを作成または編集し、検出したい機密データのルールを有効にします。

{{< img src="security/ai_guard/ai_guard_sds_configuration.png" alt="[Sensitive Data Scanner](機密データスキャナー) の設定ページにある [AI Guard] タブ" style="width:100%;" >}}

{{< ui >}}Action on Match{{< /ui >}} の下で、ルールが機密データと一致したときに何を行うかを選択します: 

{{< img src="security/ai_guard/ai_guard_action_on_match_options.png" alt="Sensitive Data Scanner の [Action on Match](一致時のアクション) のオプション: [Hash](ハッシュ化)、[Redact]、[Partially Redact](部分的に伏せる)、[Mask](マスク)、[No Action](アクションなし)" style="width:100%;" >}}

[- **Hash**]: 一致した値全体をハッシュ化されたトークンに恒久的に置き換えます。
[- **Redact**]: 一致した値全体を、指定した置換テキストに恒久的に置き換えます。
[- **Partially Redact**]: 一致した値の一部のみを恒久的に隠します。
[- **Mask**]: Datadog 内で一致した値を隠しますが、基になる値は保持されるため、権限を持つユーザーはそれを表示できます。
[- **No Action**]: 一致した値を変更せずにそのままにします。

モデルに送信される前に機密データを指定した値に置き換えるには、[**Redact**] を選択し、`[sensitive_data]` や `****` などの置換テキストを入力します。

{{< img src="security/ai_guard/ai_guard_redact_replacement_text.png" alt="[Redact] アクションが選択され、カスタム置換テキスト欄が表示されている状態" style="width:100%;" >}}

タグは検出結果を分類しますが、一致したコンテンツは変更しません。

<div class="alert alert-info">この設定は組織全体に適用されます。ルールは、機密データスキャンが有効になっているサービスにのみ適用されます。</div>

### 2. サービスに対して機密データスキャンを有効にする {#2-enable-sensitive-data-scanning-for-a-service}

AI Guard の機密データスキャナールールを有効にするだけでは不十分です。ルールを有効にした後、保護対象の AI Guard サービスでも機密データスキャンを有効にする必要があります。

1. {{< ui >}}Security{{< /ui >}} > {{< ui >}}AI Guard{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > [{{< ui >}}Services{{< /ui >}}][2] に移動します。
1. デフォルトのポリシー、または保護対象のサービスと環境のポリシーを編集します。
1. {{< ui >}}Sensitive data scanning{{< /ui >}}で、以下のいずれかのオプションを選択し、ポリシーを保存します。
   - {{< ui >}}Disabled{{< /ui >}}: AI Guard はリクエスト内の機密データをスキャンしません。
   - {{< ui >}}Scanning{{< /ui >}}: AI Guard はリクエスト内の機密データをスキャンし、検出結果を AI Guard スパンに報告しますが、メッセージは変更せずに返します。
   - {{< ui >}}Scanning and redacting{{< /ui >}}: AI Guard はリクエスト内の機密データをスキャンし、各ルールに設定されたアクションに従って一致箇所をマスキングします。

{{< img src="security/ai_guard/ai_guard_sensitive_data_scanning.png" alt="機密データスキャンの [Disabled](無効)、[Scanning](スキャン)、[Scanning and redacting](スキャンとマスキング) オプションが設定された AI Guard サービスポリシー" style="width:100%;" >}}

サービスポリシーは、そのサービスの Sensitive Data Scanner 設定全体を有効または無効にします。検出してマスキングするデータは、[Sensitive Data Scanner の AI Guard 設定ページ][1]で設定します。

{{< ui >}}Scanning and redacting{{< /ui >}} が有効な場合、AI Guard は評価対象の会話の最後のメッセージをマスキングします。

<div class="alert alert-info">会話のコンテキストは段階的に構築されるため、AI Guard は会話履歴を再スキャンしません。アプリケーション内のメッセージをマスキング済みのものに置き換えることは、SDK 実装側の責任です。<a href="/security/ai_guard/setup/sdk/">AI Guard SDK</a> を参照してください。</div>

### 3. SDK を使用してマスキング後の値への置換を適用する {#3-apply-redaction-replacements-with-the-sdk}

SDK がメッセージを評価する際、評価レスポンスには、設定されたルールによって変更される各値について、完全にマスキングされた置換後の値とそのパスが含まれます。SDK はこれらの置き換えを評価済み会話のコピーに適用し、評価結果とともに返します。その会話をモデルに転送し、アプリケーションの状態に保持することで、機密データがアプリケーションから流出したり、次のターンで再導入されたりしないようにします。

AI Guard は各評価呼び出しにおいて最後のメッセージのみをスキャンし、それ以前のメッセージをコンテキストとして使用します。これには、評価対象の最後のメッセージである場合のユーザープロンプト、アシスタントの応答、ツール呼び出しの引数、またはツール呼び出しの結果が含まれます。会話内の以前のメッセージは再スキャンされないため、結果には、最後のメッセージのみがマスキングされた状態で、渡された会話全体が含まれます。置換を適用しても、アプリケーションが所有するメッセージオブジェクトは変更されません。

マスキングされた会話の読み取り方法は、SDK の言語によって異なります。

{{< tabs >}}
{{% tab "Python" %}}
<div class="alert alert-info">機密データのマスキングには、dd-trace-py v4.14.0 以降が必要です。</div>

サービスに対して機密データのスキャンとマスキングが有効になっている場合、評価結果には、最後のメッセージ内の機密データが置換された状態で、渡された会話全体が含まれます。`messages` キーから読み取ります。

from ddtrace.aiguard import Message, new_ai_guard_client

client = new_ai_guard_client()

messages = [
    Message(role="system", content="You are an AI Assistant"),
    Message(role="user", content="My SSN is 123-45-6789"),
]

result = client.evaluate(messages=messages)

# 最後のメッセージ内の機密データが置換された、完全な会話 {#the-full-conversation-with-the-sensitive-data-in-the-last-message-replaced}
redacted_messages = result.messages

```

The `evaluate` method never modifies the messages you pass to it. When a replacement applies, it returns a redacted copy of the conversation; otherwise, it returns the same list object.

To inspect what Sensitive Data Scanner matched, read the `sds` key. Each finding reports the rule that matched, its category, and the location of the match in the messages you sent:

```py
for finding in result.sds:
    print(finding["rule_display_name"])  # for example, Social Security Number
    print(finding["rule_tag"])           # for example, social_security_number
    print(finding["category"])           # for example, pii
    print(finding["location"]["path"])   # for example, messages[1].content
```

各検出結果には `matched_text` も含まれ、`location.path` にある値の中で一致した箇所を示す `start_index` と `end_index_exclusive` のオフセットも含まれます。`matched_text` には機密データが含まれる可能性があるため、ログに記録しないでください。

AI Guard は以前のターンのメッセージを再スキャンしないため、モデルに送信する前、および次のターンを構築する前に、アプリケーション内の会話を機密データを置換した会話に置き換えます: 

```py
messages = [
    Message(role="system", content="You are an AI Assistant"),
    Message(role="user", content="My SSN is 123-45-6789"),
]

result = client.evaluate(messages=messages)

# Replace the conversation with its redacted version, so the sensitive data
# neither reaches the model nor is carried into the next evaluation
messages = result.messages

answer = call_model(messages)
messages.append(Message(role="assistant", content=answer))
```

ブロッキングパスでは、`DENY` の決定により `AIGuardAbortError` が発生しますが、これにはメッセージが含まれません。その場合、機密データを置換した会話はAI Guardスパン上でのみ報告されます。
{{% /tab %}}
{{% tab "Node.js" %}}
<div class="alert alert-info">機密データの置換には、dd-trace-js v6.13.0 以降が必要です。</div>

サービスに対して機密データのスキャンと置換が有効になっている場合、評価結果には、最後のメッセージ内の機密データが置換された状態で、渡された完全な会話が含まれます。`messages` から読み取ります: 

```javascript
import tracer from 'dd-trace';

const messages = [
  { role: 'system', content: 'You are an AI Assistant' },
  { role: 'user', content: 'My SSN is 123-45-6789' }
]

const result = await tracer.aiguard.evaluate(messages)

// The full conversation, with the sensitive data in the last message replaced
const redactedMessages = result.messages
```

`evaluate` メソッドは会話のコピーに置換を適用するため、元のメッセージオブジェクトは変更されません。

Sensitive Data Scanner が検出した内容を確認するには、`sds` を読み取ります。各検出結果には、一致したルール、そのカテゴリ、および送信したメッセージ内での一致箇所が報告されます: 

```javascript
for (const finding of result.sds) {
  console.log(finding.rule_display_name) // for example, Social Security Number
  console.log(finding.rule_tag)          // for example, social_security_number
  console.log(finding.category)          // for example, pii
  console.log(finding.location.path)     // for example, messages[1].content
}
```

各検出結果には、`matched_text` に加え、`location.path` にある値の中で一致した箇所の `start_index` と `end_index_exclusive` のオフセットも含まれます。`matched_text` には機密データが含まれる可能性があるため、ログに記録しないでください。

AI Guard は以前のターンのメッセージを再スキャンしないため、モデルに送信する前、および次のターンを構築する前に、アプリケーション内の会話を機密データを置換した会話に置き換えます: 

```javascript
import tracer from 'dd-trace';

let messages = [
  { role: 'system', content: 'You are an AI Assistant' },
  { role: 'user', content: 'My SSN is 123-45-6789' }
]

const result = await tracer.aiguard.evaluate(messages)

// Replace the conversation with its redacted version, so the sensitive data
// neither reaches the model nor is carried into the next evaluation
messages = result.messages

const answer = await callModel(messages)
messages.push({ role: 'assistant', content: answer })
```

ブロッキングが有効な場合、`DENY` の判定によって、メッセージを含まない `AIGuardAbortError` で Promise が拒否されます。その場合、AI Guard は機密データを置換した会話を AI Guard スパン上でのみ報告します。
{{% /tab %}}
{{% tab "Java" %}}
<div class="alert alert-info">機密データの置換には、dd-trace-java v1.67.0 以降が必要です。</div>

サービスで機密データのスキャンと置換が有効になっている場合、評価結果には、最後のメッセージ内の機密データを置換した、渡された会話全体が含まれます。`getMessages()` で読み取ります: 

```java
import datadog.trace.api.aiguard.AIGuard;

final List<AIGuard.Message> messages = Arrays.asList(
    AIGuard.Message.message("system", "You are an AI Assistant"),
    AIGuard.Message.message("user", "My SSN is 123-45-6789")
);

final AIGuard.Evaluation evaluation = AIGuard.evaluate(messages);

// The full conversation, with the sensitive data in the last message replaced
final List<AIGuard.Message> redactedMessages = evaluation.getMessages();
```

`evaluate` メソッドは会話のコピーに置換を適用するため、リストもメッセージオブジェクトも変更されません。置換が適用されない場合、渡されたリストがそのまま返されます。

Sensitive Data Scanner が検出した内容を確認するには、`getSds()` を使用します。各検出結果には、一致したルール、そのカテゴリ、および送信したメッセージ内での一致箇所が報告されます: 

```java
for (final Object entry : evaluation.getSds()) {
    final Map<String, Object> finding = (Map<String, Object>) entry;
    final Map<String, Object> location = (Map<String, Object>) finding.get("location");

    System.out.println(finding.get("rule_display_name")); // for example, Social Security Number
    System.out.println(finding.get("rule_tag"));          // for example, social_security_number
    System.out.println(finding.get("category"));          // for example, pii
    System.out.println(location.get("path"));             // for example, messages[1].content
}
```

各検出結果には、`matched_text` に加え、`location.path` にある値の中で一致した箇所の `start_index` と `end_index_exclusive` のオフセットも含まれます。`matched_text` には機密データが含まれる可能性があるため、ログに記録しないでください。

AI Guard は以前のターンのメッセージを再スキャンしないため、モデルに送信する前、および次のターンを構築する前に、アプリケーション内の会話を機密データを置換した会話に置き換えます: 

```java
import datadog.trace.api.aiguard.AIGuard;

List<AIGuard.Message> messages = new ArrayList<>(Arrays.asList(
    AIGuard.Message.message("system", "You are an AI Assistant"),
    AIGuard.Message.message("user", "My SSN is 123-45-6789")
));

final AIGuard.Evaluation evaluation = AIGuard.evaluate(messages);

// Replace the conversation with its redacted version, so the sensitive data
// neither reaches the model nor is carried into the next evaluation
messages = new ArrayList<>(evaluation.getMessages());

final String answer = callModel(messages);
messages.add(AIGuard.Message.message("assistant", answer));
```

ブロッキングが有効な場合、`DENY` の判定によって `AIGuard.AIGuardAbortError` がスローされますが、この例外にはメッセージが含まれません。その場合、AI Guard は機密データを置換した会話を AI Guard スパン上でのみ報告します。
{{% /tab %}}
{{% tab "Ruby" %}}
<div class="alert alert-info">機密データの置換には、dd-trace-rb v2.44.0 以降が必要です。</div>

サービスで機密データのスキャンと置換が有効になっている場合、評価結果には、最後のメッセージ内の機密データを置換した、渡された会話全体が含まれます。`messages` で読み取ります: 

```ruby
result = Datadog::AIGuard.evaluate(
  Datadog::AIGuard.message(role: :system, content: "You are an AI Assistant"),
  Datadog::AIGuard.message(role: :user, content: "My SSN is 123-45-6789")
)

# The full conversation, with the sensitive data in the last message replaced
redacted_messages = result.messages
```

Sensitive Data Scanner が検出した内容を確認するには、`sds_findings` を読み取ります。各検出結果には、一致したルール、そのカテゴリ、および送信したメッセージ内での一致箇所が報告されます。`redaction_replacements` フィールドには、AI Guard が適用した各置換が、その `path` および `replacement` とともにリストされます。検出結果には機密データが含まれる可能性があるため、ログに記録しないでください。

AI Guard は以前のターンのメッセージを再スキャンしないため、モデルに送信する前、および次のターンを構築する前に、アプリケーション内の会話を機密データを置換した会話に置き換えます: 

```ruby
messages = [
  Datadog::AIGuard.message(role: :system, content: "You are an AI Assistant"),
  Datadog::AIGuard.message(role: :user, content: "My SSN is 123-45-6789")
]

result = Datadog::AIGuard.evaluate(*messages)

# Replace the conversation with its redacted version, so the sensitive data
# neither reaches the model nor is carried into the next evaluation
messages = result.messages.dup

answer = call_model(messages)
messages << Datadog::AIGuard.message(role: :assistant, content: answer)
```

ブロッキングが有効な場合、`DENY` の判定によって `Datadog::AIGuard::AIGuardAbortError` が発生しますが、この例外にはメッセージが含まれません。その場合、AI Guard は機密データを置換した会話を AI Guard スパン上でのみ報告します。
{{% /tab %}}
{{< /tabs >}}

検出と報告を維持したままトレーサーでの置換を無効にするには、アプリケーション環境で `DD_AI_GUARD_REDACTION_ENABLED=false` を設定します。評価は引き続き実行され、検出結果も報告されますが、SDK はメッセージを変更せずに返します。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/sensitive-data-scanner/configuration/ai-guard
[2]: https://app.datadoghq.com/security/ai-guard/settings/services
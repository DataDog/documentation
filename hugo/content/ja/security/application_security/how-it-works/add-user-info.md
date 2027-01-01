---
aliases:
- /ja/security_platform/application_security/add-user-info
- /ja/security/application_security/add-user-info
- /ja/security/application_security/threats/add-user-info/
further_reading:
- link: https://www.datadoghq.com/blog/app-api-protection-python-lambda-monitoring/
  tag: ブログ
  text: Datadog AAP を使用して Python Lambda 関数のランタイム脅威を検知する
title: ユーザーモニタリングと保護
---
## 概要 {#overview}

サービスをインスツルメントし、ユーザーアクティビティを追跡して、悪意のある攻撃者を検知・ブロックします。

[トレースに認証済みユーザー情報を追加し](#adding-authenticated-user-information-to-traces-and-enabling-user-blocking-capability)、認証が必要な攻撃対象領域を狙う悪意のある攻撃者を特定してブロックします。これを行うには、実行中の APM(アプリケーションパフォーマンスモニタリング)トレースにユーザー ID タグを設定し、AAP が認証済みの攻撃者をブロックするために必要なインスツルメンテーションを提供します。これにより、AAP は攻撃やビジネスロジックイベントをユーザーに関連付けることができます。

[ユーザーのログインとアクティビティを追跡し](#adding-business-logic-information-login-success-login-failure-any-business-logic-to-traces)、すぐに使える検知ルールでアカウント乗っ取りやビジネスロジックの悪用を検知し、最終的に攻撃者をブロックします。

すぐに使える検知ルールが用意されているカスタムユーザーアクティビティは以下の通りです。

| 組み込みイベント名   | 必要なメタデータ                                    | 関連ルール                                                                                                                                                                                                       |
|------------------------|------------------------------------------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `activity.sensitive`   | `{ "name": "coupon_use", "required_role": "user" }`  | [IPからのレート制限されたアクティビティ][4]<br>[権限のないアクティビティを検知][5] |
| `users.login.success`  | ユーザー ID は必須で、オプションのメタデータを追加できます | [クレデンシャルスタッフィング攻撃][6]<br>[ブルートフォース攻撃][12]<br>[分散型クレデンシャルスタッフィング][13]               |
| `users.login.failure`  | ユーザー ID と `usr.exists` は必須で、オプションのメタデータを追加できます | [クレデンシャルスタッフィング攻撃][6]<br>[ブルートフォース攻撃][12]<br>[分散型クレデンシャルスタッフィング][13]  |
| `users.signup`         | `{ "usr.id": "12345" }`                              | [IPからの過度なアカウント作成][7]                                                                                                    |
| `users.delete`         | `{ "usr.id": "12345" }`                              | [IPからの過度なアカウント削除][8]                                                                                           |
| `users.password_reset` | `{ "usr.id": "12345", "usr.login": "user@email.com", "exists": true }` | [パスワードリセットのブルートフォース試行][9]                                                                                                         |
| `payment.failure`      | なし                                                 | [IPからの過度な決済失敗][10]                                                                                                        |

## トレースへの認証済みユーザー情報の追加とユーザーブロック機能の有効化 {#adding-authenticated-user-information-to-traces-and-enabling-user-blocking-capability}

<div class="alert alert-info">
<strong>ユーザーアクティビティの自動検知: </strong>Datadog SDK は、ユーザーアクティビティイベントを自動的に検知して報告しようとします。詳細については、<a href="/security/application_security/how-it-works/add-user-info/?tab=set_user#disabling-automatic-user-activity-event-tracking">自動ユーザーアクティビティイベント追跡の無効化</a>を参照してください。
</div>

[ルートスパンにカスタムタグを追加][3]するか、以下に説明するインスツルメンテーション関数を使用できます。

{{< programming-lang-wrapper langs="java,dotnet,go,ruby,php,nodejs,python" >}}

{{< programming-lang lang="java" >}}

dd-trace-java v1.48.0 以降、Java トレーサーは `User.setUser()` メソッドを提供しており、これを使用して認証済みリクエストを監視およびブロックできます。これが推奨される API です。

`User.setUser()`ユーザー ID とメタデータをローカルルートスパンに追加し、自動的にユーザーブロックを実行します。ユーザーがブロックされた場合、呼び出しはブロックレスポンスをコミットし、`BlockingException` をスローします。アプリケーションコード内でこの例外をキャッチしないでください。

**注**: 
- Datadog Java トレーサーと `dd-trace-api` 依存関係の両方が v1.48.0 以降である必要があります。[アプリケーションに必要な依存関係][1]を追加したことを確認します。
- メタデータキーは `usr.<key>` として報告されます。`usr.` プレフィックスを付けずにキーを渡します(例: `usr.email` ではなく `email`)。
- リクエストの処理中、レスポンスが書き込まれる前に `User.setUser()` を呼び出します。
- ユーザーブロックには、AAP が有効になっている必要があります。

以下の例は、ユーザー ID とメタデータを追加し、ユーザーブロック機能を有効にする方法を示しています。

```java
import datadog.appsec.api.user.User;
import java.util.HashMap;
import java.util.Map;

Map<String, String> metadata = new HashMap<>();
// Optional user monitoring tags
metadata.put("name", "Jean Example");
metadata.put("email", "jean.example@example.com");
metadata.put("session_id", "987654321");
metadata.put("role", "admin");
metadata.put("scope", "read:message, write:files");

// Blocking is performed internally through the setUser call
User.setUser("d131dd02c56eec4", metadata);
```

{{% collapse-content title="以前のバージョン(v1.48.0 より前)" level="h3" expanded="false" id="java-user-info-legacy" %}}

v1.48.0 より前の dd-trace-java バージョンでは、ユーザー監視タグをローカルルートスパンに追加し、ブロック API を明示的に呼び出します。ユーザー監視タグはルートスパンに適用され、`usr` というプレフィックスで始まり、その後にフィールド名が続きます。

```java
import io.opentracing.Span;
import io.opentracing.util.GlobalTracer;
import datadog.appsec.api.blocking.Blocking;
import datadog.trace.api.interceptor.MutableSpan;

// Get the active span
final Span span = GlobalTracer.get().activeSpan();
if ((span instanceof MutableSpan)) {
   MutableSpan localRootSpan = ((MutableSpan) span).getLocalRootSpan();
   // Setting the mandatory user id tag
   localRootSpan.setTag("usr.id", "d131dd02c56eec4");
   // Setting optional user monitoring tags
   localRootSpan.setTag("usr.name", "Jean Example");
   localRootSpan.setTag("usr.email", "jean.example@example.com");
   localRootSpan.setTag("usr.session_id", "987654321");
   localRootSpan.setTag("usr.role", "admin");
   localRootSpan.setTag("usr.scope", "read:message, write:files");
}

Blocking
    .forUser("d131dd02c56eec4")
    .blockIfMatch();
```

{{% /collapse-content %}}

[1]: /ja/tracing/trace_collection/custom_instrumentation/opentracing/java#setup
{{< /programming-lang >}}

{{< programming-lang lang="dotnet" >}}

.NET トレーサーパッケージは `SetUser()` 関数を提供しており、これを使用してトレースにユーザー情報を追加することで、認証済みリクエストを監視できます。

以下の例は、関連するユーザー監視タグを追加し、ユーザーブロック機能を有効にする方法を示しています。

```csharp

using Datadog.Trace;

// ...

    var userDetails = new UserDetails()
    {
        // the systems internal identifier for the users
        Id = "d41452f2-483d-4082-8728-171a3570e930",
        // the email address of the user
        Email = "test@adventure-works.com",
        // the user's name, as displayed by the system
        Name = "Jane Doh",
        // the user's session id
        SessionId = "d0632156-132b-4baa-95b2-a492c5f9cb16",
        // the role the user is making the request under
        Role = "standard",
    };
    Tracer.Instance.ActiveScope?.Span.SetUser(userDetails);
```

詳細やオプションについては、[.NET トレーサーのドキュメント][1]を参照します。

[1]: https://github.com/DataDog/dd-trace-dotnet/tree/master/docs/Datadog.Trace#user-identification

{{< /programming-lang >}}

{{< programming-lang lang="go" >}}

Go トレーサーパッケージは `SetUser()` 関数を提供しており、これを使用してトレースにユーザー情報を追加することで、認証済みリクエストを監視できます。その他のオプションについては、[Go トレーサーのドキュメント][2](または [v1 ドキュメント][1])を参照します。

この例では、現在のトレーサースパンを取得し、それを使用してユーザー監視タグを設定し、ユーザーブロック機能を有効にする方法を示します。{{% tracing-go-v2 %}}

```go
import (
  "github.com/DataDog/dd-trace-go/v2/appsec"
)

func handler(w http.ResponseWriter, r *http.Request) {
  if appsec.SetUser(r.Context(), "my-uid") != nil {
    // The user must be blocked by aborting the request handler asap.
    // The blocking response is automatically handled and sent by the appsec middleware.
    return
  }
}
```

[1]: https://pkg.go.dev/gopkg.in/DataDog/dd-trace-go.v1/ddtrace/tracer#SetUser
[2]: https://pkg.go.dev/github.com/DataDog/dd-trace-go/v2/ddtrace/tracer#SetUser

{{< /programming-lang >}}

{{< programming-lang lang="ruby" >}}

アプリケーション内の認証済みリクエストを監視できるように、以下のいずれかの API を使用してトレースにユーザー情報を追加します。

{{% collapse-content title="set_user" level="h3" expanded="true" %}}

`ddtrace` 1.1.0 以降、`Datadog::Kit::Identity.set_user` メソッドが利用可能です。これは、トレースにユーザー情報を追加するための推奨 API です。

```ruby
# Get the active trace
trace = Datadog::Tracing.active_trace

# Set mandatory user id tag
Datadog::Kit::Identity.set_user(trace, id: 'd131dd02c56eeec4')

# Or set any of these optional user monitoring tags
Datadog::Kit::Identity.set_user(
  trace,

  # mandatory id
  id: 'd131dd02c56eeec4',

  # optional tags with known semantics
  name: 'Jean Example',
  email: 'jean.example@example.com',
  session_id: '987654321',
  role: 'admin',
  scope: 'read:message, write:files',

  # optional free-form tags
  another_tag: 'another_value',
)
```
{{% /collapse-content %}}

{{% collapse-content title="set_tag" level="h3" expanded="false" id="ruby-set-tag" %}}

`Datadog::Kit::Identity.set_user` が要件を満たさない場合は、代わりに `set_tag` を使用できます。

ユーザー監視タグはトレースに適用され、`usr.` というプレフィックスの後にフィールド名が続きます。例えば、`usr.name` はユーザー名を追跡するユーザー監視タグです。

以下の例は、アクティブなトレースを取得し、関連するユーザー監視タグを追加する方法を示しています。

**注**: 
- タグの値は文字列である必要があります。
- `usr.id` タグは必須です。

```ruby
# Get the active trace
trace = Datadog::Tracing.active_trace

# Set mandatory user id tag
trace.set_tag('usr.id', 'd131dd02c56eeec4')

# Set optional user monitoring tags with known sematics
trace.set_tag('usr.name', 'Jean Example')
trace.set_tag('usr.email', 'jean.example@example.com')
trace.set_tag('usr.session_id', '987654321')
trace.set_tag('usr.role', 'admin')
trace.set_tag('usr.scope', 'read:message, write:files')

# Set free-form tags:
trace.set_tag('usr.another_tag', 'another_value')
```
{{% /collapse-content %}}

{{< /programming-lang >}}

{{< programming-lang lang="php" >}}

PHP トレーサーは `\DDTrace\set_user()` 関数を提供しており、これを使用して認証済みリクエストの監視とブロックを行うことができます。

`\DDTrace\set_user()`関連するユーザータグとメタデータをトレースに追加し、自動的にユーザーブロックを実行します。

以下の例は、ユーザー監視タグを設定し、ユーザーブロックを有効にする方法を示しています。

```php
<?php
// Blocking is performed internally through the set_user call.
\DDTrace\set_user(
    // A unique identifier of the user is required.
    '123456789',

    // All other fields are optional.
    [
        'name' =>  'Jean Example',
        'email' => 'jean.example@example.com',
        'session_id' => '987654321',
        'role' => 'admin',
        'scope' => 'read:message, write:files',
    ]
);
?>
```

{{< /programming-lang >}}

{{< programming-lang lang="nodejs" >}}

Node トレーサーパッケージは `tracer.setUser(user)` 関数を提供しており、これを使用してトレースにユーザー情報を追加することで、認証済みリクエストを監視できます。

以下の例は、関連するユーザー監視タグを追加し、ユーザーブロック機能を有効にする方法を示しています。

```javascript
const tracer = require('dd-trace').init()

function handle () {
  tracer.setUser({
    id: '123456789', // *REQUIRED* Unique identifier of the user.

    // All other fields are optional.
    email: 'jane.doe@example.com', // Email of the user.
    name: 'Jane Doe', // User-friendly name of the user.
    session_id: '987654321', // Session ID of the user.
    role: 'admin', // Role the user is making the request under.
    scope: 'read:message, write:files', // Scopes or granted authorizations the user currently possesses.

    // Arbitrary fields are also accepted to attach custom data to the user (RBAC, Oauth, etc…)
    custom_tag: 'custom data'
  })

// Set the currently authenticated user and check whether they are blocked
if (tracer.appsec.isUserBlocked(user)) {  // also set the currently authenticated user
  return tracer.appsec.blockRequest(req, res) // blocking response is sent
  }

}
```

詳細やオプションについては、[Node.js トレーサーのドキュメント][1]を参照します。



[1]: https://datadoghq.dev/dd-trace-js/#set-user
{{< /programming-lang >}}

{{< programming-lang lang="python" >}}

dd-trace-py v3.7 以降では、新しい Python トレーサーの SDK を使用して、ユーザーおよびユーザーイベントを追跡できます。

以前のバージョンでは、Python トレーサーパッケージによって提供される `set_user` 関数を使用してトレースにユーザー情報を追加することで、認証済みリクエストを監視できます。

{{% collapse-content title="ユーザー追跡 SDK" level="h3" expanded="true" id="python-user-info-sdk" %}}

dd-trace-py v3.7 以降では、この例でユーザー監視タグを設定し、ユーザーブロック機能を有効にする方法を示します。

```python
from ddtrace.appsec.track_user_sdk import track_user

# starting in dd-trace-py v3.17, you can use track_user_id
# without login information, but user_id is required
# this is the recommended API since it enables best product functionality with least room for mistakes
track_user_id(
    "some_user_id",
    session_id="session_id",
    metadata={
        "name": "John",
        "email": "test@test.com",
        "scope": "some_scope",
        "role": "manager",
    },
)

# Alternatively, you can use track_user
user_login = "some_login"
# to enable all features (user_id and/or session_id monitoring and blocking), 
# make sure you provide the corresponding optional arguments
track_user(
    user_login,
    user_id="some_user_id",
    session_id="session_id",
    metadata={
        "name": "John",
        "email": "test@test.com",
        "scope": "some_scope",
        "role": "manager",
    },
)
```

{{% /collapse-content %}}

{{% collapse-content title="レガシー API" level="h3" expanded="false" id="python-user-info-legacy" %}}

この例では、レガシー API を使用してユーザー監視タグを設定し、ユーザーブロック機能を有効にする方法を示しますが、前述の新しいユーザー追跡 SDK の使用が推奨されます。

```python
from ddtrace.contrib.trace_utils import set_user
from ddtrace import tracer
# Call set_user() to trace the currently authenticated user id
user_id = "some_user_id"
set_user(tracer, user_id, name="John", email="test@test.com", scope="some_scope",
         role="manager", session_id="session_id", propagate=True)
```

{{% /collapse-content %}}

{{< /programming-lang >}}

{{< /programming-lang-wrapper >}}

## ビジネスロジック情報(ログイン成功、ログイン失敗、任意のビジネスロジック)をトレースに追加する {#adding-business-logic-information-login-success-login-failure-any-business-logic-to-traces}

<div class="alert alert-info">
<strong>usr.id と usr.login に関する注意点: </strong>ログインの不正利用の調査は、似ていますが異なる 2 つの概念に基づいています。usr.id には、データベース内のユーザーアカウントの一意の識別子が含まれます。これは一意であり、不変です。存在しないアカウントにログインしようとした場合には利用できません。ユーザーブロッキングは usr.id を対象とします。</br>
ユーザーは通常、自分のユーザー ID を認識していません。代わりに、変更可能な識別子(電話番号、ユーザー名、メールアドレスなど)を使用します。ユーザーがアカウントへのログインに使用する文字列は、ログインイベントで usr.login として報告する必要があります。</br>
usr.login が提供されない場合は、代わりに usr.id が使用されます。</a>
</div>

{{< programming-lang-wrapper langs="java,dotnet,go,ruby,php,nodejs,python" >}}
{{< programming-lang lang="java" >}}

dd-trace-java v1.8.0 以降、Java トレーサーの API を使用してユーザーイベントを追跡できます。

以下の例では、ログインイベントやカスタムイベント(サインアップを例として使用)を追跡する方法を示します。

{{% collapse-content title="ログイン成功" level="h3" expanded="true" %}}

```java
import datadog.trace.api.EventTracker;
import datadog.trace.api.GlobalTracer;

public class LoginController {

    private User doLogin(String userName, String password) {
        // this is where you get User based on userName/password credentials
        User user = checkLogin(userName, password);

        Map<String, String> metadata = new HashMap<>();
        metadata.put("email", user.getEmail());
        metadata.put("usr.login", userName);

        // If your system has multiple "tenants", please provide it. A tenant is an environment/group of user
        metadata.put("usr.org", usr.getTenant());

        // track user authentication success events
        GlobalTracer
            .getEventTracker()
            .trackLoginSuccessEvent(user.getId(), metadata);

    }
}

```
{{% /collapse-content %}}

{{% collapse-content title="ログイン失敗" level="h3" expanded="false" id="java-login-failure" %}}

```java
import datadog.trace.api.EventTracker;
import datadog.trace.api.GlobalTracer;

public class LoginController {

    private User doLogin(String userName, String password) {
        // this is where you get User based on userName/password credentials
        User user = checkLogin(userName, password);

        // if function returns null - user doesn't exist
        boolean userExists = (user != null);
        String userId = null;
        Map<String, String> metadata = new HashMap<>();
        metadata.put("usr.login", userName);
        if (userExists) {
            userId = getUserId(userName);
            metadata.put("email", user.getEmail());
        } else {
            userId = userName;
        }

        // track user authentication error events
        GlobalTracer
            .getEventTracker()
            .trackLoginFailureEvent(userId, userExists, metadata);
    }
}
```
{{% /collapse-content %}}

{{% collapse-content title="カスタムビジネスロジック" level="h3" expanded="false" id="java-custom-business" %}}

```java
import datadog.trace.api.EventTracker;
import datadog.trace.api.GlobalTracer;

public class LoginController {

    private User doSignup(String userId, String email) {
        // this is where you create your user account
        User user = createUser(userId, email);

        Map<String, String> metadata = new HashMap<>();
        metadata.put("usr.id", user.getId());

        // track user signup events
        GlobalTracer
            .getEventTracker()
            .trackCustomEvent("users.signup", metadata);
    }
}

```
{{% /collapse-content %}}

{{< /programming-lang >}}

{{< programming-lang lang="dotnet" >}}

dd-trace-dotnet v2.23.0 以降、.NET トレーサーの API を使用してユーザーイベントを追跡できます。

以下の例では、ログインイベントやカスタムイベント(サインアップを例として使用)を追跡する方法を示します。

{{% collapse-content title="ログイン成功" level="h3" expanded="true" %}}

```csharp
using Datadog.Trace.AppSec;

void OnLogonSuccess(string userId, string login...)
{
    // metadata is optional
    var metadata = new Dictionary<string, string>()
    {
        { "usr.login", login }
    };
    EventTrackingSdk.TrackUserLoginSuccessEvent(userId, metadata);

    // ...
}

```
{{% /collapse-content %}}
{{% collapse-content title="ログイン失敗" level="h3" expanded="false" id="dotnet-login-failure" %}}

```csharp
using Datadog.Trace.AppSec;

void OnLogonFailure(string userId, string login, bool userExists, ...)
{
    // If no userId can be provided, any unique user identifier (username, email...) may be used
    // metadata is optional
    var metadata = new Dictionary<string, string>()
    {
        { "usr.login", login }
    };
    EventTrackingSdk.TrackUserLoginFailureEvent(userId, userExists, metadata);

    // ...
}
```
{{% /collapse-content %}}

{{% collapse-content title="カスタムビジネスロジック" level="h3" expanded="false" id="dotnet-custom-business" %}}

```csharp
void OnUserSignupComplete(string userId, ...)
{
    // the metadata parameter is optional, but adding the "usr.id"
    var metadata = new Dictionary<string, string>()
    {
        { "usr.id", userId }
    };
    // Leveraging custom business logic tracking to track user signups
    EventTrackingSdk.TrackCustomEvent("users.signup", metadata);

    // ...
}
```
{{% /collapse-content %}}

{{< /programming-lang >}}
{{< programming-lang lang="go" >}}

dd-trace-go v1.47.0 以降、Go トレーサーの API を使用してユーザーイベントを追跡できます。

以下の例では、ログインイベントやカスタムイベント(サインアップを例として使用)を追跡する方法を示します。{{% tracing-go-v2 %}}

{{% collapse-content title="ログイン成功" level="h3" expanded="true" %}}

```go
import (
  "github.com/DataDog/dd-trace-go/v2/appsec"
)

func handler(w http.ResponseWriter, r *http.Request) {
  metadata := make(map[string]string) /* optional extra event metadata */
  userdata := /* optional extra user data */

  metadata["usr.login"] = "user-email"

  // Track login success, replace `my-uid` by a unique identifier of the user (such as numeric, username, and email)
  if appsec.TrackUserLoginSuccessEvent(r.Context(), "my-uid", metadata, userdata) != nil {
    // The given user id is blocked and the handler should be aborted asap.
    // The blocking response will be sent by the appsec middleware.
    return
  }
}
```
{{% /collapse-content %}}
{{% collapse-content title="ログイン失敗" level="h3" expanded="false" id="go-login-failure" %}}

```go
import (
  "github.com/DataDog/dd-trace-go/v2/appsec"
)

func handler(w http.ResponseWriter, r *http.Request) {
  exists := /* whether the given user id exists or not */
  metadata := make(map[string]string) /* optional extra event metadata */
  metadata["usr.login"] = "user-email"

  // Replace `my-uid` by a unique identifier of the user (numeric, username, email...)
  appsec.TrackUserLoginFailureEvent(r.Context(), "my-uid", exists, metadata)
}
```
{{% /collapse-content %}}

{{% collapse-content title="カスタムビジネスロジック" level="h3" expanded="false" id="go-custom-business" %}}

```go
import (
  "github.com/DataDog/dd-trace-go/v2/appsec"
)

func handler(w http.ResponseWriter, r *http.Request) {
  metadata := map[string]string{"usr.id": "my-uid"}

  // Leveraging custom business logic tracking to track user signups
  appsec.TrackCustomEvent(r.Context(), "users.signup", metadata)
}
```
{{% /collapse-content %}}

{{< /programming-lang >}}
{{< programming-lang lang="ruby" >}}

dd-trace-rb v1.9.0 以降、Ruby トレーサーの API を使用してユーザーイベントを追跡できます。dd-trace-rb v2.19.0 では、`Datadog::Kit::AppSec::Events::V2` 名前空間に新しいメソッドが導入されました。既存のイベント追跡メソッドは、互換性のために保持されています。

以下の例では、ログインイベントやカスタムイベント(サインアップを例として使用)を追跡する方法を示します。

{{% collapse-content title="ログイン成功" level="h3" expanded="true" %}}

```ruby
require 'datadog/kit/appsec/events/v2'

login = 'user@some.com'
user = 'some-user-id'    # any unique string identifier (i.e. id, username or email)
user = {                 # or user could be a Hash with an id and other fields
  id: 'some-user-id',    # id is mandatory
  email: 'user@some.com' # other fields are optional
}
metadata = { 'some.key': 'value' } # any arbitrary key-value pairs

Datadog::Kit::AppSec::Events::V2.track_user_login_success(login, user, metadata)
```
{{% /collapse-content %}}

{{% collapse-content title="ログイン失敗" level="h3" expanded="false" id="ruby-login-failure" %}}

```ruby
require 'datadog/kit/appsec/events/v2'

login = 'user@some.com' # the string used by the user to log in
user_exists = true      # if the user login exists in database for example
metadata = { 'some.key': 'value' } # any arbitrary key-value pairs

Datadog::Kit::AppSec::Events::V2.track_user_login_failure(login, user_exists, metadata)
```
{{% /collapse-content %}}

{{% collapse-content title="カスタムビジネスロジック" level="h3" expanded="false" id="ruby-custom-business" %}}

```ruby
require 'datadog/kit/appsec/events'

span = nil
trace = Datadog::Tracing.active_trace
metadata = { 'usr.id': 'some-user-id' }
event_name = 'users.signup'

Datadog::Kit::AppSec::Events.track(event_name, trace, span, metadata)
```
{{% /collapse-content %}}

#### 新しいログイン成功および失敗メソッドへの移行 {#migrating-to-the-new-login-success-and-failure-methods}

`Datadog::Kit::AppSec::Events::V2` の新しいメソッドでは、より直感的なパラメーター順序が導入され、関心の分離が明確になりました。主な変更点は以下の通りです。

1. ログイン識別子(メールアドレス、ユーザー名)が最初のパラメーターとなり、必須となりました。
2. ユーザーオブジェクト/ID は成功イベントでは任意となり、失敗イベントからは削除されました。
3. メタデータは簡素化され、`usr.login` フィールドは不要になりました。
4. トレースおよびスパンパラメーターは不要となり、自動的に推論されます。

**注**: レガシーメソッド `track_login_success` および `track_login_failure` は非推奨となり、それぞれ新しいメソッド `track_user_login_success` および `track_user_login_failure` が推奨されます。

以下の例において、コメントアウトされたコードは不要になりました。

{{% collapse-content title="ログイン成功" level="h5" expanded="true" id="ruby-v2-migration-login-success" %}}

```ruby
require 'datadog/kit/appsec/events/v2'

login = 'user@some.com' # new mandatory argument
user = {                # same as before, but now the Hash is optional
  id: 'some-user-id',   # providing a user ID will nonetheless help with post-compromised activity correlation
  email: 'user@some.com'
}
metadata = {
# 'usr.login': 'user@some.com', this is no longer necessary in metadata, but became the required first parameter
  'some.key': 'value'
}

# deprecated
# Datadog::Kit::AppSec::Events.track_login_success(trace, span, user: user, **metadata)

Datadog::Kit::AppSec::Events::V2.track_user_login_success(login, user, metadata)
```
{{% /collapse-content %}}

{{% collapse-content title="ログイン失敗" level="h5" expanded="false" id="ruby-v2-migration-login-failure" %}}

```ruby
require 'datadog/kit/appsec/events/v2'

login = 'user@some.com' # new mandatory argument
user_exists = true      # if the user login exists in database for example
metadata = {
# 'usr.login': 'user@some.com', this is no longer necessary in metadata, but became the required first parameter
  'some.key': 'value'
}

# deprecated
# Datadog::Kit::AppSec::Events.track_login_failure(trace, span, user_exists: user_exists, user_id: login, **metadata)

Datadog::Kit::AppSec::Events::V2.track_user_login_failure(login, user_exists, metadata)
```
{{% /collapse-content %}}

{{< /programming-lang >}}

{{< programming-lang lang="php" >}}
dd-trace-php v0.84.0 以降、PHP トレーサーの API を使用してユーザーイベントを追跡できます。dd-trace-php v1.11.0 では、`\datadog\appsec\v2\` 名前空間に新しいメソッドが導入されました。既存のイベント追跡メソッドは、互換性のために保持されています。

以下の例では、ログインイベントやカスタムイベント(サインアップを例として使用)を追跡する方法を示します。

{{% collapse-content title="ログイン成功" level="h3" expanded="true" %}}

```php
<?php
$user = [
    'id' => 'user-id', // id is mandatory. If no ID is available, any unique identifier works (username, email...)
    'email' => 'user@email.com' // other fields are optional
]; //User data can be provided as an array
$user = 'user-id'; //or user could be just an ID
$login = 'user@email.com';
$metadata = [ 'key' => 'value' ]; // you can add arbitrary fields to metadata

// Log a successful user authentication event
// user and metadata are optional
\datadog\appsec\v2\track_user_login_success($login, $user, $metadata);
?>
```
{{% /collapse-content %}}

{{% collapse-content title="ログイン失敗" level="h3" expanded="false" id="php-login-failure" %}}

```php
<?php
$login = 'user-id'; // the string used by the user to log in
$userExists = true; // if the user login exists in database or not
$metadata = [ 'key' => 'value' ]; // you can add arbitrary fields to metadata

// Log a failed user authentication event
// userExists is optional and it defaults to false
// metadata is optional
\datadog\appsec\v2\track_user_login_failure($login, $userExists, $metadata);
?>
```
{{% /collapse-content %}}

{{% collapse-content title="カスタムビジネスロジック" level="h3" expanded="false" id="php-custom-business" %}}

```php
<?php
$eventName = 'users.signup'; // custom event name
$metadata = ['usr.id' => $id]; // you can add arbitrary fields to metadata
\datadog\appsec\track_custom_event($eventName, $metadata);
?>
```
{{% /collapse-content %}}

#### 新しいログイン成功および失敗メソッドへの移行 {#migrating-to-the-new-login-success-and-failure-methods-1}

`\datadog\appsec\v2\` 名前空間の新しいメソッドでは、より直感的なパラメーター順序が導入され、関心の分離が明確になりました。主な変更点は以下の通りです。

1. ログイン識別子(メールアドレス、ユーザー名)が最初のパラメーターとなり、必須となりました。
2. ユーザー配列/ID は成功イベントでは任意となり、失敗イベントからは削除されました。
3. メタデータは簡素化され、`usr.login` フィールドは不要になりました。

**注**: レガシーメソッド `\datadog\appsec\track_user_login_success_event` および `\datadog\appsec\track_user_login_failure_event` は非推奨となり、それぞれ新しいメソッド `\datadog\appsec\v2\track_user_login_success` および `\datadog\appsec\v2\track_user_login_failure` が推奨されます。

以下の例において、コメントアウトされたコードは不要になりました。

{{% collapse-content title="ログイン成功" level="h5" expanded="true" %}}

```php
<?php
// in a controller:
$user = [
    'id' => 'user-id', // id is mandatory. If no ID is available, any unique identifier works (username, email...)
    'email' => 'user@email.com' // other fields are optional
]; // same as before, but now the array is optional. Providing a user ID nonetheless helps with post-compromised activity correlation

$login = 'user@email.com'; // new mandatory argument

$metadata = [
//  'usr.login' => 'user@email.com', this is no longer necessary in metadata. Must be the first argument
  'key' => 'value'
];

// \datadog\appsec\track_user_login_success_event($user, $metadata) // deprecated
\datadog\appsec\v2\track_user_login_success($login, $user, $metadata);
?>
```
{{% /collapse-content %}}

{{% collapse-content title="ログイン失敗" level="h5" expanded="false" id="php-migration-login-failure" %}}

```php
<?php

$userId = 'user-id'; // No longer mandatory, but helpful when available
$login = 'user@email.com'; // new mandatory argument
$userExists = true;
$metadata = [
//  'usr.login' => 'user@email.com', this is no longer necessary in metadata. Must be the first argument
  'usr.id' => 'user-id', // Helps with correlating login failures with the rest of the user activity
  'key' => 'value'
];

// \datadog\appsec\track_user_login_failure_event($userId, $exists, $metadata); // deprecated
\datadog\appsec\v2\track_user_login_failure($login, $userExists, $metadata);
```
{{% /collapse-content %}}
{{< /programming-lang >}}

{{< programming-lang lang="nodejs" >}}

dd-trace-js v3.13.1 以降、Node.js トレーサー API を使用してユーザーイベントを追跡できます。dd-trace-js v5.48.0 では、`eventTrackingV2` 名前空間に新しいメソッドが導入されました。既存のイベント追跡メソッドは、互換性のために保持されています。


以下の例では、ログインイベントやカスタムイベント(サインアップを例として使用)を追跡する方法を示します。

{{% collapse-content title="ログイン成功" level="h3" expanded="true" %}}

```javascript
const tracer = require('dd-trace')

// in a controller:
const user = {
  id: 'user-id', // id is mandatory. If no ID is available, any unique identifier works (username, email...)
  email: 'user@email.com' // other fields are optional
}
// Alternatively: const user = 'user-id' (user can be just the ID string)
const login = 'user@email.com'
const metadata = { 'key': 'value' } // you can add arbitrary fields

// Log a successful user authentication event
// user and metadata are optional
tracer.appsec.eventTrackingV2.trackUserLoginSuccess(login, user, metadata)
```
{{% /collapse-content %}}

{{% collapse-content title="ログイン失敗" level="h3" expanded="false" id="nodejs-login-failure" %}}

```javascript
const tracer = require('dd-trace')

// in a controller:
const login = 'user-id' // the string used by the user to log in
const userExists = true // if the user login exists in database for example
const metadata = { 'key': 'value' } // you can add arbitrary fields

// Log a failed user authentication event
// userExists is optional and it is defaulted to false
// metadata is optional
tracer.appsec.eventTrackingV2.trackUserLoginFailure(login, userExists, metadata)
```
{{% /collapse-content %}}

{{% collapse-content title="カスタムビジネスロジック" level="h3" expanded="false" id="nodejs-custom-business" %}}

```javascript
const tracer = require('dd-trace')

// in a controller:
const eventName = 'users.signup'
const metadata = { 'usr.id': 'user-id' }

tracer.appsec.trackCustomEvent(eventName, metadata)
```
{{% /collapse-content %}}

#### 新しいログイン成功および失敗メソッドへの移行 {#migrating-to-the-new-login-success-and-failure-methods-2}

`eventTrackingV2` の新しいメソッドでは、より直感的なパラメーター順序が導入され、関心の分離が明確になりました。主な変更点は以下の通りです。

1. ログイン識別子(メールアドレス、ユーザー名)が最初のパラメーターとなり、必須となりました。
2. ユーザーオブジェクト/ID は成功イベントでは任意となり、失敗イベントからは削除されました。
3. メタデータは簡素化され、`usr.login` フィールドは不要になりました。

**注**: レガシーメソッド `trackUserLoginSuccessEvent` および `trackUserLoginFailureEvent` は非推奨となり、それぞれ新しいメソッド `eventTrackingV2.trackUserLoginSuccess` および `eventTrackingV2.trackUserLoginFailure` が推奨されます。

以下の例において、コメントアウトされたコードは不要になりました。

{{% collapse-content title="ログイン成功" level="h5" expanded="true" %}}

```javascript
const tracer = require('dd-trace')

// in a controller:
const user = {
  id: 'user-id',
  email: 'user@email.com'
} // same as before, but now the object is optional. Providing a user ID will nonetheless help with post-compromised activity correlation

const login = 'user@email.com' // new mandatory argument

const metadata = {
//  'usr.login': 'user@email.com', this is no longer necessary in metadata. Must be the main argument
  'key': 'value'
}

// tracer.appsec.trackUserLoginSuccessEvent(user, metadata) // deprecated
tracer.appsec.eventTrackingV2.trackUserLoginSuccess(login, user, metadata)
```
{{% /collapse-content %}}

{{% collapse-content title="ログイン失敗" level="h5" expanded="false" id="nodejs-migration-login-failure" %}}

```javascript
const tracer = require('dd-trace')

// in a controller with the deprecated method:
const userId = 'user-id' // No longer mandatory, but helpful when available
const login = 'user@email.com' // new mandatory argument
const userExists = true
const metadata = {
//  'usr.login': 'user@email.com', this is no longer necessary in metadata. Must be the first argument
  'usr.id': userId, // Helps with correlating login failures with the rest of the user activity
  'key': 'value'
}

// tracer.appsec.trackUserLoginFailureEvent(userId, userExists, metadata) // deprecated
tracer.appsec.eventTrackingV2.trackUserLoginFailure(login, userExists, metadata)
```
{{% /collapse-content %}}

{{< /programming-lang >}}

{{< programming-lang lang="python" >}}


dd-trace-py v1.9.0 以降、Python トレーサーの API を使用してユーザーイベントを追跡できます。

dd-trace-py v3.7 以降では、新しい Python トレーサーの SDK を使用して、ユーザーおよびユーザーイベントを追跡できます。

以下の例は、ログインイベント、サインアップイベント、またはカスタムイベントを追跡する方法を示しています。

{{% collapse-content title="ユーザー追跡 SDK" level="h3" expanded="true" id="python-business-logic-sdk" %}}

dd-trace-py v3.7 以降で利用可能な `track_user_sdk` は、5 つの関数を提供します。

- `track_login_success`
- `track_login_failure`
- `track_signup`
- `track_custom_event`
- `track_user`

dd-trace-py v3.17 以降で利用可能な `track_user_sdk` は、この追加関数を提供します。

- `track_user_id`


```python
from ddtrace.appsec import track_user_sdk

## This function should be called when a user successfully logs in to the
# application.

# user_id and metadata are optional
metadata = {"usr.email": "user@email.com"}
track_user_sdk.track_login_success(
    "some_user_login",
    user_id="some_user_id",
    metadata=metadata,
)


## This function should be called when a user fails to log in to the
# application.

# user_id and metadata are optional
metadata = {"usr.error": "login failure"}

# If you want to track the login failure as a "login do not exists"
exists = False
track_user_sdk.track_login_failure(
    "some_user_login",
    exists,
    metadata=metadata,
)

# If you want to track the login failure as a "login exists but
# authentification failed
exists = True
track_user_sdk.track_login_failure(
    "some_user_login",
    exists,
    user_id="some_user_id",
    metadata=metadata,
)


## This function should be called when a user successfully signs up for
# the application.

# user_id, success and metadata are optional, success is True by default.
metadata = {"usr.email": "user@email.com"}
track_user_sdk.track_signup(
    "some_user_login",
    user_id="some_user_id",
    success=True,
    metadata=metadata,
)


## This function should be called when a custom user event occurs in the
# application.

# metadata is required
metadata = {
    "usr.address": {"line1": "221b Baker Street", "city": "London"},
    "phone": "0123456789",
}
track_user_sdk.track_custom_event("my_event_name", metadata)

```
{{% /collapse-content %}}

{{% collapse-content title="SDK を使用した FastAPI トイアプリ" level="h3" expanded="false" id="python-business-logic-example" %}}

以下の例は、メモリベースのユーザーデータベースでユーザー追跡 SDK を使用する、完全に機能するトイアプリケーションです。この例は SDK の使用例を示すものですが、永続的なデータモデルや安全な認証システムなど、実際のアプリケーションに必要なものは備えていません。

```python
from uuid import uuid4

import ddtrace.auto  # noqa: F401
from ddtrace.appsec.track_user_sdk import (
    track_custom_event,
    track_login_failure,
    track_login_success,
    track_signup,
    track_user,
)
from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from starlette.middleware.sessions import SessionMiddleware


class User(BaseModel):
    user_id: str
    username: str
    password: str


users: dict[str, User] = {}

app = FastAPI()


@app.middleware("http")
async def track_user_middleware(request: Request, call_next):
    user = request.session.get("username")
    session_id = request.session.get("session_id")
    if user and session_id and user in users:
        track_user(user, users[user].user_id, session_id=session_id)
    return await call_next(request)


session_secret = "just-a-test"
app.add_middleware(SessionMiddleware, secret_key=session_secret)


@app.post("/signup")
async def signup(username: str, password: str):
    if username in users:
        return JSONResponse(
            {"error": "User already exists"},
            status_code=400,
        )

    user_id = str(uuid4())
    users[username] = User(
        user_id=user_id,
        username=username,
        password=password,
    )

    track_signup(username, user_id, success=True)
    return {"message": "User created successfully"}


@app.post("/login")
async def login(username: str, password: str, request: Request):
    if username not in users:
        track_login_failure(username, False)
        return JSONResponse(
            {"error": "Invalid user password combination"},
            status_code=403,
        )

    if users[username].password != password:
        track_login_failure(username, True, users[username].user_id)
        return JSONResponse(
            {"error": "Invalid user password combination"},
            status_code=403,
        )

    track_login_success(username, users[username].user_id)
    request.session["username"] = username
    request.session["session_id"] = str(uuid4())

    return {"message": "Login successful"}


@app.get("/whoami")
async def whoami(request: Request) -> User:
    if (
        "username" not in request.session
        or request.session["username"] not in users
    ):
        raise HTTPException(status_code=403, detail="User not logged in")

    track_custom_event(
        "user_has_forgotten_who_they_are",
        metadata={
            "username": request.session["username"],
            "session_id": request.session["session_id"],
        },
    )
    return users[request.session["username"]]
```

{{% /collapse-content %}}


{{% collapse-content title="レガシー API" level="h3" expanded="false" id="python-business-logic-legacy" %}}

推奨される方法は、レガシー API の代わりに新しいユーザー追跡 SDK(dd-trace-py v1.9 以降で利用可能)を使用することです。

```python
from ddtrace.appsec.trace_utils import track_user_login_success_event
from ddtrace.appsec.trace_utils import track_user_login_failure_event
from ddtrace.appsec.trace_utils import track_custom_event
from ddtrace import tracer
metadata = {"usr.login": "user@email.com"}
# name, email, scope, role, session_id and propagate are optional arguments which
# default to None except propagate that defaults to True. They'll be
# passed to the set_user() function
track_user_login_success_event(tracer, "userid", metadata)


# exists indicates if the failed login user exists in the system
exists = False
# if no numeric userId is available, any unique identifier will do (username, email...)
track_user_login_failure_event(tracer, "userid", exists, metadata)


metadata = {"usr.id": "userid"}
event_name = "users.signup"
track_custom_event(tracer, event_name, metadata)
```
{{% /collapse-content %}}

{{< /programming-lang >}}

{{< /programming-lang-wrapper >}}

### コードを変更せずにビジネスロジック情報を追跡する {#tracking-business-logic-information-without-modifying-the-code}

サービスで AAP が有効になっており、かつ[リモート構成][1]が有効になっている場合は、カスタム WAF ルールを作成して、一致するリクエストにカスタムビジネスロジックタグを付与できます。これにはアプリケーションの変更は一切不要であり、すべて Datadog から実行できます。

開始するには、[Custom WAF Rule page][2]に移動し、{{< ui >}}Create New Rule{{< /ui >}} をクリックします。

{{< img src="security/application_security/threats/custom-waf-rule-menu.png" alt="AAP ホームページで [Protection](保護)、[In-App WAF](アプリ内 WAF)、[Custom Rules](カスタムルール)の順にクリックして、[Custom WAF Rule Menu](カスタム WAF ルールメニュー)にアクセスします。" style="width:100%;" >}}

これにより、カスタムWAFルールを定義できるメニューが開きます。{{< ui >}}Business Logic{{< /ui >}} カテゴリを選択すると、イベントタイプ(例: `users.password_reset`)を構成できます。次に、追跡するサービスと特定のエンドポイントを選択できます。また、ルール条件を使用して特定のパラメーターを対象にし、_計測_するコードフローを特定することもできます。条件が一致すると、ライブラリはトレースにタグを付け、AAP に転送するようにフラグを立てます。条件が必要ない場合は、すべてに一致するように広範な条件を設定できます。

{{< img src="security/application_security/threats/custom-waf-rule-form.png" alt="[Business Logic](ビジネスロジック) カテゴリが選択され、[Rule type](ルールタイプ) 入力欄と [Inferred Type from Endpoint](エンドポイントから推定したタイプ) トグルが表示されたカスタム WAF(Web アプリケーションファイアウォール) ルールフォーム" style="width:50%;" >}}

1 つの広範なルールで多数のエンドポイントにわたるビジネスアクティビティを追跡するには、[Rule type] 入力欄の下にある {{< ui >}}Inferred Type from Endpoint{{< /ui >}} をオンにします。Datadog は一致する各リクエストのイベントタイプを推定するため、イベントタイプを選択する必要はありません。[API 経由でルールを作成する][16]際は、ルールの `tags` オブジェクトで `type` を `_auto` に設定します。

保存すると、ルールは Remote Configuration が有効なサービスのインスタンスにデプロイされます。


[1]: /ja/tracing/guide/remote_config
[2]: https://app.datadoghq.com/security/appsec/in-app-waf?config_by=custom-rules
[16]: /ja/api/latest/application-security/#create-a-waf-custom-rule

## 自動ユーザーアクティビティイベント追跡 {#automatic-user-activity-event-tracking}

AAP(Application and API Protection) が有効な場合、Datadog SDK はユーザーアクティビティイベントの自動検出を試みます。

自動的に検出できるイベントは以下のとおりです: 

- `users.login.success`
- `users.login.failure`
- `users.signup`

### 自動ユーザーアクティビティイベント追跡モード {#automatic-user-activity-event-tracking-modes}

自動ユーザーアクティビティ追跡には、以下のモードがあります。

- `identification` モード (短縮名: `ident`):
  - このモードはデフォルトで、ユーザー ID を常に収集しようとし、可能な範囲で取得します。
  - ユーザー ID は、ログイン成功時とログイン失敗時に収集されます。ログイン失敗時には、ユーザーが存在するかどうかにかかわらず、ユーザー ID が収集されます。
  - 計測対象のフレームワークがユーザー ID を明示せず、構造化されたユーザーオブジェクトを提供する場合、オブジェクトのフィールド名に基づいてユーザー ID を可能な範囲で特定します。対象となるフィールド名を優先順位の高い順に示します: 
    - `id`
    - `email`
    - `username`
    - `login`
    - `user`
  - ユーザー ID が取得できない場合、ユーザーイベントは発行されません。
- `anonymization`モード (短縮名: `anon`):
  - このモードは `identification` と同じですが、ユーザー ID をハッシュ化 (SHA256) し、そのハッシュを切り詰めて匿名化します。
- `disabled`モード:
  - AAP ライブラリは、自動計測でユーザー ID を収集*しません*。
  - ユーザーログインイベントは発行されません。

<div class="alert alert-info">すべてのモードは自動計測にのみ影響します。これらのモードは手動収集には適用されません。手動収集はSDKを使用して構成され、それらの設定は自動計測によって上書きされることはありません。</div>

### 手動構成{#manual-configuration}

Datadog ライブラリでは、`DD_APPSEC_AUTO_USER_INSTRUMENTATION_MODE` 環境変数にモードの短縮名 `ident`|`anon`|`disabled` を指定して自動計測を構成できます。

デフォルトは `identification` モード (短縮名: `ident`) です。

例: `DD_APPSEC_AUTO_USER_INSTRUMENTATION_MODE=anon`。

### 非推奨のモード {#deprecated-modes}

<div class="alert alert-info">以前のモードは非推奨ですが、次のメジャーリリースまでは互換性が維持されます。</div>

以下のモードは非推奨です: 

- `safe` モード: トレースライブラリは、イベントのメタデータに PII(個人を特定できる情報) を含めません。トレーサーはユーザー ID の収集を試み、ユーザー ID が有効な [GUID][11](グローバル一意識別子) である場合に限り
- `extended` モード: トレースライブラリは、ユーザー ID とユーザーのメールアドレスの収集を試みます。このモードでは、Datadog はユーザー ID が GUID 形式かどうかを確認しません。トレースライブラリは、イベントから抽出できた値をそのまま報告します。

**注**: トレースライブラリがユーザーイベントから情報を抽出できない場合があります。その場合、イベントは空のメタデータで報告されます。その場合は、[SDK](#adding-business-logic-information-login-success-login-failure-any-business-logic-to-traces) を使用してユーザーイベントを手動で計測します。

## ユーザーアクティビティイベントの追跡を無効にする {#disabling-user-activity-event-tracking}

[AAP Catalog][14] を介したユーザーアクティビティの自動検出を無効にするには、対象サービスの自動追跡モード環境変数 `DD_APPSEC_AUTO_USER_INSTRUMENTATION_MODE` を `disabled` に変更します。すべてのモードは自動計測にのみ影響し、[Remote Configuration][15]が有効になっている必要があります。

手動で構成する場合は、サービスの環境変数 `DD_APPSEC_AUTOMATED_USER_EVENTS_TRACKING_ENABLED` を `false` に設定し、サービスを再起動します。これは Datadog Agent ではなく、Datadog SDK をホストするアプリケーションで設定する必要があります。

[3]: /ja/tracing/trace_collection/custom_instrumentation/
[4]: /ja/security/default_rules/bl-rate-limiting/
[5]: /ja/security/default_rules/bl-privilege-violation-user/
[6]: /ja/security/default_rules/appsec-ato-groupby-ip/
[7]: /ja/security/default_rules/bl-signup-ratelimit/
[8]: /ja/security/default_rules/bl-account-deletion-ratelimit/
[9]: /ja/security/default_rules/bl-password-reset/
[10]: /ja/security/default_rules/bl-payment-failures/
[11]: https://guid.one/guid
[12]: /ja/security/default_rules/appsec-ato-bf/
[13]: /ja/security/default_rules/distributed-ato-ua-asn/
[14]: https://app.datadoghq.com/security/appsec/inventory/services?tab=capabilities
[15]: /ja/tracing/guide/remote_config

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}
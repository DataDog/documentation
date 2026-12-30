---
description: Trajectory を使用して Claude Code と Codex を Datadog AI Gateway に接続し、他のクライアントや
  Python SDK を設定し、リクエストをアプリケーションやチームに紐付け、トラフィックを確認します。
further_reading:
- link: /ai_gateway/
  tag: ドキュメント
  text: AI Gateway
- link: /integrations/trajectory/
  tag: ドキュメント
  text: Trajectory
title: アプリケーションを AI Gateway に接続
---
{{< callout url="#" btn_hidden="true" header="プレビュー" >}}
AI Gateway はプレビュー版です。
{{< /callout >}}

コーディングエージェントや独自のアプリケーションを AI Gateway に接続します。Claude Code と Codex には [Trajectory](#connect-claude-code-and-codex-with-trajectory) を使用します。他のクライアントや SDK で構築したアプリケーションについては、[クライアントを手動で設定](#configure-clients-manually)および [SDK を使用してアプリケーションを接続](#connect-applications-with-sdks)を参照します。

開始する前に、[はじめに][applications-1]を完了するか、設定済みのモデルまたはルーティングルールへのアクセス権を管理者に依頼してください。機密性の高いコンテンツを送信する前に、[データキャプチャ設定][applications-6]を確認してください。

## Trajectory を使用した Claude Code と Codex の接続{#connect-claude-code-and-codex-with-trajectory}

[Trajectory][applications-26]は、コーディングエージェント向けの Datadog のオープンソース CLI であり、Claude Code と Codex を AI Gateway に接続する推奨方法です。これにより、各エージェントが AI Gateway を使用するように設定され、エージェントの `/model` ピッカーに AI Gateway のモデルが一覧表示され、ブラウザで Datadog にサインインします。

### 開始する前に{#before-you-start}

- 接続するコーディングエージェントをインストールします。対象は Claude Code 2.1.83 以降、または Codex 0.128.0 以降です。Trajectory は、コンピューター上で検出したエージェントのみをセットアップします。
- macOS、Linux、または Windows Subsystem for Linux (WSL) を使用します。ネイティブの Windows はサポートされていません。
- Datadog サイトは US1、US3、US5、EU、AP1、AP2、UK1 のいずれかである必要があります。

### AI Gateway 向けの Trajectory のセットアップ{#set-up-trajectory-for-ai-gateway}

1. インストーラーを実行します。これにより、Trajectory がインストールまたは更新され、Pup (Trajectory がサインインに使用する Datadog CLI) が未インストールの場合はインストールされ、セットアップウィザードで選択したコーディングエージェントに対して AI Gateway が有効になります。インストーラーは Datadog サイトと API キーの入力を求めます。API キーは任意で、指定しない場合、Trajectory はセッションデータをコンピューター上に保存します。AI Gateway のルーティングはどちらの場合も機能します。

   ```shell
   dir="$(mktemp -d)" &&
   curl -fsSL https://raw.githubusercontent.com/datadog-labs/trajectory/main/install.sh -o "$dir/install.sh" &&
   bash "$dir/install.sh" --plugin ai-gateway &&
   export PATH="$HOME/.trajectory/bin:$PATH"
   ```

2. AI Gateway の準備ができていることを確認します: 

   ```shell
   trajectory plugins ai-gateway status
   ```

3. Trajectory 経由で `trajectory claude` または `trajectory codex` を使用してエージェントを起動します。エージェントの `/model` ピッカーには、AI Gateway 経由で使用できるモデルとルーティングルールが一覧表示されます。所属するチームに代わってリクエストを送信するには、[チームを選択](#select-a-team)を参照します。
4. 任意: `trajectory gateway-ui` を実行すると、モデル、ルーティングルール、予算を表示する AI Gateway ダッシュボードが開きます。

`/model` ピッカーに特定のプロバイダーアカウントのモデルだけを表示するには、エージェントの起動時にそのプロバイダーのスラッグを渡します。たとえば、`trajectory claude --provider-slugs <PROVIDER_SLUG>,<PROVIDER_SLUG>` または `trajectory codex --provider-slugs <PROVIDER_SLUG>` を指定します。ルーティングルールはピッカーに残ります。Claude Code の各セッションでは、異なるフィルターを使用できます。Codex のセッションは 1 つのモデルリストを共有するため、フィルターはそのリストを開始した Codex セッションの指定に従い、リストの使用中は後続の Codex セッションで指定したフラグが無視されます。フィルターはピッカーの表示内容のみを変更します: 呼び出せるモデルは引き続き[モデルアクセスポリシー][applications-25]によって決まります。

AI Gateway は `--site` で指定したサイトにサインインします。指定がなければ既存の Pup のサインイン先のサイトを使用し、それもなければ US1 を使用します。インストーラーのウィザードで選択したサイトは使用しません。AI Gateway で誤ったサイトにサインインした場合は、`trajectory plugins ai-gateway login --site <SITE>` を実行します (例: `--site us3.datadoghq.com`)。

後で別のエージェントをインストールした場合は、`trajectory plugins ai-gateway setup --clients <CLIENT>` を実行します。AI Gateway 経由でのエージェントのルーティングを停止するには、`trajectory plugins ai-gateway disable --clients <CLIENT>` を実行します。

AI Gateway 経由で失敗したリクエストは、エージェント自身のプロバイダー認証情報を使用して再試行されません。

### 組織への Trajectory の展開{#roll-out-trajectory-to-your-organization}

チームまたは組織全体を接続するには、各開発者にインストールを依頼する代わりに、Jamf Pro や Microsoft Intune などの MDM (モバイルデバイス管理) 製品を使用して、開発者のコンピューターに Trajectory を展開します。[MDM を使用した Trajectory の展開][applications-27]を参照します。macOS では、展開時にランチャーラッパーをインストールして、通常の `claude` コマンドと `codex` コマンドを Trajectory 経由で起動することもできます。すべてのユーザーについて、サポート対象のコーディングエージェントの `/model` ピッカーに表示されるプロバイダーアカウントを制限するには、展開プロファイルの `frontier-ai-gateway` モジュールに `provider_slugs` を設定します。このリストは、開発者が指定した `--provider-slugs` をすべて置き換えます。

## クライアントの手動設定{#configure-clients-manually}

Trajectory が対象のクライアントをサポートしていない場合、Trajectory をインストールできない場合、または Trajectory が管理しない設定が必要な場合は、クライアントを手動で設定します。各クライアントには、Datadog の認証情報、Datadog サイトのベース URL、使用するリクエストヘッダーが必要です。[リクエストの送信](/ai_gateway/requests/)では、[リクエストの認証](/ai_gateway/requests/#authenticate-requests)、[ベース URL](/ai_gateway/requests/#base-url)、[リクエストヘッダー](/ai_gateway/requests/#request-headers)について説明しています。

特定のプロバイダーモデルをリクエストするには `<PROVIDER_SLUG>/<MODEL_ID>` を、ルーティングルールをリクエストするには `router/<RULE_SLUG>` を使用します。ターゲットは、クライアントのリクエスト形式をネイティブで、または API 変換を通じてサポートしている必要があります。[変換](/ai_gateway/requests/#api-translation)は各 API の一部をサポートし、利用できるクライアント機能はターゲットによって異なります。

### シェルのセットアップ{#set-up-your-shell}

以下のシェルの例では、Bash または Zsh を使用します。シークレットマネージャーから Datadog トークンを `DD_AI_GATEWAY_TOKEN` に読み込み、モデル識別子を設定します: 

```shell
export DD_AI_GATEWAY_MODEL="<PROVIDER_SLUG>/<MODEL_ID>"
```

<!-- vale Datadog.headings = NO -->
### Claude Code {#claude-code}
<!-- vale Datadog.headings = YES -->

Trajectory がこれらすべてを設定します。[Trajectory](#connect-claude-code-and-codex-with-trajectory) を使用できない場合にのみ、Claude Code を手動で設定します。

すべてのセッションで Claude Code を接続するには、ユーザー設定ファイル `~/.claude/settings.json` の `env` ブロックに AI Gateway の設定を追加します。必要に応じてファイルを作成し、既存の `env` ブロックにある他のキーはそのまま保持します: 

```json
{
  "env": {
    "ANTHROPIC_BASE_URL": "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai",
    "ANTHROPIC_AUTH_TOKEN": "<DATADOG_ACCESS_TOKEN>",
    "ANTHROPIC_MODEL": "<PROVIDER_SLUG>/<MODEL_ID>",
    "ANTHROPIC_DEFAULT_SONNET_MODEL": "<PROVIDER_SLUG>/<MODEL_ID>",
    "ANTHROPIC_DEFAULT_OPUS_MODEL": "<PROVIDER_SLUG>/<MODEL_ID>",
    "ANTHROPIC_DEFAULT_HAIKU_MODEL": "<PROVIDER_SLUG>/<MODEL_ID>",
    "ANTHROPIC_DEFAULT_FABLE_MODEL": "<PROVIDER_SLUG>/<MODEL_ID>",
    "ANTHROPIC_CUSTOM_MODEL_OPTION": "<PROVIDER_SLUG>/<MODEL_ID>",
    "ANTHROPIC_CUSTOM_HEADERS": "x-dd-tag-ml_app: claude-code"
  }
}
```

各モデル変数を、承認済みの AI Gateway モデルまたはルーティングルールに設定します。Claude Code はサブエージェントやバックグラウンドタスクに Sonnet、Opus、Haiku、Fable のエイリアスを使用するため、マッピングされていないエイリアスを介したリクエストはプロバイダーのプレフィックスなしで AI Gateway に到達し、`model_not_found` で失敗します。`ANTHROPIC_CUSTOM_MODEL_OPTION` はモデルを `/model` ピッカーに追加します。このファイルにはトークンが保持されるため、共有プロジェクト設定やソース管理には含めないでください。Claude Code が AI Gateway トークンの代わりに使用する可能性があるため、シェルで `ANTHROPIC_API_KEY` が設定されていないことを確認してください。

代わりに 1 つのターミナルで AI Gateway を試すには、設定をエクスポートして Claude Code を起動します: 

```shell
unset ANTHROPIC_API_KEY
unset CLAUDE_CODE_USE_BEDROCK CLAUDE_CODE_USE_VERTEX CLAUDE_CODE_USE_FOUNDRY CLAUDE_CODE_USE_ANTHROPIC_AWS
export ANTHROPIC_BASE_URL="https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai"
export ANTHROPIC_AUTH_TOKEN="$DD_AI_GATEWAY_TOKEN"
export ANTHROPIC_MODEL="$DD_AI_GATEWAY_MODEL"
export ANTHROPIC_CUSTOM_MODEL_OPTION="$DD_AI_GATEWAY_MODEL"
export ANTHROPIC_DEFAULT_SONNET_MODEL="$DD_AI_GATEWAY_MODEL"
export ANTHROPIC_DEFAULT_OPUS_MODEL="$DD_AI_GATEWAY_MODEL"
export ANTHROPIC_DEFAULT_HAIKU_MODEL="$DD_AI_GATEWAY_MODEL"
export ANTHROPIC_DEFAULT_FABLE_MODEL="$DD_AI_GATEWAY_MODEL"
export ANTHROPIC_CUSTOM_HEADERS="x-dd-tag-ml_app: claude-code"
claude
```

この例では、接続テストのためにモデルエイリアスを1つの承認済みターゲットにマッピングしています。それらのエイリアスに異なるモデルを使用するには、各変数を承認済みの AI Gateway モデルまたはルーティングルールに設定します。[Claude Code モデル設定][applications-19]を参照します。

この例では、このターミナルで API キーとクラウドプロバイダーのセレクターをクリアし、AI Gateway の認証情報を使って Messages エンドポイントを使用します。`/status` を実行し、AI Gateway のベース URL と `ANTHROPIC_AUTH_TOKEN` の認証情報ソースを確認します。管理設定はローカル設定を上書きする場合があります。その他のクライアントサーフェスおよび永続的な設定については、[Claude Code ゲートウェイ設定][applications-16]を参照します。トークンを共有プロジェクト設定に含めないでください。

AI Gateway の使用を停止するには、`~/.claude/settings.json` から設定を削除します。

<!-- vale Datadog.headings = NO -->
### Codex {#codex}
<!-- vale Datadog.headings = YES -->

Trajectoryは、CodexがAI Gatewayモデルに必要とするモデルカタログを含め、これらすべてを自動的に設定します。[Trajectory](#connect-claude-code-and-codex-with-trajectory) を使用できない場合にのみ、Codex を手動で設定します。

以下の設定で、モデルのプレースホルダーを先ほど選択した識別子に置き換えます。トップレベルの設定は最初の TOML テーブルの前に置き、重複する定義を追加せずに既存のキーを更新します。設定を `~/.codex/config.toml` にマージします: 

```toml
model = "<PROVIDER_SLUG>/<MODEL_ID>"
model_provider = "datadog"

[model_providers.datadog]
name = "Datadog AI Gateway"
base_url = "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1"
wire_api = "responses"
env_key = "DD_AI_GATEWAY_TOKEN"
requires_openai_auth = false
supports_websockets = false
http_headers = { "x-dd-tag-ml_app" = "codex" }
```

`DD_AI_GATEWAY_TOKEN` を使用できるターミナルから `codex` を起動します。`env_key`設定は、そのトークンを`Authorization: Bearer`として送信します。AI Gateway は HTTP とサーバー送信イベント (SSE) を介した Responses をサポートしているため、`supports_websockets = false` を維持します。

AI GatewayのモデルIDと`router/<RULE_SLUG>`の識別子は、Codexのモデルカタログと一致しない場合があります。Codex が認識しない識別子については、モデルの指示、コンテキスト制限、ツール機能を含む対応するカタログエントリを用意します。これにより、一般的なモデル設定を回避できます。管理者からローカルカタログが提供されている場合は、最初の TOML テーブルより前にその絶対パスを追加します: 

```toml
model_catalog_json = "<ABSOLUTE_PATH_TO_CODEX_MODEL_CATALOG>"
```

カタログエントリの `slug` は `model` と一致している必要があります。AI Gatewayのモデル一覧レスポンスは、Codexモデルカタログではありません。[Codex モデルカタログの設定][applications-20]を参照します。

デフォルトでは、Codexは各Responsesリクエストにホストされた`web_search`ツールを追加します。OpenAIプロバイダーが検索を実行し、API変換がそれをAnthropicのウェブ検索としてAnthropicプロバイダーに渡します。他のプロバイダーの場合、AI Gateway はそのツールを除外して `web_search_omitted` 警告を返し、モデルは検索せずに回答します。[API変換](/ai_gateway/requests/#api-translation)を参照してください。モデルのツール一覧からこのツールを完全に削除するには、最初のTOMLテーブルの前に`web_search = "disabled"`を追加してください。

OpenAIモデルの場合、Codexは代わりに検索をAI Gatewayのスタンドアロン検索エンドポイントに送信できます。`supports_standalone_web_search = true`をプロバイダーに追加し、`[features]`の下に`standalone_web_search = true`を設定します。OpenAI モデルを使用する場合にのみ有効にします。その場合、Codex は `web_search` ツールの送信を停止し、AI Gateway はスタンドアロン検索を他のプロバイダーには送信しません。Codexでは、スタンドアロン検索は開発中とされています。

明示的に指定したときだけAI Gatewayを使用するには、プロバイダーをトップレベルの`model_provider`ではなくプロファイルに入れ、`codex --profile <PROFILE>`を指定してCodexを起動します。[Codex構成プロファイル][applications-28]を参照してください。デスクトップの環境変数と構成オプションについては、[Codexゲートウェイ構成][applications-17]を参照してください。

### その他のコーディングエージェント{#other-coding-agents}

ベースURLとリクエストヘッダーを設定できるコーディングエージェントであれば、AI Gatewayに接続できます。エージェントが対応する API 形式の [ベース URL](/ai_gateway/requests/#base-url) を使用し、Datadog の認証情報をベアラートークンとして送信し、必要な [リクエストヘッダー](/ai_gateway/requests/#request-headers) を追加します。[セッション信号](/ai_gateway/routing/#session-signals) で、エージェントが送信するセッションヘッダーを確認します。セッションヘッダーを送信しない場合は、`x-session-id` を会話ごとに一意の値に設定します。

## SDKを使用してアプリケーションを接続する{#connect-applications-with-sdks}

SDKを使用して、独自のアプリケーションからAI Gatewayを呼び出します。サービスワークロードには、サービスアクセストークン、または AWS の [Workload Identity Federation](#authenticate-aws-workloads-with-workload-identity-federation) を使用します。

<!-- vale Datadog.headings = NO -->
### OpenAI Python SDK {#openai-python-sdk}
<!-- vale Datadog.headings = YES -->

OpenAI Python SDKのベースURLをAI Gatewayに設定し、DatadogトークンをAPIキーとして使用します。この例ではResponses APIを使用します。

SDK をインストールします: 

```shell
python -m pip install openai
```

以下を `gateway_example.py` として保存します: 

```python
import os

from openai import OpenAI

client = OpenAI(
    api_key=os.environ["DD_AI_GATEWAY_TOKEN"],
    base_url="https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1",
    default_headers={"x-dd-tag-ml_app": "my-application"},
)

response = client.responses.create(
    model=os.environ["DD_AI_GATEWAY_MODEL"],
    input="Reply with exactly: Gateway connected.",
)
print(response.output_text)
```

トークンとモデルを設定したターミナルから`python gateway_example.py`を実行します。SDKのオプションについては、[OpenAI Python SDKリファレンス][applications-18]を参照してください。AI Gatewayおよび選択したターゲットでサポートされている推論操作のみが利用可能です。

HTTP 経由でサーバー送信イベント (SSE) を使用してレスポンスをストリーミングするには、リクエストと print 文を以下のように置き換えます: 

```python
stream = client.responses.create(
    model=os.environ["DD_AI_GATEWAY_MODEL"],
    input="Reply with exactly: Gateway connected.",
    stream=True,
)
for event in stream:
    if event.type == "response.output_text.delta":
        print(event.delta, end="", flush=True)
    elif event.type in {"error", "response.failed", "response.incomplete"}:
        raise RuntimeError(event)
print()
```

ストリームの失敗およびHTTPエラーを処理します。HTTP `200`を受信しても、ストリームが正常に完了したとは限りません。

<!-- vale Datadog.headings = NO -->
### Anthropic Python SDK {#anthropic-python-sdk}
<!-- vale Datadog.headings = YES -->

SDK をインストールします: 

```shell
python -m pip install anthropic
```

Datadogトークンをベアラートークンとして送信するには、`auth_token`を設定します。SDK が `/v1/messages` を付加するため、ベース URL には `/ai` を使用します。以下を `anthropic_example.py` として保存します: 

```python
import os

from anthropic import Anthropic

client = Anthropic(
    auth_token=os.environ["DD_AI_GATEWAY_TOKEN"],
    base_url="https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai",
    default_headers={"x-dd-tag-ml_app": "my-application"},
)

message = client.messages.create(
    model=os.environ["DD_AI_GATEWAY_MODEL"],
    max_tokens=128,
    messages=[{"role": "user", "content": "Reply with exactly: Gateway connected."}],
)
for block in message.content:
    if block.type == "text":
        print(block.text)
```

トークンとモデルを設定したターミナルから`python anthropic_example.py`を実行します。AI Gatewayおよび選択したモデルでサポートされている推論操作のみが利用可能です。クライアントオプションについては、[Anthropic Python SDKドキュメント][applications-21]を参照してください。

<!-- vale Datadog.headings = NO -->
## ワークロードIDフェデレーションでAWSワークロードを認証する{#authenticate-aws-workloads-with-workload-identity-federation}
<!-- vale Datadog.headings = YES -->

[Workload Identity Federation][applications-22] (WIF) を使用すると、AWS で実行されているアプリケーションは、その AWS ロールを有効期間の短い Datadog トークンと交換します。そのトークンを`Authorization: Bearer <WIF_TOKEN>`としてAI Gatewayに送信します。アプリケーション用のDatadog認証情報を作成、保存、またはローテーションする必要はありません。

### AWSロールをサービスアカウントにマッピングする{#map-the-aws-role-to-a-service-account}

1. [AWS インテグレーション][applications-23]を使用して、アプリケーションの AWS アカウントを Datadog に接続します。
2. アプリケーション用の[サービスアカウントを作成][applications-24]し、`ai_gateway_usage` を許可するロールを付与します。アプリケーションごとにサービスアカウントを作成することで、使用量をそれぞれのアプリケーションに紐づけ、個別の[モデルアクセス][applications-25]と[予算][applications-4]を設定できます。
3. アプリケーションの環境から、引き受けたロールの ARN を確認します: 

   ```shell
   aws sts get-caller-identity --query Arn --output text
   ```

   ARNは`arn:aws:sts::<ACCOUNT_ID>:assumed-role/<ROLE_NAME>/<SESSION_NAME>`という形式になります。IAM ロールの ARN (`arn:aws:iam::<ACCOUNT_ID>:role/<ROLE_NAME>`) ではなく、この引き受けたロールの ARN を使用します。
4. [**Organization Settings > Workload Identity Federation > Identity Mappings**](組織設定 > Workload Identity Federation > ID マッピング)に移動し、[**New Mapping**](新しいマッピング)をクリックします。[**AWS**](AWS)を選択し、ソースパターンとして `arn:aws:sts::<ACCOUNT_ID>:assumed-role/<ROLE_NAME>/*` を入力し、ターゲット ID としてサービスアカウントを選択します。`*`は、Amazon ECSおよびAmazon EKSが生成する任意のセッション名と一致します。
5. [**Workload Identity Federation**]ページから組織の UUID をコピーします。

マッピングを作成するには、`workload_identity_federation_write`権限が必要です。設定の全手順については、[Workload Identity Federation][applications-22]を参照してください。

### アプリケーションでトークンを取得する{#get-a-token-in-your-application}

PythonおよびGo用のDatadog APIクライアントがトークン交換を実行します。アプリケーションのAWSロールには、追加のAWS権限は必要ありません。各例では、トークンが期限切れになる直前までトークンを再利用し、その後新しいトークンを要求します。

{{< tabs >}}
{{% tab "Python" %}}

パッケージをインストールします: 

```shell
python -m pip install datadog-api-client boto3 openai anthropic
```

以下を `datadog_wif.py` として保存します。Datadog API クライアントは、環境変数からのみ AWS 認証情報を読み取ります。`BotoAWSAuth` は、EC2 インスタンスプロファイル、Amazon ECS タスクロール、Amazon EKS サービスアカウントロールなど、boto3 が見つけた認証情報を代わりに Datadog API クライアントに渡します: 

```python
import threading
from datetime import datetime, timedelta

import boto3
from datadog_api_client import Configuration
from datadog_api_client.aws import PROVIDER_AWS, AWSAuth, AWSCredentials
from datadog_api_client.delegated_auth import DelegatedTokenConfig


class BotoAWSAuth(AWSAuth):
    """Signs the token exchange with the AWS credentials that boto3 finds."""

    def __init__(self, session=None, aws_region=None):
        super().__init__(aws_region=aws_region)
        self._session = session or boto3.Session()

    def get_credentials(self) -> AWSCredentials:
        creds = self._session.get_credentials().get_frozen_credentials()
        return AWSCredentials(creds.access_key, creds.secret_key, creds.token)


class DatadogToken:
    """Holds a short-lived Datadog token and refreshes it before it expires."""

    def __init__(self, org_uuid: str, site: str, refresh_margin=timedelta(minutes=2)):
        self._api_config = Configuration(host=f"https://api.{site}")
        self._auth = BotoAWSAuth()
        self._config = DelegatedTokenConfig(org_uuid, PROVIDER_AWS, self._auth)
        self._margin = refresh_margin
        self._creds = None
        self._lock = threading.Lock()

    def get(self) -> str:
        with self._lock:
            if self._creds is None or datetime.now() >= self._creds.expiration - self._margin:
                self._creds = self._auth.authenticate(self._config, self._api_config)
            return self._creds.delegated_token
```

`with_options` を使用して、各リクエストで現在のトークンを渡します。OpenAI Python SDK を使用する場合: 

```python
import os

from openai import OpenAI

from datadog_wif import DatadogToken

site = os.environ["DD_SITE"]
token = DatadogToken(org_uuid=os.environ["DD_ORG_UUID"], site=site)

client = OpenAI(
    api_key="unused",  # replaced with a Datadog token on each request
    base_url=f"https://ai-gateway.{site}/ai/v1",
)

response = client.with_options(api_key=token.get()).responses.create(
    model=os.environ["DD_AI_GATEWAY_MODEL"],
    input="Reply with exactly: Gateway connected.",
)
print(response.output_text)
```

Anthropic Python SDK を使用する場合: 

```python
import os

from anthropic import Anthropic

from datadog_wif import DatadogToken

site = os.environ["DD_SITE"]
token = DatadogToken(org_uuid=os.environ["DD_ORG_UUID"], site=site)

client = Anthropic(
    auth_token="unused",  # replaced with a Datadog token on each request
    base_url=f"https://ai-gateway.{site}/ai",
)

message = client.with_options(auth_token=token.get()).messages.create(
    model=os.environ["DD_AI_GATEWAY_MODEL"],
    max_tokens=128,
    messages=[{"role": "user", "content": "Reply with exactly: Gateway connected."}],
)
for block in message.content:
    if block.type == "text":
        print(block.text)
```

{{% /tab %}}
{{% tab "Go" %}}

モジュールを追加します: 

```shell
go get github.com/DataDog/datadog-api-client-go/v2 github.com/aws/aws-sdk-go-v2/config
```

Datadog API クライアントは、リクエストコンテキストから AWS 認証情報を読み取ります。`DatadogToken` は、EC2 インスタンスプロファイル、Amazon ECS タスクロール、Amazon EKS サービスアカウントロールなど、AWS SDK が見つけた認証情報を Datadog API クライアントに渡します: 

```go
package main

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"os"
	"sync"
	"time"

	datadog "github.com/DataDog/datadog-api-client-go/v2/api/datadog"
	"github.com/aws/aws-sdk-go-v2/config"
)

// DatadogToken holds a short-lived Datadog token and refreshes it before it expires.
type DatadogToken struct {
	Site    string
	OrgUUID string

	mu      sync.Mutex
	token   string
	expires time.Time
}

func (t *DatadogToken) Get(ctx context.Context) (string, error) {
	t.mu.Lock()
	defer t.mu.Unlock()
	if t.token != "" && time.Until(t.expires) > 2*time.Minute {
		return t.token, nil
	}
	awsCfg, err := config.LoadDefaultConfig(ctx)
	if err != nil {
		return "", err
	}
	creds, err := awsCfg.Credentials.Retrieve(ctx)
	if err != nil {
		return "", err
	}
	ctx = context.WithValue(ctx, datadog.ContextServerVariables, map[string]string{"site": t.Site})
	ctx = context.WithValue(ctx, datadog.ContextAWSVariables, map[string]string{
		datadog.AWSAccessKeyIdName:     creds.AccessKeyID,
		datadog.AWSSecretAccessKeyName: creds.SecretAccessKey,
		datadog.AWSSessionTokenName:    creds.SessionToken,
	})
	cfg := &datadog.DelegatedTokenConfig{
		OrgUUID:      t.OrgUUID,
		Provider:     datadog.ProviderAWS,
		ProviderAuth: &datadog.AWSAuth{},
	}
	res, err := cfg.ProviderAuth.Authenticate(ctx, cfg)
	if err != nil {
		return "", err
	}
	t.token, t.expires = res.DelegatedToken, res.Expiration
	return t.token, nil
}

func main() {
	ctx := context.Background()
	site := os.Getenv("DD_SITE")
	token := &DatadogToken{Site: site, OrgUUID: os.Getenv("DD_ORG_UUID")}

	bearer, err := token.Get(ctx)
	if err != nil {
		fmt.Fprintln(os.Stderr, "get Datadog token:", err)
		os.Exit(1)
	}

	body, _ := json.Marshal(map[string]any{
		"model": os.Getenv("DD_AI_GATEWAY_MODEL"),
		"input": "Reply with exactly: Gateway connected.",
	})
	req, _ := http.NewRequestWithContext(ctx, http.MethodPost,
		"https://ai-gateway."+site+"/ai/v1/responses", bytes.NewReader(body))
	req.Header.Set("Authorization", "Bearer "+bearer)
	req.Header.Set("Content-Type", "application/json")

	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		fmt.Fprintln(os.Stderr, "call AI Gateway:", err)
		os.Exit(1)
	}
	defer resp.Body.Close()
	out, _ := io.ReadAll(resp.Body)
	fmt.Println(resp.Status, string(out))
}
```

{{% /tab %}}
{{< /tabs >}}

`DD_SITE` を Datadog サイトに設定し ({{< region-param key="dd_site" code="true" >}})、`DD_ORG_UUID` を組織の UUID に、`DD_AI_GATEWAY_MODEL` をモデル識別子に設定します。次に、AWS ロールを持つ環境でサンプルを実行します。

トークン交換が `401` を返す場合、アプリケーションのロールに一致するマッピングはありません。ソースパターンが引き受けたロールの ARN を使用していること、および AWS アカウントが AWS インテグレーションを通じて接続されていることを確認します。AI Gateway が `403` を返す場合、サービスアカウントが `ai_gateway_usage` を許可しており、モデルへのアクセス権を持っていることを確認します。

## リクエストのアプリケーションへの紐付け {#attribute-requests-to-an-application}

デフォルトでは、AI Gateway のトレースは `datadog-ai-gateway` アプリケーションの下に表示されます。アプリケーション名を変更するには、`x-dd-tag-ml_app: <VALUE>` リクエストヘッダーを送信します。Agent Observability は名前を小文字で保存し、スペースやほとんどの記号をアンダースコアに置き換えるため、値には小文字、数字、ハイフン、アンダースコアを使用します。

Agent Observability のトレースコンテキストを AI Gateway に伝播するアプリケーションはデフォルトの例外であり、ヘッダーがない場合、AI Gateway のスパンにはそのアプリケーション名が使用されます。

アプリケーション名は、キャプチャされたプロンプトとレスポンスを誰が読み取れるかを定義することもできます。[キャプチャされたコンテンツを表示できるユーザーを制限する](/ai_gateway/security/#restrict-who-can-view-captured-content) を参照します。

[リクエストを検証する](/ai_gateway/getting_started/#verify-the-request) (Agent Observability 内)。記録されるコンテンツは、有効な [データキャプチャ設定](/ai_gateway/security/#configure-data-capture) によって異なります。

## チームの選択 {#select-a-team}

所属するチームにリクエストを紐付けるには、クライアントのリクエストヘッダーに `x-ai-gateway-team: <TEAM_SLUG>` を追加します: 

- **Trajectory:** エージェントの起動時に `--gateway-team <TEAM_SLUG>` を追加します。例: `trajectory claude --gateway-team <TEAM_SLUG>`。Trajectory は、チームと、エージェント自身のヘッダー設定で設定した `x-dd-tag-*` タグも保持します。
- **Claude Code:** 両方のヘッダーを別々の行に設定します: `export ANTHROPIC_CUSTOM_HEADERS=$'x-dd-tag-ml_app: claude-code\nx-ai-gateway-team: <TEAM_SLUG>'`。
- **Codex:** プロバイダーの `http_headers` マップに `"x-ai-gateway-team" = "<TEAM_SLUG>"` を追加します。
- **SDK:** `default_headers` に `"x-ai-gateway-team": "<TEAM_SLUG>"` を追加します。

チームの選択は、[予算][applications-4]、[レート制限][applications-5]、[データキャプチャ][applications-6]の適用条件との照合に影響します。モデルへのアクセス権を付与するものではありません。

チームを選択しない場合、リクエストは直接所属するすべてのチームの予算とレート制限に一致し、その全コストが各チームに対してカウントされます。

## アプリケーションの確認 {#verify-your-application}

1. 直接または Trajectory 経由で起動した Claude Code または Codex で、`Reply with exactly: Gateway connected.` を送信します。SDK の例でも同じプロンプトを送信します。成功したレスポンスに `Gateway connected.` があるか確認します。
2. [Agent Observability トレース][applications-traces]を開き、リクエストが含まれる時間範囲を選択します。
3. アプリケーション名でフィルタリングします。例では、アプリケーションを `claude-code`、`codex`、または `my-application` に設定しています。
4. 呼び出し元、リクエストの処理に使用されたモデル、およびプロバイダーを確認します。ルーティングルールの場合は、リクエストを処理した宛先を確認します。

## クライアント接続のトラブルシューティング {#troubleshoot-client-connections}

| 症状 | 確認事項 |
|---|---|
| Trajectory が AI Gateway 経由でエージェントをルーティングしない | `trajectory plugins ai-gateway status` を実行します。セットアップ中にエージェントが選択されていること、および `trajectory claude` または `trajectory codex` で起動したことを確認します。|
| Trajectory でサインインしていないと報告される | `trajectory plugins ai-gateway login` を実行します。|
| Trajectory のセットアップまたは起動が他の理由で失敗する | `trajectory plugins ai-gateway doctor` を実行し、その結果に従います。|
| リクエストが HTTP `401` または `403` |  を返す `ai_gateway_usage` 権限、Datadog サイト、トークン、モデルへのアクセス権を確認します。Claude Code の場合は、Datadog トークンがベアラートークンとして送信されるように `ANTHROPIC_AUTH_TOKEN` を使用します。|
| 不明なモデル、または条件を満たすターゲットがない | 完全な `<PROVIDER_SLUG>/<MODEL_ID>` または `router/<RULE_SLUG>` の識別子を使用します。ターゲットのリクエスト形式と呼び出し元のアクセス権を確認します。Claude Code の場合は、メインモデルだけでなくモデルエイリアスの変数も確認します。|
| 不正なリクエストパス | Claude Code および Anthropic SDK には `/ai` を、Codex および OpenAI SDK には `/ai/v1` を使用します。ベース URL にリクエストパスを追加しません。|
| Codex が `websocket_not_supported` |  を返す `supports_websockets = false` を選択したプロバイダーに設定します。|
| Codex が汎用モデル設定を使用する | モデルカタログが Codex のバージョンと互換性があること、およびその `slug` が AI Gateway のモデル識別子と一致していることを確認します。カタログを変更した後、Codex を再起動します。|
| Claude Code が認証の競合を報告する | `/logout` を実行して保存された Claude アカウントのログイン情報を消去し、AI Gateway の環境変数を使用して再起動します。|
| クライアントが構成済みの AI Gateway を使用しない | クライアントの有効な設定と認証情報のソースを確認します。シェルでエクスポートした環境変数は、そのシェルから起動したプロセスに適用されますが、デスクトップアプリでは環境変数を別途設定する必要がある場合があります。|

AI Gateway のエラーコードについては、[AI Gateway のトラブルシューティング][applications-7]を参照します。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[applications-1]: /ai_gateway/getting_started/
[applications-traces]: https://app.datadoghq.com/llm/traces
[applications-4]: /ai_gateway/spend_controls/#set-budgets
[applications-5]: /ai_gateway/spend_controls/#set-rate-limits
[applications-6]: /ai_gateway/security/#configure-data-capture
[applications-7]: /ai_gateway/troubleshooting/
[applications-16]: https://code.claude.com/docs/en/llm-gateway-connect
[applications-17]: https://learn.chatgpt.com/docs/enterprise/connect-to-a-gateway
[applications-18]: https://developers.openai.com/api/reference/python
[applications-19]: https://code.claude.com/docs/en/model-config
[applications-20]: https://learn.chatgpt.com/docs/enterprise/roll-out-a-gateway
[applications-21]: https://platform.claude.com/docs/en/cli-sdks-libraries/overview
[applications-22]: /account_management/workload_identity_federation/
[applications-23]: /integrations/amazon_web_services/
[applications-24]: /account_management/org_settings/service_accounts/
[applications-25]: /ai_gateway/access_control/
[applications-26]: /integrations/trajectory/
[applications-27]: /integrations/trajectory/#step-2-roll-out-trajectory-with-mdm
[applications-28]: https://developers.openai.com/codex/config-advanced#profiles
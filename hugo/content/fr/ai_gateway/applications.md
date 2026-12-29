---
description: Connectez Claude Code et Codex à Datadog AI Gateway avec Trajectory,
  configurez d'autres clients et SDK Python, attribuez les requêtes aux applications
  et aux équipes, et vérifiez le trafic.
further_reading:
- link: /ai_gateway/
  tag: Documentation
  text: Passerelle IA
- link: /integrations/trajectory/
  tag: Documentation
  text: Trajectory
title: Connecter des applications à AI Gateway
---
{{< callout url="#" btn_hidden="true" header="Preview" >}}
AI Gateway est en préversion.
{{< /callout >}}

Connectez des agents de codage et vos propres applications à AI Gateway. Pour Claude Code et Codex, utilisez [Trajectory](#connect-claude-code-and-codex-with-trajectory) : il configure l'agent et vous connecte à Datadog, sans jeton d'accès à gérer. Pour les autres clients et pour les applications créées avec un SDK, consultez [Configurer les clients manuellement](#configure-clients-manually) et [Connecter des applications avec des SDK](#connect-applications-with-sdks).

Avant de commencer, terminez [Premiers pas][applications-1] ou demandez à votre administrateur l'accès à un modèle configuré ou à une règle de routage. Examinez le [paramètre de capture de données][applications-6] avant d'envoyer du contenu sensible.

## Connecter Claude Code et Codex avec Trajectory {#connect-claude-code-and-codex-with-trajectory}

[Trajectory][applications-26], l'interface de ligne de commande open source de Datadog pour les agents de codage, est la méthode recommandée pour connecter Claude Code et Codex à AI Gateway. Il configure chaque agent pour utiliser AI Gateway, répertorie vos modèles AI Gateway dans le sélecteur `/model` de l'agent et vous connecte à Datadog dans le navigateur.

### Avant de commencer {#before-you-start}

- Installez les agents de codage que vous souhaitez connecter : Claude Code 2.1.83 ou version ultérieure, ou Codex 0.128.0 ou version ultérieure. Trajectory ne configure que les agents qu'il trouve sur votre ordinateur.
- Utilisez macOS, Linux ou le sous-système Windows pour Linux (WSL). Windows natif n'est pas pris en charge.
- Votre site Datadog doit être US1, US3, US5, EU, AP1, AP2 ou UK1.

### Configurer Trajectory pour AI Gateway {#set-up-trajectory-for-ai-gateway}

1. Exécutez le programme d'installation. Il installe ou met à jour Trajectory, installe Pup (l'interface de ligne de commande Datadog que Trajectory utilise pour vous connecter) s'il est manquant, et active AI Gateway pour les agents de codage que vous choisissez dans son assistant de configuration. Le programme d'installation demande votre site Datadog et une clé d'API. La clé d'API est facultative : sans elle, Trajectory conserve ses données de session sur votre ordinateur. Le routage AI Gateway fonctionne dans les deux cas.

   ```shell
   dir="$(mktemp -d)" &&
   curl -fsSL https://raw.githubusercontent.com/datadog-labs/trajectory/main/install.sh -o "$dir/install.sh" &&
   bash "$dir/install.sh" --plugin ai-gateway &&
   export PATH="$HOME/.trajectory/bin:$PATH"
   ```

2. Vérifiez qu'AI Gateway est prêt :

   ```shell
   trajectory plugins ai-gateway status
   ```

3. Démarrez l'agent via Trajectory avec `trajectory claude` ou `trajectory codex`. Le sélecteur `/model` de l'agent répertorie les modèles et les règles de routage que vous pouvez utiliser via AI Gateway. Pour envoyer des requêtes au nom d'une équipe à laquelle vous appartenez, consultez [Sélectionner une équipe](#select-a-team).
4. Facultatif : exécutez `trajectory gateway-ui` pour ouvrir le dashboard AI Gateway avec vos modèles, règles de routage et budgets.

Pour ne lister que les modèles de certains comptes de fournisseurs dans le sélecteur `/model`, transmettez leurs slugs de fournisseur lorsque vous démarrez l'agent, par exemple `trajectory claude --provider-slugs <PROVIDER_SLUG>,<PROVIDER_SLUG>` ou `trajectory codex --provider-slugs <PROVIDER_SLUG>`. Les règles de routage restent dans le sélecteur. Chaque session Claude Code peut utiliser un filtre différent. Les sessions Codex partagent une liste de modèles, donc le filtre provient de la session Codex qui la démarre, et les sessions Codex ultérieures ignorent leur indicateur pendant que cette liste est utilisée. Le filtre modifie uniquement ce que le sélecteur affiche : les [politiques d'accès aux modèles][applications-25] déterminent toujours les modèles que vous pouvez appeler.

AI Gateway vous connecte au site que vous transmettez avec `--site`, ou sinon au site de votre connexion Pup existante, ou sinon à US1. Il n'utilise pas le site que vous choisissez dans l'assistant de l'installateur. Si AI Gateway vous a connecté au mauvais site, exécutez `trajectory plugins ai-gateway login --site <SITE>`, par exemple `--site us3.datadoghq.com`.

Si vous installez un autre agent plus tard, exécutez `trajectory plugins ai-gateway setup --clients <CLIENT>`. Pour arrêter de router un agent via AI Gateway, exécutez `trajectory plugins ai-gateway disable --clients <CLIENT>`.

Une requête qui échoue via AI Gateway n'est pas réessayée avec les propres identifiants de fournisseur de l'agent.

### Déployer Trajectory dans votre organisation {#roll-out-trajectory-to-your-organization}

Pour connecter une équipe ou une organisation entière, déployez Trajectory sur les ordinateurs des développeurs avec votre produit MDM, tel que Jamf Pro ou Microsoft Intune, au lieu de demander à chaque développeur de l'installer. Consultez [Déployer Trajectory avec MDM][applications-27]. Sur macOS, le déploiement peut également installer des wrappers de lancement, afin que les commandes `claude` et `codex` ordinaires démarrent via Trajectory. Pour limiter les comptes de fournisseur qui apparaissent dans les sélecteurs `/model` des agents de codage pris en charge pour tout le monde, définissez `provider_slugs` pour le module `frontier-ai-gateway` dans le profil de déploiement. Cette liste remplace tout `--provider-slugs` qu'un développeur transmet.

## Configurer les clients manuellement {#configure-clients-manually}

Configurez vous-même un client lorsque Trajectory ne le prend pas en charge, lorsque vous ne pouvez pas installer Trajectory ou lorsque vous avez besoin de paramètres qu'il ne gère pas. Chaque client nécessite un identifiant Datadog, l'URL de base de votre site Datadog et tous les en-têtes de requête que vous utilisez. [Envoyer des requêtes](/ai_gateway/requests/) décrit chacun d'eux : [Authentifier les requêtes](/ai_gateway/requests/#authenticate-requests), [URL de base](/ai_gateway/requests/#base-url) et [En-têtes de requête](/ai_gateway/requests/#request-headers).

Demandez un modèle avec `<PROVIDER_SLUG>/<MODEL_ID>` pour un modèle de fournisseur spécifique, ou `router/<RULE_SLUG>` pour une règle de routage. La cible doit prendre en charge le format de requête du client, soit nativement, soit par traduction d'API. [Traduction](/ai_gateway/requests/#api-translation) prend en charge un sous-ensemble de chaque API ; les fonctionnalités client disponibles dépendent de la cible.

### Configurer votre shell {#set-up-your-shell}

Les exemples de shell suivants utilisent Bash ou Zsh. Chargez votre jeton Datadog depuis votre gestionnaire de secrets dans `DD_AI_GATEWAY_TOKEN`, puis définissez l'identifiant du modèle :

```shell
export DD_AI_GATEWAY_MODEL="<PROVIDER_SLUG>/<MODEL_ID>"
```

<!-- vale Datadog.headings = NO -->
### Claude Code {#claude-code}
<!-- vale Datadog.headings = YES -->

Trajectory définit tout cela pour vous. Configurez Claude Code manuellement uniquement lorsque vous ne pouvez pas utiliser [Trajectory](#connect-claude-code-and-codex-with-trajectory).

Pour connecter Claude Code à chaque session, ajoutez les paramètres AI Gateway au bloc `env` de votre fichier de paramètres utilisateur, `~/.claude/settings.json`. Créez le fichier si nécessaire et conservez les autres clés dans un bloc `env` existant :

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

Définissez chaque variable de modèle sur un modèle AI Gateway approuvé ou une règle de routage. Claude Code utilise les alias Sonnet, Opus, Haiku et Fable pour les sous-agents et les tâches en arrière-plan, donc une requête via un alias non mappé atteint AI Gateway sans préfixe de fournisseur et échoue avec `model_not_found`. `ANTHROPIC_CUSTOM_MODEL_OPTION` ajoute le modèle au sélecteur `/model`. Ce fichier contient votre jeton, alors ne le placez ni dans les paramètres de projet partagés ni dans un système de gestion de versions du code source. Assurez-vous que `ANTHROPIC_API_KEY` n'est pas défini dans votre shell, car Claude Code peut l'utiliser à la place du jeton AI Gateway.

Pour essayer plutôt AI Gateway dans un seul terminal, exportez les paramètres et démarrez Claude Code :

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

Cet exemple associe les alias de modèle à une cible approuvée pour le test de connexion. Pour utiliser des modèles différents pour ces alias, définissez chaque variable sur un modèle AI Gateway approuvé ou une règle de routage. Consultez [Configuration du modèle Claude Code][applications-19].

L'exemple efface les sélecteurs de clé d'API et de fournisseur cloud dans ce terminal pour utiliser l'endpoint Messages avec les identifiants AI Gateway. Exécutez `/status` et confirmez l'URL de base AI Gateway et la source d'identifiants `ANTHROPIC_AUTH_TOKEN`. Les paramètres gérés peuvent remplacer la configuration locale. Pour d'autres surfaces client et une configuration persistante, consultez [Configuration de la passerelle Claude Code][applications-16]. Gardez les jetons hors des paramètres de projet partagés.

Pour arrêter d'utiliser AI Gateway, supprimez les paramètres de `~/.claude/settings.json`.

<!-- vale Datadog.headings = NO -->
### Codex {#codex}
<!-- vale Datadog.headings = YES -->

Trajectory définit tout cela pour vous, y compris le catalogue de modèles dont Codex a besoin pour les modèles AI Gateway. Configurez Codex manuellement uniquement lorsque vous ne pouvez pas utiliser [Trajectory](#connect-claude-code-and-codex-with-trajectory).

Dans les paramètres suivants, remplacez l'espace réservé du modèle par l'identifiant que vous avez sélectionné précédemment. Conservez les paramètres de haut niveau avant le premier tableau TOML et mettez à jour les clés existantes au lieu d'ajouter des définitions en double. Fusionnez les paramètres dans `~/.codex/config.toml` :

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

Démarrez `codex` depuis le terminal où `DD_AI_GATEWAY_TOKEN` est disponible. Le paramètre `env_key` envoie ce jeton en tant que `Authorization: Bearer`. AI Gateway prend en charge Responses via HTTP et les événements envoyés par le serveur (SSE), donc conservez `supports_websockets = false`.

Les identifiants de modèle AI Gateway et les identifiants `router/<RULE_SLUG>` peuvent ne pas correspondre au catalogue de modèles de Codex. Pour un identifiant que Codex ne reconnaît pas, fournissez une entrée de catalogue correspondante avec des instructions de modèle, des limites de contexte et des capacités d'outils. Cela évite les paramètres de modèle génériques. Si votre administrateur fournit un catalogue local, ajoutez son chemin absolu avant le premier tableau TOML :

```toml
model_catalog_json = "<ABSOLUTE_PATH_TO_CODEX_MODEL_CATALOG>"
```

Le `slug` de l'entrée du catalogue doit correspondre à `model`. Une réponse de liste de modèles AI Gateway n'est pas un catalogue de modèles Codex. Voir [Configuration du catalogue de modèles Codex][applications-20].

Par défaut, Codex ajoute un outil `web_search` hébergé à chaque requête Responses. Les fournisseurs OpenAI exécutent la recherche, et la traduction d'API la transmet aux fournisseurs Anthropic en tant que recherche Web d'Anthropic. Pour les autres fournisseurs, AI Gateway supprime l'outil et renvoie un avertissement `web_search_omitted`, et le modèle répond sans effectuer de recherche. Voir [traduction d'API](/ai_gateway/requests/#api-translation). Pour retirer l'outil de la liste des outils du modèle, ajoutez `web_search = "disabled"` avant le premier tableau TOML.

Pour les modèles OpenAI, Codex peut à la place envoyer ses recherches vers l'endpoint de recherche autonome d'AI Gateway. Ajoutez `supports_standalone_web_search = true` au fournisseur et définissez `standalone_web_search = true` sous `[features]`. Activez-le uniquement lorsque vous utilisez des modèles OpenAI : Codex cesse alors d'envoyer l'outil `web_search`, et AI Gateway n'envoie pas de recherches autonomes à d'autres fournisseurs. Codex marque la recherche autonome comme étant en cours de développement.

Pour utiliser AI Gateway uniquement lorsque vous le demandez, placez le fournisseur dans un profil au lieu du `model_provider` de haut niveau, et démarrez Codex avec `codex --profile <PROFILE>`. Consultez [Profils de configuration Codex][applications-28]. Pour les variables d'environnement de l'application de bureau et les options de configuration, consultez [Configuration de la passerelle Codex][applications-17].

### Autres agents de codage {#other-coding-agents}

Tout agent de codage qui vous permet de définir une URL de base et des en-têtes de requête peut se connecter à AI Gateway. Utilisez l'[URL de base](/ai_gateway/requests/#base-url) pour le format d'API que l'agent utilise, envoyez votre identifiant Datadog en tant que jeton porteur, et ajoutez les [en-têtes de requête](/ai_gateway/requests/#request-headers) dont vous avez besoin. Vérifiez quel en-tête de session l'agent envoie dans [Signaux de session](/ai_gateway/routing/#session-signals). S'il n'en envoie aucun, définissez `x-session-id` sur une valeur unique pour chaque conversation.

## Connecter des applications avec des SDK {#connect-applications-with-sdks}

Utilisez un SDK pour appeler AI Gateway depuis vos propres applications. Pour les charges de travail de service, utilisez un jeton d'accès de service ou [Workload Identity Federation](#authenticate-aws-workloads-with-workload-identity-federation) dans AWS.

<!-- vale Datadog.headings = NO -->
### SDK Python OpenAI {#openai-python-sdk}
<!-- vale Datadog.headings = YES -->

Définissez l'URL de base du SDK Python OpenAI sur AI Gateway et utilisez votre jeton Datadog comme clé d'API. Cet exemple utilise l'API Responses.

Installez le SDK :

```shell
python -m pip install openai
```

Enregistrez ce qui suit sous `gateway_example.py` :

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

Exécutez `python gateway_example.py` depuis le terminal où vous avez défini le jeton et le modèle. Consultez la [référence du SDK Python OpenAI][applications-18] pour les options du SDK. Seules les opérations d'inférence prises en charge par AI Gateway et la cible sélectionnée sont disponibles.

Pour diffuser la réponse via HTTP avec des événements envoyés par le serveur (SSE), remplacez la requête et l'instruction d'impression par :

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

Gérez les échecs de flux ainsi que les erreurs HTTP. La réception d'un code HTTP `200` ne garantit pas que le flux s'est terminé avec succès.

<!-- vale Datadog.headings = NO -->
### SDK Python Anthropic {#anthropic-python-sdk}
<!-- vale Datadog.headings = YES -->

Installez le SDK :

```shell
python -m pip install anthropic
```

Définissez `auth_token` pour envoyer votre jeton Datadog en tant que jeton porteur. Utilisez `/ai` comme URL de base car le SDK ajoute `/v1/messages`. Enregistrez ce qui suit sous `anthropic_example.py` :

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

Exécutez `python anthropic_example.py` depuis le terminal où vous avez défini le jeton et le modèle. Seules les opérations d'inférence prises en charge par AI Gateway et le modèle sélectionné sont disponibles. Consultez la [documentation du SDK Python d'Anthropic][applications-21] pour connaître les options du client.

<!-- vale Datadog.headings = NO -->
## Authentifier les charges de travail AWS avec Workload Identity Federation {#authenticate-aws-workloads-with-workload-identity-federation}
<!-- vale Datadog.headings = YES -->

Avec [Workload Identity Federation][applications-22] (WIF), une application exécutée dans AWS échange son rôle AWS contre un jeton Datadog à courte durée de vie. Elle envoie ce jeton à AI Gateway en tant que `Authorization: Bearer <WIF_TOKEN>`. Vous ne créez, ne stockez ni ne renouvelez d'identifiant Datadog pour l'application.

### Associer le rôle AWS à un compte de service {#map-the-aws-role-to-a-service-account}

1. Connectez le compte AWS de l'application à Datadog avec l'[intégration AWS][applications-23].
2. [Créez un compte de service][applications-24] pour l'application et attribuez-lui un rôle qui autorise `ai_gateway_usage`. Un compte de service pour chaque application vous permet d'attribuer l'utilisation à chacune d'elles et de lui donner son propre [accès aux modèles][applications-25] et ses propres [budgets][applications-4].
3. Depuis l'environnement de l'application, trouvez l'ARN du rôle endossé :

   ```shell
   aws sts get-caller-identity --query Arn --output text
   ```

   L'ARN a la forme `arn:aws:sts::<ACCOUNT_ID>:assumed-role/<ROLE_NAME>/<SESSION_NAME>`. Utilisez cet ARN de rôle endossé, et non l'ARN du rôle IAM (`arn:aws:iam::<ACCOUNT_ID>:role/<ROLE_NAME>`).
4. Accédez à **Organization Settings > Workload Identity Federation > Identity Mappings** et cliquez sur **New Mapping**. Sélectionnez **AWS**, saisissez `arn:aws:sts::<ACCOUNT_ID>:assumed-role/<ROLE_NAME>/*` comme modèle source et sélectionnez le compte de service comme identité cible. Le `*` correspond à n'importe quel nom de session, généré par Amazon ECS et Amazon EKS.
5. Copiez l'UUID de votre organisation depuis la page **Workload Identity Federation**.

La création de mappages nécessite l'autorisation `workload_identity_federation_write`. Pour la configuration complète, consultez [Workload Identity Federation][applications-22].

### Obtenir un jeton dans votre application {#get-a-token-in-your-application}

Les clients Datadog API pour Python et Go effectuent l'échange de jetons. Le rôle AWS de l'application ne nécessite aucune autorisation AWS supplémentaire. Chaque exemple réutilise le jeton jusqu'à peu de temps avant son expiration, puis en demande un nouveau.

{{< tabs >}}
{{% tab "Python" %}}

Installez les packages :

```shell
python -m pip install datadog-api-client boto3 openai anthropic
```

Enregistrez ce qui suit sous `datadog_wif.py`. Le client Datadog API lit les informations d'identification AWS uniquement à partir des variables d'environnement. `BotoAWSAuth` lui transmet à la place les informations d'identification trouvées par boto3, y compris les profils d'instance EC2, les rôles de tâche Amazon ECS et les rôles de compte de service Amazon EKS :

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

Transmettez un jeton actuel à chaque requête avec `with_options`. Avec le SDK Python OpenAI :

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

Avec le SDK Python Anthropic :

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

Ajoutez les modules :

```shell
go get github.com/DataDog/datadog-api-client-go/v2 github.com/aws/aws-sdk-go-v2/config
```

Le client Datadog API lit les identifiants AWS à partir du contexte de la requête. `DatadogToken` lui transmet les identifiants trouvés par le SDK AWS, notamment les profils d'instance EC2, les rôles de tâche Amazon ECS et les rôles de compte de service Amazon EKS :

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

Définissez `DD_SITE` sur votre site Datadog ({{< region-param key="dd_site" code="true" >}}), `DD_ORG_UUID` sur l'UUID de votre organisation et `DD_AI_GATEWAY_MODEL` sur l'identifiant du modèle. Exécutez ensuite l'exemple dans un environnement disposant du rôle AWS.

Si l'échange de jetons renvoie `401`, aucun mappage ne correspond au rôle de l'application. Vérifiez que le motif de source utilise l'ARN du rôle assumé et que le compte AWS est connecté via l'intégration AWS. Si AI Gateway renvoie `403`, vérifiez que le compte de service autorise `ai_gateway_usage` et a accès au modèle.

## Attribuer des requêtes à une application {#attribute-requests-to-an-application}

Par défaut, les traces d'AI Gateway apparaissent sous l'application `datadog-ai-gateway`. Pour modifier le nom de l'application, envoyez l'en-tête de requête `x-dd-tag-ml_app: <VALUE>`. Utilisez des lettres minuscules, des chiffres, des traits d'union et des traits de soulignement dans la valeur, car Agent Observability stocke le nom en minuscules et remplace les espaces et la plupart des symboles par des traits de soulignement.

Une application qui propage son contexte de trace Agent Observability vers AI Gateway constitue une exception à la valeur par défaut : sans l'en-tête, le span AI Gateway utilise le nom de cette application.

Le nom de l'application peut également définir qui peut lire les prompts et les réponses capturés. Voir [Restreindre qui peut voir le contenu capturé](/ai_gateway/security/#restrict-who-can-view-captured-content).

[Vérifiez la requête](/ai_gateway/getting_started/#verify-the-request) dans Agent Observability. Le contenu enregistré dépend du [paramètre effectif de capture de données](/ai_gateway/security/#configure-data-capture).

## Sélectionner une équipe {#select-a-team}

Pour attribuer des requêtes à une équipe à laquelle vous appartenez, ajoutez `x-ai-gateway-team: <TEAM_SLUG>` aux en-têtes de requête du client :

- **Trajectory :** Ajoutez `--gateway-team <TEAM_SLUG>` au démarrage de l'agent, par exemple `trajectory claude --gateway-team <TEAM_SLUG>`. Trajectory conserve également une équipe et des tags `x-dd-tag-*` que vous définissez dans les paramètres d'en-tête de l'agent lui-même.
- **Claude Code :** Définissez les deux en-têtes sur des lignes distinctes : `export ANTHROPIC_CUSTOM_HEADERS=$'x-dd-tag-ml_app: claude-code\nx-ai-gateway-team: <TEAM_SLUG>'`.
- **Codex :** Ajoutez `"x-ai-gateway-team" = "<TEAM_SLUG>"` à la table `http_headers` du fournisseur.
- **SDK :** Ajoutez `"x-ai-gateway-team": "<TEAM_SLUG>"` à `default_headers`.

La sélection de l'équipe affecte les [budgets][applications-4], les [limites de débit][applications-5] et la [capture de données][applications-6] correspondants. Cela n'accorde pas l'accès au modèle.

Si vous ne sélectionnez pas d'équipe, une requête correspond aux budgets et aux limites de débit de chaque équipe à laquelle vous appartenez directement, et son coût total est comptabilisé pour chacune d'elles.

## Vérifier votre application {#verify-your-application}

1. Dans Claude Code ou Codex, lancés directement ou via Trajectory, envoyez `Reply with exactly: Gateway connected.` Les exemples du SDK envoient le même prompt. Recherchez `Gateway connected.` dans une réponse réussie.
2. Ouvrez [les traces Agent Observability][applications-traces] et sélectionnez la plage horaire contenant la requête.
3. Filtrez par nom d'application. Les exemples définissent l'application sur `claude-code`, `codex` ou `my-application`.
4. Confirmez l'appelant, le modèle servi et le fournisseur. Pour une règle de routage, confirmez la destination qui a servi la requête.

## Dépanner les connexions client {#troubleshoot-client-connections}

| Symptôme | Que vérifier |
|---|---|
| Trajectory n'achemine pas l'agent via AI Gateway | Exécutez `trajectory plugins ai-gateway status`. Vérifiez que l'agent a été sélectionné lors de la configuration et que vous l'avez démarré avec `trajectory claude` ou `trajectory codex`. |
| Trajectory signale que vous n'êtes pas connecté | Exécutez `trajectory plugins ai-gateway login`. |
| La configuration ou le lancement de Trajectory échoue pour une autre raison | Exécutez `trajectory plugins ai-gateway doctor` et suivez les indications fournies. |
| Une requête renvoie HTTP `401` ou `403` | Vérifiez le site Datadog, le jeton, l'autorisation `ai_gateway_usage` et l'accès au modèle. Pour Claude Code, utilisez `ANTHROPIC_AUTH_TOKEN` afin que le jeton Datadog soit envoyé en tant que jeton Bearer. |
| Modèle inconnu ou aucune cible éligible | Utilisez l'identifiant complet de `<PROVIDER_SLUG>/<MODEL_ID>` ou de `router/<RULE_SLUG>`. Vérifiez le format de requête de la cible et l'accès de l'appelant. Pour Claude Code, vérifiez les variables d'alias de modèle ainsi que le modèle principal. |
| Chemin de requête incorrect | Utilisez `/ai` pour Claude Code et le SDK Anthropic, et `/ai/v1` pour Codex et le SDK OpenAI. N'ajoutez pas le chemin de requête à l'URL de base. |
| Codex renvoie `websocket_not_supported` | Définissez `supports_websockets = false` sur le fournisseur sélectionné. |
| Codex utilise des paramètres de modèle génériques | Vérifiez que le catalogue de modèles est compatible avec votre version de Codex et que la valeur de `slug` correspond à l'identifiant du modèle AI Gateway. Redémarrez Codex après avoir modifié le catalogue. |
| Claude Code signale un conflit d'authentification | Exécutez `/logout` pour effacer la connexion au compte Claude enregistrée, puis redémarrez avec les variables d'environnement AI Gateway. |
| Le client n'utilise pas l'AI Gateway configurée | Vérifiez les paramètres actifs du client et la provenance de ses identifiants d'authentification. Les variables exportées dans un shell s'appliquent aux processus lancés depuis ce shell ; une application de bureau peut nécessiter une configuration distincte de ses variables d'environnement. |

Consultez [Dépannage d'AI Gateway][applications-7] pour les codes d'erreur d'AI Gateway.

## Pour aller plus loin {#further-reading}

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
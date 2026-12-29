---
aliases:
- /fr/bits_ai/bits_ai_dev_agent/setup/
disable_toc: false
further_reading:
- link: https://www.datadoghq.com/blog/bits-code/
  tag: Blog
  text: Transformez les résultats Datadog en correctifs de code automatisés avec Bits
    Code
title: Configuration de Bits Code
---
## Présentation {#overview}

[Bits Code][8] s'intègre aux [fournisseurs de code source][11] pour ouvrir, mettre à jour et faire évoluer les pull requests ou les merge requests en fonction des problèmes détectés dans Datadog. Une fois la configuration terminée, vous pouvez [commencer à utiliser Bits Code][7].

## Prérequis {#prerequisites}

Pour configurer Bits Code, votre compte utilisateur Datadog doit disposer des éléments suivants :
- L'[autorisation Bits Code Write (`bits_dev_write`)][1]. Cette autorisation est incluse dans les rôles Datadog gérés, tels que Datadog Standard Role.
- (Si vous prévoyez d'activer les [canaux de code Slack][13]) Au moins l'une des autorisations suivantes : 
  - Integrations Manage (`manage_integrations`)
  - User Access Manage (`user_access_manage`)
  - Org Management (`org_management`)

Si votre organisation utilise des rôles personnalisés, un administrateur doit ajouter ces autorisations manuellement. Pour plus de détails, consultez [Access Control][1].

## Configuration {#setup}

1. Installez l'un des [fournisseurs de code source pris en charge][11] et accordez les autorisations nécessaires :

   {{< tabs >}}

{{% tab "GitHub" %}}
1. Installez l'[intégration GitHub][1]. Pour connaître les étapes complètes d'installation et de configuration, consultez le [guide d'intégration GitHub][2].
1. Dans votre compte GitHub, accédez à {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Apps{{< /ui >}} > {{< ui >}}Datadog{{< /ui >}} pour configurer les autorisations GitHub.
   1. Pour activer les fonctionnalités de base de Bits Code, définissez les autorisations suivantes :
      - {{< ui >}}Repository permissions{{< /ui >}}
        - Repository contents: Read & write
        - Pull requests: Read & write
      - {{< ui >}}Subscribe to events{{< /ui >}}
        - Push
   1. (Facultatif) Pour permettre à Bits Code d'utiliser les logs CI lors de l'itération sur des pull requests, vous devez envoyer les logs CI à Datadog et activer la fonctionnalité [auto-push](#enable-auto-push). Cela nécessite des autorisations supplémentaires :  
       - {{< ui >}}Repository permissions{{< /ui >}}
         - Checks: Read  
         - Commit statuses: Read only 
       - {{< ui >}}Subscribe to events{{< /ui >}}
         - Check run
         - Check suite  
         - Issue comment  
         - Status

[1]: https://app.datadoghq.com/integrations/github
[2]: /fr/integrations/github/
{{% /tab %}}

{{% tab "GitLab" %}}
1. Installez l'[intégration GitLab Source Code][1]. Pour connaître les étapes complètes d'installation et de configuration, consultez le [guide d'intégration GitLab Source Code][2].
1. Vérifiez que le [compte de service][3] GitLab répond aux exigences suivantes :
   - Le compte de service doit avoir le [rôle Developer][4] sur le projet. Ce rôle peut être hérité d'un [groupe][5].
   - Le [jeton d'accès personnel][7] du compte de service doit disposer des [portées][6] suivantes : `api`, `write_repository` et `read_user`. 

   <div class="alert alert-warning">Vous ne pouvez pas modifier les portées d'un jeton d'accès personnel GitLab existant. Si vous devez créer un jeton incluant les portées ci-dessus, ajoutez <a href="/integrations/gitlab-source-code/#required-gitlab-scopes">toutes les portées requises</a> par les autres produits Datadog qui utilisent l'intégration GitLab Source Code.</div>

[1]: https://app.datadoghq.com/integrations/gitlab-source-code
[2]: /fr/integrations/gitlab-source-code/
[3]: https://docs.gitlab.com/user/profile/service_accounts/
[4]: https://docs.gitlab.com/user/permissions/#default-roles
[5]: https://docs.gitlab.com/user/permissions/#groups
[6]: https://docs.gitlab.com/user/profile/personal_access_tokens/#personal-access-token-scopes
[7]: https://docs.gitlab.com/user/profile/personal_access_tokens/
{{% /tab %}}

{{% tab "Azure DevOps" %}}
1. Installez l'[intégration Azure DevOps Source Code][101]. Pour connaître les étapes complètes d'installation et de configuration, consultez le [guide d'intégration Azure DevOps Source Code][102].
2. Vérifiez que le principal de service de l'application Microsoft Entra dispose du rôle Project Contributor sur chaque projet, ou appartient à un groupe personnalisé disposant des [autorisations de référentiel][103] suivantes :
   - Contribute
   - Contribute to pull requests
   - Create branch
   - Read
3. Pour rendre CI Auto-fix disponible dans le commentaire d'état des pull requests, vérifiez que le principal de service peut [afficher les builds][105] sur chaque projet. Sans cette autorisation, le commentaire d'état vous invite à l'accorder au lieu de proposer de corriger les vérifications de CI en échec.

Si la [validation de l'e-mail de l'auteur du commit][104] est activée, ajoutez `no-reply@dtdg.co` aux adresses e-mail autorisées. Bits Code utilise cette adresse pour les commits qu'il crée.

[101]: https://app.datadoghq.com/integrations/azure-devops-source-code
[102]: /fr/integrations/azure-devops-source-code/
[103]: https://learn.microsoft.com/en-us/azure/devops/repos/git/set-git-repository-permissions
[104]: https://learn.microsoft.com/en-us/azure/devops/repos/git/repository-settings#commit-author-email-validation-policy
[105]: https://learn.microsoft.com/en-us/azure/devops/pipelines/policies/permissions
{{% /tab %}}

{{% tab "Bitbucket" %}}
1. Installez l'[intégration Bitbucket Cloud Source Code][101]. Pour les étapes complètes d'installation et de configuration, consultez le [guide d'intégration Bitbucket Cloud Source Code][102].

[101]: https://app.datadoghq.com/integrations/bitbucket-source-code/
[102]: /fr/integrations/bitbucket-source-code/
{{% /tab %}}

{{< /tabs >}}

2. (Facultatif) Si vous prévoyez d'utiliser les [canaux de code Slack][13] :
      - Configurez l'[intégration Bits Chat Slack][14] et accordez les [portées Slack][15] requises pour les canaux de code :
         - `channels:history`
         - `groups:history`
         - `chat:write`
         - `channels:manage`
         - `app_mentions:read`
         - (Facultatif) `chat:write.customize`
      - Sur [{{< ui >}}Bits Code{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Slack{{< /ui >}}][16], activez le bouton {{< ui >}}Enable Slack Code Channels{{< /ui >}}. Sous {{< ui >}}Repositories{{< /ui >}}, vous pouvez choisir de désactiver la création de canaux de code Slack pour certains dépôts.

3. (Facultatif) Consultez les options de configuration supplémentaires ci-dessous.

## Configuration supplémentaire {#additional-configuration}

Ces configurations facultatives vous aident à tirer le meilleur parti de Bits Code.

### Configurer les tags de télémétrie {#configure-telemetry-tagging}

Bits Code utilise les tags de télémétrie `service` et `version` pour faire correspondre les problèmes détectés (tels que des erreurs ou des vulnérabilités) à la version du code qui était en cours d'exécution à ce moment-là.  

Pour configurer le taguage de la télémétrie, consultez [Taguez votre télémétrie APM avec des informations Git][4]. 

Vous pouvez également configurer manuellement le mappage service-dépôt dans les paramètres de Bits Code sous [{{< ui >}}Repositories{{< /ui >}}][5] > {{< ui >}}Service Repository Mapping{{< /ui >}}.

### Activer l'auto-push {#enable-auto-push}

L'auto-push permet à Bits Code de créer des branches, de pousser du code et d'ouvrir des PR ou des MR lorsqu'il détecte un élément pour lequel il peut vous aider. L'auto-push ouvre uniquement des PR ou des MR et pousse les modifications ; il ne fusionne jamais de code. Lorsque l'auto-push est désactivé, vous devez examiner le code dans Datadog (ou dans un [canal de code Slack][13]) avant qu'il ne soit poussé.

Pour activer l'auto-push, accédez à {{< ui >}}Bits Code{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > [{{< ui >}}General{{< /ui >}}][6].


#### Considérations de sécurité {#security-considerations}

Autoriser tout outil basé sur l'IA à lire des données non fiables peut permettre à des attaquants d'influencer ses résultats. Le comportement de l'auto-push dépend du type de données avec lesquelles Bits Code travaille : les flux de travail basés uniquement sur le code fonctionnent sur le code source que l'Agent peut inspecter directement, tandis que les flux de travail basés sur la télémétrie (tels que les erreurs ou les traces) peuvent inclure des entrées d'exécution non fiables.

Pour équilibrer sécurité et automatisation, vous pouvez configurer le comportement de l'auto-push dans [Datadog][6] (par exemple, en limitant l'auto-push aux flux de travail basés uniquement sur le code ou en exigeant une révision lorsque la télémétrie est impliquée). Datadog analyse tout le code généré par l'Agent avant de pousser les modifications, mais ces mesures de protection ne sont pas infaillibles.

### Configurer des instructions personnalisées {#configure-custom-instructions}

Bits Code ingère des fichiers d'instructions personnalisées depuis votre référentiel, notamment :

- `AGENTS.md`
- `CLAUDE.md`
- `agent.md`
- `.cursorrules`
- `.windsurfrules`
- `copilot-instructions.md`

Vous pouvez également définir des instructions personnalisées globales qui s'appliquent à toutes les sessions Bits Code dans {{< ui >}}Bits Code{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > [{{< ui >}}General{{< /ui >}}][6], dans la section {{< ui >}}Global Agent Instructions{{< /ui >}}.

Un fichier d'instructions personnalisées est un bon endroit pour mentionner les [compétences personnalisées][12] que vous souhaitez que Bits Code utilise.

## Configuration de l'environnement {#environment-setup}

Configurez l'environnement d'exécution de Bits Code, y compris les politiques d'accès réseau et les outils spécifiques au référentiel.

### Configurer l'accès à Internet {#configure-internet-access}

Par défaut, Bits Code n'a **aucun accès à Internet** pendant l'exécution de l'agent. Pour configurer les domaines externes que les agents peuvent atteindre, accédez à {{< ui >}}Bits Code{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > [{{< ui >}}General{{< /ui >}}][6] et recherchez la section {{< ui >}}Internet Access{{< /ui >}}. Choisissez parmi les politiques d'accès suivantes : {{< ui >}}No Internet Access{{< /ui >}}, {{< ui >}}Default Allowlist{{< /ui >}}, {{< ui >}}Custom + Default Allowlist{{< /ui >}} ou {{< ui >}}Custom Allowlist{{< /ui >}}.

La liste d'autorisation par défaut inclut les domaines suivants. Cette liste évoluera au fil du temps en fonction des retours des utilisateurs et des changements de l'écosystème. Pour éviter que cette liste ne change, configurez une liste d'autorisation personnalisée.

| Catégorie | Domaines |
|---|---|
| Clojure/JVM | `repo.clojars.org` |
| Documentation de Datadog | `docs.datadoghq.com` |
| Go | `pkg.go.dev`, `proxy.golang.org`, `sum.golang.org`, `vuln.go.dev` |
| Java/JVM | `repo1.maven.org` |
| JavaScript/TypeScript | `registry.npmjs.org`, `registry.yarnpkg.com`, `repo.yarnpkg.com` |
| .NET/C# | `api.nuget.org` |
| PHP | `packagist.org`, `repo.packagist.org` |
| Python | `files.pythonhosted.org`, `pypi.org`, `pypi.python.org`, `pythonhosted.org` |
| Ruby | `api.rubygems.org`, `index.rubygems.org`, `rubygems.org` |
| Rust | `index.crates.io`, `static.crates.io` |
| Ubuntu | `archive.ubuntu.com`, `ports.ubuntu.com`, `security.ubuntu.com` |

### Utiliser Docker et Docker Compose {#use-docker-and-docker-compose}

Les sessions Bits Code prennent en charge les commandes Docker et Docker Compose. Vous pouvez créer des images et exécuter des conteneurs dans le cadre de la configuration, du test et de la validation du dépôt.

| Workflow | Fonctionnalités prises en charge |
|---|---|
| Construire des images | Création standard d'images à partir d'un Dockerfile avec `docker build` et Compose. |
| Exécuter des conteneurs | Exécution au premier plan et en arrière-plan, logs et commandes à l'intérieur des conteneurs en cours d'exécution avec `docker exec`. |
| Démarrer les services dépendants | Contrôles d'état de Compose, `up --wait` et `depends_on` avec `condition: service_healthy`. |
| Connecter les services | Réseaux de pont partagés, réseaux nommés et DNS de nom de service. |
| Partager des fichiers | Montages de liaison pour les fichiers du dépôt et volumes nommés pour les données des conteneurs. |

Vous n'avez pas besoin d'installer ou de démarrer un démon Docker. Les images et les compilations partagent l'espace de stockage disponible du bac à sable.

L'accès au registre suit la politique d'[accès à Internet](#configure-internet-access) de votre organisation. Autorisez le registre et tout host supplémentaire utilisé pour télécharger les couches d'image. Les registres privés nécessitent également une authentification.

#### Publier les ports de conteneur {#publish-container-ports}

Publiez des ports TCP individuels pour rendre un service de conteneur accessible depuis d'autres processus dans le bac à sable. Par exemple, ajoutez ce mappage sous un service dans votre fichier Compose :

```yaml
ports:
  - "127.0.0.1:18080:8080"
```

Configurez l'application pour qu'elle écoute sur `0.0.0.0:8080` à l'intérieur du conteneur. D'autres processus dans le bac à sable peuvent alors l'atteindre sur `http://127.0.0.1:18080`. Ce mappage n'expose pas le service sur votre ordinateur et ne crée pas d'endpoint Internet public.

Si vous omettez l'adresse du host ou indiquez `0.0.0.0`, le port publié est également lié à l'interface de bouclage du bac à sable (`127.0.0.1`). Les services sur le même réseau de conteneurs peuvent communiquer en utilisant leurs noms de service et leurs ports de conteneur sans publier de ports.

#### Limitations de Docker {#docker-limitations}

- La publication de ports ne prend en charge que TCP IPv4. UDP, IPv6 et les plages de ports ne sont pas pris en charge. Omettez l'adresse du host ou spécifiez `127.0.0.1` ou `0.0.0.0` ; les autres adresses du host ne sont pas prises en charge.
- Un conteneur avec des ports publiés doit utiliser un seul réseau.
- Les fonctionnalités spécifiques à BuildKit et `docker buildx` ne sont pas prises en charge.
- Les limites de CPU et de mémoire par conteneur ne sont pas prises en charge.
- Les processus de conteneur en cours d'exécution ne survivent pas à la restauration ou au remplacement du bac à sable. Redémarrez les services en utilisant les commandes de configuration de votre conteneur ou de Compose. Ne vous fiez pas aux images mises en cache ou aux données de volume enregistrées dans un nouveau bac à sable.

### Configurer l'environnement du dépôt {#configure-repository-environment}

Configurez un environnement personnalisé pour Bits Code afin d'installer les dépendances, les formateurs, les linters et les outils de construction nécessaires à votre base de code. Chaque dépôt s'exécute dans son propre bac à sable isolé, et l'environnement définit les paramètres de ce bac à sable. 

Pour configurer l'environnement d'un dépôt :

1. Accédez à {{< ui >}}Bits Code{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > [{{< ui >}}Repositories{{< /ui >}}][5] et recherchez la section {{< ui >}}Environments{{< /ui >}}.
1. Cliquez sur {{< ui >}}Add Environment{{< /ui >}} pour créer une configuration de dépôt :
   1. Sélectionnez un dépôt dans la liste déroulante.
   1. (Facultatif) Sous {{< ui >}}Pre-installed Languages{{< /ui >}}, cliquez sur {{< ui >}}Select Versions{{< /ui >}} pour spécifier les versions de langage que le bac à sable doit utiliser.
   1. (Facultatif) Définissez des variables d'environnement et des secrets. Les variables d'environnement sont disponibles à la fois lors de la configuration de l'environnement et lors de l'exécution de Bits Code. Les secrets ne sont disponibles en tant que variables d'environnement que pendant la configuration de l'environnement. Une valeur définie ici remplace la [valeur de l'organisation](#configure-organization-environment-variables-and-secrets) portant le même nom.
   1. (Facultatif) Ajoutez un script shell avec des commandes de configuration à exécuter (par exemple : `pip install -r requirements.txt`).
1. Exécutez la commande de configuration pour vérifier qu'elle se termine correctement. Vous avez besoin d'un accès en écriture au dépôt sélectionné.
1. Enregistrez la configuration.

Bits Code exécute la commande de configuration au démarrage et peut utiliser tous les outils installés dans votre environnement. La commande de configuration s'exécute avec un accès réseau activé pour télécharger les dépendances. Une fois la configuration terminée, votre politique d'[accès à Internet](#configure-internet-access) contrôle l'accès réseau sortant pendant l'exécution de l'agent. Comme les commandes de configuration s'exécutent sur le code de votre dépôt, ne les activez que si vous faites confiance au code du dépôt.

**Remarque** : Pour de meilleurs résultats, ajoutez un [fichier d'instructions personnalisées](#configure-custom-instructions) (comme `claude.md`) à votre dépôt avec des instructions sur la façon de compiler et de tester votre code.

#### Configurer les variables d'environnement et les secrets de l'organisation {#configure-organization-environment-variables-and-secrets}

Définissez les variables d'environnement et les secrets une fois pour votre organisation au lieu de les répéter dans chaque dépôt. Chaque environnement de dépôt en hérite. Les variables d'environnement de l'organisation sont disponibles pendant la configuration de l'environnement et l'exécution de Bits Code. Les secrets de l'organisation ne sont disponibles en tant que variables d'environnement que pendant la configuration de l'environnement. Un environnement de dépôt sans commande de configuration hérite toujours des variables d'environnement de l'organisation, mais pas des secrets de l'organisation.

Pour les configurer, accédez à {{< ui >}}Bits Code{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > [{{< ui >}}Repositories{{< /ui >}}][5] et recherchez la section {{< ui >}}Environments{{< /ui >}}. Les noms doivent être des identifiants valides de variables d'environnement du shell. Un environnement de dépôt peut également refuser l'héritage d'une variable d'environnement ou d'un secret, ce qui rend ce nom indisponible dans le dépôt. Supprimez l'exclusion pour hériter à nouveau de la valeur.

La gestion des variables d'environnement et des secrets de l'organisation nécessite l'une des autorisations suivantes : [`Bits Code Write`][1], `Integrations Manage`, `User Access Manage` ou `Org Management`. Aucune de ces autorisations ne nécessite un accès au code source des dépôts qui héritent des valeurs. Les utilisateurs disposant de l'une de ces autorisations peuvent influencer la configuration de l'environnement et l'exécution des agents dans tous les dépôts de votre organisation. N'accordez ces autorisations qu'aux utilisateurs qui en ont besoin.

## Dépannage {#troubleshooting}

### La création de PR GitHub échoue de manière inattendue {#creation-of-github-prs-fails-unexpectedly}

Dans certains cas, notamment dans les dépôts comportant de nombreuses branches, GitHub n'effectue pas la vérification des autorisations lors de la création d'une branche pour la session. Si vous utilisez une application GitHub personnalisée, vous pouvez contourner ce problème en ajoutant l'autorisation `workflows:write` à votre application dans l'[intégration GitHub][2].

**Remarque** : Cette autorisation permet à Bits AI de créer des flux de travail dans votre dépôt et a des conséquences en matière de sécurité.

[1]: /fr/account_management/rbac/permissions/#bits-ai
[2]: https://app.datadoghq.com/integrations/github
[4]: /fr/integrations/guide/source-code-integration/?tab=go#tag-your-apm-telemetry-with-git-information
[5]: https://app.datadoghq.com/code/settings?tab=repositories
[6]: https://app.datadoghq.com/code/settings
[7]: /fr/bits_ai/bits_code/#start-a-session
[8]: /fr/bits_ai/bits_code/
[11]: /fr/bits_ai/bits_code/#supported-source-code-providers
[12]: /fr/bits_ai/bits_code/#custom-agent-skills-and-instructions
[13]: /fr/bits_ai/bits_code/slack_code_channels/
[14]: /fr/bits_ai/bits_chat/usage/#slack
[15]: https://docs.slack.dev/reference/scopes/
[16]: https://app.datadoghq.com/code/settings/slack

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}
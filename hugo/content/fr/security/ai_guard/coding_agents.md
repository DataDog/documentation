---
description: Protégez les agents de codage tels que Claude Code, Codex et Cursor avec
  AI Guard via les hooks Trajectory.
further_reading:
- link: /security/ai_guard/setup/
  tag: Documentation
  text: Configurer AI Guard
- link: /security/ai_guard/policies/
  tag: Documentation
  text: Gérer les politiques AI Guard
- link: https://github.com/datadog-labs/trajectory
  tag: Code source
  text: Trajectory
private: true
title: Agents de codage
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">AI Guard n'est pas disponible dans le {{< region-param key="dd_site_name" >}} site.</div>
{{< /site-region >}}

{{< callout url="https://www.datadoghq.com/product-preview/coding-agent-security-guardrails/" header="faux" >}}
AI Guard pour les agents de codage est en Preview.
{{< /callout >}}

AI Guard peut protéger les agents de codage que les développeurs exécutent sur leurs ordinateurs, tels que Claude Code, Codex et Cursor. AI Guard évalue les prompts, les appels d'outils et les résultats d'outils de chaque session d'agent de codage en temps réel. Il peut bloquer les actions dangereuses avant qu'elles ne s'exécutent.

AI Guard traite le développeur comme étant de confiance et signale les actions qui ne correspondent pas à ce que le développeur a demandé. Les exemples incluent des instructions cachées dans des fichiers ou des pages web (injection indirecte de prompt), des tentatives de lecture ou d'envoi d'identifiants, des commandes destructrices et des installations de paquets malveillants.

## Fonctionnement d'AI Guard pour les agents de codage {#how-ai-guard-for-coding-agents-works}

AI Guard pour les agents de codage s'exécute au sein de [Trajectory][1], un outil open source de Datadog qui se connecte aux agents de codage via leurs hooks.

1. Trajectory installe des hooks dans chaque agent de codage que vous sélectionnez.
1. Lorsque le développeur soumet un prompt, ou lorsque l'agent de codage appelle un outil ou reçoit un résultat d'outil, le hook envoie la conversation récente à AI Guard.
1. AI Guard évalue la conversation en utilisant les paramètres de la [politique](#configure-policies) applicable et renvoie une action `ALLOW` ou `DENY`, avec la raison associée.
1. Si le blocage est activé et que l'action est `DENY`, le hook arrête le prompt ou l'appel d'outil, et le développeur voit la raison.

Un blocage sur un résultat d'outil ne peut pas annuler l'appel d'outil qui l'a produit. Le blocage empêche l'agent de codage d'utiliser le résultat.

Trajectory s'exécute en mode observe, qui enregistre les résultats sans bloquer les actions, ou en mode enforce, qui peut les bloquer. Voir la section [Options de configuration](#configuration-options).

## Agents de codage pris en charge {#supported-coding-agents}

AI Guard prend en charge ces agents de codage :

- Claude Code
- Codex
- Cursor
- GitHub Copilot CLI
- Kiro CLI

Kiro CLI ne peut pas arrêter un prompt. Lorsque AI Guard bloque un prompt, Kiro CLI demande au modèle de le refuser.

AI Guard pour les agents de codage prend en charge les plateformes prises en charge par Trajectory. Pour les versions des agents et les exigences de plateforme, consultez [Clients pris en charge][3] dans la documentation de Trajectory.

## Fonctionnalités prises en charge {#supported-features}

AI Guard fournit les protections suivantes pour les agents de codage :

- **Guardrails** : Vérifie chaque prompt et chaque appel d'outil à la recherche de menaces, telles que l'injection de prompt, le vol d'identifiants et les commandes destructrices. AI Guard peut bloquer les prompts non sécurisés et les appels d'outils non sécurisés.
- **Protection de la chaîne d'approvisionnement** : Vérifie chaque paquet qu'un agent de codage installe avec [Supply Chain Firewall][2] et peut bloquer les paquets malveillants.
- **Analyse des données sensibles** : Détecte les secrets, tels que les clés d'API et les mots de passe, dans les sessions des agents de codage. AI Guard signale les secrets, mais ne les bloque pas et ne les expurge pas.

Les Guardrails et la protection de la chaîne d'approvisionnement ne bloquent les actions qu'après que vous avez [activé le blocage](#turn-on-blocking).

## Prérequis {#prerequisites}

AI Guard pour les agents de codage n'utilise ni le Datadog Agent ni le SDK Datadog. Trajectory envoie les évaluations à Datadog directement depuis chaque ordinateur de développeur.

1. Confirmez que vous disposez des [autorisations][4] AI Guard.
1. [Créez une clé d'API et une clé d'application][5]. En plus du périmètre `ai_guard_evaluate`, ajoutez le périmètre `appsec_vm_read` à la clé d'application. Sans ce périmètre, AI Guard ignore la protection de la chaîne d'approvisionnement.

## Installer et activer AI Guard pour les agents de codage {#install}

{{< tabs >}}
{{% tab "Développeurs individuels" %}}

1. Définissez votre clé d'API et votre clé d'application dans les variables d'environnement :

   ```bash
   export DD_API_KEY=<YOUR_API_KEY>
   export DD_APP_KEY=<YOUR_APPLICATION_KEY>
   ```

1. Exécutez le programme d'installation de Trajectory en mode observation. Cette commande définit le [mode de confidentialité](#privacy-mode) sur `unredacted`, ce qui stocke l'intégralité des prompts et le contenu des outils dans Datadog :

   ```bash
   bash <(curl -fsSL https://raw.githubusercontent.com/datadog-labs/trajectory/main/install.sh) --security --security-mode observe --security-privacy unredacted
   ```

   Lorsque vous y êtes invité, sélectionnez votre site Datadog. Le programme d'installation stocke les deux clés dans le trousseau du système d'exploitation. Il active ensuite AI Guard pour chaque agent de codage pris en charge qu'il détecte.

1. Redémarrez vos agents de codage.

Si vous utilisez déjà Trajectory, exécutez la même commande. Le programme d'installation conserve votre configuration Trajectory et ajoute AI Guard pour les agents de codage.

Pour définir d'autres options lors de l'installation, consultez la section [Options de configuration](#configuration-options).

{{% /tab %}}
{{% tab "Flottes gérées (MDM)" %}}

Pour déployer AI Guard avec un produit MDM ou UEM, tel que Jamf Pro ou Microsoft Intune, suivez le [Guide de l'administrateur des endpoints gérés][1].

[1]: https://github.com/datadog-labs/trajectory/blob/main/docs/MANAGED-ENDPOINTS.md
{{% /tab %}}
{{< /tabs >}}

### Activer AI Guard sans le programme d'installation {#enable-ai-guard-without-the-installer}

Pour activer AI Guard avec vos propres outils, tels qu'un coffre-fort de secrets, stockez les deux clés dans le trousseau et exécutez la commande de configuration :

```bash
<COMMAND_THAT_PRINTS_YOUR_API_KEY> | trajectory config set-secret dd_api_key --stdin
<COMMAND_THAT_PRINTS_YOUR_APPLICATION_KEY> | trajectory config set-secret dd_app_key --stdin
trajectory plugins security setup --mode observe --clients cc,codex,cursor
```

Remplacez la valeur `--clients` par les ID client des agents de codage que vous souhaitez protéger :

| Agent de codage       | ID client |
|--------------------|-----------|
| Claude Code        | `cc`      |
| Codex              | `codex`   |
| Cursor             | `cursor`  |
| GitHub Copilot CLI | `copilot` |
| Kiro CLI           | `kiro`    |

## Options de configuration {#configuration-options}

Vous pouvez définir les options suivantes lors de l'exécution du programme d'installation, ou les modifier ultérieurement avec la CLI Trajectory. Pour les flottes gérées, définissez-les dans votre configuration gérée. Consultez le [Guide de l'administrateur des endpoints gérés][6].

### Mode {#mode}

Le mode détermine si AI Guard peut bloquer les actions des agents de codage :
- `observe` (par défaut) : AI Guard évalue chaque action et enregistre le résultat, mais ne bloque rien. Utilisez ce mode pour examiner les résultats et ajuster vos politiques avant d'activer le blocage.
- `enforce` : AI Guard peut bloquer les actions. Le blocage nécessite également que le mode d'application de la politique soit {{< ui >}}Block unsafe{{< /ui >}}. Consultez la section [Activer le blocage](#turn-on-blocking).

| Quand               | Indicateur ou commande                     |
|--------------------|-------------------------------------|
| À l'installation    | `--security-mode <MODE>`            |
| Après l'installation | `trajectory plugins security setup` |

Pour changer de mode après l'installation, exécutez la commande suivante. Remplacez `<CLIENT_IDS>` par les [ID client](#enable-ai-guard-without-the-installer) des agents de codage que vous protégez, et ajoutez `--yes` pour confirmer `enforce` :

```bash
trajectory plugins security setup --mode <MODE> --clients <CLIENT_IDS>
```

### Mode de confidentialité {#privacy-mode}

Le mode de confidentialité contrôle le contenu que Trajectory stocke dans Datadog avec chaque résultat d'évaluation :
- `coding_agent` (par défaut) : Trajectory supprime le contenu des messages et ne conserve que les métadonnées telles que l'action, la raison et les catégories d'attaque.
- `unredacted` : Trajectory stocke l'intégralité des prompts et le contenu des outils.

| Quand               | Indicateur ou commande                                  |
|--------------------|--------------------------------------------------|
| À l'installation    | `--security-privacy <PRIVACY_MODE>`              |
| Après l'installation | `trajectory plugins modules evaluator configure` |

Pour modifier le mode de confidentialité après l'installation, exécutez :

```bash
trajectory plugins modules evaluator configure agent-security ai_guard --privacy-mode <PRIVACY_MODE>
```

## Vérifier l'installation {#verify}

1. Exécutez `trajectory plugins security status` pour vérifier qu'AI Guard est activé et connaître son mode de fonctionnement.
1. Exécutez `trajectory doctor` pour vérifier l'installation de Trajectory, y compris les clés. Si Trajectory ne peut pas lire les clés, les évaluations échouent et l'Agent de codage continue sans protection.
1. Démarrez une session dans un Agent de codage protégé, puis vérifiez que ses évaluations apparaissent dans l'onglet AI Guard {{< ui >}}Investigate{{< /ui >}}.

## Configurer les politiques {#configure-policies}

Les Agents de codage ont leurs propres politiques AI Guard, distinctes des politiques pour les Agents personnalisés. Les politiques des Agents de codage ont les mêmes [paramètres de politique][8] que celles des Agents personnalisés. Leur périmètre est un Agent de codage, tel que Claude Code ou Codex, plutôt qu'un service et un environnement.

Pour gérer les politiques des Agents de codage, sélectionnez {{< ui >}}Coding Agents{{< /ui >}} dans l'onglet AI Guard {{< ui >}}Policies{{< /ui >}}, puis [modifiez ou créez une politique][9]. Les politiques vont de la moins spécifique à la plus spécifique :

1. Politique par défaut, qui s'applique à chaque Agent de codage
1. Politique pour un Agent de codage spécifique

Lorsqu'une requête correspond à plusieurs politiques, AI Guard applique la plus spécifique. L'héritage fonctionne de la même manière que pour les politiques des Agents personnalisés. Voir [Périmètre et héritage des politiques][10].

Pour les [politiques d'outils][11], utilisez le nom de l'outil employé par l'Agent de codage, par exemple `Bash` pour l'outil shell dans Claude Code. L'[analyse des données sensibles][12] fonctionne uniquement en mode surveillance. AI Guard signale les données sensibles détectées, mais Trajectory ne masque pas les données que l'Agent de codage envoie au modèle.

## Activer le blocage {#turn-on-blocking}

Après avoir examiné les résultats en mode observation et ajusté vos politiques :

1. Dans la politique de l'Agent de codage, définissez {{< ui >}}Enforcement mode{{< /ui >}} sur {{< ui >}}Block unsafe{{< /ui >}}. Voir [Modifier ou créer une politique][9].
1. Sur chaque ordinateur de développeur, définissez le [mode](#mode) sur `enforce`. Remplacez `<CLIENT_IDS>` par les [ID client](#enable-ai-guard-without-the-installer) des Agents de codage que vous protégez :

   ```bash
   trajectory plugins security setup --mode enforce --clients <CLIENT_IDS> --yes
   ```

Trajectory gère les requêtes bloquées dans chaque Agent de codage ; le blocage ne nécessite donc aucune modification des Agents de codage.

## Afficher les résultats {#view-results}

Pour afficher les évaluations des Agents de codage, filtrez sur `@ai_guard.coding_agent:*` dans l'onglet AI Guard {{< ui >}}Investigate{{< /ui >}}. Pour conserver chaque évaluation, [créez un filtre de rétention pour les spans AI Guard][13]. Pour restreindre l'accès aux évaluations, consultez [Limiter l'accès aux spans AI Guard][14].

## Désactiver AI Guard pour les Agents de codage {#disable}

Pour désactiver AI Guard et supprimer ses hooks, exécutez la commande suivante avec les [ID client](#enable-ai-guard-without-the-installer) des Agents de codage que vous protégez. L'observabilité de Trajectory continue de fonctionner.

```bash
trajectory plugins security disable --clients cc,codex,cursor --remove-hooks
```

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/datadog-labs/trajectory
[2]: /fr/security/code_security/software_composition_analysis/supply_chain_firewall/
[3]: https://github.com/datadog-labs/trajectory/blob/main/docs/SUPPORTED-CLIENTS.md
[4]: /fr/security/ai_guard/setup/#permissions
[5]: /fr/security/ai_guard/setup/#create-keys
[6]: https://github.com/datadog-labs/trajectory/blob/main/docs/MANAGED-ENDPOINTS.md
[8]: /fr/security/ai_guard/policies/#policy-settings
[9]: /fr/security/ai_guard/policies/#edit-or-create-a-policy
[10]: /fr/security/ai_guard/policies/#policy-scope-and-inheritance
[11]: /fr/security/ai_guard/policies/#tools-policies
[12]: /fr/security/ai_guard/policies/#sensitive-data-scanning
[13]: /fr/security/ai_guard/setup/#retention-filter
[14]: /fr/security/ai_guard/setup/#limit-access
---
description: Bloquez les paquets open source malveillants et récemment publiés au
  moment de l'installation avec le Supply Chain Firewall de Datadog.
disable_toc: false
further_reading:
- link: https://securitylabs.datadoghq.com/articles/introducing-supply-chain-firewall/
  tag: Blog
  text: 'Présentation de Supply Chain Firewall : protéger les développeurs contre
    les paquets open source malveillants'
title: Supply Chain Firewall
---
{{< callout url=https://docs.google.com/forms/d/1Xqh5h1n3-jC7au2t30fdTq732dkTJqt_cb7C7T-AkPc/viewform?edit_requested=true
 btn_hidden="false" header="Rejoignez la Preview !">}}
Supply Chain Firewall est en préversion. Un accès en préversion est requis pour utiliser la CLI SCFW, Explorer et les politiques d'organisation.
{{< /callout >}}

Supply Chain Firewall (SCFW) empêche les paquets open source malveillants de pénétrer dans vos environnements de développement au moment de l'installation, avant qu'ils n'atteignent les dépôts ou les pipelines CI/CD.

SCFW encapsule les commandes du gestionnaire de paquets prises en charge (`npm`, `pip` et `poetry`). SCFW évalue chaque paquet dans une commande d'installation dans cet ordre :

1. Les [politiques d'autorisation et de blocage personnalisées](#organization-policies) que vous configurez pour votre organisation.
1. Le [flux de renseignements sur les menaces][1] de Datadog Security Research concernant les paquets open source malveillants et compromis connus.
1. Les avis de vulnérabilité, tels que les avis de sécurité GitHub. Les avis de vulnérabilité ne produisent que des avertissements.

Sur la base de ces checks, SCFW produit l'un des trois résultats pour la commande :

- **Autoriser** : Aucun problème n'est détecté et l'installation se poursuit normalement.
- **Avertir** : Signale des résultats non critiques et vous invite à confirmer si vous souhaitez poursuivre.
- **Bloquer** : Signale un résultat critique, indiquant généralement qu'un paquet est connu pour être malveillant, et bloque l'installation avec un message actionnable expliquant pourquoi.

## Installez l'interface de ligne de commande {#install-the-cli}

Installez l'interface de ligne de commande SCFW localement afin que les commandes du gestionnaire de paquets puissent être inspectées avant l'installation des paquets. 

SCFW est distribué sous la forme d'un binaire Go unique sans dépendances d'exécution, et fonctionne sur macOS et les distributions Linux courantes. Windows n'est pas pris en charge.

Vous pouvez installer SCFW 4.0.0 et versions ultérieures avec Go ou avec une version GitHub. 

Pour inspecter les commandes du gestionnaire de paquets dans CI au lieu de localement, consultez l'[action GitHub Supply Chain Firewall][3].

### Installer avec Go {#install-with-go}

Utilisez `go install` si vous avez Go 1.26 et que vous souhaitez le chemin le plus rapide vers une interface de ligne de commande fonctionnelle.

```bash
go install github.com/DataDog/supply-chain-firewall/v4/scfw@latest
```

Ceci installe le binaire `scfw` dans `$(go env GOPATH)/bin`. Ajoutez ce répertoire à votre `PATH` s'il n'y figure pas déjà.

### Installer avec une release GitHub {#install-with-a-github-release}

Installez via une release GitHub si vous n'avez pas Go installé, ou si vous souhaitez verrouiller et vérifier une release spécifique.

Téléchargez le binaire pour votre système d'exploitation et votre architecture depuis la [dernière version GitHub][2]. Avant d'exécuter ces commandes, remplacez la valeur de `scfw_expected_checksum` par la somme de contrôle publiée pour ce binaire sur la page de la version.

```bash
# Replace this placeholder with the checksum from the release page.
scfw_expected_checksum="<expected-sha256-checksum>"

# Detect the operating system used in the release artifact name.
case "$(uname -s)" in
    Darwin) scfw_os=darwin ;;
    Linux)  scfw_os=linux ;;
    *) echo "Unsupported operating system: $(uname -s)" >&2; exit 1 ;;
esac

# Detect the CPU architecture used in the release artifact name.
case "$(uname -m)" in
    x86_64)        scfw_arch=amd64 ;;
    arm64|aarch64) scfw_arch=arm64 ;;
    *) echo "Unsupported architecture: $(uname -m)" >&2; exit 1 ;;
esac

# Download the binary for the detected platform.
scfw_binary="scfw-${scfw_os}-${scfw_arch}"
curl -fLO "https://github.com/DataDog/supply-chain-firewall/releases/latest/download/${scfw_binary}"

# Calculate the downloaded binary's checksum and compare it against the published value.
scfw_actual_checksum=$(sha256sum "${scfw_binary}" | awk '{print $1}')
if [ "${scfw_actual_checksum}" != "${scfw_expected_checksum}" ]; then
    echo "Checksum verification failed" >&2
    exit 1
fi

# Install the verified binary in a directory on PATH.
chmod +x "${scfw_binary}"
sudo install "${scfw_binary}" /usr/local/bin/scfw
```

## Configurez votre environnement {#configure-your-environment}

Configurez SCFW pour stocker vos identifiants Datadog et configurez des alias de shell afin que les commandes des gestionnaires de paquets pris en charge soient automatiquement acheminées via SCFW.

```bash
scfw configure \
    --dd-api-key=<DD_API_KEY> \
    --dd-app-key=<DD_APP_KEY> \
    --dd-site=<DD_SITE> \
    --alias-npm \
    --alias-pip \
    --alias-poetry
```

La commande de configuration effectue plusieurs étapes distinctes :

- Stocke vos clés d'API et d'application de manière sécurisée dans le trousseau de votre système.

   <div class="alert alert-tip">Vous pouvez fournir vos identifiants et votre site Datadog avec les <code>DD_API_KEY</code>, <code>DD_APP_KEY</code>, et <code>DD_SITE</code> variables d'environnement au lieu de les transmettre sous forme d'options. Les variables d'environnement prévalent sur les identifiants stockés dans le trousseau système.</div>

- Ajoute la configuration d'alias de SCFW aux fichiers rc de votre shell (ceux parmi `.bashrc`, `.bash_profile`, `.zshrc` et `.zprofile` qui existent déjà). Redémarrez votre shell, ou sourcez le fichier rc approprié, pour que les alias prennent effet.

   <div class="alert alert-tip">Les options d'alias sont cumulatives : les alias ajoutés lors d'une exécution précédente restent en place, sauf si vous transmettez l'option correspondante <code>--remove-alias-*</code> option. La commande gère un bloc clairement délimité et géré par SCFW dans vos fichiers rc de shell, et ne touche à rien d'autre dans ces fichiers.</div>

- Active le transfert de logs vers Datadog. Consultez [l'intégration Supply Chain Firewall][4] pour plus de détails.

La commande de configuration accepte ces options :

| Option | Description |
| --- | --- |
| `--dd-api-key` | Clé d'API Datadog utilisée pour l'évaluation et le rapport sur la politique. |
| `--dd-app-key` | Clé d'application Datadog utilisée pour l'évaluation et le rapport sur la politique. |
| `--dd-site` | Paramètre de site Datadog utilisé pour l'évaluation et le rapport sur la politique (par défaut : `datadoghq.com`). |
| `--alias-npm` | Ajoutez un alias shell pour exécuter toutes les commandes npm via SCFW. |
| `--remove-alias-npm` | Supprimez l'alias shell npm géré par SCFW. |
| `--alias-pip` | Ajoutez des alias shell pour exécuter toutes les commandes pip/pip3 via SCFW. |
| `--remove-alias-pip` | Supprimez les alias shell pip/pip3 gérés par SCFW. |
| `--alias-poetry` | Ajoutez un alias shell pour exécuter toutes les commandes poetry via SCFW. |
| `--remove-alias-poetry` | Supprimez l'alias shell poetry géré par SCFW. |
| `--scfw-home` | Répertoire que SCFW peut utiliser comme cache local. |
| `--remove` | Supprimez toute configuration gérée par SCFW. |

Pour vérifier si vos identifiants et alias sont correctement configurés, exécutez :

```bash
scfw doctor
```

## Politiques d'organisation {#organization-policies}

Les politiques d'organisation adaptent SCFW à vos exigences de sécurité. Par exemple, une politique peut bloquer une version de paquet à laquelle votre équipe ne fait pas confiance, ou autoriser un paquet que votre équipe a vérifié.

Chaque organisation Datadog possède une politique d'organisation, définie dans la même organisation que les clés d'API et d'application SCFW. La modification de la politique d'organisation est facultative, et un administrateur définit généralement la politique une fois pour l'ensemble de l'organisation.

La politique d'organisation s'ajoute aux vérifications que Datadog effectue sur chaque paquet. Lorsque la politique d'organisation et une vérification Datadog sont en désaccord sur un paquet, la politique d'organisation prévaut. Par exemple, une vérification Datadog pourrait signaler un paquet comme malveillant alors que la politique d'organisation contient une règle d'autorisation pour ce paquet. Dans ce cas, SCFW autorise l'installation.

Si un paquet correspond à la fois à une règle d'autorisation et à une règle de blocage dans la politique d'organisation, SCFW bloque l'installation.

Les politiques d'organisation contrôlent deux types de paramètres :

- **Comportements** : comment SCFW gère les détections de niveau avertissement dans les environnements non interactifs, et comment SCFW traite les paquets récemment publiés.
- **Règles** : versions de paquets que SCFW bloque ou autorise, pour les paquets npm et PyPI.

### Modifier la politique d'organisation {#edit-the-organization-policy}

Modifiez la politique d'organisation pour bloquer ou autoriser des versions de paquets spécifiques, et pour changer la façon dont SCFW gère les avertissements et les paquets récemment publiés.

La modification de la politique d'organisation nécessite l'autorisation {{< ui >}}Vulnerability Management Write{{< /ui >}}, `appsec_vm_write`. Pour plus d'informations, consultez [Autorisations des rôles Datadog][6].

1. Dans l'organisation avec vos clés d'API et d'application SCFW, ouvrez {{< ui >}}Code Security{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Supply Chain Firewall Settings{{< /ui >}}.
1. Dans l'éditeur {{< ui >}}Policy Configuration{{< /ui >}}, modifiez le YAML de la politique. Pour plus de détails sur les champs disponibles, consultez la section [Schéma de la politique](#policy-schema).

   Pour annuler vos modifications et restaurer la politique par défaut, cliquez sur {{< ui >}}Reset to Default{{< /ui >}}.

1. Cliquez {{< ui >}}Save Configuration{{< /ui >}}.

### Schéma de la politique {#policy-schema}

Les politiques d'organisation suivent le [schéma de la politique SCFW][5] publié.

Les clés `behaviours` et `recent_packages_behaviour` utilisent l'orthographe britannique.

| Champ | Description |
| --- | --- |
| `schema-version` | Requis. La version du schéma. Doit être `1`. |
| `behaviours.non_interactive_block_on_warning` | (Par défaut : `true`) Indique si SCFW bloque les commandes avec uniquement des résultats de niveau avertissement dans les environnements non interactifs, tels que les pipelines de CI. Définissez sur `false` pour autoriser ces commandes. Dans les environnements non interactifs, ce paramètre prévaut sur les options `--allow-on-warning` et `--block-on-warning` ainsi que sur la variable d'environnement `SCFW_ON_WARNING`. |
| `behaviours.recent_packages_behaviour` | (Par défaut : `block`) Ce que SCFW fait avec les paquets publiés il y a moins de `recent_package_timeout` secondes. Accepte `block`, `warn` ou `allow`. |
| `behaviours.recent_package_timeout` | (Par défaut : `86400`) Nombre de secondes après la publication pendant lesquelles SCFW considère un paquet comme récent. La valeur par défaut est de 24 heures. |
| `policies.block` | Liste de règles pour les versions de paquets que SCFW bloque. |
| `policies.allow` | Liste de règles pour les versions de paquets que SCFW autorise. |

Chaque règle dans `policies.block` ou `policies.allow` accepte ces champs :

| Champ | Description |
| --- | --- |
| `ecosystem` | Requis. L'écosystème de paquets. Accepte `npm` ou `pypi`. |
| `package_name` | Requis. Le nom du paquet. |
| `package_version` | Requis. Un glob correspondant aux versions de paquet auxquelles la règle s'applique, comme `*` pour toutes les versions. |

### Exemple de politique {#example-policy}

Un exemple de politique montre comment les comportements et les règles s'articulent au sein d'une politique d'organisation. Partez de l'exemple plutôt que d'un éditeur vide, et remplacez les noms de paquets utilisés comme espaces réservés par les vôtres.

Cet exemple de politique émet un avertissement pour les paquets publiés au cours des 48 dernières heures. L'exemple bloque également toutes les versions d'un paquet npm et autorise une plage de versions d'un paquet PyPI :

```yaml
schema-version: 1
behaviours:
  non_interactive_block_on_warning: true
  recent_packages_behaviour: warn
  # 48 hours, in seconds
  recent_package_timeout: 172800
policies:
  block:
    - ecosystem: npm
      package_name: <NPM_PACKAGE_NAME>
      package_version: "*"
  allow:
    - ecosystem: pypi
      package_name: <PYPI_PACKAGE_NAME>
      package_version: "2.31.*"
```

## Inspectez un paquet lors de l'installation {#inspect-a-package-during-install}

Après avoir installé et configuré SCFW, les commandes `npm`, `pip` et `poetry` sont automatiquement acheminées via SCFW. 

Pour inspecter une commande manuellement à la place, ajoutez `scfw run --` devant :

```bash
scfw run -- npm install react
scfw run -- pip install -r requirements.txt
```

La commande `scfw run` prend en charge ces options :

| Option | Description |
| --- | --- |
| `--executable` | Exécutable du gestionnaire de paquets à utiliser pour exécuter les commandes (par défaut : déterminé par l'environnement). |
| `--error-on-block` | Traite les commandes bloquées comme des erreurs, ce qui signifie une sortie non nulle. Utile pour les scripts et la CI. |
| `--allow-on-warning` | Autorise de manière non interactive les commandes ne présentant que des résultats de niveau avertissement. |
| `--block-on-warning` | Bloque de manière non interactive les commandes ne présentant que des résultats de niveau avertissement. |

La variable d'environnement `SCFW_ON_WARNING` (`allow` ou `block`) a le même effet que `--allow-on-warning` ou `--block-on-warning`, et est prioritaire lorsqu'elle est définie. Une variable d'environnement est utile pour appliquer une politique cohérente dans l'ensemble d'un environnement de CI sans modifier chaque invocation. Dans les contextes non interactifs sans terminal, SCFW ne peut pas demander de confirmation, il bloque donc par défaut les résultats de niveau avertissement, sauf si `--allow-on-warning`, `--block-on-warning` ou `SCFW_ON_WARNING` est défini.

Pour les CLI SCFW connectées à Datadog, le paramètre de politique d'organisation `behaviours.non_interactive_block_on_warning` prévaut sur ces options dans les contextes non interactifs. Consultez la section [Schéma de la politique](#policy-schema).

## Étudier les résultats de l'installation {#investigate-installation-outcomes}

SCFW pourrait bloquer un paquet dont votre équipe a besoin, ou autoriser un paquet que vous vous attendiez à voir bloqué par SCFW. SCFW Explorer montre quelles vérifications Datadog et quelles règles de politique d'organisation ont déterminé chaque résultat.

SCFW Explorer inclut chaque commande d'installation inspectée par une CLI SCFW configurée avec des identifiants Datadog.

1. Ouvrez {{< ui >}}Code Security{{< /ui >}} > {{< ui >}}Supply Chain Firewall{{< /ui >}}.

   Chaque ligne affiche le résultat, l'heure, le nom et la version du paquet, le host et le dépôt.

1. (Facultatif) Filtrez les installations par {{< ui >}}Outcome{{< /ui >}}, {{< ui >}}Ecosystem{{< /ui >}}, {{< ui >}}Library name{{< /ui >}} ou {{< ui >}}Host name{{< /ui >}}.
1. Cliquez sur une installation pour ouvrir ses détails.
1. Dans {{< ui >}}Triggered policies{{< /ui >}}, examinez le résultat de chaque vérification effectuée par SCFW sur le paquet. Les résultats proviennent de deux sources :
   - **Vérifications Datadog** : Indiquent si Datadog a signalé le paquet, ainsi que l'avis à l'origine du signalement. Les avertissements n'ont pas leur propre résultat. Lorsqu'une vérification Datadog émet un avertissement concernant un paquet, le résultat indique si SCFW a autorisé ou bloqué l'installation.
   - **Politique d'organisation** : Affiche la règle ou le comportement qui s'est appliqué, tel que `policies.block: pypi/pygame@2.6.1` ou `behaviours.non_interactive_block_on_warning: false`.

## Compatibilité {#compatibility}

SCFW prend en charge ces versions de gestionnaires de paquets et sous-commandes :

| Gestionnaire de paquets | Versions prises en charge | Sous-commandes inspectées |
|------------------|--------------------|-------------------------|
| npm | 7.0 et versions ultérieures | `install` (y compris les alias) |
| pip | 22.2 et versions ultérieures | `install` |
| poetry | 1.7 et versions ultérieures | `add`, `install`, `sync`, `update` |

Les sous-commandes autres que celles spécifiées s'exécutent toujours sans inspection.

Si une version de gestionnaire de paquets est inférieure à sa version minimale prise en charge, SCFW refuse d'exécuter les sous-commandes inspectées pour celle-ci, plutôt que de les laisser s'exécuter sans inspection. Ce comportement de sécurité par défaut est destiné à bloquer les installations malveillantes connues. Mettez à niveau vers une version prise en charge pour inspecter les commandes normalement.

## Désinstallez SCFW {#uninstall-scfw}

La désinstallation de SCFW supprime l'interface de ligne de commande et la configuration qu'elle gère de votre environnement.

Avant de supprimer le binaire, exécutez `scfw configure --remove` pour supprimer la configuration gérée par SCFW de votre environnement :

```bash
scfw configure --remove
```

Supprimez ensuite le binaire `scfw`, par exemple en le supprimant de `/usr/local/bin`, ou de `$(go env GOPATH)/bin` si vous l'avez installé avec `go install`.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/malicious-software-packages-dataset
[2]: https://github.com/DataDog/supply-chain-firewall/releases/latest
[3]: /fr/security/code_security/dev_tool_int/scfw_github_action/
[4]: /fr/integrations/supply-chain-firewall/
[5]: https://raw.githubusercontent.com/DataDog/schema/main/code-security/scfw/v1.0/schema.json
[6]: /fr/account_management/rbac/permissions/
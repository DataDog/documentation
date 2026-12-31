---
aliases:
- /fr/security/cloud_security_management/setup/csm_cloud_workload_security/agent/linux
- /fr/security/cloud_security_management/setup/csm_pro/agent/linux/
- /fr/security/cloud_security_management/setup/csm_enterprise/agent/linux/
code_lang: linux
code_lang_weight: 80
title: Configuration de Cloud Security sur Linux
type: multi-code-lang
---
Utilisez les instructions suivantes pour activer Misconfigurations et Cloud Security Vulnerabilities.

{{< partial name="security-platform/CSW-billing-note.html" >}}


## Prérequis {#prerequisites}

- Datadog Agent version `7.46` ou ultérieure.

## Installation {#installation}

Pour un déploiement basé sur des paquets, [installez le paquet Datadog][6] avec votre gestionnaire de paquets, puis modifiez les fichiers listés ci-dessous.

{{< code-block lang="bash" filename="/etc/datadog-agent/datadog.yaml" disable_copy="false" collapsible="true" >}}
compliance_config:
  ## @param enabled - boolean - optional - default: false
  ## Set to true to enable CIS benchmarks for Misconfigurations.
  #
  enabled: true
  host_benchmarks:
    enabled: true

# Vulnerabilities are evaluated and scanned against your containers and hosts every hour.
sbom:
  enabled: true
  # Set to true to enable container image vulnerability scanning
  container_image:
    enabled: true
    # Enables scanning of application libraries in addition to OS packages (Agent 7.70+)
    analyzers: ["os", "languages"]
  # Set to true to enable host vulnerability scanning
  host:
    enabled: true
    # Enables scanning of application libraries in addition to OS packages (Agent 7.70+)
    analyzers: ["os", "languages"]
  # Enables runtime package prioritization (Agent 7.79+)
  # See Runtime Package Prioritization section below.
  enrichment:
    usage:
      enabled: true
{{< /code-block >}}

**Remarque** : `enrichment.usage.enabled: true` nécessite le Datadog Agent **7.79.0 ou une version ultérieure**. Consultez la section [Runtime Package Prioritization](#runtime-package-prioritization) pour connaître les exigences.

Si `/etc/datadog-agent/security-agent.yaml` n'existe pas, créez-le à partir du fichier d'exemple fourni avec l'Agent et donnez au groupe `dd-agent` un accès en lecture :

```shell
sudo cp /etc/datadog-agent/security-agent.yaml.example /etc/datadog-agent/security-agent.yaml
sudo chmod 640 /etc/datadog-agent/security-agent.yaml
sudo chgrp dd-agent /etc/datadog-agent/security-agent.yaml
```

Activez ensuite Misconfigurations dans `security-agent.yaml` :

{{< code-block lang="bash" filename="/etc/datadog-agent/security-agent.yaml" disable_copy="false" collapsible="true" >}}
compliance_config:
  ## @param enabled - boolean - optional - default: false
  ## Set to true to enable CIS benchmarks for Misconfigurations.
  #
  enabled: true
  host_benchmarks:
    enabled: true
{{< /code-block >}}

**Remarque** : L'analyseur `languages` nécessite le Datadog Agent **7.70 ou une version ultérieure**. Lorsqu'elle est activée, cette fonctionnalité détecte les vulnérabilités dans les bibliothèques applicatives gérées par des gestionnaires de paquets tels que npm, pip, Maven/Gradle, NuGet, les modules Go, Cargo et Bundler, en plus des paquets système. Lorsque le champ `analyzers` est omis, seuls les paquets système sont scannés pour les images de conteneur. Consultez [Gestionnaires de paquets applicatifs pris en charge](#supported-application-library-package-managers) pour obtenir la liste complète.

### Gestionnaires de paquets de bibliothèques d'applications pris en charge {#supported-application-library-package-managers}

{{% csm-language-package-managers %}}

## Runtime Package Prioritization {#runtime-package-prioritization}

{{% csm-runtime-package-prioritization %}}

Ajoutez le bloc `enrichment` à la section `sbom` de votre fichier `datadog.yaml` :

{{< code-block lang="bash" filename="/etc/datadog-agent/datadog.yaml" disable_copy="false" collapsible="true" >}}
sbom:
  enabled: true
  container_image:
    enabled: true
  # Enables runtime package prioritization (Agent 7.79+)
  enrichment:
    usage:
      enabled: true
{{< /code-block >}}

Redémarrez l'Agent après avoir appliqué les modifications.

Pour vérifier la configuration, filtrez les résultats de vulnérabilité par [signaux d'exécution][9].

**Remarques** :

- Vous pouvez également utiliser le [script d'installation de l'Agent][5] suivant pour activer automatiquement Misconfigurations :

  ```shell
  DD_COMPLIANCE_CONFIG_ENABLED=true DD_API_KEY=<DATADOG_API_KEY> DD_SITE="datadoghq.com" bash -c "$(curl -L https://install.datadoghq.com/scripts/install_script_agent7.sh)"
  ```

- Le script d'installation de l'Agent n'active pas les benchmarks du host ni Cloud Security Vulnerabilities. Si vous utilisez le script, mettez à jour manuellement le fichier `datadog.yaml` pour activer `host_benchmarks` pour Misconfigurations, ainsi que `sbom` et `container_image` pour Cloud Security Vulnerabilities.

[5]: /fr/getting_started/agent/#installation
[6]: /fr/agent/?tab=Linux
[9]: /fr/security/cloud_security_management/triage_and_prioritize/runtime_prioritization_engine/#filter-findings-by-runtime-signals
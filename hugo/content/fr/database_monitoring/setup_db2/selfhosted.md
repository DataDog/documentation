---
description: Installez et configurez Database Monitoring pour IBM Db2 auto-hébergé.
further_reading:
- link: /integrations/ibm-db2/
  tag: Documentation
  text: Intégration IBM Db2
- link: /database_monitoring/
  tag: Documentation
  text: Database Monitoring
- link: /database_monitoring/guide/database_identifier/
  tag: Documentation
  text: Spécification d'un identifiant de base de données
title: Configuration de Database Monitoring pour IBM Db2 auto-hébergé
---
<div class="alert alert-info">
Cette fonctionnalité est en préversion et nécessite Datadog Agent v7.86 ou une version ultérieure. Les clients qui participent à la préversion de Datadog Database Monitoring pour IBM Db2 <strong>ne sont pas facturés</strong> pour leur utilisation pendant la période de préversion. Pour demander l'accès, contactez votre équipe Datadog chargée de votre compte.
</div>

Datadog Database Monitoring (DBM) pour IBM Db2 collecte les métadonnées d'instance de base de données, les métriques de performance des requêtes et le SQL obfusqué pour vous aider à analyser les performances de la base de données.

Utilisez ce guide pour les bases de données Db2 auto-hébergées, y compris les bases de données exécutées sur des machines virtuelles cloud telles qu'Amazon EC2.

## Avant de commencer {#before-you-begin}

Versions d'IBM Db2 prises en charge
: 11.1, 11.5 et 12.1.

Versions de l'Agent prises en charge
: 7.86 ou une version ultérieure. L'Agent n'inclut pas le pilote `ibm_db` Python. Installez le pilote comme décrit à l'[étape 3](#step-3-install-the-agent-and-the-ibm_db-driver).

Plateformes prises en charge
: IBM Db2 for Linux, UNIX, and Windows (Db2 LUW).

Accès réseau
: Autorisez l'Agent à atteindre l'adresse directe de chaque serveur Db2 sur le port de service Db2 (`50000` par défaut). Autorisez les connexions HTTPS sortantes vers [Datadog][23]. Sur Amazon EC2, configurez les groupes de sécurité et le routage VPC pour autoriser les connexions du host de l'Agent aux serveurs Db2.

## Données collectées {#data-collected}

Database Monitoring collecte les données suivantes depuis IBM Db2 :

**Instance de base de données**
: Informations sur l'instance, y compris la version de la base de données, le nom de host et le port, collectées toutes les 5 minutes. Les tags personnalisés prennent en charge le filtrage et le regroupement.

**Métriques de requête**
: Métriques de performance agrégées pour les requêtes normalisées, collectées par défaut depuis le cache de packages Db2 toutes les 10 secondes. Les métriques incluent le nombre d'exécutions, le temps d'exécution, le temps CPU, les lignes lues, les lignes renvoyées, les attentes de verrouillage et le temps d'attente de verrouillage.

**Texte complet de la requête**
: Texte SQL obfusqué lié aux métriques de requête par signature de requête.

## Configuration {#setup}

### Étape 1 : activer la surveillance {#step-1-enable-monitoring}

En tant qu'administrateur de l'instance Db2, activez les commutateurs de surveillance décrits dans les [instructions d'activation de la surveillance][1] de l'intégration IBM Db2.

Dans chaque base de données surveillée sur chaque serveur, y compris les serveurs de secours HADR (High Availability Disaster Recovery), vérifiez les paramètres des métriques d'activité et de requête. Remplacez `<DB_NAME>` par le nom de la base de données que vous souhaitez surveiller :

```shell
db2 get db cfg for <DB_NAME> | grep -i MON_
```

`MON_ACT_METRICS` et `MON_REQ_METRICS` doivent être `BASE` ou `EXTENDED`. La valeur par défaut de Db2 est `BASE`. Si l'un ou l'autre paramètre est `NONE`, connectez-vous à la base de données en tant qu'administrateur et définissez-le sur `BASE` :

```shell
db2 connect to <DB_NAME>
db2 UPDATE DB CFG FOR <DB_NAME> USING <PARAMETER> BASE
```

La connexion permet à la mise à jour de la configuration de prendre effet en ligne. `MON_ACT_METRICS` doit être activé car les métriques de requête reposent sur les nombres d'exécutions du coordinateur enregistrés via les métriques d'activité.

Pour plus de détails, consultez la [commande UPDATE DATABASE CONFIGURATION][2], le [paramètre des métriques d'activité][3] et le [paramètre des métriques de requête][4] d'IBM.

### Étape 2 : créer l'utilisateur Datadog et accorder l'accès {#step-2-create-the-datadog-user-and-grant-access}

Créez un utilisateur `datadog` dédié dans le système d'exploitation ou le fournisseur d'authentification utilisé par Db2. Connectez-vous à chaque base de données que vous souhaitez surveiller en tant qu'utilisateur disposant de l'autorité `ACCESSCTRL` ou `SECADM`, et accordez l'accès aux fonctions de surveillance :

```sql
GRANT CONNECT ON DATABASE TO USER datadog;
GRANT EXECUTE ON FUNCTION SYSPROC.MON_GET_INSTANCE TO USER datadog;
GRANT EXECUTE ON FUNCTION SYSPROC.MON_GET_DATABASE TO USER datadog;
GRANT EXECUTE ON FUNCTION SYSPROC.MON_GET_BUFFERPOOL TO USER datadog;
GRANT EXECUTE ON FUNCTION SYSPROC.MON_GET_TABLESPACE TO USER datadog;
GRANT EXECUTE ON FUNCTION SYSPROC.MON_GET_TRANSACTION_LOG TO USER datadog;
GRANT EXECUTE ON FUNCTION SYSPROC.MON_GET_PKG_CACHE_STMT TO USER datadog;
```

Ces droits d'accès n'incluent pas l'accès en lecture aux tables. Pour plus de détails, consultez [Autorisations de base de données][5].

#### Stocker votre mot de passe de manière sécurisée {#securely-store-your-password}

{{% dbm-secret %}}

### Étape 3 : installer l'Agent et le pilote `ibm_db` {#step-3-install-the-agent-and-the-ibm-db-driver}

Installez l'Agent sur le serveur Db2 ou sur un host distinct disposant d'un accès réseau à l'adresse directe de chaque serveur de base de données. Un Agent installé sur un host peut également surveiller Db2 s'exécutant dans Docker ou Kubernetes.

Sélectionnez la méthode de déploiement de l'Agent :

{{< tabs >}}
{{% tab "Host" %}}

1. [Installez le Datadog Agent][6] en version 7.86 ou ultérieure.
2. Sur Linux, installez le pilote IBM avec le programme d'installation de paquets Python intégré à l'Agent :

   ```shell
   sudo -Hu dd-agent /opt/datadog-agent/embedded/bin/pip install ibm_db==3.2.6
   ```

   Pour les exigences relatives au compilateur et aux bibliothèques, consultez [Dépendances][7]. Pour les réseaux restreints, consultez [Installation de la bibliothèque cliente `ibm_db` hors ligne][8].

   Pour Windows, suivez les [instructions d'installation du pilote Windows][13] de l'intégration IBM Db2.

[6]: /fr/agent/
[7]: /fr/integrations/ibm-db2/#dependencies
[8]: /fr/integrations/ibm-db2/#installing-ibm_db-client-library-offline
[13]: /fr/integrations/ibm-db2/#windows

{{% /tab %}}
{{% tab "Docker" %}}

Installez Docker en suivant les instructions correspondant au système d'exploitation de votre host. Pour Amazon Linux, suivez les [instructions d'installation de Docker sur AWS][24], y compris la reconnexion pour appliquer les modifications d'appartenance au groupe Docker.

L'image de conteneur de l'Agent n'inclut pas le pilote `ibm_db`. Créez une image personnalisée incluant le pilote :

```dockerfile
FROM registry.datadoghq.com/agent:<AGENT_VERSION>
RUN /opt/datadog-agent/embedded/bin/pip install ibm_db==3.2.6
```

Remplacez `<AGENT_VERSION>` par `7.86.0` ou une version ultérieure. Enregistrez le Dockerfile et construisez l'image depuis le même répertoire :

```shell
docker build -t dd-agent-db2:<AGENT_VERSION> .
```

L'installation de `ibm_db` télécharge le pilote CLI IBM, donc la construction de l'image nécessite un accès réseau à IBM. Pour les environnements avec un accès réseau restreint, consultez [Installation de la bibliothèque cliente `ibm_db` hors ligne][8].

Poursuivez avec la vérification partagée et la configuration du pilote à l'[étape 4](#step-4-configure-the-agent), puis [exécutez le conteneur de l'Agent](#run-the-agent-in-docker). Pour les autres options du Docker Agent, consultez la [documentation du Docker Agent][21]. Pour configurer la vérification avec des étiquettes de conteneur au lieu d'un fichier de configuration monté, suivez les [instructions d'Autodiscovery Docker][9] et spécifiez `ibm_db2` comme nom d'intégration.

[8]: /fr/integrations/ibm-db2/#installing-ibm_db-client-library-offline
[9]: /fr/containers/docker/integrations/
[21]: /fr/containers/docker/
[24]: https://docs.aws.amazon.com/AmazonECS/latest/developerguide/create-container-image.html#create-container-image-install-docker

{{% /tab %}}
{{% tab "Kubernetes" %}}

Construisez une image d'Agent personnalisée en utilisant le Dockerfile dans l'onglet **Docker** et envoyez-la vers un registre accessible à votre cluster. Configurez l'[Agent Kubernetes][22] pour utiliser cette image.

Pour la configuration de l'intégration, suivez les [instructions d'Autodiscovery Kubernetes][12] ou les [instructions de vérification de cluster][11]. Spécifiez `ibm_db2` comme nom d'intégration et utilisez les paramètres de connexion à la base de données indiqués à l'[étape 4](#step-4-configure-the-agent).

Configurez le [backend de secrets][10] sur l'Agent qui exécute la vérification. Avec les vérifications de cluster, il s'agit du Cluster Checks Runner, qui nécessite également l'image personnalisée et la [configuration du réacheminement automatique du client (ACR)](#disable-automatic-client-reroute).

[10]: /fr/agent/configuration/secrets-management/
[11]: /fr/containers/cluster_agent/clusterchecks/
[12]: /fr/containers/kubernetes/integrations/
[22]: /fr/containers/kubernetes/

{{% /tab %}}
{{< /tabs >}}

### Étape 4 : configurer l'Agent {#step-4-configure-the-agent}

Pour un host Linux ou un [Docker Agent](#run-the-agent-in-docker), enregistrez cette configuration sur le host de l'Agent dans `/etc/datadog-agent/conf.d/ibm_db2.d/conf.yaml`. Créez le répertoire s'il n'existe pas. Pour les autres plateformes de host, consultez le [répertoire de configuration de l'Agent][20]. Pour Kubernetes, appliquez les paramètres d'instance en utilisant la méthode de configuration sélectionnée à l'étape 3.

Configurez une instance de vérification par base de données et par serveur. Database Monitoring nécessite `host` et `port`. Cet exemple surveille le même nom de base de données sur deux serveurs avec des adresses fixes distinctes :

```yaml
init_config: {}
instances:
  - dbm: true
    host: db2-a.example.com
    port: 50000
    db: <DB_NAME>
    username: datadog
    password: "ENC[datadog_user_database_password]"
    service: <SERVICE>
    database_identifier:
      template: "$resolved_hostname:$port"
    tags:
      - env:<ENV>

  - dbm: true
    host: db2-b.example.com
    port: 50000
    db: <DB_NAME>
    username: datadog
    password: "ENC[datadog_user_database_password]"
    service: <SERVICE>
    database_identifier:
      template: "$resolved_hostname:$port"
    tags:
      - env:<ENV>
```

Si chaque serveur exécute son propre Agent, incluez uniquement l'entrée de ce serveur dans sa configuration. Ajoutez une entrée pour chaque base de données supplémentaire.

- Utilisez l'adresse directe de chaque serveur. N'utilisez pas d'adresse IP virtuelle, d'équilibreur de charge ou de nom DNS de basculement. Consultez [Se connecter à un serveur fixe][14].
- Désactivez l'ACR pour le pilote IBM de l'Agent. Consultez [Désactiver le reroutage automatique des clients](#disable-automatic-client-reroute).
- Maintenez l'identifiant de chaque serveur stable lors des changements entre les rôles principal et de secours. Ne partagez pas d'identifiant de cluster entre les serveurs. Consultez [Configuration HADR][16].
- Ne configurez pas deux Agents ou des instances de vérification en double pour collecter la même base de données sur le même serveur.

#### Désactiver le reroutage automatique des clients {#disable-automatic-client-reroute}

Désactivez le reroutage automatique des clients pour le pilote IBM de l'Agent afin que chaque collecteur reste connecté au serveur configuré, y compris après une reprise HADR. Une adresse directe seule n'empêche pas le pilote d'effectuer un reroutage vers un autre serveur. Le reroutage mélange les charges de travail de deux serveurs sous un seul identifiant.

1. Créez un fichier `db2dsdriver.cfg` pour le pilote de l'Agent, tel que `/etc/datadog-agent/db2dsdriver.cfg`. Pour chaque base de données, host et port configurés, définissez `enableAcr` et `enableAlternateServerListFirstConnect` sur `false`. Pour un exemple complet, consultez [Désactiver le reroutage automatique des clients][15].
2. Définissez la variable d'environnement `DB2DSDRIVER_CFG_PATH` dans l'environnement du service de l'Agent sur le chemin absolu du fichier. La définition de la variable dans votre shell n'affecte pas le service de l'Agent.
   - **Linux (systemd)** : Exécutez `sudo systemctl edit datadog-agent` et ajoutez :

     ```ini
     [Service]
     Environment="DB2DSDRIVER_CFG_PATH=/etc/datadog-agent/db2dsdriver.cfg"
     ```

   - **Windows** : Ajoutez `DB2DSDRIVER_CFG_PATH=<PATH>` à la valeur multi-chaîne `Environment` de la clé de registre `HKEY_LOCAL_MACHINE\SYSTEM\CurrentControlSet\Services\datadogagent`.
   - **Containers** : Copiez `db2dsdriver.cfg` dans l'image ou montez-le dans le conteneur. Définissez `DB2DSDRIVER_CFG_PATH` sur le chemin absolu du fichier à l'intérieur du conteneur.

Appliquez ces paramètres à la configuration du pilote de l'Agent, et non à la configuration du pilote de votre application.

Pour un Agent installé sur un host, [redémarrez l'Agent][17] après avoir configuré la vérification, le pilote et le backend de secrets. Pour Kubernetes, appliquez la configuration mise à jour à l'Agent qui exécute la vérification.

#### Exécuter l'Agent dans Docker {#run-the-agent-in-docker}

Après avoir préparé la configuration de la vérification et `db2dsdriver.cfg`, exécutez la commande suivante. Remplacez `<DATADOG_API_KEY>` par votre clé d'API Datadog, `<DATADOG_SITE>` par votre {{< region-param key=dd_site code="true" >}}, et `<AGENT_VERSION>` par le tag que vous avez créé à l'étape 3 :

```shell
docker run -d --name dd-agent \
  --restart unless-stopped \
  --cgroupns host \
  --pid host \
  -e DD_API_KEY="<DATADOG_API_KEY>" \
  -e DD_SITE="<DATADOG_SITE>" \
  -e DB2DSDRIVER_CFG_PATH=/etc/datadog-agent/db2dsdriver.cfg \
  -v /var/run/docker.sock:/var/run/docker.sock:ro \
  -v /proc/:/host/proc/:ro \
  -v /sys/fs/cgroup/:/host/sys/fs/cgroup:ro \
  -v /etc/datadog-agent/conf.d/ibm_db2.d:/etc/datadog-agent/conf.d/ibm_db2.d:ro \
  -v /etc/datadog-agent/db2dsdriver.cfg:/etc/datadog-agent/db2dsdriver.cfg:ro \
  dd-agent-db2:<AGENT_VERSION>
```

La commande monte la configuration de la vérification et la configuration du pilote dans le conteneur, et définit `DB2DSDRIVER_CFG_PATH` sur le processus de l'Agent. Les paramètres du shell du host ou `datadog.yaml` ne sont pas propagés automatiquement dans le conteneur.

Pour éviter d'exposer en texte clair le mot de passe de l'utilisateur `datadog`, utilisez le [package de gestion des secrets][10] de l'Agent et déclarez le mot de passe en utilisant la syntaxe `ENC[]`. Alternativement, consultez la [documentation sur les variables de modèle Autodiscovery][25] pour fournir le mot de passe en tant que variable d'environnement.

### Étape 5 : Valider {#step-5-validate}

Exécutez la commande de statut pour l'Agent qui exécute la vérification :

{{< tabs >}}
{{% tab "Host" %}}

```shell
datadog-agent status
```

{{% /tab %}}
{{% tab "Docker" %}}

```shell
docker exec dd-agent agent status
```

{{% /tab %}}
{{% tab "Kubernetes" %}}

Suivez les [instructions permettant de vérifier le statut de l'Agent Kubernetes][26]. Avec les vérifications de cluster, vérifiez le statut du Cluster Checks Runner qui exécute la vérification Db2.

[26]: /fr/agent/configuration/agent-commands/#agent-information

{{% /tab %}}
{{< /tabs >}}

Recherchez `ibm_db2` sous **Checks** et confirmez que la vérification ne présente aucune erreur. Dans Datadog, ouvrez **Database Monitoring > Databases** pour trouver l'instance. Ouvrez **Database Monitoring > Queries** et sélectionnez **IBM Db2** pour afficher les métriques de requête.

## Personnaliser l'identifiant de base de données {#customize-the-database-identifier}

L'option `database_identifier.template` contrôle la façon dont l'instance apparaît dans DBM. Définissez-la explicitement sur `$resolved_hostname:$port` pour distinguer les serveurs et les multiples instances Db2 sur un même host. Les variables de modèle incluent `$resolved_hostname`, `$host`, `$port` et les clés de tag configurées telles que `$env`.

Pour `host: db2-a.example.com`, `port: 50000` et le tag `env:production` :

| Modèle | Résultat |
| -------- | ------ |
| `$resolved_hostname:$port` | `db2-a.example.com:50000` |
| `$env-$resolved_hostname:$port` | `production-db2-a.example.com:50000` |

Utilisez des identifiants distincts pour des serveurs distincts, y compris pour les deux membres d'une paire HADR. Consultez [Spécifier un identifiant de base de données][18].

## Référence de configuration {#configuration-reference}

Pour toutes les options d'intégration, consultez la [configuration exemple][19].

### Paramètres de Database Monitoring {#database-monitoring-settings}

| Champ | Type | Par défaut | Description |
| ----- | ---- | ------- | ----------- |
| `dbm` | Booléen | `false` | Activer Database Monitoring. Requis pour les métriques de requête et la collecte du texte complet des requêtes. |

### Identifiant de base de données {#database-identifier}

| Champ | Type | Par défaut | Description |
| ----- | ---- | ------- | ----------- |
| `database_identifier.template` | chaîne | `$resolved_hostname` | Modèle pour l'identifiant de base de données. Prend en charge `$resolved_hostname`, `$host`, `$port` et les clés de tag configurées. Définissez-la explicitement sur `$resolved_hostname:$port` pour les connexions directes. |

### Métriques de requête {#query-metrics}

| Champ | Type | Par défaut | Description |
| ----- | ---- | ------- | ----------- |
| `query_metrics.enabled` | Booléen | `true` | Activer les métriques de requête et la collecte du texte complet des requêtes. Nécessite `dbm: true`. |
| `query_metrics.collection_interval` | nombre | `10` | Intervalle entre les collectes de métriques de requête, en secondes. Doit être supérieur à zéro. |
| `query_metrics.query_timeout` | entier | `10` | Délai d'expiration en secondes pour chaque analyse de compteur ou recherche de texte d'instruction. Ne limite pas la durée totale de collecte et n'affecte pas les autres collecteurs. Doit être supérieur à zéro. |

## Limitations {#limitations}

- Les métriques de requête sont des différences entre les compteurs cumulatifs du cache de packages. Les nouvelles entrées de cache établissent une ligne de base avant que les exécutions ultérieures n'apparaissent dans les métriques. Les exécutions d'instructions évincées du cache de packages entre les collectes peuvent être manquées.
- Pour collecter des métriques de requête à partir d'une instance de secours HADR, activez les lectures sur l'instance de secours. Chaque serveur rapporte sa propre charge de travail de requête. Consultez [Haute disponibilité et reprise après sinistre (HADR)][16].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/integrations/ibm-db2/#enable-monitoring
[2]: https://www.ibm.com/docs/en/db2/12.1.x?topic=commands-update-database-configuration
[3]: https://www.ibm.com/docs/en/db2/12.1.x?topic=parameters-mon-act-metrics-monitoring-activity-metrics
[4]: https://www.ibm.com/docs/en/db2/12.1.x?topic=parameters-mon-req-metrics-monitoring-request-metrics
[5]: /fr/integrations/ibm-db2/#database-permissions
[10]: /fr/agent/configuration/secrets-management/
[14]: /fr/integrations/ibm-db2/#connect-to-a-fixed-server
[15]: /fr/integrations/ibm-db2/#disable-automatic-client-reroute
[16]: /fr/integrations/ibm-db2/#high-availability-disaster-recovery-hadr
[17]: /fr/agent/configuration/agent-commands/#restart-the-agent
[18]: /fr/database_monitoring/guide/database_identifier/
[19]: https://github.com/DataDog/integrations-core/blob/master/ibm_db2/datadog_checks/ibm_db2/data/conf.yaml.example
[20]: /fr/agent/configuration/agent-configuration-files/#agent-configuration-directory
[23]: /fr/agent/configuration/network/#destinations
[25]: /fr/containers/guide/template_variables/
---
aliases:
- /fr/data_streams/kafka/data_collection
description: Configurez Kafka Console, y compris les prérequis, la configuration de
  l'Agent et les étapes supplémentaires nécessaires pour lire les messages, créer
  des topics et supprimer des topics.
further_reading:
- link: https://www.datadoghq.com/blog/kafka-console/
  tag: Blog
  text: Résolvez les problèmes Kafka à chaque couche de votre pile avec Kafka Console.
title: Configuration de la console Kafka
---
Cette page couvre les prérequis et les étapes de configuration de la console Kafka.

## Prérequis {#prerequisites}

### Version du Datadog Agent {#datadog-agent-version}

La version 7.78 ou ultérieure du Datadog Agent est requise.

### Autorisations ACL {#acl-permissions}

Si votre cluster Kafka utilise des ACL, l'utilisateur du Datadog Agent nécessite les autorisations minimales suivantes :

| Nom de la ressource | Type de ressource | Opération |
|---------------|---------------|------------------|
| `kafka-cluster` | `CLUSTER`   | `Describe`       |
| `kafka-cluster` | `CLUSTER`   | `DescribeConfigs` |
| `*`           | `TOPIC`       | `Describe`       |
| `*`           | `TOPIC`       | `DescribeConfigs` |
| `*`           | `GROUP`       | `Describe`       |

## Configuration {#setup}

Activez Kafka Console en définissant `enable_cluster_monitoring: true` dans l'intégration [Kafka Consumer][12].

Pour obtenir des instructions de configuration supplémentaires adaptées à votre environnement, accédez à la [page de configuration de Kafka Console][1] et cliquez sur {{< ui >}}Get Started{{< / ui >}}. Choisissez ensuite votre environnement et suivez les instructions.

{{< img src="data_streams/kafka_setup-2.png" alt="La boîte de dialogue de configuration de la console Kafka affichant la sélection de l'environnement, le protocole de sécurité, les options du registre de schémas et les instructions de configuration Kubernetes" >}}

Vous pouvez copier les instructions de configuration directement dans un agent IA à l'aide de {{< ui >}}Copy for AI{{< /ui >}}.

## Activer les actions Kafka {#enable-kafka-actions}

Les actions Kafka vous permettent de lire des messages, de créer des topics et de supprimer des topics depuis Kafka Console. Cette section ne s'applique que si vous souhaitez utiliser ces actions. Ignorez-la si vous avez uniquement besoin de la surveillance.

### Configuration à distance {#remote-configuration}

[Configuration à distance][3] doit être activée à trois niveaux :

1. Au [niveau de l'organisation][5].
2. Au [niveau de l'Agent][10].
3. Au [niveau de la clé d'API][11].

### Autorisations ACL supplémentaires {#additional-acl-permissions}

Le Datadog Agent exécute chaque action sur votre cluster Kafka. En plus des autorisations ACL listées dans [Prérequis](#acl-permissions), accordez à l'utilisateur de l'Agent les ACL pour chaque action que vous prévoyez d'utiliser :

| Action         | Nom de la ressource | Type de ressource | Opération |
|----------------|---------------|---------------|-----------|
| Lire les messages  | `*`           | `TOPIC`       | `Read`    |
| Créer un topic | `*`           | `TOPIC`       | `Create`  |
| Supprimer un topic | `*`           | `TOPIC`       | `Delete`  |

Le nom de ressource `*` applique l'opération à tous les topics. Pour limiter une action à des topics spécifiques, remplacez `*` par ces noms de topics.

### Autorisations utilisateur {#user-permissions}

Chaque action nécessite une autorisation utilisateur :

| Action         | Autorisation                                   |
|----------------|----------------------------------------------|
| Lire les messages  | `Data Streams Monitoring Capture Messages`   |
| Créer un topic | `Data Streams Monitoring Kafka Create Topic` |
| Supprimer un topic | `Data Streams Monitoring Kafka Delete Topic` |

Datadog enregistre chaque action Kafka dans [Audit Trail][13] sous la catégorie Data Streams Monitoring. Chaque entrée inclut l'utilisateur, le topic et le cluster.

<div class="alert alert-warning">La suppression d'un topic efface définitivement ce topic et tous ses messages. Accordez cette <code>Data Streams Monitoring Kafka Delete Topic</code> autorisation uniquement aux utilisateurs qui gèrent vos topics Kafka.</div>

Vous pouvez vérifier vos autorisations actuelles sur votre [{{< ui >}}Profile{{< /ui >}} page][7]. Pour activer les autorisations, modifiez un rôle existant ou créez un rôle sur la [{{< ui >}}Roles{{< /ui >}} page][8]. Si vous n'avez pas l'autorisation de modifier les rôles, contactez l'administrateur de votre organisation.

{{% collapse-content title="Créez un rôle et attribuez-le aux utilisateurs" level="h4" expanded=false %}}

#### 1. Créez un rôle {#1-create-a-role}

1. Accédez à la [{{< ui >}}Roles{{< /ui >}} page][8] dans Datadog.
2. Cliquez sur {{< ui >}}\+ New Role{{< /ui >}} dans le coin supérieur droit.
   <div class="alert alert-info">
   Si vous voyez « Lecture seule » au lieu du bouton « + Nouveau rôle », vous n'avez pas l'autorisation de créer des rôles. Contactez votre administrateur Datadog pour obtenir de l'aide.
   </div>
3. Saisissez un nom descriptif pour votre rôle (par exemple, « Kafka Actions Access »).
4. Dans le champ {{< ui >}}Search Permissions{{< /ui >}}, saisissez le nom d'une autorisation à partir du tableau [Autorisations utilisateur](#user-permissions) (par exemple, `Data Streams Monitoring Capture Messages`).
5. Sélectionnez l'autorisation dans les résultats de recherche pour l'activer pour ce rôle. Répétez l'opération pour chaque autorisation que vous souhaitez accorder au rôle.
6. Cliquez sur {{< ui >}}Save{{< /ui >}}.
7. Confirmez que votre rôle a été créé avec succès en le recherchant dans la liste des rôles.

#### 2. Attribuez le rôle aux utilisateurs {#2-assign-the-role-to-users}

1. Accédez à la [{{< ui >}}Users{{< /ui >}} page][9] dans Datadog.
2. Recherchez et cliquez sur l'utilisateur auquel vous souhaitez attribuer le rôle.
3. Dans le panneau des détails de l'utilisateur, cliquez sur {{< ui >}}Edit{{< /ui >}} à côté de son nom.
   <div class="alert alert-info">
   Si vous ne voyez pas de bouton {{< ui >}}Edit{{< /ui >}}, vous avez besoin de privilèges d'administrateur pour modifier les rôles des utilisateurs. Contactez votre administrateur Datadog.
   </div>
4. Dans la fenêtre modale qui s'ouvre, localisez la section {{< ui >}}Roles{{< /ui >}}.
5. Ajoutez votre rôle nouvellement créé à l'utilisateur.
6. Cliquez sur {{< ui >}}Save{{< /ui >}}.
7. Recherchez un message de confirmation {{< ui >}}User updated{{< /ui >}} pour vérifier que la modification a bien été effectuée.

{{% /collapse-content %}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/data-streams/kafka/setup
[3]: /fr/remote_configuration/
[5]: https://app.datadoghq.com/organization-settings/remote-config
[7]: https://app.datadoghq.com/personal-settings/profile
[8]: https://app.datadoghq.com/organization-settings/roles
[9]: https://app.datadoghq.com/organization-settings/users
[10]: /fr/remote_configuration/#enable-remote-configuration
[11]: /fr/account_management/api-app-keys/
[12]: /fr/integrations/kafka-consumer/?tab=containerized
[13]: /fr/account_management/audit_trail/
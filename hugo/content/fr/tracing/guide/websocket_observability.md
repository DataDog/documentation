---
description: Suivez les connexions WebSocket, les messages et les événements de cycle
  de vie dans vos applications avec Datadog APM.
further_reading:
- link: /tracing/
  tag: Documentation
  text: En savoir plus sur le traçage avec Datadog APM
- link: /tracing/glossary/
  tag: Documentation
  text: Terminologie et présentation de l'APM
title: Observabilité WebSocket
---
## Présentation {#overview}

L'observabilité WebSocket fournit un traçage complet pour les connexions WebSocket dans vos applications. Cette fonctionnalité capture la négociation HTTP, les messages entrants et sortants, ainsi que les événements de fermeture de connexion, vous permettant de surveiller le cycle de vie complet des sessions WebSocket dans vos traces.

## Prérequis {#requirements}

### Versions du traceur {#tracer-versions}

Les versions de traceur suivantes prennent en charge l'observabilité WebSocket sans configuration supplémentaire :

| Traceur   | Version    |
|----------|------------|
| Node.js  | `>=5.82.0` |
| Python   | `>=4.3.0`  |
| Java     | `>=1.59.0` |
| PHP      | `>=1.8.0`  |

### Bibliothèques compatibles {#compatible-libraries}

Les versions de bibliothèque suivantes sont prises en charge :

| Langage | Bibliothèque                       | Version   |
|----------|-------------------------------|-----------|
| Node.js  | `ws`                          | `>=8.0.0` |
| Python   | ASGI                          | `>=2.0`   |
| Java     | `javax.websocket`             | `>=1.0`   |
| Java     | `jakarta.websocket`           | `>=2.0`   |
| Java     | `org.eclipse.jetty.websocket` | `12.0.x`  |
| PHP      | `ratchet/pawl`                | `>=0.4`   |
| PHP      | `cboden/ratchet`              | `>=0.4`   |

## Fonctionnement {#how-it-works}

L'observabilité WebSocket suit le cycle de vie complet d'une session WebSocket :

1. **Négociation HTTP** : la requête de mise à niveau HTTP initiale qui établit la connexion WebSocket
2. **Messages entrants** : messages reçus par votre application
3. **Messages sortants** : messages envoyés depuis votre application
4. **Fermeture de connexion** : lorsque la connexion WebSocket est terminée

Chaque message WebSocket entrant crée une trace distincte. Les spans entrants, sortants et de fermeture sont liés au span de la négociation HTTP initiale à l'aide de liens de span. Cette approche permet de garder les traces gérables tout en maintenant la relation entre la négociation HTTP et tous les messages ultérieurs.

### Structure de la trace {#trace-structure}

**Négociation HTTP**
- Span de serveur ou de client HTTP standard
- Terminé lorsque la connexion est mise à niveau (et non lorsque la connexion se ferme)
- Tagué avec `http.upgraded: websocket`

**Spans de message**
- Chaque message entrant crée une nouvelle racine de trace avec un lien vers le span de négociation HTTP
- Chaque message sortant crée un span dans le contexte de trace actuel avec un lien vers le span de négociation HTTP
- Les liens de span utilisent l'attribut `dd.kind` pour indiquer la relation :
  - `executed_by` : Pour les messages entrants
  - `resuming` : Pour les messages sortants

**Spans de fermeture**
- Fermeture de la connexion initiée par le pair : crée une nouvelle racine de trace (comme les messages entrants)
- Fermeture de la connexion initiée localement : crée un span dans la trace actuelle (comme les messages sortants)

## Configuration {#configuration}

### Contrôler le comportement d'échantillonnage {#control-sampling-behavior}

Les traces de messages WebSocket entrants héritent par défaut de la décision d'échantillonnage de la trace de négociation HTTP. Cela permet de capturer des sessions WebSocket complètes et d'éviter les traces incomplètes.

Cette décision d'échantillonnage ne peut pas être appliquée à tous les messages WebSocket sortants. Par exemple, une application peut écouter des messages sur une file d'attente Kafka et envoyer un message WebSocket après en avoir reçu un. Si la consommation de la file d'attente Kafka n'est pas échantillonnée, l'envoi WebSocket associé ne l'est pas non plus.

```sh
# Inherit sampling from handshake (default)
DD_TRACE_WEBSOCKET_MESSAGES_INHERIT_SAMPLING=true

# Sample messages independently
DD_TRACE_WEBSOCKET_MESSAGES_INHERIT_SAMPLING=false
```

Il est utile de définir ce paramètre sur `false` pour les applications WebSocket à faible volume dont vous souhaitez échantillonner les messages, même avec de faibles taux d'échantillonnage.

### Traces distinctes ou trace unique {#separate-traces-vs-single-trace}

Par défaut, les messages WebSocket créent des traces distinctes liées à la négociation HTTP. Pour les connexions WebSocket de courte durée, vous pouvez conserver tous les messages dans une seule trace :

```sh
# Create separate traces for each message (default)
DD_TRACE_WEBSOCKET_MESSAGES_SEPARATE_TRACES=true

# Keep all messages in the handshake trace
DD_TRACE_WEBSOCKET_MESSAGES_SEPARATE_TRACES=false
```

Utilisez `false` pour les applications qui se connectent, échangent quelques messages et ferment la connexion immédiatement.

### Taguer les ID de session {#tag-session-ids}

Si votre bibliothèque WebSocket fournit un ID de session, vous pouvez l'inclure dans les tags de span :

```sh
DD_TRACE_WEBSOCKET_TAG_SESSION_ID=true
```

<div class="alert alert-info">Toutes les bibliothèques WebSocket n'ont pas de concept d'ID de session intégré. Si votre bibliothèque n'en fournit pas, ce paramètre n'a aucun effet. Les traceurs ne génèrent pas d'ID de session.</div>

### Désactiver l'observabilité WebSocket {#disable-websocket-observability}

Pour désactiver le traçage WebSocket, définissez la variable d'environnement sur `false` :

```sh
DD_TRACE_WEBSOCKET_MESSAGES_ENABLED=false
```

## Tags de span et métriques {#span-tags-and-metrics}

### Span de négociation HTTP {#http-handshake-span}

| Nom du tag | Valeur | Type |
|----------|-------|------|
| `http.upgraded` | `websocket` | meta |
| `websocket.session.id` | Identifiant de session (si disponible et si l'ajout de tags est activé) | meta |

### Spans de messages entrants {#incoming-message-spans}

**Conventions sémantiques**
- **Service** : identique au span de négociation HTTP
- **Opération** : `websocket.receive`
- **Ressource** : `websocket` suivi du nom de la ressource de négociation sans la méthode HTTP (par exemple, `websocket /ws`)
- **Nature du span** : `consumer`
- **Type de span** : `websocket`

**Tags**

| Nom du tag | Valeur | Type |
|----------|-------|------|
| `websocket.message.type` | `text` ou `binary` | meta |
| `websocket.session.id` | Identifiant de session (si disponible et si l'ajout de tags est activé) | meta |
| `websocket.message.length` | Taille du message en octets | métriques |
| `websocket.message.frames` | Nombre de trames dans le message | métriques |
| `websocket.message.receive_time` | Temps total en nanosecondes pour recevoir toutes les trames | métriques |
| `websocket.duration.style` | `handler` ou `blocking` (voir styles de durée ci-dessous) | meta |
| `_dd.dm.inherited` | `1` (indique une décision d'échantillonnage héritée) | métriques |
| `_dd.dm.service` | Nom de service du span décisionnaire | meta |
| `_dd.dm.resource` | Nom de ressource du span décisionnaire | meta |

**Styles de durée**
- **handler** : le span mesure la durée de vie d'une fonction de gestion qui traite le message
- **blocking** : le span mesure le temps écoulé entre la fin d'une lecture bloquante et le début de la lecture suivante (pour les itérateurs asynchrones ou les boucles bloquantes, utilisé uniquement par Python)

### Spans de messages sortants {#outgoing-message-spans}

**Conventions sémantiques**
- **Service** : hérite du span parent ou utilise le nom de service par défaut
- **Opération** : `websocket.send`
- **Ressource** : `websocket` suivi du nom de la ressource de négociation sans méthode HTTP (par exemple, `websocket /ws`)
- **Nature du span** : `producer`
- **Type de span** : `websocket`

**Tags**

| Nom du tag | Valeur | Type |
|----------|-------|------|
| `websocket.message.type` | `text` ou `binary` | meta |
| `websocket.session.id` | Identifiant de session (si disponible et si la fonction permettant de taguer est activée) | meta |
| `websocket.message.length` | Taille du message en octets | metrics |
| `websocket.message.frames` | Nombre de trames dans le message | metrics |
| `websocket.message.send_time` | Temps total en nanosecondes pour envoyer toutes les trames | metrics |

### Spans de fermeture de connexion {#connection-close-spans}

**Conventions sémantiques**
- **Service** : identique au span de négociation HTTP
- **Opération** : `websocket.close`
- **Ressource** : `websocket` suivi du nom de la ressource de négociation sans méthode HTTP (par exemple, `websocket /ws`)
- **Type de span** : `consumer` (si la connexion est fermée par le pair) ou `producer` (si elle est fermée localement)
- **Type de span** : `websocket`

**Tags**

| Nom du tag | Valeur | Type |
|----------|-------|------|
| `websocket.session.id` | Identifiant de session (si disponible et si la fonction permettant de taguer est activée) | meta |
| `websocket.close.code` | Code d'état de fermeture WebSocket | meta |
| `websocket.close.reason` | Chaîne de motif de fermeture (si fournie) | meta |
| `_dd.dm.inherited` | `1` (uniquement lorsqu'il est fermé par le pair) | metrics |
| `_dd.dm.service` | Nom de service du span du décideur (uniquement lorsqu'il est fermé par le pair) | meta |
| `_dd.dm.resource` | Nom de ressource du span du décideur (uniquement lorsqu'il est fermé par le pair) | meta |

## Traçage distribué {#distributed-tracing}

Pour prendre en charge le traçage distribué, des outils comme Datadog injectent des métadonnées dans les messages. Pour des protocoles comme HTTP ou Kafka, cela signifie ajouter des métadonnées aux en-têtes. Bien que la négociation WebSocket initiale prenne en charge les en-têtes, les opérations individuelles d'envoi et de réception de messages ne le font pas. Certaines bibliothèques prennent en charge l'ajout de données arbitraires (par exemple, si un message est nécessairement un objet JSON), mais cela n'est pas garanti pour toutes les bibliothèques. Pour cette raison, Datadog ne prend pas en charge l'ajout de métadonnées de traçage distribué aux messages WebSocket.

Cependant, comme les informations de traçage sont connues lors de la négociation et que chaque message peut être compté, un identifiant de trace peut être déduit en combinant un identifiant de connexion avec le compteur de messages.

Le traçage distribué associe les opérations en amont aux opérations en aval. Cependant, d'autres fonctionnalités comme la propagation de baggage ne sont pas prises en charge.

## Pointeurs de span {#span-pointers}

Les pointeurs de span connectent les messages WebSocket associés en utilisant des liens de span avec les attributs suivants :

| Attribut | Valeur |
|-----------|-------|
| `link.name` | `span-pointer-down` (sortant) ou `span-pointer-up` (entrant) |
| `dd.kind` | `span-pointer` |
| `ptr.kind` | `websocket` |
| `ptr.dir` | `d` (sortant) ou `u` (entrant) |
| `ptr.hash` | Hachage combinant l'ID de trace, l'ID de span et le compteur de messages |

Le compteur de messages s'incrémente séparément pour les messages envoyés et reçus, ce qui permet une corrélation précise entre les messages associés dans les communications WebSocket distribuées.

Dans l'interface de vue des traces Datadog, le lien de span est cliquable, ce qui vous permet de naviguer entre les spans individuels et la négociation.

## Statistiques de trace {#trace-statistics}

Les spans WebSocket génèrent des statistiques de trace distinctes de celles des spans HTTP en raison de noms d'opération différents :

- `websocket.receive`
- `websocket.send`
- `websocket.close`

Cette séparation empêche le trafic WebSocket d'affecter vos métriques et dashboards HTTP existants. Le Datadog Agent calcule automatiquement les statistiques pour ces spans en fonction de leurs types de span `consumer` et `producer`.

## Bonnes pratiques {#best-practices}

- **Connexions de courte durée** : utilisez `DD_TRACE_WEBSOCKET_MESSAGES_SEPARATE_TRACES=false` pour les connexions WebSocket qui n'échangent que quelques messages
- **Connexions de longue durée** : conservez la valeur par défaut `DD_TRACE_WEBSOCKET_MESSAGES_SEPARATE_TRACES=true` pour éviter que les traces ne deviennent trop volumineuses
- **Applications à haut volume** : envisagez une configuration d'échantillonnage pour contrôler le volume des traces tout en conservant la visibilité
- **Suivi de session** : activez `DD_TRACE_WEBSOCKET_TAG_SESSION_ID=true` si votre bibliothèque fournit des ID de session pour faciliter le débogage

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}
---
aliases:
- /fr/tracing/live_debugger/debug-with-bits/
description: Utilisez Bits Code pour créer et gérer des sessions Live Debugger via
  une interface conversationnelle.
further_reading:
- link: /bits_ai/bits_code/
  tag: Documentation
  text: Bits Code
- link: /tracing/live_debugger/
  tag: Documentation
  text: Débogueur en direct
- link: /tracing/live_debugger/sensitive-data-scrubbing/
  tag: Documentation
  text: Nettoyage des données sensibles
- link: https://www.datadoghq.com/blog/live-debugger/
  tag: Blog
  text: Déboguer le code de production en direct sans redéploiement avec Datadog Live
    Debugger
- link: https://www.datadoghq.com/blog/debug-production-code-freeze/
  tag: Blog
  text: Déboguer la production pendant un gel du code avec Live Debugger
title: Débogueur en direct Bits
---
{{< callout url="https://www.datadoghq.com/product-preview/debug-with-bits/" >}}
Bits Live Debugger est en préversion. Demandez l'accès pour rejoindre la liste d'attente.
{{< /callout >}}

## Présentation {#overview}

Bits Live Debugger apporte une interface conversationnelle à Live Debugger pour enquêter sur les services en cours d'exécution via le langage naturel. Décrivez ce que vous souhaitez examiner, et Bits place des logpoints, récupère des instantanés de variables et interprète les résultats. Une fois que Bits a identifié une cause première, il peut suggérer des correctifs de code.

Toute activité de débogage s'exécute via [Live Debugger][1], de sorte que les mêmes [autorisations][2], limites de débit, comportement d'expiration automatique et [nettoyage des données sensibles][3] s'appliquent.

<div class="alert alert-info">
Bits Live Debugger utilise <a href="/bits_ai/bits_code/">Bits Code</a> comme agent sous-jacent. Pendant la phase de préversion de Bits Live Debugger, les crédits Bits Code AI ne sont pas facturés lorsque les sessions sont démarrées via Live Debugger.
</div>

## Prérequis {#prerequisites}

Avant d'utiliser Bits Live Debugger :

- [Live Debugger][1] doit être activé pour le service cible. Consultez [Activer Live Debugger][7] pour plus de détails.
- Votre compte doit disposer des [autorisations][2] requises pour utiliser Live Debugger.
- Le service et l'environnement sélectionnés pour la session de débogage Bits sont configurés en [mode de masquage ciblé][8]. Les sessions Live Debugger créées manuellement fonctionnent aussi bien en mode de masquage strict qu'en mode de masquage ciblé.
- [Bits Code][5] doit être disponible dans votre organisation.
- [Source Code Integration][6] doit être configurée pour le service cible.

## Actions disponibles {#available-actions}

Bits peut effectuer les actions Live Debugger suivantes pendant une session de débogage :

| Action | Description |
|--------|-------------|
| Découvrir des services | Rechercher et valider les services disponibles pour le débogage dans un environnement donné. |
| Créer des logpoints | Ajouter des logpoints à un service en cours d'exécution à un emplacement de code spécifique. |
| Lister les logpoints de session | Afficher les logpoints actifs dans une session de débogage. |
| Désactiver les logpoints | Désactiver tous les logpoints dans une session de débogage. |
| Récupérer les données d'instantané | Récupérer les valeurs de variables capturées et le contexte d'exécution à partir d'un logpoint actif. |

Les logpoints créés par Bits suivent les mêmes règles que les logpoints créés manuellement. Ils sont en lecture seule, non bloquants et expirent automatiquement après la limite de temps configurée (10 minutes à 2 jours ; par défaut : 60 minutes). Bits ne peut pas modifier l'état de l'application ni altérer le flux de contrôle.

## Démarrer une session de débogage {#start-a-debugging-session}

1. Accédez à [Live Debugger][4] dans Datadog.
1. Dans la zone de chat Bits Live Debugger, décrivez le problème que vous souhaitez étudier. Sélectionnez le service cible et l'environnement avant de soumettre la requête.

   Bits procède ensuite automatiquement à l'investigation :
   - Il analyse les chemins de code pertinents dans le dépôt de code source connecté et peut poser des questions complémentaires pour formuler une hypothèse.
   - Il configure et active jusqu'à 5 logpoints à des emplacements de code pertinents pour capturer les données spécifiques dont il a besoin.
   - Il récupère et analyse les logs et les instantanés de variables des logpoints actifs pour valider son hypothèse et formuler sa réponse.

1. Examinez la réponse de Bits et, si vous le souhaitez, explorez les détails des logpoints, les données capturées et les éventuels correctifs de code suggérés. Répondez dans le chat pour poursuivre l'investigation si nécessaire.
1. Pour désactiver les logpoints à tout moment, demandez à Bits ou cliquez sur le bouton {{< ui >}}Disable{{< /ui >}} d'un logpoint ou de la session.

**Remarque** : Bits désactive généralement les logpoints qu'il crée dès qu'il récupère les données dont il a besoin. Les logpoints expirent également automatiquement après la limite de temps configurée.

## Comportement et limitations {#behavior-and-limitations}

**Environnements multi-versions** : Lorsque plusieurs versions de code sont déployées dans l'environnement cible, le fichier cible peut différer selon les versions. Dans ce cas, Bits vous demande de confirmer la version cible avant de placer un logpoint. Cela évite que les logpoints ne soient placés à des numéros de ligne incorrects.

**Prise en charge des langages** : certaines fonctionnalités varient selon le langage. Par exemple, les expressions conditionnelles ne sont pas prises en charge pour tous les environnements d'exécution. Bits vous avertit lorsqu'une fonctionnalité demandée n'est pas disponible pour le langage du service cible.

**Données sensibles** : Bits lance des sessions de débogage uniquement pour les combinaisons de services et d'environnements configurées en mode de masquage ciblé. Le mode strict n'est pas pris en charge. [Le masquage ciblé][8] s'applique aux logs générés par les sessions de débogage de Bits. La modification du mode de masquage nécessite l'autorisation **Live Debugger Redaction Write**.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/tracing/live_debugger/
[2]: /fr/tracing/live_debugger/#permissions
[3]: /fr/tracing/live_debugger/sensitive-data-scrubbing/
[4]: https://app.datadoghq.com/debugging/
[5]: /fr/bits_ai/bits_code/
[6]: /fr/source_code/source-code-management/
[7]: /fr/tracing/live_debugger/#enable-live-debugger
[8]: /fr/tracing/live_debugger/sensitive-data-scrubbing/#mode-based-redaction
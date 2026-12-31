---
description: Définissez des limites mensuelles de crédits IA au niveau de l'organisation,
  du rôle, par utilisateur ou par compte de service.
further_reading:
- link: /account_management/billing/ai_credits/
  tag: Documentation
  text: Crédits IA
title: Limites de crédits IA
---
## Présentation {#overview}

Les administrateurs de l'organisation peuvent définir des plafonds mensuels sur l'utilisation des crédits IA pour l'organisation, pour les rôles et pour les utilisateurs individuels. Une limite par utilisateur par défaut s'applique à chaque utilisateur, et les administrateurs peuvent y déroger pour certains utilisateurs. Les administrateurs peuvent également définir des limites pour des comptes de service individuels. Les crédits IA sont partagés entre [Bits Chat][1], [Bits Investigation][2], [Bits Code][3], [Bits Agent Builder][4] et [Bits Database Optimization][13].

## Autorisations {#permissions}

Pour afficher et définir les limites de crédits IA, un utilisateur doit disposer de l'autorisation [`billing_edit`][6].

## Où définir les limites {#where-to-set-limits}

Les limites de crédits IA sont configurées dans [**Bits AI > Gestion des crédits IA**][5].

## Types de limites {#types-of-limits}

Vous pouvez configurer les types de limites mensuelles suivants :

| Type de limite | Description |
|---|---|
| Limite à l'échelle de l'organisation | Plafonne l'utilisation totale des crédits IA dans l'organisation pour le mois. Aucune limite à l'échelle de l'organisation n'est définie par défaut. |
| Limite par utilisateur par défaut | Plafonne l'utilisation mensuelle des crédits IA pour chaque utilisateur qui n'est pas couvert par une limite basée sur le rôle ou une dérogation. |
| Limite basée sur le rôle | Plafonne l'utilisation mensuelle des crédits IA pour chaque utilisateur ayant un [rôle][11] donné. |
| Dérogation par utilisateur | Définit une limite mensuelle personnalisée pour un utilisateur, qui remplace toute limite basée sur le rôle ou limite par utilisateur par défaut applicable à cet utilisateur. |
| Dérogation par compte de service | Définit une limite mensuelle personnalisée pour un [compte de service][12] donné. |

## Comment les limites sont appliquées {#how-limits-are-applied}

Lorsque plusieurs limites s'appliquent, Datadog les vérifie dans l'ordre suivant :

| Vérification | Utilisateurs | Comptes de service |
|---|---|---|
| Toujours appliquée | Limite de l'organisation | Limite de l'organisation |
| Ordre de priorité | 1. Dérogation par utilisateur<br>2. Limite basée sur le rôle la plus élevée<br>3. Limite par utilisateur par défaut | 1. Dérogation par compte de service |

Dans le cadre de la limite de l'organisation, Datadog applique la première limite définie dans l'ordre de priorité et ignore les autres.

- Augmenter une limite débloque les utilisateurs ayant atteint la limite précédente. Réduire une limite bloque les utilisateurs dont l'utilisation dépasse déjà la nouvelle valeur.
- Lorsqu'un utilisateur ou l'organisation atteint une limite, les utilisateurs concernés ne peuvent pas utiliser Bits Chat, Bits Investigation, Bits Code, Bits Agent Builder ou Bits Database Optimization. Une bannière affiche la date de réinitialisation.
- Lorsqu'une limite est atteinte, les requêtes visant à démarrer une investigation via l'[API Bits AI][7] renvoient le code HTTP `429` avec le code d'erreur `AI_CREDITS_EXHAUSTED`. Un `429` avec le code d'erreur `INVESTIGATION_RATE_LIMIT_EXCEEDED` signifie plutôt que la [limite de fréquence des investigations][8] a été atteinte.

### Comptes de service {#service-accounts}

Datadog présente l'utilisation des [comptes de service][12] séparément de celle des utilisateurs. Les comptes de service n'ont pas de limite par défaut. Les limites basées sur les rôles et la limite par défaut par utilisateur ne s'appliquent pas aux comptes de service, même si un compte de service possède un rôle avec une limite.

### Exemples {#examples}

#### Comment la limite de l'organisation plafonne l'utilisation totale {#how-the-organization-limit-caps-total-usage}

Ces exemples montrent comment la limite de l'organisation et la limite par utilisateur se combinent pour plafonner l'utilisation totale facturable dans une organisation de 20 utilisateurs. Dans la deuxième ligne, les limites par utilisateur s'additionnent pour dépasser la limite de l'organisation ; celle-ci devient donc le plafond effectif.

| Limite de l'organisation | Limite par utilisateur | Utilisateurs | Utilisation hypothétique maximale | Crédits IA facturables maximum | Résultat |
|---|---|---|---|---|---|
| 2 000 crédits IA | 50 crédits IA par utilisateur | 20 | 50 × 20 = 1 000 crédits IA | 1 000 crédits IA | Chaque utilisateur peut utiliser jusqu'à 50 crédits IA sans autre restriction. |
| 2 000 crédits IA | 200 crédits IA par utilisateur | 20 | 200 × 20 = 4 000 crédits IA<sup>*</sup> | 2 000 crédits IA | Chaque utilisateur peut utiliser jusqu'à 200 crédits IA jusqu'à ce que la limite à l'échelle de l'organisation de 2 000 crédits IA soit atteinte. |
| Non défini | 200 crédits IA par utilisateur | 20 | 200 × 20 = 4 000 crédits IA | 4 000 crédits IA | Chaque utilisateur peut utiliser jusqu'à 200 crédits IA sans autre restriction. |

<sup>*</sup> Une limite d'organisation configurée sert de plafond pour l'organisation, indépendamment de la somme des limites hypothétiques par utilisateur.

#### Quelle limite s'applique à un utilisateur {#which-limit-applies-to-a-user}

Dans cette organisation, la limite du rôle Standard est de 200 crédits IA et la limite du rôle Admin est de 400 crédits IA. Chaque ligne montre un utilisateur différent et la limite qui lui est appliquée, en fonction de l'ordre de priorité dans la section [Comment les limites sont appliquées](#how-limits-are-applied).

| Dérogation par utilisateur | Rôles de l'utilisateur | Limite par utilisateur par défaut | Limite appliquée | Pourquoi |
|---|---|---|---|---|
| 50 crédits IA | Standard et Admin | 100 crédits IA | 50 crédits IA | La dérogation est examinée en premier, elle s'applique donc même si sa limite est inférieure aux deux limites liées aux rôles. |
| Aucune | Standard et Admin | 100 crédits IA | 400 crédits IA | En l'absence de dérogation, la plus élevée des limites liées aux rôles de l'utilisateur s'applique. |
| Aucune | Standard | 100 crédits IA | 200 crédits IA | En l'absence de dérogation, la limite du rôle Standard s'applique. |
| Aucune | Aucun rôle avec une limite | 100 crédits IA | 100 crédits IA | En l'absence de dérogation et de limite liée à un rôle, la limite par défaut par utilisateur s'applique. |
| Aucune | Aucun rôle avec une limite | Non définie | Limite de l'organisation | Sans limite configurée au niveau de l'utilisateur, celui-ci n'est soumis qu'à la limite de l'organisation. |

## Attribution de l'utilisation {#usage-attribution}

L'attribution détermine à qui s'applique la limite pour une unité d'utilisation de l'IA donnée, et à qui la dépense de crédits IA est imputée. L'utilisation qui ne provient pas d'une personne est attribuée à **Autonomous Agents**. Dans ce total, l'utilisation de chaque compte de service est également détaillée individuellement.

| Produit | Attribution |
|---|---|
| [Bits Chat][1] | Toute l'utilisation de Bits Chat, y compris les chats au sein d'une investigation, est regroupée sous l'adresse e-mail de l'utilisateur interagissant avec Bits Chat. |
| [Bits Investigation][2] | Les investigations lancées manuellement sont regroupées sous l'adresse e-mail de l'utilisateur qui a initié l'action.<br>Les investigations lancées via l'API sont regroupées sous l'utilisateur ou le compte de service propriétaire de la clé d'API, et sont comptabilisées dans les limites de ce compte.<br>Les investigations déclenchées automatiquement (par exemple, par le déclenchement d'un moniteur) sont regroupées sous **Autonomous Agents**. |
| [Bits Code][3] | Toute l'utilisation de Bits Code est comptabilisée sous l'adresse e-mail de l'utilisateur interagissant avec Bits Code. |
| [Bits Agent Builder][4] | Les exécutions d'Agent pour les workflows sont regroupées sous l'identité définie dans le paramètre [{{< ui >}}Run as{{< /ui >}}][14] du workflow : {{< ui >}}Owner{{< /ui >}}, {{< ui >}}Initiator{{< /ui >}} (l'utilisateur qui a déclenché l'exécution), ou {{< ui >}}Service Account{{< /ui >}}.<br>Les exécutions d'Agent qui utilisent un compte de service sont regroupées sous **Autonomous Agents** et sont comptabilisées dans les limites de ce compte de service. Leur utilisation est également détaillée par compte de service individuel. |

## Être alerté avant d'atteindre une limite {#get-alerted-before-reaching-a-limit}

Pour être averti avant que les utilisateurs n'atteignent leur limite, utilisez les [métriques d'utilisation][10] des crédits IA, regroupées par `user_handle`, dans un [moniteur de métriques][9].

## Allocations de crédits temporaires {#temporary-credit-grants}

Les utilisateurs approchant de leur limite mensuelle de crédits IA peuvent demander une augmentation temporaire depuis la vue d'utilisation personnelle des crédits IA. Chaque demande nécessite une justification.

Les administrateurs peuvent activer les notifications pour les nouvelles demandes et spécifier les destinataires des e-mails et les canaux Slack qui les reçoivent.

Datadog informe le demandeur lorsqu'une allocation approuvée augmente sa limite. L'allocation expire au début du mois d'utilisation suivant, et la limite mensuelle standard de l'utilisateur s'applique. Pour soumettre ou gérer les demandes par programmation, utilisez les points de terminaison en préversion dans l'[API de mesure de l'utilisation][15].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/bits_ai/bits_chat/
[2]: /fr/bits_ai/bits_investigation/
[3]: /fr/bits_ai/bits_code/
[4]: /fr/actions/agents/
[5]: https://app.datadoghq.com/bits-ai/ai-credits-management
[6]: /fr/account_management/rbac/permissions/#billing-and-usage
[7]: /fr/api/latest/bits-ai/
[8]: /fr/bits_ai/bits_investigation/configure/#configure-rate-limits
[9]: /fr/monitors/types/metric/
[10]: /fr/account_management/billing/ai_credits/#monitor-usage
[11]: /fr/account_management/rbac/
[12]: /fr/account_management/org_settings/service_accounts/
[13]: /fr/database_monitoring/bits_database_optimization/
[14]: /fr/actions/workflows/access_and_auth/#workflow-identity
[15]: /fr/api/latest/usage-metering/
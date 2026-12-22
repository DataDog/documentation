---
description: Configurez ce que Bits AI sait sur votre organisation, comment il s'intègre
  à vos outils et comment votre équipe l'utilise.
further_reading:
- link: /bits_ai/
  tag: Documentation
  text: Présentation de Bits AI
- link: /account_management/billing/ai_credits/
  tag: Documentation
  text: Crédits IA
title: Bits AI Settings
---
## Présentation {#overview}

Utilisez Bits AI Settings pour contrôler ce que Bits sait sur votre organisation, comment Bits se connecte à vos outils et comment votre équipe utilise Bits.

Pour ouvrir Bits AI Settings, accédez à [{{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Settings{{< /ui >}}][16]. Pour trouver un paramètre spécifique, utilisez la barre de recherche.

Pour voir votre propre utilisation des crédits IA pour la période de facturation en cours, consultez {{< ui >}}My Bits Usage{{< /ui >}} dans le menu des paramètres.

## Paramètres de connaissances {#knowledge-settings}

Les paramètres de connaissances donnent à Bits un contexte sur votre organisation, afin que Bits puisse utiliser votre terminologie, suivre vos conventions et apprendre de vos travaux passés.

### Bits.md {#bitsmd}

Bits.md est un fichier Markdown qui fournit à Bits un contexte structuré sur votre environnement. Utilisez-le pour ajouter des connaissances propres à l'équipe, comme les conventions de tags, les modèles d'architecture, les termes du glossaire et les bonnes pratiques d'investigation. Vous pouvez également indiquer à Bits quand utiliser les serveurs MCP externes que vous connectez dans [Integrations](#integrations). Ce contexte aide Bits à construire des requêtes plus précises et à utiliser les mêmes termes que ceux utilisés par votre équipe.

Vous pouvez définir Bits.md à deux niveaux :

- **Préférences au niveau de l'utilisateur** : instructions personnelles qui adaptent la façon dont Bits vous répond, telles que votre préférence linguistique.
- **Préférences au niveau de l'organisation** : instructions qui s'appliquent à l'ensemble de votre organisation, telles qu'un contexte propre à vos systèmes.

Bits.md s'applique uniquement à [Bits Chat][9] et [Bits Investigation][10]. Pour chaque niveau, choisissez si les instructions s'appliquent aux investigations, au Chat, ou aux deux. Bits peut également vous aider à rédiger ou à affiner votre Bits.md.

Pour plus d'informations, consultez [Bits.md][1].

### Skills {#skills}

Les compétences sont des connaissances métier et des instructions réutilisables pour Bits et d'autres agents IA. Les compétences donnent aux agents un contexte spécifique à la tâche, afin que vous n'ayez pas besoin de répéter les mêmes informations dans chaque invite. Par exemple, créez une compétence qui décrit votre processus de réponse aux incidents ou vos conventions de responsabilité des services.

Pour plus d'informations, consultez [Skills Library][2].

### Mémoires {#memories}

Bits Investigation apprend de vos commentaires pour améliorer les futures investigations. Bits sélectionne des mémoires pertinentes pour appliquer des corrections passées, réutiliser des requêtes efficaces et hiérarchiser les étapes d'investigation.

Pour plus d'informations, consultez [Feedback and memories][3].

## Paramètres d'administration {#administration-settings}

Les paramètres d'administration contrôlent la manière dont Bits se connecte à vos outils et ce que Bits peut faire.

### Integrations {#integrations}

Les Integrations connectent Bits Investigation à vos données d'observabilité et à votre code source. Vous pouvez également connecter des intégrations MCP personnalisées et prêtes à l'emploi.

Pour plus d'informations, consultez [Integrations and Settings][4].

### Garde-fous {#guardrails}

Les garde-fous sont des règles qui contrôlent les actions de remédiation que Bits peut effectuer sur votre infrastructure après une investigation. Chaque garde-fou s'applique aux actions et aux ressources spécifiques qui relèvent de son périmètre. Par exemple, vous pouvez créer un garde-fou qui autorise Bits à annuler des déploiements pour `service:checkout` après qu'une personne de l'équipe de paiement a approuvé l'action.

Pour plus d'informations, consultez [Bits Guardrails][5].

### Historique des actions {#action-history}

L'historique des actions est un enregistrement auditable de chaque action effectuée par Bits. Pour chaque action, vous pouvez voir ses détails d'exécution, le garde-fou qui l'a couverte et l'investigation qui y a conduit.

Pour plus d'informations, consultez [Review action history][15].

### Utilisation des crédits {#credit-usage}

Utilisez les paramètres d'utilisation des crédits pour suivre et gérer l'utilisation des crédits IA pour votre organisation. Les crédits IA sont partagés entre Bits Chat, Bits Investigation, Bits Code, Bits Agent Builder et Bits Database Optimization.

Depuis les [paramètres d'utilisation des crédits][17], vous pouvez :

- **Afficher l'utilisation** : Consultez une ventilation de l'utilisation des [crédits IA][6] pour la période de facturation en cours par utilisateur, équipe, agents autonomes et produit Bits. L'utilisation qui ne provient pas d'une personne est comptabilisée dans {{< ui >}}Autonomous Agents{{< /ui >}}. Par exemple, les investigations déclenchées automatiquement sont comptabilisées au titre des agents autonomes.
- **Définir des limites** : Définissez des limites mensuelles de crédits IA pour votre organisation, pour les rôles, pour les utilisateurs individuels et pour les comptes de service. La définition de limites nécessite l'autorisation `billing_edit`. Pour plus d'informations, consultez [AI Credit Limits][12].
- **Enrichir les données de facturation** : Utilisez [{{< ui >}}Billing enrichment{{< /ui >}}][18] pour ajouter des tags à vos données d'utilisation des crédits IA. Par exemple, ajoutez un tag d'équipe ou de centre de coûts. Pour plus d'informations, consultez [Billing enrichment][13].

Pour être averti avant que les utilisateurs n'atteignent une limite, créez un moniteur de métrique sur les métriques d'utilisation des crédits IA. Pour plus d'informations, consultez [Surveiller l'utilisation][14].

### Investigations des moniteurs hérités {#legacy-monitor-investigations}

Utilisez [{{< ui >}}Legacy Monitor Investigations{{< /ui >}}][19] uniquement pour gérer les moniteurs pour lesquels vous avez précédemment activé individuellement des investigations automatiques. Pour configurer de nouvelles investigations automatiques pour un ou plusieurs moniteurs, [créez un périmètre Autonomous Ops][20].

Cliquez sur {{< ui >}}Open Monitor Management{{< /ui >}} pour afficher ou désactiver les investigations automatiques existantes. Ces investigations restent actives jusqu'à ce que vous les désactiviez. Vous ne pouvez pas activer les investigations automatiques pour des moniteurs supplémentaires à partir de cette page.

Pour ces moniteurs, une investigation automatique démarre lorsqu'un moniteur passe à l'état d'alerte. Les transitions vers l'état d'avertissement ou d'absence de données, les [renotifications](/monitors/notify/#renotify) et les notifications de test ne déclenchent pas d'investigations automatiques.

### Avancé {#advanced}

Utilisez les paramètres avancés pour définir des limites de débit pour Bits Investigation. Pour plus d'informations, consultez [Configurer les limites de débit][8].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/bits_ai/bits_investigation/knowledge_sources/#bitsmd
[2]: /fr/bits_ai/skills_library/
[3]: /fr/bits_ai/bits_investigation/knowledge_sources/#feedback-and-memories
[4]: /fr/bits_ai/bits_investigation/configure/
[5]: /fr/bits_ai/bits_remediation/guardrails/
[6]: /fr/account_management/billing/ai_credits/
[8]: /fr/bits_ai/bits_investigation/configure/#configure-rate-limits
[9]: /fr/bits_ai/bits_chat/
[10]: /fr/bits_ai/bits_investigation/
[12]: /fr/account_management/billing/ai_credit_limits/
[13]: /fr/account_management/billing/ai_credits/#billing-enrichment
[14]: /fr/account_management/billing/ai_credits/#monitor-usage
[15]: /fr/bits_ai/bits_remediation/#review-action-history
[16]: https://app.datadoghq.com/bits/settings
[17]: https://app.datadoghq.com/bits/settings/usage
[18]: https://app.datadoghq.com/bits/settings/usage?tab=enrichment
[19]: https://app.datadoghq.com/bits/settings/legacy-monitor-investigations
[20]: /fr/bits_ai/bits_autonomous_operations/#create-a-scope
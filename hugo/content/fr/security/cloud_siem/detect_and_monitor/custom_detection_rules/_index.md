---
aliases:
- /fr/security_platform/detection_rules/cloud_siem
- /fr/security_platform/detection_rules/security_monitoring
- /fr/security_platform/detection_rules/create_a_new_rule
- /fr/security_platform/cloud_siem/log_detection_rules/
- /fr/cloud_siem/detection_rules/security_monitoring/
- /fr/security/detection_rules/cloud_siem/
- /fr/security/detection_rules/security_monitoring
- /fr/security/detection_rules/create_a_new_rule
- /fr/security/cloud_siem/log_detection_rules/
- /fr/security/cloud_siem/detection_rules/
further_reading:
- link: /security/cloud_siem/detect_and_monitor/custom_detection_rules/create_rule/
  tag: Documentation
  text: Créer une règle de détection personnalisée
- link: /cloud_siem/default_rules/
  tag: Documentation
  text: Configurer les règles de détection Cloud SIEM par défaut
- link: /cloud_siem/explorer/
  tag: Documentation
  text: En savoir plus sur le Security Signals Explorer
- link: https://www.datadoghq.com/blog/detect-unauthorized-third-parties-aws/
  tag: Blog
  text: Détecter des tiers non autorisés dans votre compte AWS
- link: https://www.datadoghq.com/blog/anomaly-detection-rules-datadog/
  tag: Blog
  text: Détecter les menaces de sécurité à l'aide de règles de détection d'anomalies
- link: /security/notifications/variables/
  tag: Documentation
  text: En savoir plus sur les variables de notification de Security
- link: https://www.datadoghq.com/blog/monitor-cloudflare-zero-trust/
  tag: Blog
  text: Surveiller Cloudflare Zero Trust avec Datadog Cloud SIEM
- link: https://www.datadoghq.com/blog/monitor-1password-datadog-cloud-siem/
  tag: Blog
  text: Surveiller 1Password avec Datadog Cloud SIEM
- link: https://www.datadoghq.com/blog/content-anomaly-detection-cloud-siem/
  tag: Blog
  text: Détectez les anomalies au-delà des pics et des nouvelles valeurs avec la détection
    d'anomalies de contenu dans Cloud SIEM
- link: https://learn.datadoghq.com/courses/cloud-siem-custom-rules
  tag: Centre d'apprentissage
  text: Écrivez des règles de détection Cloud SIEM personnalisées
title: Règles de détection personnalisées
type: documentation
---
## Présentation {#overview}

Les règles de détection prêtes à l'emploi vous aident à couvrir la majorité des scénarios de menace, mais vous pouvez également créer des règles de détection personnalisées pour vos cas d'utilisation spécifiques. Pour plus d'informations sur les types de règles que vous pouvez créer et sur la façon de procéder, consultez [Créer une règle personnalisée][1].

## Filtrer les logs en fonction des Reference Tables {#filter-logs-based-on-reference-tables}

<div class="alert alert-warning">Les Reference Tables contenant plus de 1 000 000 de lignes ne peuvent pas être utilisées pour filtrer les événements. Consultez <a href="https://docs.datadoghq.com/integrations/guide/reference-tables/">Ajouter des métadonnées personnalisées avec des Reference Tables</a> pour plus d'informations sur la création et la gestion des Reference Tables. </div>

Les Reference Tables vous permettent de combiner des métadonnées avec des logs, fournissant ainsi plus d'informations pour résoudre les problèmes d'application. Lorsque vous définissez une requête pour une règle, vous pouvez ajouter un filtre de requête basé sur une Reference Table pour effectuer des requêtes de recherche. Pour plus d'informations sur la création et la gestion de cette fonctionnalité, consultez le guide [Tables de référence][2].

Dans l'exemple suivant, une Reference Table contenant des informations sur les produits est utilisée pour filtrer et enrichir les logs :

{{< img src="/security/security_monitoring/detection_rules/filter-by-reference-table.png" alt="L'éditeur de requête de règle de détection de logs avec les options de recherche de Reference Table mises en évidence" style="width:100%;" >}}

## Tests unitaires {#unit-testing}

Utilisez les tests unitaires pour tester vos règles à l'aide de logs d'exemple et assurez-vous que la règle de détection fonctionne comme prévu. Cela peut être utile lorsque vous créez une règle de détection pour un événement qui ne s'est pas encore produit, de sorte que vous ne disposez pas de logs réels pour cet événement. Par exemple : Vous avez des logs avec un champ `login_attempt` et souhaitez détecter les logs avec `login_attempt:failed`, mais vous n'avez que des logs avec `login_attempt:success`. Pour tester la règle, vous pouvez créer un log d'exemple en copiant un log contenant `login_attempt:success` et en modifiant le champ `login_attempt` pour y mettre `failed`.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/security/cloud_siem/detect_and_monitor/custom_detection_rules/create_rule/
[2]: /fr/integrations/guide/reference-tables/
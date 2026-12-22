---
description: 'Obsolescence des métriques AWS Application Load Balancer dans l''espace
  de noms aws.elb.* : métriques concernées, calendrier et étapes de migration.'
further_reading:
- link: /integrations/amazon_elb/
  tag: Documentation
  text: Intégration Amazon ELB
- link: /integrations/amazon_web_services/
  tag: Documentation
  text: Intégration AWS
private: true
title: Obsolescence des métriques Application Load Balancer dans l’espace de noms
  aws.elb
---
## Présentation {#overview}

Ce guide s'applique uniquement aux clients Datadog contactés par le [support Datadog][2] concernant un comportement hérité dans l'intégration AWS de Datadog. Dans votre compte, les métriques AWS Application Load Balancer (ALB) étaient publiées dans les espaces de noms `aws.applicationelb.*` et `aws.elb.*`. En juin 2026, Datadog a supprimé cette publication en double héritée afin que les métriques ALB ne soient publiées que dans `aws.applicationelb.*`, l'espace de noms prévu à cet effet.

**Les métriques Classic ELB ne sont pas concernées.** Elles continuent d'être publiées dans `aws.elb.*`.

Si vous avez des métriques ALB dans des moniteurs, des dashboards ou des notebooks qui font référence à l'espace de noms `aws.elb.*`, mettez à jour ces requêtes pour utiliser `aws.applicationelb.*` à la place.

## Pourquoi ce changement {#why-this-change}

Lorsque AWS a introduit les Application Load Balancers en 2016, Datadog a commencé à publier les métriques ALB dans `aws.applicationelb.*` et `aws.elb.*` pour aider les clients à migrer de Classic ELB vers ALB. Cette publication en double n'est plus activée pour les nouveaux clients depuis 2018.

Classic ELB et ALB publient des ensembles de métriques différents, qui se recoupent en partie. La présence des mêmes noms de métriques dans deux espaces de noms a créé une confusion quant à ce que représente chaque métrique. La suppression de cette publication en double héritée a rendu la surveillance plus claire et plus cohérente.

## Calendrier {#timeline}

Datadog a supprimé les anciennes métriques ALB de l'espace de noms `aws.elb.*` en juin 2026. Si vous ne l'avez pas déjà fait, examinez et mettez à jour tous les moniteurs, dashboards ou notebooks concernés.

## Qui est concerné {#who-is-affected}

Vous êtes concerné si toutes les conditions suivantes sont remplies :

- Vous avez installé l'intégration AWS de Datadog.
- Vous collectez des métriques à partir de l'espace de noms `AWS/ApplicationELB`.
- Vous utilisez des Application Load Balancers dans un ou plusieurs comptes AWS intégrés.
- Votre organisation se trouve sur le site Datadog US1.

**Remarque** : le support Datadog contacte directement tous les clients concernés. Si vous n'avez pas été contacté, cette dépréciation ne s'applique pas à votre compte.

## Identifier les requêtes concernées {#how-to-identify-affected-queries}

Les métriques sous `aws.elb.*` peuvent provenir soit d'un Classic ELB, soit d'un Application Load Balancer. Utilisez les tags de chaque métrique pour déterminer la source :

- Les métriques taguées avec `loadbalancer:app/*` proviennent d'un Application Load Balancer. **Celles-ci sont affectées.** Après le changement, elles ne sont plus publiées dans `aws.elb.*`. Des métriques équivalentes sont disponibles sous `aws.applicationelb.*`.
- Les métriques taguées avec `loadbalancername:*` proviennent d'un Classic ELB. **Celles-ci ne sont pas affectées.**

**Remarque** : Le Classic ELB et l'ALB utilisent tous deux le tag `name:` avec le nom de l'équilibreur de charge comme valeur. Vous ne pouvez pas utiliser `name` seul pour distinguer la source.

## Trouver les moniteurs, dashboards et notebooks affectés {#find-affected-monitors-dashboards-and-notebooks}

Pour trouver les moniteurs, dashboards et notebooks qui font référence à une métrique affectée :

1. Accédez à la [page Metrics Catalog][1] dans Datadog.
2. Recherchez une métrique dans le tableau [Métriques à mettre à jour](#metrics-to-update-application-load-balancer) ci-dessous, telle que `aws.elb.peak_lcus`.
3. Dans le panneau de détails de la métrique, ouvrez **Related Assets**.
4. Examinez la liste des moniteurs, dashboards et notebooks qui utilisent la métrique.
5. Mettez à jour chaque ressource comme décrit dans [Que faire](#what-to-do).

Si vous avez besoin d'aide pour identifier les ressources affectées dans votre organisation, contactez le [support Datadog][2].

## Que faire {#what-to-do}

Examinez vos moniteurs, dashboards et notebooks pour identifier les requêtes qui font référence à l'espace de noms `aws.elb.*`. En fonction de l'intention de chaque requête, effectuez l'action correspondante :

| Intention de la requête | Action |
| --- | --- |
| Surveiller uniquement Classic ELB | Aucune modification nécessaire. Les métriques Classic ELB continuent d'être publiées dans `aws.elb.*`. |
| Surveiller un Application Load Balancer | Mettez à jour les requêtes pour utiliser l'espace de noms `aws.applicationelb.*` au lieu de `aws.elb.*`. |
| Surveiller à la fois Classic ELB et Application Load Balancer | Séparez les requêtes. Conservez `aws.elb.*` pour Classic ELB et créez de nouvelles requêtes utilisant `aws.applicationelb.*` pour Application Load Balancer. |

**Remarque** : les noms des métriques de remplacement sous `aws.applicationelb.*` correspondent exactement aux noms hérités `aws.elb.*`, à l'exception des deux métriques JWT listées dans le tableau. Ces métriques comportent un trait de soulignement ajouté entre `jwt` et `validation` dans le nouveau nom.

## Métriques affectées {#affected-metrics}

Les sections ci-dessous listent chaque métrique sous `aws.elb.*` : 68 à mettre à jour, 9 à vérifier et 24 non affectées.

### Métriques à mettre à jour (Application Load Balancer) {#metrics-to-update-application-load-balancer}

Ces métriques proviennent toujours d'Application Load Balancers et jamais de Classic Load Balancers. Il s'agissait de doublons de métriques également publiées dans `aws.applicationelb.*`. Elles sont désormais publiées uniquement dans `aws.applicationelb.*`. Mettez à jour vos requêtes pour utiliser la métrique `aws.applicationelb.*` équivalente.

{{% collapse-content title="Afficher les 68 métriques" level="h4" expanded=false %}}

| Ancienne métrique (`aws.elb.*`) | Métrique actuelle (`aws.applicationelb.*`) |
| --- | --- |
| `aws.elb.active_connection_count` | `aws.applicationelb.active_connection_count` |
| `aws.elb.active_zonal_shift_host_count` | `aws.applicationelb.active_zonal_shift_host_count` |
| `aws.elb.anomalous_host_count` | `aws.applicationelb.anomalous_host_count` |
| `aws.elb.app_cookie_non_stickiness_count` | `aws.applicationelb.app_cookie_non_stickiness_count` |
| `aws.elb.byoip_util_percentage` | `aws.applicationelb.byoip_util_percentage` |
| `aws.elb.client_tlsnegotiation_error_count` | `aws.applicationelb.client_tlsnegotiation_error_count` |
| `aws.elb.consumed_lcus` | `aws.applicationelb.consumed_lcus` |
| `aws.elb.desync_mitigation_mode_non_compliant_request` | `aws.applicationelb.desync_mitigation_mode_non_compliant_request` |
| `aws.elb.dropped_invalid_header_request_count` | `aws.applicationelb.dropped_invalid_header_request_count` |
| `aws.elb.elbauth_error` | `aws.applicationelb.elbauth_error` |
| `aws.elb.elbauth_failure` | `aws.applicationelb.elbauth_failure` |
| `aws.elb.elbauth_latency` | `aws.applicationelb.elbauth_latency` |
| `aws.elb.elbauth_refresh_token_success` | `aws.applicationelb.elbauth_refresh_token_success` |
| `aws.elb.elbauth_success` | `aws.applicationelb.elbauth_success` |
| `aws.elb.elbauth_user_claims_size_exceeded` | `aws.applicationelb.elbauth_user_claims_size_exceeded` |
| `aws.elb.excessive_low_reputation_packets` | `aws.applicationelb.excessive_low_reputation_packets` |
| `aws.elb.forwarded_invalid_header_request_count` | `aws.applicationelb.forwarded_invalid_header_request_count` |
| `aws.elb.grpc_request_count` | `aws.applicationelb.grpc_request_count` |
| `aws.elb.healthy_state_dns` | `aws.applicationelb.healthy_state_dns` |
| `aws.elb.healthy_state_routing` | `aws.applicationelb.healthy_state_routing` |
| `aws.elb.httpcode_elb_3xx` | `aws.applicationelb.httpcode_elb_3xx` |
| `aws.elb.httpcode_elb_5_0_0` | `aws.applicationelb.httpcode_elb_5_0_0` |
| `aws.elb.httpcode_elb_5_0_2` | `aws.applicationelb.httpcode_elb_5_0_2` |
| `aws.elb.httpcode_elb_5_0_3` | `aws.applicationelb.httpcode_elb_5_0_3` |
| `aws.elb.httpcode_elb_5_0_4` | `aws.applicationelb.httpcode_elb_5_0_4` |
| `aws.elb.httpcode_target_2xx` | `aws.applicationelb.httpcode_target_2xx` |
| `aws.elb.httpcode_target_3xx` | `aws.applicationelb.httpcode_target_3xx` |
| `aws.elb.httpcode_target_4xx` | `aws.applicationelb.httpcode_target_4xx` |
| `aws.elb.httpcode_target_5xx` | `aws.applicationelb.httpcode_target_5xx` |
| `aws.elb.httpfixed_response` | `aws.applicationelb.httpfixed_response` |
| `aws.elb.httpredirect` | `aws.applicationelb.httpredirect` |
| `aws.elb.httpredirect_url_limit_exceeded` | `aws.applicationelb.httpredirect_url_limit_exceeded` |
| `aws.elb.ipv_6processed_bytes` | `aws.applicationelb.ipv_6processed_bytes` |
| `aws.elb.ipv_6request_count` | `aws.applicationelb.ipv_6request_count` |
| `aws.elb.jwtvalidation_failure_count` | `aws.applicationelb.jwt_validation_failure_count` |
| `aws.elb.jwtvalidation_success_count` | `aws.applicationelb.jwt_validation_success_count` |
| `aws.elb.lambda_internal_error` | `aws.applicationelb.lambda_internal_error` |
| `aws.elb.lambda_target_processed_bytes` | `aws.applicationelb.lambda_target_processed_bytes` |
| `aws.elb.lambda_user_error` | `aws.applicationelb.lambda_user_error` |
| `aws.elb.low_reputation_packets_dropped` | `aws.applicationelb.low_reputation_packets_dropped` |
| `aws.elb.low_reputation_requests_denied` | `aws.applicationelb.low_reputation_requests_denied` |
| `aws.elb.mitigated_host_count` | `aws.applicationelb.mitigated_host_count` |
| `aws.elb.new_connection_count` | `aws.applicationelb.new_connection_count` |
| `aws.elb.non_sticky_request_count` | `aws.applicationelb.non_sticky_request_count` |
| `aws.elb.peak_lcus` | `aws.applicationelb.peak_lcus` |
| `aws.elb.peak_lcus.maximum` | `aws.applicationelb.peak_lcus.maximum` |
| `aws.elb.peak_lcus.samplecount` | `aws.applicationelb.peak_lcus.samplecount` |
| `aws.elb.peak_lcus.sum` | `aws.applicationelb.peak_lcus.sum` |
| `aws.elb.processed_bytes` | `aws.applicationelb.processed_bytes` |
| `aws.elb.rejected_connection_count` | `aws.applicationelb.rejected_connection_count` |
| `aws.elb.request_count_per_target` | `aws.applicationelb.request_count_per_target` |
| `aws.elb.reserved_lcus` | `aws.applicationelb.reserved_lcus` |
| `aws.elb.rule_evaluations` | `aws.applicationelb.rule_evaluations` |
| `aws.elb.target_connection_error_count` | `aws.applicationelb.target_connection_error_count` |
| `aws.elb.target_control_active_channel_count` | `aws.applicationelb.target_control_active_channel_count` |
| `aws.elb.target_control_channel_error_count` | `aws.applicationelb.target_control_channel_error_count` |
| `aws.elb.target_control_new_channel_count` | `aws.applicationelb.target_control_new_channel_count` |
| `aws.elb.target_control_processed_bytes` | `aws.applicationelb.target_control_processed_bytes` |
| `aws.elb.target_control_request_count` | `aws.applicationelb.target_control_request_count` |
| `aws.elb.target_control_request_reject_count` | `aws.applicationelb.target_control_request_reject_count` |
| `aws.elb.target_control_work_queue_length` | `aws.applicationelb.target_control_work_queue_length` |
| `aws.elb.target_response_time.average` | `aws.applicationelb.target_response_time.average` |
| `aws.elb.target_response_time.maximum` | `aws.applicationelb.target_response_time.maximum` |
| `aws.elb.target_response_time.p50` | `aws.applicationelb.target_response_time.p50` |
| `aws.elb.target_response_time.p90` | `aws.applicationelb.target_response_time.p90` |
| `aws.elb.target_response_time.p95` | `aws.applicationelb.target_response_time.p95` |
| `aws.elb.target_response_time.p99` | `aws.applicationelb.target_response_time.p99` |
| `aws.elb.target_tlsnegotiation_error_count` | `aws.applicationelb.target_tlsnegotiation_error_count` |
| `aws.elb.unhealthy_routing_request_count` | `aws.applicationelb.unhealthy_routing_request_count` |
| `aws.elb.unhealthy_state_dns` | `aws.applicationelb.unhealthy_state_dns` |
| `aws.elb.unhealthy_state_routing` | `aws.applicationelb.unhealthy_state_routing` |

{{% /collapse-content %}}

### Métriques à vérifier (peuvent être affectées) {#metrics-to-verify-may-be-affected}

Ces noms de métriques existent à la fois dans Classic ELB et Application Load Balancer. Selon le type d'équilibreur de charge dont provenaient ces métriques, elles pouvaient être affectées ou non. Utilisez la logique des tags dans [Comment identifier les requêtes affectées](#how-to-identify-affected-queries) pour déterminer la source.

**Remarque** : Trois des métriques communes ont changé de comportement lors de la migration, au-delà du changement d'espace de noms :

- **`aws.elb.request_count`** → `aws.applicationelb.request_count` : la métrique héritée est un taux (divisé par 60) ; le remplacement est un décompte. Après la migration, ajoutez `.as_rate()` ou ajustez la requête pour traiter la métrique comme un décompte.
- **`aws.elb.httpcode_elb_4xx`** et **`aws.elb.httpcode_elb_5xx`** → `aws.applicationelb.httpcode_elb_4xx` et `aws.applicationelb.httpcode_elb_5xx` : lorsqu'elles proviennent d'un ALB, les métriques héritées rapportaient des valeurs 60 fois supérieures au taux réel. Datadog divise par 60 uniquement pour Classic ELB. Les métriques de remplacement sont correctement rapportées en tant que décomptes. Après la migration, attendez-vous à des chiffres différents ; ajoutez `.as_rate()` ou laissez la requête traiter la métrique comme un décompte.

| Nom de la métrique | Affectée lorsque la source est |
| --- | --- |
| `aws.elb.healthy_host_count` | Application Load Balancer |
| `aws.elb.healthy_host_count.maximum` | Application Load Balancer |
| `aws.elb.healthy_host_count.minimum` | Application Load Balancer |
| `aws.elb.httpcode_elb_4xx` | Application Load Balancer |
| `aws.elb.httpcode_elb_5xx` | Application Load Balancer |
| `aws.elb.request_count` | Application Load Balancer |
| `aws.elb.un_healthy_host_count` | Application Load Balancer |
| `aws.elb.un_healthy_host_count.maximum` | Application Load Balancer |
| `aws.elb.un_healthy_host_count.minimum` | Application Load Balancer |

### Métriques non affectées (Classic ELB) {#metrics-not-affected-classic-elb}

Ces métriques Classic ELB continuent d'être rapportées sous `aws.elb.*` sans qu'aucune modification ne soit nécessaire.

{{% collapse-content title="View all 24 unaffected metrics" level="h4" expanded=false %}}

- `aws.elb.backend_connection_errors`
- `aws.elb.consumed_lbcapacity_units`
- `aws.elb.desync_mitigation_mode_non_compliant_request_count`
- `aws.elb.estimated_albactive_connection_count`
- `aws.elb.estimated_albactive_connection_count.average`
- `aws.elb.estimated_albconsumed_lcus`
- `aws.elb.estimated_albnew_connection_count`
- `aws.elb.estimated_processed_bytes`
- `aws.elb.healthy_host_count_deduped`
- `aws.elb.httpcode_backend_2xx`
- `aws.elb.httpcode_backend_3xx`
- `aws.elb.httpcode_backend_4xx`
- `aws.elb.httpcode_backend_5xx`
- `aws.elb.latency`
- `aws.elb.latency.maximum`
- `aws.elb.latency.minimum`
- `aws.elb.latency.p50`
- `aws.elb.latency.p95`
- `aws.elb.latency.p99`
- `aws.elb.spillover_count`
- `aws.elb.spillover_count.maximum`
- `aws.elb.surge_queue_length`
- `aws.elb.surge_queue_length.average`
- `aws.elb.un_healthy_host_count_deduped`

{{% /collapse-content %}}

## Obtenir de l'aide {#get-help}

Si vous avez besoin d'aide pour déterminer quels moniteurs, dashboards ou notebooks sont concernés par ce changement, contactez le [support Datadog][2]. L'équipe de support peut vous aider à identifier les ressources concernées au sein de votre organisation et vous guider dans la migration de vos requêtes.

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/metric/catalog
[2]: /fr/help/
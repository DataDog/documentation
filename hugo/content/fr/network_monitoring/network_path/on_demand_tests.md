---
description: Exécutez un traceroute Network Path depuis un host du Datadog Agent à
  la demande depuis Network Path, en utilisant un Private Action Runner.
further_reading:
- link: /network_monitoring/network_path/setup
  tag: Documentation
  text: Configurer Network Path
- link: /actions/private_actions/
  tag: Documentation
  text: Private Action Runner
- link: /actions/private_actions/execution_policies/
  tag: Documentation
  text: Politiques d'exécution
is_beta: true
title: Tests à la demande
---
<div class="alert alert-info">Les tests à la demande sur Network Path sont en préversion. Contactez votre représentant Datadog pour demander l'accès.</div>

## Présentation {#overview}

Les tests à la demande vous permettent d'exécuter un test Network Path depuis un host source vers une destination à tout moment. Utilisez-les pour vérifier un chemin immédiatement après un changement réseau, tel qu'une règle de pare-feu ou une mise à jour de routage. Vous pouvez également les utiliser pour enquêter sur un problème de connectivité au moment où il se produit.

Vous pouvez exécuter un test à la demande depuis l'interface utilisateur de Network Path. Les tests à la demande s'exécutent via un [Private Action Runner][1] dans le Datadog Agent sur le host source.

## Prérequis {#prerequisites}

Pour configurer et exécuter des tests à la demande, vous avez besoin de :

- Le Datadog Agent sur le host source, qui doit :
    - Répondre aux [exigences du Private Action Runner][2].
    - Utiliser une clé d'API avec la fonctionnalité **Private Action Runner**. Consultez [Ownerless runners][3] pour plus d'informations.
- Les autorisations suivantes :
    - **Execution Groups Write** (`execution_groups_write`) pour [créer la politique d'exécution](#create-an-execution-policy).
    - **Network Path Test Run** (`network_path_test_run`) pour exécuter des tests à la demande.
    - **Network Path Data Read** (`network_path_config_read`) pour afficher les résultats des tests.

Pour accorder des autorisations, consultez [Datadog Role Permissions][6].

## Configuration {#setup}

Pour configurer des tests à la demande :

1. [Configurez l'Agent](#configure-the-agent) sur chaque host source.
1. [Créez une politique d'exécution](#create-an-execution-policy) qui permet aux utilisateurs d'exécuter des tests à la demande depuis ces hosts sources.

### Configurez l'Agent {#configure-the-agent}

{{< tabs >}}
{{% tab "Linux" %}}

1. Activez le module `system-probe` traceroute dans `/etc/datadog-agent/system-probe.yaml` en ajoutant ce qui suit :

   ```yaml
   traceroute:
     enabled: true
   ```

2. Dans `/etc/datadog-agent/datadog.yaml`, activez le Private Action Runner et autorisez l'action Network Path :

   ```yaml
   private_action_runner:
     enabled: true
     ## Enroll as ownerless with an API key that has the Private Action Runner capability.
     api_key_only_enrollment: true
     actions_allowlist:
       - com.datadoghq.remoteaction.networks.runNetworkPath
   ```

   Consultez [Modifier la liste d'autorisation][1] pour plus de détails.

3. Redémarrez l'Agent pour appliquer les modifications de configuration :

   ```shell
   sudo systemctl restart datadog-agent
   ```

[1]: /fr/actions/private_actions/set_up_agent_based/?tab=linux#change-the-allowlist

{{% /tab %}}
{{% tab "Windows" %}}

1. Activez le module `system-probe` traceroute dans `%ProgramData%\Datadog\system-probe.yaml` en ajoutant ce qui suit :

   ```yaml
   traceroute:
     enabled: true
   ```

2. Dans `%ProgramData%\Datadog\datadog.yaml`, activez le Private Action Runner et autorisez l'action Network Path :

   ```yaml
   private_action_runner:
     enabled: true
     ## Enroll as ownerless with an API key that has the Private Action Runner capability.
     api_key_only_enrollment: true
     actions_allowlist:
       - com.datadoghq.remoteaction.networks.runNetworkPath
   ```

   Consultez [Modifier la liste d'autorisation][1] pour plus de détails.

3. Redémarrez l'Agent pour appliquer les modifications de configuration. Dans une invite PowerShell avec élévation de privilèges, exécutez :

   ```powershell
   Restart-Service -Force datadogagent
   ```

[1]: /fr/actions/private_actions/set_up_agent_based/?tab=windows#change-the-allowlist

{{% /tab %}}
{{< /tabs >}}

Une fois l'Agent redémarré, le runner s'inscrit auprès de Datadog. Accédez à [{{< ui >}}Actions{{< /ui >}} > {{< ui >}}Private Action Runners{{< /ui >}}][4] et confirmez que le runner du host source est répertorié.

### Créer une politique d'exécution {#create-an-execution-policy}

[Créez une politique d'exécution][5] qui autorise l'action `Run Network Path` et définit **Targets** pour les Agents sur les hosts sources. Donnez accès aux utilisateurs et aux équipes qui exécutent des tests à la demande.

{{< img src="network_performance_monitoring/network_path/on_demand_execution_policy.png" alt="Formulaire de politique d'exécution avec l'effet Allow, l'action Run network path, la cible hostname:auth-dotnet et les paramètres Access." style="width:60%;" >}}

## Exécuter un test à la demande {#run-an-on-demand-test}

1. Ouvrez un chemin dans [Network Path][7].
2. Cliquez sur {{< ui >}}Run Test Now{{< /ui >}}. Datadog exécute le test depuis le host source du chemin vers sa destination avec le même protocole et le même port.

   {{< img src="network_performance_monitoring/network_path/on_demand_run_test_now.png" alt="Vue Network Path du chemin de auth-dotnet vers 1.1.1.1, avec le bouton Run Test Now mis en surbrillance." style="width:100%;" >}}

3. Suivez l'exécution dans l'onglet {{< ui >}}Test Runs{{< /ui >}}. Une fois l'exécution terminée, cliquez dessus pour afficher son chemin saut par saut.

## Voir les résultats {#view-results}

Les résultats des tests à la demande apparaissent dans l'onglet {{< ui >}}Test Runs{{< /ui >}} d'un chemin particulier, avec ses autres exécutions de test.

{{< img src="network_performance_monitoring/network_path/on_demand_test_runs_tab.png" alt="Onglet Test Runs pour le chemin de auth-dotnet vers 1.1.1.1, listant trois exécutions Triggered avec le RTT, la perte de paquets, les sauts et la gigue." style="width:100%;" >}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/actions/private_actions/
[2]: /fr/actions/private_actions/set_up_agent_based/#prerequisites
[3]: /fr/actions/private_actions/enroll_runner/#ownerless-runners
[4]: https://app.datadoghq.com/actions/private-action-runners
[5]: /fr/actions/private_actions/execution_policies/#create-an-execution-policy
[6]: /fr/account_management/rbac/permissions/
[7]: https://app.datadoghq.com/network/path
---
further_reading:
- link: /getting_started/synthetics/
  tag: Documentation
  text: Premiers pas avec Synthetic Monitoring
- link: /account_management/audit_trail/
  tag: Documentation
  text: Présentation de l'Audit Trail
title: Historique des versions de Synthetic Monitoring
---
## Présentation {#overview}

Version History suit automatiquement les modifications apportées à vos tests de Synthetic Monitoring et enregistre les versions précédentes afin que vous puissiez voir exactement ce qui a changé et qui a effectué la mise à jour. Vous pouvez exécuter une version précédente d'un test, restaurer votre test à n'importe quelle version enregistrée ou cloner une version pour créer un nouveau test de Synthetic Monitoring.

Version History vous permet de :

- **Dépanner les tests en échec** : déterminez si un changement récent a provoqué l'échec.
- **Collaborer avec vos coéquipiers** : voyez qui a effectué des modifications et ce qui a été mis à jour.
- **Revenir à une version antérieure des tests** : restaurez une version précédente après un retour en arrière du déploiement ou une mise à jour incorrecte.
- **Cloner des tests** : créez un test basé sur une version précédente, sans modifier le test actuel.
- **Prendre en charge les tests multi-environnements** : déployez différentes versions de test pour correspondre au code exécuté dans chaque environnement, en garantissant que les tests restent compatibles avec les déploiements spécifiques à l'environnement.

## Prérequis {#prerequisites}

Tous les tests de Synthetic Monitoring conservent par défaut 30 jours d'historique des versions. Pour voir les versions précédentes, une modification doit avoir été effectuée au cours des 30 derniers jours.

Lorsque [Audit Trail][1] est activé, la durée de conservation de l'historique des versions passe de 30 à 90 jours. Après avoir activé Audit Trail, vous pouvez voir toutes les modifications effectuées entre 30 et 90 jours auparavant sur tous les tests Synthetic existants.

## Afficher les versions {#view-versions}

Depuis un test de Synthetic Monitoring, cliquez sur le menu des paramètres en haut à droite de la page et sélectionnez {{< ui >}}Version History{{< /ui >}}. S'il n'y a aucune modification au cours de la période de rétention, Version History est désactivé.

{{< img src="/synthetics/guide/version_history/synthetics_version_history_2.png" alt="Menu Version History de Synthetic Monitoring" style="width:60%;" >}}

Le panneau latéral Version History affiche les modifications par ordre chronologique. Chaque entrée affiche les champs qui ont été modifiés, les valeurs avant et après, l'utilisateur qui a effectué la modification et l'horodatage. Utilisez le menu contextuel pour restaurer, cloner ou exécuter n'importe quelle version.

## Restaurer une version {#restore-a-version}

Depuis le panneau latéral Version History, après avoir choisi la version à restaurer, cliquez sur le menu à trois points à droite du profil d'un utilisateur et sélectionnez {{< ui >}}Restore this test version{{< /ui >}}.

La restauration d'une version met à jour le test et crée une nouvelle entrée dans l'historique des versions qui documente cette restauration et affiche toutes les étapes ajoutées au test ou supprimées de celui-ci. Votre historique des modifications existant reste intact, vous permettant de restaurer n'importe quelle version au cours de la période de rétention.

{{< img src="/synthetics/guide/version_history/synthetics_restore_version_2.png" alt="Menu Version History de Synthetic Monitoring, mettant en surbrillance la restauration d'une version" style="width:60%;" >}}

## Cloner une version {#clone-a-version}

Pour créer un nouveau test basé sur une version précédente sans modifier votre test actuel, vous pouvez cloner n'importe quelle version de votre historique. Dans le panneau latéral Version History, sélectionnez la version souhaitée, cliquez sur le menu à trois points à côté du profil utilisateur et choisissez {{< ui >}}Clone to a new test{{< /ui >}}.

## Exécuter n'importe quelle version {#run-any-version}

Depuis le panneau latéral Version History, après avoir choisi la version à restaurer, cliquez sur le menu à trois points à droite d'un profil utilisateur et sélectionnez {{< ui >}}Run this test version{{< /ui >}}.

{{< img src="/synthetics/guide/version_history/synthetics_run_version.png" alt="Menu Version History de Synthetic Monitoring, mettant en surbrillance l'exécution de cette version de test" style="width:60%;" >}}

Si vous le souhaitez, cliquez sur {{< ui >}}Copy version ID{{< /ui >}} pour exécuter cette version du test avec la [Datadog CLI][2] ou la [Datadog API][3] :

{{< tabs >}}
{{% tab "Datadog CLI" %}}

Utilisez le modèle `<test_public_id>@<version_number>`, par exemple :

```text
datadog-ci synthetics run-tests -p m8f-pfb-gkz@36
```

{{% /tab %}}

{{% tab "Datadog API" %}}

Utilisez le champ facultatif `version` pour choisir la version à exécuter :

```json
POST https://api.{{< region-param key="dd_site" >}}/api/v1/synthetics/tests/trigger/ci
Authorization: Bearer {{access_token}}
Content-Type: application/json

{
  "tests": [
    {
        "public_id": "m8f-pfb-gkz",
        "version": 2
    },
    {
        "public_id": "xj3-i4r-zzr",
        "version": 16
    },
  ]
}
```

{{% /tab %}}
{{< /tabs >}}

   **Remarques** :
   - Lors de l'exécution de tests via la CLI ou l'API, vous pouvez combiner le paramètre de version avec d'autres paramètres. Les paramètres supplémentaires remplacent les paramètres de la version (conformément aux tests non épinglés à une version).

   - Les versions utilisées dans les exécutions CI sont automatiquement conservées pendant 16 mois après leur dernière exécution afin d'éviter la suppression des versions de pipeline activement utilisées. Bien que ces versions conservées plus longtemps restent masquées dans l'interface utilisateur, elles restent soumises aux règles habituelles de visibilité de 30 et 90 jours.

## Durée de conservation de Version History {#version-history-retention}
|                          | Période de rétention    |
| -----------------------  | ------- |
| Audit Trail **Désactivé** | 30 jours |
| Audit Trail **Activé**  | 90 jours |

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/account_management/audit_trail/
[2]: https://github.com/DataDog/datadog-ci/tree/master/packages/plugin-synthetics#run-tests-command
[3]: /fr/api/latest/synthetics/#trigger-tests-from-cicd-pipelines
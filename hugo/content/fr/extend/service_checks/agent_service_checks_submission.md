---
aliases:
- /fr/developers/service_checks/agent_service_checks_submission/
description: Soumettez un contrôle de service à partir d'un check personnalisé de
  l'Agent pour signaler si un service est disponible ou indisponible à Datadog.
further_reading:
- link: /extend/custom_checks/write_agent_check/
  tag: Documentation
  text: Écrire un check personnalisé de l'Agent
title: 'Soumission de contrôle de service : check de l''Agent'
---
Un [contrôle de service][6] indique si un service est disponible ou indisponible afin que vous puissiez le surveiller dans Datadog. Soumettez-en un à partir d'un check personnalisé de l'Agent lorsqu'une intégration n'inclut pas de contrôle de service pour votre service, ou pour surveiller un service interne.

Pour soumettre un contrôle de service à Datadog au sein d'un check personnalisé de l'Agent, utilisez la fonction prédéfinie `service_check()` dans la classe `AgentCheck`.

```python
self.service_check(name, status, tags=None, hostname=None, message=None)
```

Vous trouverez ci-dessous les différents paramètres et types de données disponibles pour la fonction `service_check()` :

| Paramètre  | Type            | Requis | Valeur par défaut | Description                                                                                                   |
|------------|-----------------|----------|---------------|---------------------------------------------------------------------------------------------------------------|
| `name`     | chaîne          | oui      | -             | Le nom du contrôle de service.                                                                                |
| `status`   | entier          | oui      | -             | Une constante décrivant l'état du service : `0` pour OK, `1` pour Warning, `2` pour Critical et `3` pour Unknown. |
| `tags`     | liste de chaînes | non      | `None`        | Une liste de tags à associer à ce contrôle de service.                                                          |
| `hostname` | chaîne          | non      | host actuel  | Un nom de host à associer à ce contrôle de service. La valeur par défaut est le host actuel.                                |
| `message`  | chaîne          | non      | `None`        | Informations supplémentaires ou description de la raison pour laquelle cet état s'est produit.                                          |

## Exemple {#example}

Voici un exemple de check de l'Agent fictif envoyant périodiquement un seul contrôle de service. Consultez [Écrire un check personnalisé de l'Agent][1] pour en savoir plus.

1. Créez un nouveau répertoire, `service_check_example.d/`, dans le [dossier `conf.d/`][2] de votre Agent.

2. Dans votre dossier `service_check_example.d/`, créez un fichier de configuration vide nommé `service_check_example.yaml` avec le contenu suivant :

    ```yaml
    instances: [{}]
    ```

3. Un niveau au-dessus du dossier `conf.d/`, accédez au dossier `checks.d/`.
4. Dans ce dossier, créez un fichier de check personnalisé nommé `service_check_example.py` avec le contenu ci-dessous :

    {{< code-block lang="python" filename="service_check_example.py" >}}
from datadog_checks.base import AgentCheck

__version__ = "1.0.0"

class MyClass(AgentCheck):
    def check(self, instance):
        self.service_check('example_service_check', 0, message='Example application is up and running.')
    {{< /code-block >}}

5. [Redémarrez l'Agent][3]

6. Assurez-vous que votre check personnalisé s'exécute correctement avec la [commande de statut de l'Agent][4]. Vous devriez voir quelque chose comme ceci :

    ```text
    =========
    Collector
    =========

      Running Checks
      ==============

        (...)

        service_check_example (1.0.0)
        -----------------------------
          Instance ID: service_check_example:d884b5186b651429 [OK]
          Total Runs: 1
          Metric Samples: Last Run: 0, Total: 0
          Events: Last Run: 0, Total: 0
          Service Checks: Last Run: 1, Total: 1
          Average Execution Time : 2ms

        (...)
    ```

7. Enfin, consultez votre [résumé des checks de service Datadog][5] pour voir les résultats de votre contrôle de service :

{{< img src="extend/service_checks/agent_service_checks_submission/service_check.png" alt="Checks de Service" style="width:80%;">}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/extend/custom_checks/write_agent_check/
[2]: /fr/agent/configuration/agent-configuration-files/#agent-configuration-directory
[3]: /fr/agent/configuration/agent-commands/#restart-the-agent
[4]: /fr/agent/configuration/agent-commands/#agent-information
[5]: https://app.datadoghq.com/check/summary
[6]: /fr/extend/service_checks/
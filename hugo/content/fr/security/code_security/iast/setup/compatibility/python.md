---
code_lang: python
code_lang_weight: 50
title: Exigences de compatibilité Python
type: multi-code-lang
---
## Prise en charge des fonctionnalités Application Security {#application-security-capabilities-support}

Les fonctionnalités Application Security suivantes sont prises en charge dans la bibliothèque Python, pour la version du traceur indiquée :

| Fonctionnalité Application Security        | Version minimale du traceur Python |
|----------------------------------------|-------------------------------|
| Détection des menaces                       | `1.9.0`                       |
| Protection contre les menaces                      | `1.10.0`                      |
| Personnalisation de la réponse aux requêtes bloquées | `1.19.0`                      |
| Software Composition Analysis (SCA)    | `1.5.0`                       |
| Code Security                          | Preview (`>=2.21.0`)          |
| Suivi automatique des événements d'activité utilisateur | `1.17.0`                      |
| API Security                           | `2.6.0`                       |

**Remarque** : La protection contre les menaces nécessite l'activation de [Remote Configuration][2], qui est incluse dans la version minimale du traceur indiquée.

### Types de déploiement pris en charge {#supported-deployment-types}
| Type        | Prise en charge de la détection des menaces | Software Composition Analysis |
|-------------|--------------------------|-------------------------------|
| Docker      | {{< X >}}                | {{< X >}}                     |
| Kubernetes  | {{< X >}}                | {{< X >}}                     |
| Amazon ECS  | {{< X >}}                | {{< X >}}                     |
| AWS Fargate | {{< X >}}                | {{< X >}}                     |
| AWS Lambda  | {{< X >}}                |                               |


## Compatibilité avec les langages et frameworks {#language-and-framework-compatibility}

### Versions de Python prises en charge {#supported-python-versions}

La bibliothèque cliente Python Application Security suit une [politique de gestion des versions][3] qui précise le niveau de prise en charge des différentes versions de la bibliothèque et de l'environnement d'exécution Python.

Deux branches de version sont prises en charge :

{{< partial name="trace_collection/python/supported_versions.html" >}}

La bibliothèque prend également en charge les environnements d'exécution suivants :

{{< partial name="trace_collection/python/supported_runtimes.html" >}}


### Compatibilité avec les frameworks web {#web-framework-compatibility}

**Les intégrations de frameworks web fournissent :**

- Détails de la requête HTTP source de l'attaquant
- Tags pour la requête HTTP (code d'état, méthode, etc.)
- Traçage distribué pour visualiser les flux d'attaque à travers vos applications

##### Notes sur les fonctionnalités Application Security {#application-security-capability-notes}
- **Software Composition Analysis** est prise en charge sur tous les frameworks

### Cadres pris en charge {#supported-frameworks}


| Framework  | Versions | Détection des menaces prise en charge ? | Protection contre les menaces prise en charge ? |
|------------|----------|-----------------------------|------------------------------|
| Django     | `2.2`    | {{< X >}}                   | {{< X >}}                    |
| FastAPI    | `0.86`   | {{< X >}}                   | {{< X >}}                    |
| Flask      | `1.1`    | {{< X >}}                   | {{< X >}}                    |


<div class="alert alert-info">Si le framework de votre choix ne figure pas dans la liste, faites-le-nous savoir ! Remplissez <a href="https://forms.gle/gHrxGQMEnAobukfn7">ce court formulaire pour envoyer les détails</a>.</div>

### Compatibilité des magasins de données {#data-store-compatibility}


**Le traçage des datastores fournit :**

- le temps écoulé entre la requête et la réponse
- des informations sur les requêtes (par exemple, une chaîne de requête nettoyée)
- la capture des erreurs et des traces de pile

##### Notes sur les fonctionnalités Application Security {#application-security-capability-notes-1}
- **Software Composition Analysis** est prise en charge sur tous les frameworks.
- **La protection contre les menaces** fonctionne également au niveau de la couche de requête HTTP (entrée), et donc par défaut avec toutes les bases de données, même celles qui ne figurent pas dans le tableau ci-dessous.
-
La bibliothèque Python prend en charge les [spécifications de l'API de base de données][4] ainsi que toutes les bases de données SQL génériques. Cela inclut des bases de données telles que SQLite, Mysql, Postgres et MariaDB.

### Compatibilité des frameworks d'authentification des utilisateurs {#user-authentication-frameworks-compatibility}

**Les Integrations avec les frameworks d'authentification des utilisateurs fournissent :**

- Événements de connexion utilisateur, y compris les identifiants utilisateur
- Surveillance des événements de connexion utilisateur pour détecter les prises de contrôle de compte

| Framework | Versions du framework |
|-------------------|---------------------------------|
| Django | `1.11`, `2.2`, `3.2`, `>=4.0`   |

[1]: /fr/tracing/trace_collection/compatibility/python/
[2]: /fr/tracing/guide/remote_config/
[3]: https://ddtrace.readthedocs.io/en/stable/versioning.html
[4]: https://peps.python.org/pep-0249/
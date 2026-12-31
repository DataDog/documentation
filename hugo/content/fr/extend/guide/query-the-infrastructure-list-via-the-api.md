---
aliases:
- /fr/developers/faq/query-the-infrastructure-list-via-the-api
- /fr/developers/guide/query-the-infrastructure-list-via-the-api/
title: Effectuer une requête sur l'Infrastructure List avec l'API
---
Si vous êtes un utilisateur Datadog plus avancé, vous souhaiterez peut-être utiliser [l'API][1] pour effectuer une requête sur les données générales de l'infrastructure, comme celles que vous pouvez trouver dans votre [liste d'infrastructure][2] ou la [Hostmap][3]. Vous pouvez le faire avec une requête GET de l'API sur l'endpoint [api/v1/hosts][4].

## Exemples {#examples}

Si, par exemple, vous souhaitez effectuer une requête sur les données générales de tous vos hosts portant les tags `env:prod` et `role:elasticsearch`, utilisez le préfixe `tag:` pour obtenir une correspondance exacte. Vous pouvez effectuer l'appel API suivant avec la bibliothèque `requests` de Python :

```python
import requests
s = requests.session()
s.params = {
  'api_key': '<DATADOG_API_KEY>',
  'application_key': '<YOUR_APPLICATION_KEY>',
  'filter': 'tag:env:prod,tag:role:elasticsearch'
}
infra_link = 'https://app.datadoghq.com/api/v1/hosts'
infra_content = s.request(
  method='GET', url=infra_link, params=s.params
).json()
```

Pour itérer sur tous les hosts de votre infrastructure, utilisez ce qui suit :

```python
import requests
def iterate_all_hosts():
  s = requests.session()
  s.params = {
    'api_key': '<DATADOG_API_KEY>',
    'application_key': '<YOUR_APPLICATION_KEY>',
    'include_muted_hosts_data': False,
    'include_hosts_metadata': False,
    'start': 0
  }
  infra_link = 'https://app.datadoghq.com/api/v1/hosts?count=1000'
  while True:
    response = s.request(method='GET', url=infra_link, params=s.params).json()
    for host in response['host_list']:
        yield host
    if response['total_returned'] == 0:
        return
    s.params['start'] += response['total_returned']

for host in iterate_all_hosts():
    print(host['host_name'])
```

## Syntaxe de filtre {#filter-syntax}

Le paramètre `filter` accepte un ou plusieurs termes, séparés par des espaces ou des virgules. Un host doit correspondre à tous les termes.

| Terme | Correspondances | Exemple |
|---|---|---|
| `<text>` | Correspondance partielle et insensible à la casse sur le nom du host, l'alias, les tags, les applications et les métadonnées de l'Agent. Un texte de moins de 3 caractères ne correspond qu'à un champ qui est exactement ce texte. | `web-prod` |
| `tag:<key>:<value>` | Hosts portant exactement ce tag | `tag:env:prod` |
| `field:apps:<app>` | Hosts exécutant cette application | `field:apps:nginx` |
| `field:metadata_platform:<value>` | Hosts utilisant cette plateforme. La même syntaxe fonctionne pour `metadata_agent_version`, `metadata_machine` et `metadata_processor`, par exemple `field:metadata_machine:<value>`. | `field:metadata_platform:linux` |
| `exists:tag:<key>` | Hosts possédant un tag avec cette clé | `exists:tag:team` |
| `exists:field:<field>` | Hosts avec une valeur non vide pour ce champ | `exists:field:metadata_platform` |
| `!<term>` | Exclut les hosts qui correspondent au terme | `!tag:env:staging` |

Les filtres ne prennent pas en charge les mots-clés `AND`, `OR` ou `NOT` ni les caractères génériques `*`. Pour rechercher un seul host, filtrez sur son nom complet et vérifiez `name`, `host_name` et `aliases` dans la réponse. Une recherche sans correspondance renvoie un `host_list` vide, et non une `404`.

[1]: /fr/api/
[2]: https://app.datadoghq.com/infrastructure
[3]: https://app.datadoghq.com/infrastructure/map
[4]: https://docs.datadoghq.com/fr/api/v1/hosts/
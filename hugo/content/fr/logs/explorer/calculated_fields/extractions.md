---
description: Extrayez des valeurs de vos logs au moment de la requête en utilisant
  des modèles Grok ou regex dans le Log Explorer.
further_reading:
- link: /logs/explorer/calculated_fields/
  tag: Documentation
  text: 'En savoir plus sur les champs calculés :'
title: Extractions
---
## Présentation {#overview}

Calculated Fields Extractions vous permet d'appliquer des règles de parsing au moment de la requête dans le Log Explorer. Cela vous permet d'extraire des valeurs à partir de messages de log bruts ou d'attributs sans modifier les pipelines ni réingérer de données. Vous pouvez générer des règles d'extraction automatiquement avec [Tap to Parse](#tap-to-parse) ou définir manuellement vos propres modèles Grok ou regex pour répondre à vos besoins spécifiques. Vous pouvez rédiger un modèle d'extraction soit sous forme d'[expression Grok](#grok), soit sous forme d'[expression régulière (regex)](#regex) avec des groupes de capture nommés.

Les extractions s'exécutent avant les formules, de sorte qu'une formule de champ calculé peut faire référence à un champ produit par une extraction. L'inverse n'est pas possible : vous ne pouvez pas effectuer d'extraction à partir d'un champ calculé.

Pour créer un champ calculé d'extraction, consultez [Créer un champ calculé][1]

## Tap to Parse {#tap-to-parse}

{{< site-region region="gov,gov2" >}}<div class="alert alert-warning">Tap to Parse n'est pas disponible pour {{< region-param key="dd_site_name" >}}.</div>{{< /site-region >}}

Utilisez Tap to Parse pour générer automatiquement une règle d'extraction à partir de vos données de log. Datadog analyse votre message de log et génère une règle Grok ou un modèle regex.

{{< img src="/logs/explorer/calculated_fields/extractions/calculated_fields_parse_ai.png" alt="Exemple de Tap to Parse dans les Calculated Fields de Datadog" style="width:100%;" >}}

Il existe deux façons d'accéder à Tap to Parse depuis le panneau latéral d'un log :

1. Cliquez sur {{< ui >}}Tap{{< /ui >}} à côté du bouton de copie.
2. Surlignez une partie spécifique du message de log et cliquez sur {{< ui >}}Tap{{< /ui >}} dans le menu contextuel.

Lorsque vous cliquez sur {{< ui >}}Tap{{< /ui >}}, Datadog remplit automatiquement le formulaire Calculated Field :

1. {{< ui >}}Extract from{{< /ui >}} : Par défaut, le message de log complet. Vous pouvez modifier la liste déroulante pour analyser des attributs individuels à la place.
2. {{< ui >}}Log sample{{< /ui >}} : Rempli automatiquement avec le log sélectionné.
3. {{< ui >}}Parsing rule{{< /ui >}} : Généré automatiquement à partir de l'échantillon de log.

Examinez et modifiez la règle générée si nécessaire. Vous pouvez la modifier manuellement ou cliquer sur {{< ui >}}Generate a new rule{{< /ui >}} pour que Datadog réessaie. Vous pouvez également modifier, insérer ou remplacer l'exemple de log pour tester votre règle avec différents formats de log

<div class="alert alert-tip">Utilisez les boutons pouce levé ou pouce baissé pour fournir des commentaires en ligne et aider à améliorer la fonctionnalité.</div>

## Types de modèles {#pattern-types}

Rédigez un modèle d'extraction sous forme d'expression Grok ou d'expression régulière (regex).

### Grok {#grok}

Les champs d'extraction utilisent des modèles Grok pour identifier et capturer des valeurs à partir d'un attribut de log Un modèle Grok est composé d'un ou plusieurs jetons sous la forme :

```
%{PATTERN_NAME:field_name}
```
- `PATTERN_NAME` : Une correspondance Grok.
- `field_name` : Le nom du champ calculé extrait.

Vous pouvez enchaîner plusieurs modèles pour analyser des messages de log complexes

<div class="alert alert-warning">Le parsing Grok au moment de la requête dans le <a href="/logs/explorer/calculated_fields/">Log Explorer</a> prend en charge un ensemble limité de fonctionnalités. Il prend en charge les motifs de correspondance <strong>data</strong>, <strong>integer</strong>, <strong>notSpace</strong>, <strong>number</strong> et <strong>word</strong>, ainsi que les filtres <strong>number</strong> et <strong>integer</strong>. Pour des besoins de parsing à long terme, définissez un pipeline de logs.</div>

Le parsing Grok au moment de la requête dans le Log Explorer prend en charge un sous-ensemble limité de correspondances et de filtres Chaque correspondance ou filtre est utilisé dans un modèle Grok avec le format :

```
%{MATCHER:field_name}
```

#### Motifs de correspondance {#matchers}

| Correspondance | Exemple de modèle Grok |
| ------- | -------------------- |
| `data`<br>_Toute séquence de caractères (non gourmande)_ | `status=%{data:status}` |
| `word`<br>_Caractères alphanumériques_ | `country=%{word:country}` |
| `number`<br>_Nombres à virgule flottante_ | `value=%{number:float_val}` |
| `integer`<br>_Valeurs entières_ | `count=%{integer:count}` |
| `notSpace`<br>_Caractères non-espaces_ | `path=%{notSpace:request_path}` |

#### Filtres {#filters}
Appliquez des filtres pour convertir les valeurs extraites en types numériques. Les filtres utilisent la même syntaxe de motif que les correspondances.

| Filtre | Exemple de motif Grok |
| ------ | -------------------- |
| `number`<br>_Analyse les chaînes numériques en tant que nombres_ | `latency=%{number:lat}` |
| `integer`<br>_Analyse les chaînes numériques en tant qu'entiers_ | `users=%{integer:user_count}` |

#### Exemple {#example}

**Ligne de log** :

```
country=Brazil duration=123ms path=/index.html status=200 OK
```

**Règle Grok d'extraction** :

```
country=%{word:country} duration=%{integer:duration} path=%{notSpace:request_path} status=%{data:status}
```
**Camps calculés résultants** :
- `#country = Brazil`
- `#duration = 123`
- `#request_path = /index.html`
- `#status = 200 OK`

### Regex {#regex}

Les valeurs extraites sont toujours des chaînes de caractères. Contrairement à une règle Grok telle que `%{integer:status}`, l'extraction par expression régulière ne convertit pas les types. Pour utiliser une valeur extraite en tant que nombre, référencez-la dans une formule arithmétique.

#### Syntaxe prise en charge {#supported-syntax}

| Fonctionnalité | Exemple | Description |
|---|---|---|
| Texte littéral | `error` | Les caractères littéraux |
| N'importe quel caractère | `.` | N'importe quel caractère sauf un saut de ligne |
| Classes de caractères | `[a-z0-9]`, `[^abc]` | N'importe quel caractère de l'ensemble, ou n'importe quel caractère ne faisant pas partie de l'ensemble |
| Classes abrégées | `\d`, `\w`, `\s`, `\D`, `\W`, `\S` | Un chiffre, un caractère de mot ou un caractère d'espacement, et leurs négations |
| Classes de propriétés Unicode | `\p{L}+` | Caractères par propriété Unicode, comme n'importe quelle lettre |
| Alternance | `error\|timeout` | L'une ou l'autre alternative |
| Groupes | `(error\|timeout)`, `(?:error\|timeout)` | Regroupe une partie d'un motif. `(?:…)` groupes sans capture |
| Groupes de capture nommés | `(?<status>\d+)` | Capturent la correspondance sous un nom. Requis pour l'extraction |
| Quantificateurs | `a*`, `a+`, `a?`, `a{2,4}` | Répétition. `*` correspond à zéro ou plusieurs occurrences, `+` correspond à au moins une occurrence, `?` rend l'élément facultatif et `{m,n}` définit une plage. Fait correspondre le plus de caractères possible |
| Quantificateurs non gourmands | `.*?end` | La même répétition, mais en faisant correspondre le moins de caractères possible |
| Ancres | `^ERROR`, `timeout$` | Par défaut, le début ou la fin de la valeur entière |
| Limites de mot | `\berror\b` | Une position entre un caractère de mot et un caractère qui n'en est pas un, donc `error` correspond mais `errors` ne correspond pas |
| Échappements de caractères | `\n`, `\r`, `\t` | Saut de ligne, retour chariot, tabulation |
| Échappements de métacaractères | `\.`, `\*`, `\(` | Le caractère lui-même, plutôt que sa signification spéciale |

Seules les constructions listées ici sont prises en charge. Un motif utilisant toute autre construction pourrait fonctionner, mais son comportement n'est pas garanti.

Une valeur peut contenir plusieurs lignes, comme une trace de pile. Pour faire correspondre un saut de ligne avec `.`, ajoutez `(?s)` au début du motif. Pour faire correspondre `^` et `$` au début et à la fin de chaque ligne, ajoutez `(?m)` au début du motif.

Écrivez les motifs avec une seule barre oblique inverse, comme indiqué. Dans [les fonctions regex de formule][2], un motif est un argument de chaîne entre guillemets et chaque barre oblique inverse doit être doublée.

#### Règles des groupes de capture {#capture-group-rules}

Un motif doit respecter ces règles :

- Il doit contenir au moins un groupe de capture.
- Chaque groupe de capture doit être nommé.
  - Utilisez `(?<name>…)`, pas `(…)`.
  - Utilisez `(?:…)` pour grouper sans créer de champ.
- Chaque nom doit être unique. Le nom devient le nom du champ extrait.
- Chaque nom doit commencer par une lettre et ne contenir que des lettres et des chiffres (`[A-Za-z][A-Za-z0-9]*`). Les noms comme `client_ip`, `http.status` ou `client-ip` ne sont pas des noms de groupe de capture valides.

#### Exemple {#example-1}

**Ligne de log** :

```plaintext
10.0.0.14 GET /api/v1/orders 503
```

**Motif regex** :

```plaintext
(?<ip>\S+) (?<method>\S+) /api/(?:v\d+)/(?<resource>\S+) (?<status>\d+)
```

Ce motif respecte les règles des groupes de capture :

- Quatre groupes ont un nom : `ip`, `method`, `resource` et `status`.
- Chaque nom est unique.
- Chaque nom utilise uniquement des lettres et des chiffres.
- Le groupe `(?:v\d+)` n'a pas de nom. Il regroupe le segment de version, mais ne crée pas de champ.

**Camps calculés résultants** :

- `#ip = 10.0.0.14`
- `#method = GET`
- `#resource = orders`
- `#status = 503`

Vous pouvez filtrer, grouper et trier par les champs extraits. Les logs qui ne correspondent pas au motif n'ont pas de valeur pour ces champs.

#### Motifs non valides {#invalid-patterns}

Chaque motif ci-dessous enfreint une règle de groupe de capture.

| Motif | Problème |
|---|---|
| `(?:\S+) (?:\S+) (?:\S+) (?:\S+)` | Aucun groupe nommé. Un motif en nécessite au moins un. |
| `(?<ip>\S+) (?<ip>\S+)` | Le nom `ip` est utilisé deux fois. Chaque nom doit être unique. |
| `(?<client_ip>\S+)` | Le nom contient un trait de soulignement. Un nom ne peut contenir que des lettres et des chiffres. |
| `(?<1status>\d+)` | Le nom commence par un chiffre. Un nom doit commencer par une lettre. |

#### Performances du motif {#pattern-performance}

Datadog fait correspondre un motif plus rapidement lorsqu'il peut déterminer où la correspondance doit commencer. Un motif qui commence par `^` ou par du texte littéral lui donne ce point de départ. Un motif qui commence par `.*` ne le fait pas ; il est donc essayé à chaque position dans la valeur.

Sur une valeur courte, la différence est négligeable. Sur une valeur volumineuse, telle qu'une trace de pile, un motif non ancré peut ralentir la requête. Cela peut également entraîner l'échec de la requête avec une erreur au lieu de ne renvoyer aucune correspondance. Ancrez le motif avec `^` lorsque la valeur a un début prévisible et évitez d'entourer une chaîne littérale de `.*` des deux côtés.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/logs/explorer/calculated_fields/#create-a-calculated-field
[2]: /fr/logs/explorer/calculated_fields/formulas/#regex
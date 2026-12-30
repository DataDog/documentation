Le Worker peut exécuter deux types de requêtes :

- **Requêtes par lots** : le Worker exécute la même requête de base de données à chaque fois et renvoie tous les résultats spécifiés. Cette option ne garde pas trace des lignes que vous avez interrogées précédemment. Un exemple de cas d'utilisation serait l'extraction du même tableau d'états financiers mensuels d'une base de données.
- **Requêtes incrémentielles** : le Worker suit les lignes de données qui ont déjà été extraites. Le Worker utilise une [colonne incrémentielle](#incremental-columns) et la [valeur de point de contrôle](#checkpoint-values) pour déterminer le dernier ensemble de données à extraire.

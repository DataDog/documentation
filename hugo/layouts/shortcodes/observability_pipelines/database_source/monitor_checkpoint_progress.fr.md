Pour être alerté lorsqu'une requête incrémentielle cesse d'extraire de nouvelles données, créez un [moniteur de métrique][101] avec le type d'alerte **Change** sur `pipelines.database_checkpoint_value`, regroupé par `query_name`. Configurez le moniteur pour qu'il vous alerte lorsque le changement sur la fenêtre d'évaluation est inférieur ou égal à `0`.

Choisissez une fenêtre d'évaluation plus longue que l'intervalle entre deux exécutions prévu par le planning de votre requête et que l'intervalle habituel entre les nouvelles lignes du tableau. Pour les tableaux qui reçoivent rarement des données ou les requêtes dont le planning prévoit des exécutions espacées, utilisez une fenêtre plus longue pour éviter les fausses alertes.

Vous pouvez également être alerté lorsque la valeur du point de contrôle diminue. Une diminution signifie que la requête a redémarré à partir de sa valeur de point de contrôle initiale, ce qui peut entraîner des données en double. Consultez [Valeurs de point de contrôle](#checkpoint-values) pour savoir quand cela se produit.

**Remarque** : `pipelines.database_checkpoint_value` est uniquement émis pour les colonnes incrémentielles numériques et d'horodatage. Pour les autres types de colonnes, surveillez `pipelines.database_checkpoint_last_updated_timestamp_seconds` à la place.

[101]: /fr/monitors/types/metric/?tab=change

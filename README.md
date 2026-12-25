# TP 9 — Client React pour API REST

Interface **React** (Vite) consommant l'API REST `/api/produits` du TP 6 :
chargement, erreurs, validation, ajout (POST) et suppression (DELETE).

📄 **Rapport : [docs/RAPPORT-TP09.md](docs/RAPPORT-TP09.md)**

## Aperçu

![Liste](docs/screenshots/tp9-liste.png)

## Lancer

```powershell
# backend (TP 6)
cd ../tp6-swagger ; java -jar target/tp6-swagger.jar

# client
npm install
$env:VITE_BACKEND="http://localhost:8096"
npm run dev      # http://localhost:5173
npm test         # 5 tests Vitest + Testing Library
```

## Structure

| Fichier | Rôle |
|---|---|
| `src/api/produits.js` | client `fetch` (GET / POST / DELETE) |
| `src/components/ListeProduits.jsx` | chargement, erreur, tableau, suppression |
| `src/components/FormulaireAjout.jsx` | formulaire validé avant appel réseau |
| `src/__tests__/ListeProduits.test.jsx` | 5 tests |
| `vite.config.js` | proxy `/api` → backend (évite CORS) |

## Points clés

- **trois états** explicites : chargement (`role="status"`), erreur (`role="alert"`) + Réessayer, données
- `fetch` n'échoue pas sur 4xx/5xx : **tester `response.ok`**
- `204` (DELETE) : ne pas appeler `res.json()`
- `AbortController` dans `useEffect` pour annuler au démontage
- validation côté client qui **bloque l'appel** (vérifiée par un test)
- proxy Vite : pas de CORS en développement

## Validation

```
Tests  5 passed (5)
Navigateur : ajout et suppression réellement effectués sur le backend Spring
```
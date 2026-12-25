# TP 9 — Client React pour API REST

**Cours :** Architecture Microservices — consommer une API REST depuis le navigateur

**Objectif :** construire une interface **React** qui consomme réellement l'API REST
`/api/produits` (TP 6), avec gestion explicite du **chargement**, des **erreurs**, de la
**validation** et des opérations **POST / DELETE**.

> Le lab (163) est protégé par connexion ; ce TP s'appuie sur son titre officiel :
> **« TP 9 : Client React pour API REST »**.

---

## Captures d'exécution

| Liste chargée depuis l'API | Après ajout d'un produit (POST réel) |
|---|---|
| ![liste](screenshots/tp9-liste.png) | ![ajout](screenshots/tp9-ajout.png) |

---

## 1. Architecture

```
 navigateur (React / Vite :5173)
        │  fetch('/api/produits')        <- même origine : pas de CORS
        ▼
 proxy Vite (server.proxy)  ──▶  backend Spring (TP 6) :8096/api/produits
```

Le **proxy de développement** (`vite.config.js`) évite les erreurs CORS : le navigateur
appelle `/api` sur son propre serveur, Vite relaie vers le backend.

## 2. Le client HTTP (`src/api/produits.js`)

```js
export function listerProduits(signal) {
  return fetch(`${BASE}/produits`, { signal }).then(traiter)
}
```

Points d'implémentation :

| Notion | Où | Pourquoi |
|---|---|---|
| `fetch` natif | `api/produits.js` | aucune dépendance HTTP nécessaire |
| fonction `traiter` commune | `api/produits.js` | gère `!ok` et le **204 sans corps** |
| `AbortController` | `ListeProduits` (`useEffect`) | annule la requête si le composant est démonté |
| `VITE_API_URL` | `api/produits.js` | endpoint configurable par environnement |

## 3. Les trois états à ne pas oublier

Un composant qui appelle une API a **trois** états, et les ignorer produit des interfaces
qui « clignotent » ou restent vides sans explication :

```jsx
if (chargement) return <p role="status">Chargement…</p>
if (erreur) return <p role="alert">… <button onClick={() => charger()}>Réessayer</button></p>
return <table>…</table>
```

* **chargement** : indicateur accessible (`role="status"`) ;
* **erreur** : message **lisible** extrait de `{message}` du backend, et action de reprise ;
* **données** : sinon un état vide explicite (« Aucun produit »).

## 4. Validation côté client

```jsx
if (!nom.trim()) { setErreur('Le nom est obligatoire'); return }
if (Number.isNaN(valeur) || valeur < 0) { setErreur('Le prix doit être un nombre positif'); return }
```

La validation **bloque l'appel réseau** : c'est vérifié par un test
(`expect(fetchMock.mock.calls.length).toBe(appelsApresChargement)`).
Elle ne remplace pas la validation serveur (`@PositiveOrZero` au TP 6) : le client filtre
l'erreur évidente, le serveur reste garant du contrat.

## 5. Vérifications

### Tests unitaires (Vitest + Testing Library)

```
Test Files  1 passed (1)
     Tests  5 passed (5)
```

| Test | Vérifie |
|---|---|
| chargement puis liste | état `role="status"` puis lignes + prix formaté |
| erreur 500 | message du backend + bouton **Réessayer** qui recharge |
| formulaire vide | message de validation, **aucun appel réseau** |
| ajout | `POST` émis avec `{nom, prix}`, ligne ajoutée |
| suppression | `DELETE /produits/1`, ligne retirée |

### Vérification réelle dans un navigateur

Le backend TP 6 était démarré (`:8096`) et Vite lancé ; un navigateur automatisé a :

1. chargé la liste (deux produits depuis l'API) ;
2. saisi « Ecran 27 pouces » / 199 et cliqué **Ajouter** → le produit apparaît ;
3. cliqué **Supprimer** → la ligne disparaît, il reste 2 lignes.

## 6. Lancer

```powershell
# 1. backend (API produits)
cd ../tp6-swagger ; mvn -q -DskipTests package ; java -jar target/tp6-swagger.jar

# 2. client
cd ../tp9-react-client
npm install
$env:VITE_BACKEND="http://localhost:8096"   # cible du proxy
npm run dev                                 # http://localhost:5173
npm test                                    # 5 tests
npm run build                               # build de production
```

## 7. Pièges

| Piège | Symptôme | Correctif |
|---|---|---|
| CORS | `blocked by CORS policy` | proxy Vite en dev ; `@CrossOrigin`/`CorsConfiguration` en prod |
| `res.json()` sur un `204` | `Unexpected end of JSON input` | ne pas lire le corps quand `status === 204` |
| requête après démontage | avertissement React / fuite | `AbortController` dans `useEffect` |
| `fetch` n'échoue pas sur 4xx/5xx | erreur silencieuse | tester `response.ok` explicitement |
| prix en chaîne | `.toFixed` planté | `Number(...)` + validation |

Le point essentiel : `fetch` n'échoue que sur une erreur **réseau**, pas sur un 500.
Sans traitement de `response.ok`, l'interface afficherait une liste vide au lieu de l'erreur.
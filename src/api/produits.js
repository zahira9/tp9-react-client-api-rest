// Client de l'API REST "produits" (TP 8) — fetch natif, sans bibliotheque HTTP.
// L'URL est configurable via VITE_API_URL (proxy Vite en developpement).

const BASE = import.meta.env.VITE_API_URL ?? '/api'

async function traiter(reponse) {
  if (!reponse.ok) {
    let message = `HTTP ${reponse.status}`
    try {
      const corps = await reponse.json()
      if (corps?.message) message = corps.message
    } catch {
      // corps non JSON : on garde le code HTTP
    }
    throw new Error(message)
  }
  // 204 (suppression) : pas de corps
  return reponse.status === 204 ? null : reponse.json()
}

export function listerProduits(signal) {
  return fetch(`${BASE}/produits`, { signal }).then(traiter)
}

export function creerProduit(produit, signal) {
  return fetch(`${BASE}/produits`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(produit),
    signal,
  }).then(traiter)
}

export function supprimerProduit(id, signal) {
  return fetch(`${BASE}/produits/${id}`, { method: 'DELETE', signal }).then(traiter)
}
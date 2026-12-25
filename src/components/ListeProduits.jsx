import { useEffect, useState } from 'react'
import { creerProduit, listerProduits, supprimerProduit } from '../api/produits.js'
import FormulaireAjout from './FormulaireAjout.jsx'

// Trois etats a gerer explicitement : chargement, erreur, donnees.
export default function ListeProduits() {
  const [produits, setProduits] = useState([])
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState(null)

  async function charger(signal) {
    setChargement(true)
    setErreur(null)
    try {
      const data = await listerProduits(signal)
      setProduits(data)
    } catch (e) {
      if (e.name !== 'AbortError') setErreur(e.message)
    } finally {
      setChargement(false)
    }
  }

  // AbortController : annule la requete si le composant est demonte
  // (evite de mettre a jour un etat qui n'existe plus).
  useEffect(() => {
    const controleur = new AbortController()
    charger(controleur.signal)
    return () => controleur.abort()
  }, [])

  async function ajouter(produit) {
    const cree = await creerProduit(produit)
    setProduits((liste) => [...liste, cree])
  }

  async function retirer(id) {
    await supprimerProduit(id)
    setProduits((liste) => liste.filter((p) => p.id !== id))
  }

  if (chargement) return <p role="status">Chargement…</p>

  if (erreur) {
    return (
      <p role="alert" className="erreur">
        Impossible de charger les produits : {erreur}{' '}
        <button onClick={() => charger()}>Reessayer</button>
      </p>
    )
  }

  return (
    <section>
      <FormulaireAjout onAjout={ajouter} />
      {produits.length === 0 ? (
        <p>Aucun produit.</p>
      ) : (
        <table>
          <thead>
            <tr><th>#</th><th>Nom</th><th>Prix</th><th /></tr>
          </thead>
          <tbody>
            {produits.map((p) => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>{p.nom}</td>
                <td>{p.prix.toFixed(2)} €</td>
                <td>
                  <button aria-label={`Supprimer ${p.nom}`} onClick={() => retirer(p.id)}>
                    Supprimer
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}
import { useState } from 'react'

export default function FormulaireAjout({ onAjout }) {
  const [nom, setNom] = useState('')
  const [prix, setPrix] = useState('')
  const [envoi, setEnvoi] = useState(false)
  const [erreur, setErreur] = useState(null)

  async function soumettre(e) {
    e.preventDefault()
    setErreur(null)
    if (!nom.trim()) {
      setErreur('Le nom est obligatoire')
      return
    }
    const valeur = Number(prix)
    if (Number.isNaN(valeur) || valeur < 0) {
      setErreur('Le prix doit etre un nombre positif')
      return
    }
    setEnvoi(true)
    try {
      await onAjout({ nom: nom.trim(), prix: valeur })
      setNom('')
      setPrix('')
    } catch (err) {
      setErreur(err.message)
    } finally {
      setEnvoi(false)
    }
  }

  return (
    <form onSubmit={soumettre} aria-label="Ajouter un produit">
      <input
        aria-label="Nom du produit"
        value={nom}
        onChange={(e) => setNom(e.target.value)}
        placeholder="Nom"
      />
      <input
        aria-label="Prix"
        type="number"
        step="0.01"
        min="0"
        value={prix}
        onChange={(e) => setPrix(e.target.value)}
        placeholder="Prix"
      />
      <button type="submit" disabled={envoi}>{envoi ? 'Envoi…' : 'Ajouter'}</button>
      {erreur && <p role="alert" className="erreur">{erreur}</p>}
    </form>
  )
}
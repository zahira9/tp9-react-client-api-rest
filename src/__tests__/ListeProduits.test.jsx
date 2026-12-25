import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ListeProduits from '../components/ListeProduits.jsx'

const produits = [
  { id: 1, nom: 'Clavier', prix: 49.9 },
  { id: 2, nom: 'Souris', prix: 19.9 },
]

function mockFetch(reponses) {
  let i = 0
  return vi.fn().mockImplementation(() => {
    const r = reponses[Math.min(i++, reponses.length - 1)]
    return Promise.resolve(r)
  })
}

const jsonOk = (body, status = 200) => ({
  ok: status < 400,
  status,
  json: () => Promise.resolve(body),
})

describe('ListeProduits', () => {
  beforeEach(() => {
    vi.unstubAllGlobals()
  })

  it('affiche un etat de chargement puis la liste', async () => {
    vi.stubGlobal('fetch', mockFetch([jsonOk(produits)]))
    render(<ListeProduits />)

    expect(screen.getByRole('status')).toHaveTextContent('Chargement')

    expect(await screen.findByText('Clavier')).toBeInTheDocument()
    expect(screen.getByText('Souris')).toBeInTheDocument()
    expect(screen.getByText('49.90 €')).toBeInTheDocument()
  })

  it('affiche une erreur et permet de reessayer', async () => {
    const fetchMock = mockFetch([
      { ok: false, status: 500, json: () => Promise.resolve({ message: 'Serveur indisponible' }) },
      jsonOk(produits),
    ])
    vi.stubGlobal('fetch', fetchMock)
    render(<ListeProduits />)

    const alerte = await screen.findByRole('alert')
    expect(alerte).toHaveTextContent('Serveur indisponible')

    await userEvent.click(screen.getByRole('button', { name: 'Reessayer' }))
    expect(await screen.findByText('Clavier')).toBeInTheDocument()
  })

  it('valide le formulaire avant tout appel reseau', async () => {
    const fetchMock = mockFetch([jsonOk(produits)])
    vi.stubGlobal('fetch', fetchMock)
    render(<ListeProduits />)
    await screen.findByText('Clavier')
    const appelsApresChargement = fetchMock.mock.calls.length

    await userEvent.click(screen.getByRole('button', { name: 'Ajouter' }))
    expect(await screen.findByText('Le nom est obligatoire')).toBeInTheDocument()
    expect(fetchMock.mock.calls.length).toBe(appelsApresChargement)
  })

  it('ajoute un produit via POST', async () => {
    const fetchMock = mockFetch([
      jsonOk(produits),
      jsonOk({ id: 3, nom: 'Ecran', prix: 199 }, 201),
    ])
    vi.stubGlobal('fetch', fetchMock)
    render(<ListeProduits />)
    await screen.findByText('Clavier')

    await userEvent.type(screen.getByLabelText('Nom du produit'), 'Ecran')
    await userEvent.type(screen.getByLabelText('Prix'), '199')
    await userEvent.click(screen.getByRole('button', { name: 'Ajouter' }))

    expect(await screen.findByText('Ecran')).toBeInTheDocument()
    const appelPost = fetchMock.mock.calls.find(([, options]) => options?.method === 'POST')
    expect(appelPost).toBeTruthy()
    expect(JSON.parse(appelPost[1].body)).toEqual({ nom: 'Ecran', prix: 199 })
  })

  it('supprime un produit via DELETE', async () => {
    const fetchMock = mockFetch([
      jsonOk(produits),
      { ok: true, status: 204, json: () => Promise.resolve(null) },
    ])
    vi.stubGlobal('fetch', fetchMock)
    render(<ListeProduits />)
    await screen.findByText('Clavier')

    await userEvent.click(screen.getByRole('button', { name: 'Supprimer Clavier' }))

    await waitFor(() => expect(screen.queryByText('Clavier')).not.toBeInTheDocument())
    const appelDelete = fetchMock.mock.calls.find(([, options]) => options?.method === 'DELETE')
    expect(appelDelete[0]).toContain('/produits/1')
  })
})
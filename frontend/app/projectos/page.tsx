'use client'

import { useState, useEffect, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Plus, FolderOpen, Clock, Search,
  Trash2, Pencil, AlertTriangle,
  X, Check, ChevronRight
} from 'lucide-react'
import type { Projecto, FiltroProjecto } from '@/types'
import { NEXT_ENDPOINTS, ROTAS } from '@/lib/endpoints'

export default function PaginaProjectos() {
  const router = useRouter()
  const [projectos, setProjectos]   = useState<Projecto[]>([])
  const [carregar, setCarregar]     = useState(true)
  const [filtro, setFiltro]         = useState<FiltroProjecto>('todos')
  const [pesquisa, setPesquisa]     = useState('')
  const [mostrarForm, setMostrarForm] = useState(false)
  const [novoNome, setNovoNome]       = useState('')
  const [novaDesc, setNovaDesc]       = useState('')
  const [erroForm, setErroForm]       = useState('')
  const [criando, setCriando]         = useState(false)
  const [editandoId, setEditandoId]     = useState<number | null>(null)
  const [editNome, setEditNome]         = useState('')
  const [editDesc, setEditDesc]         = useState('')
  const [editEstado, setEditEstado]     = useState<'activo' | 'concluido'>('activo')
  const [salvando, setSalvando]         = useState(false)
  const [apagarId, setApagarId]   = useState<number | null>(null)
  const [apagando, setApagando]   = useState(false)

  const projectosFiltrados = useMemo(() => {
    return projectos
      .filter(p => {
        const passaFiltro = filtro === 'todos' || p.estado === filtro
        const passaPesquisa = p.nome.toLowerCase()
          .includes(pesquisa.toLowerCase())
        return passaFiltro && passaPesquisa
  
      })
  }, [projectos, filtro, pesquisa])

  const contagens = useMemo(() => ({
    todos:     projectos.length,
    activo:    projectos.filter(p => p.estado === 'activo').length,
    concluido: projectos.filter(p => p.estado === 'concluido').length,
  }), [projectos])

  useEffect(() => {
    let activo = true

    const buscar = async () => {
      try {
        setCarregar(true)
        const r = await fetch(NEXT_ENDPOINTS.projectos, { credentials: 'include' })
        if (r.status === 401) { router.push(ROTAS.login); return }
        if (!r.ok) throw new Error('Erro')
        const dados = await r.json()
        if (activo) setProjectos(dados)
      } catch (e) {
        console.error(e)
      } finally {
        if (activo) setCarregar(false)
      }
    }

    buscar()
    return () => { activo = false }
  }, [])

  const fecharForm = () => {
    setMostrarForm(false)
    setNovoNome('')
    setNovaDesc('')
    setErroForm('')
  }

  const criarProjecto = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!novoNome.trim()) { setErroForm('Nome obrigatório'); return }

    try {
      setCriando(true)
      setErroForm('')
      const r = await fetch(NEXT_ENDPOINTS.projectos, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ nome: novoNome.trim(), descricao: novaDesc.trim() }),
      })
      const dados = await r.json()
      if (!r.ok) { setErroForm(dados.erro || 'Erro ao criar'); return }
      setProjectos(prev => [dados, ...prev])
      fecharForm()
    } catch {
      setErroForm('Erro de ligação')
    } finally {
      setCriando(false)
    }
  }


  const iniciarEdicao = (p: Projecto, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setEditandoId(p.id)
    setEditNome(p.nome)
    setEditDesc(p.descricao || '')
    setEditEstado(p.estado || 'activo')

  }

  const cancelarEdicao = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setEditandoId(null)
  }

  const guardarEdicao = async (id: number, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (!editNome.trim()) return

    try {
      setSalvando(true)
      const r = await fetch(`${NEXT_ENDPOINTS.projectos}/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          nome: editNome.trim(),
          descricao: editDesc.trim(),
          estado: editEstado,
        }),
      })
      const dados = await r.json()
      if (!r.ok) return

      setProjectos(prev => prev.map(p =>
        p.id === id ? dados : p
        
      ))
      setEditandoId(null)
    } catch (e) {
      console.error(e)
    } finally {
      setSalvando(false)
    }
  }


  const confirmarApagar = (id: number, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setApagarId(id)
  }

  const executarApagar = async () => {
    if (!apagarId) return
    try {
      setApagando(true)
      const r = await fetch(`${NEXT_ENDPOINTS.projectos}/${apagarId}`, {
        method: 'DELETE',
        credentials: 'include',
      })
      if (r.ok || r.status === 204) {
        setProjectos(prev => prev.filter(p => p.id !== apagarId))
      
        setApagarId(null)
      }
    } catch (e) {
      console.error(e)
    } finally {
      setApagando(false)
    }
  }


  if (carregar) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8
                        border-b-2 border-gray-900 dark:border-white" />
      </div>
    )
  }
  return (
    <>
    
      <header className="h-16 w-full shrink-0 bg-white dark:bg-gray-950
                         border-b border-gray-200 dark:border-gray-800
                         px-8 flex items-center justify-between">
        <div>
          <h1 className="text-base font-semibold
                         text-gray-900 dark:text-white">
            Projectos
          </h1>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {projectosFiltrados.length} de {projectos.length} projectos
          
          </p>
        </div>
        <Button size="sm" className="gap-2"
          onClick={() => setMostrarForm(true)}>
          <Plus className="h-4 w-4" />
          Novo projecto
        </Button>
      </header>

      <main className="flex-1 overflow-auto p-8 flex flex-col gap-6">

        {apagarId && (
          <div className="fixed inset-0 z-50 flex items-center
                          justify-center bg-black/50 backdrop-blur-sm">
            
            <div className="bg-white dark:bg-gray-900 rounded-xl p-6
                            max-w-sm w-full mx-4 shadow-2xl
                            border border-gray-200 dark:border-gray-800">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-red-100
                                dark:bg-red-900/30 flex items-center
                                justify-center shrink-0">
                  <AlertTriangle className="h-5 w-5 text-red-600
                                            dark:text-red-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    Apagar projecto
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Esta acção não pode ser desfeita
                  </p>
                </div>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
                Tens a certeza? Todas as tarefas associadas serão apagadas.
              </p>
              <div className="flex gap-3 justify-end">
                <Button variant="outline" size="sm"
                  onClick={() => setApagarId(null)}
                  disabled={apagando}>
                  Cancelar
                </Button>
                <Button variant="destructive" size="sm"
                  onClick={executarApagar}
                  disabled={apagando}>
                  {apagando ? 'A apagar...' : 'Apagar'}
                </Button>
              </div>
            </div>
          </div>
        )}

        
        <div className="flex flex-col sm:flex-row gap-3">

        
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2
                               h-4 w-4 text-gray-400 pointer-events-none" />
            
            <input
              type="text"
              value={pesquisa}
              onChange={e => setPesquisa(e.target.value)}
              placeholder="Pesquisar projectos..."
              className="w-full h-9 pl-9 pr-3 rounded-md border
                         border-gray-200 dark:border-gray-700
                         bg-white dark:bg-gray-900
                         text-sm text-gray-900 dark:text-white
                         placeholder:text-gray-400
                         focus:outline-none focus:ring-2
                         focus:ring-gray-900 dark:focus:ring-white"
            />
            
            {pesquisa && (
              
              <button
                onClick={() => setPesquisa('')}
                className="absolute right-3 top-1/2 -translate-y-1/2
                           text-gray-400 hover:text-gray-900
                           dark:hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex gap-2 shrink-0">
            {(['todos', 'activo', 'concluido'] as const).map(opcao => (
              <button
                key={opcao}
                onClick={() => setFiltro(opcao)}
                className={`
                  px-3 py-1.5 rounded-md text-xs font-medium
                  transition-colors whitespace-nowrap
                  ${filtro === opcao
                    ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900'
                    : 'bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
                  }
                `}
              >
                {opcao === 'todos'
                  ? `Todos (${contagens.todos})`
                  : opcao === 'activo'
                  ? `Em progresso (${contagens.activo})`
                  : `Concluídos (${contagens.concluido})`}
              
              </button>
            ))}
          </div>
        </div>


        {mostrarForm && (
          <Card className="border-gray-300 dark:border-gray-600
                           bg-white dark:bg-gray-900">
            <CardContent className="p-5">
              <form onSubmit={criarProjecto} className="flex flex-col gap-3">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-sm font-semibold
                                text-gray-900 dark:text-white">
                    Novo projecto
                  </p>
                  <button type="button" onClick={fecharForm}
                    className="text-gray-400 hover:text-gray-900
                               dark:hover:text-white transition-colors">
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              
                  <input type="text" value={novoNome}
                    onChange={e => setNovoNome(e.target.value)}
                    placeholder="Nome do projecto *"
                    autoFocus
                    className="h-9 px-3 rounded-md border
                               border-gray-200 dark:border-gray-700
                               bg-white dark:bg-gray-800 text-sm
                               text-gray-900 dark:text-white
                               placeholder:text-gray-400
                               focus:outline-none focus:ring-2
                               focus:ring-gray-900 dark:focus:ring-white"
                  />
                  <input type="text" value={novaDesc}
                    onChange={e => setNovaDesc(e.target.value)}
                    placeholder="Descrição (opcional)"
                    className="h-9 px-3 rounded-md border
                               border-gray-200 dark:border-gray-700
                               bg-white dark:bg-gray-800 text-sm
                               text-gray-900 dark:text-white
                               placeholder:text-gray-400
                               focus:outline-none focus:ring-2
                               focus:ring-gray-900 dark:focus:ring-white"
                  />
                </div>
                {erroForm && (
                  <p className="text-xs text-red-500">{erroForm}</p>
                )}
                <div className="flex gap-2 justify-end">
                  <Button type="button" variant="outline" size="sm"
                    onClick={fecharForm} disabled={criando}>
                    Cancelar
                  </Button>
                  <Button type="submit" size="sm"
                    disabled={criando || !novoNome.trim()}>
                    {criando ? 'A criar...' : 'Criar projecto'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

      
        {projectosFiltrados.length === 0 ? (
          <Card className="border-dashed border-2
                           border-gray-200 dark:border-gray-800
                           bg-transparent">
            <CardContent className="py-20 flex flex-col
                                    items-center gap-3">
              <FolderOpen className="h-10 w-10
                                     text-gray-300 dark:text-gray-700" />
              <div className="text-center">
                <p className="text-sm font-medium
                              text-gray-900 dark:text-white">
                  {pesquisa
                    ? `Nenhum resultado para "${pesquisa}"`
                    : filtro === 'todos'
                    ? 'Ainda não tens projectos'
                    : filtro === 'activo'
                    ? 'Nenhum projecto em progresso'
                    : 'Nenhum projecto concluído'}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {pesquisa
                    ? 'Tenta pesquisar por outro termo'
                    : 'Cria o primeiro projecto para começar'}
                </p>
              </div>
              {!pesquisa && filtro === 'todos' && (
                <Button size="sm" variant="outline"
                  onClick={() => setMostrarForm(true)}>
                  Criar projecto
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2
                          lg:grid-cols-3 gap-4">
            {projectosFiltrados.map((p) => (
              <div key={p.id} className="group relative">
            

                {editandoId === p.id ? (
                
                  <Card className="border-gray-400 dark:border-gray-500
                                   bg-white dark:bg-gray-900 h-full">
                    <CardContent className="p-4 flex flex-col gap-3">
                      <p className="text-xs font-medium text-gray-500
                                    dark:text-gray-400 uppercase tracking-wider">
                        A editar
                      </p>
                      <input
                        value={editNome}
                        onChange={e => setEditNome(e.target.value)}
                        autoFocus
                        className="h-8 px-2 rounded border
                                   border-gray-200 dark:border-gray-700
                                   bg-white dark:bg-gray-800
                                   text-sm text-gray-900 dark:text-white
                                   focus:outline-none focus:ring-1
                                   focus:ring-gray-900 dark:focus:ring-white"
                      />
                      <input
                        value={editDesc}
                        onChange={e => setEditDesc(e.target.value)}
                        placeholder="Descrição"
                        className="h-8 px-2 rounded border
                                   border-gray-200 dark:border-gray-700
                                   bg-white dark:bg-gray-800
                                   text-sm text-gray-900 dark:text-white
                                   placeholder:text-gray-400
                                   focus:outline-none focus:ring-1
                                   focus:ring-gray-900 dark:focus:ring-white"
                      />

                      <select
                        value={editEstado}
                        onChange={e => setEditEstado(
                          e.target.value as 'activo' | 'concluido'
                        )}
                        className="h-8 px-2 rounded border
                                   border-gray-200 dark:border-gray-700
                                   bg-white dark:bg-gray-800
                                   text-sm text-gray-900 dark:text-white
                                   focus:outline-none"
                      >
                        <option value="activo">Em progresso</option>
                        <option value="concluido">Concluído</option>
                      </select>
                      <div className="flex gap-2 justify-end pt-1">
                        <Button variant="ghost" size="sm"
                          onClick={cancelarEdicao}
                          disabled={salvando}
                          className="h-7 px-2 text-xs">
                          <X className="h-3.5 w-3.5" />
                        </Button>
                        <Button size="sm"
                          onClick={(e) => guardarEdicao(p.id, e)}
                          disabled={salvando || !editNome.trim()}
                          className="h-7 px-3 text-xs gap-1">
                          <Check className="h-3.5 w-3.5" />
                          {salvando ? 'A guardar...' : 'Guardar'}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                ) : (
                  <Link href={`/projectos/${p.id}`}>
                    <Card className="h-full bg-white dark:bg-gray-900
                                     border-gray-200 dark:border-gray-800
                                     hover:border-gray-400 dark:hover:border-gray-600
                                     transition-colors cursor-pointer">
                      <CardHeader className="pb-2 pt-4 px-4">
                        <div className="flex items-start justify-between gap-2">
                          <CardTitle className="text-sm font-medium
                                                text-gray-900 dark:text-white
                                                leading-snug">
                            {p.nome}
                          </CardTitle>
                          {p.estado && (
                            <Badge
                              variant={p.estado === 'concluido'
                                ? 'secondary' : 'default'}
                              className="text-xs shrink-0">
                              {p.estado === 'concluido'
                                ? 'Concluído' : 'Activo'}
                            </Badge>
                          )}
                        </div>
                        {p.descricao && (
                          <CardDescription className="text-xs
                                                       line-clamp-2 mt-1">
                            {p.descricao}
                          </CardDescription>
                        )}
                      </CardHeader>
                      <CardContent className="px-4 pb-3 pt-0">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5
                                          text-xs text-gray-400
                                          dark:text-gray-600">
                            <Clock className="h-3 w-3" />
                            <span>
                              {new Date(p.criado_em).toLocaleDateString('pt-MZ', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric'
                              })}
                            </span>
                          </div>
                          <ChevronRight className="h-4 w-4 text-gray-300
                                                    dark:text-gray-700
                                                    group-hover:text-gray-500
                                                    dark:group-hover:text-gray-400
                                                    transition-colors" />
                        
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                )}

        
                {editandoId !== p.id && (
      
                  <div className="absolute top-2 right-2 flex gap-1
                                  opacity-0 group-hover:opacity-100
                                  transition-opacity duration-150">
                    <button
                      onClick={(e) => iniciarEdicao(p, e)}
                      className="w-7 h-7 rounded-md flex items-center
                                 justify-center bg-white dark:bg-gray-800
                                 border border-gray-200 dark:border-gray-700
                                 text-gray-500 hover:text-gray-900
                                 dark:hover:text-white shadow-sm
                                 transition-colors"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={(e) => confirmarApagar(p.id, e)}
                      className="w-7 h-7 rounded-md flex items-center
                                 justify-center bg-white dark:bg-gray-800
                                 border border-gray-200 dark:border-gray-700
                                 text-gray-500 hover:text-red-600
                                 dark:hover:text-red-400 shadow-sm
                                 transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </>
  )
}
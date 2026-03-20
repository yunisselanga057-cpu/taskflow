'use client'

import { useState, useEffect, useMemo } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  ArrowLeft, Plus, Clock, Flag,
  Trash2, X, Check, ChevronDown
} from 'lucide-react'
import type { Projecto, Tarefa, CriarTarefaDTO } from '@/types'
import { NEXT_ENDPOINTS, ROTAS } from '@/lib/endpoints'

type FiltroEstado = 'todas' | 'Afazer' | 'EmProgresso' | 'Feito'

const CONFIG_ESTADO = {
  Afazer:      { label: 'A fazer',      cor: 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400' },
  EmProgresso: { label: 'Em progresso', cor: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400' },
  Feito:       { label: 'Feito',        cor: 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' },
} as const

const CONFIG_PRIORIDADE = {
  Baixa: { label: 'Baixa', cor: 'text-gray-400 dark:text-gray-600' },
  Media: { label: 'Media', cor: 'text-amber-500 dark:text-amber-400' },
  Alta:  { label: 'Alta',  cor: 'text-red-500 dark:text-red-400'   },
} as const

export default function PaginaDetalheProjecto() {
  const router = useRouter()
  const params = useParams()
  const id = Number(params.id)
  const [projecto, setProjecto]   = useState<Projecto | null>(null)
  const [tarefas, setTarefas]     = useState<Tarefa[]>([])
  const [carregar, setCarregar]   = useState(true)
  const [filtro, setFiltro]       = useState<FiltroEstado>('todas')
  const [mostrarForm, setMostrarForm] = useState(false)
  const [novoTitulo, setNovoTitulo]   = useState('')
  const [novaDesc, setNovaDesc]       = useState('')
  const [novaPrioridade, setNovaPrioridade] = useState<Tarefa['prioridade']>('Media')
  const [novaData, setNovaData]       = useState('')
  const [erroForm, setErroForm]       = useState('')
  const [criando, setCriando]         = useState(false)
  const [editandoId, setEditandoId]   = useState<number | null>(null)
  const [editTitulo, setEditTitulo]   = useState('')
  const [editDesc, setEditDesc]       = useState('')
  const [editPrioridade, setEditPrioridade] = useState<Tarefa['prioridade']>('Media')
  const [editEstado, setEditEstado]   = useState<Tarefa['estado']>('Afazer')
  const [editData, setEditData]       = useState('')
  const [salvando, setSalvando]       = useState(false)
  const [apagarId, setApagarId] = useState<number | null>(null)
  const [apagando, setApagando] = useState(false)

  const tarefasFiltradas = useMemo(() =>
    filtro === 'todas'
      ? tarefas
      : tarefas.filter(t => t.estado === filtro)
  , [tarefas, filtro])

  const contagens = useMemo(() => ({
    todas:       tarefas.length,
    Afazer:      tarefas.filter(t => t.estado === 'Afazer').length,
    EmProgresso: tarefas.filter(t => t.estado === 'EmProgresso').length,
    Feito:       tarefas.filter(t => t.estado === 'Feito').length,
  }), [tarefas])

  useEffect(() => {
    let activo = true

   const buscar = async () => {
  try {
    setCarregar(true)
    const [rProjecto, rTarefas] = await Promise.all([
      fetch(`${NEXT_ENDPOINTS.projectos}/${id}`, { credentials: 'include' }),
      fetch(`${NEXT_ENDPOINTS.tarefas}?projecto=${id}`, { credentials: 'include' }),
    ])

    if (rProjecto.status === 401) { router.push(ROTAS.login); return }
    if (!rProjecto.ok) { router.push(ROTAS.projectos); return }

    const dadosProjecto = await rProjecto.json()

    let listaTarefas: Tarefa[] = []
    if (rTarefas.ok) {
      const dadosTarefas = await rTarefas.json() // ← só aqui
      listaTarefas = Array.isArray(dadosTarefas)
        ? dadosTarefas
        : dadosTarefas.results || []
    }

    if (activo) {
      setProjecto(dadosProjecto)
      setTarefas(listaTarefas)
    }
  } catch (e) {
    console.error(e)
    router.push(ROTAS.projectos)
  } finally {
    if (activo) setCarregar(false)
  }
}

    buscar()
    return () => { activo = false }
  }, [id])
  
  const fecharForm = () => {
    setMostrarForm(false)
    setNovoTitulo('')
    setNovaDesc('')
    setNovaPrioridade('Media')
    setNovaData('')
    setErroForm('')
  }

  const criarTarefa = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!novoTitulo.trim()) { setErroForm('Título obrigatório'); return }

    try {
      setCriando(true)
      setErroForm('')

      const r = await fetch(NEXT_ENDPOINTS.tarefas, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          projecto: id,
          titulo:   novoTitulo.trim(),
          descricao: novaDesc.trim(),
          prioridade: novaPrioridade,
          data_validade: novaData || null,
        }),
      })

      const dados = await r.json()
      if (!r.ok) { setErroForm(dados.erro || 'Erro ao criar'); return }

      setTarefas(prev => [dados, ...prev])
      fecharForm()
    } catch {
      setErroForm('Erro de ligação')
    } finally {
      setCriando(false)
    }
  }

  const mudarEstado = async (tarefa: Tarefa, novoEstado: Tarefa['estado']) => {

    setTarefas(prev => prev.map(t =>
      t.id === tarefa.id ? { ...t, estado: novoEstado } : t
    ))

    try {
      const r = await fetch(`${NEXT_ENDPOINTS.tarefas}/${tarefa.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ estado: novoEstado }),
      })

      if (!r.ok){
        setTarefas(prev => prev.map(t =>
          t.id === tarefa.id ? { ...t, estado: tarefa.estado } : t
        ))
      }
    } catch {
      setTarefas(prev => prev.map(t =>
        t.id === tarefa.id ? { ...t, estado: tarefa.estado } : t
      ))
    }
  }
  

  const iniciarEdicao = (t: Tarefa, e: React.MouseEvent) => {
    e.stopPropagation()
    setEditandoId(t.id)
    setEditTitulo(t.titulo)
    setEditDesc(t.descricao || '')
    setEditPrioridade(t.prioridade)
    setEditEstado(t.estado)
    setEditData(t.data_validade || '')
  }

  const cancelarEdicao = () => setEditandoId(null)

  const guardarEdicao = async (tarefaId: number) => {
    if (!editTitulo.trim()) return

    try {
      setSalvando(true)
      const r = await fetch(`${NEXT_ENDPOINTS.tarefas}/${tarefaId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          titulo:       editTitulo.trim(),
          descricao:    editDesc.trim(),
          prioridade:   editPrioridade,
          estado:       editEstado,
          data_validade: editData || null,
        }),
      })

      const dados = await r.json()
      if (!r.ok) return

      setTarefas(prev => prev.map(t => t.id === tarefaId ? dados : t))
      setEditandoId(null)
    } catch (e) {
      console.error(e)
    } finally {
      setSalvando(false)
    }
  }

  const executarApagar = async () => {
    if (!apagarId) return
    try {
      setApagando(true)
      const r = await fetch(`${NEXT_ENDPOINTS.tarefas}/${apagarId}`, {
        method: 'DELETE',
        credentials: 'include',
      })
      if (r.ok || r.status === 204) {
        setTarefas(prev => prev.filter(t => t.id !== apagarId))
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

  if (!projecto) return null

  return (
    <>
      
      <header className="h-16 w-full shrink-0 bg-white dark:bg-gray-950
                         border-b border-gray-200 dark:border-gray-800
                         px-8 flex items-center gap-4">
        <Link href={ROTAS.projectos}>
          <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="flex-1 min-w-0">
          <h1 className="text-base font-semibold text-gray-900
                         dark:text-white truncate">
            {projecto.nome}
          </h1>
          {projecto.descricao && (
            <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
              {projecto.descricao}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {projecto.estado && (
            <Badge variant={projecto.estado === 'concluido'
              ? 'secondary' : 'default'} className="text-xs">
              {projecto.estado === 'concluido' ? 'Concluído' : 'Activo'}
            </Badge>
          )}
          <Button size="sm" className="gap-2 h-8 text-xs"
            onClick={() => setMostrarForm(true)}>
            <Plus className="h-3.5 w-3.5" />
            Nova tarefa
          </Button>
        </div>
      </header>

      <main className="flex-1 overflow-auto p-8 flex flex-col gap-6">

        {apagarId && (
          <div className="fixed inset-0 z-50 flex items-center
                          justify-center bg-black/50 backdrop-blur-sm">
            <div className="bg-white dark:bg-gray-900 rounded-xl p-6
                            max-w-sm w-full mx-4 shadow-2xl
                            border border-gray-200 dark:border-gray-800">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                Apagar tarefa
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                Esta acção não pode ser desfeita.
              </p>
              <div className="flex gap-3 justify-end">
                <Button variant="outline" size="sm"
                  onClick={() => setApagarId(null)} disabled={apagando}>
                  Cancelar
                </Button>
                <Button variant="destructive" size="sm"
                  onClick={executarApagar} disabled={apagando}>
                  {apagando ? 'A apagar...' : 'Apagar'}
                </Button>
              </div>
            </div>
          </div>
        )}

        
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {([
            { key: 'todas',       label: 'Total'        },
            { key: 'Afazer',      label: 'A fazer'      },
            { key: 'EmProgresso', label: 'Em progresso' },
            { key: 'Feito',       label: 'Feito'        },
          ] as const).map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setFiltro(key)}
              className={`
                p-3 rounded-lg border text-left transition-colors
                ${filtro === key
                  ? 'border-gray-900 dark:border-white bg-gray-900 dark:bg-white'
                  : 'border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 hover:border-gray-300 dark:hover:border-gray-700'
                }
              `}
            >
              <p className={`text-2xl font-semibold ${
                filtro === key
                  ? 'text-white dark:text-gray-900'
                  : 'text-gray-900 dark:text-white'
              }`}>
                {contagens[key]}
              </p>
              <p className={`text-xs mt-1 ${
                filtro === key
                  ? 'text-gray-300 dark:text-gray-600'
                  : 'text-gray-500 dark:text-gray-400'
              }`}>
                {label}
              </p>
            </button>
          ))}
        </div>
        
        {mostrarForm && (
          <Card className="border-gray-300 dark:border-gray-600
                           bg-white dark:bg-gray-900">
            <CardContent className="p-5">
              <form onSubmit={criarTarefa} className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold
                                text-gray-900 dark:text-white">
                    Nova tarefa
                  </p>
                  <button type="button" onClick={fecharForm}
                    className="text-gray-400 hover:text-gray-900
                               dark:hover:text-white transition-colors">
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <input
                  type="text"
                  value={novoTitulo}
                  onChange={e => setNovoTitulo(e.target.value)}
                  placeholder="Título da tarefa *"
                  autoFocus
                  className="h-9 px-3 rounded-md border
                             border-gray-200 dark:border-gray-700
                             bg-white dark:bg-gray-800 text-sm
                             text-gray-900 dark:text-white
                             placeholder:text-gray-400
                             focus:outline-none focus:ring-2
                             focus:ring-gray-900 dark:focus:ring-white"
                />

                <textarea
                  value={novaDesc}
                  onChange={e => setNovaDesc(e.target.value)}
                  placeholder="Descrição (opcional)"
                  rows={2}
                  className="px-3 py-2 rounded-md border
                             border-gray-200 dark:border-gray-700
                             bg-white dark:bg-gray-800 text-sm
                             text-gray-900 dark:text-white
                             placeholder:text-gray-400
                             focus:outline-none focus:ring-2
                             focus:ring-gray-900 dark:focus:ring-white
                             resize-none"
                />

        
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1">
                    <label className="text-xs text-gray-500 dark:text-gray-400">
                      Prioridade
                    </label>
                    <select
                      value={novaPrioridade}
                      onChange={e => setNovaPrioridade(
                        e.target.value as Tarefa['prioridade']
                      )}
                      className="h-9 px-3 rounded-md border
                                 border-gray-200 dark:border-gray-700
                                 bg-white dark:bg-gray-800 text-sm
                                 text-gray-900 dark:text-white
                                 focus:outline-none"
                    >
                      <option value="Baixa">Baixa</option>
                      <option value="Media">Média</option>
                      <option value="Alta">Alta</option>
                    </select>
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-xs text-gray-500 dark:text-gray-400">
                      Data limite
                    </label>
                    <input
                      type="date"
                      value={novaData}
                      onChange={e => setNovaData(e.target.value)}
                      className="h-9 px-3 rounded-md border
                                 border-gray-200 dark:border-gray-700
                                 bg-white dark:bg-gray-800 text-sm
                                 text-gray-900 dark:text-white
                                 focus:outline-none"
                    />
                  </div>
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
                    disabled={criando || !novoTitulo.trim()}>
                    {criando ? 'A criar...' : 'Criar tarefa'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {tarefasFiltradas.length === 0 ? (
          <Card className="border-dashed border-2
                           border-gray-200 dark:border-gray-800 bg-transparent">
            <CardContent className="py-16 flex flex-col items-center gap-3">
              <Check className="h-8 w-8 text-gray-300 dark:text-gray-700" />
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {filtro === 'todas'
                  ? 'Nenhuma tarefa ainda'
                  : `Nenhuma tarefa ${CONFIG_ESTADO[filtro as keyof typeof CONFIG_ESTADO]?.label.toLowerCase()}`}
              </p>
              {filtro === 'todas' && (
                <Button size="sm" variant="outline"
                  onClick={() => setMostrarForm(true)}>
                  Criar primeira tarefa
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="flex flex-col gap-3">
            {tarefasFiltradas.map((t) => (
              <div key={t.id}>
                {editandoId === t.id ? (
                  
                  <Card className="border-gray-400 dark:border-gray-500
                                   bg-white dark:bg-gray-900">
                    <CardContent className="p-4 flex flex-col gap-3">
                      <p className="text-xs font-medium text-gray-500
                                    dark:text-gray-400 uppercase tracking-wider">
                        A editar tarefa
                      </p>
                      <input
                        value={editTitulo}
                        onChange={e => setEditTitulo(e.target.value)}
                        autoFocus
                        className="h-9 px-3 rounded-md border
                                   border-gray-200 dark:border-gray-700
                                   bg-white dark:bg-gray-800 text-sm
                                   text-gray-900 dark:text-white
                                   focus:outline-none focus:ring-2
                                   focus:ring-gray-900 dark:focus:ring-white"
                      />
                      <textarea
                        value={editDesc}
                        onChange={e => setEditDesc(e.target.value)}
                        rows={2}
                        placeholder="Descrição"
                        className="px-3 py-2 rounded-md border
                                   border-gray-200 dark:border-gray-700
                                   bg-white dark:bg-gray-800 text-sm
                                   text-gray-900 dark:text-white
                                   placeholder:text-gray-400
                                   focus:outline-none resize-none"
                      />
                      <div className="grid grid-cols-3 gap-2">
                        <div className="flex flex-col gap-1">
                          <label className="text-xs text-gray-500 dark:text-gray-400">
                            Estado
                          </label>
                          <select
                            value={editEstado}
                            onChange={e => setEditEstado(
                              e.target.value as Tarefa['estado']
                            )}
                            className="h-8 px-2 rounded border
                                       border-gray-200 dark:border-gray-700
                                       bg-white dark:bg-gray-800 text-xs
                                       text-gray-900 dark:text-white
                                       focus:outline-none"
                          >
                            <option value="Afazer">A fazer</option>
                            <option value="EmProgresso">Em progresso</option>
                            <option value="Feito">Feito</option>
                          </select>
                        </div>
                        <div className="flex flex-col gap-1">
                          <label className="text-xs text-gray-500 dark:text-gray-400">
                            Prioridade
                          </label>
                          <select
                            value={editPrioridade}
                            onChange={e => setEditPrioridade(
                              e.target.value as Tarefa['prioridade']
                            )}
                            className="h-8 px-2 rounded border
                                       border-gray-200 dark:border-gray-700
                                       bg-white dark:bg-gray-800 text-xs
                                       text-gray-900 dark:text-white
                                       focus:outline-none"
                          >
                            <option value="Baixa">Baixa</option>
                            <option value="Media">Média</option>
                            <option value="Alta">Alta</option>
                          </select>
                        </div>
                        <div className="flex flex-col gap-1">
                          <label className="text-xs text-gray-500 dark:text-gray-400">
                            Data limite
                          </label>
                          <input
                            type="date"
                            value={editData}
                            onChange={e => setEditData(e.target.value)}
                            className="h-8 px-2 rounded border
                                       border-gray-200 dark:border-gray-700
                                       bg-white dark:bg-gray-800 text-xs
                                       text-gray-900 dark:text-white
                                       focus:outline-none"
                          />
                        </div>
                      </div>
                      <div className="flex gap-2 justify-end">
                        <Button variant="ghost" size="sm"
                          onClick={cancelarEdicao}
                          className="h-7 px-2">
                          <X className="h-3.5 w-3.5" />
                        </Button>
                        <Button size="sm"
                          onClick={() => guardarEdicao(t.id)}
                          disabled={salvando || !editTitulo.trim()}
                          className="h-7 px-3 text-xs gap-1">
                          <Check className="h-3.5 w-3.5" />
                          {salvando ? 'A guardar...' : 'Guardar'}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                ) : (
                  
                  <div className="group flex items-start gap-3 p-4 rounded-lg
                                  bg-white dark:bg-gray-900
                                  border border-gray-200 dark:border-gray-800
                                  hover:border-gray-300 dark:hover:border-gray-700
                                  transition-colors">

                
                    <div className="relative shrink-0 mt-0.5">
                      <select
                        value={t.estado}
                        onChange={e => mudarEstado(t, e.target.value as Tarefa['estado'])}
                        className={`
                          appearance-none h-6 pl-2 pr-6 rounded-full
                          text-xs font-medium cursor-pointer
                          focus:outline-none border-0
                          ${CONFIG_ESTADO[t.estado].cor}
                        `}
                      >
                        <option value="Afazer">A fazer</option>
                        <option value="EmProgresso">Em progresso</option>
                        <option value="Feito">Feito</option>
                      </select>
                      <ChevronDown className="absolute right-1 top-1/2
                                              -translate-y-1/2 h-3 w-3
                                              pointer-events-none opacity-60" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-medium
                        ${t.estado === 'Feito'
                          ? 'line-through text-gray-400 dark:text-gray-600'
                          : 'text-gray-900 dark:text-white'
                        }`}>
                        {t.titulo}
            
                      </p>
                      {t.descricao && (
                        <p className="text-xs text-gray-500 dark:text-gray-400
                                      mt-0.5 line-clamp-1">
                          {t.descricao}
                        </p>
                      )}
                      <div className="flex items-center gap-3 mt-2">
                        
                        <div className={`flex items-center gap-1 text-xs
                                         font-medium
                                         ${CONFIG_PRIORIDADE[t.prioridade].cor}`}>
                          <Flag className="h-3 w-3" />
                          <span>{CONFIG_PRIORIDADE[t.prioridade].label}</span>
                        </div>
                
                        {t.data_validade && (
                          <div className="flex items-center gap-1
                                          text-xs text-gray-400 dark:text-gray-600">
                            <Clock className="h-3 w-3" />
                            <span>
                              {new Date(t.data_validade).toLocaleDateString('pt-MZ', {
                                day: 'numeric', month: 'short'
                              })}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

    
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100
                                    transition-opacity shrink-0">
                      <button
                        onClick={(e) => iniciarEdicao(t, e)}
                        className="w-7 h-7 rounded-md flex items-center
                                   justify-center text-gray-400
                                   hover:text-gray-900 dark:hover:text-white
                                   hover:bg-gray-100 dark:hover:bg-gray-800
                                   transition-colors"
                      >
                        <svg className="h-3.5 w-3.5" fill="none"
                          viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round"
                            strokeWidth={2}
                            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          setApagarId(t.id)
                        }}
                        className="w-7 h-7 rounded-md flex items-center
                                   justify-center text-gray-400
                                   hover:text-red-600 dark:hover:text-red-400
                                   hover:bg-red-50 dark:hover:bg-red-900/20
                                   transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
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
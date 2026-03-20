'use client'
// 'use client' obrigatório — usamos useState, useEffect, useRouter
// Server Components não podem usar hooks nem eventos

import { useState, useEffect, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  Plus, FolderOpen, Clock,
  CheckSquare, AlertCircle, LogOut,
  ArrowRight, X
} from 'lucide-react'
import type { Projecto, FiltroProjecto } from '@/types'
import { NEXT_ENDPOINTS, ROTAS } from '@/lib/endpoints'

const LIMITE = 5


export default function PaginaDashboard() {
  const router = useRouter()
  const [projectos, setProjectos]           = useState<Projecto[]>([])
  const [carregar, setCarregar]             = useState(true)
  const [nomeUtilizador, setNomeUtilizador] = useState('Utilizador')
  const [filtro, setFiltro]                 = useState<FiltroProjecto>('todos')
  const [mostrarForm, setMostrarForm] = useState(false)
  const [novoNome, setNovoNome]       = useState('')
  const [novaDesc, setNovaDesc]       = useState('')
  const [erroForm, setErroForm]       = useState('')
  const [criando, setCriando]         = useState(false)

  const estatisticas = useMemo(() => ({
    total:      projectos.length,
    activos:    projectos.filter(p => p.estado === 'activo').length,
    concluidos: projectos.filter(p => p.estado === 'concluido').length,
    semTarefas: projectos.filter(p => !p.tarefas?.length).length,
  }), [projectos])
  

  const iniciais = useMemo(() =>
    nomeUtilizador
      .split(' ')           
      .map(n => n[0])       
      .join('')             
      .toUpperCase()
      .slice(0, 2)          
  , [nomeUtilizador])

  const projectosFiltrados = useMemo(() => {
    
    const filtrados = filtro === 'todos'
      ? projectos
      : projectos.filter(p => p.estado === filtro)
    
    return filtrados.slice(0, LIMITE)
  }, [projectos, filtro])
  

  const totalFiltrados = useMemo(() =>
    filtro === 'todos'
      ? projectos.length
      : projectos.filter(p => p.estado === filtro).length
  , [projectos, filtro])
  
  useEffect(() => {
    let activo = true
    

    const nome = localStorage.getItem('nomeUtilizador')
    if (nome) setNomeUtilizador(nome)

    const buscar = async () => {
      try {
        setCarregar(true)
        const r = await fetch(NEXT_ENDPOINTS.projectos, { credentials: 'include' })
        

        if (r.status === 401) { router.push(ROTAS.login); return }
        if (!r.ok) throw new Error('Erro ao buscar')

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


  const logout = async () => {
    await fetch(NEXT_ENDPOINTS.auth.logout, { method: 'POST', credentials: 'include' })
    localStorage.removeItem('nomeUtilizador')
    router.push(ROTAS.login)
  }

  const fecharForm = () => {
    
    setMostrarForm(false)
    setNovoNome('')
    setNovaDesc('')
    setErroForm('')
  }

  const criarProjecto = async (e: React.FormEvent) => {
    e.preventDefault()
    

    if (!novoNome.trim()) {
      setErroForm('Nome obrigatório')
      return
    
    }

    try {
      setCriando(true)
      setErroForm('')

      const r = await fetch(NEXT_ENDPOINTS.projectos, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          nome: novoNome.trim(),
          descricao: novaDesc.trim()
        }),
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

  

  if (carregar) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2
                          border-gray-900 dark:border-white mx-auto mb-3" />
          <p className="text-sm text-gray-500 dark:text-gray-400">
            A carregar...
          </p>
        </div>
      </div>
    )
  }


  return (
    <>

      <header className="h-16 w-full shrink-0
                         bg-white dark:bg-gray-950
                         border-b border-gray-200 dark:border-gray-800
                         px-8 flex items-center justify-between">
        

        <div>
          <h1 className="text-base font-semibold
                         text-gray-900 dark:text-white">
            Dashboard
          </h1>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Visão geral dos teus projectos
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-600 dark:text-gray-400
                           hidden sm:block">
            {nomeUtilizador}
    
          </span>
          <Avatar className="w-8 h-8 border border-gray-200 dark:border-gray-700">
            <AvatarFallback className="bg-gray-900 dark:bg-white
                                       text-white dark:text-gray-900
                                       text-xs font-bold">
              {iniciais}
            </AvatarFallback>
          </Avatar>
          <Button
            variant="ghost" size="sm"
            onClick={logout}
            className="gap-1.5 text-gray-500 hover:text-red-600
                       dark:text-gray-400 dark:hover:text-red-400"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:block">Sair</span>
          </Button>
        </div>
      </header>

    
      <main className="flex-1 overflow-auto p-8 flex flex-col gap-8">
      
        <section>
          <h2 className="text-xs font-medium text-gray-500 dark:text-gray-400
                         uppercase tracking-wider mb-3">
            Resumo
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          
            {[
              { label: 'Total',        valor: estatisticas.total,      icone: <FolderOpen  className="h-4 w-4" /> },
              { label: 'Em progresso', valor: estatisticas.activos,    icone: <Clock       className="h-4 w-4" /> },
              { label: 'Concluídos',   valor: estatisticas.concluidos, icone: <CheckSquare className="h-4 w-4" /> },
              { label: 'Sem tarefas',  valor: estatisticas.semTarefas, icone: <AlertCircle className="h-4 w-4" /> },
            ].map(({ label, valor, icone }) => (
              <Card key={label}
                    className="bg-white dark:bg-gray-900
                               border-gray-200 dark:border-gray-800">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {label}
                    </span>
                    <span className="text-gray-300 dark:text-gray-700">
                      {icone}
                    </span>
                  </div>
                  <p className="text-3xl font-semibold
                                text-gray-900 dark:text-white">
                    {valor}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        
        <section className="flex flex-col gap-4">

          
          <div className="flex flex-col sm:flex-row sm:items-center
                          justify-between gap-3">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold
                             text-gray-900 dark:text-white">
                Projectos recentes
              </h2>
              <span className="text-xs text-gray-400 dark:text-gray-600">
                ({totalFiltrados})
        
              </span>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
        
              {(['todos', 'activo', 'concluido'] as const).map(opcao => (
                <button
                  key={opcao}
                  onClick={() => setFiltro(opcao)}
                  
                  className={`
                    px-3 py-1 rounded-full text-xs font-medium
                    transition-colors duration-150
                    ${filtro === opcao
                      ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900'
                      : 'bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
                    }
                  `}
                >
                  {opcao === 'todos'
                    ? 'Todos'
                    : opcao === 'activo'
                    ? 'Em progresso'
                    : 'Concluídos'}
                </button>
              ))}

              
              <Button
                size="sm"
                variant="outline"
                onClick={() => setMostrarForm(true)}
                className="h-7 px-3 text-xs gap-1.5"
              >
                <Plus className="h-3 w-3" />
                Novo
              </Button>
            </div>
          </div>

          
          {mostrarForm && (
          
            <Card className="border-gray-300 dark:border-gray-700
                             bg-white dark:bg-gray-900">
              <CardContent className="p-4">
                <form onSubmit={criarProjecto} className="flex flex-col gap-3">

                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium
                                  text-gray-900 dark:text-white">
                      Novo projecto
                    </p>
                    <button
                      type="button"
                      onClick={fecharForm}
                      className="text-gray-400 hover:text-gray-900
                                 dark:hover:text-white transition-colors"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <input
                    type="text"
                    value={novoNome}
                    onChange={e => setNovoNome(e.target.value)}
                    
                    placeholder="Nome do projecto *"
                    autoFocus
                    
                    className="h-9 px-3 rounded-md border
                               border-gray-200 dark:border-gray-700
                               bg-white dark:bg-gray-800
                               text-sm text-gray-900 dark:text-white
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
                               bg-white dark:bg-gray-800
                               text-sm text-gray-900 dark:text-white
                               placeholder:text-gray-400
                               focus:outline-none focus:ring-2
                               focus:ring-gray-900 dark:focus:ring-white
                               resize-none"
                    
                  />

                  {erroForm && (
                    <p className="text-xs text-red-500 dark:text-red-400">
                      {erroForm}
                    </p>
                    
                  )}

                  <div className="flex gap-2 justify-end">
                    <Button
                      type="button" variant="outline" size="sm"
                      onClick={fecharForm}
                      disabled={criando}
                    >
                      Cancelar
                    </Button>
                    <Button
                      type="submit" size="sm"
                      disabled={criando || !novoNome.trim()}
                    
                    >
                      {criando ? 'A criar...' : 'Criar'}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          
          {projectosFiltrados.length === 0 && !mostrarForm ? (
            
            <Card className="border-dashed border-2
                             border-gray-200 dark:border-gray-800
                             bg-transparent">
              <CardContent className="py-16 flex flex-col
                                      items-center gap-3">
                <FolderOpen className="h-8 w-8
                                       text-gray-300 dark:text-gray-700" />
                <div className="text-center">
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {filtro === 'todos'
                      ? 'Ainda não tens projectos'
                      : filtro === 'activo'
                      ? 'Nenhum projecto em progresso'
                      : 'Nenhum projecto concluído'}
                    
                  </p>
                </div>
                {filtro === 'todos' && (
                  
                  <Button size="sm" variant="outline"
                    onClick={() => setMostrarForm(true)}>
                    Criar primeiro projecto
                  </Button>
                )}
              </CardContent>
            </Card>

          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2
                              lg:grid-cols-3 gap-4">
                {projectosFiltrados.map((p) => (
                  <Link href={`/projectos/${p.id}`} key={p.id}>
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
                              className="text-xs shrink-0"
                            >
                              {p.estado === 'concluido' ? 'Concluído' : 'Activo'}
                            </Badge>
                          )}
                        </div>
                        {p.descricao && (
                          <CardDescription className="text-xs
                                                       line-clamp-1 mt-1">
                            {p.descricao}
                            
                          </CardDescription>
                        )}
                      </CardHeader>
                      <CardContent className="px-4 pb-4 pt-0">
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
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>


              {totalFiltrados > LIMITE && (
                <div className="flex justify-center pt-2">
                  <Link href={ROTAS.projectos}>
                    <Button variant="ghost" size="sm"
                            className="gap-2 text-gray-500 dark:text-gray-400">
                      Ver todos os projectos
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              )}
            </>
          )}
        </section>
      </main>
    </>
  )
}
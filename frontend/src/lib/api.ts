import { cookies } from 'next/headers'
import { DJANGO_ENDPOINTS, COOKIES } from './endpoints'
import type {
  Projecto, CriarProjectoDTO, ActualizarProjectoDTO,
  Tarefa, CriarTarefaDTO, ActualizarTarefaDTO,
} from '@/types'


interface TokensDjango{
    access:string
    refresh:string
}

interface UtilizadorDjango{
    id:number
    username:string
    email:string
}

interface ProjectoDjango {
  id: number
  name: string
  description: string
  created_at: string
  updated_at: string
  owner: number
}

interface TarefaDjango {
  id: number
  project: number
  title: string
  description: string
  due_date: string | null
  priority: 'low' | 'medium' | 'high'
  status: 'todo' | 'in_progress' | 'done'
  created_at: string
  updated_at: string
}
interface ResultadoPedido<T> {
  dados:   T | null
  status:  number
  erro:    string | null
}

async function tentarRefresh():Promise<boolean >{
  try{
    const cookieStore = await cookies()
    const refreshToken = cookieStore.get(COOKIES.refreshToken)

    if(!refreshToken) return false

    const resposta = await fetch(DJANGO_ENDPOINTS.auth.refresh,{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({refresh:refreshToken.value}),

    })
    if(!resposta.ok){
      return false
    }
    const dados = await resposta.json()

    cookieStore.set(COOKIES.accessToken,dados.access,{
      httpOnly:true,
      secure:process.env.NODE_ENV === 'production',
      sameSite:'lax',
      maxAge:60*15,
      path:'/'
    })
    return true
  }catch{
    return false
  }
}

async function djangoFetch<T>(
  url: string,
  opcoes: RequestInit & { comToken?: boolean } = {},
  tentativa = 1
): Promise<ResultadoPedido<T>> {

  const { comToken = true, ...fetchOpcoes } = opcoes
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }

  if (comToken) {
    const cookieStore = await cookies()
    const token = cookieStore.get(COOKIES.accessToken)
    if (!token) return { dados: null, status: 401, erro: 'Não autenticado' }
    headers['Authorization'] = `Bearer ${token.value}`
  }

  try {
    const resposta = await fetch(url, { ...fetchOpcoes, headers })

    if (resposta.status === 401 && comToken && tentativa === 1) {
      const refreshOk = await tentarRefresh()

      if (refreshOk) {
    
        return djangoFetch<T>(url, opcoes, 2)
        
      }
      return { dados: null, status: 401, erro: 'Sessão expirada' }
    }

    if (resposta.status === 204) {
      return { dados: null, status: 204, erro: null }
    }

    const texto = await resposta.text()
    let json: T
    try {
      json = JSON.parse(texto)
    } catch {
      return { dados: null, status: resposta.status, erro: 'Resposta inválida' }
    }

    if (!resposta.ok) {
      const err = json as Record<string, unknown>
      const mensagem =
        (err.detail as string) ||
        Object.values(err).flat().filter(v => typeof v === 'string').join(', ') ||
        'Erro desconhecido'
      return { dados: null, status: resposta.status, erro: mensagem }
    }

    return { dados: json, status: resposta.status, erro: null }

  } catch {
    return { dados: null, status: 503, erro: 'Django indisponível' }
  }
}
function djParaProjecto(p: ProjectoDjango): Projecto {
  return {
    id:             p.id,
    donoProjecto:   p.owner,
    nome:           p.name,
    descricao:      p.description || undefined,
    criado_em:      p.created_at,
    actualizado_em: p.updated_at,
  }
}

function djParaTarefa(t: TarefaDjango): Tarefa {
  const prioridade = { low: 'Baixa', medium: 'Media', high: 'Alta' } as const
  const estado     = { todo: 'Afazer', in_progress: 'EmProgresso', done: 'Feito' } as const

  return {
    id:             t.id,
    projecto:       t.project,
    titulo:         t.title,
    descricao:      t.description || undefined,
    data_validade:  t.due_date    || undefined,
    prioridade:     prioridade[t.priority],
    estado:         estado[t.status],
    criado_em:      t.created_at,
    actualizada_em: t.updated_at,
  }
}


export const authApi={
    login:(nomeUtilizador:string,senha:string)=>
        djangoFetch<TokensDjango>(DJANGO_ENDPOINTS.auth.login,{
            method:'POST',
            comToken:false,
            body:JSON.stringify({
                username:nomeUtilizador,
                password:senha,
            }),
        }),

        registro:(nomeUtilizador:string,email:string,senha:string)=>
            djangoFetch<TokensDjango>(DJANGO_ENDPOINTS.auth.registro,{
                method:'POST',
                comToken:false,
                body:JSON.stringify({
                    username:nomeUtilizador,
                    email,
                    password:senha,
                }),
            }),

        refreshToken : (refreshToken:string)=>
                djangoFetch<{access:string}>(DJANGO_ENDPOINTS.auth.refresh,{
                    method:'POST',
                    comToken:false,
                    body:JSON.stringify({
                        refresh:refreshToken
                    }),
                }),

}


export const projectosApi = {

  listar: async (): Promise<ResultadoPedido<Projecto[]>> => {
    const r = await djangoFetch<ProjectoDjango[]>(DJANGO_ENDPOINTS.projectos.lista)
    if (!r.dados) return {dados:null,status:r.status,erro:r.erro}
    return { ...r, dados: r.dados.map(djParaProjecto) }
  },

  buscar: async (id: number): Promise<ResultadoPedido<Projecto>> => {
    const r = await djangoFetch<ProjectoDjango>(DJANGO_ENDPOINTS.projectos.detalhe(id))
    if (!r.dados) return {dados:null,status:r.status,erro:r.erro}
    return { ...r, dados: djParaProjecto(r.dados) }
  },

  criar: async (dto: CriarProjectoDTO): Promise<ResultadoPedido<Projecto>> => {
    const r = await djangoFetch<ProjectoDjango>(DJANGO_ENDPOINTS.projectos.lista, {
      method: 'POST',
      body: JSON.stringify({ name: dto.nome, description: dto.descricao }),
    })
    if (!r.dados) return {dados:null,status:r.status,erro:r.erro}
    return { ...r, dados: djParaProjecto(r.dados) }
  },

  actualizar: async (id: number, dto: ActualizarProjectoDTO): Promise<ResultadoPedido<Projecto>> => {
    const r = await djangoFetch<ProjectoDjango>(DJANGO_ENDPOINTS.projectos.detalhe(id), {
      method: 'PATCH',
      body: JSON.stringify({
        ...(dto.nome      && { name:        dto.nome }),
        ...(dto.descricao && { description: dto.descricao }),
      }),
    })
    if (!r.dados) return {dados:null,status:r.status,erro:r.erro}
    return { ...r, dados: djParaProjecto(r.dados) }
  },

  apagar: (id: number) =>
    djangoFetch<void>(DJANGO_ENDPOINTS.projectos.detalhe(id), { method: 'DELETE' }),
}


export const tarefasApi = {

  porProjecto: async (projectoId: number): Promise<ResultadoPedido<Tarefa[]>> => {
  const r = await djangoFetch<TarefaDjango[] | { results: TarefaDjango[] }>(
    DJANGO_ENDPOINTS.tarefas.porProjecto(projectoId)
  )
  if (!r.dados) return { dados: null, status: r.status, erro: r.erro }
  const lista = Array.isArray(r.dados)
    ? r.dados
    : (r.dados as any).results || []

  return { ...r, dados: lista.map(djParaTarefa) }
},
   buscar: async (id: number): Promise<ResultadoPedido<Tarefa>> => {
    const r = await djangoFetch<TarefaDjango>(DJANGO_ENDPOINTS.tarefas.detalhe(id))
    if (!r.dados) return { dados: null, status: r.status, erro: r.erro }
    return { ...r, dados: djParaTarefa(r.dados) }
  },

  criar: async (dto: CriarTarefaDTO): Promise<ResultadoPedido<Tarefa>> => {
    const prioridade = { 'Baixa': 'low', 'Media': 'medium', 'Alta': 'high' } as const
    const estado     = { 'Afazer': 'todo', 'EmProgresso': 'in_progress', 'Feito': 'done' } as const

    const r = await djangoFetch<TarefaDjango>(DJANGO_ENDPOINTS.tarefas.lista, {
      method: 'POST',
      body: JSON.stringify({
        project:     dto.projecto,
        title:       dto.titulo,
        description: dto.descricao     || '',
        due_date:    dto.data_validade  || null,
        priority:    dto.prioridade ? prioridade[dto.prioridade] : 'low',
        status:      dto.estado     ? estado[dto.estado]         : 'todo',
      }),
    })
    if (!r.dados) return{dados:null,status:r.status,erro:r.erro}
    return { ...r, dados: djParaTarefa(r.dados) }
  },

  actualizar: async (id: number, dto: ActualizarTarefaDTO): Promise<ResultadoPedido<Tarefa>> => {
    const prioridade = { 'Baixa': 'low', 'Media': 'medium', 'Alta': 'high' } as const
    const estado     = { 'Afazer': 'todo', 'EmProgresso': 'in_progress', 'Feito': 'done' } as const

    const r = await djangoFetch<TarefaDjango>(DJANGO_ENDPOINTS.tarefas.detalhe(id), {
      method: 'PATCH',
      body: JSON.stringify({
        ...(dto.titulo        && { title:       dto.titulo }),
        ...(dto.descricao     && { description: dto.descricao }),
        ...(dto.data_validade && { due_date:    dto.data_validade }),
        ...(dto.prioridade    && { priority:    prioridade[dto.prioridade] }),
        ...(dto.estado        && { status:      estado[dto.estado] }),
      }),
    })
    if (!r.dados) return {dados:null,status:r.status,erro:r.erro}
    return { ...r, dados: djParaTarefa(r.dados) }
  },

  apagar: (id: number) =>
    djangoFetch<void>(DJANGO_ENDPOINTS.tarefas.detalhe(id), { method: 'DELETE' }),
}
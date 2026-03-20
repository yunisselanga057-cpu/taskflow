export interface Utilizador{
    id:number
    nomeUtilizador:string
    email:string
    criado_em:string
}

export interface Projecto{
    id:number
    donoProjecto:number
    nome:string
    descricao?:string
    estado?:'activo' | 'concluido'
    criado_em:string
    actualizado_em:string
    tarefas?:Tarefa[]
}

export interface Tarefa{
    id:number
    projecto:number
    titulo:string
    descricao?:string
    data_validade?:string
    prioridade:'Baixa' | 'Media' |'Alta'
    estado:'Afazer'|'EmProgresso'|'Feito'
    criado_em:string
    actualizada_em:string
}

export interface CriarProjectoDTO{
    nome:string
    descricao?:string
}
export interface ActualizarProjectoDTO{
    nome?:string
    descricao?:string
}
export interface CriarTarefaDTO{
    projecto:number
    titulo:string
    descricao?:string
    data_validade?:string
    prioridade:Tarefa['prioridade']
    estado?:Tarefa['estado']
}
export interface ActualizarTarefaDTO{
    titulo?:string
    descricao?:string
    data_validade?:string
    prioridade?:Tarefa['prioridade']
    estado?:Tarefa['estado']
}

export interface LoginDTO{
    nomeUtilizador:string
    senha:string
}
export interface RegistroDTO{
    nomeUtilizador:string
    email:string
    senha:string
}
export interface RespostaAutenticacao{
    success:boolean
    message:string
}
export type FiltroProjecto = 'todos' | 'activo'|'concluido'
export type FiltroPrioridade = 'todas' | Tarefa['prioridade']
export type FiltroEstadoTarefa = 'todas'| Tarefa['estado']
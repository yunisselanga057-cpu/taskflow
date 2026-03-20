import { NextResponse } from 'next/server'
import { tarefasApi } from '@/lib/api'

export async function GET(request: Request) {
  const url = new URL(request.url)
  const projectoId = url.searchParams.get('projecto')


  if (!projectoId) {
    return NextResponse.json(
      { erro: 'Id do projecto é obrigatório' },
      { status: 400 }
    
    )
  }

  const { dados, status, erro } = await tarefasApi.buscar(Number(projectoId))

  if (erro) return NextResponse.json({ erro }, { status })
  return NextResponse.json(dados)

}

export async function POST(request: Request) {
  try {
    const corpo = await request.json()

    
    if (!corpo.projecto) {
      return NextResponse.json(
        { erro: 'projecto é obrigatório' },
        { status: 400 }
      )
    }
    if (!corpo.titulo?.trim()) {
      return NextResponse.json(
        { erro: 'título é obrigatório' },
        { status: 400 }
      )
    }

    const { dados, status, erro } = await tarefasApi.criar({
      projecto:      corpo.projecto,     
      titulo:        corpo.titulo.trim(),
      descricao:     corpo.descricao?.trim(),
      prioridade:    corpo.prioridade,
      data_validade: corpo.data_validade || null,
      estado:        corpo.estado,
    })

    if (erro) return NextResponse.json({ erro }, { status })
    return NextResponse.json(dados, { status: 201 })

  } catch {
    return NextResponse.json({ erro: 'Erro interno' }, { status: 500 })
  }
}
import { NextResponse, NextRequest } from 'next/server'
import { tarefasApi } from '@/lib/api'

type Params = { params: { id: string } }

export async function GET(request: NextRequest, { params }: Params) {
  const { dados, status, erro } = await tarefasApi.porProjecto(Number(params.id))
  if (erro) return NextResponse.json({ erro }, { status })
  return NextResponse.json(dados)
}

export async function PATCH(request: NextRequest, { params }: Params) {
  try {
    const corpo = await request.json()
    const { dados, status, erro } = await tarefasApi.actualizar(
      Number(params.id),
      {
        titulo:        corpo.titulo,
        descricao:     corpo.descricao,
        prioridade:    corpo.prioridade,
        estado:        corpo.estado,
        data_validade: corpo.data_validade,
      }
    )
    if (erro) return NextResponse.json({ erro }, { status })
    return NextResponse.json(dados)
  } catch {
    return NextResponse.json({ erro: 'Erro interno' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: Params) {
  const { status, erro } = await tarefasApi.apagar(Number(params.id))
  if (erro) return NextResponse.json({ erro }, { status })
  return new NextResponse(null, { status: 204 })
}
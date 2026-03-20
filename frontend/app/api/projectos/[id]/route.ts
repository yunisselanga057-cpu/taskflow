import { NextResponse,NextRequest } from "next/server";
import { projectosApi } from "@/lib/api";

export async function GET(request:NextRequest,
    {params}:{params:{id:string}}
) {
    const {dados,status,erro} = await projectosApi.listar()

    if(erro) return NextResponse.json(
        {erro},{status}
    
    ) 
    return NextResponse.json(dados)
}

export async function PATCH(
    request:NextRequest,
    {params}:{params:{id:string}}
){
    try{
        const corpo = await request.json()


        const {dados,status,erro} = await projectosApi.actualizar(Number(params.id),{
            nome:corpo.nome,
            descricao:corpo.descricao,
        })
        if(erro) return NextResponse.json({erro},{status})
        return NextResponse.json(dados)
    }
    catch{
        return NextResponse.json({erro:'Erro interno'},{status:500})
    }
}
export async function DELETE(request:Request,{params}:{params:{id:string}}) {
    const {status,erro} =await projectosApi.apagar(Number(params.id))
    if(erro){
        return NextResponse.json({erro},{status})
    }
    return new NextResponse(null,{status:204})
}
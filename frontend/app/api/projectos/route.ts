import { NextResponse } from "next/server";
import { projectosApi } from "@/lib/api";
import { cookies } from "next/headers";
import {COOKIES} from '@/lib/endpoints'

export async function GET(){
   const {dados, status,erro} = await projectosApi.listar()

   if(erro){
    return NextResponse.json(
        {erro},
        {status}
    )   
   }
   return NextResponse.json(dados)
   
}
export async function POST(request:Request) {
    const corpo = await request.json()

    if(!corpo.nome) return NextResponse.json(
        {erro:'Nome obrigatorio'},
        {status:400}
    )

    const {dados,status,erro}=await projectosApi.criar(
        {nome:corpo.nome,descricao:corpo.descricao})

    if(erro) return NextResponse.json({erro},{status})
        
    return NextResponse.json(dados,{status:201})
    
}
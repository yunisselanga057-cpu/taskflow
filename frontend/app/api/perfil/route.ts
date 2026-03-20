import { NextResponse } from "next/server";
import { projectosApi } from "@/lib/api";
import { cookies } from "next/headers";
import { DJANGO_ENDPOINTS,COOKIES } from "@/lib/endpoints";
import { error } from "console";

async function fetchPerfil(opcoes:RequestInit={}){
    const cookieStore = await cookies()
    const token = cookieStore.get(COOKIES.accessToken)
    if(!token) return null

    return fetch(DJANGO_ENDPOINTS.auth.perfil,{
        ...opcoes,
        headers:{
            'Content-Type':'application/json',
            'Authorization':`Bearer ${token.value}`,
            ...(opcoes.headers as Record<string,string> || {}),
        },
    })
}
export async function GET(){
    const resposta = await fetchPerfil()

    if(!resposta) return NextResponse.json(
        {erro:'Nao autenticado'},{status:401}
    )
    const dados = await resposta.json()

    if(!resposta.ok) return NextResponse.json(
        {erro:dados.detail || 'Erro'},
        {status:resposta.status}

    )
    return NextResponse.json(dados)
}
export async function PATCH(request:Request){
    try{
        const corpo = await request.json()
        const resposta = await fetchPerfil({
            method:'PATCH',
            body:JSON.stringify({
                username:corpo.username,
                phone_number:corpo.phone_number,
            }),
        })
        if (!resposta) return NextResponse.json({
            erro:'Nao autenticado'
        },{status:401}
    )
    const dados = await resposta.json()
    if(!resposta.ok) return NextResponse.json({erro:dados.detail || 'Erro'},{status:resposta.status})
    return NextResponse.json(dados)
    }catch{
        return NextResponse.json({erro:'Erro interno'},{status:500})
    }
}
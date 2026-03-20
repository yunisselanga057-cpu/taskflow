import { NextResponse } from "next/server";
import { cookies } from "next/headers";


export async function POST(){
    try{
        const cookieStore = await cookies()

        cookieStore.delete('access_token')
        cookieStore.delete('refresh_token')

        console.log('Cookies apagados...')

        return NextResponse.json({
            success:true,
            message:'Logout realizado com sucesso'
        })
    }catch(erro){
        console.error('Erro ao fazer logout',erro)
        return NextResponse.json({
            erro:'Erro ao fazer logout'
        },{status:500})
    }
}
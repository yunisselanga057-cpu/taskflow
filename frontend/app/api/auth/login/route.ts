import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { authApi } from "@/lib/api";
import { COOKIES } from "@/lib/endpoints";


export async function POST(request:Request) {
    try{
        const corpo = await request.json()
        console.log('Corpo recebido :', )

        const {nomeUtilizador,senha} = corpo
        console.log('Nome de Utilizador : ',nomeUtilizador, '| senha: ',senha)

        if(!nomeUtilizador || !senha){
            return NextResponse.json(
                {erro:'Nome de utilizador e senha sao obrigatórios'},
                {status:400}
            );
        }
        console.log('A chamar authAPI.login...')

        const {dados,status,erro} = await authApi.login(nomeUtilizador,senha)
        console.log('Resultado: ',{dados,status,erro})

        if(erro){
            return NextResponse.json(
                {erro},{status}
            );
        }
        const cookieStore = await cookies()
        cookieStore.set(COOKIES.accessToken,dados!.access,{
            httpOnly:true,
            secure:process.env.NODE_ENV === 'production',
            sameSite:'lax',
            maxAge:60*60,
            path:'/',
        });
        cookieStore.set(COOKIES.refreshToken,dados!.refresh,{
            httpOnly:true,
            secure:process.env.NODE_ENV === 'production',
            sameSite:'lax',
            maxAge:60*60*24*7,
            path:'/'
        });

        return NextResponse.json({
            success:true,
            message:'Login realizado com sucesso',
        });
    }catch{
        return NextResponse.json(
            {erro:'Erro interno. Verifica se Django está a correr.'},
            {status:500}
        );
    }
    
} 
export async function GET(){
    return NextResponse.json({message:'Endpoint de login está ok'})
}
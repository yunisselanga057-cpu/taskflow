import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { authApi } from "@/lib/api";
import {COOKIES} from '@/lib/endpoints'


export async function POST(request:Request){
    try{
        const {nomeUtilizador,email,senha} = await request.json()

        if(!nomeUtilizador || nomeUtilizador.length<=2){
            return NextResponse.json(
                {erro:'Nome de Utilizador deve ter no minimo 3 caracteres'},
                {status:400}
            );
        }
        if(!email.includes('@')){
            return NextResponse.json(
                {erro:'Email deve ter @. ex:seuEmail@email'},
                {status:400}
            );
        }
        if(!senha || senha.length<=6){
            return NextResponse.json(
                {erro:'Senha deve ter pelo menos 6 caracteres'}
            );
        }
        const {dados,status,erro} = await authApi.registro(nomeUtilizador,email,senha)

        if(erro){
            return NextResponse.json({erro},{status})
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
            path:'/',
        });
        return NextResponse.json({
             success:true,
             message:'Login realizado com sucesso',
        }
           
        );
    }catch{
        return NextResponse.json(
            {erro:'Erro Interno.Verifica se o Django está a correr'},
            {status:500}
        );
        
    }
    


}
export async function GET(){
    return NextResponse.json({message:'Endpoint de login está ok'})
}
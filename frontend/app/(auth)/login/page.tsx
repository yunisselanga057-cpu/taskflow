'use client'
import React, { useState} from "react"
import Link from "next/link"
import  { useRouter } from "next/navigation"
import { Card,CardContent,CardDescription,CardFooter,CardTitle,CardHeader } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Alert,AlertDescription } from "@/components/ui/alert"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { NEXT_ENDPOINTS, ROTAS } from "@/lib/endpoints"

export default function LoginPage(){
    const router = useRouter()
    const [dadosFormulario,setDadosFormulario] = useState({
        nomeUtilizador : '',
        senha : ''
    })
    const [erro,setErro]=useState('')
    const [carregar,setCarregar] = useState(false)

    const submissao = async (e:React.FormEvent)=>{
        e.preventDefault(),
        setCarregar(true),
        setErro('')

        try{
            const resposta = await fetch(NEXT_ENDPOINTS.auth.login,{
                method:'POST',
                headers:{
                    'Content-Type':'application/json'},
                body:JSON.stringify(
                    dadosFormulario
                ),
                credentials:'include'
                }
            )
            if(!resposta.ok){
                const dados = await resposta.json()
                throw new Error(dados.erro || 'Login falhou')
            }
            const dados = await resposta.json()
            if(dados.success){
                localStorage.setItem('nomeUtilizador',dadosFormulario.nomeUtilizador)
                router.push(ROTAS.dashboard)
            }
           
            
        }catch(erro:any){
            setErro(erro.message)
        }finally{
            setCarregar(false)
        }
    }
    return(
        <div className="min-h-screen flex items-center
         justify-center bg-gradient-to-br
          from-blue-50 to-indigo-100 px-4">
            <Card className="w-full max-w-md shadow-xl border-0">
                <CardHeader className="space-y-3 pb-6">
                    <div className="flex justify-center mb-2">
                        <div className="bg-blue-600 text-white w-16 rounded-full
                         flex items-center justify-center
                          text-2xl font-bold">TF</div>
                    </div>
                    <h1 className="text-2xl font-bold text-center text-gray-900">
                        Bem vindo ao TaskFlow
                    </h1>
                    <p className="text-center text-gray-600 text-sm">
                        Entre com as suas credenciais para continuar
                    </p>
                </CardHeader>
                <form onSubmit={submissao}>
                    <CardContent className="space-y-4">
                        {erro && (
                             <Alert className="animate-in fade-in-50">
                             
                             <AlertDescription className="text-sm">{erro}</AlertDescription>
                        
                        </Alert>
                        )}
                        <div className="space-y-2">
                            <Label htmlFor="nomeUtilizador" className="text-sm font-medium text-gray-700">
                                Nome de Utilizador
                            </Label>
                            <Input id="nomeUtilizador"
                            type="text"
                            placeholder="Seu Utilizador"
                            value={dadosFormulario.nomeUtilizador}
                            onChange={(e)=>setDadosFormulario({...dadosFormulario,nomeUtilizador:e.target.value})}
                            className="h-11"
                            disabled={carregar}
                            required/>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="senha" className="text-sm font-medium text-gray-700">
                                Senha
                            </Label>
                            <Input id="senha" type="text"
                            placeholder="••••••••"
                            value={dadosFormulario.senha}
                            onChange={(e)=>setDadosFormulario({...dadosFormulario,senha:e.target.value})}
                            disabled={carregar}
                            className="h-11"
                            required/>
                        </div>
                       
                    </CardContent>
                    <CardFooter className="flex flex-col gap-4 pt-2">
                        <Button 
                            type="submit" 
                            className="w-full h-11 text-base font-medium"
                            disabled={carregar}
                        >
                            {carregar ? (
                                <div className="flex items-center gap-2">
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                    Entrando...
                                </div>
                            ) : (
                                'Entrar'
                            )}
                        </Button>
            
                        <div className="relative">
                            <div className="absolute inset-0 flex items-center">
                                <span className="w-full border-t"></span>
                            </div>
                            <div className="relative flex justify-center text-xs uppercase">
                                <span className="bg-white px-2 text-gray-500">
                                    Novo no TaskFlow?
                                </span>
                            </div>
                        </div>
            
                        <Link href="/registro" className="w-full">
                            <Button 
                                type="button"
                                variant="outline" 
                                className="w-full h-11 text-base font-medium"
                                disabled={carregar}
                            >
                                Criar uma conta
                            </Button>
                        </Link>
                    </CardFooter>
                </form>
            </Card>
        </div>
    )
}
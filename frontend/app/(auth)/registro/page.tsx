'use client'
import { FormEvent, useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card,CardContent,CardDescription,CardHeader,CardFooter,CardTitle } from "@/components/ui/card"
import { useRouter } from "next/navigation"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert,AlertDescription } from "@/components/ui/alert"
import { NEXT_ENDPOINTS } from "@/lib/endpoints"

export default function PaginaRegistro(){
    const router = useRouter()
    const [dadosFormulario,setDadosFormulario] = useState(
        {nomeUtilizador:'',
            email:'',
            telefone:'',
            senha:'',
            confirmarSenha:''
        }
    )
    const [erro,setErro] = useState('')
    const [carregar,setCarregar] = useState(false)
    
    const validarSenhas = ():boolean =>{
        if(dadosFormulario.senha !== dadosFormulario.confirmarSenha){
            setErro('As senhas nao coincidem')
            return false
        }
        if(dadosFormulario.senha.length<6){
            setErro('A senha deve ter pelo menos 6 caracteres')
            return false
        }
        return true
    }
    const submissao = async (e:FormEvent) =>{
        e.preventDefault()
        setErro('')

        if(!validarSenhas()){
            return
        }
        setCarregar(true)
        try{
            console.log('Enviando dados para o registro...')

            const resposta = await fetch(NEXT_ENDPOINTS.auth.registro,{
                method:'POST',
                headers:{
                    'Content-Type':'application/json'
                },
                body:JSON.stringify({
                    username:dadosFormulario.nomeUtilizador,
                    email : dadosFormulario.email,
                    password :dadosFormulario.senha,
                    phone_number:dadosFormulario.telefone || null,
                }),
                credentials:'include'
            })
            console.log('Resposta recebida:',resposta.status)

            if(!resposta.ok){
                const dados = await resposta.json()
                throw new Error(dados.erro || 'Erro ao criar conta')
            }
            const dados = await resposta.json()
            console.log('Conta criada: ',dados)

            router.push('/dashboard')
        }catch(erro:any){
            console.log('Erro ao fazer o registro',erro)
            setErro(erro.message)

        }finally{
            setCarregar(false)
        }
    } 
    return (
        <div className="min-h-screen flex items-center justify-center
         bg-gradient-to-br from-blue-50 to-indigo-100 px-4 py-8">
            <Card className="w-full max-w-md shadow-xl border-0">
                <CardHeader className="space-y-3 pb-6">
                    <div className="flex justify-center mb-2">
                        <div className="bg-blue-600 text-white w-16 h-16 rounded-full flex 
                        items-center justify-center text-2xl font-bold">TF</div>
                    </div>
                    <h1 className="text-2xl font-bold text-center text-gray-900">Criar Conta</h1>
                    <p className="text-center text-gray-600 text-sm">
                        Preencha os dados para começar a usar o Taskflow
                    </p>
                </CardHeader>
                <form onSubmit={submissao}>
                    <CardContent className="space-y-4">
                        {erro && (
                            <Alert variant='destructive' className="animate-in fade-in-50">
                                <AlertDescription className="text-sm">{erro}</AlertDescription>
                            </Alert>

                        )}
                        <div className=" space-y-2">
                            <Label htmlFor="nomeUtilizador" className="text-sm font-medium text-gray-700">
                                Nome de Utilizador
                            </Label>
                            <Input id="nomeUtilizador" type="text"
                            placeholder="Seu Utilizador"
                            value={dadosFormulario.nomeUtilizador}
                            onChange={(e)=>setDadosFormulario({...dadosFormulario,nomeUtilizador:e.target.value})}
                            className="h-11"
                            disabled={carregar}
                            required
                            />
                            <p className="text-xs text-gray-500">Minimo 3 caracteres</p>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <input type="email" id="email"
                            placeholder="seu@email.com"
                            value={dadosFormulario.email}
                            onChange={(e)=>setDadosFormulario({...dadosFormulario,email:e.target.value})}
                            disabled={carregar}
                            className="h-11 w-full pl-1.5"
                            required />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="telefone">
                                Telefone
                                <span className="text-gray-400 text-xs ml-1">(opcional)</span>
                            </Label>
                            <input type="tel"id="telefone"
                            placeholder="+258 84 000 0000" 
                            value={dadosFormulario.telefone}
                            onChange={e=>setDadosFormulario({...dadosFormulario,telefone:e.target.value})}
                            disabled={carregar}
                            className="h-11"/>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="senha">Senha</Label>
                            <input type="password" id="senha"
                            placeholder="••••••••" 
                            value={dadosFormulario.senha}
                            onChange={(e)=>setDadosFormulario({...dadosFormulario,senha:e.target.value})}
                            className="h-11"
                            disabled={carregar}
                            required
                           />
                           <p className="text-xs text-gray-500">Minimo de 6 caracteres</p>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="confirmarSenha">Confirme Senha</Label>
                            <Input id="confirmarSenha" type="password"
                            placeholder="••••••••" className="h-11"
                            value={dadosFormulario.confirmarSenha}
                            onChange={(e)=>setDadosFormulario({...dadosFormulario,confirmarSenha:e.target.value})}
                            disabled={carregar}
                            required/>
                        </div>
                    </CardContent>
                    <CardFooter className="flex flex-col gap-4 pt-2">
                        <Button type="submit" className="w-full h-11 text-base f
                        ont-medium" disabled={carregar}>
                            {carregar ? (
                                <div className="flex items-center gap-2">
                                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                    Criando conta...
                                </div>

                            ):(
                                'Criar conta'
                            )}
                        </Button>
                        <div className="relative">
                            <div className="absolute inset-0 flex items-center">
                                <span className="w-full border-t"></span>
                            </div>
                            <div className="relative flex justify-center text-xs uppercase">
                                <span className="bg-white px-2 text-gray-500" >Já tem conta?</span>
                            </div>
                        </div>
                        <Link href="/login" className="w-full">
                            <Button type="button" variant="outline" className="w-full h-11 font-medium" disabled={carregar}>
                                Fazer Login
                            </Button>
                        </Link>

                    </CardFooter>
                </form>
            </Card>
         </div>
    )

}
'use client'

import { useState,useEffect, act } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card,CardContent,CardHeader,CardTitle,CardDescription} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { NEXT_ENDPOINTS,ROTAS } from "@/lib/endpoints"
import { Check,User,Lock } from "lucide-react"
import { set } from "zod"
import { fa } from "zod/locales"

export default function PaginaDefinicoes(){
    const router=useRouter()
    const [perfil,setPerfil]= useState({
        username:'',
        email:'',
        phone_number:'',
    })
    const [carregarPerfil,setCarregarPerfil] = useState(true)
    const [salvandoPerfil,setSalvandoPerfil]= useState(false)
    const [sucessoPerfil,setSucessoPerfil] = useState(false)
    const [erroPerfil,setErroPerfil] = useState('')
    const [senhaActual,setSenhaActual]= useState('')
    const [novaSenha,setNovaSenha] = useState('')
    const [confirmarSenha,setConfirmarSenha]=useState('')
    const [salvandoSenha,setSalvandoSenha] = useState(false)
    const [sucessoSenha,setSucessoSenha] = useState(false)
    const [erroSenha,setErroSenha] = useState('')

    useEffect(()=>{
        let activo = true

        const buscar = async ()=>{
            try{
                const resposta = await fetch(NEXT_ENDPOINTS.perfil,{credentials:'include'})
                
                if(resposta.status===401){
                    router.push(ROTAS.login);return
                }
                if(!resposta.ok)return

                const dados = await resposta.json()
                if(activo)setPerfil({
                    username : dados.username || '',
                    email: dados.email || '',
                    phone_number: dados.phone_number || '',
                })
            }catch(e){
                console.error(e)
            }finally{
                if(activo) setCarregarPerfil(false)
            }
            
        }
        buscar()
        return ()=>{activo=false}

    },[])
    const guardarPerfil = async (e:React.FormEvent)=>{
        e.preventDefault()
        if(!perfil.username.trim()){
            setErroPerfil('Nome de utilizador obrigatório')
            return
        }
        try{
            setSalvandoPerfil(true)
            setErroPerfil('')
            setSucessoPerfil(false)

            const resp = await fetch(NEXT_ENDPOINTS.perfil,{
                method:'PATCH',
                headers:{'Content-Type':'application/json'},
                credentials:'include',
                body:JSON.stringify({
                    username:perfil.username.trim(),
                    phone_number:perfil.phone_number.trim() || null,
                }),
            })
            const dados = await resp.json()
            if(!resp.ok){setErroPerfil(dados.erro || 'Erro ao guardar');return}

            localStorage.setItem('nomeUtilizador',dados.username)
            setSucessoPerfil(true)
            setTimeout(()=>setSucessoPerfil(false),3000)
            
        }catch{
            setErroPerfil('Erro de ligaçao')

        }finally{
            setSalvandoPerfil(false)
        }
    }
    const alterarSenha = async (e:React.FormEvent)=>{
        e.preventDefault()
        setErroSenha('')

        if(novaSenha.length<6){
            setErroSenha('A senha deve ter pelo menos 6 caracteres') 
            return
        }
        if(novaSenha!==confirmarSenha){
            setErroSenha('As senhas nao coincidem')
            return
        }
        try{
            setSalvandoSenha(true)
            const resp = await fetch(NEXT_ENDPOINTS.perfil,{
                method:'PATCH',
                headers:{'Content-Type':'application/json'},
                credentials:'include',
                body:JSON.stringify({
                    password:novaSenha
                }),
            })
            if(!resp.ok){
                const dados = await resp.json()
                setErroSenha(dados.erro || 'Erro ao alterear senha')
                return
            }
            setSucessoSenha(true)
            setSenhaActual('')
            setNovaSenha('')
            setConfirmarSenha('')
            setTimeout(()=>setSucessoSenha(false),3000)
        }catch{
            setErroSenha('Erro de ligaçao')
        }finally{
            setSalvandoSenha(false)
        }
    }
    if(carregarPerfil){
        return(
            <div className="flex-1 flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8
                border-b-2 border-gray-900 dark:border-white"> </div>
            </div>
        )
    }
    return(
        <>
        <header className="h-16 w-full shrink-0 bg-white dark:bg-gray-950
        border-b border-gray-200 dark:border-gray-800 px-8 flex items-center">
            <div>
                <h1 className="text-base font-semibold text-gray-900 dark:text-white">
                    Definições</h1>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                        Gere o seu perfil e preferencias</p>
            </div>
        </header>
        <main className="flex-1 overflow-auto p-8 flex-col gap-6 max-w-2xl">
                 <Card className="bg-white dark:bg-gray-900
                         border-gray-200 dark:border-gray-800">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-gray-100 dark:bg-gray-800
                              flex items-center justify-center shrink-0">
                <User className="h-4 w-4 text-gray-500 dark:text-gray-400" />
              </div>
              <div>
                <CardTitle className="text-sm font-semibold
                                      text-gray-900 dark:text-white">
                  Perfil
                </CardTitle>
                <CardDescription className="text-xs">
                  Actualiza os teus dados pessoais
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={guardarPerfil} className="flex flex-col gap-4">

              <div className="flex flex-col gap-1.5">
                <Label className="text-xs font-medium
                                  text-gray-700 dark:text-gray-300">
                  Nome de utilizador
                </Label>
                <Input
                  value={perfil.username}
                  onChange={e => setPerfil({ ...perfil, username: e.target.value })}
                  placeholder="O teu nome de utilizador"
                  disabled={salvandoPerfil}
                  className="h-9 text-sm"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label className="text-xs font-medium
                                  text-gray-700 dark:text-gray-300">
                  Email
                  <span className="text-gray-400 ml-1 font-normal">(não editável)</span>
                </Label>
                <Input
                  value={perfil.email}
                  disabled
                  // disabled — email não se muda por segurança
                  className="h-9 text-sm bg-gray-50 dark:bg-gray-800
                             text-gray-500 dark:text-gray-500"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label className="text-xs font-medium
                                  text-gray-700 dark:text-gray-300">
                  Telefone
                  <span className="text-gray-400 ml-1 font-normal">(opcional)</span>
                </Label>
                <Input
                  type="tel"
                  value={perfil.phone_number}
                  onChange={e => setPerfil({ ...perfil, phone_number: e.target.value })}
                  placeholder="+258 84 000 0000"
                  disabled={salvandoPerfil}
                  className="h-9 text-sm"
                />
                <p className="text-xs text-gray-400 dark:text-gray-600">
                  Usado para notificações SMS quando uma tarefa é concluída
                </p>
              </div>

              {erroPerfil && (
                <p className="text-xs text-red-500">{erroPerfil}</p>
              )}

              {sucessoPerfil && (
                <div className="flex items-center gap-2 text-xs
                                text-green-600 dark:text-green-400">
                  <Check className="h-3.5 w-3.5" />
                  <span>Perfil actualizado com sucesso</span>
                </div>
              )}

              <div className="flex justify-end pt-1">
                <Button type="submit" size="sm" disabled={salvandoPerfil}>
                  {salvandoPerfil ? 'A guardar...' : 'Guardar alterações'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
        <Card className="bg-white dark:bg-gray-900
                         border-gray-200 dark:border-gray-800">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-gray-100 dark:bg-gray-800
                              flex items-center justify-center shrink-0">
                <Lock className="h-4 w-4 text-gray-500 dark:text-gray-400" />
              </div>
              <div>
                <CardTitle className="text-sm font-semibold
                                      text-gray-900 dark:text-white">
                  Segurança
                </CardTitle>
                <CardDescription className="text-xs">
                  Altera a tua senha
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={alterarSenha} className="flex flex-col gap-4">

              <div className="flex flex-col gap-1.5">
                <Label className="text-xs font-medium
                                  text-gray-700 dark:text-gray-300">
                  Nova senha
                </Label>
                <Input
                  type="password"
                  value={novaSenha}
                  onChange={e => setNovaSenha(e.target.value)}
                  placeholder="••••••••"
                  disabled={salvandoSenha}
                  className="h-9 text-sm"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label className="text-xs font-medium
                                  text-gray-700 dark:text-gray-300">
                  Confirmar nova senha
                </Label>
                <Input
                  type="password"
                  value={confirmarSenha}
                  onChange={e => setConfirmarSenha(e.target.value)}
                  placeholder="••••••••"
                  disabled={salvandoSenha}
                  className="h-9 text-sm"
                />
              </div>

              {erroSenha && (
                <p className="text-xs text-red-500">{erroSenha}</p>
              )}

              {sucessoSenha && (
                <div className="flex items-center gap-2 text-xs
                                text-green-600 dark:text-green-400">
                  <Check className="h-3.5 w-3.5" />
                  <span>Senha alterada com sucesso</span>
                </div>
              )}

              <div className="flex justify-end pt-1">
                <Button type="submit" size="sm"
                  disabled={salvandoSenha || !novaSenha || !confirmarSenha}>
                  {salvandoSenha ? 'A alterar...' : 'Alterar senha'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
            </main>
        </>
    )
}
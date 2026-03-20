'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useTheme } from 'next-themes'
import { Separator } from '@/components/ui/separator'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { LayoutDashboard, FolderOpen, CheckSquare, Settings, Sun, Moon, ChevronLeft, ChevronRight } from 'lucide-react'
import { useEffect, useState } from 'react'

const itensNavegacao = [
  { href: '/dashboard', icone: <LayoutDashboard className="h-5 w-5" />, label: 'Dashboard'  },
  { href: '/projectos', icone: <FolderOpen      className="h-5 w-5" />, label: 'Projectos'  },
  { href: '/tarefas',   icone: <CheckSquare     className="h-5 w-5" />, label: 'Tarefas'    },
  { href: '/settings',  icone: <Settings        className="h-5 w-5" />, label: 'Definições' },
]

interface SidebarProps {
  onToggle?: (aberta: boolean) => void
}

export function Sidebar({ onToggle }: SidebarProps) {
  const pathname = usePathname()
  const { theme, setTheme } = useTheme()
  const [aberta, setAberta] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => setMounted(true), [])

  const toggleSidebar = () => {
    const novo = !aberta
    setAberta(novo)
    onToggle?.(novo)
  }

  const toggleTema = () => setTheme(theme === 'dark' ? 'light' : 'dark')

  const iconeTemaSidebar = !mounted
    ? <Moon className="h-5 w-5" />
    : theme === 'dark'
    ? <Sun  className="h-5 w-5" />
    : <Moon className="h-5 w-5" />

  const labelTema = !mounted ? 'Tema' : theme === 'dark' ? 'Modo claro' : 'Modo escuro'

  return (
    <TooltipProvider delayDuration={0}>
      <aside className={`
        fixed left-0 top-0 h-full z-20 flex flex-col
        bg-white dark:bg-gray-950
        border-r border-gray-200 dark:border-gray-800
        transition-all duration-300
        ${aberta ? 'w-52' : 'w-16'}
      `}>


        <div className={`h-16 flex items-center shrink-0 px-3
                         border-b border-gray-200 dark:border-gray-800
                         ${aberta ? 'justify-between' : 'justify-center'}`}>
          {aberta ? (
            <>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-gray-900 dark:bg-white rounded-lg
                                flex items-center justify-center shrink-0">
                  <span className="text-white dark:text-gray-900 font-bold text-xs">TF</span>
                </div>
                <span className="font-semibold text-sm text-gray-900 dark:text-white">
                  TaskFlow
                </span>
              </div>
              
              <button
                onClick={toggleSidebar}
                className="w-7 h-7 rounded-md flex items-center justify-center
                           text-gray-400 hover:text-gray-900 dark:hover:text-white
                           hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            </>
          ) : (
        
            <div className="w-8 h-8 bg-gray-900 dark:bg-white rounded-lg
                            flex items-center justify-center">
              <span className="text-white dark:text-gray-900 font-bold text-xs">TF</span>
            </div>
          )}
        </div>


        <nav className="flex-1 flex flex-col gap-1 p-2 overflow-hidden">
          {itensNavegacao.map((item) => {
            const activo = pathname === item.href
            const classeBase = `
              flex items-center rounded-lg transition-colors duration-150
              ${activo
                ? 'bg-gray-900 text-white dark:bg-gray-700 dark:text-white'
                : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white'
              }
            `

            return aberta ? (
              <Link key={item.href} href={item.href}
                className={`${classeBase} gap-3 px-3 py-2 text-sm`}>
                {item.icone}
                <span className="whitespace-nowrap">{item.label}</span>
              </Link>
            ) : (
              <Tooltip key={item.href}>
                <TooltipTrigger asChild>
                  <Link href={item.href}
                    className={`${classeBase} w-10 h-10 justify-center mx-auto`}>
                    {item.icone}
                  </Link>
                </TooltipTrigger>
                <TooltipContent side="right"><p>{item.label}</p></TooltipContent>
              </Tooltip>
            )
          })}
        </nav>

        <div className="p-2 flex flex-col gap-1
                        border-t border-gray-200 dark:border-gray-800">

          {aberta ? (
            <button onClick={toggleTema}
              className="flex items-center gap-3 px-3 py-2 rounded-lg
                         text-sm text-gray-500 dark:text-gray-400
                         hover:bg-gray-100 dark:hover:bg-gray-800
                         hover:text-gray-900 dark:hover:text-white
                         transition-colors w-full">
              {iconeTemaSidebar}
              <span>{labelTema}</span>
            </button>
          ) : (
            <Tooltip>
              <TooltipTrigger asChild>
                <button onClick={toggleTema}
                  className="w-10 h-10 rounded-lg flex items-center justify-center
                             mx-auto text-gray-500 dark:text-gray-400
                             hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                  {iconeTemaSidebar}
                </button>
              </TooltipTrigger>
              <TooltipContent side="right"><p>{labelTema}</p></TooltipContent>
            </Tooltip>
          )}

          {!aberta && (
            <Tooltip>
              <TooltipTrigger asChild>
                <button onClick={toggleSidebar}
                  className="w-10 h-10 rounded-lg flex items-center justify-center
                             mx-auto text-gray-500 dark:text-gray-400
                             hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                  <ChevronRight className="h-4 w-4" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="right"><p>Expandir</p></TooltipContent>
            </Tooltip>
          )}
        </div>
      </aside>
    </TooltipProvider>
  )
}
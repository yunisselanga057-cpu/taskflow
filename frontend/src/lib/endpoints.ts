export const DJANGO_URL = process.env.DJANGO_API_URL || 'http://localhost:8000/api'

export const DJANGO_ENDPOINTS = {
  auth: {
    login:`${DJANGO_URL}/token/`,
    refresh:`${DJANGO_URL}/token/refresh/`,
    registro:`${DJANGO_URL}/register/`,
    perfil : `${DJANGO_URL}/perfil/`
  },
  projectos: {
    lista:   `${DJANGO_URL}/projects/`,
    detalhe: (id: number) => `${DJANGO_URL}/projects/${id}/`,
  },
  tarefas: {
    lista:       `${DJANGO_URL}/tasks/`,
    detalhe:     (id: number) => `${DJANGO_URL}/tasks/${id}/`,
    porProjecto: (id: number) => `${DJANGO_URL}/tasks/?project=${id}`,
    
  },
} as const

export const COOKIES = {
  accessToken:'access_token',
  refreshToken:'refresh_token',
} as const

export const NEXT_ENDPOINTS = {
  auth: {
    login:'/api/auth/login',
    registro:'/api/auth/registro',
    logout:'/api/auth/logout',
  },
  projectos:'/api/projectos', 
  tarefas:'/api/tarefas',
  perfil:'/api/perfil',
} as const

export const ROTAS = {
  login:'/login',
  registro:'/registro',
  dashboard:'/dashboard',
  projectos:'/projectos',
  projectoDetalhe:(id: number) => `/projectos/${id}`,
  tarefas:'/tarefas',
} as const
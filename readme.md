\# TaskFlow



Aplicação fullstack de gestão de tarefas e projectos.



\## Stack



\- \*\*Backend\*\*: Django + Django REST Framework + PostgreSQL

\- \*\*Frontend\*\*: Next.js 16 + Tailwind CSS + shadcn/ui

\- \*\*Auth\*\*: JWT (SimpleJWT)

\- \*\*Infra\*\*: Docker + Docker Compose



\## Funcionalidades



\- Autenticação (registo, login, logout)

\- Gestão de projectos (criar, editar, apagar, filtrar)

\- Gestão de tarefas (criar, editar, apagar, mudar estado e prioridade)

\- Notificações SMS quando uma tarefa é concluída

\- Dark mode

\- Interface responsiva



\## Correr com Docker



\### Pré-requisitos

\- Docker Desktop instalado e a correr



\### Passos



1\. Clona o repositório

```bash

git clone https://github.com/o-teu-usuario/taskflow.git

cd taskflow

```



2\. Cria o ficheiro `.env` na raiz (ver `.env.example`)



3\. Arranca os serviços

```bash

docker compose up --build

```



4\. Em outro terminal, corre as migrações

```bash

docker compose exec backend python manage.py migrate

docker compose exec backend python manage.py createsuperuser

```



5\. Acede à aplicação em `http://localhost:3000`



\## Correr localmente (sem Docker)



\### Backend

```bash

cd backend

python -m venv .venv

.venv\\Scripts\\activate

pip install -r requirements.txt

python manage.py migrate

python manage.py runserver

```



\### Frontend

```bash

cd frontend

npm install

npm run dev

```



\## Variáveis de ambiente



Cria um ficheiro `.env` baseado no `.env.example`:

```bash

\# PostgreSQL

POSTGRES\_DB=taskflow

POSTGRES\_USER=

POSTGRES\_PASSWORD=



\# Django

DEBUG=True

SECRET\_KEY=

ALLOWED\_HOSTS=localhost,127.0.0.1



\# SMS Gateway

SMS\_GATEWAY\_URL=

SMS\_GATEWAY\_KEY=

SMS\_PROVEDOR\_ID=

SMS\_REMETENTE=

```



\## Estrutura do projecto

```

taskflow-projecto/

├── docker-compose.yml

├── .env

├── backend/

│   ├── Dockerfile

│   ├── manage.py

│   ├── requirements.txt

│   ├── taskflow/

│   │   └── settings.py

│   └── apps/

│       ├── projects/

│       ├── tasks/

│       └── users/

└── frontend/

&#x20;   ├── Dockerfile

&#x20;   ├── package.json

&#x20;   └── app/


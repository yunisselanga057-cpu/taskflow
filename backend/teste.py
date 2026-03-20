from apps.users.models import User
from apps.projects.models import Project
from apps.tasks.models import Task

user = User.objects.create_user (
	username = 'Joao',
	email = 'joao@email.com',
	password = 'Joao123'
)
print(user)

project = Project.objects.create (
	owner = user,
	name = 'Taskflow',
	desciption = 'Sistema de gestao de Tarefas'
)
print(project)

task = Task.objects.create(
	project = project,
	title = 'Configurar Django',
	description = 'Criar models e migrations',
	priority = 'Alta',
	status = 'feito'
)
print(task)

print(user.projects.all())
print(project.tasks.all())
print(task.project.owner)

exit()
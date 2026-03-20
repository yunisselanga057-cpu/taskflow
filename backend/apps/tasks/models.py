from django.db import models

class Task(models.Model):
    class Priority(models.TextChoices):
        low = 'low', 'Low',
        medium ='medium','Medium',
        high = 'high', 'High'
    class Status(models.TextChoices):
        toDo = 'todo', 'ToDo',
        in_progress= 'doing','Doing',
        done = 'done','Done'

    project = models.ForeignKey(
        'projects.Project',
        on_delete = models.CASCADE,
        related_name='task'
    )
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    due_date= models.DateField(null=True,blank=True)
    priority =models.CharField(
        max_length=10,
        choices=Priority.choices,
        default=Priority.medium
    )
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.toDo
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    class Meta:
        db_table = 'tasks'
        verbose_name='Tarefa'
        verbose_name_plural = 'Tarefas'
        ordering = ['-created_at']
    def __str__(self):
        return self.title




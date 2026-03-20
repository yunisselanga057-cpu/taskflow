from django.db import models
from django.conf import settings

class Project (models.Model):
    class Status(models.TextChoices):
        activo = 'activo','Activo'
        concluido = 'concluido','Concluido'
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, 
    related_name="projects",verbose_name='Dono_Projecto')
    name = models.CharField(max_length=255,verbose_name='Nome_Projecto')
    description = models.TextField(blank=True,verbose_name='Descriçao')
    status = models.CharField(
        max_length = 20,
        choices = Status.choices,
        default = Status.activo
    )
    created_at = models.DateTimeField(auto_now_add=True,verbose_name='Criado_em')
    updated_at=models.DateTimeField(auto_now=True,verbose_name='Actualizado_em')

    class Meta:
        db_table = 'projects'
        verbose_name = 'Projecto'
        verbose_name_plural = 'Projectos'
        ordering = ['-created_at']

    def __str__(self):
        return self.name

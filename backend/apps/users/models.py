from django.contrib.auth.models import AbstractUser
from django.db import models

class User(AbstractUser):
    created_at = models.DateTimeField(auto_now_add=True)
    email = models.EmailField('Email',unique=True)
    phone_number = models.CharField(
        max_length =20,
        blank=True,
        null=True,
        verbose_name='Número de telefone'
    )
    class Meta:
        db_table = 'users'
        verbose_name = 'Usuário'
        verbose_name_plural = 'Usuários'
    def __str__(self):
        return self.username
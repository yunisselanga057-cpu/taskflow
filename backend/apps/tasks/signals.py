
from django.db.models.signals import pre_save, post_save
from django.dispatch import receiver
from .models import Task
from .sms import enviar_sms

@receiver(pre_save, sender=Task)
def guardar_estado_anterior(sender, instance, **kwargs):
    if instance.pk:
        try:
            instance._estado_anterior = Task.objects.get(pk=instance.pk).status
            
        except Task.DoesNotExist:
            instance._estado_anterior = None
    else:
        instance._estado_anterior = None

@receiver(post_save, sender=Task)
def notificar_tarefa_concluida(sender, instance, created, **kwargs):

    if created:
        return

    estado_anterior = getattr(instance, '_estado_anterior', None)
    print(f'Estado anterior: {estado_anterior}')
    print(f'Estado actual: {instance.status}')
    print(f'Telefone: {instance.project.owner.phone_number}')
    
    if estado_anterior != 'done' and instance.status == 'done':
    
        try:
            telefone = instance.project.owner.phone_number
            print(f'Telefone: {telefone}')
            
            if telefone:
                enviar_sms(
                    telefone=telefone,
                    mensagem=f'Tarefa "{instance.title}" foi marcada como concluída!'
                )
            else:
                pass
        except Exception as e:
            import logging
            logging.getLogger(__name__).error(f'Erro ao enviar SMS: {e}')
            
            
from django.apps import AppConfig


class UsersConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'apps.users'
class TasksConfig(AppConfig):
    name = 'apps.tasks'

    def ready(self):
        import apps.tasks.signals

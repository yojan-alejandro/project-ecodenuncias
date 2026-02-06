from django.apps import AppConfig

class AppecodenunciasConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'appEcoDenuncias'

    def ready(self):
        import appEcoDenuncias.signals

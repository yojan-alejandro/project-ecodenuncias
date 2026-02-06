from django.db.models.signals import post_save, pre_save
from django.dispatch import receiver
from django.utils import timezone
from .models import *

# Cuando se asigna un requerimiento a un funcionario
@receiver(post_save, sender=AsignarRequerimientos)
def actualizar_estado_asignacion(sender, instance, created, **kwargs):
    if created:
        req = instance.requerimiento
        req.estado = 'Asignada'
        req.save(update_fields=['estado'])

# Cuando se crea un seguimiento por un funcionario
@receiver(post_save, sender=Seguimientos)
def actualizar_estado_seguimiento(sender, instance, created, **kwargs):
    if created:
        req = instance.requerimiento
        req.estado = 'En Proceso'
        req.save(update_fields=['estado'])

# Cuando el funcionario termina y envía al jefe
@receiver(post_save, sender=AsignarRequerimientos)
def actualizar_estado_asignacion_contestada(sender, instance, **kwargs):
    if instance.estado_asignacion == 'Contestada':
        requerimiento = instance.requerimiento
        requerimiento.estado = 'Respondida'
        requerimiento.save(update_fields=['estado'])

# Despues de ser contestada el requerimiento
@receiver(post_save, sender=Respuestas)
def cerrar_requerimiento(sender, instance, created, **kwargs):
    if created and instance.requerimiento:
        requerimiento = instance.requerimiento
        requerimiento.estado = 'Cerrada'
        requerimiento.save(update_fields=['estado'])
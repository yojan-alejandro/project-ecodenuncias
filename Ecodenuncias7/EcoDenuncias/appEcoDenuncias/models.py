import uuid
from django.db import models
from django.contrib.auth.models import AbstractUser , Group
from django.core.exceptions import ValidationError
from django.utils.translation import gettext_lazy as _

# Roles definidos
TIPO_ROL = [
    ('usuario', 'Usuario'),
    ('admin', 'Administrador'),
    ('funcionario', 'Funcionario'),
    ('jefe_dependencia', 'Jefe de Dependencia'),
    ('anonimo','Anonimo') #new
]

# Territoriales definidas
NOMBRE_TERRITORIAL = [
    ('Territorial Centro', 'Territorial Centro'),
    ('Territorial Norte', 'Territorial Norte'),
    ('Territorial Páramo de Oriente', 'Territorial Páramo de Oriente'),
    ('Territorial Macizo Colombiano', 'Territorial Macizo Colombiano'),
    ('Territorial Pátia', 'Territorial Pátia'),
    ('Territorial Pacífico', 'Territorial Pacífico'),
    ('Territorial Piamonte', 'Territorial Piamonte'),
]

# Municipios definidos
NOMBRE_MUNICIPIO = [
    ('El Tambo','El Tambo'),('Morales','Morales'),('Cajibío','Cajibío'),
    ('Piendamó','Piendamó'),('Popayán','Popayán'),('Timbío','Timbío'),
    ('Puracé','Puracé'),('Sotará','Sotará'),('Puerto Tejada','Puerto Tejada'),
    ('Miranda','Miranda'),('Padilla','Padilla'),('Villarica','Villarica'),
    ('Guachené','Guachené'),('Corinto','Corinto'),('Buenos Aires','Buenos Aires'),
    ('Caloto','Caloto'),('Santander de Quilichao','Santander de Quilichao'),
    ('Suárez','Suárez'),('Caldono','Caldono'),('Jambaló','Jambaló'),
    ('Páez','Páez'),('Inzá','Inzá'),('Totoró','Totoró'),('Silvia','Silvia'),
    ('Toribío','Toribío'),('Rosas','Rosas'),('La Sierra','La Sierra'),
    ('La Vega','La Vega'),('Almaguer','Almaguer'),('San Sebastián','San Sebastián'),
    ('Santa Rosa','Santa Rosa'),('Argelia','Argelia'),('Balboa','Balboa'),
    ('Sucre','Sucre'),('Patía','Patía'),('Bolívar','Bolívar'),
    ('Mercaderes','Mercaderes'),('Florencia','Florencia'),
    ('López de Micay','López de Micay'),('Timbiquí','Timbiquí'),
    ('Guapi','Guapi'),('Piamonte','Piamonte'),
]

ESTADO_USUARIO_ROL = [
    ('Activo', 'Activo'),
    ('Inactivo', 'Inactivo'),
]

TIPO_REQUERIMIENTO = [
    ('Denuncia', 'Denuncia'),
    ('Solicitud', 'Solicitud'),
]

ESTADO_REQUERIMIENTO = [
    ('Registrada', 'Registrada'),  # Usuario la crea y le llega a la dependencia   
    ('Asignada', 'Asignada'),  # Jefe se la asigna a un funcionario de su dependencia
    ('En Proceso','En Proceso'), # funcionario esta incluyendo el seguimiento, actas y respueta
    ('Respondida', 'Respondida'),  # funcionario envia la respueta 
    ('Cerrada', 'Cerrada'), # Fin del ciclo archivada
]

ESTADO_ASIGNACION = [
        ('Pendiente','Pendiente'), # Cuando le llega el funcionario
        ('Contestada','Contestada'), # Cuando se la envia al jefe para que solo la revise 
    ]

# Dependencias por definirse
NOMBRE_DEPENDENCIA = [
    ('Recursos Naturales Renovables', 'Recursos Naturales Renovables'),
    ('Protección de Recursos Hidricos','Protección de Recursos Hidricos'),
    ('Control y Vigilancia Ambiental', 'Control y Vigilancia Ambiental'),
]

NOMBRE_DENUNCIA = [
    # Recursos naturales renovables
    ('Deforestación', 'Deforestación'),
    ('Contaminación', 'Contaminación'),
    ('Minería ilegal', 'Minería ilegal'),
    ('Otros Delitos', 'Otros Delitos'),
    ('Tala ilegal', 'Tala ilegal'), 
    
    # Protecion de fuentes hidricas
    ('Contaminación de fuentes de agua', 'Contaminación de agua'),
    ('Desvio ilegal de causes','Desvio ilegal de causes'),
    ('Apropiacion ilicita de aguas', 'Apropiacion ilicita de aguas'),
    ('Pesca ilegal','Pesca ilegal'),
    
    # Control y vigilancia ambiental
    ('Caza furtiva','Caza furtiva'), 
    ('Tráfico de Especies', 'Tráfico de Especies'),
    ('Introducion de especies invasoras','Introducion de especies invasoras'),#new
    ('Emisiones atmosfericas toxicas','Emisiones atmosfericas toxicas'),
    ('Contaminacion por ruido','Contaminacion por ruido'),
    ('Gestion inadecuda de residuos','Gestion inadecuda de residuos'),     
]

NOMBRE_SOLICITUD = [
    # Recursos naturales renovables
    ('Solicitud de Aprovechamiento forestal','Solicitud de Aprovechamiento forestal'),
    ('Salvoconducto de Movilizacion de Madera','Salvoconducto de Movilizacion de Madera'),
    ('Registro de Plantaciones Forestales','Registro de Plantaciones Forestales'),
    ('Solicitud de Quema controlada','Solicitud de Quema controlada'),
    
    # Protecion de fuentes hidricas
    ('Consecion de Aguas','Consecion de Aguas'),
    ('Permisos de Vertimiento','Permisos de Vertimiento'),
    ('Ocupacion de Cauces','Ocupacion de Cauces'),
    
    # Control y vigilancia ambiental
    ('Permiso de Emision Atmosferica','Permiso de Emision Atmosferica'),
    ('Certificacion de Niveles de Ruido','Certificacion de Niveles de Ruido'),
]

TIPOS_MULTIMEDIA = [ 
    ('Video', 'Video'),
    ('Imagen', 'Imagen'),
    ('Archivo', 'Archivo'),
]


# usuarios
class Usuarios(AbstractUser):
    username = models.CharField(max_length=150, unique=True) #
    email = models.EmailField(max_length=200, unique=True) #
    identificacion = models.CharField(max_length=12, unique=True)
    telefono = models.CharField(max_length=15, unique=True)
    roles = models.ManyToManyField('Roles', through='UsuarioRoles', related_name='usuarios') 
    
    def has_role(self, required_role):
        return self.roles.filter(nombre_rol=required_role).exists()
    
    def __str__(self):
        return f"{self.first_name} {self.last_name}"
    
# roles
class Roles(models.Model):
    nombre_rol = models.CharField(max_length=30, choices=TIPO_ROL)
    # grupo = models.OneToOneField(
    #     Group, on_delete=models.SET_NULL, null=True, blank=True,
    #     related_name='rol_asociado', help_text='Grupo asociado a rol'
    # )
    
    def save(self, *args, **kwargs):
        super().save(*args, **kwargs)
        if not self.grupo:
            group, _ = Group.objects.get_or_create(name=f"rol_{self.nombre_rol}")
            self.grupo = group
            super(Roles, self).save(update_fields=['grupo'])
    
    def __str__(self):
        return self.nombre_rol

# usuarios con roles
class UsuarioRoles(models.Model):
    usuario = models.ForeignKey(Usuarios, on_delete=models.CASCADE)
    rol = models.ForeignKey(Roles, on_delete=models.CASCADE)
    estado = models.CharField(max_length=15, choices=ESTADO_USUARIO_ROL, default='Activo')

    def __str__(self):
        return f"{self.usuario.first_name} {self.usuario.last_name}  - con rol: {self.rol.nombre_rol}"

# territorial
class Territoriales(models.Model):
    nombre_territorial = models.CharField(max_length=100, choices=NOMBRE_TERRITORIAL)

    def __str__(self):
        return self.nombre_territorial

# dependencias
# Validadores para campos JSONField - Denuncias y Solicitudes
def validar_tipos_denuncia(value):
    """Valida que sea una lista y que cada elemento esté en NOMBRE_DENUNCIA"""
    if value is None:
        return  

    if not isinstance(value, list):
        raise ValidationError(_("Los tipos de denuncia deben ser una lista."))

    tipos_validos = [choice[0] for choice in NOMBRE_DENUNCIA]
    for tipo in value:
        if tipo not in tipos_validos:
            raise ValidationError(
                _(f"'{tipo}' no es un tipo de denuncia válido. "
                    f"Opciones válidas: {', '.join(tipos_validos)}")
            )

def validar_tipos_solicitud(value):
    """Valida que sea una lista y que cada elemento esté en NOMBRE_SOLICITUD"""
    if value is None:
        return

    if not isinstance(value, list):
        raise ValidationError(_("Los tipos de solicitud deben ser una lista."))

    tipos_validos = [choice[0] for choice in NOMBRE_SOLICITUD]
    for tipo in value:
        if tipo not in tipos_validos:
            raise ValidationError(
                _(f"'{tipo}' no es un tipo de solicitud válido. "
                    f"Opciones válidas: {', '.join(tipos_validos)}")
            )

class Dependencias(models.Model):
    nombre_dependencia = models.CharField(max_length=100, choices=NOMBRE_DEPENDENCIA)
    descripcion_dependencia = models.TextField(null=True, blank=True)
    tipos_denuncia = models.JSONField(
        default=list,
        blank=True,
        null=True,
        validators=[validar_tipos_denuncia],
        help_text="Lista de tipos de denuncia que maneja esta dependencia"
    )
    tipos_solicitud = models.JSONField(
        default=list,
        blank=True,
        null=True,
        validators=[validar_tipos_solicitud],
        help_text="Lista de tipos de solicitud que maneja esta dependencia"
    )
    territorial = models.ForeignKey(Territoriales, on_delete=models.CASCADE)

    def __str__(self):
        return f"{self.nombre_dependencia} - {self.territorial}"

    def get_tipos_denuncia_display(self):
        if not self.tipos_denuncia:
            return "Ninguno"
        tipos = [dict(NOMBRE_DENUNCIA).get(tipo, tipo) for tipo in self.tipos_denuncia]
        return ", ".join(tipos)

    def get_tipos_solicitud_display(self):
        if not self.tipos_solicitud:
            return "Ninguno"
        tipos = [dict(NOMBRE_SOLICITUD).get(tipo, tipo) for tipo in self.tipos_solicitud]
        return ", ".join(tipos)
    
# Requerimientos
class Requerimientos(models.Model):
    usuario = models.ForeignKey(Usuarios, on_delete=models.CASCADE, null=True,blank=True)
    tipo_requerimiento = models.CharField(max_length=50, choices=TIPO_REQUERIMIENTO)
    estado = models.CharField(max_length=20, choices=ESTADO_REQUERIMIENTO, default='Pendiente')
    radicado = models.CharField(max_length=36, unique=True, editable=False)
    dependencia = models.ForeignKey(Dependencias, on_delete=models.SET_NULL, null=True, blank=True, related_name='requerimientos')

    def save(self, *args, **kwargs):
        if not self.radicado:
            codigo = str(uuid.uuid4())[:8].upper()  
            
            if self.tipo_requerimiento == 'Denuncia':
                prefijo = 'D'
            elif self.tipo_requerimiento == 'Solicitud':
                prefijo = 'S'
        
            self.radicado = f"{prefijo}-{codigo}"
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.tipo_requerimiento} - {self.radicado}"
    
# municipios 
class Municipios(models.Model):
    nombre_municipio = models.CharField(max_length=100, choices=NOMBRE_MUNICIPIO)
    territorial = models.ForeignKey(Territoriales, on_delete=models.CASCADE)

    def __str__(self):
        return self.nombre_municipio

# denuncias
class Denuncias(models.Model):
    requerimiento = models.OneToOneField(Requerimientos, on_delete=models.CASCADE, related_name='denuncia')
    nombre_denuncia = models.CharField(max_length=100, choices=NOMBRE_DENUNCIA)
    descripcion_denuncia = models.TextField(null=True, blank=True)
    fecha_creacion = models.DateTimeField(auto_now_add=True)
    municipio = models.ForeignKey(Municipios, on_delete=models.CASCADE)

    def _str_(self):
        return f"{self.nombre_denuncia} - con el radicado: {self.requerimiento.radicado}"

    def save(self, *args, **kwargs):
        # 1. Buscar la dependencia que maneja este tipo de denuncia
        if not self.requerimiento.dependencia:
            from .models import Dependencias
            # Buscamos la dependencia donde el nombre_denuncia esté dentro de su JSONField
            dependencia_objetivo = Dependencias.objects.filter(
                tipos_denuncia__contains=[self.nombre_denuncia]
            ).first()
            
            if dependencia_objetivo:
                self.requerimiento.dependencia = dependencia_objetivo
                self.requerimiento.estado = 'Registrada' # Aseguramos el estado
                self.requerimiento.save()
        
        super().save(*args, **kwargs)
    
# solicitudees
class Solicitudes(models.Model):
    requerimiento = models.OneToOneField(Requerimientos, on_delete=models.CASCADE, related_name='solicitud')
    nombre_solicitud = models.CharField(max_length=100, choices=NOMBRE_SOLICITUD)
    descripcion_solicitud = models.TextField(null=True, blank=True)
    fecha_creacion = models.DateTimeField(auto_now_add=True)
    municipio = models.ForeignKey(Municipios, on_delete=models.CASCADE)

    def __str__(self):
        return f"{self.nombre_solicitud} - con el radicado: {self.requerimiento.radicado}"

    def save(self, *args, **kwargs):
        # 1. Buscar la dependencia que maneja este tipo de solicitud
        if not self.requerimiento.dependencia:
            from .models import Dependencias
            dependencia_objetivo = Dependencias.objects.filter(
                tipos_solicitud__contains=[self.nombre_solicitud]
            ).first()
            
            if dependencia_objetivo:
                self.requerimiento.dependencia = dependencia_objetivo
                self.requerimiento.estado = 'Registrada'
                self.requerimiento.save()
        
        super().save(*args, **kwargs)  
      
# funcionarios
class Funcionarios(models.Model):
    usuario = models.ForeignKey(Usuarios, on_delete=models.CASCADE, null=True, blank=True)
    dependencia = models.ForeignKey(Dependencias, on_delete=models.CASCADE)

    def __str__(self):
        return f"{self.usuario.username} - es funcionario de: {self.dependencia.nombre_dependencia}"

# jefe-dependencias
class JefeDependencias(models.Model):
    usuario = models.ForeignKey(Usuarios, on_delete=models.CASCADE,null=True, blank=True)
    dependencia = models.ForeignKey(Dependencias, on_delete=models.CASCADE)

    def __str__(self):
        return f"{self.usuario.username} - es jefe de: {self.dependencia.nombre_dependencia}"

# admins
class Administradores(models.Model):
    usuario = models.OneToOneField(Usuarios, on_delete=models.CASCADE, null=True, blank=True, related_name='administrador')

    def __str__(self):
        return f"{self.usuario.username} - es administrador del sistema"
    
# asignar-requerimiento
class AsignarRequerimientos(models.Model):
    requerimiento = models.ForeignKey(Requerimientos, on_delete=models.CASCADE, related_name='asignaciones') 
    jefe_dependencia = models.ForeignKey(JefeDependencias, on_delete=models.CASCADE, related_name='asignaciones_hechas') #<- Asigna
    funcionario = models.ForeignKey(Funcionarios, on_delete=models.CASCADE, related_name='asignaciones_recibidas', null=True, blank=True) #<- Asignado
    tiempo_limite = models.DateTimeField(null=True, blank=True) 
    estado_asignacion = models.CharField(max_length=15, choices=ESTADO_ASIGNACION, default='Pendiente') #new
    fecha_asignacion = models.DateTimeField(auto_now_add=True,) 
    
    def clean(self):
        """
        Validaciones de coherencia de dependencia
        """
        # El requerimiento debe tener dependencia
        if not self.requerimiento.dependencia:
            raise ValidationError(
                "El requerimiento no tiene una dependencia asignada."
            )

        # El jefe debe pertenecer a la misma dependencia
        if self.jefe_dependencia.dependencia != self.requerimiento.dependencia:
            raise ValidationError(
                "El jefe no pertenece a la dependencia del requerimiento."
            )

        # Si hay funcionario, debe ser de la misma dependencia
        if self.funcionario:
            if self.funcionario.dependencia != self.requerimiento.dependencia:
                raise ValidationError(
                    "El funcionario no pertenece a la dependencia del requerimiento."
                )

    def save(self, *args, **kwargs):
        self.full_clean()  
        super().save(*args, **kwargs)

    def _str_(self):
        funcionario_nombre = (
            self.funcionario.usuario.username
            if self.funcionario else "Sin asignar"
        )
        return (
            f"Asignación {self.id} | "
            f"{self.requerimiento.radicado} → {funcionario_nombre}"
        )

# seguimientos
class Seguimientos(models.Model):
    requerimiento = models.ForeignKey(Requerimientos, on_delete=models.CASCADE)
    funcionario = models.ForeignKey(Funcionarios, on_delete=models.CASCADE)
    fecha_actualizacion = models.DateTimeField(auto_now_add=True)
    descripcion_actualizacion = models.TextField(null=True, blank=True)
    archivo_actas = models.FileField(upload_to='actas/', null=True, blank=True)  #new
    es_entrega_final = models.BooleanField(default=False) # 

    def __str__(self):
        return f"Seguimiento de {self.requerimiento.radicado}"

# respuesta
class Respuestas(models.Model):
    requerimiento = models.OneToOneField(Requerimientos, on_delete=models.CASCADE, related_name='respuesta_final',null=True, blank=True)
    funcionario = models.ForeignKey(Funcionarios, on_delete=models.CASCADE,null=True, blank=True) #new
    seguimiento_requerimiento = models.ForeignKey(Seguimientos, on_delete=models.SET_NULL, null=True, blank=True, related_name='respuestas') 
    fecha_respuesta = models.DateTimeField(auto_now_add=True)
    archivo_respuesta = models.FileField(upload_to='respuestas/', null=True, blank=True) 
    
    def __str__(self):
        return f"Respuesta del radicado: {self.requerimiento.radicado} por el funcionario {self.funcionario}"

class Multimedias(models.Model):
    solicitud = models.ForeignKey(Solicitudes, on_delete=models.CASCADE, related_name='multimedias', null=True, blank=True)
    denuncia = models.ForeignKey(Denuncias, on_delete=models.CASCADE, related_name='multimedias')
    tipo_multimedia = models.CharField(max_length=20, choices=TIPOS_MULTIMEDIA)
    nombre_archivo = models.FileField(upload_to='denuncias_multimedias/') #solo denuncias
    latitud = models.FloatField(null=True, blank=True)
    longitud = models.FloatField(null=True, blank=True)

    def clean(self):
        if not self.denuncia and not self.solicitud:
            raise ValidationError(
                "La multimedia debe pertenecer a una denuncia o a una solicitud."
            )

        if self.denuncia and self.solicitud:
            raise ValidationError(
                "La multimedia no puede pertenecer a una denuncia y a una solicitud al mismo tiempo."
            )

    def __str__(self):
        
        if self.denuncia:
            return f"{self.tipo_multimedia} - Denuncia {self.denuncia.requerimiento.radicado}"
        return f"{self.tipo_multimedia} - Solicitud {self.solicitud.requerimiento.radicado}"
    
# Pendiente de investigar para integrar
NOMBRE_NOTIFICACION = [
    ('Asignada','Asignada'),
    ('Vencida','Vencida'), 
    ('Por Vencer','Por Vencer'),
    ('Exentecion Tiempo','Exentecion Tiempo'),
    ('Cerrada','Cerrada'),
]
    
class Notificaciones(models.Model):
    nombre_notificacion = models.CharField(max_length=100, choices=NOMBRE_NOTIFICACION)
    fecha_llegada = models.DateField(auto_now_add=True,null=True, blank=True)
    funcionarios = models.ForeignKey(Funcionarios, on_delete=models.CASCADE,null=True, blank=True)
    jefe_dependencia = models.ForeignKey(JefeDependencias, on_delete=models.CASCADE,null=True, blank=True)
    administrador = models.ForeignKey(Administradores, on_delete=models.CASCADE,null=True, blank=True)
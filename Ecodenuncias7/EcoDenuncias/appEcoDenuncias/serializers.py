from rest_framework import serializers
from .models import *

class UsuariosSerializer(serializers.ModelSerializer):
    class Meta:
        model = Usuarios
        fields = ['username', 'first_name', 'last_name', 'identificacion', 'email', 'telefono','is_active']
        extra_kwargs = {
            'password': {'write_only': True}
        }
        
    def create(self, validated_data):
        usuario = Usuarios(**validated_data)
        usuario.save()
        return usuario

# Perfil
class PerfilUsuarioSerializer(serializers.ModelSerializer):
    roles = serializers.SerializerMethodField()
    dependencia = serializers.SerializerMethodField()
    tipo_usuario = serializers.SerializerMethodField()

    class Meta:
        model = Usuarios
        fields = [
            "id",
            "username",
            "email",
            "identificacion",
            "telefono",
            "roles",
            "tipo_usuario",
            "dependencia",
        ]

    def get_roles(self, obj):
        return list(
            obj.roles.filter(usuarioroles__estado="Activo")
            .values_list("nombre_rol", flat=True)
        )

    # Probar que funcione o eliminar
    # Valido solo para:
    def get_tipo_usuario(self, obj):
        if Funcionarios.objects.filter(usuario=obj).exists():
            return "Funcionario"
        if JefeDependencias.objects.filter(usuario=obj).exists():
            return "Jefe de Dependencia"
        return "Usuario"

    def get_dependencia(self, obj):
        funcionario = Funcionarios.objects.filter(usuario=obj).first()
        if funcionario:
            return funcionario.dependencia.nombre_dependencia

        jefe = JefeDependencias.objects.filter(usuario=obj).first()
        if jefe:
            return jefe.dependencia.nombre_dependencia

        return None
        
class RolesSerializer(serializers.ModelSerializer):
    class Meta:
        model = Roles
        fields = '__all__'

class UsuarioRolesSerializer(serializers.ModelSerializer):
    usuario = serializers.PrimaryKeyRelatedField(queryset=Usuarios.objects.all())
    rol = serializers.PrimaryKeyRelatedField(queryset=Roles.objects.all())
    usuario_username = serializers.CharField(source='usuario.username', read_only=True)
    rol_nombre = serializers.CharField(source='rol.nombre_rol', read_only=True)
    
    class Meta:
        model = UsuarioRoles
        fields = '__all__'

class TerritorialesSerializer(serializers.ModelSerializer):
    class Meta:
        model = Territoriales
        fields = '__all__'

class MunicipiosSerializer(serializers.ModelSerializer):
    territorial = serializers.PrimaryKeyRelatedField(queryset=Territoriales.objects.all())
    territorial_nombre = serializers.CharField(source='territorial.nombre_territorial', read_only=True)

    class Meta:
        model = Municipios
        fields = '__all__'
    
class DependenciasSerializer(serializers.ModelSerializer):
    territorial = serializers.PrimaryKeyRelatedField(queryset=Territoriales.objects.all())
    territorial_nombre = serializers.CharField(source='territorial.nombre_territorial', read_only=True)

    tipos_denuncia_display = serializers.SerializerMethodField()
    tipos_solicitud_display = serializers.SerializerMethodField()

    def get_tipos_denuncia_display(self, obj):
        return obj.get_tipos_denuncia_display()

    def get_tipos_solicitud_display(self, obj):
        return obj.get_tipos_solicitud_display()

    class Meta:
        model = Dependencias
        fields = '__all__'

class FuncionariosSerializer(serializers.ModelSerializer):
    usuario = serializers.PrimaryKeyRelatedField(queryset=Usuarios.objects.all())
    dependencia = serializers.PrimaryKeyRelatedField(queryset=Dependencias.objects.all())
    usuario_username = serializers.CharField(source='usuario.username', read_only=True)
    dependencia_nombre = serializers.CharField(source='dependencia.nombre_dependencia', read_only=True)

    class Meta:
        model = Funcionarios
        fields = '__all__'
    
class JefeDependenciasSerializer(serializers.ModelSerializer)    :
    usuario = serializers.PrimaryKeyRelatedField(queryset=Usuarios.objects.all())
    dependencia = serializers.PrimaryKeyRelatedField(queryset=Dependencias.objects.all())
    usuario_username = serializers.CharField(source='usuario.username', read_only=True)
    dependencia_nombre = serializers.CharField(source='dependencia.nombre_dependencia', read_only=True)

    class Meta:
        model = Funcionarios
        fields = '__all__'

# new
class AdministradoresSerializer(serializers.ModelSerializer):
    usuario = serializers.PrimaryKeyRelatedField(queryset=Usuarios.objects.all())
    usuario_username = serializers.CharField(source='usuario.username', read_only=True)

    class Meta:
        model = Administradores
        fields = '__all__'

class RequerimientosSerializer(serializers.ModelSerializer):
    usuario = serializers.PrimaryKeyRelatedField(queryset=Usuarios.objects.all())
    usuario_nombre = serializers.CharField(source='usuario.get_full_name', read_only=True)

    class Meta:
        model = Requerimientos
        fields = '__all__'
class SeguimientosSerializer(serializers.ModelSerializer):
    requerimiento = serializers.PrimaryKeyRelatedField(queryset=Requerimientos.objects.all())
    funcionario = serializers.PrimaryKeyRelatedField(queryset=Funcionarios.objects.all())
    descripcion = serializers.CharField(source='descripcion_actualizacion') #new
    # archivo_actas= serializers.Field(required=False,allow_null=True) #new
    radicado = serializers.CharField(source='requerimiento.radicado', read_only=True)

    class Meta:
        model = Seguimientos
        fields = '__all__'
    
    def create(self, validated_data):
        seguimiento = super().create(validated_data)
        requerimiento = seguimiento.requerimiento
        if requerimiento.estado != 'En Proceso':
            requerimiento.estado = 'En Proceso'
            requerimiento.save(update_fields=['estado'])
            
        return super().create(validated_data)

class RespuestasSerializer(serializers.ModelSerializer):
    requerimiento = serializers.PrimaryKeyRelatedField(queryset=Requerimientos.objects.all())
    seguimiento_requerimiento = serializers.PrimaryKeyRelatedField(queryset=Seguimientos.objects.all(), allow_null=True, required=False)
    funcionario = serializers.PrimaryKeyRelatedField(queryset=Funcionarios.objects.all())
    # archivo_respuesta = serializers.FileField(required=False,allow_null=True)
    radicado = serializers.CharField(source='requerimiento.radicado', read_only=True)

    class Meta:
        model = Respuestas
        fields = '__all__'
        
    def validate(self, data):
        requerimiento = data.get('requerimiento')

        if Respuestas.objects.filter(requerimiento=requerimiento).exists():
            raise serializers.ValidationError(
                "Este requerimiento ya tiene respuesta"
            )

        if not Seguimientos.objects.filter(requerimiento=requerimiento).exists():
            raise serializers.ValidationError(
                "No se puede responder sin seguimiento previo"
            )

        return data

    def create(self, validated_data):
        respuesta = super().create(validated_data)

        requerimiento = respuesta.requerimiento
        requerimiento.estado = 'Respondida'
        requerimiento.save(update_fields=['estado'])
    
        return respuesta
    
class AsignarRequerimientosSerializer(serializers.ModelSerializer):
    requerimiento = serializers.PrimaryKeyRelatedField(queryset=Requerimientos.objects.all())
    funcionario = serializers.PrimaryKeyRelatedField(queryset=Funcionarios.objects.all())
    jefe_dependencia = serializers.PrimaryKeyRelatedField(queryset=JefeDependencias.objects.all())
    radicado = serializers.CharField(source='requerimiento.radicado', read_only=True)

    tiene_seguimiento = serializers.SerializerMethodField()
    tiene_respuesta = serializers.SerializerMethodField()
    
    class Meta:
        model = AsignarRequerimientos
        fields = '__all__'
        
    def get_tiene_seguimiento(self, obj):
        return obj.requerimiento.seguimientos_set.exists()

    def get_tiene_respuesta(self, obj):
        return hasattr(obj.requerimiento, 'respuesta_final')
        
class DenunciasSerializer(serializers.ModelSerializer):
    requerimiento = serializers.PrimaryKeyRelatedField(queryset=Requerimientos.objects.all())
    municipio = serializers.PrimaryKeyRelatedField(queryset=Municipios.objects.all())
    municipio_nombre = serializers.CharField(source='municipio.nombre_municipio', read_only=True)
    radicado = serializers.CharField(source='requerimiento.radicado', read_only=True)
    estado = serializers.CharField(source='requerimiento.estado', read_only=True)
    
    class Meta:
        model = Denuncias
        fields = '__all__'

class SolicitudesSerializer(serializers.ModelSerializer):
    requerimiento = serializers.PrimaryKeyRelatedField(queryset=Requerimientos.objects.all())
    municipio = serializers.PrimaryKeyRelatedField(queryset=Municipios.objects.all())
    municipio_nombre = serializers.CharField(source='municipio.nombre_municipio', read_only=True)
    radicado = serializers.CharField(source='requerimiento.radicado', read_only=True)
    estado = serializers.CharField(source='requerimiento.estado', read_only=True)

    class Meta:
        model = Solicitudes
        fields = '__all__'

class MultimediasSerializer(serializers.ModelSerializer):
    # requerimiento = serializers.PrimaryKeyRelatedField(queryset=Requerimientos.objects.all())
    denuncia = serializers.PrimaryKeyRelatedField(queryset=Denuncias.objects.all(), required=False, allow_null=True)
    # solicitud = serializers.PrimaryKeyRelatedField(queryset=Solicitudes.objects.all(), required=False, allow_null=True) #new
    # url = serializers.SerializerMethodField()

    # class Meta:
    #     model = Multimedias
    #     fields = '__all__'
        
    # def get_url(self, obj):
    #     request = self.context.get('request')
    #     if obj.nombre_archivo:
    #         return request.build_absolute_uri(obj.nombre_archivo.url)
    #     return None
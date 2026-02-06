from rest_framework import generics
from rest_framework.generics import ListAPIView #new
from .serializers import *
from .models import *
from rest_framework.response import Response
from rest_framework.permissions import AllowAny,IsAuthenticated
from rest_framework import status
from .views import *
import threading
from .permissions import *
from rest_framework.status import HTTP_200_OK

class UsuariosList(generics.ListCreateAPIView):
    queryset = Usuarios.objects.all()
    serializer_class = UsuariosSerializer
    permission_classes = [AllowAny]

    def create(self, request, *args, **kwargs):
        data = request.data.copy()

        if "email" not in data or not data["email"]:
            return Response(
                {"mensaje": "El campo 'email' es obligatorio."},
                status=status.HTTP_400_BAD_REQUEST
            )

        data["username"] = data["email"]
        
        # new
        # if "password" not in data:
        #     data["password"] = "Tmp_123456"
        
        serializer = self.get_serializer(data=data)

        if serializer.is_valid():
            self.perform_create(serializer)
            usuario = serializer.instance

            passwordGenerado = generar_password()
            usuario.set_password(passwordGenerado)
            usuario.save()

            asunto = "¡Bienvenido/a al Aplicativo de Eco_Denuncias!"
            mensajeCorreo = f"""
            Cordial saludo Usuario <b>{usuario.first_name} {usuario.last_name}</b>,<br><br>
            ¡Le damos la más cordial bienvenida! <br>
            Su cuenta para el aplicativo de denuncias ambientales ha sido creada exitosamente.<br><br>
            <b>Usuario (Email):</b> {usuario.email}<br>
            <b>Contraseña:</b> {passwordGenerado}<br><br>
            
            !Recuerde cambiar su contraseña si lo desea!
            
            Puede acceder al aplicativo en: 
            <a href="https://www.Eco_Denuncias.com/es/mobile-app/">https://www.Eco_Denuncias.com/es/mobile-app/</a><br><br>
            Si necesita asistencia técnica, escriba a: <b>ecoddenuncias25@gmail.com</b> o llame al <b>320-111-1111</b>.
            """

            thread = threading.Thread(
                target=enviarCorreo,
                args=(asunto, mensajeCorreo, [usuario.email], None)
            )
            thread.start()

            return Response(
                {
                    "mensaje": "Usuario creado correctamente. Se envió la contraseña al correo.",
                    "data": serializer.data
                },
                status=status.HTTP_201_CREATED
            )

        return Response(
            {
                "mensaje": "Error al guardar el usuario",
                "errores": serializer.errors
            },
            status=status.HTTP_400_BAD_REQUEST
        )
        
class UsuariosDetail(generics.RetrieveUpdateDestroyAPIView):
    queryset = Usuarios.objects.all()
    serializer_class = UsuariosSerializer
    # permission_classes = [IsAdmin] 
    permission_classes = [AllowAny]

class ProfileView(APIView):
    permission_classes = [IsAuthenticated]  

    def get(self, request):
        user = request.user

        # Verificar que funcione o sino eliminarlo
        # Obtener roles activos
        roles = []
        if hasattr(user, 'roles'):
            roles = list(user.roles.filter(
                usuarioroles__estado='Activo'
            ).values_list('nombre_rol', flat=True))

        data = {
            'id': user.id,
            'username': user.username,
            'email': user.email,
            'first_name': user.first_name or '',
            'last_name': user.last_name or '',
            'identificacion': getattr(user, 'identificacion', ''),
            'telefono': getattr(user, 'telefono', ''),
            'is_active': user.is_active,
            'roles': roles
        }

        return Response(data, status=HTTP_200_OK)

class RolesList(generics.ListCreateAPIView):
    queryset = Roles.objects.all()
    serializer_class = RolesSerializer
    # permission_classes = [IsAdmin] 
    permission_classes = [AllowAny]

class RolesDetail(generics.RetrieveUpdateDestroyAPIView):
    queryset = Roles.objects.all()
    serializer_class = RolesSerializer
    # permission_classes = [IsAdmin] 
    permission_classes = [AllowAny]

class AssignRoleView(generics.CreateAPIView):
    serializer_class = UsuarioRolesSerializer
    # permission_classes = [IsAdmin]
    permission_classes = [AllowAny]

    def perform_create(self, serializer):
        serializer.save(estado='Activo')
    
class UsuarioRolesList(generics.ListCreateAPIView):
    queryset = UsuarioRoles.objects.all()
    serializer_class = UsuarioRolesSerializer
    # permission_classes = [IsAdmin] 
    permission_classes = [AllowAny]

class UsuarioRolesDetail(generics.RetrieveUpdateDestroyAPIView):
    queryset = UsuarioRoles.objects.all()
    serializer_class = UsuarioRolesSerializer
    # permission_classes = [IsAdmin] 
    permission_classes = [AllowAny]

class TerritorialesList(generics.ListCreateAPIView):
    queryset = Territoriales.objects.all()
    serializer_class = TerritorialesSerializer
    # permission_classes = [IsAdmin] 
    permission_classes = [AllowAny]

class TerritorialesDetail(generics.RetrieveUpdateDestroyAPIView):
    queryset = Territoriales.objects.all()
    serializer_class = TerritorialesSerializer
    # permission_classes = [IsAdmin] 
    permission_classes = [AllowAny]

class MunicipiosList(generics.ListCreateAPIView):
    queryset = Municipios.objects.all()
    serializer_class = MunicipiosSerializer
    # permission_classes = [IsAdmin] 
    permission_classes = [AllowAny]

class MunicipiosDetail(generics.RetrieveUpdateDestroyAPIView):
    queryset = Municipios.objects.all()
    serializer_class = MunicipiosSerializer
    # permission_classes = [IsAdmin] 
    permission_classes = [AllowAny]

class DependenciasList(generics.ListCreateAPIView):
    queryset = Dependencias.objects.all()
    serializer_class = DependenciasSerializer
    # permission_classes = [IsAdmin] 
    permission_classes = [AllowAny]

class DependenciasDetail(generics.RetrieveUpdateDestroyAPIView):
    queryset = Dependencias.objects.all()
    serializer_class = DependenciasSerializer
    # permission_classes = [IsAdmin] 
    permission_classes = [AllowAny]

# Verificar que sirve sino eliminar
class StaffListView(generics.ListAPIView):
    """Lista funcionarios y jefes activos"""
    serializer_class = UsuariosSerializer
    # permission_classes = [IsFuncionarioOJefe]
    permission_classes = [AllowAny]

    def get_queryset(self):
        return Usuarios.objects.filter(
            usuarioroles__rol__nombre_rol__in=['funcionario', 'jefe_dependencia'],
            usuarioroles__estado='Activo'
        ).distinct()

class JefeDependenciasList(generics.ListAPIView):
    queryset = JefeDependencias.objects.all()
    serializer_class = JefeDependenciasSerializer
    # permission_classes = [IsAdmin] 
    permission_classes = [AllowAny]

class JefeDependenciasDetail(generics.ListAPIView):
    queryset = Funcionarios.objects.all()
    serializer_class = JefeDependenciasSerializer
    # permission_classes = [IsAdmin] 
    permission_classes = [AllowAny]

class FuncionariosList(generics.ListCreateAPIView):
    queryset = Funcionarios.objects.all()
    serializer_class = FuncionariosSerializer
    # permission_classes = [IsAdmin] 
    permission_classes = [AllowAny]
    
class FuncionariosDetail(generics.RetrieveUpdateDestroyAPIView):
    queryset = Funcionarios.objects.all()
    serializer_class = FuncionariosSerializer
    # permission_classes = [IsAdmin] 
    permission_classes = [AllowAny]

# new
class FuncionariosMyDependencia(ListAPIView):
    serializer_class = FuncionariosSerializer
    permission_classes= [IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        
        if JefeDependencias.objects.filter(usuario=user).exists():
            dependencia = JefeDependencias.objects.get(usuario=user).dependencia
        elif Funcionarios.objects.filter(usuario=user).exists():
            dependencia = Funcionarios.objects.get(usuario=user).dependencia
        else:
            return Funcionarios.objects.none()
        
        return Funcionarios.objects.filter(dependencia=dependencia)

# new
class AdministradoresList(generics.ListCreateAPIView):
    queryset = Administradores.objects.all()
    serializer_class = AdministradoresSerializer
    # permission_classes = [IsAdmin] 
    permission_classes = [AllowAny]

class RequerimientosList(generics.ListCreateAPIView):
    queryset = Requerimientos.objects.all()
    serializer_class = RequerimientosSerializer
    # permission_classes = [IsAdmin,IsJefeDependencia] 
    permission_classes = [AllowAny]
    
class RequerimientosDetail(generics.RetrieveUpdateDestroyAPIView):
    queryset = Requerimientos.objects.all()
    serializer_class = RequerimientosSerializer
    # permission_classes = [IsAdmin,IsJefeDependencia] 
    permission_classes = [AllowAny]
    
# new
class RequerimietentosMyDependencia(ListAPIView):
    serializer_class = RequerimientosSerializer
    permission_classes= [IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        
        if Funcionarios.objects.filter(usuario=user).exists():
            dependencia = Funcionarios.objects.get(usuario=user).dependencia
        elif JefeDependencias.objects.filter(usuario=user).exists():
            dependencia = JefeDependencias.objects.get(usuario=user).dependencia
        else:
            return Requerimientos.objects.none()
        
        return Requerimientos.objects.filter(dependencia=dependencia)

class AsignarRequerimientosList(generics.ListCreateAPIView):
    queryset = AsignarRequerimientos.objects.all()
    serializer_class = AsignarRequerimientosSerializer
    # permission_classes = [IsAdmin]
    permission_classes = [AllowAny]

class AsignarRequerimientosDetail(generics.RetrieveUpdateDestroyAPIView):
    queryset = AsignarRequerimientos.objects.all()
    serializer_class = AsignarRequerimientosSerializer
    # permission_classes = [IsAdmin]
    permission_classes = [AllowAny]

#new
class MisAsignacionesList(ListAPIView):
    serializer_class = AsignarRequerimientosSerializer
    permission_classes= [IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        
        if Funcionarios.objects.filter(usuario=user).exists():
            funcionario = Funcionarios.objects.get(usuario=user)
        else:
            return AsignarRequerimientos.objects.none()
        
        return AsignarRequerimientos.objects.filter(funcionario=funcionario)

# new
class MisAsignacionesDetail(generics.RetrieveAPIView):
    queryset = AsignarRequerimientos.objects.all()
    serializer_class = AsignarRequerimientosSerializer
    permission_classes= [IsAuthenticated]
    
# new
class MisAsignacionesDetail(generics.RetrieveAPIView):
    queryset = AsignarRequerimientos.objects.all()
    serializer_class = AsignarRequerimientosSerializer
    permission_classes= [IsAuthenticated]
    
class AsignacionesMyDependencia(ListAPIView):
    serializer_class = AsignarRequerimientosSerializer
    permission_classes= [IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        
        if JefeDependencias.objects.filter(usuario=user).exists():
            dependencia = JefeDependencias.objects.get(usuario=user).dependencia
        elif Funcionarios.objects.filter(usuario=user).exists():
            dependencia = Funcionarios.objects.get(usuario=user).dependencia
        else:
            return AsignarRequerimientos.objects.none()
        
        return AsignarRequerimientos.objects.filter(requerimiento__dependencia=dependencia)

class DenunciasList(generics.ListCreateAPIView):
    queryset = Denuncias.objects.all()
    serializer_class = DenunciasSerializer
    # permission_classes = [IsAdmin,IsJefeDependencia] 
    permission_classes = [AllowAny]

class DenunciasDetail(generics.RetrieveUpdateDestroyAPIView):
    queryset = Denuncias.objects.all()
    serializer_class = DenunciasSerializer
    # permission_classes = [IsAdmin,IsJefeDependencia] 
    permission_classes = [AllowAny]

class SolicitudesList(generics.ListCreateAPIView):
    queryset = Solicitudes.objects.all()
    serializer_class = SolicitudesSerializer
    # permission_classes = [IsAdmin,IsJefeDependencia] 
    permission_classes = [AllowAny]

class SolicitudesDetail(generics.RetrieveUpdateDestroyAPIView):
    queryset = Solicitudes.objects.all()
    serializer_class = SolicitudesSerializer
    # permission_classes = [IsAdmin,IsJefeDependencia] 
    permission_classes = [AllowAny]
    
class RespuestasList(generics.ListCreateAPIView):
    queryset = Respuestas.objects.all()
    serializer_class = RespuestasSerializer
    # permission_classes = [IsAdmin,IsJefeDependencia] 
    permission_classes = [AllowAny]
    
class RespuestasDetail(generics.RetrieveUpdateDestroyAPIView):
    queryset = Respuestas.objects.all()
    serializer_class = RespuestasSerializer
    # permission_classes = [IsAdmin,IsJefeDependencia] 
    permission_classes = [AllowAny]

class SeguimientosList(generics.ListCreateAPIView):
    queryset = Seguimientos.objects.all()
    serializer_class = SeguimientosSerializer
    # permission_classes = [IsAdmin,IsFuncionario] 
    permission_classes = [AllowAny]
    
class SeguimientosDetail(generics.RetrieveUpdateDestroyAPIView):
    queryset = Seguimientos.objects.all()
    serializer_class = SeguimientosSerializer
    # permission_classes = [IsAdmin,IsFuncionario] 
    permission_classes = [AllowAny]
    
class MultimediasList(generics.ListCreateAPIView):
    queryset = Multimedias.objects.all()
    serializer_class = MultimediasSerializer
    # permission_classes = [IsAdmin] 
    permission_classes = [IsAuthenticated]

class MultimediasDetail(generics.RetrieveUpdateDestroyAPIView):
    queryset = Multimedias.objects.all()
    serializer_class = MultimediasSerializer
    permission_classes = [IsAdmin]
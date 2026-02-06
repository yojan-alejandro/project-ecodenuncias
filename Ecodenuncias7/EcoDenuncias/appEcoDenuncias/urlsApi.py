from django.urls import path
from .viewsApi import *
from appEcoDenuncias import viewsApi, views

urlpatterns = [
    # 
    path('usuario/', viewsApi.UsuariosList.as_view()),
    path('usuario/<int:pk>/', viewsApi.UsuariosDetail.as_view()),

    # -----------
    # Desabilitado temporalmente
    # AI
    # path('chat/', views.chat_view, name='chat'),

    # -----------
    # autenticación
    path('login/', LoginView.as_view(), name='login'),
    # path('logout/', LogoutView.as_view(), name='logout'), # Hacer funcionar si es necesario
    
    # ----------
    # credenciales
    path('recuperar_contraseña/', recuperar_contraseña, name='recuperar_contraseña'),
    path('get-csrf/', get_csrf_token),
    
    # -----------
    path('profile/', viewsApi.ProfileView.as_view(), name='profile'),

    # -----------
    # rol
    path('roles/', viewsApi.RolesList.as_view(), name='roles_list'),
    path('roles/<int:pk>/', viewsApi.RolesDetail.as_view(), name='roles_detail'),
    # asgnar rol a un usuario
    path('asignar-rol/', viewsApi.AssignRoleView.as_view(), name='asignar_rol'),
    # usuarios con roles
    path('usuario-roles/', viewsApi.UsuarioRolesList.as_view(), name='usuario_roles_list'),
    path('usuario-roles/<int:pk>/', viewsApi.UsuarioRolesDetail.as_view(), name='usuario_roles_detail'),

    # -----------
    # Empleados
    path('staff/', viewsApi.StaffListView.as_view(), name='staff_list'),  # Funcionarios y jefes activos
    
    # -----------
    # funcionario
    path('funcionario/', viewsApi.FuncionariosList.as_view()),
    path('funcionario/<int:pk>/', viewsApi.FuncionariosDetail.as_view()),
    
    # -----------
    # Jefe de dependencia
    path('jefe_dependencia/', viewsApi.JefeDependenciasList.as_view()),
    path('jefe_dependencia/<int:pk>/', viewsApi.JefeDependenciasDetail.as_view()),
    
    # funcionarios pertenecientes a esa dependencia
    path('funcionarios/mi-dependencia/', viewsApi.FuncionariosMyDependencia.as_view()), #new
    
    
    # -------------
    # ubicacion
    
    # territoriales
    path('territoriales/', viewsApi.TerritorialesList.as_view(), name='territoriales_list'),
    path('territoriales/<int:pk>/', viewsApi.TerritorialesDetail.as_view(), name='territoriales_detail'),
    
    # -----------
    # municipios
    path('municipios/', viewsApi.MunicipiosList.as_view(), name='municipios_list'), 
    path('municipios/<int:pk>/', viewsApi.MunicipiosDetail.as_view(), name='municipios_detail'), 
    
    # -----------
    # dependencias
    path('dependencias/', viewsApi.DependenciasList.as_view(), name='dependencias_list'),
    path('dependencias/<int:pk>/', viewsApi.DependenciasDetail.as_view(), name='dependencias_detail'),
    
    # -----------
    # requerimientos
    path('requerimientos/', viewsApi.RequerimientosList.as_view()),
    path('requerimientos/<int:pk>/', viewsApi.RequerimientosDetail.as_view()),
    
    # dependencia
    # requermientos que llegan a una dependencia
    path('requerimientos/mi-dependencia/', viewsApi.RequerimietentosMyDependencia.as_view()), #new

    # ?
    path('confirmacion/', views.radicado, name= 'radicado'),
    path('enviar_radicado/', views.enviar_radicado, name='enviar_radicado'),

    # -----------
    # Denuncia
    path('crear_denuncia/', views.crear_denuncia, name='crear_denuncia'),
    path('denuncia/', viewsApi.DenunciasList.as_view()),
    path('denuncia/<int:pk>/', viewsApi.DenunciasDetail.as_view()),

    # -----------
    # solicitud
    path('crear_solicitud/', views.crear_solicitud, name='crear_solicitud'),
    path('solicitud/', viewsApi.SolicitudesList.as_view()),
    path('solicitud/<int:pk>/', viewsApi.SolicitudesDetail.as_view()),

    # -------------
    # trazabilidad
    
    # asignacion
    path('asignaciones/', viewsApi.AsignarRequerimientosList.as_view(), name='asignaciones_list'),
    path('asignaciones/<int:pk>/', viewsApi.AsignarRequerimientosDetail.as_view(), name='asignaciones_detail'),
    
    # funcionario
    # requerimientos que fueron asignados a un funcionario
    path('asignaciones/mis-asignaciones/', viewsApi.MisAsignacionesList.as_view(), name='mis_asignaciones_list'), #new
    path('asignaciones/mis-asignaciones/<int:pk>/', viewsApi.MisAsignacionesDetail.as_view(), name='mis_asignaciones_detail'), #new
    
    # jefe
    # requerimietos que estan en estado asignada en mi dependencia (o eso creo)
    path('asignaciones/mi-dependencia/', viewsApi.AsignacionesMyDependencia.as_view(), name='asignaciones_my_dependencia'), #new
    
    # -------------
    # seguimiento
    path('seguimientos/', viewsApi.SeguimientosList.as_view(), name='seguimientos_list'),
    path('seguimientos/<int:pk>/', viewsApi.SeguimientosDetail.as_view(), name='seguimientos_detail'),
    
    # -------------
    # respuesta
    path('respuestas/', viewsApi.RespuestasList.as_view(), name='respuestas_list'),
    path('respuestas/<int:pk>/', viewsApi.RespuestasDetail.as_view(), name='respuestas_detail'),

    # Por averiguar
    path('api/denuncias/estadisticas/municipios/', views.estadistica_municipios),
    path('api/denuncias/estadisticas/municipios/', views.estadistica_municipios),
    path("denuncias/<str:radicado>/actividad/", views.agregar_actividad),
    path('obtener_requerimiento/', views.obtener_requerimiento_por_radicado, name='obtener_requerimiento'),
    path('obtenerRequerimiento/', views.obtener_requerimiento, name='obtenerRequerimiento'),
    
    path('listarDenuncias/', views.listar_denuncias, name='listarDenuncias'),
    # path('listarSolicitudes/', views.listar_solicitudes, name='listarSolicitudes'), 
    path('listarSolicitudes/', views.listar_solicitudes, name='listarSolicitudes'),
    
    path('denuncia/<int:id>/actualizar_estado/', views.actualizar_estado_denuncia, name='actualizar_estado_denuncia'),
    path('consultarDenunciaPorId/<int:id>/', views.consultar_denuncia_por_id, name='consultarDenunciaPorId'),
    path('actualizar_estado_denuncia/<int:id>/', views.actualizar_estado_denuncia, name='actualizar_estado_denuncia'),
    
    # -------------
    # test
    path('test_conexion/', views.test_conexion, name='test_conexion'),
    
    # --------------
    path('consultar-directo/', consultar_directo, name='consultar_directo'),
]

from rest_framework.permissions import BasePermission

class HasRolePermission(BasePermission):
    required_roles = []  
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        if not self.required_roles:
            return True
        user_roles = request.user.roles.filter(
            usuarioroles__estado='Activo'
        ).values_list('nombre_rol', flat=True)
        return any(role in self.required_roles for role in user_roles)

class IsAdmin(HasRolePermission):
    required_roles = ['admin']

class IsUsuario(HasRolePermission):
    required_roles = ['usuario'] 

class IsFuncionario(HasRolePermission):
    required_roles = ['funcionario']

class IsJefeDependencia(HasRolePermission):
    required_roles = ['jefe_dependencia']
    
# new
class IsAnonimo(HasRolePermission):
    required_roles = ['anonimo']

# Sin utilizar
class IsFuncionarioOJefe(HasRolePermission):
    """Permite acceso a funcionarios o jefes de dependencia"""
    required_roles = ['funcionario', 'jefe_dependencia']

class IsAdminOJefe(HasRolePermission):
    """Útil para acciones de supervisión"""
    required_roles = ['admin', 'jefe_dependencia']
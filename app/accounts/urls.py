from django.contrib.admin.views.decorators import staff_member_required
from django.urls import path

from accounts.views import PerfilView, AdministrarUsuarios, NuevoUsuario, EliminarUsuario, RestaurarUsuario, \
    EditarUsuario
from django.contrib.auth.decorators import login_required

urlpatterns = [
    path('profile/', login_required(PerfilView), name='profile'),
    path('usuarios/', staff_member_required(AdministrarUsuarios), name='administrar_usuarios'),
    path('usuarios/nuevo/', staff_member_required(NuevoUsuario), name='nuevo_usuario'),
    path('usuarios/editar/<int:id_usuario>/', staff_member_required(EditarUsuario), name='editar_usuario'),
    path('usuarios/eliminar/', staff_member_required(EliminarUsuario), name='eliminar_usuario'),
    path('usuarios/restaurar/', staff_member_required(RestaurarUsuario), name='restaurar_usuario'),

]



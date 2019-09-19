from __future__ import absolute_import

from django.http import HttpResponseRedirect
from django.shortcuts import render, get_object_or_404
from django.urls import reverse
from django.views.generic import TemplateView

from accounts.models import User
from accounts.forms import MyUserForm, NewUserForm, EditUserForm



def PerfilView(request):
    template_name = 'accounts_perfil.html'
    user = request.user
    edit = False
    if request.method == 'POST':
        form = MyUserForm(request.POST)
        if form.is_valid():

            user.set_datos(first_name=form.cleaned_data['first_name'], last_name=form.cleaned_data['last_name'])
            user.save()
    else:
        form = MyUserForm(instance=user)

    return render(request,template_name,{'form':form,'edit':edit})


def AdministrarUsuarios(request):
   return render(request,'administrar_usuarios.html',{'users': User.objects.all()})

def EditarUsuario(request,id_usuario):
    user = User.objects.get(id=id_usuario)
    if request.method == "POST":
        form_user = EditUserForm(request.POST)
        if form_user.is_valid():
            first_name = form_user.cleaned_data['first_name']
            last_name = form_user.cleaned_data['last_name']
            email = form_user.cleaned_data['email']
            is_staff = form_user.cleaned_data['is_staff']
            password = form_user.cleaned_data['password']
            user.set_datos_user(User(username=email,first_name=first_name,last_name=last_name,email=email,is_staff=is_staff))
            user.save()
            if password!="PassAnterior":
                user.set_password(password)
                user.save()
            return HttpResponseRedirect(reverse('administrar_usuarios'))
    else:
        form_user = EditUserForm(instance=user)
    return render(request,'editar_usuario.html',{'form': form_user,"user_edit":user})


def NuevoUsuario(request):
    if request.method == "POST":
        form_user = NewUserForm(request.POST)
        if form_user.is_valid():
            first_name = form_user.cleaned_data['first_name']
            last_name = form_user.cleaned_data['last_name']
            email = form_user.cleaned_data['email']
            is_staff = form_user.cleaned_data['is_staff']
            password = form_user.cleaned_data['password']
            user = User(username=email,first_name=first_name,last_name=last_name,email=email,is_staff=is_staff)
            user.save()
            user.set_password(password)
            user.save()

            return HttpResponseRedirect(reverse('administrar_usuarios'))
    else:
        form_user = NewUserForm
    return render(request,'nuevo_usuario.html',{'form': form_user})

def EliminarUsuario(request):
    user_log = request.user
    user_id = request.GET.get("usuario_id","")
    user = get_object_or_404(User, id=user_id)
    if user != user_log:
        user.is_active=False
        user.save()
    return HttpResponseRedirect(reverse('administrar_usuarios'))

def RestaurarUsuario(request):
    user_log = request.user
    user_id = request.GET.get("usuario_id","")
    user = get_object_or_404(User, id=user_id)
    if user != user_log:
        user.is_active=True
        user.save()
    return HttpResponseRedirect(reverse('administrar_usuarios'))


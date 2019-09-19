from django import forms
from django.forms import ModelForm
from accounts.models import User


class MyUserForm(ModelForm):
    class Meta:
        model = User
        fields = ['first_name','last_name',]

        widgets = {
            'first_name' : forms.TextInput(attrs={'placeholder':'Nombre', 'required': True,'class': 'form-control b-r-xl'}),
            'last_name' : forms.TextInput(attrs={'placeholder': 'Apellido', 'required': True, 'class': 'form-control b-r-xl'}),
        }

class NewUserForm(ModelForm):
    class Meta:
        model = User
        fields = ['first_name','last_name','email','is_staff','is_active','password']

        widgets = {
            'first_name': forms.TextInput(attrs={'placeholder':'Nombre', 'required': True,'class':'form-control b-r-xl'}),
            'last_name': forms.TextInput(attrs={'placeholder': 'Apellido', 'required': True, 'class':'form-control b-r-xl'}),
            'email': forms.EmailInput(attrs={'placeholder':'Ingrese el email del usuario', 'required':True,'class':'form-control b-r-xl'}),
            'is_staff': forms.CheckboxInput(attrs={'class':'l'}),
            'password': forms.PasswordInput(attrs={'class':'form-control b-r-xl'}),
        }

class EditUserForm(ModelForm):
    class Meta:
        model = User
        fields = ['first_name','last_name','email','is_staff','is_active','password']

        widgets = {
            'first_name': forms.TextInput(attrs={'placeholder':'Nombre', 'required': True,'class':'form-control b-r-xl'}),
            'last_name': forms.TextInput(attrs={'placeholder': 'Apellido', 'required': True, 'class':'form-control b-r-xl'}),
            'email': forms.EmailInput(attrs={'placeholder':'Ingrese el email del usuario', 'required':True,'class':'form-control b-r-xl'}),
            'is_staff': forms.CheckboxInput(attrs={'class':'l'}),
            'password': forms.PasswordInput(attrs={'class':'form-control b-r-xl',"value":"PassAnterior"}),
        }

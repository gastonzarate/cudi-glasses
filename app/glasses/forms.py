from django import forms
from apps.address.models import Country

from glasses.models import CreatorSubscribe
from django.utils.translation import gettext_lazy as _

class CreatorForm(forms.Form):
    email = forms.EmailField()
    name = forms.CharField(max_length=256)
    country = forms.ModelChoiceField(queryset=Country.objects.all())
    state = forms.CharField(max_length=256)
    address = forms.CharField(max_length=256)
    printers = forms.CharField()

    def clean_email(self):
        email = self.cleaned_data['email']
        if CreatorSubscribe.objects.filter(email=email).exists():
            raise forms.ValidationError(
                _("El email ingresado ya se encuentra registrado"))
        return email

    def clean_state(self):
        state = self.cleaned_data['state'].capitalize()
        return state


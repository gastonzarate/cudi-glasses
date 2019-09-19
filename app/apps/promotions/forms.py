from django import forms
from apps.promotions.models import SupportQuestion


class SupportForm(forms.ModelForm):
    class Meta:
        model = SupportQuestion
        fields =['name','email','description']


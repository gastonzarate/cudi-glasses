from django import forms
from apps.offer.models import ConditionalOffer


class MetaDataForm(forms.ModelForm):
    class Meta:
        model = ConditionalOffer
        fields = ('name', 'description',)


class ImageOfferForm(forms.ModelForm):
    class Meta:
        model = ConditionalOffer
        fields = ['image_banner_categories_mobile','image_banner_categories_desktop']
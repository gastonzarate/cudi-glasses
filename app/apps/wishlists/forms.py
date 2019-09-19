# -*- coding: utf-8 -*-
from django import forms

from apps.catalogue.models import Product
from apps.wishlists.models import WishList, Line


class WishListForm(forms.ModelForm):

    def __init__(self, user, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.instance.owner = user

    class Meta:
        model = WishList
        fields = ('name', )


class WishListLineForm(forms.ModelForm):

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.fields['quantity'].widget.attrs['class'] = 'input-mini'

class LineWishlistForm(forms.Form):
    line = forms.ModelChoiceField(queryset=Line.objects.all())

class ProductForLineWishListForm(forms.Form):
    product = forms.ModelChoiceField(queryset=Product.objects.all())
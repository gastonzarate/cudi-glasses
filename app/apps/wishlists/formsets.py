# -*- coding: utf-8 -*-
from django.forms.models import inlineformset_factory

from apps.wishlists.models import WishList,Line
from apps.wishlists.forms import WishListLineForm


LineFormset = inlineformset_factory(
    WishList, Line, fields=('quantity', ), form=WishListLineForm,
    extra=0, can_delete=False)

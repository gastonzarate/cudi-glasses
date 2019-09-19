from django import forms

from django.conf import settings
from s3direct.widgets import S3DirectWidget

from apps.catalogue.models import Product, Color, Category, Material
from django.utils.translation import gettext as _


class PriceForm(forms.Form):
    volume_infill = forms.FloatField()
    height = forms.FloatField()
    volume_wall = forms.FloatField()
    material = forms.ModelChoiceField(queryset=Material.objects.all())

    def clean_volume_infill(self):
        volume_infill=self.cleaned_data["volume_infill"]
        if not volume_infill>=0:
            raise forms.ValidationError(_("El volumen del infill debe ser mayor o igual a 0."))
        return volume_infill

    def clean_height(self):
        height=self.cleaned_data["height"]
        if not height>=0:
            raise forms.ValidationError(_("La altura debe ser mayor o igual a 0."))
        return height

    def clean_volume_wall(self):
        volume_wall=self.cleaned_data["volume_wall"]
        if not volume_wall>0:
            raise forms.ValidationError(_("El volumen del infill debe ser mayor 0."))
        return volume_wall


class CategorieOfProductForm(forms.Form):
    category = forms.ModelChoiceField(queryset=Category.objects.all(),label=_("Categoria"))
    start = forms.IntegerField(label=_("Cantidad de productos inicial"))
    end = forms.IntegerField(label=_("Cantidad de productos final"))

class GetSimilarProductsForm(forms.Form):
    start = forms.IntegerField()
    end = forms.IntegerField()
    product = forms.ModelChoiceField(queryset=Product.objects.all(),required=False)

class StlFileForm(forms.Form):
    model_file = forms.URLField(widget=S3DirectWidget(dest="model_file"))

class ImageModelForm(forms.Form):
    image_base_64 = forms.CharField()
    title = forms.CharField()

class ProductAndBasketAddForm(forms.Form):
    #Basket fields
    color = forms.ModelChoiceField(queryset=Color.objects.all())
    infill= forms.FloatField()
    volume_infill= forms.FloatField()
    wall_thickness = forms.FloatField()
    volume_wall= forms.FloatField()
    quantity = forms.IntegerField()
    size = forms.FloatField()
    #Product Fields
    title=forms.CharField()
    url_model_file = forms.URLField()
    url_image_model = forms.URLField()
    size_x= forms.FloatField()
    size_y= forms.FloatField()
    size_z= forms.FloatField()
    #Options
    add_more=forms.BooleanField(required=False)

    def __init__(self, basket, *args, **kwargs):
        # Note, the product passed in here isn't necessarily the product being
        # added to the basket. For child products, it is the *parent* product
        # that gets passed to the form. An optional product_id param is passed
        # to indicate the ID of the child product being added to the basket.
        self.basket = basket

        super().__init__(*args, **kwargs)

    def clean_quantity(self):
        # Check that the proposed new line quantity is sensible
        qty = self.cleaned_data['quantity']
        basket_threshold = settings.OSCAR_MAX_BASKET_QUANTITY_THRESHOLD
        if basket_threshold:
            total_basket_quantity = self.basket.num_items
            max_allowed = basket_threshold - total_basket_quantity
            if qty > max_allowed:
                raise forms.ValidationError(
                    _("Due to technical limitations we are not able to ship"
                      " more than %(threshold)d items in one order. Your"
                      " basket currently has %(basket)d items.")
                    % {'threshold': basket_threshold,
                       'basket': total_basket_quantity})
        return qty

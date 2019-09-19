from apps.basket.models import Line
from apps.catalogue.models import Product, Color
from django import forms
from django.conf import settings
from django.utils.translation import gettext_lazy as _


class ShippingCostForm(forms.Form):
    postal_code = forms.CharField(max_length=8)

class AddShippingForm(forms.Form):
    shipping = forms.BooleanField(required=False)


class CreateCheckoutMercadoPagoForm(forms.Form):
    shipping = forms.IntegerField(required=False)


class ChangeQuantityLineForm(forms.Form):
    quantity= forms.IntegerField(min_value=1)
    line = forms.ModelChoiceField(queryset=Line.objects.all())

    def clean_quantity(self):
        quantity = self.cleaned_data['quantity']
        if quantity>0:
            if quantity<1001:
                return quantity
            else:
                raise _("No puede pedir mas de 1000 productos del mismo tipo")
        else:
            raise _("Ingrese una cantidad mayor a cero para continuar")

class AddToBasketForm(forms.Form):
    quantity = forms.IntegerField(initial=1, min_value=1,max_value=999999, label=_('Cantidad'))
    color = forms.ModelChoiceField(queryset=Color.objects.all(), label=_('Color'))
    size = forms.FloatField(min_value=1,label=_('Tamaño'))
    volume_infill = forms.FloatField(min_value=0,label=_('Volumen Relleno'))
    volume_wall = forms.FloatField(min_value=0,label=_('Volumen Pared'))
    product = forms.ModelChoiceField(queryset=Product.objects.all())

    def __init__(self, basket, product, *args, **kwargs):
        # Note, the product passed in here isn't necessarily the product being
        # added to the basket. For child products, it is the *parent* product
        # that gets passed to the form. An optional product_id param is passed
        # to indicate the ID of the child product being added to the basket.
        self.basket = basket
        self.parent_product = product

        super().__init__(*args, **kwargs)


    def _create_product_fields(self, product):
        """
        Add the product option fields.
        """
        for option in product.options:
            self._add_option_field(product, option)

    def _add_option_field(self, product, option):
        """
        Creates the appropriate form field for the product option.

        This is designed to be overridden so that specific widgets can be used
        for certain types of options.
        """
        self.fields[option.code] = forms.CharField(
            label=option.name, required=option.is_required)

    # Cleaning
    def clean_child_id(self):
        try:
            child = self.parent_product.children.get(
                id=self.cleaned_data['child_id'])
        except Product.DoesNotExist:
            raise forms.ValidationError(
                _("Please select a valid product"))

        # To avoid duplicate SQL queries, we cache a copy of the loaded child
        # product as we're going to need it later.
        self.child_product = child

        return self.cleaned_data['child_id']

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

    @property
    def product(self):
        """
        The actual product being added to the basket
        """
        # Note, the child product attribute is saved in the clean_child_id
        # method
        return getattr(self, 'child_product', self.parent_product)

    def clean(self):
        return self.cleaned_data

    # Helpers

    def cleaned_options(self):
        """
        Return submitted options in a clean format
        """
        options = []
        for option in self.parent_product.options:
            if option.code in self.cleaned_data:
                options.append({
                    'option': option,
                    'value': self.cleaned_data[option.code]})
        return options



class BasketLineForm(forms.ModelForm):
    save_for_later = forms.BooleanField(
        initial=False, required=False, label=_('Save for Later'))

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)

    def clean_quantity(self):
        qty = self.cleaned_data['quantity']
        if qty > 0:
            self.check_max_allowed_quantity(qty)
            self.check_permission(qty)
        return qty

    def check_max_allowed_quantity(self, qty):
        # Since `Basket.is_quantity_allowed` checks quantity of added product
        # against total number of the products in the basket, instead of sending
        # updated quantity of the product, we send difference between current
        # number and updated. Thus, product already in the basket and we don't
        # add second time, just updating number of items.
        qty_delta = qty - self.instance.quantity
        is_allowed, reason = self.instance.basket.is_quantity_allowed(qty_delta)
        if not is_allowed:
            raise forms.ValidationError(reason)

    def check_permission(self, qty):
        policy = self.instance.purchase_info.availability
        is_available, reason = policy.is_purchase_permitted(
            quantity=qty)
        if not is_available:
            raise forms.ValidationError(reason)

    class Meta:
        model = Line
        fields = ['quantity']


class SavedLineForm(forms.ModelForm):
    move_to_basket = forms.BooleanField(initial=False, required=False,
                                        label=_('Move to Basket'))

    class Meta:
        model = Line
        fields = ('id', 'move_to_basket')

    def __init__(self,  basket, *args, **kwargs):
        self.basket = basket
        super().__init__(*args, **kwargs)

    def clean(self):
        cleaned_data = super().clean()
        if not cleaned_data['move_to_basket']:
            # skip further validation (see issue #666)
            return cleaned_data

        # Get total quantity of all lines with this product (there's normally
        # only one but there can be more if you allow product options).

        return cleaned_data


class BasketVoucherForm(forms.Form):
    code = forms.CharField(max_length=128, label=_('Code'))

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)

    def clean_code(self):
        return self.cleaned_data['code'].strip().upper()


class DeleteLineForm(forms.Form):
    line = forms.ModelChoiceField(queryset=Line.objects.all(),required=True)

    def __init__(self,user, *args, **kwargs):
        self.user = user
        super(DeleteLineForm, self).__init__(*args, **kwargs)

    def clean_line(self):
        line = self.cleaned_data['line']
        user_basket = line.get_basket().get_owner()
        if user_basket != self.user and user_basket:
            raise forms.ValidationError(_("Solo puede borrar lineas de su usuario"))
        return line

class SimpleAddToBasketForm(AddToBasketForm):
    """
    Simplified version of the add to basket form where the quantity is
    defaulted to 1 and rendered in a hidden widget

    Most of the time, you won't need to override this class. Just change
    AddToBasketForm to change behaviour in both forms at once.
    """

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        if 'quantity' in self.fields:
            self.fields['quantity'].initial = 1
            self.fields['quantity'].widget = forms.HiddenInput()
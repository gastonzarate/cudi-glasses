from django.http import JsonResponse
from django.views import View
from apps.voucher.models import Voucher
from django.contrib import messages

from apps.basket.forms import ChangeQuantityLineForm, DeleteLineForm, ShippingCostForm, AddShippingForm, \
     BasketVoucherForm
from django.utils.translation import gettext_lazy as _

from apps.offer.applicator import Applicator


class AddShippingBasket(View):
    def post(self,request):
        form = AddShippingForm(request.POST)
        success = False
        response=""
        if form.is_valid():
            request.basket.set_shipping(form.cleaned_data["shipping"])
            request.basket.save()
            success=True
        else:
            field = "".join(list(form.errors)[0])
            response = form[field].label + ": " + "".join(list(form.errors.values())[0])
        return JsonResponse({"success":success,"response":response})

class ShippingCost(View):
    def post(self,request):
        form = ShippingCostForm(request.POST)
        success = False
        if form.is_valid():
            postal_code = form.cleaned_data["postal_code"]
            request.user.set_postal_code(postal_code)

            request.basket.set_shipping(True)
            request.basket.save()

            success=True
        return JsonResponse({"success":success})


class EmptyBasket(View):
    def post(self, request):
        success=request.basket.empty_basket()
        return JsonResponse({"success":success})

class DeleteLineBasket(View):
    def post(self, request):
        form = DeleteLineForm(request.user,request.POST)
        success = False
        subtotal=0
        response=""
        time_basket = 0
        size_package = 0
        if form.is_valid():
            line = form.cleaned_data['line']
            line.mark_as_deleted_or_undeleted()
            success = line.is_delete()
            subtotal = line.get_basket().total
            time_basket = line.get_basket().get_time_in_hours()
            size_package = line.get_basket().get_size_package_mercado_envios()
        else:
            field = "".join(list(form.errors)[0])
            response = form[field].label + ": " + "".join(list(form.errors.values())[0])
        return JsonResponse({"success":success,"subtotal":subtotal,"response":response,
                             "time_basket":time_basket,"size_package":size_package})

class SaveForLaterLine(View):
    def post(self,request):
        form = DeleteLineForm(request.user,request.POST)
        success = False
        subtotal = 0
        response = ""
        if form.is_valid():
            line = form.cleaned_data['line']
            line.mark_as_deleted_or_undeleted()
            success = line.is_delete()
            subtotal = line.get_basket().total

            product = line.get_product()
            wishlist = request.user.get_wishlist()
            wishlist.add(product)
        else:
            field = "".join(list(form.errors)[0])
            response = form[field].label + ": " + "".join(list(form.errors.values())[0])
        return JsonResponse({"success": success, "subtotal": subtotal, "response": response})

class VoucherAdd(View):
    def post(self,request):
        form = BasketVoucherForm(request.POST)
        success = False
        discount = 0
        if form.is_valid():
            code = form.cleaned_data['code']
            if self.request.basket.contains_voucher(code):
                response = _("Ya tienes agregado el cupón de descuento")
            else:
                try:
                    voucher = Voucher._default_manager.get(code=code)
                except Voucher.DoesNotExist:
                    response = _("No se encontró el cupón con el código '%(code)s'") % {'code': code}
                else:
                    if voucher.is_expired():
                        response = _("El '%(code)s' de cupón ha expirado") % {'code': voucher.code}
                    elif not voucher.is_active():
                        response = _("El '%(code)s' cupón no esta activo") % {'code': voucher.code}
                    else:
                        is_available, message = voucher.is_available_to_user(self.request.user)
                        if not is_available:
                            response = messages.error(self.request, message)
                        else:
                            self.request.basket.vouchers.add(voucher)
                            # Recalculate discounts to see if the voucher gives any
                            print("ahora")
                            Applicator().apply(self.request.basket, self.request.user,
                                               self.request)
                            discounts_after = self.request.basket.offer_applications

                            # Look for discounts from this new voucher
                            found_discount = False
                            for discount in discounts_after:
                                if discount['voucher'] and discount['voucher'] == voucher:
                                    found_discount = True
                                    break

                            if not found_discount:
                                response =  _("Tu carrito no califica para el cupón")
                                self.request.basket.vouchers.remove(voucher)
                            else:
                                response =_("El cupón '%(code)s' se agregó al carrito") % {'code': voucher.code}
            discount= self.request.basket.discounts()
            subtotal= self.request.basket.get_total()
            success=True
        else:
            field = "".join(list(form.errors)[0])
            response = form[field].label + ": " + "".join(list(form.errors.values())[0])
        return JsonResponse({"success": success, "subtotal": subtotal, "response": response,"discount":discount})


class ChangeQuantityLine(View):
    def post(self,request):
        quantity=0
        error=False
        error_message=""
        subtotal = 0
        subtotal_without_discount = 0
        discount = 0
        time_line = 0
        time_basket = 0
        size_package = 0
        form =ChangeQuantityLineForm(request.POST)
        if form.is_valid():
            line = form.cleaned_data["line"]
            quantity= form.cleaned_data["quantity"]
            line.set_quantity(quantity)
            subtotal = line.subtotal()
            subtotal_without_discount = line.subtotal_whitout_discount()
            discount = line.get_discount()
            time_line = line.get_time()
            time_basket = line.get_basket().get_time_in_hours()
            size_package = line.get_basket().get_size_package_mercado_envios()
        else:
            error=True
            for error in form.errors.values():
                error_message = error
                break
        return JsonResponse({"quantity":quantity,"error":error,"error_message":error_message,
                             "subtotal":subtotal,"subtotal_without_discount":subtotal_without_discount,
                             "discount":discount,"time_line":time_line,"time_basket":time_basket,
                             "size_package":size_package})
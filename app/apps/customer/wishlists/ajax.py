from django.contrib import messages
from django.http import JsonResponse
from django.views import View
from django.utils.translation import gettext_lazy as _
from apps.wishlists.forms import LineWishlistForm, ProductForLineWishListForm


class RemoveProductWishList(View):
    def post(self,request):
        success = False
        response = ""
        form = LineWishlistForm(request.POST)
        if form.is_valid():
            form.cleaned_data["line"].delete()
            success = True
        else:
            field = "".join(list(form.errors)[0])
            response = form[field].label + ": " + "".join(list(form.errors.values())[0])
        return JsonResponse({"response": response, "success": success})

class AddProductWishList(View):
    def post(self,request):
        response = ""
        success = False
        form = ProductForLineWishListForm(request.POST)
        if form.is_valid():
            product = form.cleaned_data["product"]
            wishlist = request.user.get_wishlist()
            wishlist.add(product)
            msg = _("'%s' se agregó a la lista de deseos.") % product.get_title()
            messages.success(request, msg)
            success=True
        else:
            field = "".join(list(form.errors)[0])
            response = form[field].label + ": " + "".join(list(form.errors.values())[0])
        return JsonResponse({"response": response, "success": success})

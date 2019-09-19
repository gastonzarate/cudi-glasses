from django.http import JsonResponse
from django.views import View
from apps.customer.forms import ProfileForm, ProfileDeleteForm
from django.utils.translation import ugettext_lazy as _

class ProfileUpdateView(View):

    def post(self, request):
        success = False
        response = ""
        form = ProfileForm(request.POST)
        if form.is_valid():
            request.user.set_data(form.cleaned_data["first_name"],form.cleaned_data["last_name"])
            success=True
        else:
            field = "".join(list(form.errors)[0])
            response = form[field].label + ": " + "".join(list(form.errors.values())[0])
        return JsonResponse({"response":response,"success":success})


class ProfileDeleteView(View):
    def post(self,request):
        success = False
        response = ""
        form = ProfileDeleteForm(request.POST)
        if form.is_valid():
            if(form.cleaned_data["name"]==request.user.get_first_name()):
                request.user.set_is_active(False)
                success= True
            else:
                response = _("El nombre ingresado debe coincidir con el que tienes en Cudi")
        else:
            field = "".join(list(form.errors)[0])
            response = form[field].label + ": " + "".join(list(form.errors.values())[0])
        return JsonResponse({"success":success,"response":response})
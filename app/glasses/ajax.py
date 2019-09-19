from django.http import JsonResponse
from django.views.generic.base import View
from glasses.models import Creator, PrinterCreatorSubscribe, CreatorSubscribe
from glasses.forms import CreatorForm
from glasses.emails import email_subscribe_creator


class ChangeCreatorBasket(View):
    def get(self,request):
        id = request.GET.get("id")
        success = False
        if Creator.objects.filter(id=id).exists():
            request.basket.set_creator(Creator.objects.get(id=id))
            success = True
        return JsonResponse({"success":success})


class NewCreatorPreRegistration(View):
    def post(self, request):
        success = False
        response = ""
        form = CreatorForm(request.POST)
        if form.is_valid():
            creator = CreatorSubscribe.objects.create(name=form.cleaned_data["name"],country=form.cleaned_data["country"],
                                             email=form.cleaned_data["email"],state=form.cleaned_data["state"],
                                                      address=form.cleaned_data["address"])
            printers = form.cleaned_data["glasses"].split("-")
            for printer in printers:
                aux = printer.split("_")
                model = aux[0]
                printing_technology = aux[1]
                quantity = aux[2]
                max_bed_size_x = aux[3]
                max_bed_size_y = aux[4]
                max_bed_size_z = aux[5]
                PrinterCreatorSubscribe.objects.create(creator=creator,model = model,max_bed_size_x=max_bed_size_x,
                                                      max_bed_size_y=max_bed_size_y,max_bed_size_z=max_bed_size_z,
                                                      printing_technology=printing_technology, quantity =quantity)

            email_subscribe_creator(creator)
            success = True
        else:
            field = "".join(list(form.errors)[0])
            response = form[field].label + ": " + "".join(list(form.errors.values())[0])
        return JsonResponse({"success": success, "response": response})


from django.http import JsonResponse
from django.views import View
from apps.promotions.emails import email_support
from apps.promotions.forms import SupportForm


class NewQuestionSupport(View):
    def post(self,request):
        success=False
        response = ""
        form = SupportForm(request.POST)
        if form.is_valid():
            form.save()
            email_support(form.cleaned_data["name"], form.cleaned_data["email"], form.cleaned_data["description"])
            success= True
        else:
            field = "".join(list(form.errors)[0])
            response = form[field].label + ": " + "".join(list(form.errors.values())[0])
        return JsonResponse({"success":success,"response":response})
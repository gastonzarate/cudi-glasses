from django.shortcuts import render
from django.views.generic import FormView
from oscar.apps.promotions.views import HomeView as CoreHomeView

from apps.catalogue.models import Material
from apps.promotions.forms import SupportForm
from glasses.forms import CreatorForm
from glasses.models import PRINTING_TECHNOLOGY_CHOICES


class FaqsView(FormView):
    template_name='promotions/faqs.html'
    form_class = SupportForm

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['materials'] = Material.objects.all().order_by("id")
        return context


class GotAPrinterView(FormView):
    template_name='promotions/got_a_printer.html'
    form_class = CreatorForm

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['printing_technologies'] = PRINTING_TECHNOLOGY_CHOICES
        return context

class SupportView(FormView):
    template_name='promotions/support.html'
    form_class = SupportForm

class HomeView(CoreHomeView):
    def get_context_data(self, **kwargs):
        ctx = {}
        return ctx

class GotAPrinter(FormView):
    template_name = "got_a_printer.html"

def custom_404(request):
    return render(request,'404.html',{},status=404)

def custom_500(request):
    return render(request,'500.html',{},status=500)
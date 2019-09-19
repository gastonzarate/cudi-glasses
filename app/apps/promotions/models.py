from django.db import models
from django.utils.translation import gettext_lazy as _


class SupportQuestion(models.Model):
    name = models.CharField(max_length=256,verbose_name=_("Nombre"))
    email = models.EmailField(verbose_name=_("Email"))
    description = models.TextField(verbose_name=_("Pregunta"))
    date = models.DateField(auto_now_add=True,verbose_name=_("Fecha"))

from oscar.apps.promotions.models import *  # noqa isort:skip

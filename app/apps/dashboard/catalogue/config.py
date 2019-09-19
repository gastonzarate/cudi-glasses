from django.apps import AppConfig
from django.utils.translation import gettext_lazy as _


class CatalogueDashboardConfig(AppConfig):
    label = 'catalogue_dashboard'
    name = 'apps.dashboard.catalogue'
    verbose_name = _('Catalogue')
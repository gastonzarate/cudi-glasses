from django.conf.urls import url
from oscar.apps.dashboard.offers.app import OffersDashboardApplication as CoreOffersDashboardAplication
from apps.dashboard.offers.views import ImageOfferFormView


class OffersDashboardAplication(CoreOffersDashboardAplication):
    imageoffer_form = ImageOfferFormView

    def get_urls(self):
        urlpatterns = super(OffersDashboardAplication, self).get_urls()
        urlpatterns += [
            url(r'^(?P<pk>\d+)/image/offer/form/$', self.imageoffer_form.as_view(),name='imageoffer_form'),
        ]
        return self.post_process_urls(urlpatterns)

application = OffersDashboardAplication()
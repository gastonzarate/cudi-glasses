from django.core.checks import messages
from django.http import HttpResponseRedirect
from django.urls import reverse
from django.views.generic import FormView
from oscar.apps.dashboard.offers.views import OfferWizardStepView as CoreOfferWizardStepView, ConditionalOffer
from apps.dashboard.offers.forms import ImageOfferForm


class OfferWizardStepView(CoreOfferWizardStepView):

    def save_offer(self, offer):
        # We update the offer with the name/description from step 1
        session_offer = self._fetch_session_offer()
        offer.name = session_offer.name
        offer.description = session_offer.description
        # Save the related models, then save the offer.
        # Note than you can save already on the first page of the wizard,
        # so le'ts check if the benefit and condition exist
        benefit = self._fetch_object('benefit')
        if benefit:
            benefit.save()
            offer.benefit = benefit

        condition = self._fetch_object('condition')
        if condition:
            condition.save()
            offer.condition = condition

        offer.save()

        self._flush_session()

        if self.update:
            msg = _("Offer '%s' updated") % offer.name
        else:
            msg = _("Offer '%s' created!") % offer.name
        messages.success(self.request, msg)

        return HttpResponseRedirect(reverse(
            'dashboard:offer-detail', kwargs={'pk': offer.pk}))


class ImageOfferFormView(FormView):
    form_class = ImageOfferForm
    template_name = 'dashboard/offers/imageoffer_form.html'
    success_url = '/dashboard/offers/'

    def form_valid(self,form):
        offer_aux = form.save(commit=False)
        id = self.kwargs["pk"]
        offer = ConditionalOffer.objects.get(id=id)
        offer.set_images(offer_aux)
        return super().form_valid(form)

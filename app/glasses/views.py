from django.contrib.sites.models import Site
from django.urls import reverse
from django.views.generic import FormView
from django.views.generic.base import TemplateView


class ThankYou(TemplateView):
    template_name = 'thank_you.html'

    def get_object(self):
        # We allow superusers to force an order thank-you page for testing
        collection_id=self.request.GET.get("collection_id","")
        external_reference=self.request.GET.get("external_reference","")

        if external_reference:
            response = CreateAndVerifyOrder(collection_id)
            if response.status_code==200:
                order = Order._default_manager.get(basket_id=external_reference)
            else:
                raise http.Http404(_("El pago fallo"))
        elif self.request.user.is_superuser:
            order = Order.objects.all().first()
        else:
            raise http.Http404(_("Orden no encontrada"))
        collection_status=self.request.GET.get("collection_status")
        preference_id=self.request.GET.get("preference_id")
        payment_type=self.request.GET.get("payment_type")
        order.set_data_payment(collection_id,collection_status,preference_id,payment_type)
        return order

    def get_context_data(self, *args, **kwargs):
        ctx = super().get_context_data(*args, **kwargs)
        # Remember whether this view has been loaded.
        # Only send tracking information on the first load.
        key = 'order_{}_thankyou_viewed'.format(ctx['order'])
        if not self.request.session.get(key, False):
            self.request.session[key] = True
            ctx['send_analytics_event'] = True
        else:
            ctx['send_analytics_event'] = False

        return ctx


class PaymentFailed(TemplateView):
    template_name = 'payment_failed.html'

class Support(TemplateView):
    template_name = 'support.html'


class CreateLens(FormView):
    template_name = "create_lens.html"

    def get_context_data(self, **kwargs):
        context = {}
        return context

    def form_valid(self, form):
        site = Site.objects.get_current()
        order = form.save()
        preference = {
            "items": [
                {
                    "title": _("Lentes Cudi: ORDEN N°%i" % order.number()),
                    "quantity": 1,
                    "currency_id": "ARS",
                    "unit_price": order.total(),
                }
            ],
            "binary_mode": True,
            "payer": {
                "name": order.get_name_payer(),
                "email": order.get_email(),
            },
            "back_urls": {
                "success": str(site) + reverse("thank-you"),
                "failure": str(site) + reverse("payment_failed"),
            },
            "auto_return": "approved",
            "external_reference": order.id,
            "notification_url": str(site) + reverse("ipn_mercado_pago"),

        }
        if basket.is_shipping_required():
            preference["shipments"] = {
                "mode": "me2",
                "dimensions": basket.get_size_package_mercado_envios(),
                "receiver_address": {
                    "zip_code": basket.get_owner().get_postal_code(),
                }
            }
        mp = mercadopago.MP(settings.MP_PUBLIC_KEY, settings.MP_ACCESS_TOKEN)

        preferenceResult = mp.create_preference(preference)
        url = preferenceResult["response"]["init_point"]


def IPNMercadoPago(request):
    id = request.GET.get("id")
    return CreateAndVerifyOrder(id)


def CreateAndVerifyOrder(id):
    mp = mercadopago.MP(settings.MP_PUBLIC_KEY, settings.MP_ACCESS_TOKEN)

    # Get the payment reported by the IPN. Glossary of attributes response in https://developers.mercadopago.com
    paymentInfo = mp.get_payment_info(id)

    # Show payment information
    if paymentInfo["status"] == 200:
        # If all is ok with payment, try and place order
        basket_id = paymentInfo["response"]["external_reference"]
        basket = Basket.objects.get(id=basket_id)

        OrderCreator().place_order(
            user=basket.get_owner(),
            basket=basket,
            total=basket.get_total())
        basket.submit()
        return JsonResponse(paymentInfo["response"], status=200)
    else:
        return JsonResponse({}, status=404)

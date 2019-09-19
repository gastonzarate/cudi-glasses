from django.conf import settings
from django.conf.urls import url
from django.contrib.auth.decorators import login_required

from oscar.core.application import Application
from apps.checkout.views import IndexView,ShippingAddressView,UserAddressUpdateView,UserAddressDeleteView,\
    ShippingMethodView,PaymentMethodView,PaymentDetailsView,ThankYouView,IPNMercadoPago

class CheckoutApplication(Application):
    name = 'checkout'
    index_view = IndexView
    shipping_address_view = ShippingAddressView
    user_address_update_view = UserAddressUpdateView
    user_address_delete_view = UserAddressDeleteView
    shipping_method_view = ShippingMethodView
    payment_method_view = PaymentMethodView
    payment_details_view = PaymentDetailsView
    thankyou_view = ThankYouView
    ipn_mercado_pago = IPNMercadoPago

    def get_urls(self):
        urls = [
            url(r'^$', self.index_view.as_view(), name='index'),

            # Shipping/user address views
            url(r'shipping-address/$',
                self.shipping_address_view.as_view(), name='shipping-address'),
            url(r'user-address/edit/(?P<pk>\d+)/$',
                self.user_address_update_view.as_view(),
                name='user-address-update'),
            url(r'user-address/delete/(?P<pk>\d+)/$',
                self.user_address_delete_view.as_view(),
                name='user-address-delete'),

            # Shipping method views
            url(r'shipping-method/$',
                self.shipping_method_view.as_view(), name='shipping-method'),

            # Payment views
            url(r'payment-method/$',
                self.payment_method_view.as_view(), name='payment-method'),
            url(r'payment-details/$',
                self.payment_details_view.as_view(), name='payment-details'),

            # Preview and thankyou
            url(r'preview/$',
                self.payment_details_view.as_view(preview=True),
                name='preview'),
            url(r'thank-you/$', self.thankyou_view.as_view(),
                name='thank-you'),

            url(r'ipn/mercado/pago/$', self.ipn_mercado_pago.as_view(), name="ipn_mercado_pago"),
        ]
        return self.post_process_urls(urls)

    def get_url_decorator(self, pattern):
        if not settings.OSCAR_ALLOW_ANON_CHECKOUT:
            return login_required
        if pattern.name.startswith('user-address'):
            return login_required
        return None


application = CheckoutApplication()

from django.conf.urls import url
from django.contrib.auth.decorators import login_required
from oscar.core.application import Application
from apps.basket.ajax import EmptyBasket, DeleteLineBasket, ChangeQuantityLine, SaveForLaterLine, \
    ShippingCost, AddShippingBasket, VoucherAdd
from apps.basket.views import *


class BasketApplication(Application):
    name = 'basket'
    summary_view = BasketView
    saved_view = SavedView
    add_view = BasketAddView
    add_voucher_view = VoucherAddView
    remove_voucher_view = VoucherRemoveView
    empty_basket_ajax = EmptyBasket
    delete_line_basket_ajax = DeleteLineBasket
    change_quantity_line_ajax= ChangeQuantityLine
    save_for_later_line_ajax= SaveForLaterLine
    shipping_cost = ShippingCost
    add_shipping_ajax = AddShippingBasket
    add_voucher_ajax = VoucherAdd

    def get_urls(self):
        urls = [
            url(r'^$', self.summary_view.as_view(), name='summary'),
            url(r'^delete_line_basket/$', self.delete_line_basket_ajax.as_view(), name='delete_line_basket'),
            url(r'^empty_basket/$', self.empty_basket_ajax.as_view(), name='empty_basket'),
            url(r'^add_shipping/$', self.add_shipping_ajax.as_view(), name='add_shipping'),
            url(r'^add_voucher/$', self.add_voucher_ajax.as_view(), name='add_voucher'),
            url(r'^save_for_later/$', self.save_for_later_line_ajax.as_view(), name='save_for_later_line'),
            url(r'^shipping_cost/$', self.shipping_cost.as_view(), name='shipping_cost'),
            url(r'^change_quantity_line/$', self.change_quantity_line_ajax.as_view(), name='change_quantity_line'),
            url(r'^add/(?P<pk>\d+)/$', self.add_view.as_view(), name='add'),
            url(r'^vouchers/add/$', self.add_voucher_view.as_view(),
                name='vouchers-add'),
            url(r'^vouchers/(?P<pk>\d+)/remove/$',
                self.remove_voucher_view.as_view(), name='vouchers-remove'),
            url(r'^saved/$', login_required(self.saved_view.as_view()),
                name='saved'),
        ]
        return self.post_process_urls(urls)


application = BasketApplication()
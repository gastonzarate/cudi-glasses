from django.conf.urls import url
from oscar.apps.promotions.app import PromotionsApplication as CorePromotionsApplication
from apps.promotions.ajax import NewQuestionSupport
from .views import FaqsView, GotAPrinterView, SupportView


class PromotionsApplication(CorePromotionsApplication):
    faqs_view = FaqsView
    got_a_printer_view = GotAPrinterView
    support_view = SupportView
    new_question_support = NewQuestionSupport

    def get_urls(self):
        urlpatterns = super(PromotionsApplication, self).get_urls()
        urlpatterns += [
            url(r'^faqs/$', self.faqs_view.as_view(),name='faqs'),
            url(r'^got/a/printer/$', self.got_a_printer_view.as_view(),name='got_a_printer'),
            url(r'^support/$', self.support_view.as_view(),name='support'),
            url(r'^new_question_support/$', self.new_question_support.as_view(),name='new_question_support'),
        ]
        return self.post_process_urls(urlpatterns)

application = PromotionsApplication()
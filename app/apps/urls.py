from django.conf.urls import url
from django.contrib.auth.forms import PasswordResetForm
from django.contrib.auth.views import password_reset, password_reset_done, password_reset_confirm, \
    password_reset_complete
from django.conf.global_settings import EMAIL_HOST_USER
from apps.catalogue.ajax import colors_of_material, new_review, new_vote_review

urlpatterns = [
    #Catalogue ajax urls
    url(r'^colors_of_material/$', colors_of_material.as_view(), name='colors_of_material'),
    url(r'^new_review/$', new_review.as_view(), name='new_review'),
    url(r'^new_vote_review/$', new_vote_review.as_view(), name='new_vote_review'),
    #Reset password
    url(r'^password/reset/$', password_reset, {'template_name': 'customer/password_reset.html',
                                                       'email_template_name': 'customer/emails/commtype_reset_password_body.txt',
                                                       'html_email_template_name': 'customer/emails/commtype_reset_password_body.html',
                                                       'subject_template_name': 'customer/emails/commtype_reset_password_subject.txt',
                                                       'password_reset_form': PasswordResetForm,
                                                       'from_email': EMAIL_HOST_USER,
                                                       }, name='password_reset_page'),
            url(r'^password/reset/done/$', password_reset_done,
                {'template_name': 'customer/password_reset_email_sent.html'},
                name='password_reset_done'),
            url(r'^password/reset/(?P<uidb64>[0-9A-Za-z_\-]+)/(?P<token>.+)/$', password_reset_confirm,
                {'template_name': 'customer/password_reset_verified.html'}, name='password_reset_confirm'),
            url(r'^password/reset/complete/$', password_reset_complete,
                {'template_name': 'customer/password_reset_success.html'},
                name='password_reset_complete'),

]



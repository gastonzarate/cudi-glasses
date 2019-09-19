from django.urls import path
from glasses.views import CreateLens, Support, ThankYou, PaymentFailed

urlpatterns = [
    path('crear/lentes/', CreateLens.as_view(), name='create_glasses'),
    path('soporte/', Support.as_view(), name='support'),
    path('gracias/', ThankYou.as_view(), name='thank_you'),
    path('pago/fallido/', PaymentFailed.as_view(), name='payment_failed'),
]



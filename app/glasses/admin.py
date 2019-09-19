from django.contrib import admin
from glasses.models import Color,LensFrame,StateOrden,Order,DetailOrder

admin.site.register(Color)
admin.site.register(LensFrame)
admin.site.register(StateOrden)
admin.site.register(Order)
admin.site.register(DetailOrder)
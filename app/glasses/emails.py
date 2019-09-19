from django.contrib.sites.models import Site
from django.urls import reverse
from apps.customer.models import CommunicationEventType
from apps.customer.utils import Dispatcher


def email_subscribe_creator(creator):
    commtype_code = 'subscribe_creator'
    url = Site.objects.get_current().domain + reverse('promotions:faqs')
    context = {'creator': creator,'url':url}

    try:
        event_type = CommunicationEventType.objects.get(code=commtype_code)
    except CommunicationEventType.DoesNotExist:
        messages = CommunicationEventType.objects.get_and_render(commtype_code, context)
    else:
        messages = event_type.get_messages(context)
    if messages and messages['body']:
        Dispatcher().dispatch_anonymous_messages(creator.get_email(), messages)

from django.contrib.sites.models import Site
from django.urls import reverse
from apps.customer.models import CommunicationEventType
from apps.customer.utils import Dispatcher


def email_confirm_email(code,user):
    commtype_code = 'confirm_email'
    url = Site.objects.get_current().domain + reverse('customer:signup_verify') + '?code=' + str(code.code)
    context = {'user': user,'url':url}

    try:
        event_type = CommunicationEventType.objects.get(code=commtype_code)
    except CommunicationEventType.DoesNotExist:
        messages = CommunicationEventType.objects.get_and_render(commtype_code, context)
    else:
        messages = event_type.get_messages(context)

    if messages and messages['body']:
        Dispatcher().dispatch_user_messages(user, messages)

def email_welcome(user):
    commtype_code = 'welcome'
    url = Site.objects.get_current().domain + reverse('customer:signup_verify')
    context = {'user': user,'url':url}

    try:
        event_type = CommunicationEventType.objects.get(code=commtype_code)
    except CommunicationEventType.DoesNotExist:
        messages = CommunicationEventType.objects.get_and_render(commtype_code, context)
    else:
        messages = event_type.get_messages(context)

    if messages and messages['body']:
        Dispatcher().dispatch_user_messages(user, messages)

from django.conf import settings
from apps.customer.models import CommunicationEventType
from apps.customer.utils import Dispatcher


def email_support(name,email,description):
    commtype_code = 'support_check'
    context = {'name': name, 'email': email,'description':description}

    try:
        event_type = CommunicationEventType.objects.get(code=commtype_code)
    except CommunicationEventType.DoesNotExist:
        messages = CommunicationEventType.objects.get_and_render(commtype_code, context)
    else:
        messages = event_type.get_messages(context)
    if messages and messages['body']:
        Dispatcher().dispatch_anonymous_messages(settings.EMAIL_HOST_USER, messages)

    commtype_code = 'support_confirmation'

    try:
        event_type = CommunicationEventType.objects.get(code=commtype_code)
    except CommunicationEventType.DoesNotExist:
        messages = CommunicationEventType.objects.get_and_render(commtype_code, context)
    else:
        messages = event_type.get_messages(context)
    if messages and messages['body']:
        Dispatcher().dispatch_anonymous_messages(email, messages)

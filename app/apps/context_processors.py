from django.conf import settings
from django.utils.functional import SimpleLazyObject
from django.contrib.sites.shortcuts import get_current_site

def debug(context):
  return {'debug': settings.DEBUG}

def site(request):
  site = SimpleLazyObject(lambda: get_current_site(request))
  protocol = 'https' if request.is_secure() else 'http'

  return {
    'site': site,
    'site_root': SimpleLazyObject(lambda: "{0}://{1}".format(protocol, site.domain)),
  }

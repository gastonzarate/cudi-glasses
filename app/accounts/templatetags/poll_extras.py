import math
from django import template

register = template.Library()

@register.filter
def div(value, arg):
    try:
        return int(value) / int(arg)
    except (ValueError, ZeroDivisionError):
        return None@register.filter

@register.filter
def div_int(value, arg):
    try:
        return math.ceil(int(value) / int(arg))
    except (ValueError, ZeroDivisionError):
        return None
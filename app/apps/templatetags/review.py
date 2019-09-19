from django import template


register = template.Library()


@register.simple_tag
def positive_vote_for(request, review):
    return request.user.is_authenticated and review.positive_vote_for(request.user)

@register.simple_tag
def negative_vote_for(request, review):
    return request.user.is_authenticated and review.negative_vote_for(request.user)

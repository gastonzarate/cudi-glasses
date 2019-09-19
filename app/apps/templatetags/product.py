from django import template
register = template.Library()

@register.simple_tag(name="get_products_category")
def get_products_category(category,start,end):
    return category.get_products(start,end)


@register.simple_tag
def price_product_discount(request, product):
    strategy = request.strategy.fetch_for_product(product)
    if product.is_parent:
        strategy = request.strategy.fetch_for_parent(product)
    price = product.get_discount_price(strategy.price.incl_tax)
    return ("%.2f" % price).replace(".",",")

@register.simple_tag
def is_favorite(request, product):
    return (request.user.is_authenticated() and request.user.get_wishlist().have_product(product))



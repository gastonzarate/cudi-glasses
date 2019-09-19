import math
import zlib
from django.conf import settings
from oscar.core.compat import AUTH_USER_MODEL
from django.core.exceptions import PermissionDenied, ObjectDoesNotExist
from django.db.models import Sum
from django.utils.encoding import smart_text
from django.db import models
from apps.basket.managers import OpenBasketManager, SavedBasketManager
from apps.basket.utils import LineOfferConsumer
from apps.offer.results import OfferApplications
from oscar.core.utils import get_default_currency
from oscar.models.fields.slugfield import SlugField
from django.utils.translation import gettext_lazy as _
from oscar.templatetags.currency_filters import currency
from django.utils.timezone import now
from apps.catalogue.models import Color
from decimal import Decimal as D

from glasses.models import Creator


class Basket(models.Model):
    """
        Basket object
    """
    # Baskets can be anonymously owned - hence this field is nullable.  When a
    # anon user signs in, their two baskets are merged.
    owner = models.ForeignKey(
        AUTH_USER_MODEL,
        null=True,
        related_name='baskets',
        on_delete=models.CASCADE,
        verbose_name=_("Owner"))

    # Basket statuses
    # - Frozen is for when a basket is in the process of being submitted
    #   and we need to prevent any changes to it.
    OPEN, MERGED, SAVED, FROZEN, SUBMITTED = (
        "Open", "Merged", "Saved", "Frozen", "Submitted")
    STATUS_CHOICES = (
        (OPEN, _("Open - currently active")),
        (MERGED, _("Merged - superceded by another basket")),
        (SAVED, _("Saved - for items to be purchased later")),
        (FROZEN, _("Frozen - the basket cannot be modified")),
        (SUBMITTED, _("Submitted - has been ordered at the checkout")),
    )
    status = models.CharField(
        _("Status"), max_length=128, default=OPEN, choices=STATUS_CHOICES)

    #Creator assigned for the orden
    creator = models.ForeignKey(Creator,null=True,blank=True)

    # A basket can have many vouchers attached to it.  However, it is common
    # for sites to only allow one voucher per basket - this will need to be
    # enforced in the project's codebase.
    vouchers = models.ManyToManyField(
        'voucher.Voucher', verbose_name=_("Vouchers"), blank=True)

    date_created = models.DateTimeField(_("Date created"), auto_now_add=True)
    date_merged = models.DateTimeField(_("Date merged"), null=True, blank=True)
    date_submitted = models.DateTimeField(_("Date submitted"), null=True,
                                          blank=True)

    # Only if a basket is in one of these statuses can it be edited
    editable_statuses = (OPEN, SAVED)

    #Whether this order should shipping
    shipping = models.BooleanField(default=False)

    class Meta:
        app_label = 'basket'
        verbose_name = _('Basket')
        verbose_name_plural = _('Baskets')

    objects = models.Manager()
    open = OpenBasketManager()
    saved = SavedBasketManager()

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)

        # We keep a cached copy of the basket lines as we refer to them often
        # within the same request cycle.  Also, applying offers will append
        # discount data to the basket lines which isn't persisted to the DB and
        # so we want to avoid reloading them as this would drop the discount
        # information.
        self._lines = None
        self.offer_applications = OfferApplications()

    def __str__(self):
        return _(
            "%(status)s basket (owner: %(owner)s, lines: %(num_lines)d)") \
               % {'status': self.status,
                  'owner': self.owner,
                  'num_lines': self.num_lines}



    # ============
    # Quantity
    # ============

    def all_lines(self):
        """
        Return a cached set of basket lines.

        This is important for offers as they alter the line models and you
        don't want to reload them from the DB as that information would be
        lost.
        """
        if self.id is None:
            return self.lines.none()
        if self._lines is None:
            self._lines = (
                self.lines
                    .select_related('product')
                    .prefetch_related(
                    'attributes', 'product__images')
                    .order_by(self._meta.pk.name))
        return Line.objects.filter(delete=False,basket=self)

    def max_allowed_quantity(self):
        """
        Returns maximum product quantity, that can be added to the basket
        with the respect to basket quantity threshold.
        """
        basket_threshold = settings.OSCAR_MAX_BASKET_QUANTITY_THRESHOLD
        if basket_threshold:
            total_basket_quantity = self.num_items
            max_allowed = basket_threshold - total_basket_quantity
            return max_allowed, basket_threshold
        return None, None

    def is_quantity_allowed(self, qty):
        """
        Test whether the passed quantity of items can be added to the basket
        """
        # We enforce a max threshold to prevent a DOS attack via the offers
        # system.
        max_allowed, basket_threshold = self.max_allowed_quantity()
        if max_allowed is not None and qty > max_allowed:
            return False, _(
                "Due to technical limitations we are not able "
                "to ship more than %(threshold)d items in one order.") \
                   % {'threshold': basket_threshold}
        return True, None

    # ============
    # Manipulation
    # ============


    def empty_basket(self):
        """
        Remove all lines from basket.
        """
        if self.status == self.FROZEN:
            raise PermissionDenied("Un carrito congelado no puede ser vaciado")

        for line in self.all_lines():
            line.mark_as_deleted_or_undeleted()
        return True

    def add_product(self, product, color, size,volume_wall,volume_infill,infill,wall_thickness, quantity=1,options=None):
        """
        Add a product to the basket

        The 'options' list should contains dicts with keys 'option' and 'value'
        which link the relevant product.Option model and string value
        respectively.

        Returns (line, created).
          line: the matching basket line
          created: whether the line was created or updated

        """
        if options is None:
            options = []
        if not self.id:
            self.save()

        # Line reference is used to distinguish between variations of the same
        # product (eg T-shirts with different personalisations)
        line_ref = self._create_line_reference(
            product, [{"option":"color","value":color.id},{"option":"size","value":size}])

        # Determine price to store (if one exists).  It is only stored for
        # audit and sometimes caching.
        defaults = {
            'quantity': quantity,
            'price_excl_tax': product.get_price_excl_tax(color,volume_wall,volume_infill,size),
            'volume_wall':volume_wall,
            'volume_infill':volume_infill,
        }


        line, created = self.lines.get_or_create(
            line_reference=line_ref,
            product=product,
            basket=self,
            color=color,
            size=size,
            infill=infill,
            wall_thickness=wall_thickness,
            defaults=defaults)
        if created:
            for option_dict in options:
                line.attributes.create(option=option_dict['option'],
                                       value=option_dict['value'])
        else:
            line.quantity = max(0, line.quantity + quantity)
            line.mark_as_deleted_or_undeleted()
            line.save()
        self.reset_offer_applications()

        # Returning the line is useful when overriding this method.
        return line, created

    add_product.alters_data = True
    add = add_product

    def applied_offers(self):
        """
        Return a dict of offers successfully applied to the basket.

        This is used to compare offers before and after a basket change to see
        if there is a difference.
        """
        return self.offer_applications.offers

    def reset_offer_applications(self):
        """
        Remove any discounts so they get recalculated
        """
        self.offer_applications = OfferApplications()
        self._lines = None

    def merge_line(self, line, add_quantities=True):
        """
        For transferring a line from another basket to this one.

        This is used with the "Saved" basket functionality.
        """
        try:
            existing_line = self.lines.get(line_reference=line.line_reference)
        except ObjectDoesNotExist:
            # Line does not already exist - reassign its basket
            line.basket = self
            line.save()
        else:
            # Line already exists - assume the max quantity is correct and
            # delete the old
            if add_quantities:
                existing_line.quantity += line.quantity
            else:
                existing_line.quantity = max(existing_line.quantity,
                                             line.quantity)
            existing_line.save()
            line.delete()
        finally:
            self._lines = None

    merge_line.alters_data = True

    def merge(self, basket, add_quantities=True):
        """
        Merges another basket with this one.

        :basket: The basket to merge into this one.
        :add_quantities: Whether to add line quantities when they are merged.
        """
        # Use basket.lines.all instead of all_lines as this function is called
        # before a strategy has been assigned.
        for line_to_merge in basket.lines.all():
            self.merge_line(line_to_merge, add_quantities)
        basket.status = self.MERGED
        basket.date_merged = now()
        basket._lines = None
        basket.save()
        # Ensure all vouchers are moved to the new basket
        for voucher in basket.vouchers.all():
            basket.vouchers.remove(voucher)
            self.vouchers.add(voucher)

    merge.alters_data = True

    def freeze(self):
        """
        Freezes the basket so it cannot be modified.
        """
        self.status = self.FROZEN
        self.save()

    freeze.alters_data = True

    def thaw(self):
        """
        Unfreezes a basket so it can be modified again
        """
        self.status = self.OPEN
        self.save()

    thaw.alters_data = True

    def submit(self):
        """
        Mark this basket as submitted
        """
        self.status = self.SUBMITTED
        self.date_submitted = now()
        self.save()

    submit.alters_data = True

    # Kept for backwards compatibility
    set_as_submitted = submit

    def is_shipping_required(self):
        """
        Test whether the order should shipping.
        """
        if self.shipping:
            return True
        return False

    # =======
    # Helpers
    # =======

    def _create_line_reference(self, product, options):
        """
        Returns a reference string for a line based on the item
        and its options.
        """
        repr_options = [{'option': repr(option['option']), 'value': repr(option['value'])} for option in options]
        return "%s_%s" % (product.id, zlib.crc32(repr(repr_options).encode('utf8')))

    def _get_total(self, property):
        """
        For executing a named method on each line of the basket
        and returning the total.
        """
        total = D('0.00')
        for line in self.all_lines():
            try:
                total += getattr(line, property)
            except ObjectDoesNotExist:
                # Handle situation where the product may have been deleted
                pass
            except TypeError:
                # Handle Unavailable products with no known price
                pass
        return total

    # ==========
    # Properties
    # ==========

    #Return the time in hours of print the order in two glasses
    def get_time_in_hours(self):
        printer_1 = 0
        printer_2 = 0
        for line in self.all_lines():
            try:
                if printer_1<printer_2:
                    printer_1+=line.get_time()
                else:
                    printer_2+=line.get_time()
            except ObjectDoesNotExist:
                # Handle situation where the product may have been deleted
                pass
            except TypeError:
                # Handle Unavailable products with no known price
                pass
        return printer_1 if printer_1>printer_2 else printer_2

    def get_size_package_mercado_envios(self):
        x=0
        y=0
        z=0
        weight = 0
        for line in self.all_lines():
            try:
                weight+= line.get_weight()*line.get_quantity()
                x+=line.get_x_product()*line.get_quantity()
                y+=line.get_y_product()*line.get_quantity()
                z+=line.get_z_product()*line.get_quantity()
            except ObjectDoesNotExist:
                # Handle situation where the product may have been deleted
                pass
            except TypeError:
                # Handle Unavailable products with no known price
                pass
        x=x/10
        y=y/10
        z=z/10
        return "%ix%ix%i,%i" %(int(x),int(y),int(z),weight)

    def get_total(self):
        total=0
        for line in self.all_lines():
            try:
                total+=line.subtotal()
            except ObjectDoesNotExist:
                # Handle situation where the product may have been deleted
                pass
            except TypeError:
                # Handle Unavailable products with no known price
                pass
        return total


    def total_with_discounts(self):
        total=0
        for line in self.all_lines():
            try:
                total+=line.subtotal()
            except ObjectDoesNotExist:
                # Handle situation where the product may have been deleted
                pass
            except TypeError:
                # Handle Unavailable products with no known price
                pass
        total=float(total)-self.discounts()
        if total<1:
            total=1
        return total

    def discounts(self):
        discounts=0
        for offer in self.voucher_discounts:
            try:
                discounts+=float(offer["result"].discount)
            except ObjectDoesNotExist:
                # Handle situation where the product may have been deleted
                pass
            except TypeError:
                # Handle Unavailable products with no known price
                pass
        if(discounts>1000):
            discounts=1000

        total = self.get_total()
        rest = float(total)-discounts
        if (rest)<1:
            discounts-= 1-rest

        return discounts



    @property
    def is_empty(self):
        """
        Test if this basket is empty
        """
        return self.id is None or self.num_lines == 0

    @property
    def total_discount(self):
        """
          Return the sum of discounts
        """
        return self._get_total('discount_value')

    @property
    def total_excl_tax(self):
        """
          Return the sum price excl tax
        """
        return self._get_total('price_excl_tax')

    @property
    def is_tax_known(self):
        """
          Return if the tax is known
        """
        return False

    @property
    def offer_discounts(self):
        """
        Return basket discounts from non-voucher sources.  Does not include
        shipping discounts.
        """
        return self.offer_applications.offer_discounts

    @property
    def voucher_discounts(self):
        """
        Return discounts from vouchers
        """
        return self.offer_applications.voucher_discounts

    @property
    def has_shipping_discounts(self):
        return len(self.shipping_discounts) > 0

    @property
    def shipping_discounts(self):
        """
        Return discounts from vouchers
        """
        return self.offer_applications.shipping_discounts

    @property
    def post_order_actions(self):
        """
        Return discounts from vouchers
        """
        return self.offer_applications.post_order_actions

    @property
    def grouped_voucher_discounts(self):
        """
        Return discounts from vouchers but grouped so that a voucher which
        links to multiple offers is aggregated into one object.
        """
        return self.offer_applications.grouped_voucher_discounts


    @property
    def total(self):
        """
        Return total price excluding tax and discounts
        """
        return float(self._get_total('subtotal'))

    @property
    def num_lines(self):
        """Return number of lines"""
        return self.all_lines().count()

    @property
    def num_items(self):
        """Return number of items"""
        return sum(line.quantity for line in self.lines.all())

    @property
    def num_items_without_discount(self):
        num = 0
        for line in self.all_lines():
            num += line.quantity_without_discount
        return num

    @property
    def num_items_with_discount(self):
        num = 0
        for line in self.all_lines():
            num += line.quantity_with_discount
        return num

    @property
    def time_before_submit(self):
        if not self.date_submitted:
            return None
        return self.date_submitted - self.date_created

    @property
    def time_since_creation(self, test_datetime=None):
        if not test_datetime:
            test_datetime = now()
        return test_datetime - self.date_created

    @property
    def contains_a_voucher(self):
        if not self.id:
            return False
        return self.vouchers.exists()

    @property
    def is_submitted(self):
        return self.status == self.SUBMITTED

    @property
    def can_be_edited(self):
        """
        Test if a basket can be edited
        """
        return self.status in self.editable_statuses

    @property
    def currency(self):
        # Since all lines should have the same currency, return the currency of
        # the first one found.
        for line in self.all_lines():
            return line.price_currency

    # =============
    # Query methods
    # =============


    def set_shipping(self,shipping):
        self.shipping = shipping

    def get_shipping(self):
        return self.shipping if self.creator and self.owner and self.owner.get_postal_code() else False

    def get_creator(self):
        return self.creator

    def get_owner(self):
        return self.owner

    def set_creator(self,creator):
        self.creator = creator
        self.save()

    def similar_products(self):
        """
            Return similar products for detail page
        """
        products = []
        while len(products)<7:
            for line in self.all_lines():
                products.append(line.get_product().similar_products(1))
                if len(products)>6:
                    break;
        return products

    def contains_voucher(self, code):
        """
        Test whether the basket contains a voucher with a given code
        """
        if self.id is None:
            return False
        try:
            self.vouchers.get(code=code)
        except ObjectDoesNotExist:
            return False
        else:
            return True

    def product_quantity(self, product):
        """
        Return the quantity of a product in the basket

        The basket can contain multiple lines with the same product, but
        different options and stockrecords. Those quantities are summed up.
        """
        matching_lines = self.lines.filter(product=product)
        quantity = matching_lines.aggregate(Sum('quantity'))['quantity__sum']
        return quantity or 0

    def line_quantity(self, product, stockrecord, options=None):
        """
        Return the current quantity of a specific product and options
        """
        ref = self._create_line_reference(product, stockrecord, options)
        try:
            return self.lines.get(line_reference=ref).quantity
        except ObjectDoesNotExist:
            return 0



class Line(models.Model):
    """A line of a basket (product and a quantity)

        Common approaches on ordering basket lines:

            a) First added at top. That's the history-like approach; new items are
               added to the bottom of the list. Changing quantities doesn't impact
               position.
               Oscar does this by default. It just sorts by Line.pk, which is
               guaranteed to increment after each creation.

            b) Last modified at top. That means items move to the top when you add
               another one, and new items are added to the top as well.  Amazon
               mostly does this, but doesn't change the position when you update
               the quantity in the basket view.
               To get this behaviour, add a date_updated field, change
               Meta.ordering and optionally do something similar on wishlist lines.
               Order lines should already be created in the order of the basket
               lines, and are sorted by their primary key, so no changes should be
               necessary there.

    """
    color = models.ForeignKey(Color)
    size = models.FloatField(default=100)
    volume_wall=models.FloatField()
    volume_infill=models.FloatField()
    wall_thickness=models.FloatField()
    infill=models.FloatField()

    basket = models.ForeignKey(
        'basket.Basket',
        on_delete=models.CASCADE,
        related_name='lines',
        verbose_name=_("Basket"))

    # This is to determine which products belong to the same line
    # We can't just use product.id as you can have customised products
    # which should be treated as separate lines.  Set as a
    # SlugField as it is included in the path for certain views.
    line_reference = SlugField(
        _("Line Reference"), max_length=128, db_index=True)

    product = models.ForeignKey(
        'catalogue.Product',
        on_delete=models.CASCADE,
        related_name='basket_lines',
        verbose_name=_("Product"))


    quantity = models.PositiveIntegerField(_('Quantity'), default=1)

    # We store the unit price incl tax of the product when it is first added to
    # the basket.  This allows us to tell if a product has changed price since
    # a person first added it to their basket.
    price_currency = models.CharField(
        _("Currency"), max_length=12, default=get_default_currency)
    price_excl_tax = models.DecimalField(
        _('Price excl. Tax'), decimal_places=2, max_digits=12,
        null=True)
    price_incl_tax = models.DecimalField(
        _('Price incl. Tax'), decimal_places=2, max_digits=12, null=True)

    # Track date of first addition
    date_created = models.DateTimeField(_("Date Created"), auto_now_add=True)

    delete = models.BooleanField(default=False)

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        # Instance variables used to persist discount information
        self._discount= D('0.00')
        self.consumer = LineOfferConsumer(self)

    class Meta:
        app_label = 'basket'
        # Enforce sorting by order of creation.
        ordering = ['date_created', 'pk']
        unique_together = ("basket", "line_reference")
        verbose_name = _('Basket line')
        verbose_name_plural = _('Basket lines')

    def __str__(self):
        return _(
            "Basket #%(basket_id)d, Product #%(product_id)d, quantity"
            " %(quantity)d") % {'basket_id': self.basket.pk,
                                'product_id': self.product.pk,
                                'quantity': self.quantity}


    def save(self, *args, **kwargs):
        if not self.basket.can_be_edited:
            raise PermissionDenied(
                _("No puedes modificar un carrito %s") % (
                    self.basket.status.lower(),))
        return super().save(*args, **kwargs)

    # =============
    # Offer methods
    # =============

    def clear_discount(self):
        """
        Remove any discounts from this line.
        """
        self._discount_excl_tax = D('0.00')
        self._discount_incl_tax = D('0.00')
        self.consumer = LineOfferConsumer(self)

    def discount(self, discount_value, affected_quantity,
                 offer=None):
        """
        Apply a discount to this line
        """
        self._discount+= discount_value
        self.consume(affected_quantity, offer=offer)

    def consume(self, quantity, offer=None):
        """
        Mark all or part of the line as 'consumed'

        Consumed items are no longer available to be used in offers.
        """
        self.consumer.consume(quantity, offer=offer)


    # =======
    # Helpers
    # =======

    def mark_as_deleted_or_undeleted(self):
        self.delete = not self.delete
        self.save()

    def get_weight(self):
        return math.ceil(self.color.get_material().weigth(self.volume_infill+self.volume_wall))

    def get_time(self):
        return math.ceil(self.color.get_material().printing_time(self.volume_wall,self.volume_infill,self.product.height(self.scale())))*self.quantity

    def get_x_product(self):
        return self.size * float(self.get_product().get_size_x()) / 100

    def get_y_product(self):
        return self.size * float(self.get_product().get_size_y()) / 100

    def get_z_product(self):
        return self.size * float(self.get_product().get_size_z()) / 100

    def get_x_product_round(self):
        return "{0:.2f}".format(self.get_x_product())

    def get_y_product_round(self):
        return "{0:.2f}".format(self.get_y_product())

    def get_z_product_round(self):
        return "{0:.2f}".format(self.get_z_product())

    def get_infill_text(self):
        text =""
        if self.infill==0 and self.wall_thickness==0.9:
            return _("Resistencia: Baja")
        elif self.infill==15 and self.wall_thickness==0.9:
            return _("Resistencia: Óptima")
        elif self.infill==30 and self.wall_thickness==1.2:
            return _("Resistencia: Resistente")
        elif self.infill==100 and self.wall_thickness==1.2:
            return _("Resistencia: Máxima")
        else:
            return _("Resistencia: %s%% de Relleno - %smm de Paredes" %("{0:.2f}".format(self.infill),"{0:.2f}".format(self.wall_thickness,2)))

    def get_quantity(self):
        return self.quantity

    def set_quantity(self, quantity):
        self.quantity = quantity
        self.save()

    def is_delete(self):
        return self.delete

    def get_price(self):
        return self.product.get_price( self.volume_wall, self.volume_infill, self.color,self.scale())

    def scale(self):
        return self.size/100

    def subtotal(self):
        return (self.price_excl_tax*self.quantity) - self.discount_value

    def subtotal_whitout_discount(self):
        return self.price_excl_tax*self.quantity

    def get_discount(self):
        return self.discount_value

    def get_size(self):
        return self.size

    def get_color(self):
        return self.color

    def get_volume_wall(self):
        return self.volume_wall

    def get_volume_infill(self):
        return self.volume_infill

    def get_wall_thickness(self):
        return self.wall_thickness

    def get_infill(self):
        return self.infill

    def get_product(self):
        return self.product

    def get_basket(self):
        return self.basket

    # ===============
    # Offer Discounts
    # ===============

    def has_offer_discount(self, offer):
        return self.consumer.consumed(offer) > 0

    def quantity_with_offer_discount(self, offer):
        return self.consumer.consumed(offer)

    def quantity_without_offer_discount(self, offer):
        return self.consumer.available(offer)

    def is_available_for_offer_discount(self, offer):
        return self.consumer.available(offer) > 0

    # ==========
    # Properties
    # ==========

    @property
    def has_discount(self):
        return bool(self.consumer.consumed())

    @property
    def quantity_with_discount(self):
        return self.consumer.consumed()

    @property
    def quantity_without_discount(self):
        return self.consumer.available()

    @property
    def is_available_for_discount(self):
        # deprecated
        return self.consumer.available() > 0

    @property
    def discount_value(self):
        return self._discount

    @property
    def unit_effective_price(self):
        """
        The price to use for offer calculations
        """
        return self.get_price()


    @property
    def description(self):
        d = smart_text(self.product)
        ops = []
        for attribute in self.attributes.all():
            ops.append("%s = '%s'" % (attribute.option.name, attribute.value))
        if ops:
            d = "%s (%s)" % (d, ", ".join(ops))
        return d

    def get_warning(self):
        """
        Return a warning message about this basket line if one is applicable

        This could be things like the price has changed
        """

        # Compare current price to price when added to basket
        current_price_excl_tax = self.get_price()
        if current_price_excl_tax != float(self.price_excl_tax):
            product_prices = {
                'product': self.product.get_title(),
                'old_price': currency(self.price_excl_tax),
                'new_price': currency(current_price_excl_tax)
            }
            if current_price_excl_tax > self.price_excl_tax:
                warning = _("Hemos actualizado el precio de <b>%(product)s.</b>")
                return warning % product_prices
            else:
                warning = _("El producto '%(product)s' ahora es mas barato, ¡Aprovéchalo!")
                return warning % product_prices



class LineAttribute(models.Model):
    """
    An attribute of a basket line
    """
    line = models.ForeignKey(
        'basket.Line',
        on_delete=models.CASCADE,
        related_name='attributes',
        verbose_name=_("Linea"))
    option = models.ForeignKey(
        'catalogue.Option',
        on_delete=models.CASCADE,
        verbose_name=_("Opcion"))
    value = models.CharField(_("Valor"), max_length=255)

    class Meta:
        app_label = 'basket'
        verbose_name = _('Aributo de linea')
        verbose_name_plural = _('Atributos de linea')

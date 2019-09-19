from django.db import models
from django.db.models import Count, Sum
from django.urls import reverse
from oscar.apps.catalogue.reviews.abstract_models import AbstractVote, AbstractProductReview
from oscar.apps.catalogue.reviews.managers import ProductReviewQuerySet
from oscar.apps.catalogue.reviews.utils import get_default_review_status
from oscar.core.compat import AUTH_USER_MODEL
from django.core.exceptions import ValidationError
from django.utils.translation import gettext_lazy as _

class ProductReview(AbstractProductReview):
    """
      A review of a product

      Reviews can belong to a user or be anonymous.
      """

    product = models.ForeignKey(
        'catalogue.Product', related_name='reviews', null=True,
        on_delete=models.CASCADE)

    # Scores are between 0 and 5
    SCORE_CHOICES = tuple([(x, x) for x in range(1, 6)])
    score = models.SmallIntegerField(_("Puntuacion"), choices=SCORE_CHOICES)

    body = models.TextField(_("Mensaje"))

    # User information.
    user = models.ForeignKey(
        AUTH_USER_MODEL,
        blank=True,
        null=True,
        on_delete=models.CASCADE,
        related_name='reviews')

    homepage = models.URLField(_("URL"), blank=True)

    FOR_MODERATION, APPROVED, REJECTED = 0, 1, 2
    STATUS_CHOICES = (
        (FOR_MODERATION, _("Requiere moderacion")),
        (APPROVED, _("Aprovado")),
        (REJECTED, _("Rechazado")),
    )
    title = models.CharField(null=True,blank=True,max_length=1)

    status = models.SmallIntegerField(
        _("Estado"), choices=STATUS_CHOICES, default=get_default_review_status)

    # Denormalised vote totals
    total_votes = models.IntegerField(
        _("Total Votes"), default=0)  # upvotes + down votes
    delta_votes = models.IntegerField(
        _("Delta Votes"), default=0, db_index=True)  # upvotes - down votes

    date_created = models.DateTimeField(auto_now_add=True)

    # Managers
    objects = ProductReviewQuerySet.as_manager()

    class Meta:
        app_label = 'reviews'
        ordering = ['-delta_votes', 'id']
        unique_together = (('product', 'user'),)
        verbose_name = _('Product review')
        verbose_name_plural = _('Product reviews')

    def get_score(self):
        return self.score

    def get_body(self):
        return self.body

    def calculate_rating(self):
        """
        Calculate rating value
        """
        result = self.reviews.filter(
            status=self.reviews.model.APPROVED
        ).aggregate(
            sum=Sum('score'), count=Count('id')).order_by("date_created")
        reviews_sum = result['sum'] or 0
        reviews_count = result['count'] or 0
        rating = None
        if reviews_count > 0:
            rating = float(reviews_sum) / reviews_count
        return rating

    def get_absolute_url(self):
        kwargs = {
            'product_slug': self.product.slug,
            'product_pk': self.product.id,
            'pk': self.id
        }
        return reverse('catalogue:reviews-detail', kwargs=kwargs)

    def __str__(self):
        return self.body

    def delete_vote(self,user):
        Vote.objects.filter(user=user,review=self).delete()
        self.update_totals()


    def clean(self):
        self.body = self.body.strip()
        if not self.user and not (self.name and self.email):
            raise ValidationError(
                _("Comentarios anonimos deben tener email y nombre"))

    def vote_up(self, user):
        self.votes.create(user=user, delta=AbstractVote.UP)

    def set_user(self,user):
        self.user = user

    def vote_down(self, user):
        self.votes.create(user=user, delta=AbstractVote.DOWN)

    def save(self, *args, **kwargs):
        super().save(*args, **kwargs)
        self.product.update_rating()

    def delete(self, *args, **kwargs):
        super().delete(*args, **kwargs)
        if self.product is not None:
            self.product.update_rating()

    # Properties

    @property
    def is_anonymous(self):
        return self.user is None

    @property
    def pending_moderation(self):
        return self.status == self.FOR_MODERATION

    @property
    def is_approved(self):
        return self.status == self.APPROVED

    @property
    def is_rejected(self):
        return self.status == self.REJECTED

    @property
    def has_votes(self):
        return self.total_votes > 0

    @property
    def num_up_votes(self):
        """Returns the total up votes"""
        return int((self.total_votes + self.delta_votes) / 2)

    @property
    def num_down_votes(self):
        """Returns the total down votes"""
        return int((self.total_votes - self.delta_votes) / 2)

    @property
    def reviewer_name(self):
        if self.user:
            name = self.user.get_full_name()
            return name if name else _('Anonimo')
        else:
            return self.name

    def get_user(self):
        return self.user

    def get_score(self):
        return self.score

    def get_date_from(self):
        return ("%i/%i/%i") %(self.date_created.day,
                              self.date_created.month,
                              self.date_created.year)

    def positive_vote_for(self,user):
        return Vote.objects.filter(user=user,review=self,delta=AbstractVote.UP).exists()

    def negative_vote_for(self,user):
        return Vote.objects.filter(user=user,review=self,delta=AbstractVote.DOWN).exists()

    # Helpers

    def update_totals(self):
        """
        Update total and delta votes
        """
        result = self.votes.aggregate(
            score=Sum('delta'), total_votes=Count('id'))
        self.total_votes = result['total_votes'] or 0
        self.delta_votes = result['score'] or 0
        self.save()

    def can_user_vote(self, user):
        """
        Test whether the passed user is allowed to vote on this
        review
        """
        if not user.is_authenticated:
            return False, _("Solo usuarios pueden votar")
        vote = self.votes.model(review=self, user=user, delta=1)
        try:
            vote.full_clean()
        except ValidationError as e:
            return False, "%s" % e
        return True, ""

class Vote(AbstractVote):
    """
    Records user ratings as yes/no vote.

    * Only signed-in users can vote.
    * Each user can vote only once.
    """
    review = models.ForeignKey(
        'reviews.ProductReview',
        on_delete=models.CASCADE,
        related_name='votes')
    user = models.ForeignKey(
        AUTH_USER_MODEL,
        related_name='review_votes',
        on_delete=models.CASCADE)
    UP, DOWN = 1, -1
    VOTE_CHOICES = (
        (UP, _("Up")),
        (DOWN, _("Down"))
    )
    delta = models.SmallIntegerField(_('Delta'), choices=VOTE_CHOICES)
    date_created = models.DateTimeField(auto_now_add=True)

    class Meta:
        app_label = 'reviews'
        ordering = ['-date_created']
        verbose_name = _('Vote')
        verbose_name_plural = _('Votes')

    def __str__(self):
        return "%s vote for %s" % (self.delta, self.review)

    def get_review(self):
        return self.review

    def clean(self):
        if not self.user.id:
            raise ValidationError(_(
                "Solo usuarios logueados pueden votar"))

    def save(self, *args, **kwargs):
        super().save(*args, **kwargs)
        self.review.update_totals()



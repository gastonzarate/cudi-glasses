from django import forms
from apps.catalogue.reviews.models import ProductReview, Vote


class ProductReviewForm(forms.ModelForm):
    class Meta:
        model = ProductReview
        fields = ('score', 'body', 'product')
        widgets={
            'score':forms.HiddenInput()
        }

    def __init__(self, user, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.instance.user = user


class VoteForm(forms.ModelForm):
    class Meta:
        model = Vote
        fields = ('delta','review')

    def __init__(self, user, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.instance.user = user

    @property
    def is_up_vote(self):
        return self.cleaned_data['delta'] == Vote.UP

    @property
    def is_down_vote(self):
        return self.cleaned_data['delta'] == Vote.DOWN


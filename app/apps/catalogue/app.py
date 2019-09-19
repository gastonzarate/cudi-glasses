from oscar.apps.catalogue.reviews.app import application

from apps.catalogue.views import UploadDesign, ProductDetailView, CatalogueView, ProductCategoryView, TestPrice
from apps.offer.views import RangeDetailView
from .ajax import colors_of_material, price_model, GetProductsOfCategories, GetSimilarProducts, UploadModelImage
from django.conf.urls import url
from oscar.core.application import Application


class BaseCatalogueApplication(Application):
    name = 'catalogue'
    detail_view = ProductDetailView
    catalogue_view = CatalogueView
    category_view = ProductCategoryView
    range_view = RangeDetailView
    colors_of_material_view = colors_of_material
    price_model_view = price_model
    upload_design_view = UploadDesign
    test_price_view = TestPrice
    get_products_of_categories = GetProductsOfCategories
    get_similar_products_ajax = GetSimilarProducts
    upload_model_image_ajax = UploadModelImage

    def get_urls(self):
        urls = [
            url(r'^$', self.catalogue_view.as_view(), name='index'),
            url(r'^(?P<product_slug>[\w-]*)_(?P<pk>\d+)/$',
                self.detail_view.as_view(), name='detail'),
            url(r'^category/(?P<category_slug>[\w-]+(/[\w-]+)*)_(?P<pk>\d+)/$',
                self.category_view.as_view(), name='category'),
            url(r'^ranges/(?P<slug>[\w-]+)/$',
                self.range_view.as_view(), name='range'),
            url(r'^get_similar_products/$', self.get_similar_products_ajax.as_view(), name='get_similar_products'),
            url(r'^upload_model_image/$', self.upload_model_image_ajax.as_view(), name='upload_model_image'),
            url(r'^colors_of_material/$', self.colors_of_material_view.as_view(), name='colors_of_material'),
            url(r'^price_model/$', self.price_model_view.as_view(), name='price_model'),
            url(r'^upload/my/design/$', self.upload_design_view.as_view(), name='upload_design'),
            url(r'^test/price/$', self.test_price_view.as_view(), name='test_price'),
            url(r'^get_products_of_categories/$', self.get_products_of_categories.as_view(),
                name='get_products_of_categories'),
        ]
        return self.post_process_urls(urls)


class ReviewsApplication(Application):
    name = None
    reviews_app = application

    def get_urls(self):
        urlpatterns = super().get_urls()
        urlpatterns += [
            url(r'^(?P<product_slug>[\w-]*)_(?P<product_pk>\d+)/reviews/',
                self.reviews_app.urls)
        ]
        return self.post_process_urls(urlpatterns)


class CatalogueApplication(BaseCatalogueApplication, ReviewsApplication):
    """
    Composite class combining Products with Reviews
    """

application = CatalogueApplication()
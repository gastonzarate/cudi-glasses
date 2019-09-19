import base64
from datetime import datetime

from django.conf import settings
from django.core.serializers import serialize
from django.http import JsonResponse
from django.shortcuts import get_object_or_404
from django.views import View
from django.utils.translation import gettext as _
from apps.catalogue.forms import PriceForm, CategorieOfProductForm, GetSimilarProductsForm, ImageModelForm
from apps.catalogue.models import Material, Color, Product
from apps.catalogue.reviews.forms import ProductReviewForm, VoteForm
import boto3

def DataProductsCarousel(user,product):
    return {"has_discount":product.has_discount(),"discount":"-"+str(product.get_discount()),"absolute_url":product.get_absolute_url(),
        "image_primary_url":product.get_primary_image_url(),"title":product.get_title(),"categories": product.get_categories_html(),
        "price": product.get_price(),"id":product.id,"favorite": user.get_wishlist().have_product(product) if user.is_authenticated() else None
        }

class GetProductsOfCategories(View):
    def post(self, request):
        form = CategorieOfProductForm(request.POST)
        response = ""
        products = []
        user = request.user
        if form.is_valid():
            category = form.cleaned_data["category"]
            start = form.cleaned_data["start"]
            end = form.cleaned_data["end"]
            for product in category.get_products(start,end):
                products.append(DataProductsCarousel(user,product))
        else:
            field = "".join(list(form.errors)[0])
            response = form[field].label + ": " + "".join(list(form.errors.values())[0])
        return JsonResponse({"response":response,"products":products,
                             "authenticated": "true" if user.is_authenticated else "false"})

class colors_of_material(View):
    def get(self, request):
        colors = serialize('json', Color.objects.filter(material_id=request.GET.get("id")).order_by("-name"),indent=2,
                           use_natural_foreign_keys=False, use_natural_primary_keys=False)
        material = get_object_or_404(Material,id=request.GET.get("id"))
        return JsonResponse({'description_material':material.get_description(),
                             "name_material":material.get_name(),'colors':colors,'min_size':material.get_min_size(),
                             "max_size_x":material.get_max_size_x(),"max_size_y":material.get_max_size_y(),
                             "max_size_z":material.get_max_size_z()})

class new_review(View):
    def post(self, request):
        product = get_object_or_404(Product, id=request.POST.get("product"))
        user_photo = ""
        score = ""
        user_photo_path = ""
        body = ""
        review_id = ""
        error=True
        user = request.user
        # check permission to leave review
        if product.is_review_permitted(user):
            if not product.has_review_by(user):
                form = ProductReviewForm(user,request.POST)
                if form.is_valid():
                    comment = form.save(commit=False)
                    comment.set_user(request.user)
                    comment.save()
                    error=False

                    user_photo = user.have_photo()
                    user_photo_path = user.path_photo()
                    score = comment.get_score()
                    body = comment.get_body()
                    review_id = comment.id

                    response = _("Se agregó sú comentario.")
                else:
                    response = _("Verifique los campos ingresados.")
            else:
                response = _("Ya escribió un comentario.")
        else:
            response=_("No tiene permisos para escribir un comentario.")
        return JsonResponse({"error":error,"response":response,
                             'user_photo': user_photo, 'user_photo_path': user_photo_path,
                             'score': score, 'body': body, 'review_id': review_id})

class new_vote_review(View):
    def post(self, request):
        error = True
        response =""
        form = VoteForm(request.user,request.POST)
        positive=False
        negative=False
        if form.is_valid():
            vote = form.save(commit=False)
            review = vote.get_review()
            user = request.user
            if form.is_up_vote:
                if review.negative_vote_for(user):
                    review.delete_vote(user)
                    review.vote_up(request.user)
                    positive=True
                elif review.positive_vote_for(user):
                    review.delete_vote(user)
                else:
                    review.vote_up(request.user)
                    positive=True
            elif form.is_down_vote:
                if review.negative_vote_for(user):
                    review.delete_vote(user)
                elif review.positive_vote_for(user):
                    review.delete_vote(user)
                    review.vote_down(request.user)
                    negative=True
                else:
                    review.vote_down(request.user)
                    negative=True
            error = False
            num_up_votes=review.num_up_votes
        else:
            response=form.errors
        return JsonResponse({"error":error,"negative":negative,"positive":positive,"response":response,
                             "num_votes":num_up_votes})
class UploadModelImage(View):
    def post(self, request):
        form = ImageModelForm(request.POST)
        response=""
        url = ""
        if form.is_valid():
            image_base_64 = form.cleaned_data["image_base_64"].split("base64,",1)[1]
            filename = ("images/models/"+form.cleaned_data["title"]+str(datetime.now())+".jpeg").replace(" ","")
            s3 = boto3.resource('s3')
            s3.Bucket(settings.AWS_STORAGE_BUCKET_NAME).put_object(Key=filename, Body=base64.b64decode(image_base_64),ContentEncoding='base64',ContentType='image/jpeg')
            url = "https://cudistation.s3-sa-east-1.amazonaws.com/"+filename
        else:
            field = "".join(list(form.errors)[0])
            response = form[field].label + ": " + "".join(list(form.errors.values())[0])
        return JsonResponse({"response": response,"url":url})


class price_model(View):
    def post(self, request):
        error = True
        response = ""
        printing_time = 0
        weight =0
        price=0
        form = PriceForm(request.POST)
        if form.is_valid():
            volume_wall = form.cleaned_data["volume_wall"]
            volume_infill = form.cleaned_data["volume_infill"]
            height = form.cleaned_data["height"]
            material = form.cleaned_data["material"]
            price = material.costs(volume_wall,volume_infill,height)
            printing_time = material.printing_time(volume_wall,volume_infill,height)
            weight = material.weigth(volume_infill+volume_wall)
            error = False
        else:
            response = str(form.errors)
        return JsonResponse({"error":error,"response":response,"price":price,"printing_time":printing_time,
                             "weight": weight})

class GetSimilarProducts(View):
    def post(self, request):
        form = GetSimilarProductsForm(request.POST)
        similar_products = []
        response = ""
        if form.is_valid():
            start = form.cleaned_data['start']
            end = form.cleaned_data['end']
            product = form.cleaned_data['product']
            if product:

                products = product.similar_products(end-start,start)
            else:
                products = request.basket.all_lines().first().get_product().similar_products(end-start,start)
            for p in products:
                similar_products.append(DataProductsCarousel(request.user,p))
        else:
            field = "".join(list(form.errors)[0])
            response = form[field].label + ": " + "".join(list(form.errors.values())[0])
        return JsonResponse({"similar_products": similar_products, "response":response})
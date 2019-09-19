from django.db import models

from accounts.models import User
from s3direct.fields import S3DirectField

class Color(models.Model):
    name = models.CharField(max_length=256)
    hexadecimal = models.CharField(max_length=6)


class LensFrame(models.Model):
    model = S3DirectField(dest="model")
    frame_color = models.ForeignKey(Color,on_delete=models.CASCADE,related_name='%(class)s_requests_frame')
    legs_color = models.ForeignKey(Color,on_delete=models.CASCADE)

class StateOrden(models.Model):
    name = models.CharField(max_length=256)

class Order(models.Model):
    user = models.ForeignKey(User, blank=True, null=True,on_delete=models.CASCADE)
    state = models.ForeignKey(StateOrden,on_delete=models.CASCADE)
    email = models.EmailField(blank=True, null=True)
    name_payer = models.CharField(max_length=256,blank=True, null=True)
    date_created = models.DateTimeField(auto_created=True)
    date_purchase = models.DateTimeField()
    total = models.FloatField()
    collection_id = models.CharField(max_length=256, null=True, blank=True)
    collection_status = models.CharField(max_length=256, blank=True, null=True)
    preference_id = models.CharField(max_length=256, blank=True, null=True)
    payment_type = models.CharField(max_length=256, blank=True, null=True)

    def number(self):
        return self.id+1000

    def total(self):
        return self.total

    def get_name_payer(self):
        return self.user.get_first_name() if self.user else self.name_payer

    def get_email(self):
        return self.user.get_email() if self.user else self.email

class DetailOrder(models.Model):
    orden = models.ForeignKey(Order,on_delete=models.CASCADE)
    lens_frame = models.ForeignKey(LensFrame,on_delete=models.CASCADE)
    frame_color = models.ForeignKey(Color,on_delete=models.CASCADE,related_name='%(class)s_requests_frame')
    legs_color = models.ForeignKey(Color,on_delete=models.CASCADE)
    prescription = S3DirectField(dest="images_prescription")
    antireflex = models.BooleanField(default=True)
    blue_light = models.BooleanField(default=False)


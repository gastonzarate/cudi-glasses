from __future__ import absolute_import
from django.contrib.auth.base_user import AbstractBaseUser, BaseUserManager
from django.core.mail import send_mail
from django.db.models import Count
from django.utils.translation import ugettext_lazy as _
import binascii
import os
from django.db import models
from django.contrib.auth.models import PermissionsMixin
from django.utils import timezone


def _generate_code():
    return binascii.hexlify(os.urandom(20))


class UserManager(BaseUserManager):
    def _create_user(self, username, email, password, is_staff, is_superuser, **extra_fields):
        now = timezone.now()

        if not username:
            raise ValueError(_('El email es necesario'))
        email = self.normalize_email(email)
        user = self.model(username=username, email=email,
                          is_staff=is_staff, is_active=True,
                          is_superuser=is_superuser, last_login=now,
                          date_joined=now, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_user(self, username, email=None, password=None, **extra_fields):
        #Verify exist email
        email = self.normalize_email(email)
        if email!=None:
            user = User.objects.filter(email=email)
            if len(user)==1:
                return user[0]

        return self._create_user(username, email, password, False, False,
                                 **extra_fields)

    def create_superuser(self, username, email, password, **extra_fields):
        user = self._create_user(username, email, password, True, True,
                                 **extra_fields)
        user.is_active = True
        user.save(using=self._db)
        return user


class User(AbstractBaseUser, PermissionsMixin):
    objects = UserManager()
    username = models.CharField(_('username'), max_length=255, unique=True,
                                help_text=_(
                                    'Required. 255 characters or fewer.'),
                                )
    first_name = models.CharField(_('first name'), max_length=30, blank=True, null=True)
    last_name = models.CharField(_('last name'), max_length=30, blank=True, null=True)
    email = models.EmailField(_('email address'), max_length=255)
    is_staff = models.BooleanField(_('staff status'), default=False,
                                   help_text=_('Designates whether the user can log into this admin site.'))
    is_active = models.BooleanField(_('active'), default=True,
                                    help_text=_(
                                        'Designates whether this user should be treated as active. Unselect this instead of deleting accounts.'))
    date_joined = models.DateTimeField(_('date joined'), default=timezone.now)
    verify_email = models.BooleanField(default=True)

    USERNAME_FIELD = 'username'
    REQUIRED_FIELDS = ['email', ]

    class Meta:
        verbose_name = _('user')
        verbose_name_plural = _('users')

    def __str__(self):
        return self.email

    def get_date_joined(self):
        return self.date_joined

    def set_data(self,first_name,last_name):
        self.first_name=first_name
        self.last_name = last_name
        self.save()

    def get_is_active(self):
        return self.is_active

    def get_is_subscribe(self):
        return self.subscribe_email

    def get_is_staff(self):
        return self.is_staff

    def get_full_name(self):
        full_name = '%s %s' % (self.get_first_name(), self.get_last_name())
        return full_name.strip()

    def get_short_name(self):
        return self.first_name if self.first_name != None else ""

    def email_user(self, subject, message, from_email=None):
        send_mail(subject, message, from_email, [self.email],fail_silently=False)

    def get_first_name(self):
        return self.first_name if self.first_name != None else ""

    def get_last_name(self):
        return self.last_name if self.last_name != None else ""

    def set_is_active(self,is_active):
        self.is_active = is_active
        self.save()

    def get_email(self):
        return self.email

    def get_username(self):
        return self.username

    def activate_email(self):
        self.verify_email = True
        self.is_active = True
        self.save(force_update=True,update_fields=['verify_email','is_active'])
        return self

    def _get_pk_val(self, meta=None):
        if not meta:
            meta = self._meta
        try:
            return getattr(self, meta.pk.attname)
        except AttributeError:
            return None

    def set_email(self,email):
        self.email = email

    def set_verify_email(self,verify_email):
        self.verify_email = verify_email


class CodeValidator(models.Model):
    code = models.CharField(max_length=40, primary_key=True)
    user = models.ForeignKey(User,on_delete=models.CASCADE)

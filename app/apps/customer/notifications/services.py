from apps.customer.models import Notification


def notify_user(user, subject, **kwargs):
    """
    Send a simple notification to a user
    """
    Notification.objects.create(recipient=user, subject=subject, **kwargs)


def notify_users(users, subject, **kwargs):
    """
    Send a simple notification to an iterable of users
    """
    for user in users:
        notify_user(user, subject, **kwargs)

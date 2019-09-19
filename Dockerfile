FROM python:3.6

# Install python and pip
ADD ./app/requirements/base.txt /tmp/base.txt
ADD ./app/requirements/production.txt /tmp/requirements.txt

# Install dependencies
RUN pip install -r /tmp/requirements.txt

# Add our code
ADD ./app /opt/webapp/
WORKDIR /opt/webapp

#Minize js, css and html files
RUN pip install css-html-js-minify
RUN python ./minimify_files.py

#Archivos staticos se suben al servidor
ENV DJANGO_SETTINGS_MODULE=configurations.settings.production
ENV DJANGO_SECRET_KEY='ynozdacxox8=yt*o9+m#6*371a1+x_t2)lsff%j-59vlv#ityz'
RUN python manage.py collectstatic --clear --noinput

# Expose is NOT supported by Heroku
# EXPOSE 5000 		

# Run the image as a non-root user
RUN adduser --disabled-password myuser
USER myuser

# Run the app.  CMD is required to run on Heroku
# $PORT is set by Heroku			
CMD gunicorn --bind 0.0.0.0:$PORT wsgi 


{% load i18n %}

<div class="s3direct custom-file" data-policy-url="{{ policy_url }}" data-signing-url="{{ signing_url }}">
  <a class="file-link sr-only" target="_blank" href="{{ file_url }}">{{ file_name }}</a>
  <a class="file-remove sr-only" href="#remove">Remove</a>
  <input class="csrf-cookie-name" type="hidden" value="{{ csrf_cookie_name }}">
  <input class="file-url" type="hidden" value="{{ file_url }}" id="{{ element_id }}" name="{{ name }}" />
  <input class="file-dest" type="hidden" value="{{ dest }}">
  {% if dest == 'model_file' %}
    <input class="file-input custom-file-input" id="id_file_model" accept=".stl,.obj" aria-describedby="inputGroupFileAddon01" type="file" />
   <label class="custom-file-label" for="id_file_model" >{% trans "Elegi tu archivo" %}</label>
  {%else%}
    <input class="file-input file-other" type="url"  style="{{ style }}"/>
  {%endif%}
</div>

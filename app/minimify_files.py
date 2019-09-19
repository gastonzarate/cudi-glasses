import os
from css_html_js_minify import process_single_html_file, process_single_js_file, process_single_css_file

for base, dirs, files in os.walk('.'):
  for file in files:
    aux_extension = file.split(".")
    extension = aux_extension[len(aux_extension)-1]
    path = "%s/%s" %(base,file)
    if extension == "js":
        pass        
        #process_single_js_file(path, overwrite=True)
    elif extension == "css":
        process_single_css_file(path, overwrite=True)
    elif extension == "html":
        process_single_html_file(path, overwrite=True)


$(document).ready(()=>{
    var url = $("#creator-script").attr("data-url-form")
    var question_sent_title = $('#creator-script').attr('data-question-sent-title')
    var question_error_title = $('#creator-script').attr('data-question-error-title')
    var question_sent_body = $('#creator-script').attr('data-question-sent-body')
    var csrf_token = $('#creator-script').attr('data-csrf-token')
    var id_printer = 1
    var dic_printers = {}
    $("#btn-new-printer").click(e=>{
       
        var name_printer = $("#id_printer").val()
        var type = $("#id_type").val()
        var cantidad = $("#id_printers_quantity").val()
        var max_bed_size_x = $("#id_max_bed_size_x").val()
        var max_bed_size_y = $("#id_max_bed_size_y").val()
        var max_bed_size_z = $("#id_max_bed_size_z").val()

        if(name_printer==""||type=="100"||cantidad==""||max_bed_size_z==""||max_bed_size_y==""||max_bed_size_z==""){
            alert($('#creator-script').attr("data-printer-complete-error"))
        }else{

        $("#printers-list").append('<li class="nav-item"><a id="'+id_printer+'" class="btn btn-outline-secondary btn-pill btn-sm printers-label">'+name_printer+' <i class="fa fa-times"></i></a></li>')
        //Obtengo la lista de impresoras que ya creo
        var lista_actual = $("#printers").val()
        dic_printers[id_printer] = name_printer+"_"+type+"_"+cantidad+"_"+max_bed_size_x+"_"+max_bed_size_y+"_"+max_bed_size_z
        //Vacio los inputs
        $("#id_printer").val("")
        $("#id_type").val("100")
        $("#id_printers_quantity").val("")
        $("#id_max_bed_size_x").val("")
        $("#id_max_bed_size_y").val("")
        $("#id_max_bed_size_z").val("")
        id_printer++

        }
    })

    $(document).on("click",".printers-label",e=>{
        var id = $(e.currentTarget)[0].id
        $("#"+id).parent().remove()
        delete dic_printers[id]
    })


    $("#btn-form").click(e=>{
        var form = document.getElementById("form")
        // We prevent the form from being sent
        event.preventDefault();

        var name = document.getElementById("id_name")
        checkFieldForm(name)
        var email = document.getElementById("id_email")
        checkFieldForm(email)
        var country = document.getElementById("id_country")
        checkFieldForm(country)

        var name_printer = $("#id_printer").val()
        var type = $("#id_type").val()
        var cantidad = $("#id_printers_quantity").val()
        var max_bed_size_x = $("#id_max_bed_size_x").val()
        var max_bed_size_y = $("#id_max_bed_size_y").val()
        var max_bed_size_z = $("#id_max_bed_size_z").val()
        if(Object.keys(dic_printers).length===0){
            if(name_printer!=""&&type!="100"&&cantidad!=""&&max_bed_size_z!=""&&max_bed_size_y!=""&&max_bed_size_z!=""){
                $("#btn-new-printer").click()
            }else{
                alert($('#creator-script').attr("data-printer-complete-error"))
                return
            }
        }

        // If the form isn't valid
        if (!form.checkValidity()) {
            return false
        }

        $(".loader").removeClass("sr-only")
        $("#btn-form").prop("disabled",true)

        var name = $("#id_name").val()
        var email = $("#id_email").val()
        var address = $("#id_address").val()
        var state = $("#id_state").val()
        var printers_array = Object.values(dic_printers) // Convierto el diccionario de impresoras en una array de la forma['b', 'c', 'a']
        var printers = printers_array.join('-')

        var country = $("#id_country").val()
        var request = $.ajax({
            "type": "POST",
            "url": url,
            "data":{
                "csrfmiddlewaretoken":csrf_token,
                "name":name,
                "email":email,
                "address":address,
                "state":state,
                "printers":printers,
                "country":country,
            }
        });
        request.done((response)=>{
            if(response.success){
                ga('send','event','Form','Send','Lead Creator')

                swal({
                    title: question_sent_title,
                    text: question_sent_body
                })
                $("#id_name").val("")
                $("#id_email").val("")
                $("#id_printers").val("")
                dic_printers={}
                $("#printers-list").html("")
                $("#id_country").val($("#target option:first").val())


            }else{
                swal({
                    title: question_error_title,
                    text: response.response
                })
            }
            $("#btn-form").prop("disabled",false)
            $(".loader").addClass("sr-only")
        })
    })

    var checkFieldForm = field =>{
        if(!field.checkValidity()){
            $(field).addClass("form-control-danger")
            $(field).parent().addClass("has-danger")
            $(field).focus()
            return false
        }else{
            $(field).removeClass("form-control-danger")
            $(field).parent().removeClass("has-danger")
            return true
        }
    }
})
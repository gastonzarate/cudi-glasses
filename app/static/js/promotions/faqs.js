 $(document).ready(()=>{
    $(".shipment").addClass("sr-only")
    $(".makers").addClass("sr-only")

    $("#populars").click(()=>{
      //Seteo para que se muestre activa la categoria de preguntas en el menu.
      $("#populars").addClass("active")
      $("#shipment").removeClass("active")
      $("#makers").removeClass("active")

    //Activo las preguntas de la categoria seleccionada.
    $(".populars").removeClass("sr-only")
    $(".shipment").addClass("sr-only")
    $(".makers").addClass("sr-only")

    });

    $("#shipment").click(()=>{
      //Seteo para que se muestre activa la categoria de preguntas en el menu.
      $("#shipment").addClass("active")
      $("#populars").removeClass("active")
      $("#makers").removeClass("active")

      //Activo las preguntas de la categoria seleccionada.
      $(".shipment").removeClass("sr-only")
      $(".populars").addClass("sr-only")
      $(".makers").addClass("sr-only")
    });

    $("#makers").click(()=>{
      //Seteo para que se muestre activa la categoria de preguntas en el menu.
      $("#populars").removeClass("active")
      $("#shipment").removeClass("active")
      $("#makers").addClass("active")

    //Activo las preguntas de la categoria seleccionada.
    $(".populars").addClass("sr-only")
    $(".shipment").addClass("sr-only")
    $(".makers").removeClass("sr-only")

    });

    var url = $("#faqs-script").attr("data-url-form")
    var question_sent_title = $('#faqs-script').attr('data-question-sent-title')
    var question_error_title = $('#faqs-script').attr('data-question-error-title')
    var question_sent_body = $('#faqs-script').attr('data-question-sent-body')
    var csrf_token = $('#faqs-script').attr('data-csrf-token')

    $("#btn-form").click(e=>{
        var form = document.getElementById("form")
        // We prevent the form from being sent
        event.preventDefault();

        var name = document.getElementById("id_name")
        checkFieldForm(name)
        var email = document.getElementById("id_email")
        checkFieldForm(email)
        var description = document.getElementById("id_description")
        checkFieldForm(description)

        // If the form isn't valid
        if (!form.checkValidity()) {
            return false
        }
        $(".loader").removeClass("sr-only")
        $("#btn-form").prop("disabled",true)

        name = $("#id_name").val()
        email = $("#id_email").val()
        description = $("#id_description").val()
        var request = $.ajax({
            "type": "POST",
            "url": url,
            "data":{
                "csrfmiddlewaretoken":csrf_token,
                "name":name,
                "email":email,
                "description":description
            }
        });
        request.done((response)=>{
            if(response.success){
                ga('send','event','Form','Send','Support Ticket')
                swal({
                    title: question_sent_title,
                    text: question_sent_body
                })
                $("#id_name").val("")
                $("#id_email").val("")
                $("#id_description").val("")
            }else{
                swal({
                    title: question_error_title,
                    text: response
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
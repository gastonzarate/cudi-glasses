$(document).ready(()=>{
    $("#email-icon").click(()=>{
        $("#id_name").focus()
    })

    var url = $("#support-script").attr("data-url-form")
    var question_sent_title = $('#support-script').attr('data-question-sent-title')
    var question_error_title = $('#support-script').attr('data-question-error-title')
    var question_sent_body = $('#support-script').attr('data-question-sent-body')
    var csrf_token = $('#support-script').attr('data-csrf-token')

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

        var name = $("#id_name").val()
        var email = $("#id_email").val()
        var description = $("#id_description").val()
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
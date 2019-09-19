$(document).ready(()=>{
    var csrf_token = $('#wishlist-script').attr('data-csrf-token')
    var url_favorite = $("#wishlist-script").attr("data-url-favorite")

   $(document).on("click",".desired",function(){
        var id = this.id.split("-")[1];
        var selector ="#favorite-"+id+" i"
        $(selector).prop("disabled",true)
        var request = $.ajax({
            "type":"POST",
            "url": url_favorite,
            "data":{
                "product":id,
                "csrfmiddlewaretoken":csrf_token,
            }
        })
        request.done(response=>{
            if (response.success){
                if($(selector).hasClass("far")){
                    $(selector).removeClass("far")
                    $(selector).addClass("fas")
                }else{
                    $(selector).removeClass("fas")
                    $(selector).addClass("far")
                }
            }else{
                alert($("#wishlist-script").attr("data-error-delete-line"))
            }
            $(selector).prop("disabled",false)
        })
    })

})
$(document).ready(function(){
    var csrf_token = $('#basket-script').attr('data-csrf-token')
    var text_unit = $("#basket-script").attr("data-text-unit")
    var creator_basket = $("#basket-script").attr("data-creator-basket")
    var updateShipping


//-------------------------------COUPON----------------------------------
$(".btn-coupon").click(()=>{
    var coupon_code = $("#coupon-code").val()
    var csrf_token = $('#basket-script').attr('data-csrf-token');
    var request = $.ajax({
        type:"POST",
        url:$('#basket-script').attr('data-add-voucher-url'),
        data:{
            'code':coupon_code,
            'csrfmiddlewaretoken':csrf_token
        }
    })
    request.done(function(response){
        if(response.success){
            ga('send','event','Button','Click','Use Coupon '+coupon_code)
            $("#voucherModal").modal('hide')
            $('body').removeClass('modal-open')
            $(".discount-label").removeClass("sr-only")
            $("#discount").html(response.discount)
            calculateTotal()
        }else{
            alert(response.response)
        }
    })
})
//-------------------------------END COUPON----------------------------------
//-------------------------------BUY----------------------------------
    var focusSelectCreator = () =>{
        $("#resume-checkout").focus()
        $("#btn-creator").addClass("animated tada").one('webkitAnimationEnd mozAnimationEnd MSAnimationEnd oanimationend aanimationend',
            function (){
                $(this).removeClass("animated tada")
        })
    }
//-------------------------------END BUY----------------------------------
//-------------------------------QUANTITY----------------------------------
    var setQuantityModal = (quantity)=>{
        $(".quantity").removeClass("active")
        $("#units-custom").remove()
        if(quantity<7){
            $("#"+quantity+"-unit").addClass("active")
        }else{
            $("#btn-add-units").before('<a class="list-group-item quantity active" id="units-custom" href="#">'+quantity+" "+text_unit+'</a>')
        }
    }

    var sumSelector = selector => {
        var total = 0
        $(selector).each(function( index ) {
            total+= parseFloat($(this).text())
        })
        return total
    }

    var calculateTotal = () =>{
        var total = sumSelector("tr:not('.sr-only') td .subtotal")
        if(!$(".shipping-true").hasClass("sr-only")){
            total+=parseFloat($(".shipping").text())
        }
        if(!($("#discount").hasClass("sr-only"))){
            total-=parseFloat($("#discount").html())
        }
        $(".total").html(total.toFixed(2))
    }
    calculateTotal()

    var changeQuantity = (id,quantity) => {
        if (quantity){
            if (quantity>0){
                if(quantity<999999){
                    var request = $.ajax({
                        type:"POST",
                        url:$('#basket-script').attr('data-quantity-url'),
                        data:{
                            'line':id,
                            'quantity':quantity,
                            'csrfmiddlewaretoken':csrf_token
                        }
                    })
                    request.done((response)=>{
                        if(!response.error){
                            ga('send','event','Button','Click','Change Quanity')
                            //Show quantity selected to user
                            $(".quantity-line-"+id).html(quantity)
                            $("#quantity-desktop-"+id).val(quantity)

                            $("#btn-add-units").removeClass("active")
                            $("#units-custom").remove()
                            setQuantityModal(quantity)

                            //Hide the modal
                            $("#quantityModal").modal('hide')
                            $("#quantitySelectModal").modal('hide')
                            $('body').removeClass('modal-open')

                            $(".price-line-"+id).html(response.subtotal)
                            if(response.discount>0){
                                $(".price-without-discount-"+id).html(response.subtotal_without_discount)
                                $(".discount-of-price-"+id).html(response.discount)
                                $(".no-discount-"+id).addClass("sr-only")
                                $(".discount-"+id).removeClass("sr-only")
                            }else{
                                $(".discount-"+id).addClass("sr-only")
                                $(".no-discount-"+id).removeClass("sr-only")
                            }
                            $(".time-"+id).html(response.time_line)
                            updateShipping(response.size_package)
                            setPrintDate(response.time_basket)
                            calculateTotal()
                        }else{
                            $(`#${id}`).val(response.quantity)
                            alert(response.error_message)
                        }
                    })
                }else{alert( $('#basket-script').attr('data-error-quantity-more-999999'))}
            }else{alert($('#basket-script').attr('data-quantity-zero-text'))}
        }else{alert($('#basket-script').attr('data-quantity-none-text'))}
    }

    var applyVoucher = (voucher) => {
        if (voucher){
            var request = $.ajax({
                type:"POST",
                url:$('#basket-script').attr('data-quantity-url'),
                data:{
                    'line':id,
                    'quantity':quantity,
                    'csrfmiddlewaretoken':csrf_token
                }
            })
            request.done((response)=>{
                if(!response.error){
                    ga('send','event','Button','Click','Change Quanity')
                    //Show quantity selected to user
                    $(".quantity-line-"+id).html(quantity)
                    $("#quantity-desktop-"+id).val(quantity)

                    $("#btn-add-units").removeClass("active")
                    $("#units-custom").remove()
                    setQuantityModal(quantity)

                    //Hide the modal
                    $("#quantityModal").modal('hide')
                    $("#quantitySelectModal").modal('hide')
                    $('body').removeClass('modal-open')

                    $(".price-line-"+id).html(response.subtotal)
                    if(response.discount>0){
                        $(".price-without-discount-"+id).html(response.subtotal_without_discount)
                        $(".discount-of-price-"+id).html(response.discount)
                        $(".no-discount-"+id).addClass("sr-only")
                        $(".discount-"+id).removeClass("sr-only")
                    }else{
                        $(".discount-"+id).addClass("sr-only")
                        $(".no-discount-"+id).removeClass("sr-only")
                    }
                    $(".time-"+id).html(response.time_line)
                    updateShipping(response.size_package)
                    setPrintDate(response.time_basket)
                    calculateTotal()
                }else{
                    $(`#${id}`).val(response.quantity)
                    alert(response.error_message)
                }
            })
        }else{alert($('#basket-script').attr('data-error-empty-voucher'))}
    }

    var last_id_selected_quantity = -1
    $(".btn-line-quantity").click(e=>{
        //Get id
        last_id_selected_quantity = $(e.currentTarget)[0].id.split("-")[2]
        var quantity = $("#quantity-desktop-"+last_id_selected_quantity).val()
        setQuantityModal(quantity)
    })

    $(".quantity").click((e)=>{
        //Get id
        var quantity = $(e.currentTarget)[0].id.split("-")[0]
        changeQuantity(last_id_selected_quantity,quantity)
    })

    $("#btn-add-units").click(() =>{
        //Hide the modal
        $("#quantityModal").modal('hide')
        $('body').removeClass('modal-open')
    })

    $("#btn-new-quantity").click(() =>{
        var quantity = $("#input-new-quantity").val()
        changeQuantity(last_id_selected_quantity,quantity)
    })


    $(".quantity-desktop").change(function(){
        var id = this.id.split("-")[2]
        var quantity = this.value
        changeQuantity(id,quantity)
    });
//-------------------------------END QUANTITY----------------------------------
//-------------------------------SHIPPING----------------------------------
var options_shippings = []
var option_shipping_selected
var time_print_in_hours = $('#basket-script').attr('data-time-print-in-hours')
var size_package = $('#basket-script').attr('data-size-package')
var weekday = new Array("Domingo","Lunes","Martes","Miércoles","Jueves","Viernes","Sábado");
var postal_code_aux

    var updateShipping = size =>{
        size_package = size
        if($(".shipping-false").hasClass("sr-only")){
            options_shippings = []
            option_shipping_selected= undefined
            calculateShipping($("#postal-code").html())
        }
    }

    var animateInputPostalCode = () =>{
        $("#cp-shipping").addClass("animated tada").one('webkitAnimationEnd mozAnimationEnd MSAnimationEnd oanimationend aanimationend',
            function (){
                $(this).removeClass("animated tada")
        })
    }

    //Function to sum days
    var sumDays= (date, days)=>{
      date = new Date(date.getTime())
      date.setDate(date.getDate() + days +1); //Sumamos un dia porque estimamos que el creador puede demorar un dia mas
      return date;
    }
    //Return Date's string
    var dateString = (date) =>{
        return (weekday[date.getDay()] + " " + date.getDate() + "/" + (date.getMonth()+1));
    }
    //Return Date's string
    var dateStringShort = (date) =>{
        return (date.getDate() + "/" + (date.getMonth()+1));
    }

    var getDayOfHours = (hours) =>{
        return Math.ceil(hours/ 24)
    }

    var getDaysOfPrint = () => {
        return getDayOfHours(time_print_in_hours)
    }

    var setPrintDate = (time_print) =>{
        if (time_print){
            time_print_in_hours = time_print
        }
        //Calculate how much is time of print
        var date_of_print = sumDays(new Date(), getDaysOfPrint())
        $("#print-date").html(dateString(date_of_print))
        //If shipping is activate calculate the cost an days
        if($(".shipping-false").hasClass("sr-only")){
            calculateShipping($("#postal-code").html())
        }
    }

    //Set shipping true in de database
    var addShipping = shipping => {
        var request = $.ajax({
            type:"POST",
            url:$('#basket-script').attr('data-add-shipping-url'),
            data:{
                "shipping": shipping,
                'csrfmiddlewaretoken':csrf_token
            }
        })
        request.done((response)=>{
            $(".loader-shipping").addClass("sr-only")
            if(response.success){
                ga('send','event','Button','Click','Added Shipping Successful')
                calculateTotal()
            }else{
                ga('send','event','Button','Click','Added Shipping Error: ' +response.response)
                alert(response.response)
            }
        })
    }

    var getOhterOptionShipping = () =>{
        var otherOption
        for (i=0; i<options_shippings.length; i++){
            if(options_shippings[i] != option_shipping_selected){
                otherOption =  options_shippings[i]
                break
            }
        }
        return otherOption
    }

    $("#change-shipping").click(()=>{
        option_shipping_selected = getOhterOptionShipping()
        changeAShippingSelected()
        calculateTotal()
    })

    //Show in the page the shipping selected
    var changeAShippingSelected = () =>{
        //Dates between the arrive
        var estimated_delivery_start=option_shipping_selected.estimated_delivery_start
        var estimated_delivery_end=option_shipping_selected.estimated_delivery_end
        //Laboral days between the arrive
        var shipping_start= option_shipping_selected.shipping_start
        var shipping_end = option_shipping_selected.shipping_end

        var shipping_date_start, shipping_date_end
        $("#change-shipping").html(getOhterOptionShipping().name)
        $("#shipping-name").html(option_shipping_selected.name)
        $("#shipping-cost").html(option_shipping_selected.list_cost)

        if(estimated_delivery_start!=undefined && estimated_delivery_end!=undefined){
            shipping_date_start = dateStringShort(sumDays(estimated_delivery_start, getDaysOfPrint()))
            shipping_date_end = dateStringShort(sumDays(estimated_delivery_end, getDaysOfPrint()))
            $(".between-shipping").removeClass("sr-only")
            $(".only-shipping").addClass("sr-only")

        }else if(estimated_delivery_start!=undefined){
            shipping_date_start = dateString(sumDays(estimated_delivery_start, getDaysOfPrint()))
            $(".between-shipping").addClass("sr-only")
            $(".only-shipping").removeClass("sr-only")

        }else if(shipping_start!=undefined && shipping_end!=undefined){
            shipping_date_start = dateString(sumDays(new Date(), getDaysOfPrint() + getDayOfHours(shipping_start)))
            shipping_date_end = dateString(sumDays(new Date(), getDaysOfPrint() + getDayOfHours(shipping_end)))
            $(".between-shipping").removeClass("sr-only")
            $(".only-shipping").addClass("sr-only")

        }else{
            shipping_date_start = dateString(sumDays(new Date(), getDaysOfPrint() + getDayOfHours(shipping_start)))
            $(".between-shipping").addClass("sr-only")
            $(".only-shipping").removeClass("sr-only")

        }


        $("#shipping-date-start").html(shipping_date_start)
        $("#shipping-date-end").html(shipping_date_end)

    }

    var showShippingInScreen = (postal_code) =>{
        $(".shipping-false").addClass("sr-only")
        $(".shipping-true").removeClass("sr-only")
        changeAShippingSelected()
        calculateTotal()
        $(".loader-shipping").addClass("sr-only")
        $("#postal-code").html(postal_code)
        $("#shippingModal").modal('hide')
    }

    var removeShipping = () =>{
        $(".loader-shipping").removeClass("sr-only")
        $(".shipping-true").addClass("sr-only")
        $(".shipping-false").removeClass("sr-only")
        //This should be removed the shipping
        addShipping(false)
    }

    //Fill the shipping options list
    var calculateShipping = postal_code =>{
        if(postal_code===undefined){
            postal_code_aux=postal_code
        }

        if (options_shippings.length===0 || postal_code!=postal_code_aux){
            var request = $.ajax({
                type:"GET",
                url:"https://api.mercadolibre.com/sites/MLA/shipping_options",
                data:{
                    'zip_code_from':5006,
                    'zip_code_to':parseInt(postal_code),
                    'dimensions':size_package
                }
            })
            request.done((response)=>{
                //[id,name,list_cost,estimated_delivery_start,estimated_delivery_end,shipping_start,shipping_end]
                for (var i=0; i<response.options.length; i++){
                    options_shippings.push({
                        id: response.options[i]["id"],
                        name: response.options[i]["name"],
                        list_cost: response.options[i]["list_cost"],
                        estimated_delivery_start: new Date(response.options[i]["estimated_delivery_time"]["date"]),
                        estimated_delivery_end: new Date(response.options[i]["estimated_delivery_time"]["offset"]["date"]),
                        shipping_start: response.options[i]["estimated_delivery_time"]["shipping"],
                        shipping_end: response.options[i]["estimated_delivery_time"]["offset"]["shipping"]
                    })
                }
                if(option_shipping_selected===undefined){
                    option_shipping_selected=options_shippings[1]
                }
                $("#cp-shipping").removeClass("form-control-danger")
                $("#cp-shipping").parent().removeClass("has-danger")

                showShippingInScreen(postal_code)
            })
            request.fail((response)=>{
                if(response.responseJSON.error = "invalid_zip_code"){
                    $("#postal-code").html("")
                    changePostalCode("")
                    removeShipping()
                    $('#shippingModal').modal('show');
                    ga('send','event','Button','Click','Added Shipping Error: Invaliz zip Code' )

                }else{
                    alert($('#basket-script').attr('data-error-mercado-envios'))
                    ga('send','event','Button','Click','Added Shipping Error: '+$('#basket-script').attr('data-error-mercado-envios'))
                }
                $("#cp-shipping").addClass("form-control-danger")
                $("#cp-shipping").parent().addClass("has-danger")

                $(".loader-shipping").addClass("sr-only")

            })
        }else{
            showShippingInScreen(postal_code)
        }
    }


    setPrintDate()

    //Change the postal code in de database
    var changePostalCode = postal_code =>{
        var request_cp = $.ajax({
            type:"POST",
            url:$('#basket-script').attr('data-shipping-cost-url'),
            data:{
                'postal_code':postal_code,
                'csrfmiddlewaretoken':csrf_token
            }
        })

    }

    $("#btn-add-postal-code").click(()=>{
        var postal_code = $("#cp-shipping").val()
        $(".loader-shipping").removeClass("sr-only")
        if (postal_code){
            calculateShipping(postal_code)
            changePostalCode(postal_code)
        }else{
            animateInputPostalCode()
        }
    })

    var max_dimensions_oca = 70
    var max_weigth_oca = 25000
    $("#btn-add-shipping").click(()=>{
        var package_x =size_package.split("x")[0]
        var package_y =size_package.split("x")[1]
        var package_z =size_package.split("x")[2].split(",")[0]
        var package_weight =size_package.split(",")[1]
        if(package_x<=max_dimensions_oca && package_y<=max_dimensions_oca && package_z<=max_dimensions_oca && package_weight<=max_weigth_oca){
            if(parseInt(creator_basket)>0){
                var postal_code = $("#postal-code").html()
                if (postal_code!="" && postal_code!=undefined && postal_code!="None"){
                    $(".loader-shipping").removeClass("sr-only")
                    calculateShipping(postal_code)
                    addShipping(true)
                }else{
                    $('#shippingModal').modal('show');
                }
            }else{
                //Hide the modal
                $("#shippingModal").modal('hide')
                $('body').removeClass('modal-open')
                focusSelectCreator()
            }
        }else{
            ga('send','event','Button','Click','Added Shipping Error: '+$('#basket-script').attr('data-error-shipment'))
            alert($('#basket-script').attr('data-error-shipment'))
        }
    })

    $("#btn-change-postal-code").click(()=>{
        var postal_code = $("#postal-code").html()
        $("#cp-shipping").val(postal_code)
        $('#shippingModal').modal('show');
    })

    $("#btn-remove-shipping").click(()=>{
        removeShipping()
    })

//-------------------------------END SHIPPING----------------------------------
//-------------------------------DELETE----------------------------------
    $(document).on("click",".btn-delete-line-basket",function(){
        var id = this.id.split("-")[1];
        deleteLineBasket(id);
    });

    var hideLineBasketBase = (line) =>{
        line.removeClass("animated zoomOut")
        line.addClass("sr-only")
        calculateTotal()
        if($('.products-body tr.sr-only').length === $('.products-body tr').length){
            $('.basket').addClass("sr-only")
            $('.empty-basket-text').removeClass("d-none")
        }
    }

    var hideLineBasket= id => {
        $(".row-"+id).addClass("animated zoomOut").one('webkitAnimationEnd mozAnimationEnd MSAnimationEnd oanimationend aanimationend animationend',
            function (){
                hideLineBasketBase($(this))
        })
        //This is by not working the animation
        setInterval(()=>{hideLineBasketBase($(".row-"+id))},1000)
    }

    function deleteLineBasket(id){
        var csrf_token = $('#basket-script').attr('data-csrf-token');
        let request = $.ajax({
            type:"POST",
            url:$('#basket-script').attr('data-deletelinebasket-url'),
            data:{
                'line':id,
                'csrfmiddlewaretoken':csrf_token
            }
        });
        request.done(function(response){
            if(response.success){
                ga('send','event','Button','Click','Delete Product')
                hideLineBasket(id)
            }else{
                ga('send','event','Button','Click','Restore Product')
                $(".row-"+id).removeClass("sr-only");
                if($('.products-body tr').length-$('.products-body tr.sr-only').length===1){
                   $('.basket').removeClass("sr-only");
                   $('.empty-basket-text').addClass("d-none");
                }
                updateShipping(response.size_package)
                setPrintDate(response.time_basket)
            }
            calculateTotal()
        });
    }


    $("#empty-basket").click(function(){
        var csrf_token = $('#basket-script').attr('data-csrf-token');
        let request = $.ajax({
            type:"POST",
            url:$('#basket-script').attr('data-emptybasket-url'),
            data:{
                'csrfmiddlewaretoken':csrf_token
            }
        });
        request.done(function(response){
            if(response.success){
                $('.basket').addClass("sr-only");
                $('.empty-basket-text').removeClass("d-none");
            }else{
                alert($('#basket-script').attr('data-erroremptybasket-text'));
            }
        });
    });

//-------------------------------END QUANTITY----------------------------------

    $(".footer-cart").click(function() {
        $('html,body').animate({
            scrollTop: $("#footer-cart").offset().top
        }, 600);
    });

});
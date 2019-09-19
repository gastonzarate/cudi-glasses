$(document).ready(()=>{
    var url_login = $("#categories-script").attr("data-url-login")
    var url = $("#categories-script").attr("data-url-form")
    var csrf_token = $('#categories-script').attr('data-csrf-token')
    var show_categories_product = $('#categories-script').attr('data-show-categories-product')
    var categories = JSON.parse($('#categories-script').attr('data-id-categories'))
    var category_id = $('#categories-script').attr('data-id-category')
    var template = document.querySelector("#product-card-template")
    var start=0, end = 9

    var getProductsCategory = (category) => {
        var request = $.ajax({
                "type": "POST",
                "url": url,
                "data":{
                    "csrfmiddlewaretoken":csrf_token,
                    "category":category,
                    "start":start,
                    "end":end
                }
            });
            request.done(response=>{
                if(response.products){
                    var carrousel_selector = 'category-'+category
                    //Go through the product
                    $(carrousel_selector).html('');

                    response.products.forEach(product=>{
                        //Create the template
                        if(product.has_discount){
                            template.content.querySelector(".product-discount").textContent=product.discount
                            template.content.querySelector(".product-price-with-discount").textContent="$"+product.price
                        }else{
                            template.content.querySelector(".product-discount").classList.add("sr-only")
                            template.content.querySelector(".product-price-with-discount").textContent="$"+product.price
                        }
                        template.content.querySelector(".product-thumb").href=product.absolute_url
                        template.content.querySelector(".product-thumb img").src=product.image_primary_url
                        template.content.querySelector(".product-thumb img").alt=product.title
                        if(show_categories_product){
                            template.content.querySelector(".product-category").innerHtml=product.categories
                        }else{
                            template.content.querySelector(".product-category").classList.add("sr-only")
                        }
                        template.content.querySelector(".product-name").href=product.absolute_url
                        template.content.querySelector(".product-name").textContent=product.title
                        //Favorite
                        if(!response.authenticated){
                            template.content.querySelector(".btn-wishlist").href = url_login
                        }else{
                            template.content.querySelector(".btn-wishlist").classList.add("desired")
                            template.content.querySelector(".btn-wishlist").id = "favorite-"+product.id
                            if(product.favorite){
                                template.content.querySelector(".btn-wishlist i").classList.remove("far")
                                template.content.querySelector(".btn-wishlist i").classList.add("fas")
                            }
                        }
                        //Create the product's card
                        var card = document.importNode(template.content, true); // where true means deep copy
                        //Added the product's card at the DOM
                        $("#"+carrousel_selector).append(card)
                        //Reset class sr-only
                        template.content.querySelector(".product-discount").classList.remove("sr-only")
                        template.content.querySelector(".product-category").classList.remove("sr-only")
                        template.content.querySelector(".btn-wishlist i").classList.remove("fas")
                        template.content.querySelector(".btn-wishlist i").classList.add("far")
                        template.content.querySelector(".btn-wishlist").id = ""

                    })
                    if(categories.length!=0){
                        $("#"+carrousel_selector).owlCarousel({
                          nav: false,
                          dots: false,
                          loop: false,
                          margin: 5,
                          autoPlay: false,
                          autoplayTimeout:4000,
                          stagePadding: 15,
                          responsive:{
                            0:{
                                items:2
                            },
                            630:{
                                items:4
                            },
                            991:{
                                items: 5
                            },
                            1200:{
                                items: 7
                            }
                          }
                        });
                    }else{

                    }
                    //Hide loader
                    $("#loader-"+category).addClass("sr-only")
                }else{
                    alert(response.response)
                }
            })
    }

    if(categories.length!=0){
        console.log(categories.length)
        categories.forEach(category=>{
            getProductsCategory(category)
        })
    }else{
        getProductsCategory(category_id)
    }

})
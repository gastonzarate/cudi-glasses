/* Global variables */
var color_object=$('#detail-script').attr('data-color-default-hex')
var object3d, x,y,z, x_default, y_default, z_default,cube
var volume_wall, volume_infill, scale=1,scale_for_render=1, size
var scene, plane, material_default_plane, fog_default_plane, fog_default_textures, camera
var plane_background_side1, plane_background_side2, plane_background_side3, plane_background_side4
var dic_colors = {}, setColor, setRotate, font

$(document).ready(() => {
/* -----------------------------FORM-------------------------- */
$("#btn-basket").click(()=>{
    $("#basket-form").submit()
})
/* -----------------------------END FORM-------------------------- */

/* -----------------------------FAVORITE-------------------------- */

    $(".desired").click(e=>{
        var id = $(e.currentTarget)[0].id.split("-")[1]
        var csrf_token = $('#detail-script').attr('data-csrf-token')
        var url = $("#detail-script").attr("data-url-favorite")
        $(".desired").prop("disabled",true)
        $(".loader-favorite").removeClass("sr-only")

        var id = $(e.currentTarget)[0].id.split("-")[1]
         var request = $.ajax({
            "type":"POST",
            "url": url,
            "data":{
                "product":id,
                "csrfmiddlewaretoken":csrf_token,
            }
        })
        request.done(response=>{
            if (response.success){
                if($(".desired i").hasClass("far")){
                    $(".desired i").removeClass("far")
                    $(".desired i").addClass("fas")
                }else{
                    $(".desired i").removeClass("fas")
                    $(".desired i").addClass("far")
                }
            }else{
                alert($("#detail-script").attr("data-error-delete-line"))
            }
            $(".desired").prop("disabled",false)
            $(".loader-favorite").addClass("sr-only")
        })
    })
/* -----------------------------END FAVORITE-------------------------- */
/* -----------------------------DESCRIPTION-------------------------- */
    var description_summary_convert = () =>  {
        $("#description-summary p:first-child").text($("#description-summary p:first-child").text().substring(0,132))
    }
    description_summary_convert()


    $("#btn-show-more").click(() => {
        $("#description-partial").addClass("sr-only")
        $("#description-total").removeClass("sr-only")
    })
    $("#btn-show-minus").click(() => {
        $("#description-partial").removeClass("sr-only")
        $("#description-total").addClass("sr-only")
    })
/* -----------------------------END DESCRIPTION-------------------------- */
/* -----------------------------IMAGES OF PRODUCT-------------------------- */
    $(".images").click(()=>{
        if($("#carrousel-images").hasClass("d-none")){
            $("#carrousel-images").removeClass("d-none")
            $("#webgl").addClass("d-none")
        }else{
            $("#carrousel-images").addClass("d-none")
            $("#webgl").removeClass("d-none")
        }
    })
 /* -----------------------------END IMAGES OF PRODUCT-------------------------- */

/* -----------------------------PRODUCT'S CONTROLS-------------------------- */
    $(".quantity").click((e)=>{
        //Get id
        var unit = $(e.currentTarget)[0].id.split("-")[0]

        //Show quantity selected to user
        $(".quantity-selected").html(unit)
        //Add quantity select to form
        $("#id_quantity").val(unit)

        $(".quantity").removeClass("active")
        $("#btn-add-units").removeClass("active")
        $("#units-custom").remove()
        $("#"+unit+"-unit").addClass("active")

        //Hide the modal
        $("#quantityModal").modal('hide')
        $('body').removeClass('modal-open')
    })

    $("#btn-add-units").click(() =>{
        //Hide the modal
        $("#quantityModal").modal('hide')
        $('body').removeClass('modal-open')
    })

    var text_unit = $("#detail-script").attr("data-text-unit")
    $("#btn-new-quantity").click(() =>{
        var unit = $("#input-new-quantity").val()
        if(unit>0){
            if(unit<=999999){
                //Show quantity selected to user
                $(".quantity-selected").html(unit)
                //Add quantity select to form
                $("#id_quantity").val(unit)

                $(".quantity").removeClass("active")
                $("#btn-add-units").before('<a class="list-group-item quantity active" id="units-custom" href="#">'+unit+" "+text_unit+'</a>')

                //Hide the modal
                $("#quantitySelectModal").modal('hide')
                $('body').removeClass('modal-open')
            }else{alert( $('#detail-script').attr('data-error-quantity-more-999999'))}
        }else{alert( $('#detail-script').attr('data-error-quantity-less-zero'))}
    })

    var progressBar = (percentaje) =>{
        if(percentaje===100){
            $(".progress-bar").css("width","0%")
        }else{
            $(".progress-bar").css("width",percentaje+"%")
        }
    }

    $("#nodes_load_now").on("change",() => {
        var end_load_model =  $('#detail-script').attr('data-end-load-model-num')
        var load_model = $("#nodes_load_now").val()
        var percentaje = load_model*100/end_load_model
        progressBar(percentaje)
    })


    var cameraPositionX = ()  =>{
        var pos_cam_axis_x_x = -0.06362285694842781
        var pos_cam_axis_x_z = 4.999325279470988
        camera.position.set(pos_cam_axis_x_x, 0.15, pos_cam_axis_x_z)
    }

    var cameraPositionY = ()  =>{
        var pos_cam_axis_y_x = -4.998999679586408
        var pos_cam_axis_y_z = 0.07746561715125158
        camera.position.set(pos_cam_axis_y_x, 0.15, pos_cam_axis_y_z)
    }

    var cameraPositionZ = ()  =>{
        var pos_cam_axis_z_x = -4.318323217596771
        var pos_cam_axis_z_z = 4.9040423994102005
        camera.position.set(pos_cam_axis_z_x, 0.15, pos_cam_axis_z_z)
    }
    var axis_active = ""
    $(".axis").click((e) => {
        $(".axis div div").removeClass("active")
        $(".axis i").removeClass("sr-only")

        $(".label-x").addClass("sr-only")
        $(".label-y").addClass("sr-only")
        $(".label-z").addClass("sr-only")

        var id = $(e.currentTarget)[0].id
        $("#"+id+" div div").addClass("active")
        $("#"+id+" i").addClass("sr-only")
        switch(id){
            case "x":
                axis_active="x"
                $(".label-x").removeClass("sr-only")
                $(".arrow-x-y").removeClass("sr-only")
                $(".arrow-z").addClass("sr-only")
                sizeReferenceLocationX()
                cameraPositionX()
                break;
            case "y":
                axis_active="y"
                $(".label-y").removeClass("sr-only")
                $(".arrow-x-y").removeClass("sr-only")
                $(".arrow-z").addClass("sr-only")
                sizeReferenceLocationY()
                cameraPositionY()
                break;
            case "z":
                axis_active="z"
                $(".label-z").removeClass("sr-only")
                $(".arrow-x-y").addClass("sr-only")
                $(".arrow-z").removeClass("sr-only")
                sizeReferenceLocationZ()
                cameraPositionZ()
                break;
        }
    })

    var calculateBoxSizeReference = () =>{
        size_reference_axis = new THREE.Vector3();
        var box_size = new THREE.Box3().setFromObject(size_reference)
        box_size.getSize(size_reference_axis)
    }

    var sizeReferenceLocationX = () =>{
        if(size_reference){
            size_reference.rotation.set(-90*Math.PI/180,0, 0)
            size_reference.position.set((x_default*scale_for_render)/2+(size_reference_axis.x*scale_size_reference)/2+0.02,-0.49,0)
        }
    }

    var sizeReferenceLocationY = () =>{
        if(size_reference){
            size_reference.rotation.set(-90*Math.PI/180,0, 0)
            size_reference.position.set(0,-0.49,(y_default*scale_for_render)/2+(size_reference_axis.y*scale_size_reference)/2+0.02)
        }
    }

    var sizeReferenceLocationZ = () =>{
        if(size_reference){
            size_reference.rotation.set(-90*Math.PI/180,0, 0)
            size_reference.position.set((x_default*scale_for_render)/2+(size_reference_axis.x*scale_size_reference)/2+0.02,-0.49,(y_default*scale_for_render)/2)
        }
    }

    var size_reference
    var scale_size_reference=1
    //Box with the size of reference
    var size_reference_axis

    var updateSizeReferenceScale = () =>{
        var before_scale = scale_size_reference
        calculateScaleSizeReferer()
        size_reference.scale.set(scale_size_reference,scale_size_reference,scale_size_reference)

        switch(axis_active){
            case "x":
                sizeReferenceLocationX()
                break;
            case "y":
                sizeReferenceLocationY()
                break;
            case "z":
                sizeReferenceLocationZ()
                break;
        }
    }

     //Show or not the notebook object
    var showSizeReference = to_show =>{
        if(size_reference && to_show){
            scene.add(size_reference)
        }else{
            scene.remove(size_reference)
        }
    }

    var calculateScaleSizeReferer = ()  => {
        //This scale is for the reference to get the same size than the object
        var scale_for_object_size = ((z_default*scale_for_render)/size_reference_axis.z)
        var user_size_object =(z_default*scale)
        var reference_real_size = 205
        scale_size_reference = (reference_real_size * scale_for_object_size) /  user_size_object
    }

    var  loadSizeReference = () =>{
        // Loading notebook
        if (size_reference==null){
            // Model/material loading!
            var loader3mf = new THREE.ThreeMFLoader()
            // load a resource
            loader3mf.load(
                // resource URL
                '/static/models/preview/bottle.3mf',
                // called when resource is loaded
                function ( object) {
                    size_reference=object
                    calculateBoxSizeReference()
                    calculateScaleSizeReferer()
                    size_reference.scale.set(scale_size_reference,scale_size_reference, scale_size_reference)
                    sizeReferenceLocationX()
                    size_reference.castShadow = true
                    size_reference.receiveShadow = true
                    scene.add(size_reference)
                },
                // called when loading is in progresses
                function ( xhr ) {progressBar(xhr.loaded / xhr.total * 100 ) },
                // called when loading has errors
                function ( error ) {alert($('#detail-script').attr('data-error-loading-model-text'))}
            )
        }
    }

    var min_scale = $('#detail-script').attr('data-min-scale')/100
    var max_scale = $('#detail-script').attr('data-max-scale')/100
    var changeScaleToAxis = (axis_size) =>{
        switch(axis_active){
            case "x":
                scale = axis_size/x_default
                break
            case "y":
                scale = axis_size/y_default
                break
            case "z":
                scale = axis_size/z_default
                break
        }
        if(scale>max_scale){
            scale=max_scale
        }
        if(scale<min_scale){
            scale=min_scale
        }
        setSize()
        updatePrice()
    }

    var addMilimiterToAxis = (num) =>{
        var axis_size=0
        switch(axis_active){
            case "x":
                axis_size = (x_default*scale)+num
                break
            case "y":
                axis_size = (y_default*scale)+num
                break
            case "z":
                axis_size = (z_default*scale)+num
                break
        }
        changeScaleToAxis(axis_size)
    }

    $(".btn-plus-size").click(()=>{
        addMilimiterToAxis(1)
        updateSizeReferenceScale()
    })

    $(".btn-minus-size").click(()=>{
        addMilimiterToAxis(-1)
        updateSizeReferenceScale()
    })

    $("#sizeModal").on("shown.bs.modal",(e) => {
        $("#input-new-size").val($(".size-"+axis_active).html())
        $("#input-new-size").focus()
    })

    $("#btn-new-size").click(()=>{
        changeScaleToAxis(parseFloat($("#input-new-size").val())*10)
        updateSizeReferenceScale()
        //Hide the modal
        $("#sizeModal").modal('hide')
        $('body').removeClass('modal-open')
    })

    $(".size").click(() => {
        if($(".btn-plus-size").hasClass("sr-only")){
            loadSizeReference()
            showSizeReference(true)
            //Modified button
            $(".size").removeClass("btn-outline-muted")
            $(".size").addClass("btn-muted")
            //Show controls and labels
            $(".btn-plus-size").removeClass("sr-only")
            $(".btn-minus-size").removeClass("sr-only")
            $(".size-label").removeClass("sr-only")
            //Stop rotation
            rotate=false
            //Set position x
            $("#x").click();
        }else{
            showSizeReference(false)
            //Modified button
            $(".size").removeClass("btn-muted")
            $(".size").addClass("btn-outline-muted")
            //Hide controls and labels
            $(".btn-plus-size").addClass("sr-only")
            $(".btn-minus-size").addClass("sr-only")
            $(".size-label").addClass("sr-only")
            $(".arrow-z").addClass("sr-only")

            //Cotinuos rotation
            rotate=true
        }
    })

    var setSize = () => {
        x= (x_default*scale).toFixed(2)
        y= (y_default*scale).toFixed(2)
        z= (z_default*scale).toFixed(2)
        var x_cm= (x / 10).toFixed(2)
        var y_cm= (y / 10).toFixed(2)
        var z_cm= (z / 10).toFixed(2)
        $(".size-x").html(x_cm)
        $(".size-y").html(y_cm)
        $(".size-z").html(z_cm)

        updatePrice()
    }

    var wall_volume_mm = $('#detail-script').attr('data-wall-volume-mm')
    var infill_percentaje = $('#detail-script').attr('data-infill-percentaje')
    var materials = JSON.parse($('#detail-script').attr('data-materials'))

    var updatePrice = () =>{
        $(".label-price").addClass("sr-only")
        $(".loader-price").removeClass("sr-only")

        var material = $("#id_material").val()
        var dic_price = calculatePrice(object3d,scale,wall_volume_mm,infill_percentaje,materials[material])
        $("#id_volume_infill").val(dic_price["volume_infill"])
        $("#id_volume_wall").val(dic_price["volume_wall"])
        $("#id_weight_default").val(dic_price["weight"])
        $(".price").html(dic_price["price"])

        $(".label-price").removeClass("sr-only")
        $(".loader-price").addClass("sr-only")
    }

/* -----------------------------END PRODUCT'S CONTROLS-------------------------- */


/* -----------------------------PRODUCT'S COLORS-------------------------- */
/* Shows colors depending of material */
    $(".material").click(e=>{
        var id = $(e.currentTarget)[0].id.split("-")[1]
        $("#id_material").val(id)
        $(".material").removeClass("btn-outline-muted")
        $(".material").addClass("btn-muted")
        $(".material i").addClass("sr-only")
        $("#"+id).removeClass("btn-muted")
        $("#"+id).addClass("btn-outline-muted")
        $("#"+id+" i").removeClass("sr-only")

        getColors()
    })

    var getColors = () =>{
        var id = $("#id_material").val()
        var url = $('#detail-script').attr('data-url-colors');
        var request = $.ajax({
            type:"GET",
            url:url,
            data:{
                "id":id,
            }
        })
        request.done((response)=>{
            var name_material = response.name_material
            var description_material = response.description_material
            response = JSON.parse(response.colors)
            var field, color_id,name, hexadecimal
            var color_default_id = $('#detail-script').attr('data-color-default-id')
            var color_default_name = $('#detail-script').attr('data-color-default-name')
            var color_default_hex = $('#detail-script').attr('data-color-default-hex')
            var color_default_material_id = $('#detail-script').attr('data-color-default-material-id')
            colors = []

            if(id==color_default_material_id){
                $("#color").append('<option value="'+color_default_id+'">'+color_default_name+'</option>')
                colors.push({color:color_default_hex,title:color_default_name})
            }
            $.each(response, (i, item) => {
                field =item.fields
                color_id = item.pk
                name = field.name
                hexadecimal = field.hexadecimal
                if(color_id!=color_default_id){
                    $("#color").append('<option value="'+color_id+'">'+name+'</option>')
                    colors.push({color:'#'+hexadecimal,title:name})
                }else{
                    $("#id_color").val(color_id)
                }
                dic_colors[hexadecimal.toLowerCase()]=color_id
            })
            $(".color-picker-wrap").before('<input class="color-picker cp-md">')
            $(".color-picker-wrap").remove()
            createPalette(colors)
            $(".color-picker-wrap ul li[title="+color_default_name+"]").click()
            setColor()

            //I change material's tooltip
            $("#btn-tooltip-material").attr("data-content",description_material)
            $("#btn-tooltip-material").attr("data-original-title",name_material)

        })
    }
    getColors()

    setColor = () =>{
        color_object= getHexadecimalColorSelected();
        $("#id_color").val(getIdColorSelected());
        if(object3d){
            object3d.material.color = new THREE.Color(color_object);
            object3d.needsUpdate = true;
            setPrice();
        }
    }

    var getHexadecimalColorSelected = () =>{
        return $(".color-picker-wrap input").val();
    }

    var getIdColorSelected = () =>{
        return dic_colors[getHexadecimalColorSelected().split("#")[1]];
    }

/* -----------------------------END PRODUCT'S COLORS-------------------------- */

/* -----------------------------PRODUCT'S COMMENTS-------------------------- */
    $("#id_body").keyup(event => {
        event.preventDefault()
        if(event.keyCode===13){
            $("#btn-comment").click()
        }
    })

    $(".star-comment").click(e => {
        let id = $(e.currentTarget)[0].id.split("-")[2]
        $("#id_score").val(id)
        $(".star-comment").removeClass("text-warning")
        $(".star-comment").removeClass("fa")
        $(".star-comment").addClass("far")
        for(let i=id;i>0; i--){
            $("#star-rating-"+i).addClass("text-warning")
            $("#star-rating-"+i).addClass("fa")
            $("#star-rating-"+i).removeClass("far")
        }
    });

    //New vote
    $(document).on("click",".vote-comment",event=>{
        event.preventDefault();

        let url = $('#detail-script').attr('data-url-new-vote')
        let id_aux = $(event.currentTarget)[0].id.split("-")
        let csrf_token = $('#detail-script').attr('data-csrf-token')
        let review = id_aux[0]
        let delta

        if(id_aux[1]==="up"){delta = 1}
        else{ delta = -1 }
        let request = $.ajax({
            type:"POST",
            url:url,
            data:{
                "review":review,
                "delta":delta,
                "csrfmiddlewaretoken":csrf_token
            }
        })
        request.done(response =>{
            if(!response.error){
                $("#"+review+"-up").addClass("text-muted")
                $("#"+review+"-down").addClass("text-muted")
                if(response.positive){
                    $("#"+review+"-up").removeClass("text-muted")
                }
                if(response.negative){
                    $("#"+review+"-down").removeClass("text-muted")
                }
                $("#"+review+"-num-votes").html(response.num_votes)
            }
        })
    })

    //New comment
    $("#btn-comment").click(()=>{
        let url = $('#detail-script').attr('data-url-new-comment')
        let missing_body = $('#detail-script').attr('data-missing-body')
        let product_id = $('#detail-script').attr('data-product')
        let csrf_token = $('#detail-script').attr('data-csrf-token')
        let missing_star = $('#detail-script').attr('data-missing-star')
        let you = $('#detail-script').attr('data-comment-you')
        let now = $('#detail-script').attr('data-comment-now')
        let body = $("#id_body").val()
        let stars = $("#id_score").val()
        if(body){
            if(stars){
                let request = $.ajax({
                    type:"POST",
                    url:url,
                    data:{
                        "body":body,
                        "score":stars,
                        "product":product_id,
                        "csrfmiddlewaretoken":csrf_token
                    }
                });
                request.done(response=>{
                    if(!response.error){
                        $("#comment-section").remove()
                        let comment = ' <div class="comment"> \
                                <div class="comment-author-ava text-center"> '
                        if(response.user_photo){
                            comment+= '<img src="'+response.user_photo_path+'" alt="Comment">'
                        }else{
                            comment+='<i class="fa fa-user-circle fa-3x"></i>'
                        }
                        comment+='</div> \
                                <div class="comment-body p-2"> \
                                  <div class="comment-header d-flex flex-wrap justify-content-between "> \
                                    <p class="mb-1"> \
                                        <span class="text-bold "> \
                                        '+you+'\
                                        </span> \
                                        <small class="text-muted"> \
                                            '+now+' \
                                        </small> \
                                    </p> \
                                    <div> \
                                        <div class="rating-stars">'
                        for(let i=1;i<=5;i++){
                            if(response.score>=i){
                                comment+='<i class="fa fa-star text-warning"></i>'
                            }else{
                                comment+='<i class="far fa-star"></i>'
                            }
                        }
                        comment+='</div> \
                                    </div> \
                                  </div> \
                                  <p class="comment-text mb-1">'+response.body+'</p> \
                                  <div class="comment-footer text-muted"> \
                                      <a href="#" class="text-muted vote-comment" id="'+response.review_id+'-up"><i class="fas fa-thumbs-up"></i></a>&nbsp; \
                                      <span id="'+response.review_id+'-num-votes">0</span> \
                                      &nbsp; &nbsp; &nbsp; \
                                      <a href="#" class="text-muted vote-comment" id="'+response.review_id+'-down"><i class="fas fa-thumbs-down"></i></a> \
                                  </div> \
                                </div> \
                              </div>'
                        $("#title-comment").after(comment)
                        $('html,body').animate({scrollTop: $("#title-comment").offset().top}, 2000)
                        $("#no-comment").remove()
                    }else{alert(response.response)}
                })
            }else{alert(missing_star)}
        }else{alert(missing_body)}
    })
/* -----------------------------END PRODUCT'S COMMENTS-------------------------- */

/* -----------------------------PRODUCT'S VIEW-------------------------- */

/* ------------VARIABLES-------------- */
    var width = $(".model3d").width()
    var height = $(".model3d").height()
    var container, stats, cameraTarget, renderer,controls
    var show_stats = $('#detail-script').attr('data-show-stats')
    var render_object3d
    var obj_rotation_x,obj_rotation_y,obj_rotation_z,obj_position_x,obj_position_y,obj_position_z

/* ------------IF IT IS COMPATIBLE-------------- */
    if ( WEBGL.isWebGLAvailable() === false ) {
        document.body.appendChild( WEBGL.getWebGLErrorMessage() )
    }

/* ------------START-------------- */
    init()
    animate()

/* ------------GENERATES 3D SCENE-------------- */
    function init() {

        container = document.getElementById("webgl")

/* ------------CAMERA-------------- */
        //(Zoom,proportion,scale windows, ?)
        camera = new THREE.PerspectiveCamera( 35, width/ height, 1, 15 )
        camera.position.set( 3, 0.15, 3 )
        cameraTarget = new THREE.Vector3( 0, 0, 0 )

/* ------------SCENE-------------- */
        scene = new THREE.Scene()
        scene.background = new THREE.Color( 0x161616 )

/* ------------FOX-------------- */
        fog_default_plane = new THREE.Fog( 0x72645b, 2, 15 )
        fog_default_texture= new THREE.Fog( 0x72645b, 2, 30 )
        scene.fog = fog_default_plane

/* ------------PREVIEW-------------- */
        //Ground
        material_default_plane = new THREE.MeshPhongMaterial( { color: 0xf7f7f7, specular: 0x101010 })
        plane = new THREE.Mesh(
            new THREE.PlaneBufferGeometry( 40, 40 ),
            material_default_plane
        );
        plane.rotation.x = -Math.PI/2
        plane.position.y = -0.5
        scene.add( plane )

        plane.receiveShadow = true

        //Background Sides
        var plane_background_geometry = new THREE.PlaneBufferGeometry( 18, 5 )
        var plane_background_material = new THREE.MeshBasicMaterial( { color: 0xffffff, specular: 0x101010 })
        var position_y = 2
        //Side 1
        plane_background_side1 = new THREE.Mesh(
            plane_background_geometry,
            plane_background_material
        );
        plane_background_side1.position.y = position_y
        plane_background_side1.position.z = -8
        //Side 2
        plane_background_side2 = new THREE.Mesh(
            plane_background_geometry,
            plane_background_material
        );
        plane_background_side2.position.x = -8
        plane_background_side2.position.y = position_y
        plane_background_side2.rotation.y = Math.PI/2
        //Side 3
        plane_background_side3 = new THREE.Mesh(
            plane_background_geometry,
            plane_background_material
        );
        plane_background_side3.position.x = 8
        plane_background_side3.position.y = position_y
        plane_background_side3.rotation.y = -Math.PI/2
        //Side 4
        plane_background_side4 = new THREE.Mesh(
            plane_background_geometry,
            plane_background_material
        );
        plane_background_side4.position.z = 8
        plane_background_side4.position.y = position_y
        plane_background_side4.rotation.y = Math.PI

/* ------------CONTROL OF THE CAMERA-------------- */
        //Controls
        //controls = new THREE.TrackballControls(camera, container)

/* ------------LIGTHS-------------- */
        scene.add( new THREE.HemisphereLight( 0x443333, 0x111122 ) )
        addShadowedLight( 1, 1, 1, 0xbcbaa7, 1 )
        addShadowedLight( 0.5, 1, -1, 0xbcbaa7, 0.8 )


/* ------------RENDERER-------------- */
        renderer = new THREE.WebGLRenderer( { antialias: true } )
        renderer.setPixelRatio(window.devicePixelRatio * 0.9)
        renderer.setSize( width, height)
        renderer.gammaInput = true
        renderer.gammaOutput = true
        renderer.shadowMap.enabled = false
        container.append( renderer.domElement )

/* ------------SHOW OBJECT 3D-------------- */
        obj_position_x = parseFloat($('#detail-script').attr('data-position-x'))
        obj_position_y = parseFloat($('#detail-script').attr('data-position-y'))
        obj_position_z = parseFloat($('#detail-script').attr('data-position-z'))

        obj_rotation_x = parseFloat($('#detail-script').attr('data-rotation-x')) * Math.PI/180
        obj_rotation_y = parseFloat($('#detail-script').attr('data-rotation-y')) * Math.PI/180
        obj_rotation_z = parseFloat($('#detail-script').attr('data-rotation-z')) * Math.PI/180
        /* -------NEXUS------- */
        var model_stl = $('#detail-script').attr('data-url-model-stl')
        var model_nexus = $('#detail-script').attr('data-url-model-nexus')
        var material_model = new THREE.MeshPhongMaterial()
        if (model_nexus){
            obj_rotation_x= -90 * Math.PI/180
            var model = getURLParameter('model') || model_nexus
            object3d = new NexusObject(model, ()=>{
                //This is executed when finish the load of model

                //Set size model
                var target = new THREE.Vector3();
                var p = object3d.geometry.boundingBox.getCenter(target).negate();
	            obj_position_x= p.x
	            obj_position_z= p.y

                object3d.material = material_model
                initModel(object3d.geometry.boundingBox)
            }, function() { redraw = true}, renderer)


        }else{
        /* -------STL------- */
            var loader = new THREE.STLLoader()
            loader.load(model_stl, function ( geometry ) {
                geometry.center()
                object3d= new THREE.Mesh( geometry, material_model )
                initModel(new THREE.Box3().setFromObject(object3d))
            },
                // called when loading is in progresses
                function ( xhr ) { progressBar(xhr.loaded / xhr.total * 100 )},
                // called when loading has errors
                function ( error ) {alert($('#detail-script').attr('data-error-loading-model-text'))})

        }

/* ------------STATS-------------- */
        if(show_stats==="True"){
            stats = new Stats()
            container.append( stats.dom )
        }
/* ------------RESIZE EVENT-------------- */
        window.addEventListener( 'resize', onWindowResize, false )
    }

    function initModel(box){
        //Save the default sizes
        var size_axis = new THREE.Vector3();
        box.getSize(size_axis)

        x_default= size_axis.x
        y_default= size_axis.y
        z_default= size_axis.z
        // Max z:1.26, x:1.67, y: 1.67
        //Adjust scale for object
        calculateScaleForRender(x_default,1.67)
        calculateScaleForRender(y_default,1.67)
        calculateScaleForRender(z_default,1.26)
        object3d.scale.set(scale_for_render,scale_for_render,scale_for_render);
        //Settings
        object3d.castShadow = true;
        object3d.receiveShadow = true;
        //Add display options
        color_object= getHexadecimalColorSelected()
        object3d.material.color = new THREE.Color(color_object)

        object3d.position.set(obj_position_x,obj_position_y, obj_position_z)
        object3d.rotation.set(obj_rotation_x, obj_rotation_y, obj_rotation_z)
        //Add to scene
        scene.add(object3d);
    }

    function getURLParameter(name) {
        return decodeURIComponent((new RegExp('[?|&]' + name + '=' + '([^&;]+?)(&|#|;|$)').exec(location.search) || [null, ''])[1].replace(/\+/g, '%20')) || null;
    }

    // Add shadowed light in one specific position
    function addShadowedLight( x, y, z, color, intensity ) {

        var directionalLight = new THREE.DirectionalLight( color, intensity );
        directionalLight.position.set( x, y, z );
        scene.add( directionalLight );

        directionalLight.castShadow = true;

        var d = 1;
        directionalLight.shadow.camera.left = -d;
        directionalLight.shadow.camera.right = d;
        directionalLight.shadow.camera.top = d;
        directionalLight.shadow.camera.bottom = -d;

        directionalLight.shadow.camera.near = 1;
        directionalLight.shadow.camera.far = 4;

        directionalLight.shadow.mapSize.width = 1024;
        directionalLight.shadow.mapSize.height = 1024;

        directionalLight.shadow.bias = -0.002;

    }

    // Resize the screen when change the mobile's size
    function onWindowResize() {
        width = $(".model3d").width();
        height = $(".model3d").height();

        camera.aspect = width / height;
        camera.updateProjectionMatrix();

        renderer.setSize( width, height );
        //controls.handleResize();
    }

    //Calculate the object's max size to adapt it to screen size
    function calculateScaleForRender(axis,max_mm_axis){
        if (axis*scale_for_render>max_mm_axis){
           scale_for_render = max_mm_axis/axis
        }
    }

    //Change plane material
    function changeMaterialPlane(material){
        plane.material= material
    }

    //Change material of all the background sides
    function changeMaterialBackground(material){
        plane_background_side1.material= material
        plane_background_side2.material= material
        plane_background_side3.material= material
        plane_background_side4.material= material
    }

    //Show or not the background plane
    function showBackgroundPlane(to_show){
        if(to_show){
            scene.add(plane_background_side1)
            scene.add(plane_background_side2)
            scene.add(plane_background_side3)
            scene.add(plane_background_side4)
            scene.fog = fog_default_textures
        }else{
            scene.remove(plane_background_side1)
            scene.remove(plane_background_side2)
            scene.remove(plane_background_side3)
            scene.remove(plane_background_side4)
            plane.material = material_default_plane
            scene.fog = fog_default_plane
        }
    }

    function animate() {
        requestAnimationFrame( animate );
        render();
        if(show_stats==="True"){
            stats.update();
        }
    }

    setRotate = flag =>{
        rotate = flag
    }

    var rotate = true,redraw = true, timer=0
    //Render the scene
    function render() {

        if(rotate){
            timer = new Date().getTime()*0.0003
            camera.position.x = Math.cos( timer ) * 3 +cameraTarget.x;
            camera.position.z = Math.sin( timer ) * 3+cameraTarget.z;

        }
        camera.lookAt( cameraTarget );
        //controls.update();
        renderer.render( scene, camera );
    }

    /* -----------------------------TEXTURES-------------------------- */

    //Return the material of the urlTexture
    function materialOfTexture(urlTexture,repeat_x,repeat_y){
        var texture = new THREE.TextureLoader().load(urlTexture.toString());
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set( repeat_x,repeat_y);
        return  new THREE.MeshBasicMaterial( { map: texture } );
    }

    //Generate the texture for the grass
    function generateTexture() {
        var canvas = document.createElement( 'canvas' );
        canvas.width = 3400;
        canvas.height = 3400;
        var context = canvas.getContext( '2d' );
        for ( var i = 0; i < 180000; i ++ ) {
            context.fillStyle = 'hsl(0,0%,' + ( Math.random() * 50 + 50 ) + '%)';
            context.beginPath();
            context.arc( Math.random() * canvas.width, Math.random() * canvas.height, Math.random() + 0.15, 0, Math.PI * 2, true );
            context.fill();
        }
        context.globalAlpha = 0.075;
        context.globalCompositeOperation = 'lighter';
        return canvas;
    }



    //Show or not the grass
    function showGrass(to_show){
        return new Promise((resolve, reject) => {
            if(to_show){
                grass_objects.traverse ( function (child) {
                    if (child instanceof THREE.Mesh) {
                        child.visible = true;
                    }
                })
            }else{
                grass_objects.traverse ( function (child) {
                    if (child instanceof THREE.Mesh) {
                        child.visible = false;
                    }
                })
            }
        })
    }

    var step=1
    var material_desktop_wall, material_desktop_floor,material_home_wall,material_home_floor
    var material_characters_wall,material_characters_floor, material_world_wall,material_world_floor,grass_objects = new THREE.Group()

    $(".preview").click(function(){
        changePreview().then()
        if(grass_objects.length===0){
            meshGrassGenerate
            .then(console.log("Good"))
            .catch(console.error("Wrong"))
        }
    })

    var meshGrassGenerate =  () =>{
        return new Promise((resolve, reject)=> {
        console.log('aaa')
        var geometry = new THREE.PlaneBufferGeometry( 14, 14)
        var texture = new THREE.CanvasTexture( generateTexture())
        for ( var i = 0; i < 15; i ++ ) {
            var material = new THREE.MeshBasicMaterial( {
                color: new THREE.Color().setHSL( 0.3, 0.75, ( i / 15 ) * 0.4 + 0.1 ),
                map: texture,
                        depthTest: true,
                        depthWrite: false,
                        transparent: true
                } )
            var mesh = new THREE.Mesh( geometry, material )
            mesh.position.y = (i * 0.004) -0.49
            mesh.rotation.x = - Math.PI / 2
            grass_objects.add(mesh)
        }
        scene.add(grass_objects)
        showGrass(false)

    })
    }

    function showTextureDefault(){
        showBackgroundPlane(false)
        showGrass(false)
    }


    function showTextureDesktop(){
        showBackgroundPlane(true)
        //Loading materials
        if(material_desktop_wall==null){
            material_desktop_wall = materialOfTexture('/static/js/catalogue/textures/wall_desktop.webp',1,1)
        }
        if(material_desktop_floor==null){
            material_desktop_floor = materialOfTexture('/static/js/catalogue/textures/desktop.webp',20,20)
        }
        //Set materials at plane and wall
        changeMaterialPlane(material_desktop_floor)
        changeMaterialBackground(material_desktop_wall)
    }

    function showWorldTexture(){
        //Loading materials
        if(material_world_floor==null){
            material_world_floor = materialOfTexture('/static/js/catalogue/textures/world_floor.webp',15,15)
        }
        if(material_world_wall==null){
            material_world_wall = materialOfTexture('/static/js/catalogue/textures/world_wall.webp',1,1)
        }
        //Set materials at plane and wall
        changeMaterialPlane(material_world_floor)
        changeMaterialBackground(material_world_wall)
    }

    function showCharactersTexture(){
        //Loading materials
        if(material_characters_floor==null){
            material_characters_floor = materialOfTexture('/static/js/catalogue/textures/characters_floor.webp',30,30)
        }
        if(material_characters_wall==null){
            material_characters_wall = materialOfTexture('/static/js/catalogue/textures/characters_wall.webp',1,1)
        }
        //Set materials at plane and wall
        changeMaterialPlane(material_characters_floor)
        changeMaterialBackground(material_characters_wall)
    }

    function showHomeTexture(){
        showGrass(true).then().catch()

        if (material_home_floor==null){
            material_home_floor = new THREE.MeshBasicMaterial( { color: 0x002600, specular: 0x101010 })
        }
        if(material_home_wall==null){
            material_home_wall = materialOfTexture('/static/js/catalogue/textures/home_wall.webp' ,1,1)
        }
        changeMaterialPlane(material_home_floor)
        changeMaterialBackground(material_home_wall)

    }

    //Change the preview
    function changePreview(){
        return new Promise((resolve,request) =>{
            //Change the step
            step++
            if(step>5){step=1}
            //SHow the dots or not
            if(step>1){$("#dots").removeClass("sr-only")}
            else{$("#dots").addClass("sr-only")}
            //Add transparency to dots
            $(".dots-textures i").addClass("transparent-3")
            //Active dot
            $("#dots-"+step).removeClass("transparent-3")
            switch(step){
                case 1 :
                    showTextureDefault()
                    break;
                case 2:
                    showTextureDesktop()
                    break;
                case 3:
                    showWorldTexture()
                    break;
                case 4:
                    showCharactersTexture()
                    break;
                case 5:
                    showHomeTexture()
                    break;
                }
                resolve()
            })
    }
    /* -----------------------------END TEXTURES-------------------------- */

/* -----------------------------END PRODUCT'S VIEW-------------------------- */
/* END Shows render 3d object  */

/* -----------------------------PRODUCT'S PRICE-------------------------- */
    function loadingPrice(){
       $(".price").html('<div class="loader"></div>');
    }

    function setPrice(){

        let request = $.ajax({
            type: "POST",
            url: $('#detail-script').attr('data-url-price-model'),
            data:{

                "volume_infill": 100,
                "volume_wall": 100,
                "size":100,
                "color":getIdColorSelected(),
                "product":$('#detail-script').attr('data-product-id'),
                "csrfmiddlewaretoken":$('#detail-script').attr('data-csrf-token')
            },
        });
        request.done(function(response){
            //console.log(response);
            if (!response.error){
                if(response.has_discount){
                    $(".price").html('<del class="text-muted">$'+response.price_without_discount+'</del>&nbsp; $'+response.price);
                }else{
                    $(".price").html("$"+response.price);
                }
                $("#weight").html(response.weight.toFixed(2));
            }else{
                alert(response.response);
            }
        })
    }
/* -----------------------------END PRODUCT'S PRICE-------------------------- */
})


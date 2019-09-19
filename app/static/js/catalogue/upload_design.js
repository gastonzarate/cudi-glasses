/* Global variables */
var color_object
var object3d, x,y,z, x_default, y_default, z_default,cube
var volume_wall, volume_infill, scale=1,scale_to_display=1
var scene, plane, material_default_plane, fog_default_plane, camera
var plane_background_side1, plane_background_side2, plane_background_side3, plane_background_side4
var dic_colors = {}, setColor, setRotate, font
var size_reference
var scale_size_reference=1
//Box with the size of reference
var size_reference_axis
var progressBar


$(document).ready(() => {
/* -----------------------------FORM-------------------------- */
var debug = $('#upload-script').attr('data-debug')

$("#btn-basket").click(e=>{
    if($("#id_color").val()===""){
        $(".error-form-label").removeClass("sr-only")
        $(".text-error-form").html($('#upload-script').attr('data-error-no-color'))
        ga('send','event','Error','Click','No color selected')
        return
    }
    if(debug!="True"){
        if($("#id_url_model_file").val()===""){
            if($(".file-url").val()===""  ){
                $(".error-form-label").removeClass("sr-only")
                $(".text-error-form").html($('#upload-script').attr('data-error-no-file'))
                $(".progress-bar").focus()
                ga('send','event','Error','Click','No upload design')
                return
            }else{
                $("#id_url_model_file").val($(".file-url").val().replace(/\s/g,"+"))
            }
        }
    }else{
        $("#id_url_model_file").val("https://cudistation.s3-sa-east-1.amazonaws.com/models/Cudi.stl")
    }

    ga('ec:addProduct',{
        'id':$("#id_url_model_file").val(),
        'name':$("#id_title").val(),
        'quantity':$("#id_quantity").val(),
        'volume_wall':$("#id_volume_wall").val(),
        'wall_thickness':$("#id_wall_thickness").val(),
        'volume_infill':$("#id_volume_infill").val(),
        'infill':$("#id_infill").val(),
        'material':$("#id_select_material option:selected").text(),
        'color':getNameColorSelected(),
        'x_default':x_default,
        'y_default':y_default,
        'z_default':z_default,
        'x':(x_default*scale).toFixed(2),
        'y':(y_default*scale).toFixed(2),
        'z':(z_default*scale).toFixed(2),
        'scale':scale*100,
        'weight':$("#id_weight_default"),
        'price':$(".price").html(),
        });
    ga('ec:addImpression',{
        'id':$("#id_url_model_file").val(),
        'name':$("#id_title").val(),
    });
    ga('ec:setAction','basket',{'step':2});

    $(".error-form-label").addClass("sr-only")
    $("#basket-form").submit()
})
$("#btn-add-more").click(e=>{
    $("#id_add_more").val(true)
    $("#btn-basket").click()
})
/* -----------------------------END FORM-------------------------- */

/* -----------------------------PRODUCT'S CONTROLS-------------------------- */
    $(".advanced-settings").click(()=>{
        $(".range-slider").addClass("sr-only")
        $(".advanced-settings").addClass("sr-only")
        $("#range-input").removeClass("sr-only")
        $(".assisted-settings").removeClass("sr-only")
    })
    $(".assisted-settings").click(()=>{
        $(".range-slider").removeClass("sr-only")
        $(".advanced-settings").removeClass("sr-only")
        $("#range-input").addClass("sr-only")
        $(".assisted-settings").addClass("sr-only")
        setDefaultResistance()
    })

    var addClassLabelResistance=(id)=>{
        $(".btn-resistance").removeClass("active")
        $(".btn-resistance").removeClass("active-complementary")
        $("#resistance-"+id).addClass("active")
        $(".label-resistance").addClass("sr-only")
        $(".label-resistance-"+id).removeClass("sr-only")
        for(var i=0;i<id;i++){
            $("#resistance-"+i).addClass("active-complementary")
        }
    }

    // Change input value on label click
    $(".btn-resistance").click(e=>{
        var id = parseInt($(e.currentTarget)[0].id.split("-")[1])
        addClassLabelResistance(id)
        switch(id){
        case 1:
            $("#id_infill_input").val(5)
            $("#id_wall_thickness_input").val(0.9)
            break
        case 2:
            $("#id_infill_input").val(15)
            $("#id_wall_thickness_input").val(0.9)
            break
        case 3:
            $("#id_infill_input").val(30)
            $("#id_wall_thickness_input").val(1.2)
            break
        case 4:
            $("#id_infill_input").val(100)
            $("#id_wall_thickness_input").val(1.2)
            break
      }
      $("#id_infill").val($("#id_infill_input").val())
      $("#id_wall_thickness").val($("#id_wall_thickness_input").val())
      updatePrice()
    })

    //Update infill and wall thickness
    $("#id_infill_input").change(()=>{
        var val = $("#id_infill_input").val()
        if (val<0){
            $("#id_infill_input").val(0)
        } else if (val>100){
            $("#id_infill_input").val(100)
        }
        $("#id_infill").val($("#id_infill_input").val())
        updatePrice()
    })

    $("#id_wall_thickness_input").change(()=>{
        var val = $("#id_wall_thickness_input").val()
        if(val<0.3){
            $("#id_wall_thickness_input").val(0.3)
        }else if (val>1.8){
            $("#id_wall_thickness_input").val(1.8)
        }
        $("#id_wall_thickness").val($("#id_wall_thickness_input").val())
        updatePrice()
    })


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

        ga('send','event','Button','Click','Change Quantity')

        //Hide the modal
        $("#quantityModal").modal('hide')
        $('body').removeClass('modal-open')

        updatePrice()
    })

    progressBar = (percentaje) =>{
        percentaje = parseInt(percentaje)
        if(percentaje===100 || percentaje===0){
            $(".progress-bar").css("width","0%")
            $(".text-progress-bar").addClass("sr-only")
            $(".text-file-charger").removeClass("text-danger")
            $(".text-file-charger").addClass("text-green")
            $(".error-form-label").addClass("sr-only")
       }else{
            $(".progress-bar").css("width",percentaje+"%")
            $(".percentaje").html(percentaje)
            $(".text-file-charger").removeClass("text-green")
            $(".text-file-charger").addClass("text-danger")
            $(".text-progress-bar").removeClass("sr-only")
        }
    }


    var cameraPositionX = ()  =>{
        var pos_cam_axis_x_x = 0
        var pos_cam_axis_x_z = 5
        camera.position.set(pos_cam_axis_x_x, 0.15, pos_cam_axis_x_z)
    }

    var cameraPositionY = ()  =>{
        var pos_cam_axis_y_x = -5
        var pos_cam_axis_y_z = 0
        camera.position.set(pos_cam_axis_y_x, 0.15, pos_cam_axis_y_z)
    }

    var cameraPositionZ = ()  =>{
        var pos_cam_axis_z_x = -4
        var pos_cam_axis_z_z = 5
        camera.position.set(pos_cam_axis_z_x, 0.15, pos_cam_axis_z_z)
    }

    var setScalePercentaje = () =>{
        var scale_percentaje =(scale*100).toFixed(2)
        $("#input-x").val(scale_percentaje)
        $("#input-y").val(scale_percentaje)
        $("#input-z").val(scale_percentaje)
    }

    var scale_percentaje_active = false
    $(".btn-change-scale").click(()=>{
        if(scale_percentaje_active){
            scale_percentaje_active=!scale_percentaje_active
            $(".btn-change-scale").html("mm")
            setSize()
            ga('send','event','Button','Click','Show size in mm')
        }else{
            $(".btn-change-scale").html("%")
            setScalePercentaje()
            scale_percentaje_active=!scale_percentaje_active
            ga('send','event','Button','Click','Show size in %')
        }
    })

    var axis_active = ""
    $(".axis").click((e) => {
        //Entro cuando se hizo click para cambiar el tamaño y le quito el active a todos
        $(".axis").removeClass("active")
        //Muestro todos los iconos
        $(".axis span i").removeClass("sr-only")

        //Obtengo el elemento que se clickeo
        var id = $(e.currentTarget)[0].id
        $("#"+id).addClass("active")
        $("#"+id+" span input").focus()
        $("#"+id+" span i").addClass("sr-only")
        switch(id){
            case "x":
                axis_active="x"
                updateSizeReferenceScale()
                cameraPositionX()
                break;
            case "y":
                axis_active="y"
                updateSizeReferenceScale()
                cameraPositionY()
                break;
            case "z":
                axis_active="z"
                updateSizeReferenceScale()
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
        size_reference.rotation.set(0,90*Math.PI/180, 90*Math.PI/180)
        size_reference.position.set(-x_default*scale_to_display/2,(z_default*scale_to_display+size_reference_axis.x*scale_size_reference)/2+obj_position_y+0.05,z_default*scale_to_display/2)
    }

    var sizeReferenceLocationY = () =>{
        size_reference.rotation.set(0,0, 90*Math.PI/180)
        size_reference.position.set(0,(z_default*scale_to_display+size_reference_axis.x*scale_size_reference)/2+obj_position_y+0.05,-y_default*scale_to_display/2)
    }

    var sizeReferenceLocationZ = () =>{
        size_reference.rotation.set(-90*Math.PI/180,0, -180*Math.PI/180)
        size_reference.position.set((x_default*scale_to_display)/2+(size_reference_axis.x*scale_size_reference)/2+0.02,-0.49,(y_default*scale_to_display)/2)
    }

    var updateSizeReferenceScale = () =>{
        if(size_reference){
            calculateScaleSizeReferer()
            if(!changeSizeIsActive()){

                size_reference.scale.set(scale_size_reference,scale_size_reference,scale_size_reference)
                object3d.scale.set(scale_to_display,scale_to_display,scale_to_display)
                setPositionYObject()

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
        //This scale is to resize the reference to set it the same size than the object
        var scale_for_object_size = ((z_default*scale_to_display)/size_reference_axis.z)
        var user_size_object =(z_default*scale)
        var reference_real_size = 300
        scale_size_reference = (reference_real_size * scale_for_object_size) /  user_size_object

        var height_object = z_default*scale_to_display
        if(axis_active!="z"){
            var height_reference = size_reference_axis.x * scale_size_reference
            var height_total = height_object + height_reference
            var proportion_scale = 1.805/height_total
        }else{
            var height_reference = size_reference_axis.z * scale_size_reference
            var height_total = (height_object < height_reference) ? height_reference  : height_object
            var proportion_scale = 2.205/height_total
        }
        scale_to_display = proportion_scale*height_object*scale_to_display/ height_object
        scale_size_reference = proportion_scale*height_reference*scale_size_reference/ height_reference
    }

    var  loadSizeReference = () =>{
        // Loading notebook
        if (size_reference==null){
            var mtlLoader = new THREE.MTLLoader();
            mtlLoader.setPath( '/static/models/preview/' )
            mtlLoader.load('ruler.mtl', function( materials ) {

                materials.preload()

                // Model/material loading!
                var objLoader = new THREE.OBJLoader()
                objLoader.setMaterials( materials );
                objLoader.setPath( '/static/models/preview/' )
                // load a resource
                objLoader.load(
                    // resource URL
                    'ruler.obj',
                    // called when resource is loaded
                    function ( object ) {
                        size_reference = object
                        size_reference.children[0].material.color = new THREE.Color("#000000")
                        calculateBoxSizeReference()
                        updateSizeReferenceScale()
                        size_reference.castShadow = true
                        size_reference.receiveShadow = true
                        if(!changeSizeIsActive()){
                            scene.add(size_reference)
                        }
                    },
                    // called when loading is in progresses
                    function ( xhr ) { progressBar(xhr.loaded / xhr.total * 100 )},
                    // called when loading has errors
                    function ( error ) {alert($('#upload-script').attr('data-error-loading-model-text'))})
            })
        }
    }

    // I change the scale to get the real size of object
    var changeScaleToAxis = (axis_size) =>{
        //If scale by percentaje is active the variable axis_size contains de scale in percentaje
        if(!scale_percentaje_active){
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
        }else{
            scale=axis_size/100
        }
        $("#id_size").val((scale*100).toFixed(2))
        ga('send','event','Button','Click','Change Scale to '+scale)
        setSize()
        verifyMinAndMaxSize()
        updatePrice()
    }

    var verifyMinAndMaxSize=()=>{
        var text_error_min_size = $('#upload-script').attr('data-error-min-size')
        var text_error_max_size = $('#upload-script').attr('data-error-max-size')
        //I verify the correct size of the axis
        var flag=false
        resetErrorChangeAxis()

        if(scale*x_default<min_size){
            errorChangeSizeAxis("#input-x",text_error_min_size+min_size)
            ga('send','event','Error','Click','Minumum Size Exceeded')
            flag=true
        }
        if (scale*y_default<min_size){
            errorChangeSizeAxis("#input-y",text_error_min_size+min_size)
            ga('send','event','Error','Click','Minumum Size Exceeded')
            flag=true
        }
        if (scale*z_default<min_size){
            errorChangeSizeAxis("#input-z",text_error_min_size+min_size)
            ga('send','event','Error','Click','Minumum Size Exceeded')
            flag=true
        }
        if (scale*x_default>max_size_x){
            errorChangeSizeAxis("#input-x",text_error_max_size+max_size_x)
            ga('send','event','Error','Click','Max Size Exceeded')
            flag=true
        }
        if (scale*y_default>max_size_y){
            errorChangeSizeAxis("#input-y",text_error_max_size+max_size_y)
            ga('send','event','Error','Click','Max Size Exceeded')
            flag=true
        }
        if (scale*z_default>max_size_z){
            errorChangeSizeAxis("#input-z",text_error_max_size+max_size_z)
            ga('send','event','Error','Click','Max Size Exceeded')
            flag=true
        }
        if(!flag){
            resetErrorChangeAxis()
        }
        return flag
    }

    var resetErrorChangeAxis=()=>{
        $("#btn-basket").prop("disabled",false)
        $("#input-x").parent().removeClass("has-danger")
        $("#input-x").removeClass("form-control-danger")
        $("#input-y").parent().removeClass("has-danger")
        $("#input-y").removeClass("form-control-danger")
        $("#input-z").parent().removeClass("has-danger")
        $("#input-z").removeClass("form-control-danger")
        $(".error-size-label").addClass("sr-only")
    }

    var errorChangeSizeAxis=(selector,message)=>{
        $(selector).parent().addClass("has-danger")
        $(selector).addClass("form-control-danger")
        $("#btn-basket").prop("disabled",true)
        $(".price").html("-")
        $(".error-size-label").removeClass("sr-only")
        $(".error-size-text").html(message+"mm")
    }

    var addMilimiterToAxis = (num) =>{
        var axis_size=0
        if (!scale_percentaje_active){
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
        }else{
            axis_size=scale*100+num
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

    $(".input-size").change(()=>{
        changeScaleToAxis(parseFloat($(".size-"+axis_active).val()))
        updateSizeReferenceScale()
    })


    var resizeModel = () => {

     if(changeSizeIsActive()){
            loadSizeReference()
            showSizeReference(true)
            //Modified button
            $(".size").addClass("d-none")
            $(".size-active").removeClass("d-none")
            //Show controls and labels
            $(".btn-plus-size").removeClass("sr-only")
            $(".btn-minus-size").removeClass("sr-only")
            $(".size-label").removeClass("sr-only")
            //Removed the animation to button size
            $(".size").removeClass("pulse")
            //Stop rotation
            setRotate(false)
            //Set position x
            $("#x").click();
        }else{
            showSizeReference(false)
            //Modified button
            $(".size").removeClass("d-none")
            $(".size-active").addClass("d-none")
            //Hide controls and labels
            $(".btn-plus-size").addClass("sr-only")
            $(".btn-minus-size").addClass("sr-only")
            $(".size-label").addClass("sr-only")
            $(".arrow-z").addClass("sr-only")

            scale_to_display = calculateToDisplay([x_default,y_default,z_default])
            object3d.scale.set(scale_to_display,scale_to_display,scale_to_display)
            setPositionYObject()
            //Cotinuos rotation
            setRotate(true)
            //Reset camera position
            setPositionDefaultCamera()
        }

    }

    var changeSizeIsActive=()=>{
        return $(".btn-plus-size").hasClass("sr-only")
    }

    $(".size").click(() => {
        resizeModel()
    })

     $(".size-active").click(() => {
        resizeModel()
    })


    var setSize = () => {
        x= (x_default*scale).toFixed(2)
        y= (y_default*scale).toFixed(2)
        z= (z_default*scale).toFixed(2)
        $(".size-x").val(x)
        $(".size-y").val(y)
        $(".size-z").val(z)

        $(".size-x").html(x)
        $(".size-y").html(y)
        $(".size-z").html(z)

        if(scale_percentaje_active){
            setScalePercentaje()
        }
    }


    var updatePrice  = () =>{
        $(".label-price").addClass("sr-only")
        $(".loader-price").removeClass("sr-only")

        var wall_volume_mm = $('#id_wall_thickness_input').val()
        var infill_percentaje = $('#id_infill_input').val()

        var material = $("#id_material").val()
        var dic_price = calculateVolume(object3d,scale,wall_volume_mm,infill_percentaje,scale_to_display,scene,x_default,y_default,z_default,false)
        var request = $.ajax({
            type:"POST",
            url:$('#upload-script').attr('data-url-price-model'),
            data:{
                "csrfmiddlewaretoken":$('#upload-script').attr('data-csrf-token'),
                "volume_infill":dic_price["volume_infill"],
                "volume_wall":dic_price["volume_wall"],
                "height":z_default*scale,
                "material":$("#id_material").val()
            }
        })
        request.done((response)=>{
            if(!response.error){
                let quantity = $("#id_quantity").val()
                let total_cantidad = response.price * $("#id_quantity").val()
                $(".price").html(response.price)
                $(".label-price").removeClass("sr-only")
                $(".loader-price").addClass("sr-only")
                $(".weight").html(response.weight)
                $(".total-cantidad").html(total_cantidad)
                $("#id_volume_infill").val(dic_price["volume_infill"])
                $("#id_volume_wall").val(dic_price["volume_wall"])
                $("#id_weight_default").val(dic_price["weight"])
            }else{
                alert(response.response)
            }

        })
    }

/* -----------------------------END PRODUCT'S CONTROLS-------------------------- */


/* -----------------------------PRODUCT'S COLORS-------------------------- */
/* Shows colors depending of material */

    var changeMaterial= () =>{
        //Save the color of material selected
        if($("#id_color").val()){
            material_selected_before= $("#id_material").val()
        }

        var id = $("#id_select_material").val()
        $("#id_material").val(id)
        ga('send','event','Button','Click','Change Material to '+$("#id_select_material option:selected").text())
        //Show description of material
        $(".label-material").addClass("sr-only")
        $("#material-label-"+id).removeClass("sr-only")

        getColors()
    }

    var material_selected_before
    $(".material").change(e=>{
        changeMaterial()
        updatePrice()
    })

    var dic_color_selected_of_material = {}
    var min_size,max_size_x,max_size_y,max_size_z
    var getColors = () =>{
        var id = $("#id_material").val()
        var url = $('#upload-script').attr('data-url-colors')

        //I saved the color selected for material
        var name_color_selected
        if($("#id_color").val()){
            dic_color_selected_of_material[material_selected_before]=$("#id_color").val()
        }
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
            min_size=response.min_size
            max_size_x=response.max_size_x
            max_size_y=response.max_size_y
            max_size_z=response.max_size_z
            response = JSON.parse(response.colors)
            var field, color_id,name, hexadecimal,opacity
            colors = []

            $.each(response, (i, item) => {
                field =item.fields
                color_id = item.pk
                name = field.name
                hexadecimal = field.hexadecimal
                opacity = field.opacity

                $("#color").append('<option value="'+color_id+'">'+name+'</option>')
                colors.push({color:'#'+hexadecimal,title:name})
                dic_colors[hexadecimal.toLowerCase()]={"color_id":color_id,"opacity":opacity,'name':name}

                if(parseInt(dic_color_selected_of_material[id])===color_id && material_selected_before){
                    name_color_selected=name
                }
            })

            $(".color-picker-wrap").before('<input class="color-picker cp-md">')
            $(".color-picker-wrap").remove()
            createPalette(colors)
            if(material_selected_before){
                $(".color-picker-wrap ul li[title="+name_color_selected+"]").click()
                setColor()
            }

            //I change material's tooltip
            $("#btn-tooltip-material").attr("data-content",description_material)
            $("#btn-tooltip-material").attr("data-original-title",name_material)

            var flag = verifyMinAndMaxSize()
            if(flag && changeSizeIsActive()){
                $(".size").addClass("pulse")
            }


        })
    }

    setColor = () =>{
        color_object= getHexadecimalColorSelected()
        opacity_object= getOpacityColorSelected()
        $("#id_color").val(getIdColorSelected())
        ga('send','event','Button','Click','Change Color to '+getNameColorSelected())

        if(object3d){
            object3d.material.color = new THREE.Color(color_object)
            object3d.material.opacity=opacity_object
            object3d.needsUpdate = true
        }
    }

    var getHexadecimalColorSelected = () =>{
        return $(".color-picker-wrap input").val()
    }

    var getIdColorSelected = () =>{
        var color = getColorDictSelected()
        if (color){
            return color["color_id"]
        }
        return undefined
    }

    var getNameColorSelected = () =>{
        var color = getColorDictSelected()
        if (color){
            return color["name"]
        }
        return undefined
    }

    var getOpacityColorSelected = () =>{
        var color = getColorDictSelected()
        if (color){
            return getColorDictSelected()["opacity"]
        }else{
            return 1
        }
    }

    var getColorDictSelected = () =>{
        var dic
        if(getHexadecimalColorSelected()){
            dic = dic_colors[getHexadecimalColorSelected().split("#")[1]]
        }
        return dic
    }

/* -----------------------------END PRODUCT'S COLORS-------------------------- */


/* -----------------------------PRODUCT'S VIEW-------------------------- */

/* ------------VARIABLES-------------- */
    var width = $(".model3d").width()
    var height = $(".model3d").height()
    var container, stats, cameraTarget, renderer,controls
    var show_stats = $('#upload-script').attr('data-show-stats')
    var obj_rotation_x,obj_rotation_y,obj_rotation_z,obj_position_x,obj_position_y,obj_position_z

    var calculatePositionY = () =>{
        return obj_position_y=z_default*scale_to_display/2+plane.position.y
    }

    var setPositionYObject=()=>{
        obj_position_y=calculatePositionY()
        object3d.position.set(obj_position_x,obj_position_y,obj_position_z)
    }

    var setPositionDefaultCamera=()=>{
        camera.position.set( 3, 0.15, 3 )
    }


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
        setPositionDefaultCamera()
        cameraTarget = new THREE.Vector3( 0, 0, 0 )

/* ------------SCENE-------------- */
        scene = new THREE.Scene()
        scene.background = new THREE.Color( 0x161616 )

/* ------------FOX-------------- */
        fog_default_plane = new THREE.Fog( 0x72645b, 2, 20 )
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

/* ------------LIGTHS-------------- */
        scene.add( new THREE.HemisphereLight( 0x443333, 0x111122 ) )
        addShadowedLight( 1, 1, 1, 0xbcbaa7, 1 )
        addShadowedLight( 0.5, 1, -1, 0xbcbaa7, 0.8 )


/* ------------RENDERER-------------- */
        renderer = new THREE.WebGLRenderer( { antialias: true, preserveDrawingBuffer: true } )
        renderer.setPixelRatio(window.devicePixelRatio * 0.9)
        renderer.setSize( width, height)
        renderer.gammaInput = true
        renderer.gammaOutput = true
        if( /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ) {
              renderer.shadowMap.enabled = false
        }else{
            renderer.shadowMap.enabled = true
        }
        container.append( renderer.domElement )

/* ------------CONTROL OF THE CAMERA-------------- */
        //Controls
        controls = new THREE.OrbitControls(camera,renderer.domElement)
        controls.enableDamping =true // an animation loop is required when either damping or auto-rotation are enabled
        controls.dampingFactor = 0.6
        controls.autoRotate=true
        controls.autoRotateSpeed=1.8

        controls.screenSpacePanning = false

        controls.minDistance = 1
        controls.maxDistance = 8

        controls.maxPolarAngle = Math.PI / 2

/* ------------SHOW OBJECT 3D-------------- */
        obj_position_x = 0
        obj_position_y = 0
        obj_position_z = 0

        obj_rotation_x = parseFloat($('#upload-script').attr('data-rotation-x')) * Math.PI/180
        obj_rotation_y = parseFloat($('#upload-script').attr('data-rotation-y')) * Math.PI/180
        obj_rotation_z = parseFloat($('#upload-script').attr('data-rotation-z')) * Math.PI/180

/* ------------STATS-------------- */
        if(show_stats==="True"){
            stats = new Stats()
            container.append( stats.dom )
        }
/* ------------RESIZE EVENT-------------- */
        window.addEventListener( 'resize', onWindowResize, false )
    }

    var enabledToAddBasket=(flag)=>{
        if(flag){
            $(".loader-basket").addClass("sr-only")
            $("#btn-basket").attr("disabled",false)
        }else{
            $(".loader-basket").removeClass("sr-only")
            $("#btn-basket").attr("disabled",true)
        }
    }

    var changeModel=(file,show_settings=true)=>{
        $("#id_url_model_file").val("")
        $(".file-url").val("")
        $(".error-form-label").addClass("sr-only")

        scale=1
        enabledToAddBasket(false)
        var fr = new FileReader()
        var material_model = new THREE.MeshPhongMaterial({transparent:true})
        //I fill the name of model
        var title=file.name.split("\\").pop().split(".").shift()
        $(".text-product").html(title)
        $("#id_title").val(title)
        //I get the extension of file uploaded
        var extension = file.name.split("\\").pop().split(".").pop().toLowerCase()
        //Send event
        ga('send','event','Button','Click','Upload Design')
        if(extension==="stl"){
            showScene(show_settings)
            var model_stl = URL.createObjectURL(file)
            /* -------STL------- */
            var loader = new THREE.STLLoader()
            loader.load(model_stl, function ( geometry ) {
                // If the object3d exists it is delete from the scene
                if (object3d){
                    scene.remove(object3d)
                    //If resize is active it is disabled
                    if(!changeSizeIsActive()){
                        resizeModel()
                    }
                }
                geometry.center()
                object3d= new THREE.Mesh( geometry, material_model )
                initModel(new THREE.Box3().setFromObject(object3d))
                ga('ec:setAction','upload_design',{'step':1,'file_type':'stl','x_default':x_default,
                    'y_default':y_default,'z_default':z_default})
                enabledToAddBasket(true)
            },
            // called when loading is in progresses
            function ( xhr ) { progressBar(xhr.loaded / xhr.total * 100 )},
            // called when loading has errors
            function ( error ) {alert($('#upload-script').attr('data-error-loading-model-text'))})
        }else if (extension=="obj"){
            showScene(show_settings)
            var model_obj = URL.createObjectURL(file)
            /* -------OBJ------- */
            var loader = new THREE.OBJLoader()
            // load a resource
            loader.load(
                // resource URL
                model_obj,
                // called when resource is loaded
                function ( object ) {
                    object3d = object.children[0]
                    object3d.geometry.center()
                    object3d.material = material_model
                    initModel(new THREE.Box3().setFromObject(object3d))
                    ga('ec:setAction','upload_design',{'step':1,'file_type':'obj','x_default':x_default,
                    'y_default':y_default,'z_default':z_default})
                },
                // called when loading is in progresses
                function ( xhr ) { progressBar(xhr.loaded / xhr.total * 100 )},
                // called when loading has errors
                function ( error ) {alert($('#upload-script').attr('data-error-loading-model-text'))})
        }else{
            alert($('#upload-script').attr('data-error-extension-model-text'))
        }
    }



    $("#id_file_model").change(() => {
        var file = $("#id_file_model").prop('files')[0]
        changeModel(file)
    })

    $(".try-viewer").click(()=>{
        displayDesign("https://cudistation.s3-sa-east-1.amazonaws.com/models/Cudi.stl",)
    })

    var displayDesign=(url,show_settings=true)=>{
        var url_complete=url
        if(debug==="True"){
            url="/static/models/catalogue/Cudi.stl"
            url_complete="https://www.tiendacudi.com"+url
        }
        var blob = null
        var xhr = new XMLHttpRequest()
        xhr.open("GET", url)
        xhr.responseType = "blob"
        var name=url.split("/").pop()
        xhr.onload = function()
        {
            blob = xhr.response
            changeModel(new File([blob],name),show_settings)
            $("#id_url_model_file").val(url_complete)
        }
        xhr.send()

    }

    var model_url = $('#upload-script').attr('data-model')
    if(model_url!=""){
        displayDesign(model_url,false)
        $(".preview-model").removeClass("sr-only")
        $(".product-uploaded").removeClass("sr-only")
        $(".settings-model").addClass("sr-only")
        onWindowResize()
    }

    $(".btn-show-settings").click(()=>{
        $(".preview-model").addClass("sr-only")
        $(".settings-model").removeClass("sr-only")
    })

    var getColorCudi = () =>{
        return '#ed5825'
    }

    function initModel(box){
        //Save the default sizes
        var size_axis = new THREE.Vector3();
        box.getSize(size_axis)

        x_default= size_axis.x
        y_default= size_axis.y
        z_default= size_axis.z
        //Set size to form
        $("#id_size_x").val(x_default)
        $("#id_size_y").val(y_default)
        $("#id_size_z").val(z_default)

        // Max z:1.26, x:1.67, y: 1.67
        //Adjust scale for object
        scale_to_display = calculateToDisplay([x_default,y_default,z_default])
        object3d.scale.set(scale_to_display,scale_to_display,scale_to_display);
        //Settings
        object3d.castShadow = true;
        object3d.receiveShadow = true;
        //Add display options
        color_object= ( getHexadecimalColorSelected() ) ? getHexadecimalColorSelected() : getColorCudi();
        object3d.material.color = new THREE.Color(color_object)

        //I set the object's position
        obj_position_y = calculatePositionY()
        object3d.position.set(obj_position_x,obj_position_y, obj_position_z)
        object3d.rotation.set(obj_rotation_x, obj_rotation_y, obj_rotation_z)
        //Add to scene
        scene.add(object3d);
        //I select the first material
        changeMaterial()
        //I fill the size labels
        setSize()
        //Select the resistance
        setDefaultResistance()
        //Take a screenshot
        take_screenshot=true
    }
    var take_screenshot=false

    //Show the object 3d
    $(".btn-return").click(()=>{
        showScene(true,false)
    })

    //Show the scene with object 3d, if render object is true set the name of 3d model, adjust the screen
    //and the set progress bar in one
    var showScene=(show_settings,render_object=true)=>{
        if(show_settings){
            $(".product-uploaded").removeClass("sr-only")
        }
        $(".upload-product").addClass("sr-only")
        if(render_object){
            //I show scene
            onWindowResize()
            progressBar(1)
        }

    }

    $(".change-model").click(()=>{
        $(".preview-model").addClass("sr-only")
        $(".product-uploaded").addClass("sr-only")
        $(".upload-product").removeClass("sr-only")
        $(".btn-return").removeClass("sr-only")

        $(".file-remove").click()
        $("#id_file_model").val("")
    })

    var setDefaultResistance=()=>{
        $("#resistance-2").click()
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
        width = $(".model3d").width()
        height = $(".model3d").height()

        camera.aspect = width / height
        camera.updateProjectionMatrix()

        renderer.setSize( width, height )
    }

    //Calculate the object's max size to adapt it to screen size
    function calculateToDisplay(axes,max_mm_axes=[3,3,1.26]){
        var scale=1
        var axis, max_mm_axis
        for(var i=0; i<axes.length; i++){
            axis = axes[i]
            max_mm_axis = max_mm_axes[i]
            if (axis*scale>max_mm_axis){
                scale = max_mm_axis/axis
            }
        }
        return scale
    }

    function animate() {
        requestAnimationFrame( animate )
        render()
        if(show_stats==="True"){
            stats.update()
        }
    }

    setRotate = flag =>{
        controls.autoRotate=flag
    }

    redraw = true
    //Render the scene
    function render() {

        camera.lookAt( cameraTarget )
        controls.update()
        renderer.render( scene, camera )
        if(take_screenshot){
            var imgData = renderer.domElement.toDataURL("image/jpeg")
            saveImageModel(imgData)
            take_screenshot=false
        }
    }

    var saveImageModel =(imgData)=>{
        if(debug!="True" && $("#id_title").val()!="Cudi"){
             var request = $.ajax({
                type:"POST",
                url:$('#upload-script').attr('data-url-upload-model-image'),
                data:{
                    "csrfmiddlewaretoken":$('#upload-script').attr('data-csrf-token'),
                    "image_base_64":imgData,
                    "title":$("#id_title").val()
                }
            })
            request.done((response)=>{
                $("#id_image_model").val(response.url)
            })
        }else{
            $("#id_image_model").val("https://cudistation.s3-sa-east-1.amazonaws.com/images/models/Cudi.jpeg")
        }
    }

/* -----------------------------END PRODUCT'S VIEW-------------------------- */
/* END Shows render 3d object  */

/* -----------------------------PRODUCT'S PRICE-------------------------- */
    function loadingPrice(){
       $(".price").html('<div class="loader"></div>');
    }

/* -----------------------------END PRODUCT'S PRICE-------------------------- */
})


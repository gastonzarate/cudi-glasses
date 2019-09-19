var object3d_nexus, x,y,z, x_default_stl, y_default_stl, z_default_stl,x_default, y_default, z_default,cube
var volume_wall, volume_infill, scale_stl=1, scale_nexus=1,scale=1, size, object3d_stl
var scene, plane, material_default_plane, fog_default_plane, fog_default_textures, camera
var setRotate


$(document).ready(()=>{
/* ------------VARIABLES-------------- */
    var width = $(".model3d").width()
    var height = $(".model3d").height()
    var container, stats, cameraTarget, renderer,controls
    var show_stats = $('#product-update-script').attr('data-show-stats')
    var material = JSON.parse($('#product-update-script').attr('data-colors'))
    var render_object3d
    var obj_rotation_x,obj_rotation_y,obj_rotation_z,obj_position_x,obj_position_y,obj_position_z,infill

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


/* ------------CONTROL OF THE CAMERA-------------- */
        //Controls
        controls = new THREE.TrackballControls(camera, container)

/* ------------LIGTHS-------------- */
        scene.add( new THREE.HemisphereLight( 0x443333, 0x111122 ) )
        addShadowedLight( 1, 1, 1, 0xbcbaa7, 1 )
        addShadowedLight( 0.5, 1, -1, 0xbcbaa7, 0.8 )


/* ------------RENDERER-------------- */
        renderer = new THREE.WebGLRenderer( { antialias: true } )
        renderer.setPixelRatio( window.devicePixelRatio )
        renderer.setSize( width, height)
        renderer.gammaInput = true
        renderer.gammaOutput = true
        renderer.shadowMap.enabled = true
        container.append( renderer.domElement )

/* ------------SHOW OBJECT 3D-------------- */
        setPositions()
        infill=$("#id_infill").val()
        loadModels()

/* ------------STATS-------------- */
        if(show_stats==="True"){
            stats = new Stats()
            container.append( stats.dom )
        }
/* ------------RESIZE EVENT-------------- */
        window.addEventListener( 'resize', onWindowResize, false )
    }

    function setPositions(){
        obj_position_x=parseFloat($("#id_position_x").val())
        obj_position_y=parseFloat($("#id_position_y").val())
        obj_position_z=parseFloat($("#id_position_z").val())
        obj_rotation_x=parseFloat($("#id_rotation_x").val()) * Math.PI/180
        obj_rotation_y=parseFloat($("#id_rotation_y").val()) * Math.PI/180
        obj_rotation_z=parseFloat($("#id_rotation_z").val()) * Math.PI/180
    }

    function loadModels(){
        /* -------NEXUS------- */
        var model_stl = $('#id_file_stl').val()
        if (model_stl && object3d_stl===undefined){
            /* -------STL------- */
            var loader = new THREE.STLLoader()
            loader.load(model_stl, function ( geometry ) {
                geometry.center()
                object3d_stl= new THREE.Mesh( geometry, new THREE.MeshPhongMaterial({color: new THREE.Color(0xff0000), specular: 0x111111,shininess: 200}) )
                box = new THREE.Box3().setFromObject(object3d_stl)
                updatePositionsModel(object3d_stl)
                setSize(box.getSize())
                //Save the default sizes
                x_default_stl= box.getSize().x
                y_default_stl= box.getSize().y
                z_default_stl= box.getSize().z
                // Max z:1.26, x:1.67, y: 1.67
                //Adjust scale for object
                calculateScaleStl(x_default_stl,1.67)
                calculateScaleStl(y_default_stl,1.67)
                calculateScaleStl(z_default_stl,1.26)
                object3d_stl.scale.set(scale_stl,scale_stl,scale_stl);
                //Settings
                object3d_stl.castShadow = true;
                object3d_stl.receiveShadow = true;
                //Add display options
                object3d_stl.position.set(obj_position_x,obj_position_y, obj_position_z)
                object3d_stl.rotation.set(obj_rotation_x, obj_rotation_y, obj_rotation_z)
                scene.add(object3d_stl)
            })
        }

        var model_nexus = $('#id_file').val()
        if(model_nexus){
                var model = getURLParameter('model') || model_nexus
                object3d_nexus = new NexusObject(model, ()=>{
                //This is executed when finish the load of model
                //Set size model
                var target = new THREE.Vector3();
                var p = object3d_nexus.geometry.boundingBox.getCenter(target).negate();

                object3d_nexus.material = new THREE.MeshPhongMaterial({color: new THREE.Color(0x00ff00), specular: 0x111111,shininess: 200})
                var box_nexus = object3d_nexus.geometry.boundingBox

                //Save the default sizes
                x_default= box_nexus.getSize().x
                y_default= box_nexus.getSize().y
                z_default= box_nexus.getSize().z
                // Max z:1.26, x:1.67, y: 1.67
                //Adjust scale for object
                calculateScaleNexus(x_default,1.67)
                calculateScaleNexus(y_default,1.67)
                calculateScaleNexus(z_default,1.<26)
                object3d_nexus.scale.set(scale_nexus,scale_nexus,scale_nexus);

                //Add display options
                object3d_nexus.position.set(obj_position_x*scale_nexus,obj_position_y, obj_position_z*scale_nexus)
                object3d_nexus.rotation.set(obj_rotation_x, obj_rotation_y, obj_rotation_z)

                scene.add(object3d_nexus)

            }, function() { redraw = true}, renderer)
        }
    }

    function updatePositionsModel(object){
        object3d_stl.position.x= obj_position_x
        object3d_stl.position.y= obj_position_y
        object3d_stl.position.z= obj_position_z

        object3d_stl.rotation.x= obj_rotation_x
        object3d_stl.rotation.y= obj_rotation_y
        object3d_stl.rotation.z= obj_rotation_z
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
        controls.handleResize();
    }

    //Calculate the object's max size to adapt it to screen size
    function calculateScaleNexus(axis,max_mm_axis){
        if (axis*scale_nexus>max_mm_axis){
           scale_nexus = max_mm_axis/axis
        }
    }
    function calculateScaleStl(axis,max_mm_axis){
        if (axis*scale_stl>max_mm_axis){
           scale_stl = max_mm_axis/axis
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


    $(".position").change(()=>{
        setPositions()
        updatePositionsModel()
    })


    function setSize(sizes) {
        size=sizes;
        x= sizes.x.toFixed(2);
        y= sizes.y.toFixed(2);
        z= sizes.z.toFixed(2);

        $("#id_x_mm").val(x);
        $("#id_y_mm").val(y);
        $("#id_z_mm").val(z);

        updatePrice()
    }

    $(".price").change(()=>{
        updatePrice()
    })

    function updatePrice(){
        var color = $("#id_color_default").val()
        var dic_price = calculatePrice(object3d_stl,scale, $("#id_wall_volume_mm").val(),
        $("#id_infill_percentaje").val(),material[color])
        $("#id_weight_default").val(dic_price["weight"])
        $("#id_price_default").val(dic_price["price"])
        $("#id_wall_volume").val(dic_price["volume_wall"])
        $("#id_infill_volume").val(dic_price["volume_infill"])
    }

    $(".load_model").click(()=>{
        render()
        loadModels()
    })

/* -----------------------------END PRODUCT'S VIEW-------------------------- */
/* END Shows render 3d object  */

})
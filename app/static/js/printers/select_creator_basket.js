// Initialize and add the map
var map, infoWindow;
var marker_selected;
var marker_location;
var dic_marker_creator={};
var location_circle;


var resizeMap = () =>{
    var width = $("body").width()
    if(width>576){
        var height = $("body").height()
        var nav = $(".bar-navigation").outerHeight()
        $("#map").css("height",height-nav-2)
    }else{
        var height = $("body").height()
        var nav = $(".bar-navigation").outerHeight()
        var creators = $(".creators").outerHeight()
        $("#map").css("height",height-nav-creators-2)
    }
}

function selectCreator() {
      //Remove style creator selected
      var marker_selected_flag = false
      if (marker_selected!=undefined){
          var id_creator = marker_selected.get('id')
          $("#"+id_creator).removeClass("bg-primary")
          $("#"+id_creator).addClass("bg-white")
          $("#"+id_creator).removeClass("text-white")
          $("#"+id_creator).addClass("d-none")
          $("#"+id_creator).addClass("d-sm-flex")
          $("#check-"+id_creator).addClass("text-white")

          //Remove animation creator selected
          marker_selected.setAnimation(null)

      }else{
            marker_selected_flag=true
      }
      //Add animation new creator selected
      marker_selected = this
      marker_selected.setAnimation(google.maps.Animation.BOUNCE)

      //Add style new creator selected
      id_creator = marker_selected.get('id')

      $("#"+id_creator).removeClass("bg-white")
      $("#"+id_creator).addClass("bg-primary")
      $("#"+id_creator).addClass("text-white")
      $("#"+id_creator).removeClass("d-none")
      $("#"+id_creator).removeClass("d-sm-flex")
      $("#check-"+id_creator).removeClass("text-white")
      if(marker_selected_flag){
        resizeMap()
      }
}


var initMap = () => {
    // The location of creators
    var creators_markers = []
    var basket_creator=parseInt($('#map-script').attr('data-basketcreator-id'))
    if (basket_creator){
        map = new google.maps.Map(document.getElementById('map'), {zoom: 12, mapTypeControl: false,
                            center:{lat:map_creators.get(basket_creator)[1],
                            lng:map_creators.get(basket_creator)[2]}})
    }else{
        map = new google.maps.Map(document.getElementById('map'), {zoom: 12, mapTypeControl: false,
                                center:{lat:map_creators.get(map_creators.keys().next().value)[1],
                                lng:map_creators.get(map_creators.keys().next().value)[2]}})
    }
    infoWindow = new google.maps.InfoWindow

    var i=0
    for(var [creator,creator_attributes] of map_creators){
        var name = creator_attributes[0]
        var lat = creator_attributes[1]
        var lng = creator_attributes[2]
        // The marker, positioned
        creators_markers.push(new google.maps.Marker({
                                        title: name,
                                        position: {lat:parseFloat(lat),lng:parseFloat(lng)},
                                        map: map,
                                        id:creator,
        }))
        creators_markers[i].addListener('click', selectCreator)

        dic_marker_creator[creator] = creators_markers[i]

        if(creator===basket_creator){

            creators_markers[i].setAnimation(google.maps.Animation.BOUNCE)
            marker_selected = creators_markers[i]
            map.setCenter({lat,lng})
        }
        i++;
    }
}


$(document).ready(()=>{


    var handleLocationError = (browserHasGeolocation, infoWindow, pos) => {
        if (infoWindow){
            infoWindow.setPosition(pos)
            infoWindow.setContent(browserHasGeolocation ?
                              $('#map-script').attr('data-geolocationfailed-text') :
                              $('#map-script').attr('data-browserunsupport-text'));
            infoWindow.open(map)
        }else{
            alert( $('#map-script').attr('data-locationerror-text'))
        }
    }

    $(".btn-location").click(()=>{
        // Try HTML5 geolocation.
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(function(position) {
            var pos = {
              lat: position.coords.latitude,
              lng: position.coords.longitude
            }
            //Removing marker
            if(marker_location){
                marker_location.setMap(null)
                location_circle.setMap(null)
            }
            //Add new marker
            marker_location = new google.maps.Marker({
                title: $('#map-script').attr('data-mylocation-text'),
                position: pos,
                map: map,
                animation: google.maps.Animation.DROP,
                icon: {
                    path: google.maps.SymbolPath.CIRCLE,
                    scale:3,
                    fillColor: "#305973",
                    fillOpacity: 0.8,
                    strokeColor:"#305973",
                    strokeOpacity: 0.8
                }
            })

            location_circle = new google.maps.Circle({
                strokeColor: '#305973',
                strokeOpacity: 0.5,
                strokeWeight: 1,
                fillColor: '#305973',
                fillOpacity: 0.35,
                map: map,
                center: pos,
                radius: 200
            })

           latlng =[new google.maps.LatLng(marker_location.getPosition().lat(), marker_location.getPosition().lng())];
           var i=0,lat, lng
           for(var [creator,creator_attributes] of map_creators){
                lat = creator_attributes[1]
                lng = creator_attributes[2]
                latlng.push(new google.maps.LatLng(lat,lng))
           }
           var latlngbounds = new google.maps.LatLngBounds()
           for (var i = 0; i < latlng.length; i++) {
                latlngbounds.extend(latlng[i])
           }
           if(map){
            map.fitBounds(latlngbounds)
            var zoom = map.getZoom()
            map.setZoom(zoom > 12 ? 12 : zoom)
          }

          }, function() {
            handleLocationError(true, infoWindow, {"lat":-31.427962,"lng":-64.125481})
          });
        } else {
          // Browser doesn't support Geolocation
          handleLocationError(false, infoWindow, {"lat":-31.427962,"lng":-64.125481})
        }
    })

    $(".btn-continue").click(()=>{
        if(marker_selected!=undefined){
              var id_creator = marker_selected.get('id')
              $("#btn-continue-loader").removeClass("sr-only")
              $("#btn-continue-text").addClass("sr-only")
              var request = $.ajax({
                    type:"GET",
                    url:$('#map-script').attr('data-changecreatorbasket-url'),
                    data:{
                        "id":id_creator
                    }
              });
              request.done((response)=>{
                if(response.success){
                    location.href = $('#map-script').attr('data-basketsummary-url')
                }else{
                    $(".btn-continue-text").removeClass("sr-only")
                    $(".btn-continue-loader").addClass("sr-only")
                    alert($('#map-script').attr('data-continueerror-text'))
                }
              })
        }else{
            alert($('#map-script').attr('data-creatornoselecter-error'))
        }
    })


    $(".card-creator").click(function(){
        var id = this.id
        if(marker_selected){
            if(id!=marker_selected.get("id")){
                google.maps.event.trigger(dic_marker_creator[id], 'click')
            }
        }else{
            google.maps.event.trigger(dic_marker_creator[id], 'click')
        }

    })

    resizeMap()

    $(window).resize(()=>{
        setTimeout(resizeMap(),500)
    });
})

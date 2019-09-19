var calculateVolume,volumeOfVectors,signedVolumeOfTriangle

// Calculate the offset of three points in the cartesian axis
var GetOffsetContour = (contour,contour_before,contour_after,offset)=>{
      let v1 = new THREE.Vector2().subVectors(contour_before, contour)
      let v2 = new THREE.Vector2().subVectors(contour_after, contour)
      let angle = v2.angle() - v1.angle()
      let halfAngle = angle * 0.5

      let hA = halfAngle
      let tA = v2.angle() + Math.PI * 0.5

      let shift = Math.tan(hA - Math.PI * 0.5)
      let shiftMatrix = new THREE.Matrix4().set(
             1, 0, 0, 0,
        -shift, 1, 0, 0,
             0, 0, 1, 0,
             0, 0, 0, 1
      )

      let tempAngle = tA
      let rotationMatrix = new THREE.Matrix4().set(
        Math.cos(tempAngle), -Math.sin(tempAngle), 0, 0,
        Math.sin(tempAngle),  Math.cos(tempAngle), 0, 0,
                          0,                    0, 1, 0,
                          0,                    0, 0, 1
      )

      let translationMatrix = new THREE.Matrix4().set(
        1, 0, 0, contour.x,
        0, 1, 0, contour.y,
        0, 0, 1, 0,
        0, 0, 0, 1,
      )

      let cloneOffset = offset.clone()
      shiftMatrix.applyToBufferAttribute(cloneOffset)
      rotationMatrix.applyToBufferAttribute(cloneOffset)
      translationMatrix.applyToBufferAttribute(cloneOffset)

      return new THREE.Vector2(rounding(cloneOffset.getX(0),2), rounding(cloneOffset.getY(0),2))
}

calculateVolume = (mesh,scale,wall_thickness_mm,infill_percentaje,scale_to_display,scene,x_default,y_default,z_default,debug)=>{
    //Scale the mesh
    mesh.scale.set(mesh,mesh,mesh)
    //Get the size of the scaled object 3d
    x= x_default*scale
    y= y_default*scale
    z= z_default*scale

    //I fill configuration variables
    var volume_wall = 0
    var volume_infill = 0
    var volume = 0
    var area_wall=0
    //I go through the triangles of the 3d object
    mesh.traverse(function child(child){
        if (child instanceof THREE.Mesh){
            //I get array of vector positions
            var positions = child.geometry.getAttribute("position").array
            var t1,t2,t3,triangle
            for(var i=0;i<positions.length; i+=9){
                //I calculate volume total of triangle
                //Point 1
                t1 = new THREE.Vector3(positions[i+0]*scale, positions[i+1]*scale,positions[i+2]*scale)
                //Point 2
                t2 = new THREE.Vector3(positions[i+3]*scale,positions[i+4]*scale,positions[i+5]*scale)
                //Point 3
                t3 = new THREE.Vector3(positions[i+6]*scale,positions[i+7]*scale,positions[i+8]*scale)
                triangle = new THREE.Triangle(t1,t2,t3)
                area_wall+= triangle.getArea()
                volume += signedVolumeOfTriangle(t1,t2,t3)

            }
        }
    })

    //I convert volume in mm^3 to cm^3
    volume = volume / 1000
    if(infill_percentaje===100){
        volume_wall=volume
        volume_infill=1
    }else{
        //I calculate the wall volume
        volume_wall = (area_wall*wall_thickness_mm)/1000
        volume_infill = (volume-volume_wall) * infill_percentaje /100
    }
    if(volume_infill<0){
        volume_infill=0
    }
    mesh.scale.set(scale_to_display,scale_to_display,scale_to_display)
    mesh.updateMatrixWorld(true)
    return {"volume_wall":parseFloat(volume_wall).toFixed(2),
            "volume_infill":parseFloat(volume_infill).toFixed(2),}
}



signedVolumeOfTriangle=(p1,p2,p3)=>{
    var v321 = p3.x*p2.y*p1.z;
    var v231 = p2.x*p3.y*p1.z;
    var v312 = p3.x*p1.y*p2.z;
    var v132 = p1.x*p3.y*p2.z;
    var v213 = p2.x*p1.y*p3.z;
    var v123 = p1.x*p2.y*p3.z;
    return (-v321 + v231 + v312 - v132 - v213 + v123)/6;
}
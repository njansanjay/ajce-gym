import {Vector3} from 'three';

// Use viewport coordinates for both wheel and touch. In particular, page
// scroll must not move the focal point of a pinch on the anatomy canvas.
export function bindPointZoom(canvas, camera, controls, draw) {
  const fingers = new Map();
  let pinch;
  controls.enableZoom = false;

  function worldAt(x, y) {
    const bounds = canvas.getBoundingClientRect();
    return new Vector3(
      (x-bounds.left)/bounds.width*2-1,
      -(y-bounds.top)/bounds.height*2+1,
      0,
    ).unproject(camera);
  }

  function zoomAt(zoom, previous, next = previous) {
    const anchor = worldAt(previous.x,previous.y);
    camera.zoom = Math.min(controls.maxZoom,Math.max(controls.minZoom,zoom));
    camera.updateProjectionMatrix();
    const shift = anchor.sub(worldAt(next.x,next.y));
    camera.position.add(shift);
    controls.target.add(shift);
    camera.updateMatrixWorld();
    controls.update();
    draw();
  }

  function gesture() {
    const [a,b] = fingers.values();
    return {
      x:(a.x+b.x)/2,
      y:(a.y+b.y)/2,
      distance:Math.hypot(a.x-b.x,a.y-b.y),
    };
  }

  function wheel(event) {
    event.preventDefault();
    const units = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? canvas.clientHeight : 1;
    zoomAt(camera.zoom*Math.exp(-event.deltaY*units*0.002),{x:event.clientX,y:event.clientY});
  }

  function down(event) {
    if (event.pointerType !== 'touch') return;
    fingers.set(event.pointerId,{x:event.clientX,y:event.clientY});
    if (fingers.size === 2) {
      pinch = gesture();
      controls.enableRotate = false;
    }
  }

  function move(event) {
    if (!fingers.has(event.pointerId)) return;
    fingers.set(event.pointerId,{x:event.clientX,y:event.clientY});
    if (fingers.size !== 2 || !pinch) return;
    event.preventDefault();
    const next = gesture();
    if (pinch.distance > 0 && next.distance > 0) {
      zoomAt(camera.zoom*next.distance/pinch.distance,pinch,next);
    }
    pinch = next;
  }

  function up(event) {
    fingers.delete(event.pointerId);
    if (fingers.size < 2) {
      pinch = undefined;
      controls.enableRotate = true;
    }
  }

  canvas.addEventListener('wheel',wheel,{passive:false});
  canvas.addEventListener('pointerdown',down,{capture:true});
  canvas.addEventListener('pointermove',move,{capture:true,passive:false});
  canvas.addEventListener('pointerup',up,{capture:true});
  canvas.addEventListener('pointercancel',up,{capture:true});
  return () => {
    canvas.removeEventListener('wheel',wheel);
    canvas.removeEventListener('pointerdown',down,true);
    canvas.removeEventListener('pointermove',move,true);
    canvas.removeEventListener('pointerup',up,true);
    canvas.removeEventListener('pointercancel',up,true);
  };
}

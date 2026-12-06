// WebGL2 timestamps are asynchronous. A disjoint interval invalidates every
// pending result. Skip samples while an older frame is still in flight.
export class FrameTiming{
 constructor(gl){this.gl=gl;this.ext=gl.getExtension('EXT_disjoint_timer_query_webgl2');this.query=null;this.gpuMs=null;this.fps=null;this.frames=0;this.start=null;}
 begin(now){
  if(this.start===null)this.start=now;
  else if(now-this.start>=1000){this.fps=this.frames*1000/(now-this.start);this.frames=0;this.start=now;}
  this.frames++;
  if(!this.ext)return false;
  const gl=this.gl,ext=this.ext;
  if(gl.getParameter(ext.GPU_DISJOINT_EXT)){this.dispose();return false;}
  if(this.query){
   if(!gl.getQueryParameter(this.query,gl.QUERY_RESULT_AVAILABLE))return false;
   this.gpuMs=gl.getQueryParameter(this.query,gl.QUERY_RESULT)/1e6;
   gl.deleteQuery(this.query);this.query=null;
  }
  if(this.frames%12!==1)return false;
  this.query=gl.createQuery();if(!this.query)return false;
  gl.beginQuery(ext.TIME_ELAPSED_EXT,this.query);return true;
 }
 end(active){if(active)this.gl.endQuery(this.ext.TIME_ELAPSED_EXT);}
 dispose(){if(this.query)this.gl.deleteQuery(this.query);this.query=null;this.gpuMs=null;}
}

"""Optional Mesa EGL shader link check. This does not create a browser or test device FPS."""
import ctypes as C
import os, subprocess, json
os.environ.setdefault("EGL_PLATFORM","surfaceless")
egl=C.CDLL("libEGL.so.1")
gl=C.CDLL("libGLESv2.so.2")
I,P,S=C.c_int,C.c_void_p,C.c_char_p
def call(lib,name,returns,*args):
    func=getattr(lib,name)
    func.argtypes=[a[0] for a in args]
    func.restype=returns
    return func(*[a[1] for a in args])
d=call(egl,"eglGetDisplay",P,(P,None))
assert call(egl,"eglInitialize",I,(P,d),(P,None),(P,None))
def attrs(*values):
    return (I*(len(values)+1))(*values,0x3038)
cfg=P()
num=I()
assert call(egl,"eglChooseConfig",I,(P,d),(P,attrs(0x3033,1,0x3040,64)),(P,C.byref(cfg)),(I,1),(P,C.byref(num))) and num.value
ctx=call(egl,"eglCreateContext",P,(P,d),(P,cfg),(P,None),(P,attrs(0x3098,3)))
assert ctx and call(egl,"eglMakeCurrent",I,(P,d),(P,None),(P,None),(P,ctx))
print(call(gl,"glGetString",S,(I,0x1f01)))
src=json.loads(subprocess.check_output(["node","--input-type=module","-e","import * as a from './src/shaders.ts'; console.log(JSON.stringify(a))"]))
common="#version 300 es\nprecision highp float;\nprecision highp int;\nuniform mat4 modelMatrix, viewMatrix, projectionMatrix, modelViewMatrix; uniform vec3 cameraPosition;\n"
vert=common+"#define varying out\nin vec3 position,normal; in vec2 uv; uniform mat3 normalMatrix;\n"
frag=common+"#define varying in\n#define texture2D texture\nout vec4 pc;\n#define gl_FragColor pc\n"
def info(kind,num):
    b=C.create_string_buffer(2048)
    getattr(gl,"glGet"+kind+"InfoLog")(num,2048,None,b)
    return b.value
def compile_shader(code,kind):
    s=gl.glCreateShader(kind)
    code=S(code.encode())
    gl.glShaderSource(s,1,C.byref(code),None)
    gl.glCompileShader(s)
    status=I()
    gl.glGetShaderiv(s,0x8b81,C.byref(status))
    assert status.value,info("Shader",s)
    return s
for name in ["metal","water","backdrop"]:
    v=src.get(name+"Vertex","varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}")
    f=src.get(name+"Fragment",src["backdrop"])
    prog=gl.glCreateProgram()
    gl.glAttachShader(prog,compile_shader(vert+v,0x8b31))
    gl.glAttachShader(prog,compile_shader(frag+f,0x8b30))
    gl.glLinkProgram(prog)
    status=I()
    gl.glGetProgramiv(prog,0x8b82,C.byref(status))
    assert status.value,info("Program",prog)
    print(name,"compile & link PASS")

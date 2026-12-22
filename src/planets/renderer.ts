import { cloudTexture, ringTexture, type BodyData } from './catalog';
import { fragmentShader, vertexShader } from './shader';

export interface View {
  longitude: number;
  pitch: number;
  zoom: number;
}

export interface PlanetRenderer {
  draw: (view: View) => void;
  dispose: () => void;
}

function loadImage(source: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Planet texture could not be loaded.'));
    image.src = source;
  });
}

function compileShader(gl: WebGLRenderingContext, kind: number, source: string) {
  const shader = gl.createShader(kind);
  if (!shader) throw new Error('Unable to create WebGL shader.');

  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(message ?? 'Unable to compile WebGL shader.');
  }
  return shader;
}

export async function createRenderer(canvas: HTMLCanvasElement, body: BodyData, signal: AbortSignal): Promise<PlanetRenderer> {
  const [surface, rings, clouds] = await Promise.all([
    loadImage(body.texture),
    body.rings === 'saturn' ? loadImage(ringTexture) : null,
    body.clouds ? loadImage(cloudTexture) : null,
  ]);
  signal.throwIfAborted();

  const gl = canvas.getContext('webgl', {
    alpha: true,
    antialias: false,
    premultipliedAlpha: false,
    powerPreference: 'low-power',
  });
  if (!gl || gl.isContextLost()) throw new Error('WebGL unavailable.');

  const program = gl.createProgram();
  const buffer = gl.createBuffer();
  const textures: WebGLTexture[] = [];
  const shaders: WebGLShader[] = [];

  function dispose() {
    for (const texture of textures) gl!.deleteTexture(texture);
    for (const shader of shaders) gl!.deleteShader(shader);
    gl!.deleteBuffer(buffer);
    gl!.deleteProgram(program);
  }

  try {
    if (!program || !buffer) throw new Error('Unable to allocate WebGL resources.');

    shaders.push(compileShader(gl, gl.VERTEX_SHADER, vertexShader));
    shaders.push(compileShader(gl, gl.FRAGMENT_SHADER, fragmentShader));
    for (const shader of shaders) gl.attachShader(program, shader);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program) ?? 'Unable to link WebGL program.');
    }

    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, 'a_position');
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    for (const [unit, uniform, image] of [
      [0, 'u_surface', surface],
      [1, 'u_ringMap', rings],
      [2, 'u_cloudMap', clouds],
    ] as const) {
      const texture = gl.createTexture();
      if (!texture) throw new Error('Unable to allocate WebGL texture.');

      textures.push(texture);
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (image) {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      } else {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
      }
      gl.uniform1i(gl.getUniformLocation(program, uniform), unit);
    }

    gl.uniform3f(gl.getUniformLocation(program, 'u_axis'), ...body.axis);
    gl.uniform3f(gl.getUniformLocation(program, 'u_atmosphere'), ...body.atmosphere);
    gl.uniform1i(gl.getUniformLocation(program, 'u_ringKind'), body.rings === 'saturn' ? 1 : body.rings === 'uranus' ? 2 : 0);
    gl.uniform1i(gl.getUniformLocation(program, 'u_emissive'), Number(!!body.emissive));
    gl.uniform1i(gl.getUniformLocation(program, 'u_clouds'), Number(!!body.clouds));

    const resolution = gl.getUniformLocation(program, 'u_resolution');
    const angles = gl.getUniformLocation(program, 'u_angles');
    const zoom = gl.getUniformLocation(program, 'u_zoom');

    return {
      draw(view) {
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform2f(resolution, canvas.width, canvas.height);
        gl.uniform2f(angles, view.longitude + body.phase, view.pitch);
        gl.uniform1f(zoom, view.zoom);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      },
      dispose,
    };
  } catch (error) {
    dispose();
    throw error;
  }
}

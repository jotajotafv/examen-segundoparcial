import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

let scene, camera, renderer, controls;
let escenarioActual = 'rcp';
let puntaje = 0;

let paciente = null;
let objetoEscenario = null;
let modeloActual = null;

// Sirve para evitar que se cargue un modelo viejo encima si cambias rápido de escenario
let tokenCargaModelo = 0;

const contenedor = document.getElementById('canvas-container');
const mensaje = document.getElementById('mensaje');
const puntajeTexto = document.getElementById('puntaje');
const accionesDiv = document.getElementById('acciones');
const tituloEscenario = document.getElementById('tituloEscenario');
const textoEscenario = document.getElementById('textoEscenario');

const escenarios = {
  rcp: {
    titulo: 'Escenario: RCP',
    descripcion: 'Una persona se encuentra inconsciente en el suelo. Debes actuar siguiendo los pasos básicos.',
    color: 0xdc2626,
    acciones: [
      {
        texto: 'Verificar si la persona responde',
        correcta: true,
        respuesta: 'Correcto. Primero se debe verificar si la persona responde.'
      },
      {
        texto: 'Abandonar a la persona',
        correcta: false,
        respuesta: 'Incorrecto. No se debe abandonar a la persona en una emergencia.'
      },
      {
        texto: 'Pedir ayuda y llamar a emergencias',
        correcta: true,
        respuesta: 'Correcto. Pedir ayuda es una acción importante antes de continuar.'
      },
      {
        texto: 'Iniciar compresiones torácicas',
        correcta: true,
        respuesta: 'Correcto. Si no respira normalmente, se deben iniciar compresiones torácicas.'
      }
    ]
  },

  atragantamiento: {
    titulo: 'Escenario: Atragantamiento',
    descripcion: 'Una persona presenta dificultad para respirar por obstrucción de la vía aérea.',
    color: 0xf59e0b,
    acciones: [
      {
        texto: 'Preguntar si puede respirar o hablar',
        correcta: true,
        respuesta: 'Correcto. Primero se debe identificar si la obstrucción es parcial o total.'
      },
      {
        texto: 'Darle agua inmediatamente',
        correcta: false,
        respuesta: 'Incorrecto. Dar agua puede empeorar la situación si existe obstrucción.'
      },
      {
        texto: 'Aplicar maniobra de Heimlich si no puede respirar',
        correcta: true,
        respuesta: 'Correcto. Si la persona no puede respirar, se aplica la maniobra correspondiente.'
      },
      {
        texto: 'Ignorar la situación',
        correcta: false,
        respuesta: 'Incorrecto. El atragantamiento requiere atención inmediata.'
      }
    ]
  },

  hemorragia: {
    titulo: 'Escenario: Hemorragia',
    descripcion: 'Una persona tiene una herida con sangrado visible y necesita atención básica.',
    color: 0x7f1d1d,
    acciones: [
      {
        texto: 'Colocarse guantes o protección',
        correcta: true,
        respuesta: 'Correcto. La protección personal evita riesgos de contaminación.'
      },
      {
        texto: 'Presionar directamente la herida',
        correcta: true,
        respuesta: 'Correcto. La presión directa ayuda a controlar el sangrado.'
      },
      {
        texto: 'Retirar cualquier objeto incrustado profundamente',
        correcta: false,
        respuesta: 'Incorrecto. No se debe retirar un objeto incrustado profundo.'
      },
      {
        texto: 'Colocar un vendaje limpio',
        correcta: true,
        respuesta: 'Correcto. Un vendaje limpio ayuda a proteger la herida.'
      }
    ]
  }
};

iniciarThree();
cargarEscenario('rcp');
animar();

function iniciarThree() {
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0xdbeafe);

  camera = new THREE.PerspectiveCamera(
    60,
    contenedor.clientWidth / contenedor.clientHeight,
    0.1,
    1000
  );

  camera.position.set(4, 4, 7);

  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(contenedor.clientWidth, contenedor.clientHeight);
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.shadowMap.enabled = true;

  contenedor.appendChild(renderer.domElement);

  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.target.set(0, 0.8, 0);

  const luzAmbiente = new THREE.AmbientLight(0xffffff, 0.75);
  scene.add(luzAmbiente);

  const luzDireccional = new THREE.DirectionalLight(0xffffff, 1.2);
  luzDireccional.position.set(5, 8, 5);
  luzDireccional.castShadow = true;
  scene.add(luzDireccional);

  crearSuelo();
  crearHabitacionBasica();
  crearCartel3D();

  window.addEventListener('resize', ajustarPantalla);
}

function crearSuelo() {
  const geometria = new THREE.PlaneGeometry(14, 14);
  const material = new THREE.MeshStandardMaterial({ color: 0xf8fafc });

  const suelo = new THREE.Mesh(geometria, material);
  suelo.rotation.x = -Math.PI / 2;
  suelo.receiveShadow = true;
  scene.add(suelo);
}

function crearHabitacionBasica() {
  const paredMaterial = new THREE.MeshStandardMaterial({ color: 0xe5e7eb });

  const paredFondo = new THREE.Mesh(
    new THREE.BoxGeometry(14, 5, 0.2),
    paredMaterial
  );
  paredFondo.position.set(0, 2.5, -7);
  scene.add(paredFondo);

  const paredLateral = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 5, 14),
    paredMaterial
  );
  paredLateral.position.set(-7, 2.5, 0);
  scene.add(paredLateral);
}

function crearCartel3D() {
  const grupo = new THREE.Group();

  const materialBase = new THREE.MeshStandardMaterial({ color: 0xffffff });
  const materialCruz = new THREE.MeshStandardMaterial({ color: 0xdc2626 });

  const base = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.1, 0.1), materialBase);
  base.position.set(3.6, 2.8, -6.85);

  const cruzVertical = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.75, 0.12), materialCruz);
  cruzVertical.position.set(3.6, 2.8, -6.75);

  const cruzHorizontal = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.18, 0.12), materialCruz);
  cruzHorizontal.position.set(3.6, 2.8, -6.72);

  grupo.add(base, cruzVertical, cruzHorizontal);
  scene.add(grupo);
}

function limpiarEscenario() {
  // Invalida cualquier modelo que todavía esté cargando
  tokenCargaModelo++;

  if (paciente) {
    scene.remove(paciente);
    liberarMemoriaModelo(paciente);
    paciente = null;
  }

  if (objetoEscenario) {
    scene.remove(objetoEscenario);
    liberarMemoriaModelo(objetoEscenario);
    objetoEscenario = null;
  }

  if (modeloActual) {
    scene.remove(modeloActual);
    liberarMemoriaModelo(modeloActual);
    modeloActual = null;
  }
}

function cargarEscenario(tipo) {
  escenarioActual = tipo;
  puntaje = 0;
  actualizarPuntaje();

  limpiarEscenario();

  const data = escenarios[tipo];

  tituloEscenario.textContent = data.titulo;
  textoEscenario.textContent = data.descripcion;
  mensaje.textContent = 'Selecciona una acción para comenzar.';
  mensaje.className = '';

  crearPacienteBasico(data.color);
  crearObjetoSegunEscenario(tipo);
  crearBotonesAcciones(tipo);
  actualizarBotonesEscenario(tipo);
}

function crearPacienteBasico(color) {
  paciente = new THREE.Group();

  const materialCuerpo = new THREE.MeshStandardMaterial({ color });
  const materialPiel = new THREE.MeshStandardMaterial({ color: 0xf8c9a9 });

  const cuerpo = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.45, 1.6, 8, 16),
    materialCuerpo
  );
  cuerpo.rotation.z = Math.PI / 2;
  cuerpo.position.set(0, 0.55, 0);
  cuerpo.castShadow = true;

  const cabeza = new THREE.Mesh(
    new THREE.SphereGeometry(0.38, 32, 32),
    materialPiel
  );
  cabeza.position.set(1.25, 0.55, 0);
  cabeza.castShadow = true;

  const pierna1 = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.18, 1.1, 8, 16),
    materialCuerpo
  );
  pierna1.rotation.z = Math.PI / 2;
  pierna1.position.set(-1.1, 0.45, 0.28);
  pierna1.castShadow = true;

  const pierna2 = pierna1.clone();
  pierna2.position.z = -0.28;

  const brazo1 = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.14, 1, 8, 16),
    materialCuerpo
  );
  brazo1.rotation.z = Math.PI / 2;
  brazo1.position.set(0.1, 0.52, 0.65);
  brazo1.castShadow = true;

  const brazo2 = brazo1.clone();
  brazo2.position.z = -0.65;

  paciente.add(cuerpo, cabeza, pierna1, pierna2, brazo1, brazo2);

  // No lo agrego a la escena porque estás usando modelos GLB.
  // Si quieres usar el paciente básico cuando falle el GLB, puedes activar:
  // scene.add(paciente);
}

function crearObjetoSegunEscenario(tipo) {
  if (tipo === 'rcp') {
    objetoEscenario = crearCruzMedica();
    objetoEscenario.position.set(-2.5, 0.9, 0);

    cargarModeloGLB('./assets/modelos/rcp.glb', 0, 0.5, 0, 6);
  }

  if (tipo === 'atragantamiento') {
    objetoEscenario = crearIconoAlerta();
    objetoEscenario.position.set(-2.5, 0.95, 0);

    cargarModeloGLB('./assets/modelos/atragantamiento.glb', 0, 2 , 0, 4);
  }

  if (tipo === 'hemorragia') {
    objetoEscenario = crearBotiquinBasico();
    objetoEscenario.position.set(-2.5, 0.45, 0);

    cargarModeloGLB('./assets/modelos/hemorragia.glb', 0, 1.4, 0, 3);
  }

  scene.add(objetoEscenario);
}

function crearCruzMedica() {
  const grupo = new THREE.Group();
  const material = new THREE.MeshStandardMaterial({ color: 0xef4444 });

  const barraVertical = new THREE.Mesh(
    new THREE.BoxGeometry(0.35, 1.4, 0.2),
    material
  );

  const barraHorizontal = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 0.35, 0.2),
    material
  );

  grupo.add(barraVertical, barraHorizontal);
  return grupo;
}

function crearIconoAlerta() {
  const grupo = new THREE.Group();
  const material = new THREE.MeshStandardMaterial({ color: 0xf59e0b });

  const cono = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.4, 3), material);
  cono.rotation.x = Math.PI;
  cono.position.y = 0.4;

  const punto = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 16, 16),
    new THREE.MeshStandardMaterial({ color: 0x111827 })
  );
  punto.position.set(0, 0.25, 0.05);

  grupo.add(cono, punto);
  return grupo;
}

function crearBotiquinBasico() {
  const grupo = new THREE.Group();

  const cajaMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff });
  const cruzMaterial = new THREE.MeshStandardMaterial({ color: 0xdc2626 });

  const caja = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.8, 0.6), cajaMaterial);
  caja.castShadow = true;

  const asa = new THREE.Mesh(
    new THREE.TorusGeometry(0.28, 0.04, 10, 24, Math.PI),
    cajaMaterial
  );
  asa.position.set(0, 0.45, 0);
  asa.rotation.z = Math.PI;

  const cruz1 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.55, 0.05), cruzMaterial);
  cruz1.position.z = 0.32;

  const cruz2 = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.18, 0.05), cruzMaterial);
  cruz2.position.z = 0.33;

  grupo.add(caja, asa, cruz1, cruz2);
  return grupo;
}

function crearBotonesAcciones(tipo) {
  accionesDiv.innerHTML = '';

  escenarios[tipo].acciones.forEach((accion) => {
    const boton = document.createElement('button');
    boton.className = 'btn accion-btn';
    boton.textContent = accion.texto;
    boton.addEventListener('click', () => evaluarAccion(accion));
    accionesDiv.appendChild(boton);
  });
}

function evaluarAccion(accion) {
  if (accion.correcta) {
    puntaje += 10;
    mensaje.textContent = accion.respuesta;
    mensaje.className = 'correcto';
    animacionCorrecta();
    reproducirSonido('./assets/sonidos/correcto.mp3');
  } else {
    puntaje -= 5;
    mensaje.textContent = accion.respuesta;
    mensaje.className = 'incorrecto';
    animacionIncorrecta();
    reproducirSonido('./assets/sonidos/error.mp3');
  }

  actualizarPuntaje();
}

function actualizarPuntaje() {
  puntajeTexto.textContent = puntaje;
}

function obtenerModeloParaAnimar() {
  if (modeloActual) return modeloActual;
  if (paciente) return paciente;
  return null;
}

function animacionCorrecta() {
  const modelo = obtenerModeloParaAnimar();
  if (!modelo) return;

  modelo.scale.set(1.08, 1.08, 1.08);

  setTimeout(() => {
    modelo.scale.set(1, 1, 1);
  }, 300);
}

function animacionIncorrecta() {
  const modelo = obtenerModeloParaAnimar();
  if (!modelo) return;

  modelo.rotation.y = 0.15;

  setTimeout(() => {
    modelo.rotation.y = 0;
  }, 300);
}

function reproducirSonido(ruta) {
  const audio = new Audio(ruta);
  audio.volume = 0.25;

  audio.play().catch(() => {
    // Si no existe el archivo de sonido, no rompe el proyecto.
  });
}

function cargarModeloGLB(ruta, x, y, z, escala = 1) {
  const loader = new GLTFLoader();

  // Guardamos el token actual para saber si este modelo sigue siendo válido
  const tokenActual = tokenCargaModelo;

  loader.load(
    ruta,

    function (gltf) {
      // Si el usuario cambió de escenario mientras cargaba, no agregamos este modelo viejo
      if (tokenActual !== tokenCargaModelo) {
        liberarMemoriaModelo(gltf.scene);
        return;
      }

      // Por seguridad, eliminamos cualquier modelo anterior antes de agregar el nuevo
      if (modeloActual) {
        scene.remove(modeloActual);
        liberarMemoriaModelo(modeloActual);
        modeloActual = null;
      }

      const modelo = gltf.scene;

      modelo.position.set(x, y, z);
      modelo.scale.set(escala, escala, escala);

      modelo.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });

      modeloActual = modelo;
      scene.add(modeloActual);
    },

    function (xhr) {
      if (xhr.total > 0) {
        const progreso = ((xhr.loaded / xhr.total) * 100).toFixed(0);
        console.log(`${progreso}% cargado: ${ruta}`);
      }
    },

    function (error) {
      console.error('Error al cargar modelo GLB:', error);

      // Si falla el GLB, puedes mostrar el paciente básico como respaldo
      if (paciente && !modeloActual) {
        scene.add(paciente);
      }
    }
  );
}

function liberarMemoriaModelo(modelo) {
  modelo.traverse((objeto) => {
    if (objeto.isMesh) {
      if (objeto.geometry) {
        objeto.geometry.dispose();
      }

      if (objeto.material) {
        if (Array.isArray(objeto.material)) {
          objeto.material.forEach((material) => liberarMaterial(material));
        } else {
          liberarMaterial(objeto.material);
        }
      }
    }
  });
}

function liberarMaterial(material) {
  if (!material) return;

  Object.keys(material).forEach((propiedad) => {
    const valor = material[propiedad];

    if (valor && valor.isTexture) {
      valor.dispose();
    }
  });

  material.dispose();
}

function actualizarBotonesEscenario(tipo) {
  const botones = document.querySelectorAll('.escenario');

  botones.forEach((boton) => {
    boton.classList.remove('activo');

    if (boton.dataset.escenario === tipo) {
      boton.classList.add('activo');
    }
  });
}

document.querySelectorAll('.escenario').forEach((boton) => {
  boton.addEventListener('click', () => {
    cargarEscenario(boton.dataset.escenario);
  });
});

document.getElementById('reiniciar').addEventListener('click', () => {
  cargarEscenario(escenarioActual);
});

function ajustarPantalla() {
  camera.aspect = contenedor.clientWidth / contenedor.clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(contenedor.clientWidth, contenedor.clientHeight);
}

function animar() {
  requestAnimationFrame(animar);

  controls.update();

  if (objetoEscenario) {
    objetoEscenario.rotation.y += 0.01;
  }

  renderer.render(scene, camera);
}
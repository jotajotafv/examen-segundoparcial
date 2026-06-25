import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const visores = document.querySelectorAll('[data-model-viewer]');

visores.forEach((contenedor) => {
  iniciarVisorModelo(contenedor);
});

function iniciarVisorModelo(contenedor) {
  let modeloActual = null;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xdbeafe);

  const camera = new THREE.PerspectiveCamera(
    55,
    contenedor.clientWidth / contenedor.clientHeight,
    0.1,
    2000
  );

  camera.position.set(3, 2.5, 5);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(contenedor.clientWidth, contenedor.clientHeight);
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.shadowMap.enabled = true;
  contenedor.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.target.set(0, 1, 0);

  const luzAmbiente = new THREE.AmbientLight(0xffffff, 0.85);
  scene.add(luzAmbiente);

  const luzPrincipal = new THREE.DirectionalLight(0xffffff, 1.3);
  luzPrincipal.position.set(4, 8, 5);
  luzPrincipal.castShadow = true;
  scene.add(luzPrincipal);

  const piso = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 12),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc })
  );
  piso.rotation.x = -Math.PI / 2;
  piso.receiveShadow = true;
  scene.add(piso);

  const loader = new GLTFLoader();
  const estado = obtenerElemento(contenedor.dataset.status);
  const titulo = obtenerElemento(contenedor.dataset.titleTarget);

  cargarModelo(contenedor.dataset.model, contenedor.dataset.scale || 1);

  const botones = document.querySelectorAll(`[data-viewer-target="${contenedor.id}"]`);

  botones.forEach((boton) => {
    boton.addEventListener('click', () => {
      botones.forEach((b) => b.classList.remove('activo'));
      boton.classList.add('activo');

      if (titulo && boton.dataset.title) {
        titulo.textContent = boton.dataset.title;
      }

      cargarModelo(boton.dataset.modelButton, boton.dataset.scale || 1);
    });
  });

  function cargarModelo(ruta, escalaBase) {
    if (!ruta) return;

    if (estado) {
      estado.textContent = 'Cargando modelo 3D...';
    }

    if (modeloActual) {
      scene.remove(modeloActual);
      liberarMemoria(modeloActual);
      modeloActual = null;
    }

    loader.load(
      ruta,
      (gltf) => {
        modeloActual = gltf.scene;

        modeloActual.scale.set(Number(escalaBase), Number(escalaBase), Number(escalaBase));
        modeloActual.position.set(0, 0, 0);

        modeloActual.traverse((objeto) => {
          if (objeto.isMesh) {
            objeto.castShadow = true;
            objeto.receiveShadow = true;
          }
        });

        scene.add(modeloActual);
        normalizarModelo(modeloActual);

        if (estado) {
          estado.textContent = `Modelo cargado: ${obtenerNombreArchivo(ruta)}`;
        }
      },
      (xhr) => {
        if (xhr.total > 0 && estado) {
          const porcentaje = Math.round((xhr.loaded / xhr.total) * 100);
          estado.textContent = `Cargando modelo 3D... ${porcentaje}%`;
        }
      },
      () => {
        if (estado) {
          estado.textContent = `No se pudo cargar el modelo: ${obtenerNombreArchivo(ruta)}`;
        }
        crearModeloTemporal();
      }
    );
  }

  function normalizarModelo(modelo) {
    const caja = new THREE.Box3().setFromObject(modelo);
    const centro = caja.getCenter(new THREE.Vector3());
    const tamanio = caja.getSize(new THREE.Vector3());
    const maxDimension = Math.max(tamanio.x, tamanio.y, tamanio.z);

    const escalaObjetivo = 3 / maxDimension;
    modelo.scale.multiplyScalar(escalaObjetivo);

    const cajaEscalada = new THREE.Box3().setFromObject(modelo);
    const centroEscalado = cajaEscalada.getCenter(new THREE.Vector3());

    modelo.position.x -= centroEscalado.x;
    modelo.position.z -= centroEscalado.z;
    modelo.position.y -= cajaEscalada.min.y;

    const cajaFinal = new THREE.Box3().setFromObject(modelo);
    const centroFinal = cajaFinal.getCenter(new THREE.Vector3());
    const tamanioFinal = cajaFinal.getSize(new THREE.Vector3());
    const distancia = Math.max(tamanioFinal.x, tamanioFinal.y, tamanioFinal.z) * 1.8;

    camera.position.set(centroFinal.x + distancia, centroFinal.y + distancia * 0.55, centroFinal.z + distancia);
    controls.target.set(centroFinal.x, centroFinal.y + tamanioFinal.y * 0.35, centroFinal.z);
    controls.update();
  }

  function crearModeloTemporal() {
    const grupo = new THREE.Group();
    const material = new THREE.MeshStandardMaterial({ color: 0xdc2626 });

    const cuerpo = new THREE.Mesh(new THREE.CapsuleGeometry(0.35, 1.4, 8, 16), material);
    cuerpo.position.y = 1;
    cuerpo.castShadow = true;

    const cabeza = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 24, 24),
      new THREE.MeshStandardMaterial({ color: 0xf8c9a9 })
    );
    cabeza.position.y = 2;
    cabeza.castShadow = true;

    grupo.add(cuerpo, cabeza);
    modeloActual = grupo;
    scene.add(modeloActual);
  }

  function animar() {
    requestAnimationFrame(animar);

    controls.update();

    if (modeloActual) {
      modeloActual.rotation.y += 0.003;
    }

    renderer.render(scene, camera);
  }

  animar();

  window.addEventListener('resize', () => {
    if (contenedor.clientWidth === 0 || contenedor.clientHeight === 0) return;

    camera.aspect = contenedor.clientWidth / contenedor.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(contenedor.clientWidth, contenedor.clientHeight);
  });
}

function obtenerElemento(selector) {
  if (!selector) return null;
  return document.querySelector(selector);
}

function obtenerNombreArchivo(ruta) {
  return ruta.split('/').pop();
}

function liberarMemoria(modelo) {
  modelo.traverse((objeto) => {
    if (objeto.isMesh) {
      if (objeto.geometry) objeto.geometry.dispose();

      if (objeto.material) {
        if (Array.isArray(objeto.material)) {
          objeto.material.forEach((material) => material.dispose());
        } else {
          objeto.material.dispose();
        }
      }
    }
  });
}

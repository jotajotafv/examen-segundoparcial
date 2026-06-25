# Simulador 3D de Primeros Auxilios

Proyecto web interactivo en 3D para la simulación de primeros auxilios básicos mediante WebGL y Three.js.

## Escenarios incluidos

- RCP
- Atragantamiento
- Hemorragia

## Estructura del proyecto

```txt
primeros-auxilios-3d/
├── index.html
├── package.json
├── README.md
├── src/
│   ├── main.js
│   └── style.css
├── assets/
│   ├── svg/
│   ├── modelos/
│   ├── imagenes/
│   └── sonidos/
└── docs/
```

## Dónde colocar recursos

```txt
.svg     → assets/svg/
.glb     → assets/modelos/
.gltf    → assets/modelos/
.jpg/png → assets/imagenes/
.mp3/wav → assets/sonidos/
```

## Cómo abrir en VS Code con Live Server

1. Abre la carpeta del proyecto en VS Code.
2. Instala la extensión Live Server.
3. Clic derecho en `index.html`.
4. Presiona `Open with Live Server`.

## Cómo abrir con Vite

También puedes usar Vite:

```bash
npm install
npm run dev
```

Luego abre la dirección local que aparece en la terminal.

## Cómo subir a GitHub

```bash
git init
git add .
git commit -m "Proyecto simulador 3D de primeros auxilios"
git branch -M main
git remote add origin URL_DE_TU_REPOSITORIO
git push -u origin main
```

## Activar GitHub Pages

1. Entra a tu repositorio en GitHub.
2. Ve a `Settings`.
3. Entra a `Pages`.
4. En `Branch`, selecciona `main`.
5. Carpeta: `/root`.
6. Guarda los cambios.

## Modelos 3D

El proyecto funciona sin modelos externos porque incluye figuras 3D básicas creadas con código.

Cuando tengas modelos `.glb`, ponlos en:

```txt
assets/modelos/
```

Después abre `src/main.js` y activa estas líneas:

```js
// cargarModeloGLB('./assets/modelos/paciente.glb', 0, 0, 0, 1);
// cargarModeloGLB('./assets/modelos/botiquin.glb', -2.5, 0, 0, 1);
```

quitando las barras `//`.

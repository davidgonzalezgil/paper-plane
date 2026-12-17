# ✈️ Origami Glide

Juego de vuelo 3D con un avión de papel construido con **React**, **TypeScript**, **Three.js / React Three Fiber** y **Zustand**. Pilota a través de **12 biomas distintos**, esquiva obstáculos dinámicos, realiza acrobacias aéreas, encuentra las grullas de origami secretas y desbloquea nuevas apariencias.

---

## ✨ Características principales

* **12 Mundos únicos** con estética *low-poly*, ambientación propia y dificultad progresiva (incluyendo un modo infinito procedural).
* **Físicas de vuelo arcade y acrobacias**: control fluido con inclinación, aceleración por picado, *tonel* (giro 360° con multiplicador **x2**) y bonificación por **Roce Peligroso** (*Near Miss*).
* **Mecánicas de nivel**: aros de impulso, checkpoints, túneles supersónicos horizontales, corrientes ascendentes de viento, orbes imán y peligros dinámicos (géiseres de lava y relámpagos).
* **Coleccionables y secretos**: gemas de puntuación, sistema de **Estrellas** por nivel y **Grullas de Origami Secretas** escondidas fuera de la ruta principal.
* **5 Skins desbloqueables** (con guardado automático en `localStorage`):
  * *Origami Coral* (inicial)
  * *Furtivo Nocturno* (3 ⭐)
  * *Faraón Dorado* (7 ⭐)
  * *Pulso Neón* (12 ⭐)
  * *Grulla Celestial* (secreta, desbloqueable con grullas ocultas)
* **Audio procedural por bioma**: sintetizador de Web Audio API que adapta acordes ambientales según el nivel, además de efectos de viento dinámicos, recolecciones, combos y colisiones (sin archivos de audio externos).
* **Cámaras y Modo Foto**: alterna entre tercera persona y primera persona (`C`), o congela el tiempo en cualquier momento para orbitar alrededor del avión (`P`).
* **Sombra dinámica en el terreno**: proyecta una sombra bajo el avión para calcular con precisión los vuelos rasantes.
* **Interfaz ligera y responsive**: portada minimalista, soporte para teclado y controles táctiles en móvil.

---

## 🌍 Mundos disponibles

| # | Nivel | Dificultad | Ambientación |
| :-: | :--- | :--- | :--- |
| 0 | **Valle Esmeralda** | Normal | Praderas, molinos giratorios, globos aerostáticos y girasoles |
| 1 | **Dunas de Giza (Egipto)** | Medio | Pirámides colosales, obeliscos dorados y tormentas de arena |
| 2 | **Polo Norte (Navidad)** | Desafiante | Abetos nevados, aurora boreal, muñecos de nieve y regalos |
| 3 | **Metrópoli Neón** | Difícil | Rascacielos futuristas, carteles holográficos y tráfico aéreo |
| 4 | **Islas del Cielo** | Experto | Archipiélago flotante con cascadas y tormentas eléctricas |
| 5 | **Volcán Magma** | Maestro | Ríos de lava, volcanes en erupción y géiseres de fuego |
| 6 | **Atardecer Tropical** | Normal | Sol dorado gigante, mar turquesa, islotes de arena y palmeras |
| 7 | **Templos Sakura** | Medio | Puertas *Torii*, cerezos en flor y pétalos flotando |
| 8 | **Bosque Bioluminiscente** | Difícil | Noche profunda con setas gigantes luminosas |
| 9 | **Reino de Caramelo** | Experto | Piruletas gigantes giratorias y bloques de chocolate |
| 10 | **Ruinas de Atlántida** | Maestro | Columnas griegas sumergidas, corales y burbujas |
| 11 | **Horizonte Infinito** | Infinito | Generación procedural sin fin con megaestructuras orbitales |

---

## 🎮 Controles

| Acción | Tecla / Control |
| :--- | :--- |
| **Volar (Arriba / Abajo / Izquierda / Derecha)** | `W` `A` `S` `D` o `Flechas` (también táctil) |
| **Tonel (Acrobacia 360° — x2 Puntos)** | `Espacio` o `Shift` |
| **Cambiar cámara (3ª / 1ª persona)** | `C` |
| **Modo Foto (pausa con cámara orbital)** | `P` |
| **Silenciar / Activar sonido** | Botón 🔊 en el HUD |

---

## 🛠️ Tecnologías utilizadas

* **[React](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)**
* **[Vite](https://vitejs.dev/)** como empaquetador y servidor de desarrollo
* **[Three.js](https://threejs.org/) & [@react-three/fiber](https://docs.pmnd.rs/react-three-fiber)** para el motor 3D
* **[@react-three/drei](https://github.com/pmndrs/drei)** (`Trail`, `Sparkles`, etc.)
* **[Zustand](https://zustand-demo.pmnd.rs/)** para la gestión de estado y persistencia
* **Web Audio API** para la generación procedural de música y efectos de sonido

---

## 📁 Estructura del proyecto

```text
src/
├── components/
│   ├── player/
│   │   ├── CameraRig.tsx        # Seguimiento dinámico, FOV por velocidad y Modo Foto
│   │   └── PaperPlane.tsx       # Físicas del avión, estela, sombra y fragmentación al chocar
│   ├── ui/
│   │   ├── HUD.tsx              # Puntuación, combo, altitud, velocidad y botones rápidos
│   │   └── MainMenu.tsx         # Portada limpia, selector de niveles y skins
│   └── world/
│       ├── BoostRing.tsx        # Aros de turbo, checkpoints y meta
│       ├── Collectible.tsx      # Gemas de puntuación con efecto imán
│       ├── DynamicHazard.tsx    # Géiseres de lava y relámpagos
│       ├── EndlessGenerator.tsx # Generación procedural para Horizonte Infinito
│       ├── LevelBuilder.tsx     # Ensamblador de bioma, clima y entidades
│       ├── MagnetOrb.tsx        # Power-up de imán
│       ├── Obstacle.tsx         # Obstáculos estáticos, móviles y giratorios
│       ├── Scenery.tsx          # Decoración y fauna optimizada por mundo
│       ├── SecretCrane.tsx      # Grullas de origami ocultas
│       ├── SupersonicTunnel.tsx # Túneles horizontales de velocidad máxima
│       └── WindCurrent.tsx      # Corrientes ascendentes de viento
├── levels/
│   ├── levelData.ts             # Definición de los 12 niveles
│   └── planeSkins.ts            # Apariencias desbloqueables del avión
├── store/
│   └── useGameStore.ts          # Estado global, progreso y guardado en localStorage
├── utils/
│   └── soundEngine.ts           # Motor de sonido y música ambiental procedural
├── App.tsx
├── index.css
└── main.tsx
<h1 align="center">◈ KAGE CARS — Anime-Inspired Arcade Racing</h1>

<p align="center">


  <img src="https://github.com/user-attachments/assets/35a5934e-a8e4-4395-b59e-fc17f1643b2b" alt="KAGE CARS Banner" width="100%">
</p>

<p align="center">
  <b>CHASE THE HORIZON. MASTER THE ROAD.</b>
</p>

<p align="center">
  <a href="https://isbandurahuman-r.github.io/KAGE-CARS/">
    <img src="https://img.shields.io/badge/PLAY-LIVE_GAME-DC143C?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Play KAGE CARS">
  </a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=flat-square&logo=javascript&logoColor=black">
  <img src="https://img.shields.io/badge/HTML5-Canvas-E34F26?style=flat-square&logo=html5&logoColor=white">
  <img src="https://img.shields.io/badge/CSS3-Styling-1572B6?style=flat-square&logo=css3&logoColor=white">
  <img src="https://img.shields.io/badge/Web_Audio-API-DC143C?style=flat-square">
  <img src="https://img.shields.io/badge/Physics-120_Hz-black?style=flat-square">
  <img src="https://img.shields.io/badge/Dependencies-Zero-success?style=flat-square">
</p>

---

## ✴︎ About

**KAGE CARS** is a browser-based arcade racing game inspired by classic street racing, Japanese automotive culture, and cinematic anime aesthetics.

Built entirely with vanilla JavaScript, HTML5 Canvas, CSS3, and native browser APIs, the game delivers a pseudo-3D racing experience featuring coastal highways, dynamic traffic, nitro acceleration, customizable vehicles, and time-based racing challenges.

Race against the clock, navigate traffic, master high-speed overtakes, and conquer every sector before time runs out.

Play directly in your browser without installing a desktop game or additional dependencies.

## ❖ Key Features

- **Pseudo-3D Racing Environment:** Perspective-based racing rendered using HTML5 Canvas.
- **Custom Racing Engine:** Vehicle movement and physics operating at 120 simulation steps per second.
- **Multiple Racing Routes:** Select different racing environments and challenges.
- **Dynamic Traffic:** Navigate traffic and perform high-speed overtakes.
- **Nitro Boost:** Activate additional acceleration and replenish nitro through overtaking.
- **Near-Miss Rewards:** Close passes provide double nitro rewards.
- **Vehicle Customization:** Personalize your vehicle's paint through the garage.
- **Time-Based Racing:** Complete three racing sectors before the countdown expires.
- **Collision System:** Vehicle collisions reduce speed and apply time penalties.
- **Automatic Acceleration:** Switch between automatic and manual acceleration.
- **Procedural Audio:** Racing sound effects generated using the Web Audio API.
- **Mobile Touch Controls:** On-screen controls for touchscreen devices.
- **Persistent Progress:** Best race times and preferences saved using browser local storage.
- **Cinematic Artwork:** Anime-inspired coastal scenery and sunset environments.
- **Zero Dependencies:** No external game engine, framework, or backend required.

## ⌘ Project Structure

```text
KAGE-CARS/
│
├── index.html          # Main game interface
├── styles.css          # Styling and responsive layout
├── game.js             # Game loop, input and menus
├── engine.js           # Racing physics and traffic
├── car.js              # Vehicle geometry and paint
├── scenery.js          # Road projection and scenery
├── fx.js               # Procedural sound effects
│
├── coast.png           # Main racing artwork
├── horizon.png         # Panoramic background
├── *.woff2             # Locally bundled webfonts
│
├── scripts/            # Supporting scripts
├── dist/               # Distribution files
├── LICENSE             # License information
└── README.md           # Project documentation
```

## ➴ System Architecture

```mermaid
flowchart TD
    A["Player Input"] --> B["Input Controller"]

    K["Keyboard Controls"] --> B
    T["Mobile Touch Controls"] --> B

    B --> C["Game Controller"]

    C --> D["Racing Engine"]
    C --> E["Menu and Garage"]
    C --> F["Audio Engine"]

    subgraph Physics["120 Hz Physics Engine"]
        D --> G["Vehicle Movement"]
        D --> H["Traffic Simulation"]
        D --> I["Collision Detection"]
        D --> J["Nitro Management"]

        G --> L["Game State"]
        H --> L
        I --> L
        J --> L
    end

    subgraph Rendering["Canvas 2D Rendering"]
        L --> M["Road Projection"]
        L --> N["Vehicle Rendering"]
        L --> O["Scenery Rendering"]

        M --> P["Canvas Renderer"]
        N --> P
        O --> P
    end

    L --> Q["Racing HUD"]
    L --> R["Race Timer"]
    L --> S["Sector Progress"]

    F --> U["Web Audio API"]

    E --> V["Local Storage"]
    L --> V

    P --> W["Browser Display"]
    Q --> W
    R --> W
    S --> W
```

## ❖ Controls

### Desktop Keyboard

| **Key** | **Function** |
| :--- | :--- |
| `W` / `↑` | Accelerate manually |
| `S` / `↓` | Brake |
| `A` / `←` | Steer left |
| `D` / `→` | Steer right |
| `SPACE` | Activate nitro boost |
| `P` / `ESC` | Pause game |

### Mobile Touch Controls

- **Steering:** Use the on-screen directional controls.
- **Acceleration:** Automatic or manual acceleration.
- **Brake:** Reduce vehicle speed.
- **Nitro:** Activate high-speed acceleration.

## ⟐ Gameplay Mechanics

| **Mechanic** | **Description** |
| :--- | :--- |
| Race Sectors | Complete three sectors before time expires. |
| Nitro Boost | Increase vehicle acceleration. |
| Overtaking | Replenish nitro by passing traffic. |
| Near Miss | Earn double nitro through close overtakes. |
| Collision | Lose speed and receive a 1.5-second time penalty. |
| Garage | Customize vehicle paint. |
| Best Times | Save personal race records locally. |
| Auto-Acceleration | Enable or disable automatic acceleration. |

## ⬢ Technologies Used

- **Frontend:** HTML5, CSS3, Vanilla JavaScript
- **Rendering Engine:** HTML5 Canvas 2D
- **Physics Engine:** Custom 120 Hz simulation
- **Audio Engine:** Web Audio API
- **Storage:** Browser Local Storage
- **Input:** Keyboard and Pointer Events
- **Typography:** Barlow and Barlow Condensed
- **Distribution:** Static browser application
- **External Dependencies:** None required at runtime

## ⟡ Requirements

- Modern web browser with HTML5 Canvas support.
- JavaScript enabled.
- Keyboard or touchscreen device.
- Internet connection when accessing the hosted version.

No Node.js, npm, database, backend server, or external game engine is required.

## ▲ Installation

### Clone the Repository

```bash
git clone https://github.com/ISBANDURAHUMAN-R/KAGE-CARS.git
cd KAGE-CARS
```

### Run Directly

Open `index.html` using your preferred web browser.

### Run Using a Local Server

If Python is installed:

```bash
python -m http.server 8000
```

Open the following URL:

```text
http://localhost:8000
```

### Production Deployment

KAGE CARS is a static web application that can be hosted using GitHub Pages or any compatible static hosting platform.

No compilation or package installation is required.

## ◇ Artwork & Visual Design

<p align="center">
  <img src="horizon.png" alt="KAGE CARS Coastal Horizon" width="100%">
</p>

The visual identity combines Japanese anime-inspired automotive artwork, coastal landscapes, cinematic sunset lighting, and classic arcade racing aesthetics.

The background artwork was created using AI image generation. Vehicle rendering, road projection, traffic, and gameplay are handled by the custom JavaScript engine.

## ⊕ License

Refer to the [LICENSE](LICENSE) file for applicable licensing information, including the SIL Open Font License for bundled typography.

## ※ Developer

**Created, Developed & Owned by Isbandu Rahuman R**

GitHub: [ISBANDURAHUMAN-R](https://github.com/ISBANDURAHUMAN-R)

---

<p align="center">
  KAGE CARS is an independently developed browser racing game combining classic arcade mechanics, custom racing physics, and cinematic anime-inspired automotive aesthetics.
</p>

<p align="center">
  <b>CHASE THE HORIZON. MASTER THE ROAD.</b>
</p>

# KAGE CARS

A browser racing game for keyboard and touch. Open index.html directly in a current browser, or serve this folder with any static HTTP server. No build, backend or package install is needed.

## Play

Choose a route using the location at the bottom of the menu. Palm Bay is the easiest course. Use Garage to change the car's paint. Start Race begins a countdown. Beat all three sectors before time runs out.

- Use A and D or the left and right arrows to steer. Brake with S or the down arrow.
- Hold Space for nitro. Pass vehicles to refill it. Close passes earn twice as much. Collisions cost 1.5 seconds plus speed.
- Acceleration is automatic by default. With Auto-accelerate off, hold W or the up arrow to accelerate.
- Press P or Escape to pause. Touch players can use the on-screen controls.
- Each best time and your settings are stored locally by your browser where available.

## Source

The game uses built-in browser APIs for Canvas 2D rendering, pointer input, Web Audio effects and local storage. Physics runs at 120 simulation steps per second. engine.js manages traffic, tracks and movement. scenery.js draws the projection and roadside objects. car.js handles car geometry and paint. fx.js creates the sound effects. game.js connects the menus, input and game loop.

The locally bundled Latin webfonts come from @fontsource/barlow and @fontsource/barlow-condensed, both version 6.0.1 at build time. See LICENSE for the SIL Open Font License.

## Artwork

Both images were created with the built-in image generation tool. The prompts are reproduced below.

### coast.png

Use case: stylized-concept. Create ONE stunning widescreen full-bleed 16:9 landscape key art illustration (2048x1152) for an original premium coastal arcade racing video game. Absolutely NO lettering, NO graphics, NO typography, NO UI, NO LOGOS, just immersive artwork. 
Art direction: gorgeous hand-painted high-end Japanese anime street-racing poster meets modern graphic cel-shaded automotive concept art. Very intentional bold angular shapes and crisp controlled dark ink contour lines, painterly sunset clouds, insanely detailed car, reflections, very sharp high contrast saturated screen-print colors. Evoke a balmy California summer at sunset. Dark indigo and violet ink shadows, electrifying coral red, tangerine and warm peach gold, beautiful gradient to deep purplish blue upper sky. Not a photo.
Composition is crucial. The HERO is a single large bright glossy candy vermilion RED low-slung 90s Japanese widebody street racing coupe, original design, seen in dramatic three-quarter REAR view (rear faces us and to the right, nose points away to the LEFT towards the central vanishing point) in the RIGHT HALF of frame. Huge wide stance, beautifully detailed polished deep-dish dark alloy wheels, racing tires, black raised racing wing, iconic FOUR GLOWING ROUND RED TAILLIGHTS (two per side), subtle aero kit, black intake and exhaust, dark blank rear license plate, no brand, orange and pink sunlight reflecting across the panels and tinted glass. Very low tracking camera right behind the car almost on asphalt. The car takes up x=43% through x=96% of the total image width, its roof at 43% down and wheels at around 81% down, NO cropping. Fast motion on the road, crisp hero car. 
Long sweeping seafront highway in perspective, hurtling towards a beautiful huge low pale yellow sun disk glowing in the luminous orange sky just ABOVE THE CAR near 65% across and 34% down. Wind-swept silhouetted tall California PALM trees framing the highway on far right and dark left, beautiful layered coastal headland, distant city skyline in purple haze, distant shimmering Pacific Ocean beyond low guardrail, a few streetlamps. Dramatic glowing stylized clouds, exquisite atmosphere. Strong perspective streaks of road paint, orange-pink light trails and very dark purple asphalt leading to lower edges. No other vehicles. 
Keep leftmost 40% of image MUCH DARKER, visually quiet and low contrast, in deep midnight navy and plum shadow with silhouetted palms / mountains and shaded road, for a separate title overlay which I will add later. Place the interest, light, and detail on the right. Make one cohesive scene flowing edge-to-edge, no panels, no collage, no frame, no black bars, NO TEXT.

### horizon.png

Use case: stylized-concept. Wide panoramic 2.7:1 image. Create a BACKGROUND SKY panorama as a scenic layer for a premium Japanese anime arcade racing game. Just spectacular sky and distant coastline, no foreground. High-end stylized illustration with intentional crisp angular shapes, controlled painterly anime sunset clouds, cel shaded, saturated luminous color. A single beautiful perfectly round pale yellow sun disk, center at 53% across and 67% down, radius 17% of the image height, surrounded by peach-golden glow. Deep violet blue upper sky with sweeping dramatic clouds catching luminous pink red and coral highlights, gradient to brilliant tangerine-orange and glowing gold at the horizon. Along the bottom 20% of the frame: atmospheric California Pacific seacoast, layered distant coastal mountains in warm purple haze on the left tapering down toward the center, beautiful distant detailed downtown city towers clustered on the RIGHT with peach lights in the blue shadows. A thin strip of shimmering reflective sea with sun-gold highlights across the bottom edge of the picture. Horizon near y=91%. High contrast and exceptional clean art direction. No roads, NO foreground objects, no vehicles, no nearby buildings, no land in foreground, NO palm trees, no people, no lettering, no black bars, no text, no typography, no UI. Edge-to-edge panoramic landscape.

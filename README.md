# Second Breakfast

[Play Second Breakfast](https://safashaikh.github.io/second-breakfast/) in a browser with WebGL 2. GitHub Actions builds and publishes the site when you push to `main`.

## Local play

Run `npm start` in this folder, then open [http://localhost:5173](http://localhost:5173) in a browser with WebGL 2. The server runs only on this Mac. Press Control-C in the server terminal to stop it.

Choose Simba or Asia under **Your cat**. The browser uses the original animated models from `cat.js`.

Move with WASD. Hold Shift to run. Press Space to jump. Drag to rotate the camera. On a touch screen, use the joystick, drag the view with a second finger, and tap Jump. Push the joystick to its edge to run.

Follow the arrow to the nearest person. Move close to show the three actions. Choose an action or press 1, 2, or 3. Each person remembers the last trick. Each request advances the clock by one hour. You have 12 requests per day. Meals give three points. Treats give one point.

## Development

Use Node.js 22.12 or newer. Run `npm ci` once on a new machine. Vite reloads the game when you edit the source. Run `npm test` with Google Chrome installed to check model loading, scoring and browser controls. The tests start their own temporary server. `npm run build` creates the production site in `dist/`.

The bundle includes Three.js (see `THREE-LICENSE.txt`). The floor and yard use [Wood Floor](https://polyhaven.com/a/wood_floor) and [Aerial Grass Rock](https://polyhaven.com/a/aerial_grass_rock) textures from Poly Haven (CC0).

Ben, Maya and Sam use [MakeHuman's human mesh and shape targets](https://github.com/makehumancommunity/makehuman/tree/master/makehuman/data) and [MakeHuman system assets](https://static.makehumancommunity.org/assets/assetpacks/makehuman_system_assets.html) (CC0). The server loads the three models from `people/` and the textures from local files. After setup, you can play without an internet connection.

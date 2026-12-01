# Rahul Nishad portfolio

Extract the ZIP and upload the included dist folder in Netlify's manual deployment area. It contains the complete static site and all runtime assets.

For development, open the source folder with Node.js 22 LTS and run npm install followed by npm run dev. Run npm run build to rebuild dist with Vite. The interactive hero uses vanilla JavaScript.

## Head tracking

The idle plate preserves the 16:9 composition. A canvas covers only the moving head and collar. Each 128 x 128 sprite cell comes from the same pixel coordinates in a 960 x 540 decoded frame. All 240 cells appear in presentation order in one horizontal JPEG. Frame 66 looks left, frame 96 faces forward, and frame 122 looks right. Scrubbing uses this continuous pass through the original footage. Frame 96 is also the initial poster and the idle pose.

The cursor maps across the viewport. Time-based easing has a 120 ms response constant and returns to center after 1.6 seconds of inactivity or on window exit. With reduced motion enabled the hero stays on the poster. The sprite loads on first interaction while the hero is visible; the render loop stops at rest.

## Regenerate the assets with FFmpeg

Run these commands from the source folder. Replace input.mp4 with the head-tracking clip. Frame numbers in the filenames start at zero.

    mkdir frames
    ffmpeg -i input.mp4 -map 0:v:0 -vf scale=960:540 -fps_mode passthrough -start_number 0 frames/frame%04d.png
    ffmpeg -start_number 0 -i frames/frame%04d.png -vf "crop=128:128:408:0,tile=240x1" -frames:v 1 -q:v 2 -y public/hero/head-strip.jpg
    ffmpeg -i frames/frame0096.png -frames:v 1 -q:v 2 -y public/hero/idle.jpg

## Edit
index.html contains the portfolio content. head-tracker.js handles frame mapping and rendering. main.js handles the project carousel. style.css sets the layout and pins the animation over the poster.

## Full-width portrait stage
The portrait stays pinned through the introduction, About Me and Experience. Scrolling past Experience releases the stage into Selected Work. The project carousel advances every 1,000 milliseconds while visible. Pause or interact with the carousel to read a project; Play restarts the timer. Reduced-motion preferences start the carousel paused.

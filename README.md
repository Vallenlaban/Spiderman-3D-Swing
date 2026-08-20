# Spider-Man: 3D Swing

Swing through Manhattan, do cool tricks, and master web-swinging in a browser-based 3D action game.

# About The Game

Spider-Man: 3D Swing is a fast-paced web-swinging game made for the browser. Swing from rooftops, attach webs to buildings, dive through city streets, and build speed as you move through a city inspired by Manhattan.

The main focus of the game is movement. Your speed and height depend on how you swing, steer, dive, and time your moves.

You can use different web abilities, perform air tricks to build combos, change suits and environments, and trigger a cinematic sequence with three Spider-Man characters swinging together.

This is a fan-made, non-commercial game prototype created for the BTT Web Game Jam - Summer 2026.

# Why It Is Fun

Physics-based swinging: Build speed and height by using your momentum.
Free movement: Aim at buildings, change direction in mid-air, dive, and launch yourself from your swing.
Web abilities: Shoot webs, use Web-Zip, or charge the four-web Slingshot Catapult.
Combo system: Perform air tricks and keep moving to increase your score.
Cinematic moment: Trigger a playable sequence with three Spider-Man characters swinging together.
Different styles: Choose from five suits and four different time and atmosphere settings.

# Controls

Action	Keyboard / Mouse
Swing	Hold Space or Left Mouse Button
Shoot Web	F, C, or Middle Mouse Button
Web-Zip / Point Launch	E or Right Mouse Button
Steer	W A S D
Dive	Hold Shift
Air Trick	Q
Four-Web Slingshot Catapult	E or X
Cinematic Sequence	T
Skip Cinematic / Release Mouse	Esc
Reset Position	R
Rotate Camera	Click Lock Mouse, then move the mouse

# Built With

React 19 and TypeScript
Vite
Three.js and WebGL
Custom web-swinging and tether physics
Procedural city, traffic, lighting, particles, and atmosphere systems
Lucide React
Web Audio API

# Technical Highlights

Real-time Three.js game loop with a React HUD.
Custom movement system for web swinging, diving, point launches, and slingshot launches.
Procedurally generated streets, buildings, rooftops, traffic, and landmarks.
Dynamic camera FOV, speed lines, target reticles, web effects, impact effects, and combo feedback.
Responsive controls designed for desktop browsers.

# Run Locally

Requirements
Node.js 18 or newer
A modern desktop browser with WebGL support
Setup
npm install
npm run dev

Open http://localhost:3000 in your browser.

Production Build
npm run lint
npm run build
npm run preview

The production files are generated in dist/ and can be hosted on Vercel, Netlify, GitHub Pages, or another static hosting provider.
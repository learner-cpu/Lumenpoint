// hero-3d.js

document.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('hero-canvas-container');
    
    // Safety check to ensure Three.js loaded and the container exists
    if (!container || typeof THREE === 'undefined') return;

    // 1. Setup Scene, Camera, and Renderer
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });

    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // Performance optimization
    container.appendChild(renderer.domElement);

    // 2. Create the Particle Geometry
    const particlesGeometry = new THREE.BufferGeometry();
    const particlesCount = 800; // Number of particles
    const posArray = new Float32Array(particlesCount * 3);
    const colorsArray = new Float32Array(particlesCount * 3);

    // Theme Colors
    const colorCyan = new THREE.Color('#22D3EE');
    const colorViolet = new THREE.Color('#8B5CF6');

    for(let i = 0; i < particlesCount * 3; i += 3) {
        // Random spherical positioning
        posArray[i] = (Math.random() - 0.5) * 12;     // x
        posArray[i+1] = (Math.random() - 0.5) * 12;   // y
        posArray[i+2] = (Math.random() - 0.5) * 12;   // z

        // Mix the cyan and violet colors randomly for each particle
        const mixedColor = colorCyan.clone().lerp(colorViolet, Math.random());
        colorsArray[i] = mixedColor.r;
        colorsArray[i+1] = mixedColor.g;
        colorsArray[i+2] = mixedColor.b;
    }

    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    particlesGeometry.setAttribute('color', new THREE.BufferAttribute(colorsArray, 3));

    // 3. Create the Material
    const material = new THREE.PointsMaterial({
        size: 0.035,
        vertexColors: true,
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending // Gives it a glowing aesthetic
    });

    // 4. Combine into a Mesh and add to Scene
    const particlesMesh = new THREE.Points(particlesGeometry, material);
    scene.add(particlesMesh);
    camera.position.z = 4;

    // 5. Interactivity tracking
    let mouseX = 0;
    let mouseY = 0;
    
    document.addEventListener('mousemove', (event) => {
        // Normalize mouse coordinates from -0.5 to 0.5
        mouseX = (event.clientX / window.innerWidth) - 0.5;
        mouseY = (event.clientY / window.innerHeight) - 0.5;
    });

    // Handle Window Resizing
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });

    // 6. Animation Loop
    const animate = () => {
        requestAnimationFrame(animate);

        // Subtle ambient rotation
        particlesMesh.rotation.y += 0.0008;
        particlesMesh.rotation.x += 0.0003;

        // Smoothly interpolate camera position towards mouse
        camera.position.x += (mouseX * 1.5 - camera.position.x) * 0.05;
        camera.position.y += (-mouseY * 1.5 - camera.position.y) * 0.05;
        camera.lookAt(scene.position);

        renderer.render(scene, camera);
    };

    animate();
});
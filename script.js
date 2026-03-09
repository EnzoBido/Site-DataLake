document.addEventListener('DOMContentLoaded', () => {

    /* --- 1. Edit Mode Toggle --- */
    const editBtn = document.getElementById('edit-mode-btn');
    const editableElements = document.querySelectorAll('[data-editable]');
    const editStatusText = editBtn.querySelector('.status');
    let isEditMode = false;

    editBtn.addEventListener('click', () => {
        isEditMode = !isEditMode;
        
        if (isEditMode) {
            editBtn.classList.add('active');
            editStatusText.textContent = 'On';
            editableElements.forEach(el => {
                el.setAttribute('contenteditable', 'true');
            });
            // Show a temporary system notification maybe
            console.log("Edit Mode Enabled. Changes happen in memory.");
        } else {
            editBtn.classList.remove('active');
            editStatusText.textContent = 'Off';
            editableElements.forEach(el => {
                el.setAttribute('contenteditable', 'false');
                
                // If this was hooked to a backend, we would fire fetch PUT requests here.
                // Reusing original script logic for saving changes.
                const newText = el.innerText;
                const elementId = el.id || el.tagName;
                // fetch PUT to '/api/texts' etc... 
            });
        }
    });

    /* --- 2. Scroll Animations (Intersection Observer) --- */
    const revealElements = document.querySelectorAll('.reveal');
    const navLinks = document.querySelectorAll('.nav-links a');
    
    // Highlight nav links on scroll
    const sections = document.querySelectorAll('section');

    const scrollObserverOptions = {
        threshold: 0.15,
        rootMargin: "0px 0px -50px 0px"
    };

    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            // Add Reveal class
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                
                // Sync Navbar highlighting
                const id = entry.target.getAttribute('id');
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${id}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }, scrollObserverOptions);

    revealElements.forEach(el => {
        sectionObserver.observe(el);
    });

    /* --- 3. Interactive Parallax Background (Canvas Particles) --- */
    const canvas = document.getElementById('bg-canvas');
    const ctx = canvas.getContext('2d');
    let particlesArray;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    let mouse = {
        x: null,
        y: null,
        radius: 150
    }

    // Autonomous wave properties
    let autoWave = {
        x: canvas.width / 2,
        y: canvas.height / 2,
        radius: 200,
        angle: 0,
        speed: 0.02
    }

    window.addEventListener('mousemove', (event) => {
        mouse.x = event.x;
        mouse.y = event.y;
    });

    // Reset mouse when off-screen to avoid sticking
    window.addEventListener('mouseout', () => {
        mouse.x = undefined;
        mouse.y = undefined;
    });


    window.addEventListener('resize', () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        initParticles();
    });

    // Create particle
    class Particle {
        constructor(x, y, directionX, directionY, size, color) {
            this.x = x;
            this.y = y;
            this.directionX = directionX;
            this.directionY = directionY;
            this.size = size;
            this.color = color;
            this.baseX = this.x;
            this.baseY = this.y;
            this.density = (Math.random() * 30) + 1;
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2, false);
            ctx.fillStyle = this.color;
            ctx.fill();
        }

        update() {
            // Particle bouncing off walls
            if (this.x > canvas.width || this.x < 0) {
                this.directionX = -this.directionX;
            }
            if (this.y > canvas.height || this.y < 0) {
                this.directionY = -this.directionY;
            }

            // Combine both forces (Mouse and Autonomous Wave)
            let repelForceX = 0;
            let repelForceY = 0;
            let forceApplied = false;

            // 1. Mouse interaction (Parallax effect) - Only if mouse is on screen
            if (mouse.x != null && mouse.y != null) {
                let dxMouse = mouse.x - this.x;
                let dyMouse = mouse.y - this.y;
                let distanceMouse = Math.sqrt(dxMouse*dxMouse + dyMouse*dyMouse);
                
                if (distanceMouse < mouse.radius) {
                    let forceDirectionXMouse = dxMouse / distanceMouse;
                    let forceDirectionYMouse = dyMouse / distanceMouse;
                    repelForceX -= forceDirectionXMouse * 1.5;
                    repelForceY -= forceDirectionYMouse * 1.5;
                    forceApplied = true;
                }
            }

            // 2. Autonomous Wave Interaction
            let dxAuto = autoWave.x - this.x;
            let dyAuto = autoWave.y - this.y;
            let distanceAuto = Math.sqrt(dxAuto*dxAuto + dyAuto*dyAuto);
            
            if (distanceAuto < autoWave.radius) {
                let forceDirectionXAuto = dxAuto / distanceAuto;
                let forceDirectionYAuto = dyAuto / distanceAuto;
                // Move gently away from the autonomous point
                repelForceX -= forceDirectionXAuto * 1.0;
                repelForceY -= forceDirectionYAuto * 1.0;
                forceApplied = true;
            }

            // Apply calculated force or return to base slowly
            if (forceApplied) {
                this.x += repelForceX;
                this.y += repelForceY;
            } else {
                // Return to base position drifting gently
                if (this.x !== this.baseX) {
                    let dx = this.x - this.baseX;
                    this.x -= dx/50;
                }
                if (this.y !== this.baseY) {
                    let dy = this.y - this.baseY;
                    this.y -= dy/50;
                }
            }
            
            // Standard drift
            this.x += this.directionX;
            this.y += this.directionY;
            this.draw();
        }
    }

    function initParticles() {
        particlesArray = [];
        let numberOfParticles = (canvas.height * canvas.width) / 9000;
        for (let i = 0; i < numberOfParticles; i++) {
            let size = (Math.random() * 2) + 0.5;
            let x = (Math.random() * ((innerWidth - size * 2) - (size * 2)) + size * 2);
            let y = (Math.random() * ((innerHeight - size * 2) - (size * 2)) + size * 2);
            let directionX = (Math.random() * 0.4) - 0.2;
            let directionY = (Math.random() * 0.4) - 0.2;
            let color = 'rgba(0, 243, 255, 0.2)'; // Faint neon cyan

            particlesArray.push(new Particle(x, y, directionX, directionY, size, color));
        }
    }

    function connectParticles() {
        let opacityValue = 1;
        for(let a=0; a < particlesArray.length; a++) {
            for(let b=a; b < particlesArray.length; b++) {
                let distance = ((particlesArray[a].x - particlesArray[b].x) * (particlesArray[a].x - particlesArray[b].x)) + 
                               ((particlesArray[a].y - particlesArray[b].y) * (particlesArray[a].y - particlesArray[b].y));
                
                if (distance < (canvas.width/10) * (canvas.height/10)) {
                    opacityValue = 1 - (distance/10000);
                    ctx.strokeStyle = `rgba(176, 38, 255, ${opacityValue * 0.05})`; // Very faint purple mesh lines
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
                    ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
                    ctx.stroke();
                }
            }
        }
    }

    function animateParticles() {
        requestAnimationFrame(animateParticles);
        ctx.clearRect(0,0,innerWidth, innerHeight);

        // Update Autonomous Wave position in a Lissajous curve or circular pattern
        autoWave.angle += autoWave.speed;
        autoWave.x = canvas.width / 2 + Math.cos(autoWave.angle) * (canvas.width / 3);
        autoWave.y = canvas.height / 2 + Math.sin(autoWave.angle * 1.5) * (canvas.height / 3);
        
        for (let i = 0; i < particlesArray.length; i++) {
            particlesArray[i].update();
        }
        connectParticles();
    }
    
    initParticles();
    animateParticles();

    /* --- 4. Data Ingestion Simulator --- */
    const startSimBtn = document.getElementById('start-sim-btn');
    const flowArea = document.getElementById('data-flow-area');
    const sourceNodes = document.querySelectorAll('.source-node');
    const lakeCore = document.querySelector('.data-lake-core');
    const lakeWater = document.getElementById('lake-water');

    startSimBtn.addEventListener('click', () => {
        // Disable button while running
        startSimBtn.disabled = true;
        startSimBtn.innerText = "Simulando...";
        startSimBtn.style.opacity = 0.5;

        let lakeLevel = 20; // Starts at 20%
        let particlesCreated = 0;
        let particlesArrived = 0;
        const totalParticlesToCreate = 60; // Spread among sources
        
        const rectLake = lakeCore.getBoundingClientRect();
        // Container relative pos
        const containerRect = document.querySelector('.simulator-container').getBoundingClientRect();
        
        // Target center X, Y relative to the simulator container
        const targetX = (rectLake.left - containerRect.left) + (rectLake.width / 2);
        const targetY = (rectLake.top - containerRect.top) + (rectLake.height / 2);

        const simInterval = setInterval(() => {
            if (particlesCreated >= totalParticlesToCreate) {
                clearInterval(simInterval);
                return;
            }

            // Pick random source
            const rndSource = sourceNodes[Math.floor(Math.random() * sourceNodes.length)];
            const rectSource = rndSource.getBoundingClientRect();
            
            // Source X, Y relative to container
            const startX = (rectSource.left - containerRect.left) + (rectSource.width / 2);
            const startY = (rectSource.top - containerRect.top) + (rectSource.height / 2);

            createSimParticle(startX, startY, targetX, targetY);
            particlesCreated++;

            // Highlight source indicating activity
            rndSource.style.borderColor = "var(--neon-cyan)";
            rndSource.style.boxShadow = "0 0 10px var(--neon-cyan)";
            setTimeout(() => {
                rndSource.style.borderColor = "var(--text-muted)";
                rndSource.style.boxShadow = "none";
            }, 300);

        }, 100); // New particle every 100ms

        function createSimParticle(sX, sY, tX, tY) {
            const particle = document.createElement('div');
            particle.className = 'sim-particle';
            
            // Add jitter
            sX += (Math.random() * 20 - 10);
            sY += (Math.random() * 20 - 10);

            particle.style.left = `${sX}px`;
            particle.style.top = `${sY}px`;
            
            // Colors: sometimes purple, sometimes cyan
            particle.style.backgroundColor = Math.random() > 0.5 ? 'var(--neon-cyan)' : 'var(--neon-purple)';
            particle.style.boxShadow = `0 0 10px ${particle.style.backgroundColor}`;

            flowArea.appendChild(particle);

            // Trigger animation on next frame
            requestAnimationFrame(() => {
                // Add jitter to target for dispersion inside lake
                const tXJitter = tX + (Math.random() * 60 - 30);
                const tYJitter = tY + (Math.random() * 60 - 30);
                
                particle.style.left = `${tXJitter}px`;
                particle.style.top = `${tYJitter}px`;
            });

            // Handle arrival
            setTimeout(() => {
                particle.remove();
                particlesArrived++;
                
                // Increase lake water level
                lakeLevel += (80 / totalParticlesToCreate); // Reach ~100%
                lakeWater.style.height = `${Math.min(lakeLevel, 100)}%`;

                // Glow the lake
                lakeCore.firstElementChild.style.boxShadow = "0 0 40px var(--neon-cyan)";
                setTimeout(() => {
                   lakeCore.firstElementChild.style.boxShadow = "0 0 20px rgba(0, 243, 255, 0.3)";
                }, 200);

                if (particlesArrived === totalParticlesToCreate) { // Re-enable
                    setTimeout(()=> {
                        startSimBtn.disabled = false;
                        startSimBtn.innerText = "Simular Ingestão de Dados";
                        startSimBtn.style.opacity = 1;
                        // Reset water level
                        lakeWater.style.height = "20%";
                    }, 2000);
                }
            }, 1500); // Matches CSS transition duration
        }
    });

});

document.addEventListener('DOMContentLoaded', () => {
    // --- Canvas Setup ---
    const bokehCanvas = document.getElementById('bokeh-canvas');
    const bokehCtx = bokehCanvas.getContext('2d');
    const confettiCanvas = document.getElementById('confetti-canvas');
    const confettiCtx = confettiCanvas.getContext('2d');

    let width = window.innerWidth;
    let height = window.innerHeight;

    function resizeCanvases() {
        width = window.innerWidth;
        height = window.innerHeight;
        
        bokehCanvas.width = width;
        bokehCanvas.height = height;
        
        confettiCanvas.width = width;
        confettiCanvas.height = height;
    }
    resizeCanvases();
    window.addEventListener('resize', resizeCanvases);

    // --- Colors ---
    const goldPalette = ['#D4AF37', '#F3E5AB', '#FFDF00', '#AA771C', '#E2E8F0'];
    const bluePalette = ['#0066FF', '#00F2FE', '#4364F7', '#6FB1FC'];
    
    // --- Bokeh Background Effect ---
    const bokehParticles = [];
    const maxBokeh = 25;

    class BokehCircle {
        constructor() {
            this.reset();
            // Start at random coordinates across screen initially
            this.x = Math.random() * width;
            this.y = Math.random() * height;
        }

        reset() {
            this.x = Math.random() * width;
            this.y = this.y ? height + 100 : Math.random() * height; // if resetting, spawn from bottom
            this.r = Math.random() * 150 + 100; // Large soft circles
            this.speed = Math.random() * 0.2 + 0.05;
            this.angle = Math.random() * Math.PI * 2;
            this.vx = Math.cos(this.angle) * this.speed;
            this.vy = -Math.abs(Math.sin(this.angle) * this.speed - 0.1); // slow upward motion
            this.alpha = Math.random() * 0.08 + 0.02; // Very faint
            this.color = Math.random() > 0.65 ? '#D4AF37' : '#0066FF';
        }

        update() {
            this.x += this.vx;
            this.y += this.vy;
            
            // Re-spawn if off screen
            if (this.y < -this.r || this.x < -this.r || this.x > width + this.r) {
                this.reset();
                this.y = height + this.r;
            }
        }

        draw() {
            bokehCtx.save();
            bokehCtx.globalCompositeOperation = 'screen';
            const grad = bokehCtx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.r);
            grad.addColorStop(0, this.hexToRgba(this.color, this.alpha));
            grad.addColorStop(0.5, this.hexToRgba(this.color, this.alpha * 0.4));
            grad.addColorStop(1, 'rgba(0,0,0,0)');
            
            bokehCtx.fillStyle = grad;
            bokehCtx.beginPath();
            bokehCtx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
            bokehCtx.fill();
            bokehCtx.restore();
        }

        hexToRgba(hex, alpha) {
            const r = parseInt(hex.slice(1, 3), 16);
            const g = parseInt(hex.slice(3, 5), 16);
            const b = parseInt(hex.slice(5, 7), 16);
            return `rgba(${r}, ${g}, ${b}, ${alpha})`;
        }
    }

    // Initialize Bokeh
    for (let i = 0; i < maxBokeh; i++) {
        bokehParticles.push(new BokehCircle());
    }

    // --- Celebration Confetti & Sparkles Engine ---
    const activeConfetti = [];
    
    class ConfettiParticle {
        constructor(x, y, isBurst = false) {
            this.x = x;
            this.y = y;
            this.size = Math.random() * 10 + 6;
            this.color = goldPalette[Math.floor(Math.random() * goldPalette.length)];
            
            // Random shapes: ribbon (0), star (1), circle (2)
            this.shape = Math.floor(Math.random() * 3);
            
            // Physics
            const angle = isBurst ? Math.random() * Math.PI * 2 : Math.random() * Math.PI + Math.PI; // Burst in all directions, or fountain upwards
            const speed = isBurst ? Math.random() * 8 + 4 : Math.random() * 6 + 4;
            
            this.vx = Math.cos(angle) * speed;
            this.vy = Math.sin(angle) * speed;
            
            this.gravity = 0.15;
            this.friction = 0.98;
            
            this.rotation = Math.random() * Math.PI * 2;
            this.rotationSpeed = Math.random() * 0.15 - 0.075;
            this.opacity = 1;
            this.decay = Math.random() * 0.015 + 0.005;
        }

        update() {
            this.vx *= this.friction;
            this.vy *= this.friction;
            this.vy += this.gravity;
            
            this.x += this.vx;
            this.y += this.vy;
            
            this.rotation += this.rotationSpeed;
            this.opacity -= this.decay;
        }

        draw() {
            if (this.opacity <= 0) return;
            
            confettiCtx.save();
            confettiCtx.translate(this.x, this.y);
            confettiCtx.rotate(this.rotation);
            confettiCtx.globalAlpha = this.opacity;
            confettiCtx.fillStyle = this.color;
            
            // Custom glows for stars and gold confetti
            confettiCtx.shadowBlur = this.shape === 1 ? 8 : 0;
            confettiCtx.shadowColor = this.color;

            if (this.shape === 0) {
                // Ribbon Rectangle
                confettiCtx.fillRect(-this.size/2, -this.size/4, this.size, this.size/2);
            } else if (this.shape === 1) {
                // Golden Star
                this.drawStar(0, 0, 5, this.size, this.size/2);
            } else {
                // Sparkle Circle
                confettiCtx.beginPath();
                confettiCtx.arc(0, 0, this.size/2, 0, Math.PI * 2);
                confettiCtx.fill();
            }
            confettiCtx.restore();
        }

        drawStar(cx, cy, spikes, outerRadius, innerRadius) {
            let rot = Math.PI / 2 * 3;
            let x = cx;
            let y = cy;
            const step = Math.PI / spikes;

            confettiCtx.beginPath();
            confettiCtx.moveTo(cx, cy - outerRadius);
            
            for (let i = 0; i < spikes; i++) {
                x = cx + Math.cos(rot) * outerRadius;
                y = cy + Math.sin(rot) * outerRadius;
                confettiCtx.lineTo(x, y);
                rot += step;

                x = cx + Math.cos(rot) * innerRadius;
                y = cy + Math.sin(rot) * innerRadius;
                confettiCtx.lineTo(x, y);
                rot += step;
            }
            confettiCtx.lineTo(cx, cy - outerRadius);
            confettiCtx.closePath();
            confettiCtx.fill();
        }
    }

    // Trigger celebration bursts
    function triggerBurst(x, y, count = 40, isBurst = true) {
        for (let i = 0; i < count; i++) {
            activeConfetti.push(new ConfettiParticle(x, y, isBurst));
        }
    }

    // Auto-fountain confetti from sides occasionally
    function triggerFountains() {
        triggerBurst(width * 0.1, height, 30, false);
        triggerBurst(width * 0.9, height, 30, false);
    }

    // Dynamic Sparkle sparkles around photo frame
    function triggerPhotoSparkles() {
        const wrapper = document.querySelector('.portrait-outer-wrapper');
        if (!wrapper) return;
        
        const rect = wrapper.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2 + window.scrollX;
        const centerY = rect.top + rect.height / 2 + window.scrollY;
        
        // Spawn 2 sparkles around the perimeter
        for (let i = 0; i < 2; i++) {
            const angle = Math.random() * Math.PI * 2;
            const radius = 145 + Math.random() * 20; // Just outside the 290px frame
            const sparkX = centerX + Math.cos(angle) * radius;
            const sparkY = centerY + Math.sin(angle) * radius;
            
            // Force sparkle circle shape (shape = 1 or 2)
            const spark = new ConfettiParticle(sparkX, sparkY, true);
            spark.vx *= 0.1;
            spark.vy *= 0.1;
            spark.gravity = -0.02; // Float up slowly
            spark.decay = 0.02; // Fade fast
            spark.shape = 1; // Star shape
            activeConfetti.push(spark);
        }
    }

    // Sparkle interval around photo
    setInterval(triggerPhotoSparkles, 600);

    // Initial load bursts
    setTimeout(() => {
        triggerBurst(width / 2, height / 3, 80, true);
    }, 400);

    setTimeout(() => {
        triggerFountains();
    }, 1200);

    // --- Interactive Wishes Counter ---
    const congratsBtn = document.getElementById('congratulate-btn');
    const wishCounter = document.getElementById('wish-counter');
    
    // Load existing count or set default
    let count = parseInt(localStorage.getItem('karpagam_wishes_count')) || 128;
    wishCounter.textContent = count;

    congratsBtn.addEventListener('click', (e) => {
        count++;
        wishCounter.textContent = count;
        localStorage.setItem('karpagam_wishes_count', count);
        
        // Button trigger coordinates
        const rect = congratsBtn.getBoundingClientRect();
        const clickX = rect.left + rect.width / 2;
        const clickY = rect.top + rect.height / 2;
        
        // Custom interactive explosions!
        triggerBurst(clickX, clickY, 50, true);
        
        // Add press animation class
        congratsBtn.classList.add('btn-clicked');
        setTimeout(() => {
            congratsBtn.classList.remove('btn-clicked');
        }, 150);

        // Sound effect (Synthesized web audio API so no external assets are required)
        playSuccessChime();
    });

    // Web Audio API Synthesized Chime (Premium sound feedback)
    function playSuccessChime() {
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (!AudioContext) return;
            const ctx = new AudioContext();
            
            // Chime note frequencies (Arpeggio in C Major / Pentatonic for success)
            const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
            const now = ctx.currentTime;
            
            notes.forEach((freq, idx) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(freq, now + idx * 0.08);
                
                gain.gain.setValueAtTime(0.08, now + idx * 0.08);
                gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.08 + 0.4);
                
                osc.connect(gain);
                gain.connect(ctx.destination);
                
                osc.start(now + idx * 0.08);
                osc.stop(now + idx * 0.08 + 0.55);
            });
        } catch (e) {
            // Ignore sound errors if blocked by browser policy
        }
    }

    // --- Scroll Reveal Logic for Values Section ---
    const revealElements = document.querySelectorAll('.animate-scroll-reveal');

    function checkReveal() {
        const triggerBottom = window.innerHeight * 0.85;
        
        revealElements.forEach(el => {
            const top = el.getBoundingClientRect().top;
            if (top < triggerBottom) {
                el.classList.add('active');
            }
        });
    }

    window.addEventListener('scroll', checkReveal);
    checkReveal(); // initial check

    // --- Main Animation Loop ---
    function animate() {
        // Clear canvases
        bokehCtx.clearRect(0, 0, width, height);
        confettiCtx.clearRect(0, 0, width, height);
        
        // Render Bokeh background
        bokehParticles.forEach(p => {
            p.update();
            p.draw();
        });
        
        // Render Active Celebration Confetti
        for (let i = activeConfetti.length - 1; i >= 0; i--) {
            const p = activeConfetti[i];
            p.update();
            p.draw();
            
            // Remove faded out particles
            if (p.opacity <= 0 || p.y > height + 20) {
                activeConfetti.splice(i, 1);
            }
        }
        
        requestAnimationFrame(animate);
    }
    
    animate();
});

AuraUI.ensureAmbientBackground();

        const quotes = [
            '"The secret of your future is hidden in your daily routine."',
            '"Small, mindful choices today build the luminous life you seek tomorrow."',
            '"Clarity begins with a single calm breath and one clear intention."',
            '"Your energy is your rarest currency—invest it in what truly elevates you."'
        ];
        let quoteIdx = 0;

        function initWelcomeHeader() {
            const state = AuraStore.getState();
            const greeting = AuraStore.getGreeting();
            const hour = new Date().getHours();
            const icon = hour < 12 ? '☀️' : hour < 18 ? '🌤️' : '🌙';
            document.getElementById('welcome-greeting').textContent = `${greeting}, ${state.profile.name} ${icon}`;
        }

        function updateDateTime() {
            const now = new Date();
            const options = { weekday: 'long', month: 'long', day: 'numeric' };
            const dateStr = now.toLocaleDateString('en-US', options);
            const timeStr = now.toLocaleTimeString('en-US', { 
                hour: 'numeric', 
                minute: '2-digit', 
                hour12: true 
            });
            
            document.getElementById('current-datetime').textContent = `${dateStr} • ${timeStr}`;
        }

        initWelcomeHeader();
        updateDateTime();
        setInterval(updateDateTime, 60000);

        const quoteCard = document.getElementById('welcome-quote-card');
        const quoteEl = document.getElementById('welcome-quote');
        quoteCard.addEventListener('click', () => {
            quoteIdx = (quoteIdx + 1) % quotes.length;
            quoteEl.style.opacity = '0';
            setTimeout(() => {
                quoteEl.textContent = quotes[quoteIdx];
                quoteEl.style.opacity = '1';
            }, 150);
        });

        // Subtle parallax effect on quote card
        document.addEventListener('mousemove', (e) => {
            if (quoteCard) {
                const xAxis = (window.innerWidth / 2 - e.pageX) / 40;
                const yAxis = (window.innerHeight / 2 - e.pageY) / 40;
                quoteCard.style.transform = `rotateY(${xAxis}deg) rotateX(${yAxis}deg)`;
            }
        });

        // Handle active state & navigation for Start My Day
        const startBtn = document.getElementById('start-day-btn');
        startBtn.addEventListener('mousedown', () => {
            startBtn.style.backdropFilter = 'blur(40px)';
            startBtn.style.backgroundColor = 'rgba(255, 255, 255, 0.2)';
        });
        startBtn.addEventListener('mouseup', () => {
            startBtn.style.backdropFilter = 'blur(15px)';
            startBtn.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
        });
        startBtn.addEventListener('click', () => {
            window.location.href = 'mood_check.html';
        });

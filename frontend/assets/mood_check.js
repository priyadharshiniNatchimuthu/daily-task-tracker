AuraUI.ensureAmbientBackground();
        AuraUI.initAvatars();
        AuraUI.bindNotificationBell();

        let selectedMoodKey = null;

        (function initMoodPage() {
            const state = AuraStore.getState();
            document.getElementById('mood-greeting').textContent = `${AuraStore.getGreeting()}, ${state.profile.name}`;
            document.getElementById('streak-days-text').textContent = `${state.profile.streakDays} Days Mindful`;

            const pct = AuraStore.getDailyProgress();
            const circumference = 176;
            document.getElementById('streak-ring-pct').textContent = `${pct}%`;
            document.getElementById('streak-ring-circle').setAttribute('stroke-dashoffset', String(circumference - (pct / 100) * circumference));

            // Pre-select current mood softly if user came from dashboard
            if (state.mood.current) {
                const existingBtn = document.querySelector(`[data-mood-key="${state.mood.current}"]`);
                const meta = AuraStore.MOOD_CATALOG[state.mood.current];
                if (existingBtn && meta) {
                    selectMood(existingBtn, meta.affirmation, meta.key, true);
                }
            }
        })();

        function selectMood(element, message, moodType, silent) {
            selectedMoodKey = moodType;
            AuraStore.setPendingMood(moodType);

            document.querySelectorAll('.mood-card').forEach(card => {
                card.classList.remove('mood-selected');
            });
            element.classList.add('mood-selected');

            const affirmationContainer = document.getElementById('affirmation');
            const affirmationText = document.getElementById('affirmation-text');
            affirmationText.textContent = message;
            affirmationContainer.classList.add('show');

            if (!silent) {
                affirmationContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                if ("vibrate" in navigator) {
                    navigator.vibrate(10);
                }
            }
        }

        document.getElementById('log-entry-btn').addEventListener('click', () => {
            const mood = selectedMoodKey || 'Happy';
            AuraStore.setPendingMood(mood);
            window.location.href = `mood_motivation.html?mood=${encodeURIComponent(mood)}`;
        });

        document.getElementById('quick-save-mood-btn').addEventListener('click', () => {
            const mood = selectedMoodKey || 'Happy';
            const meta = AuraStore.MOOD_CATALOG[mood] || AuraStore.MOOD_CATALOG.Happy;
            AuraStore.logMood(mood, meta.quotes[0], meta.tip);
            AuraUI.showToast(`Logged ${meta.badge}`, 'auto_awesome');
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 450);
        });

AuraUI.ensureAmbientBackground();
        AuraUI.initAvatars();
        AuraUI.bindNotificationBell();

        const CATEGORY_ICONS = {
            'High Priority': 'code',
            'Study': 'menu_book',
            'Health': 'self_improvement',
            'Personal': 'palette',
            'Routine': 'spa'
        };

        function renderDashboard() {
            const state = AuraStore.getState();
            const progress = AuraStore.getDailyProgress();

            // Greeting & Streak
            document.getElementById('dash-greeting-sub').textContent = `You're doing great, ${state.profile.name}!`;
            document.getElementById('dash-streak').textContent = `${state.profile.streakDays} Days`;

            // Progress Ring
            const circumference = 552.92;
            const offset = circumference - (progress / 100) * circumference;
            document.getElementById('dash-progress-circle').setAttribute('stroke-dashoffset', offset.toFixed(2));
            document.getElementById('dash-progress-pct').textContent = `${progress}%`;

            // Hydration
            document.getElementById('dash-water-val').textContent = `${state.wellness.hydrationL}L`;
            document.getElementById('dash-water-target').textContent = `Target: ${state.profile.hydrationTargetL}L`;

            // Sleep
            document.getElementById('dash-sleep-val').textContent = AuraStore.formatSleep(state.wellness.sleepMinutes);
            document.getElementById('dash-sleep-target').textContent = `Target: ${state.profile.sleepTargetHours}h`;

            // Mood
            const moodMeta = AuraStore.MOOD_CATALOG[state.mood.current] || AuraStore.MOOD_CATALOG.Happy;
            document.getElementById('dash-mood-val').textContent = moodMeta.label;
            document.getElementById('dash-mood-emoji').textContent = moodMeta.emoji;

            // Today's Tasks
            const todayTasks = AuraStore.getTodayTasks();
            const pendingTasks = todayTasks.filter(t => !t.completed);
            document.getElementById('dash-pending-count').textContent = String(pendingTasks.length).padStart(2, '0');
            document.getElementById('dash-next-time').textContent = pendingTasks.length > 0
                ? `Next: ${AuraStore.formatTimeShort(pendingTasks[0].startTime)}`
                : 'All Done!';

            // Timeline list (show upcoming first, then up to 4 items)
            const orderedForDash = [
                ...pendingTasks,
                ...todayTasks.filter(t => t.completed)
            ].slice(0, 4);

            const listEl = document.getElementById('dash-schedule-list');
            if (orderedForDash.length === 0) {
                listEl.innerHTML = `
                    <div class="text-center py-6 text-on-surface-variant">
                        <p class="text-body-md mb-3">No tasks scheduled for today yet.</p>
                        <a href="schedule_new_task.html" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary text-on-primary text-label-md font-semibold">Add First Task</a>
                    </div>
                `;
            } else {
                const lineHtml = '<div class="absolute left-[19px] top-2 bottom-2 w-0.5 bg-gradient-to-b from-primary via-primary-container/30 to-transparent"></div>';
                const itemsHtml = orderedForDash.map((task, idx) => {
                    const isFirstPending = !task.completed && idx === 0;
                    const icon = CATEGORY_ICONS[task.category] || 'task_alt';
                    const timeRange = `${AuraStore.formatTime12h(task.startTime)} - ${AuraStore.formatTime12h(task.endTime)}`;
                    return `
                        <div class="flex gap-4 relative group">
                            <button type="button" data-toggle-task="${task.id}" aria-label="Toggle task completion" class="z-10 w-10 h-10 rounded-full glass-card flex items-center justify-center shrink-0 cursor-pointer transition-all active:scale-90 ${task.completed ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300' : isFirstPending ? 'bg-primary/20 border-primary/50 text-primary' : 'text-on-surface-variant hover:border-primary/40'}">
                                <span class="material-symbols-outlined text-[20px]">${task.completed ? 'check' : icon}</span>
                            </button>
                            <div class="flex-1 pb-2 ${idx < orderedForDash.length - 1 ? 'border-b border-white/10' : ''}">
                                <div class="flex justify-between items-start gap-2">
                                    <h3 class="text-body-lg font-bold ${task.completed ? 'line-through text-on-surface-variant/60' : isFirstPending ? 'text-primary' : 'text-on-surface'}">${AuraUI.escapeHtml(task.title)}</h3>
                                    ${task.completed
                            ? '<span class="text-label-sm font-label-sm px-2 py-0.5 bg-emerald-500/15 rounded-full text-emerald-300 border border-emerald-400/20">Done</span>'
                            : isFirstPending
                                ? '<span class="text-label-sm font-label-sm px-2 py-0.5 bg-primary/10 rounded-full text-primary border border-primary/20">Up Next</span>'
                                : `<span class="text-label-sm font-label-sm px-2 py-0.5 bg-white/5 rounded-full text-on-surface-variant">${AuraUI.escapeHtml(task.category)}</span>`
                        }
                                </div>
                                ${task.note ? `<p class="text-body-md font-body-md text-on-surface-variant ${task.completed ? 'opacity-50' : ''}">${AuraUI.escapeHtml(task.note)}</p>` : ''}
                                <div class="flex items-center gap-2 mt-2">
                                    <span class="material-symbols-outlined text-[16px] text-on-surface-variant">schedule</span>
                                    <span class="text-label-sm font-label-sm text-on-surface-variant">${timeRange}</span>
                                </div>
                            </div>
                        </div>
                    `;
                }).join('');
                listEl.innerHTML = lineHtml + itemsHtml;

                listEl.querySelectorAll('[data-toggle-task]').forEach(btn => {
                    btn.addEventListener('click', () => {
                        const updated = AuraStore.toggleTask(btn.dataset.toggleTask);
                        if (updated) {
                            AuraUI.showToast(updated.completed ? `Completed "${updated.title}"` : `Reopened "${updated.title}"`, updated.completed ? 'check_circle' : 'replay');
                            renderDashboard();
                        }
                    });
                });
            }

            // Quote
            const q = state.mood.quote || 'The energy of the mind is the essence of life.';
            document.getElementById('dash-quote-text').textContent = q.startsWith('"') ? q : `"${q}"`;
            document.getElementById('dash-quote-author').textContent = `— ${state.mood.quoteAuthor || 'Aristotle'}`;
        }

        function openHydrationModal() {
            const existing = document.getElementById('aura-water-modal');
            if (existing) existing.remove();
            const modal = document.createElement('div');
            modal.id = 'aura-water-modal';
            modal.className = 'fixed inset-0 z-[80] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4';

            function draw() {
                const state = AuraStore.getState();
                const pct = Math.min(100, Math.round((state.wellness.hydrationL / state.profile.hydrationTargetL) * 100));
                modal.innerHTML = `
                    <div class="aura-modal-enter w-full max-w-sm rounded-lg bg-surface-container/95 backdrop-blur-[40px] border border-blue-400/30 p-6 shadow-2xl">
                        <div class="flex items-center justify-between mb-4">
                            <div class="flex items-center gap-2 text-blue-400">
                                <span class="material-symbols-outlined">water_drop</span>
                                <h3 class="text-headline-md font-headline-md text-on-surface">Hydration Log</h3>
                            </div>
                            <button id="close-water" class="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                                <span class="material-symbols-outlined text-[18px]">close</span>
                            </button>
                        </div>
                        <div class="text-center my-4">
                            <p class="text-display font-display text-white">${state.wellness.hydrationL}L</p>
                            <p class="text-label-md text-on-surface-variant">${pct}% of ${state.profile.hydrationTargetL}L daily target</p>
                            <div class="w-full h-2.5 bg-white/10 rounded-full mt-3 overflow-hidden">
                                <div class="h-full bg-gradient-to-r from-blue-400 to-primary rounded-full transition-all duration-300" style="width:${pct}%"></div>
                            </div>
                        </div>
                        <div class="grid grid-cols-3 gap-2.5 mt-5">
                            <button data-delta="-0.25" class="py-2.5 rounded-full bg-white/10 hover:bg-white/20 text-label-md font-semibold">-250ml</button>
                            <button data-delta="0.25" class="py-2.5 rounded-full bg-blue-500/25 border border-blue-400/40 text-blue-200 hover:bg-blue-500/35 text-label-md font-semibold">+250ml</button>
                            <button data-delta="0.5" class="py-2.5 rounded-full bg-primary text-on-primary hover:brightness-110 text-label-md font-semibold">+500ml</button>
                        </div>
                    </div>
                `;
                modal.querySelector('#close-water').addEventListener('click', () => modal.remove());
                modal.querySelectorAll('[data-delta]').forEach(b => {
                    b.addEventListener('click', () => {
                        AuraStore.logWater(parseFloat(b.dataset.delta));
                        renderDashboard();
                        draw();
                    });
                });
            }

            modal.addEventListener('click', (e) => { if (e.target === modal) modal.remove(); });
            document.body.appendChild(modal);
            draw();
        }

        function openSleepModal() {
            const existing = document.getElementById('aura-sleep-modal');
            if (existing) existing.remove();
            const modal = document.createElement('div');
            modal.id = 'aura-sleep-modal';
            modal.className = 'fixed inset-0 z-[80] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4';

            function draw() {
                const state = AuraStore.getState();
                modal.innerHTML = `
                    <div class="aura-modal-enter w-full max-w-sm rounded-lg bg-surface-container/95 backdrop-blur-[40px] border border-indigo-400/30 p-6 shadow-2xl">
                        <div class="flex items-center justify-between mb-4">
                            <div class="flex items-center gap-2 text-indigo-400">
                                <span class="material-symbols-outlined">dark_mode</span>
                                <h3 class="text-headline-md font-headline-md text-on-surface">Sleep Log</h3>
                            </div>
                            <button id="close-sleep" class="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                                <span class="material-symbols-outlined text-[18px]">close</span>
                            </button>
                        </div>
                        <div class="text-center my-4">
                            <p class="text-display font-display text-white">${AuraStore.formatSleep(state.wellness.sleepMinutes)}</p>
                            <p class="text-label-md text-on-surface-variant">Target: ${state.profile.sleepTargetHours}h</p>
                        </div>
                        <div class="grid grid-cols-2 gap-3 mt-5">
                            <button data-mins="-30" class="py-2.5 rounded-full bg-white/10 hover:bg-white/20 text-label-md font-semibold">-30 mins</button>
                            <button data-mins="30" class="py-2.5 rounded-full bg-indigo-500/30 border border-indigo-400/40 text-indigo-200 hover:bg-indigo-500/40 text-label-md font-semibold">+30 mins</button>
                        </div>
                        <button id="save-sleep-done" class="w-full mt-3 py-3 rounded-full bg-primary text-on-primary font-label-md font-bold">Done</button>
                    </div>
                `;
                modal.querySelector('#close-sleep').addEventListener('click', () => modal.remove());
                modal.querySelector('#save-sleep-done').addEventListener('click', () => {
                    AuraUI.showToast('Sleep log updated', 'dark_mode');
                    modal.remove();
                });
                modal.querySelectorAll('[data-mins]').forEach(b => {
                    b.addEventListener('click', () => {
                        const curr = AuraStore.getState().wellness.sleepMinutes;
                        AuraStore.setSleep(curr + parseInt(b.dataset.mins, 10));
                        renderDashboard();
                        draw();
                    });
                });
            }

            modal.addEventListener('click', (e) => { if (e.target === modal) modal.remove(); });
            document.body.appendChild(modal);
            draw();
        }

        document.getElementById('card-hydration').addEventListener('click', openHydrationModal);
        document.getElementById('card-sleep').addEventListener('click', openSleepModal);
        document.getElementById('dash-ai-fab').addEventListener('click', () => AuraUI.openAssistantModal(renderDashboard));

        renderDashboard();
        if (window.location.hash === '#hydrate') {
            openHydrationModal();
        }

        // Simple micro-interactions
        document.querySelectorAll('.glass-card').forEach(card => {
            card.addEventListener('touchstart', () => {
                card.style.transform = 'scale(0.98)';
                card.style.filter = 'brightness(1.2)';
            });
            card.addEventListener('touchend', () => {
                card.style.transform = 'scale(1)';
                card.style.filter = 'brightness(1)';
            });
        });

AuraUI.ensureAmbientBackground();
        AuraUI.initAvatars();
        AuraUI.bindNotificationBell();

        const CATEGORY_STYLE = {
            'High Priority': {
                border: 'border-l-error',
                badge: 'text-error bg-error-container/25',
                dot: 'bg-error'
            },
            'Study': {
                border: 'border-l-primary',
                badge: 'text-primary bg-primary-container/20',
                dot: 'bg-primary'
            },
            'Health': {
                border: 'border-l-tertiary',
                badge: 'text-tertiary bg-tertiary-container/20',
                dot: 'bg-tertiary'
            },
            'Personal': {
                border: 'border-l-secondary',
                badge: 'text-secondary bg-secondary-container/20',
                dot: 'bg-secondary'
            },
            'Routine': {
                border: 'border-l-secondary',
                badge: 'text-secondary bg-secondary-container/20',
                dot: 'bg-secondary'
            }
        };

        const params = new URLSearchParams(window.location.search);
        let selectedDateId = (params.get('date') && /^\d{4}-\d{2}-\d{2}$/.test(params.get('date')))
            ? params.get('date')
            : AuraStore.getTodayDateId();

        let draggedTaskId = null;

        function setSelectedDate(dateId) {
            selectedDateId = dateId;
            const url = new URL(window.location.href);
            url.searchParams.set('date', selectedDateId);
            window.history.replaceState({}, '', url.toString());
            renderDatePicker();
            renderTasks();
        }

        function renderDatePicker() {
            const container = document.getElementById('planner-date-picker');
            const monthDays = AuraStore.getMonthDays(selectedDateId);
            const todayId = AuraStore.getTodayDateId();
            const counts = AuraStore.getTaskCountMap();

            document.getElementById('planner-month-year').textContent = AuraStore.formatMonthYear(selectedDateId, true);

            container.innerHTML = monthDays.map(day => {
                const isActive = day.id === selectedDateId;
                const isToday = day.id === todayId;
                const count = counts[day.id] || 0;
                return `
                    <button type="button" data-date-id="${day.id}" class="flex flex-col items-center justify-center min-w-[60px] h-20 rounded-lg transition-all active:scale-95 cursor-pointer shrink-0 ${isActive ? 'date-chip-active shimmer font-bold' : isToday ? 'glass-card border border-primary/50 text-primary' : 'glass-card opacity-75 hover:opacity-100'}">
                        <span class="text-label-sm font-label-sm ${isActive ? '' : 'opacity-70'}">${day.short}</span>
                        <span class="text-headline-md font-headline-md leading-tight">${day.num}</span>
                        ${count > 0 ? `<span class="w-1.5 h-1.5 rounded-full mt-0.5 ${isActive ? 'bg-on-primary-container' : 'bg-primary'}"></span>` : ''}
                    </button>
                `;
            }).join('');

            container.querySelectorAll('[data-date-id]').forEach(btn => {
                btn.addEventListener('click', () => setSelectedDate(btn.dataset.dateId));
            });

            const activeBtn = container.querySelector(`[data-date-id="${selectedDateId}"]`);
            if (activeBtn) {
                requestAnimationFrame(() => {
                    activeBtn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
                });
            }
        }

        const plannerScrollBox = document.getElementById('planner-date-picker').parentElement;
        document.getElementById('planner-days-left').addEventListener('click', () => {
            plannerScrollBox.scrollBy({ left: -240, behavior: 'smooth' });
        });
        document.getElementById('planner-days-right').addEventListener('click', () => {
            plannerScrollBox.scrollBy({ left: 240, behavior: 'smooth' });
        });

        document.getElementById('planner-calendar-btn').addEventListener('click', () => {
            AuraUI.openCalendarModal({
                selectedDateId,
                onSelect: (newDateId) => setSelectedDate(newDateId)
            });
        });

        document.getElementById('planner-today-btn').addEventListener('click', () => {
            setSelectedDate(AuraStore.getTodayDateId());
        });

        document.getElementById('planner-prev-week').addEventListener('click', () => {
            setSelectedDate(AuraStore.addDaysToDateId(selectedDateId, -7));
        });

        document.getElementById('planner-next-week').addEventListener('click', () => {
            setSelectedDate(AuraStore.addDaysToDateId(selectedDateId, 7));
        });

        function renderTasks() {
            const parsed = AuraStore.parseDateId(selectedDateId);
            const fullDayName = AuraStore.FULL_DAYS[parsed.getDay()];
            const tasks = AuraStore.getTasksForDate(selectedDateId);
            const completedCount = tasks.filter(t => t.completed).length;

            document.getElementById('planner-day-title').textContent = AuraStore.formatDateDisplay(selectedDateId);
            document.getElementById('planner-day-stats').textContent = tasks.length === 0
                ? 'Open day • Tap + to schedule'
                : `${completedCount} of ${tasks.length} completed • Drag to reorder`;

            document.getElementById('planner-quick-add').href = `schedule_new_task.html?date=${encodeURIComponent(selectedDateId)}`;

            const list = document.getElementById('planner-tasks-list');
            if (tasks.length === 0) {
                list.innerHTML = `
                    <div class="glass-card inner-glow-top rounded-lg p-8 text-center flex flex-col items-center gap-3">
                        <span class="material-symbols-outlined text-4xl text-primary/70">event_available</span>
                        <h3 class="text-body-lg font-bold text-on-surface">Nothing scheduled for ${fullDayName}</h3>
                        <p class="text-label-md text-on-surface-variant">Tap below to plan your focus blocks, study sessions, or wellness breaks.</p>
                        <a href="schedule_new_task.html?date=${encodeURIComponent(selectedDateId)}" class="mt-2 px-5 py-2.5 rounded-full bg-primary text-on-primary font-label-md font-semibold hover:brightness-110 transition">Schedule a Task</a>
                    </div>
                `;
                return;
            }

            list.innerHTML = tasks.map(task => {
                const style = CATEGORY_STYLE[task.category] || CATEGORY_STYLE.Personal;
                return `
                    <div draggable="true" data-task-id="${task.id}" class="planner-task-card glass-card inner-glow-top rounded-lg p-4 flex flex-col gap-2.5 transition-all drag-handle relative border-l-4 ${style.border} ${task.completed ? 'opacity-65' : ''}">
                        <div class="flex justify-between items-center gap-2">
                            <div class="flex items-center gap-2 flex-wrap">
                                <span class="text-label-sm font-label-sm ${style.badge} px-2.5 py-0.5 rounded-full">${AuraUI.escapeHtml(task.category)}</span>
                                ${task.reminder ? '<span class="material-symbols-outlined text-[15px] text-primary/80" title="Reminder active">notifications_active</span>' : ''}
                            </div>
                            <div class="flex items-center gap-1">
                                <button type="button" data-toggle-id="${task.id}" aria-label="Toggle completed" class="w-7 h-7 rounded-full flex items-center justify-center transition-colors ${task.completed ? 'bg-emerald-500/25 text-emerald-300' : 'bg-white/10 text-on-surface-variant hover:text-primary'}">
                                    <span class="material-symbols-outlined text-[17px]">${task.completed ? 'check_circle' : 'radio_button_unchecked'}</span>
                                </button>
                                <a href="schedule_new_task.html?edit=${encodeURIComponent(task.id)}" aria-label="Edit task" class="w-7 h-7 rounded-full bg-white/5 hover:bg-white/15 flex items-center justify-center text-on-surface-variant hover:text-on-surface transition-colors">
                                    <span class="material-symbols-outlined text-[16px]">edit</span>
                                </a>
                                <button type="button" data-delete-id="${task.id}" aria-label="Delete task" class="w-7 h-7 rounded-full bg-white/5 hover:bg-error-container/40 flex items-center justify-center text-on-surface-variant hover:text-error transition-colors">
                                    <span class="material-symbols-outlined text-[16px]">delete</span>
                                </button>
                                <span class="material-symbols-outlined text-on-surface-variant/60 text-[18px] ml-0.5" title="Drag to reorder">drag_indicator</span>
                            </div>
                        </div>
                        <div>
                            <h3 class="text-body-lg font-bold ${task.completed ? 'line-through text-on-surface-variant' : 'text-on-surface'}">${AuraUI.escapeHtml(task.title)}</h3>
                            ${task.note ? `<p class="text-body-md opacity-75 mt-0.5">${AuraUI.escapeHtml(task.note)}</p>` : ''}
                        </div>
                        <div class="flex items-center justify-between pt-1">
                            <p class="text-label-sm font-label-sm opacity-70 flex items-center gap-1.5">
                                <span class="material-symbols-outlined text-[15px]">schedule</span>
                                <span>${AuraStore.formatTime12h(task.startTime)} - ${AuraStore.formatTime12h(task.endTime)}</span>
                            </p>
                            <span class="w-2 h-2 rounded-full ${style.dot}"></span>
                        </div>
                    </div>
                `;
            }).join('');

            // Bind actions
            list.querySelectorAll('[data-toggle-id]').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const updated = AuraStore.toggleTask(btn.dataset.toggleId);
                    if (updated) {
                        AuraUI.showToast(updated.completed ? `Completed "${updated.title}"` : `Reopened "${updated.title}"`, updated.completed ? 'check_circle' : 'replay');
                        renderTasks();
                    }
                });
            });

            list.querySelectorAll('[data-delete-id]').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    AuraStore.deleteTask(btn.dataset.deleteId);
                    AuraUI.showToast('Task removed from schedule', 'delete');
                    renderDatePicker();
                    renderTasks();
                });
            });

            // HTML5 Drag and Drop reordering
            const cards = list.querySelectorAll('.planner-task-card');
            cards.forEach(card => {
                card.addEventListener('dragstart', (e) => {
                    draggedTaskId = card.dataset.taskId;
                    card.classList.add('opacity-50', 'scale-[0.98]');
                    e.dataTransfer.effectAllowed = 'move';
                });
                card.addEventListener('dragend', () => {
                    card.classList.remove('opacity-50', 'scale-[0.98]');
                    list.querySelectorAll('.planner-task-card').forEach(c => c.classList.remove('ring-2', 'ring-primary'));
                });
                card.addEventListener('dragover', (e) => {
                    e.preventDefault();
                    if (card.dataset.taskId !== draggedTaskId) {
                        card.classList.add('ring-2', 'ring-primary');
                    }
                });
                card.addEventListener('dragleave', () => {
                    card.classList.remove('ring-2', 'ring-primary');
                });
                card.addEventListener('drop', (e) => {
                    e.preventDefault();
                    card.classList.remove('ring-2', 'ring-primary');
                    const targetId = card.dataset.taskId;
                    if (!draggedTaskId || draggedTaskId === targetId) return;
                    const currentOrder = Array.from(list.querySelectorAll('.planner-task-card')).map(c => c.dataset.taskId);
                    const fromIdx = currentOrder.indexOf(draggedTaskId);
                    const toIdx = currentOrder.indexOf(targetId);
                    if (fromIdx === -1 || toIdx === -1) return;
                    currentOrder.splice(fromIdx, 1);
                    currentOrder.splice(toIdx, 0, draggedTaskId);
                    AuraStore.reorderTasks(selectedDateId, currentOrder);
                    AuraUI.showToast('Schedule order updated', 'swap_vert');
                    renderTasks();
                });
            });
        }

        document.getElementById('planner-fab-add').addEventListener('click', () => {
            window.location.href = `schedule_new_task.html?date=${encodeURIComponent(selectedDateId)}`;
        });

        renderDatePicker();
        renderTasks();

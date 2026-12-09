AuraUI.ensureAmbientBackground();
    AuraUI.initAvatars();
    AuraUI.bindNotificationBell();

    const nameEl = document.getElementById('setting-name');
    const waterEl = document.getElementById('setting-water-target');
    const sleepEl = document.getElementById('setting-sleep-target');
    const remindersEl = document.getElementById('pref-reminders');
    const checkinEl = document.getElementById('pref-checkin');

    function populateSettings() {
      const state = AuraStore.getState();
      nameEl.value = state.profile.name || 'Priya';
      waterEl.value = state.profile.hydrationTargetL || 2;
      sleepEl.value = state.profile.sleepTargetHours || 8;
      remindersEl.checked = Boolean(state.profile.remindersEnabled);
      checkinEl.checked = Boolean(state.profile.dailyCheckinReminder);
    }

    populateSettings();

    document.getElementById('save-settings-btn').addEventListener('click', () => {
      const name = nameEl.value.trim() || 'Priya';
      const waterTarget = Math.max(0.5, Math.min(6, parseFloat(waterEl.value) || 2));
      const sleepTarget = Math.max(4, Math.min(12, parseFloat(sleepEl.value) || 8));
      AuraStore.updateProfile({
        name,
        hydrationTargetL: waterTarget,
        sleepTargetHours: sleepTarget
      });
      AuraUI.showToast('Profile & targets saved');
    });

    remindersEl.addEventListener('change', () => {
      AuraStore.updateProfile({ remindersEnabled: remindersEl.checked });
      AuraUI.showToast(remindersEl.checked ? 'Reminders enabled' : 'Reminders paused');
    });

    checkinEl.addEventListener('change', () => {
      AuraStore.updateProfile({ dailyCheckinReminder: checkinEl.checked });
      AuraUI.showToast('Preference updated');
    });

    let resetArmed = false;
    const resetBtn = document.getElementById('reset-demo-btn');
    resetBtn.addEventListener('click', () => {
      if (!resetArmed) {
        resetArmed = true;
        resetBtn.querySelector('span').textContent = 'Tap again to confirm reset';
        setTimeout(() => {
          resetArmed = false;
          resetBtn.querySelector('span').textContent = 'Reset Demo Data';
        }, 3000);
        return;
      }
      AuraStore.resetDemo();
      populateSettings();
      resetArmed = false;
      resetBtn.querySelector('span').textContent = 'Reset Demo Data';
      AuraUI.showToast('Demo data restored', 'restart_alt');
    });

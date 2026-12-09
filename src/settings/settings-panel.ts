import { getSettings, updateSettings } from '../carnival';

/**
 * The carnival's settings, in a modal dialog the header's Settings button
 * opens on every page, the midway and the booths alike.
 *
 * Keys pressed inside the panel stay inside it, so ticking a box never walks
 * the player or throws a ring. Escape closes it, like Done. Closing hands
 * keyboard focus back to the page, so the midway or booth keys work straight
 * away and a round carries on where it was.
 */
export function mountSettings(button: HTMLButtonElement) {
  const dialog = document.createElement('dialog');
  dialog.className = 'settings';
  dialog.setAttribute('aria-labelledby', 'settings-title');
  dialog.innerHTML = `
    <form method="dialog">
      <h2 id="settings-title">Settings</h2>
      <label class="setting">
        <input type="checkbox" name="soundEffects" />
        <span>Sound effects</span>
      </label>
      <p class="setting-help">Plays a chime on a hit and a fanfare when a round ends. Saved in this browser.</p>
      <button class="play" value="done">Done</button>
    </form>`;
  document.body.append(dialog);

  const sound = dialog.querySelector<HTMLInputElement>('[name="soundEffects"]')!;
  sound.addEventListener('change', () => updateSettings({ soundEffects: sound.checked }));

  // Key releases still get out, so a key held down when the panel opened lets go.
  dialog.addEventListener('keydown', (event) => event.stopPropagation());
  dialog.addEventListener('close', () => button.blur());

  // Opening from the keyboard shouldn't also throw or walk in the page behind.
  button.addEventListener('keydown', (event) => {
    if (event.key === ' ' || event.key === 'Enter') event.stopPropagation();
  });
  button.addEventListener('click', () => {
    sound.checked = getSettings().soundEffects;
    dialog.showModal();
    sound.focus();
  });
}

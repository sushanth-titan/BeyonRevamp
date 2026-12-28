const privacyPurposes = [
  { id:'marketing', title:'Marketing & Promotions', description:'Send me news about products, services, offers and special occasion promotions from Titan and its businesses, using the channels I select.' },
  { id:'rewards', title:'Titan Encircle Rewards Program', description:'Send me updates about my Encircle points, rewards and member offers.' },
  { id:'recommendations', title:'Personalised Recommendations', description:'Use my browsing, wishlist, purchase history and preferences to personalise recommendations and offers.', channels:false },
  { id:'birthday', title:'Birthday & Anniversary', description:'Use my birthday and anniversary dates to send me wishes and occasion offers.' },
  { id:'feedback', title:'Feedback & Surveys', description:'Contact me for feedback and surveys about my shopping experience.' }
];
const privacyChannels = ['Email', 'WhatsApp', 'Call', 'Text Message'];
const privacyPanel = document.createElement('section');
privacyPanel.className = 'privacy-panel';
privacyPanel.id = 'privacyPanel';
privacyPanel.innerHTML = `
  <header class="privacy-header">
    <h2 id="privacyHeading" tabindex="-1">Your Privacy Preferences</h2>
    <p>Choose how you would like to hear from us!</p>
  </header>
  <div class="privacy-content">
    <label class="privacy-select-all"><input type="checkbox" id="privacySelectAll" />
      <span><strong>Select all</strong><small>All purposes below, on Email, WhatsApp, Call and Text Message. Untick any you do not want.</small></span>
    </label>
    ${privacyPurposes.map(purpose => `
      <fieldset class="privacy-purpose" data-purpose="${purpose.id}">
        <legend><label class="privacy-purpose-title" for="privacy-${purpose.id}">${purpose.title}
          <input class="privacy-switch" type="checkbox" role="switch" id="privacy-${purpose.id}" aria-describedby="privacy-${purpose.id}-description" />
        </label></legend>
        <p id="privacy-${purpose.id}-description">${purpose.description}</p>
        ${purpose.channels === false ? '' : `<div class="privacy-channels">${privacyChannels.map(channel => `<label><input type="checkbox" data-channel="${channel}" aria-label="${purpose.title}: ${channel}" />${channel}</label>`).join('')}</div>`}
      </fieldset>`).join('')}
  </div>
  <footer class="privacy-actions">
    <button type="button" onclick="finishPrivacyPreferences(false)">Not now</button>
    <button type="button" class="privacy-apply" onclick="finishPrivacyPreferences(true)">Apply</button>
  </footer>`;
document.getElementById('glassCard').append(privacyPanel);

function syncPrivacySelectAll() {
  const inputs = [...privacyPanel.querySelectorAll('.privacy-purpose input')];
  const selected = inputs.filter(input => input.checked).length;
  const selectAll = document.getElementById('privacySelectAll');
  selectAll.checked = selected === inputs.length;
  selectAll.indeterminate = selected > 0 && selected < inputs.length;
}
privacyPanel.addEventListener('change', event => {
  const input = event.target;
  if (input.id === 'privacySelectAll') {
    privacyPanel.querySelectorAll('.privacy-purpose input').forEach(control => control.checked = input.checked);
  } else {
    const purpose = input.closest('.privacy-purpose');
    if (input.classList.contains('privacy-switch')) {
      purpose.querySelectorAll('[data-channel]').forEach(channel => channel.checked = input.checked);
    } else {
      purpose.querySelector('.privacy-switch').checked = [...purpose.querySelectorAll('[data-channel]')].some(channel => channel.checked);
    }
  }
  syncPrivacySelectAll();
});
function showPrivacyPreferences() {
  clearInterval(timerId);
  const card = document.getElementById('glassCard');
  card.classList.add('privacy-mode');
  document.getElementById('overlay').setAttribute('aria-labelledby', 'privacyHeading');
  document.getElementById('privacyHeading').focus();
}
function resetPrivacyPreferences() {
  document.getElementById('glassCard').classList.remove('privacy-mode');
  document.getElementById('overlay').removeAttribute('aria-labelledby');
  privacyPanel.querySelectorAll('input').forEach(input => { input.checked = false; input.indeterminate = false; });
}
function finishPrivacyPreferences(apply) {
  if (apply) {
    const preferences = Object.fromEntries(privacyPurposes.map(purpose => {
      const section = privacyPanel.querySelector(`[data-purpose="${purpose.id}"]`);
      return [purpose.id, {
        enabled:section.querySelector('.privacy-switch').checked,
        channels:[...section.querySelectorAll('[data-channel]:checked')].map(input => input.dataset.channel)
      }];
    }));
    document.getElementById('overlay').dispatchEvent(new CustomEvent('privacy-preferences-applied', { bubbles:true, detail:preferences }));
  }
  resetPrivacyPreferences();
  if (typeof loginSuccess === 'function') loginSuccess();
  else closeModal();
}
document.addEventListener('keydown', event => {
  if (event.key !== 'Tab' || !document.getElementById('glassCard').classList.contains('privacy-mode')) return;
  const controls = [document.querySelector('.close-x'), ...privacyPanel.querySelectorAll('input, button')];
  const first = controls[0], last = controls[controls.length - 1];
  if (event.shiftKey && (document.activeElement === first || document.activeElement.id === 'privacyHeading')) {
    event.preventDefault(); last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault(); first.focus();
  }
});
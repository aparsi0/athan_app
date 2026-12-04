/**
 * Help tab — a self-check and a problem report.
 *
 * Self-check: the visitor picks what went wrong and the page inspects its own
 * state on this device, then says whether it is something they can fix here
 * or a real problem worth reporting.
 *
 * Report: plain text the visitor can read before anything leaves the page.
 * There is no server; the report goes out only when they press a button, as
 * a GitHub issue or a copy to the clipboard.
 */
const Help = {
  ISSUE_URL: 'https://github.com/aparsi0/athan_app/issues/new',
  _topic: null,

  TOPICS: [
    { id: 'noathan', label: 'The athan did not play' },
    { id: 'times', label: 'The times look wrong' },
    { id: 'city', label: 'The wrong city is shown' },
    { id: 'quran', label: 'Quran or radio will not play' },
    { id: 'other', label: 'Something else' }
  ],

  init() {
    if (!document.getElementById('helpTopics')) return;
    this.renderTopics();
    document.getElementById('reportIssue').addEventListener('click', () => this.openIssue());
    document.getElementById('reportCopy').addEventListener('click', () => this.copyReport());
    document.getElementById('reportText').addEventListener('input', () => this.refreshPreview());
    document.getElementById('reportDetails').addEventListener('toggle', () => this.refreshPreview());
  },

  /** (Re)draw the problem buttons; also called when the language changes. */
  renderTopics() {
    const box = document.getElementById('helpTopics');
    box.textContent = '';
    for (const topic of this.TOPICS) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn help-topic';
      b.textContent = tr(topic.label);
      b.addEventListener('click', () => this.run(topic.id));
      box.appendChild(b);
    }
    if (this._topic) this.run(this._topic);   // re-word an open result
  },

  // ---------- self-check ----------

  /** Each finding: {kind: 'you' | 'bug' | 'info', text, action?: {label, run}} */
  check(id) {
    const loc = (typeof App !== 'undefined' && App.location) || Config.get('location') || {};
    const out = [];
    const tab = (name) => () => App.showPanel(name);

    if (id === 'noathan') {
      if (!AudioManager.unlocked) {
        out.push({ kind: 'you', text: 'Sound is not enabled on this visit. Browsers allow no sound until you tap once, every time the page is opened.',
          action: { label: 'Enable sound now', run: () => document.getElementById('enableSoundBtn').click() } });
      }
      if (!Scheduler.prayerData) {
        out.push(navigator.onLine === false
          ? { kind: 'you', text: 'This device is offline and today\'s prayer times have not loaded, so no athan could be scheduled.',
              action: { label: 'Try again', run: () => App.loadPrayerTimes() } }
          : { kind: 'bug', text: 'Today\'s prayer times have not loaded although the device is online. The time service may be down.',
              action: { label: 'Try again', run: () => App.loadPrayerTimes() } });
      }
      const enabled = Config.get('prayer_settings.enabled_prayers', {});
      const off = PRAYER_NAMES.filter((p) => enabled[p] === false).map((p) => I18n.prayer(p));
      if (off.length) {
        out.push({ kind: 'you', text: tr('The athan is switched off for: {x}.', { x: off.join(', ') }),
          action: { label: 'Open Settings', run: tab('settings') } });
      }
      if (Number(Config.get('audio_settings.athan_volume', 0.8)) < 0.1) {
        out.push({ kind: 'you', text: 'The athan volume is set to almost zero.',
          action: { label: 'Open Settings', run: tab('settings') } });
      }
      const missed = App._lastMissed;
      if (missed) {
        out.push({ kind: 'you', text: tr('The browser put this page to sleep, so {l} at {t} was missed. Keep the window visible rather than minimized, or install the page as an app.', { l: App.eventLabel(missed), t: App.fmtTime(missed.time) }),
          action: { label: 'Reliability tips', run: tab('schedule') } });
      }
      if (!out.length) {
        out.push({ kind: 'info', text: 'Sound is enabled, today\'s times are loaded and every prayer is switched on. Press the test button to confirm you can hear it.',
          action: { label: 'Test the athan', run: () => document.getElementById('testBtn').click() } });
      }
      out.push({ kind: 'info', text: 'On a phone, the athan plays only while this page is open on the screen. iPhone and Android stop web pages when the screen locks. For an athan that is always on, use the desktop app (More, then Install app).' });
    }

    if (id === 'times' || id === 'city') {
      if (loc.location_source === 'ip_geolocation' || loc.location_source === 'default') {
        out.push({ kind: 'you', text: loc.location_source === 'default'
          ? 'Your location has not been detected yet, so the page is using its built-in default place.'
          : 'Your location is approximate. It was guessed from your internet address, which can be a different city (always so with a VPN).',
          action: { label: 'Use my precise location', run: () => App.useMyLocation(false) } });
        const deviceZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
        if (loc.timezone && deviceZone && loc.timezone !== deviceZone) {
          out.push({ kind: 'you', text: tr('Your internet address is in the {a} time zone but this device is set to {b}. The guessed place is probably not where you are.', { a: loc.timezone, b: deviceZone }) });
        }
      } else if (loc.location_source === 'manual') {
        out.push({ kind: 'info', text: tr('You entered the location by hand: {lat}, {lon}. Check those numbers, or switch automatic detection back on.', { lat: Number(loc.latitude).toFixed(3), lon: Number(loc.longitude).toFixed(3) }),
          action: { label: 'Open Settings', run: tab('settings') } });
      } else if (id === 'city') {
        out.push({ kind: 'info', text: tr('Your position was measured by this device: {lat}, {lon}. The city name is only a label; the times are calculated from those numbers, so they are right even if the label is off.', { lat: Number(loc.latitude).toFixed(3), lon: Number(loc.longitude).toFixed(3) }) });
      }
    }

    if (id === 'times') {
      const method = Config.get('prayer_settings.calculation_method', 'auto');
      const using = method === 'auto'
        ? (Scheduler.prayerData?.method_name || tr('the authority for your location'))
        : (CALCULATION_METHODS[method] || `method ${method}`);
      out.push({ kind: 'info', text: tr('Calculation method: {m}. If your mosque follows another authority, choose it in Settings. This is the usual cause of a Fajr or Isha difference.', { m: method === 'auto' ? tr('{m} (chosen automatically for your location)', { m: using }) : using }),
        action: { label: 'Open Settings', run: tab('settings') } });
      const hanafi = Number(Config.get('prayer_settings.asr_school', 0)) === 1;
      out.push({ kind: 'info', text: tr(hanafi ? 'Asr is calculated the Hanafi way. The other choice moves Asr by 30 to 60 minutes.' : 'Asr is calculated the standard (Shafi\'i, Maliki, Hanbali) way. The other choice moves Asr by 30 to 60 minutes.') });
      out.push({ kind: 'info', text: 'A difference of one to three minutes from a printed timetable is normal: timetables round and add safety margins.' });
    }

    if (id === 'quran') {
      if (navigator.onLine === false) {
        out.push({ kind: 'you', text: 'This device is offline. The Quran tabs and the radio are streamed, so they need a connection.' });
      } else {
        out.push({ kind: 'info', text: 'The recitations are streamed from mp3quran.net and el-hosary.com, and the radio from the Cairo station. When one of them is down, another reciter or tab usually still plays. If nothing plays at all, please send a report below.' });
      }
    }

    return out;
  },

  run(id) {
    this._topic = id;
    const box = document.getElementById('helpResult');
    box.textContent = '';
    const findings = this.check(id);
    const fixable = findings.some((f) => f.kind === 'you');
    const broken = findings.some((f) => f.kind === 'bug');

    const verdict = document.createElement('div');
    verdict.className = 'help-verdict ' + (fixable ? 'you' : broken ? 'bug' : 'ok');
    verdict.textContent = tr(id === 'other' ? 'Please describe it in the report below.'
      : fixable ? 'You can fix this on your side:'
      : broken ? 'This looks like a real problem. Please send a report below.'
      : 'Nothing wrong was found on this device. If it still happens, please send a report below.');
    box.appendChild(verdict);

    for (const f of findings) {
      const row = document.createElement('div');
      row.className = 'help-finding ' + f.kind;
      const text = document.createElement('span');
      text.textContent = tr(f.text);
      row.appendChild(text);
      if (f.action) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn help-action';
        b.textContent = tr(f.action.label);
        b.addEventListener('click', f.action.run);
        row.appendChild(b);
      }
      box.appendChild(row);
    }
    this.refreshPreview();
  },

  // ---------- report ----------

  async buildReport() {
    let version = 'unknown';
    try {
      const keys = await caches.keys();
      version = keys.find((k) => k.startsWith('athan-web-')) || version;
    } catch { /* no cache storage */ }

    const loc = (typeof App !== 'undefined' && App.location) || Config.get('location') || {};
    const method = Config.get('prayer_settings.calculation_method', 'auto');
    const times = Scheduler.prayerData?.prayer_times || {};
    const enabled = Config.get('prayer_settings.enabled_prayers', {});
    const topic = this.TOPICS.find((t) => t.id === this._topic);
    const said = document.getElementById('reportText').value.trim();
    const log = [...document.querySelectorAll('#statusLog div')].slice(0, 15).map((d) => d.textContent);
    const one = (n) => (Number.isFinite(Number(n)) ? Number(n).toFixed(1) : '?');
    const standalone = window.matchMedia?.('(display-mode: standalone)').matches || navigator.standalone === true;

    return [
      said || '(no description written)',
      '',
      '--- added by the page ---',
      `Problem picked: ${topic ? topic.label : 'none'}`,
      `Version: ${version}`,
      `When: ${new Date().toString()}`,
      `Browser: ${navigator.userAgent}`,
      `Window: ${window.innerWidth} x ${window.innerHeight}${standalone ? ', installed as an app' : ''}`,
      `Online: ${navigator.onLine}`,
      // one decimal is about 10 km: enough to reproduce the times, not an address
      `Place: ${[loc.city, loc.state || loc.country].filter(Boolean).join(', ') || '?'} (about ${one(loc.latitude)}, ${one(loc.longitude)}; source ${loc.location_source || '?'})`,
      `Method: ${method}${Scheduler.prayerData?.method_name ? ` (${Scheduler.prayerData.method_name})` : ''}; Asr school ${Config.get('prayer_settings.asr_school', 0)}`,
      `Times: ${['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'].map((p) => `${p} ${times[p] || '?'}`).join(', ')}`,
      `Athan off for: ${PRAYER_NAMES.filter((p) => enabled[p] === false).join(', ') || 'none'}`,
      `Sound enabled: ${AudioManager.unlocked}; notifications: ${'Notification' in window ? Notification.permission : 'unsupported'}`,
      'Activity (newest first):',
      ...log.map((l) => '  ' + l)
    ].join('\n');
  },

  async refreshPreview() {
    const pre = document.getElementById('reportPreview');
    if (pre) pre.textContent = await this.buildReport();
  },

  async openIssue() {
    const body = (await this.buildReport()).slice(0, 5000);
    const topic = this.TOPICS.find((t) => t.id === this._topic);
    const url = `${this.ISSUE_URL}?title=${encodeURIComponent('Website: ' + (topic ? topic.label : 'problem report'))}&body=${encodeURIComponent(body)}`;
    window.open(url, '_blank', 'noopener');
  },

  async copyReport() {
    const btn = document.getElementById('reportCopy');
    const ok = await copyText(await this.buildReport());
    btn.textContent = ok ? tr('Copied') : tr('Could not copy');
    setTimeout(() => { btn.textContent = tr('Copy the report'); }, 2000);
  }
};

/* Clipboard with a fallback: navigator.clipboard needs a secure context and
   is missing in a few mobile browsers. */
async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch { /* fall through */ }
  try {
    const scratch = document.createElement('textarea');
    scratch.value = text;
    scratch.setAttribute('readonly', '');
    scratch.style.position = 'fixed';
    scratch.style.opacity = '0';
    document.body.appendChild(scratch);
    scratch.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(scratch);
    return ok;
  } catch {
    return false;
  }
}

(function () {
  'use strict';

  const INITIAL_CONFIG = {
    color: '#ffffff',
    variant: 'snowflake',
    density: 0.5,
    speed: 1,
    wind: 0.25,
    sway: 0.5,
    flakeSize: 1,
    pixelSize: 3,
    depth: 0.6,
    brightness: 1,
    glow: 0.8,
    twinkle: 0.35,
    accumulate: false,
    mouseInteraction: true,
    intro: true,
    fade: 0,
    opacity: 1,
    lightMode: false,
    paused: false
  };

  const mount = document.getElementById('pixel-snow-layer');
  const snow = window.createPixelSnow(mount, INITIAL_CONFIG);
  if (!snow) return;
  window.portfolioSnow = snow;

  const panel = document.getElementById('snow-panel');
  const togglePanelBtn = document.getElementById('toggle-panel-btn');
  const toggleStageBtn = document.getElementById('toggle-stage-btn');
  const stagePlaceholder = document.getElementById('stage-placeholder');
  const resetBtn = document.getElementById('reset-snow-btn');
  const copyBtn = document.getElementById('copy-config-btn');

  const colorInput = document.getElementById('snow-color');
  const colorValue = document.getElementById('snow-color-val');
  const variantButtons = Array.from(document.querySelectorAll('[data-variant]'));

  const rangeBindings = [
    { id: 'snow-density', key: 'density', digits: 2 },
    { id: 'snow-speed', key: 'speed', digits: 2 },
    { id: 'snow-wind', key: 'wind', digits: 2 },
    { id: 'snow-flake-size', key: 'flakeSize', digits: 2 },
    { id: 'snow-pixel-size', key: 'pixelSize', digits: 0 },
    { id: 'snow-glow', key: 'glow', digits: 2 }
  ];

  const toggleBindings = [
    { id: 'snow-mouse', key: 'mouseInteraction' },
    { id: 'snow-accumulate', key: 'accumulate' },
    { id: 'snow-light', key: 'lightMode' },
    { id: 'snow-paused', key: 'paused' }
  ];

  const syncUi = cfg => {
    colorInput.value = cfg.color;
    colorValue.textContent = cfg.color;

    variantButtons.forEach(btn => {
      btn.classList.toggle('is-active', btn.dataset.variant === cfg.variant);
    });

    rangeBindings.forEach(({ id, key, digits }) => {
      const input = document.getElementById(id);
      const output = document.getElementById(`${id}-val`);
      if (input) input.value = String(cfg[key]);
      if (output) output.textContent = Number(cfg[key]).toFixed(digits);
    });

    toggleBindings.forEach(({ id, key }) => {
      const input = document.getElementById(id);
      if (input) input.checked = Boolean(cfg[key]);
    });

    document.body.classList.toggle('theme-light', Boolean(cfg.lightMode));
  };

  if (togglePanelBtn && panel) {
    togglePanelBtn.addEventListener('click', () => {
      const isOpen = !panel.hidden;
      panel.hidden = isOpen;
      togglePanelBtn.setAttribute('aria-expanded', String(!isOpen));
    });
  }

  if (toggleStageBtn && stagePlaceholder) {
    toggleStageBtn.addEventListener('click', () => {
      const hidden = stagePlaceholder.classList.toggle('is-hidden');
      toggleStageBtn.textContent = hidden ? 'Show Title' : 'Clean View';
    });
  }

  variantButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const variant = btn.dataset.variant;
      snow.update({ variant });
      syncUi(snow.getOptions());
    });
  });

  colorInput.addEventListener('input', () => {
    const color = colorInput.value;
    snow.update({ color });
    colorValue.textContent = color;
  });

  rangeBindings.forEach(({ id, key, digits }) => {
    const input = document.getElementById(id);
    const output = document.getElementById(`${id}-val`);
    input.addEventListener('input', () => {
      const value = Number(input.value);
      snow.update({ [key]: value });
      output.textContent = value.toFixed(digits);
    });
  });

  toggleBindings.forEach(({ id, key }) => {
    const input = document.getElementById(id);
    input.addEventListener('change', () => {
      const next = { [key]: input.checked };
      if (key === 'lightMode') {
        document.body.classList.toggle('theme-light', input.checked);
        const currentColor = snow.getOptions().color.toLowerCase();
        if (input.checked && currentColor === '#ffffff') {
          next.color = '#3b82f6';
        } else if (!input.checked && currentColor === '#3b82f6') {
          next.color = '#ffffff';
        }
      }
      snow.update(next);
      syncUi(snow.getOptions());
    });
  });

  resetBtn.addEventListener('click', () => {
    snow.update(INITIAL_CONFIG);
    syncUi(snow.getOptions());
  });

  copyBtn.addEventListener('click', async () => {
    const cfg = snow.getOptions();
    const snippet = JSON.stringify(
      {
        color: cfg.color,
        variant: cfg.variant,
        density: cfg.density,
        speed: cfg.speed,
        wind: cfg.wind,
        flakeSize: cfg.flakeSize,
        pixelSize: cfg.pixelSize,
        glow: cfg.glow,
        accumulate: cfg.accumulate,
        mouseInteraction: cfg.mouseInteraction,
        lightMode: cfg.lightMode
      },
      null,
      2
    );

    try {
      await navigator.clipboard.writeText(snippet);
      copyBtn.textContent = 'Copied Config';
      window.setTimeout(() => {
        copyBtn.textContent = 'Copy Snow Config';
      }, 1600);
    } catch (_) {
      copyBtn.textContent = 'See Console';
      console.log('PixelSnow config:', snippet);
      window.setTimeout(() => {
        copyBtn.textContent = 'Copy Snow Config';
      }, 1600);
    }
  });

  syncUi(snow.getOptions());
})();

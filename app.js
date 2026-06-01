document.addEventListener('DOMContentLoaded', () => {
  let audioCtx = null;
  let audioEnabled = false;
  let warningSirenInterval = null;

  const systemState = {
    bandwidth: 4.2,
    reflex: 0.24,
    thermal: 350,
    cpuLoad: 18.4,
    latency: 12.04
  };

  const activeImplantMetadata = {
    'module-ocular': {
      title: 'AEON OC-8 Ocular Matrix',
      desc: 'High-speed synthetic retina implant. Decodes sensory environments in 16K.'
    },
    'module-spine': {
      title: 'AEON C-6 Spinal Uplink',
      desc: 'Liquid-nitrogen titanium support core. Reduces somatic reflex time below 0.05ms.'
    },
    'module-processor': {
      title: 'AEON N-1 Bio-Processor',
      desc: 'High-density crystalline silicon structure. Boosts neural cognitive bandwidth to 10GHz.'
    },
    'module-audio': {
      title: 'AEON A-1 Auditory Deck',
      desc: 'Middle ear membrane replacement. Provides anti-phase sound damping and secure signals.'
    }
  };

  const audioToggleBtn = document.getElementById('audio-toggle');

  function initAudioContext() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
  }

  function playSynthBeep(freq, duration, type = 'sine', volume = 0.08) {
    if (!audioEnabled || !audioCtx) return;

    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }

    try {
      const osc = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();

      osc.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

      gainNode.gain.setValueAtTime(volume, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);

      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (e) {
      console.warn("Synth failed to output audio buffer:", e);
    }
  }

  function playClickSound() {
    playSynthBeep(980, 0.06, 'triangle', 0.12);
    setTimeout(() => playSynthBeep(640, 0.04, 'triangle', 0.08), 30);
  }

  function playHoverSweep() {
    if (!audioEnabled || !audioCtx) return;
    if (audioCtx.state === 'suspended') audioCtx.resume();

    try {
      const osc = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();

      osc.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      osc.type = 'sine';
      osc.frequency.setValueAtTime(450, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(950, audioCtx.currentTime + 0.08);

      gainNode.gain.setValueAtTime(0.05, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.08);

      osc.start();
      osc.stop(audioCtx.currentTime + 0.08);
    } catch(e){}
  }

  function playWarningAlarm() {
    playSynthBeep(240, 0.15, 'sawtooth', 0.12);
    setTimeout(() => playSynthBeep(320, 0.15, 'sawtooth', 0.12), 120);
  }

  function playErrorSound() {
    playSynthBeep(130, 0.35, 'sawtooth', 0.15);
  }

  function toggleAudioFeed() {
    initAudioContext();
    audioEnabled = !audioEnabled;

    if (audioEnabled) {
      audioToggleBtn.classList.add('active');
      audioToggleBtn.querySelector('.audio-label').textContent = 'AUDIO: ON';
      playSynthBeep(520, 0.1, 'sine', 0.1);
      setTimeout(() => playSynthBeep(880, 0.15, 'sine', 0.1), 80);
    } else {
      audioToggleBtn.classList.remove('active');
      audioToggleBtn.querySelector('.audio-label').textContent = 'AUDIO: OFF';
      clearInterval(warningSirenInterval);
      warningSirenInterval = null;
    }
  }

  audioToggleBtn.addEventListener('click', toggleAudioFeed);

  function updateMilitaryClock() {
    const clockEl = document.getElementById('system-clock');
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    clockEl.textContent = `${hours}:${minutes}:${seconds}`;
  }

  function fluctuateSystemMetrics() {
    const cpuEl = document.getElementById('cpu-load-val');
    systemState.cpuLoad = +(15 + Math.random() * 9 + (systemState.bandwidth * 0.8)).toFixed(1);
    if (cpuEl) cpuEl.textContent = `${systemState.cpuLoad}%`;

    const latencyEl = document.getElementById('system-latency');
    systemState.latency = +(10 + Math.random() * 5).toFixed(2);
    if (latencyEl) latencyEl.textContent = `${systemState.latency} ms`;
  }

  setInterval(updateMilitaryClock, 1000);
  setInterval(fluctuateSystemMetrics, 3000);
  updateMilitaryClock();

  const blueprintNodes = document.querySelectorAll('.interactive-node');
  const moduleCards = document.querySelectorAll('.module-card');

  blueprintNodes.forEach(node => {
    node.addEventListener('mouseenter', () => {
      playHoverSweep();
      const targetId = node.getAttribute('data-target');

      blueprintNodes.forEach(n => n.classList.remove('active'));
      moduleCards.forEach(c => c.classList.remove('highlighted'));

      node.classList.add('active');
      const targetCard = document.getElementById(targetId);
      if (targetCard) {
        targetCard.classList.add('highlighted');
      }
    });

    node.addEventListener('click', (e) => {
      e.preventDefault();
      playClickSound();
      const targetId = node.getAttribute('data-target');
      const targetCard = document.getElementById(targetId);
      if (targetCard) {
        targetCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  });

  moduleCards.forEach(card => {
    card.addEventListener('mouseenter', () => {
      const cardId = card.getAttribute('id');
      blueprintNodes.forEach(node => {
        if (node.getAttribute('data-target') === cardId) {
          node.classList.add('active');
        } else {
          node.classList.remove('active');
        }
      });
    });
  });

  const sliderBandwidth = document.getElementById('slider-bandwidth');
  const sliderReflex = document.getElementById('slider-reflex');
  const sliderThermal = document.getElementById('slider-thermal');

  const valBandwidth = document.getElementById('val-bandwidth');
  const valReflex = document.getElementById('val-reflex');
  const valThermal = document.getElementById('val-thermal');

  const pctBiocompatibility = document.getElementById('pct-biocompatibility');
  const fillBiocompatibility = document.getElementById('fill-biocompatibility');
  const statusBiocompatibility = document.getElementById('status-biocompatibility');

  const txtNeuralLoad = document.getElementById('txt-neural-load');
  const barNeuralLoad = document.getElementById('bar-neural-load');

  const txtPowerDrain = document.getElementById('txt-power-drain');
  const barPowerDrain = document.getElementById('bar-power-drain');

  const txtCellHeat = document.getElementById('txt-cell-heat');
  const barCellHeat = document.getElementById('bar-cell-heat');

  const warningPanel = document.getElementById('warning-panel');
  const warningMessage = document.getElementById('warning-message');

  function calculateSynapticCompilerMetrics() {
    const bw = parseFloat(sliderBandwidth.value);
    const ref = parseFloat(sliderReflex.value);
    const therm = parseFloat(sliderThermal.value);

    systemState.bandwidth = bw;
    systemState.reflex = ref;
    systemState.thermal = therm;

    valBandwidth.textContent = `${bw.toFixed(1)} GHz`;
    valReflex.textContent = `${ref.toFixed(2)} ms`;
    valThermal.textContent = `${therm} W`;

    const neuralLoad = Math.round((bw / 10.0) * 100);
    txtNeuralLoad.textContent = `${neuralLoad}%`;
    barNeuralLoad.style.width = `${neuralLoad}%`;

    const reflexIntensity = 1.51 - ref;
    const powerDrain = Math.round((bw * 75) + (reflexIntensity * 220) + (therm * 0.12));
    txtPowerDrain.textContent = `${powerDrain} W`;
    const powerPercent = Math.min(Math.round((powerDrain / 1500) * 100), 100);
    barPowerDrain.style.width = `${powerPercent}%`;

    const coolingFactor = therm / 250;
    const baseHeat = 36.6 + (neuralLoad * 0.08) - coolingFactor;
    const cellHeat = +(Math.max(35.5, baseHeat)).toFixed(1);
    txtCellHeat.textContent = `${cellHeat} °C`;

    const heatPercent = Math.min(Math.max(Math.round(((cellHeat - 35) / 10) * 100), 0), 100);
    barCellHeat.style.width = `${heatPercent}%`;
    if (cellHeat > 40) {
      barCellHeat.style.backgroundColor = 'var(--color-accent)';
    } else {
      barCellHeat.style.backgroundColor = 'var(--color-accent)';
    }

    const somaticStress = reflexIntensity * 15;
    const heatStress = cellHeat > 38 ? (cellHeat - 38) * 18 : 0;
    let bioComp = Math.round(100 - (neuralLoad * 0.25) - somaticStress - heatStress);
    bioComp = Math.min(Math.max(bioComp, 0), 100);

    pctBiocompatibility.textContent = `${bioComp}%`;

    const strokeDashoffset = Math.round(251 - (251 * bioComp) / 100);
    fillBiocompatibility.style.strokeDashoffset = strokeDashoffset;

    if (bioComp > 70) {
      statusBiocompatibility.textContent = 'STABLE SYSTEM STATE';
      statusBiocompatibility.className = 'metric-status text-ok';
      fillBiocompatibility.style.stroke = 'var(--color-ok)';
    } else if (bioComp > 40) {
      statusBiocompatibility.textContent = 'WARNING: MODERATE REJECT';
      statusBiocompatibility.className = 'metric-status text-warning';
      fillBiocompatibility.style.stroke = 'var(--color-warning)';
    } else {
      statusBiocompatibility.textContent = 'CRITICAL APORTOSIS HAZARD';
      statusBiocompatibility.className = 'metric-status text-accent';
      fillBiocompatibility.style.stroke = 'var(--color-accent)';
    }

    const thermalSafetyThreshold = bw * 70;
    let isBreached = false;
    let warningTxt = "";

    if (cellHeat >= 41.5) {
      isBreached = true;
      warningTxt = `CRITICAL ERROR: Biological skull cell temperature is currently cooking at ${cellHeat}°C. Cortex permanent nerve apoptosis is imminent. IMMEDIATELY increase Thermal Heat Sync depth above 750W or drop Cognitive Bandwidth down to save cortex cells.`;
    } else if (bioComp < 45) {
      isBreached = true;
      warningTxt = `WARNING: Biomechanical rejection is at ${100 - bioComp}%. Organic motor synapse links are suffering signal feedback loops. Somatic reflex coefficient is set too low for current organic nervous buffer. Boost somatic reflex timing or cool down thermals.`;
    } else if (therm < thermalSafetyThreshold) {
      isBreached = true;
      warningTxt = `ALERT: Dynamic cooling index of ${therm}W is insufficient for a massive ${bw.toFixed(1)} GHz computational upload load. Thermal core dissipation is insufficient. Thermal cell melt risk detected.`;
    }

    if (isBreached) {
      warningPanel.classList.add('active');
      warningMessage.textContent = warningTxt;

      if (audioEnabled && !warningSirenInterval) {
        warningSirenInterval = setInterval(playWarningAlarm, 1500);
        playWarningAlarm();
      }
    } else {
      warningPanel.classList.remove('active');
      warningMessage.textContent = "System operating in optimal bio-synthetic equilibrium. Neural load is balanced smoothly with spinal thermal dissipation pipes. Ready for direct module synchronization.";

      if (warningSirenInterval) {
        clearInterval(warningSirenInterval);
        warningSirenInterval = null;
      }
    }
  }

  [sliderBandwidth, sliderReflex, sliderThermal].forEach(slider => {
    slider.addEventListener('input', () => {
      calculateSynapticCompilerMetrics();
      if (Math.random() < 0.15) {
        playSynthBeep(400 + (parseFloat(slider.value) * 15), 0.04, 'sine', 0.04);
      }
    });
  });

  calculateSynapticCompilerMetrics();

  const termScreen = document.getElementById('terminal-screen');
  const termInput = document.getElementById('terminal-input');
  const macroBtns = document.querySelectorAll('.macro-btn');

  function appendTerminalLine(text, type = '') {
    const line = document.createElement('div');
    line.className = 'output-line';
    if (type) line.classList.add(type);

    line.textContent = text;
    termScreen.appendChild(line);
    termScreen.scrollTop = termScreen.scrollHeight;
  }

  function printTerminalResponse(lines, index = 0) {
    if (index >= lines.length) return;

    const currentLine = lines[index];
    appendTerminalLine(currentLine.text, currentLine.type || '');

    if (currentLine.text.trim()) {
      playSynthBeep(680, 0.02, 'triangle', 0.05);
    }

    setTimeout(() => {
      printTerminalResponse(lines, index + 1);
    }, 150);
  }

  function executeTerminalCommand(cmdString) {
    const cleanCmd = cmdString.trim().toLowerCase();

    appendTerminalLine(`AEON_USER@NEURAL_UPLINK:~$ ${cmdString}`, 'text-accent');

    if (!cleanCmd) return;

    const parts = cleanCmd.split(' ');
    const command = parts[0];
    const argument = parts[1] || '';

    playClickSound();

    let response = [];

    switch (command) {
      case 'help':
        response = [
          { text: "--------------------------------------------------------" },
          { text: "AEON SYS-ROUTINE UTILITIES - AVAILABLE SHELL COMMANDS:" },
          { text: "--------------------------------------------------------" },
          { text: "help                     Logs this utility routine guide." },
          { text: "clear                    Wipes current screen buffers." },
          { text: "status                   Prints real-time diagnostic configurator specs." },
          { text: "diagnose                 Runs comprehensive cortex telemetry scans." },
          { text: "modules                  Lists specs for implant hardware stock." },
          { text: "install <module_id>      Mock installs module: ocular, spine, processor, audio." },
          { text: "sysinfo                  Outputs kernel telemetry configurations." },
          { text: "--------------------------------------------------------" }
        ];
        break;

      case 'clear':
        termScreen.innerHTML = '';
        return;

      case 'status':
        response = [
          { text: ">> CONNECTING TO SYSTEM REGISTER SENSORS..." },
          { text: `[COGNITIVE BANDWIDTH] : ${systemState.bandwidth.toFixed(1)} GHz` },
          { text: `[SOMATIC REFLEX TIMING]: ${systemState.reflex.toFixed(2)} ms` },
          { text: `[THERMAL DISSIPATION] : ${systemState.thermal} Watts` },
          { text: `[CPU WORKLOAD LEVEL]   : ${systemState.cpuLoad}%` },
          { text: `[TELEMETRY LATENCY]    : ${systemState.latency.toFixed(2)} ms` },
          { text: ">> COMPATIBILITY COEFFICIENT: SECURE SYNC SAFE" }
        ];
        break;

      case 'diagnose':
        response = [
          { text: ">> RUNNING CORTICAL BIO-SCAN - STAGE 01..." },
          { text: ">> [OK] Cerebellum fluid pressure values normal." },
          { text: ">> [OK] Ocular optic fibers sync locked at 16K." },
          { text: ">> RUNNING SYSTEM STRESS TESTS - STAGE 02..." },
          { text: `>> [INFO] Neural Heat Sensor records: ${txtCellHeat.textContent}` },
          { text: `>> [INFO] Synapse Rejection Scale is at: ${pctBiocompatibility.textContent}` },
          { text: ">> CORE CALIBRATION COMPLETE. SYSTEM OPERATIONAL.", type: 'text-ok' }
        ];
        break;

      case 'modules':
        response = [
          { text: "=== INSTALLED AEON HARDWARE INVENTORY ===" },
          { text: "[1] AEON-OC-8 (Ocular Lenses)   - Core: active Retinal Matrix" },
          { text: "[2] AEON-SP-G5 (Spine core)     - Core: Somatic speed Link" },
          { text: "[3] AEON-N1-BIO (Cortex chip)   - Core: Neural Bio-Processor" },
          { text: "[4] AEON-AUD-A1 (Ear deck)      - Core: Auditory Wave Cancellers" },
          { text: "Use command 'install <implant_name>' to mock synchronize a module core." }
        ];
        break;

      case 'install':
        if (!argument) {
          response = [{ text: "CRITICAL: 'install' routine requires an implant core argument.", type: 'text-accent' },
                      { text: "Example: install ocular | install spine | install processor | install audio" }];
          playErrorSound();
        } else {
          const modMap = {
            'ocular': 'AEON-OC-8 retinas',
            'spine': 'AEON-SP-G5 titanium spine core',
            'processor': 'AEON-N1-BIO crystalline processor',
            'audio': 'AEON-AUD-A1 auditory deck'
          };

          if (modMap[argument]) {
            const modLabel = modMap[argument];
            response = [
              { text: `>> INITIALIZING IMPLANT FLUSH: ${modLabel.toUpperCase()}...` },
              { text: ">> OVERWRITING CEREBRAL MEMORY BLOCKS... [████░░░░░░] 40%" },
              { text: ">> ENGAGING SPINE SUPPORT CORDS...       [████████░░] 80%" },
              { text: ">> BIOMECHANICAL SHUT-OFF BYPASSED...   [██████████] 100%" },
              { text: `>> SUCCESS: Core implant '${modLabel}' is synchronized to cortex!`, type: 'text-ok' }
            ];

            const targetCardId = `module-${argument === 'processor' ? 'processor' : argument === 'audio' ? 'audio' : argument === 'spine' ? 'spine' : 'ocular'}`;
            const card = document.getElementById(targetCardId);
            if (card) {
              card.classList.add('highlighted');
              setTimeout(() => card.scrollIntoView({ behavior: 'smooth', block: 'center' }), 400);
            }
          } else {
            response = [{ text: `ERROR: Unified module identifier '${argument}' not found on server registers.`, type: 'text-accent' }];
            playErrorSound();
          }
        }
        break;

      case 'sysinfo':
        response = [
          { text: "Kernel Config: AEON-RT-BIOS-5.8.1-stable" },
          { text: "Uptime: 45,908 neural cycles" },
          { text: "Virtualizer: WebAssembly Canvas Sandbox v2.4" },
          { text: "Connection Mode: Direct optical interface, full duplex" },
          { text: "Encryption: Hyper-lattice SHA-1024 enabled." }
        ];
        break;

      default:
        response = [
          { text: `SHELL: Command routine '${command}' unrecognized by security protocols.`, type: 'text-accent' },
          { text: "Type 'help' to review safe access commands." }
        ];
        playErrorSound();
        break;
    }

    printTerminalResponse(response);
  }

  termInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const command = termInput.value;
      executeTerminalCommand(command);
      termInput.value = '';
    }
  });

  macroBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const command = btn.getAttribute('data-command');
      executeTerminalCommand(command);
    });
  });

  const btnBootCompiler = document.getElementById('btn-boot-compiler');
  const btnAccessTerm = document.getElementById('btn-access-term');

  btnBootCompiler.addEventListener('click', (e) => {
    e.preventDefault();
    playClickSound();
    document.getElementById('compiler').scrollIntoView({ behavior: 'smooth' });
  });

  btnAccessTerm.addEventListener('click', (e) => {
    e.preventDefault();
    playClickSound();
    document.getElementById('terminal').scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => termInput.focus(), 600);
  });

  const buyButtons = document.querySelectorAll('.btn-buy');
  buyButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const moduleName = btn.getAttribute('data-module');
      playClickSound();

      let targetArg = 'ocular';
      if (moduleName.includes('SP')) targetArg = 'spine';
      if (moduleName.includes('N1')) targetArg = 'processor';
      if (moduleName.includes('AUD')) targetArg = 'audio';

      document.getElementById('terminal').scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => {
        termInput.focus();
        termInput.value = `install ${targetArg}`;
        appendTerminalLine(`>> Preset buffer: install ${targetArg} (Press Enter to execute)`, 'text-warning');
        playSynthBeep(880, 0.1, 'sine', 0.08);
      }, 600);
    });
  });
});
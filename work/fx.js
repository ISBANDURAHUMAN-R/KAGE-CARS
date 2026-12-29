// Coast Rush • Procedural driving effects. The graph is unlocked by a user gesture.
(() => {
  'use strict';
  let audio, output, drive, noise, motor, exhaust, intake, wind, turbo, rubber, hiss;
  let enabled = true, running = false, gear = 0, lastTime = 0, lastSpeed = 0, load = 0;
  const limits = [.19, .34, .50, .68, .86, 1.05];
  const clamp = (x, low = 0, high = 1) => Math.max(low, Math.min(high, x));

  function gain(to, amount = 0) {
    const node = audio.createGain();
    node.gain.value = amount;
    node.connect(to);
    return node;
  }
  function approach(param, value, time = .036) {
    param.setTargetAtTime(value, audio.currentTime, time);
  }
  function engineVoice(harmonics) {
    const oscillator = audio.createOscillator(), volume = gain(drive);
    const sine = Float32Array.from(harmonics);
    oscillator.setPeriodicWave(audio.createPeriodicWave(new Float32Array(sine.length), sine));
    oscillator.frequency.value = 30;
    oscillator.connect(volume);
    oscillator.start();
    return {pitch: oscillator.frequency, level: volume.gain};
  }
  function noiseVoice(to, frequency, q, loop = true) {
    const source = audio.createBufferSource(), filter = audio.createBiquadFilter(), volume = gain(to);
    source.buffer = noise;
    source.loop = loop;
    filter.type = 'bandpass';
    filter.Q.value = q;
    filter.frequency.value = frequency;
    source.connect(filter);
    filter.connect(volume);
    source.start(audio.currentTime, Math.random() * (noise.duration - .9));
    return {source, pitch: filter.frequency, level: volume.gain};
  }

  function init() {
    if (!enabled) return;
    try {
      if (!audio || audio.state === 'closed') {
        const Context = window.AudioContext || window.webkitAudioContext;
        if (!Context) return;
        audio = new Context();
        output = gain(audio.destination, .72);
        drive = gain(output);
        noise = audio.createBuffer(1, Math.ceil(audio.sampleRate * 2.71), audio.sampleRate);
        const samples = noise.getChannelData(0);
        for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;

        // Alternating combustion pulses and a slightly offset exhaust resonance.
        motor = engineVoice([0, .63, 1, .19, .64, .09, .28, .11, .18, .06, .09, .04, .07]);
        exhaust = engineVoice([0, 1, .22, .55, .62, .06, .19, .17, .32, .03, .1, .05, .21]);
        intake = noiseVoice(drive, 240, .65);
        wind = noiseVoice(drive, 1200, .55);
        turbo = noiseVoice(drive, 2400, 1.1);
        rubber = noiseVoice(drive, 810, 21);
        hiss = noiseVoice(drive, 1840, 2);
        running = false;
      }
      if (audio.state !== 'running') audio.resume().catch(() => {});
    } catch {
      try { audio?.close().catch(() => {}); } catch {}
      audio = null;
    }
  }

  function setEnabled(value) {
    enabled = !!value;
    if (enabled) init();
    if (audio) approach(output.gain, enabled ? .72 : 0, .012);
  }

  function update(speed01, boosting, skidding, racing) {
    if (!audio) return;
    if (!racing || !enabled) {
      if (running) approach(drive.gain, 0, .012);
      running = false;
      return;
    }
    const speed = clamp(Number(speed01) || 0, 0, 1.16), t = audio.currentTime;
    if (!running) {
      gear = 0;
      lastSpeed = speed;
      lastTime = t;
      load = 0;
      approach(drive.gain, 1, .04);
    }
    const dt = t - lastTime;
    if (running && dt < .015) return;
    if (dt > 0) {
      const throttle = clamp((speed - lastSpeed) * 6 / dt, -.7, 1);
      load += (throttle - load) * (1 - Math.exp(-dt * 12));
    }
    lastSpeed = speed;
    lastTime = t;

    const prev = gear;
    while (gear < limits.length - 1 && speed > limits[gear]) gear++;
    while (gear > 0 && speed < limits[gear - 1] - .03) gear--;
    const shifting = running && gear > prev;
    running = true;
    const revs = clamp(speed / limits[gear], 0, 1.08);
    const hz = 28 + 89 * revs + load * 3 + (boosting ? 6 : 0);
    const jitter = Math.random() - .5;
    approach(motor.pitch, hz + jitter * 1.7, shifting ? .02 : .049);
    approach(exhaust.pitch, hz * .501 + jitter * .8, .038);
    for (const [voice, level] of [[motor, .118 + speed * .066 + load * .056], [exhaust, .122 + .025 * load]]) {
      if (shifting) {
        // Briefly unload the drivetrain as the next gear engages.
        voice.level.cancelScheduledValues(t);
        approach(voice.level, .018, .009);
        voice.level.setTargetAtTime(level, t + .066, .023);
      } else if (Math.abs(voice.level.value - level) > .002) {
        approach(voice.level, level, .055);
      }
    }
    approach(intake.pitch, 140 + hz * 3.4);
    approach(intake.level, .14 + .09 * revs + .08 * load);
    approach(wind.pitch, 550 + 1100 * speed, .15);
    approach(wind.level, .19 * speed ** 2, .13);
    approach(turbo.pitch, 1700 + 1650 * speed);
    approach(turbo.level, boosting ? .26 : 0, .073);
    approach(rubber.pitch, 660 + speed * 290 + jitter * 120, .016);
    approach(rubber.level, skidding ? .72 : 0, .026);
    approach(hiss.level, skidding ? .3 : 0, .031);
  }

  // Short-lived nodes stop themselves. Race sounds share the pause fade.
  function pulse(level, volume, attack, length) {
    const t = audio.currentTime;
    level.setValueAtTime(0, t);
    level.linearRampToValueAtTime(volume, t + attack);
    level.exponentialRampToValueAtTime(.0001, t + length);
  }
  function tone(from, to, volume, length, target = output, shape = 'sine') {
    const source = audio.createOscillator(), amp = gain(target);
    source.type = shape;
    source.frequency.value = from;
    source.frequency.exponentialRampToValueAtTime(to, audio.currentTime + length);
    pulse(amp.gain, volume, .005, length);
    source.connect(amp);
    source.start();
    source.stop(audio.currentTime + length + .01);
  }
  function wash(from, to, volume, length, attack = .008, target = drive) {
    const sound = noiseVoice(target, from, .84, false);
    sound.pitch.exponentialRampToValueAtTime(to, audio.currentTime + length);
    pulse(sound.level, volume, attack, length);
    sound.source.stop(audio.currentTime + length + .01);
  }
  function play(name) {
    if (!enabled || !audio || audio.state === 'closed') return;
    switch (name) {
      case 'click': tone(740, 380, .13, .07, output, 'triangle'); break;
      case 'tick': tone(540, 540, .21, .24); break;
      case 'go': tone(1040, 1040, .22, .47); break;
      case 'checkpoint': tone(915, 1530, .17, .23); break;
      case 'finish':
        tone(670, 1390, .2, .46, output, 'triangle');
        wash(5400, 730, .26, .76, .065, output);
        break;
      case 'pass':
        wash(1650, 165, .54, .43, .085);
        tone(184, 59, .105, .4, drive, 'triangle');
        break;
      case 'hit':
        tone(132, 32, .49, .35, drive, 'triangle');
        wash(2200, 115, .7, .39);
        wash(470, 70, .93, .55);
        break;
      case 'boost':
        wash(300, 5300, .67, .66, .085);
        tone(137, 46, .19, .28, drive);
        break;
    }
  }
  window.fx = { init, setEnabled, update, play };
})();

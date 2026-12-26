export function oceanSound() {
  const ctx = new AudioContext(),
    gain = ctx.createGain(),
    filter = ctx.createBiquadFilter()
  gain.gain.value = 0
  gain.connect(ctx.destination)
  const noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate)
  const data = noise.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  const waves = ctx.createBufferSource()
  waves.buffer = noise
  waves.loop = true
  filter.type = 'lowpass'
  filter.frequency.value = 520
  waves.connect(filter).connect(gain)
  waves.start()
  const pulse = ctx.createOscillator(),
    volume = ctx.createGain(),
    beat = ctx.createOscillator(),
    mod = ctx.createGain()
  pulse.frequency.value = 67
  volume.gain.value = 0.24
  pulse.connect(volume).connect(gain)
  pulse.start()
  beat.frequency.value = 0.23
  mod.gain.value = 0.18
  beat.connect(mod).connect(volume.gain)
  beat.start()
  let on = false
  function drop() {
    if (!on) return
    const t = ctx.currentTime,
      osc = ctx.createOscillator(),
      g = ctx.createGain()
    osc.frequency.setValueAtTime(840, t)
    osc.frequency.exponentialRampToValueAtTime(380, t + 0.35)
    g.gain.setValueAtTime(0.001, t)
    g.gain.exponentialRampToValueAtTime(0.36, t + 0.018)
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.62)
    osc.connect(g).connect(gain)
    osc.onended = () => {
      osc.disconnect()
      g.disconnect()
    }
    osc.start()
    osc.stop(t + 0.65)
  }
  function set(active: boolean) {
    on = active
    gain.gain.cancelScheduledValues(ctx.currentTime)
    if (on && !document.hidden) {
      void ctx.resume()
      gain.gain.setTargetAtTime(0.085, ctx.currentTime, 0.1)
      drop()
    } else {
      gain.gain.value = 0
      void ctx.suspend()
    }
  }
  return {
    drop,
    set,
    dispose() {
      set(false)
      for (const src of [waves, pulse, beat]) src.stop()
      for (const n of [gain, filter, waves, pulse, beat, mod, volume]) n.disconnect()
      void ctx.close()
    },
  }
}

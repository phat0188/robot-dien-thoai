// Gom tiếng từ micro thành gói 40 mili giây, dạng PCM 16 bit, 16000 Hz
registerProcessor('micro', class extends AudioWorkletProcessor {
  constructor() { super(); this.b = new Int16Array(640); this.n = 0; this.s = 0; }
  process(vao) {
    const k = vao[0][0]; if (!k) return true;
    for (const x of k) {
      const v = Math.max(-1, Math.min(1, x)); this.b[this.n++] = v * 32767; this.s += v * v;
      if (this.n === 640) { this.port.postMessage({ pcm: this.b.buffer, to: Math.sqrt(this.s / 640) }, [this.b.buffer]); this.b = new Int16Array(640); this.n = 0; this.s = 0; }
    }
    return true;
  }
});

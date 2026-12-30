// cutout.js: the family's photo becomes a sticker for the cards, free and inside the browser (no Gemini, no tokens).
// Avraham 30.12: "האם יש לנו אפשרות לעשות את התמונה השקופה בלי להשתמש בטוקנים או בתשלום לג'ימיני".
// The model is MODNet (portrait matting, Apache-2.0) through transformers.js, downloaded only when the first photo
// is added (about 7 MB, once). If it cannot load, every photo falls back to a round crop, which always works.
window.PairsCutout = (function () {
  'use strict';
  const LIB = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.5.1';
  const MAX = 900;                       // px: enough for an 18 mm picture at 300 dpi, light enough for a phone
  let modelP = null;

  function load() {
    if (!modelP) {
      modelP = import(LIB).then(async (T) => {
        T.env.allowLocalModels = false;
        let model;
        try { model = await T.AutoModel.from_pretrained('Xenova/modnet', { dtype: 'q8' }); }
        catch (e) { model = await T.AutoModel.from_pretrained('Xenova/modnet', { dtype: 'fp32' }); }
        const processor = await T.AutoProcessor.from_pretrained('Xenova/modnet');
        return { T, model, processor };
      });
      modelP.catch(() => { modelP = null; });
    }
    return modelP;
  }

  async function bitmap(file) {
    let bmp;
    try { bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }); }
    catch (e) {
      const url = URL.createObjectURL(file);
      bmp = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; });
    }
    const w = bmp.width || bmp.naturalWidth, h = bmp.height || bmp.naturalHeight;
    const k = Math.min(1, MAX / Math.max(w, h));
    const c = document.createElement('canvas');
    c.width = Math.round(w * k); c.height = Math.round(h * k);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    return c;
  }

  // alpha of the person (0-255 per pixel), same size as the canvas
  async function matte(src) {
    const { T, model, processor } = await load();
    const image = await T.RawImage.fromURL(src.toDataURL('image/jpeg', 0.92));
    const { pixel_values } = await processor(image);
    const { output } = await model({ input: pixel_values });
    const m = await T.RawImage.fromTensor(output[0].mul(255).to('uint8')).resize(src.width, src.height);
    return m.data;
  }

  function crop(c, pad) {
    const ctx = c.getContext('2d');
    const d = ctx.getImageData(0, 0, c.width, c.height).data;
    let x0 = c.width, y0 = c.height, x1 = -1, y1 = -1;
    for (let y = 0; y < c.height; y++)
      for (let x = 0; x < c.width; x++)
        if (d[(y * c.width + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) return null;
    const out = document.createElement('canvas');
    out.width = x1 - x0 + 1 + pad * 2; out.height = y1 - y0 + 1 + pad * 2;
    out.getContext('2d').drawImage(c, x0, y0, x1 - x0 + 1, y1 - y0 + 1, pad, pad, x1 - x0 + 1, y1 - y0 + 1);
    return out;
  }

  // white sticker edge around the cut-out person: hides a soft or uneven edge and reads well on a white card
  function sticker(c) {
    const edge = Math.max(4, Math.round(Math.max(c.width, c.height) * 0.028));
    const sil = document.createElement('canvas');
    sil.width = c.width; sil.height = c.height;
    const s = sil.getContext('2d');
    s.drawImage(c, 0, 0);
    s.globalCompositeOperation = 'source-in';
    s.fillStyle = '#fff';
    s.fillRect(0, 0, sil.width, sil.height);
    const out = document.createElement('canvas');
    out.width = c.width; out.height = c.height;
    const o = out.getContext('2d');
    for (let a = 0; a < 360; a += 20) {
      const r = (a * Math.PI) / 180;
      o.drawImage(sil, Math.cos(r) * edge, Math.sin(r) * edge);
    }
    o.drawImage(c, 0, 0);
    return out;
  }

  // round crop with a white ring, a little above the middle (faces usually sit there)
  function circle(src) {
    const side = Math.min(src.width, src.height);
    const sx = (src.width - side) / 2;
    const sy = Math.max(0, Math.min(src.height - side, src.height * 0.42 - side / 2));
    const size = Math.min(side, 700), ring = Math.round(size * 0.045);
    const out = document.createElement('canvas');
    out.width = out.height = size;
    const o = out.getContext('2d');
    o.beginPath(); o.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2); o.fillStyle = '#fff'; o.fill();
    o.save();
    o.beginPath(); o.arc(size / 2, size / 2, size / 2 - ring, 0, Math.PI * 2); o.clip();
    o.drawImage(src, sx, sy, side, side, 0, 0, size, size);
    o.restore();
    return out;
  }

  const toBlob = (c) => new Promise((ok) => c.toBlob((b) => ok(b), 'image/webp', 0.9)).then((b) =>
    b && b.type === 'image/webp' ? b : new Promise((ok) => c.toBlob(ok, 'image/png')));

  // file -> { circle: Blob, cut: Blob|null, cutOk: bool }
  async function make(file) {
    const src = await bitmap(file);
    const res = { circle: await toBlob(circle(src)), cut: null };
    try {
      const a = await matte(src);
      const c = document.createElement('canvas');
      c.width = src.width; c.height = src.height;
      const ctx = c.getContext('2d');
      ctx.drawImage(src, 0, 0);
      const img = ctx.getImageData(0, 0, c.width, c.height);
      let kept = 0;
      for (let i = 0; i < a.length; i++) { img.data[i * 4 + 3] = a[i]; if (a[i] > 128) kept++; }
      ctx.putImageData(img, 0, 0);
      const share = kept / a.length;
      const cut = share > 0.03 && share < 0.97 ? crop(c, Math.round(Math.max(c.width, c.height) * 0.04)) : null;
      if (cut) res.cut = await toBlob(sticker(cut));
    } catch (e) {
      console.warn('cutout failed, round crop only', e);
    }
    return res;
  }

  return { make, load };
})();

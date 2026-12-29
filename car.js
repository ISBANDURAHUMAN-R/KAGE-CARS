/* KAGE CARS — rear chase view. Local coordinates are in an 800 × 416 box. */
(() => {
  'use strict';
  const paths = new Map();
  const colors = new Map();
  const ink = '#0b091a';

  function enamel(hex) {
    if (colors.has(hex)) return colors.get(hex);
    const n = parseInt(hex.slice(1), 16);
    const mix = (r, g, b, t) => 'rgb(' + [
      (n >> 16) * (1 - t) + r * t,
      (n >> 8 & 255) * (1 - t) + g * t,
      (n & 255) * (1 - t) + b * t
    ].map(Math.round).join(',') + ')';
    const paint = {
      sun: mix(255, 217, 156, .74), sky: mix(255, 146, 121, .45),
      base: hex, mid: mix(45, 2, 41, .36), low: mix(28, 0, 37, .65),
      dark: mix(9, 5, 26, .82), rim: mix(255, 255, 220, .86)
    };
    colors.set(hex, paint);
    return paint;
  }

  window.drawCar = function drawCar(ctx, cx, bottomY, width, color = '#f03229',
                                    steering = 0, braking = false, boosting = false, traffic = false, plate = 'KAGE') {
    if (width <= 0) return;
    const c = enamel(color);
    const turn = Math.max(-1, Math.min(1, steering));
    const scale = width / 800;
    const fill = (d, f, edge, line = 2) => {
      if (!paths.has(d)) paths.set(d, new Path2D(d));
      const path = paths.get(d);
      if (f) {
        ctx.fillStyle = f;
        ctx.fill(path);
      }
      if (edge) {
        ctx.strokeStyle = edge;
        ctx.lineWidth = line;
        ctx.stroke(path);
      }
    };
    const oval = (x, y, rx, ry, f) => {
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = f;
      ctx.fill();
    };
    const gradient = (y0, y1, ...stops) => {
      const g = ctx.createLinearGradient(0, y0, 0, y1);
      stops.forEach((v, i) => g.addColorStop(i / (stops.length - 1), v));
      return g;
    };
    const halo = (x, y, rx, ry, color) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(rx, ry);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
      g.addColorStop(0, color);
      g.addColorStop(1, color.slice(0, 7) + '00');
      oval(0, 0, 1, 1, g);
      ctx.restore();
    };
    const pair = fn => {
      ctx.save();
      fn(1);
      ctx.scale(-1, 1);
      fn(-1);
      ctx.restore();
    };

    ctx.save();
    ctx.translate(cx, bottomY);
    ctx.scale(scale, scale);
    ctx.translate(0, -416);
    ctx.lineJoin = 'round';
    halo(0, 400, 500, 62, '#030116e5');
    oval(0, 399, 389, 20, '#040314a6');
    if (braking) pair(() => halo(244, 418, 193, 40, '#ff182c8a'));
    if (boosting) halo(0, 417, 470, 72, '#14dcffad');

    // Cambered tires and the central undertray.
    fill('M-311 300 H311 L272 388 Q0 403 -272 388Z', ink);
    pair(() => {
      fill('M267 312 L372 300 L370 396 Q369 413 356 415 H282 Q267 414 266 397Z', '#050511');
      fill('M353 353 L370 352 L367 398 L363 407 L363 368 L356 401Z', '#29203c');
      fill('M277 371 L283 372 L284 408 L278 402Z M339 371 H343 L342 410 H338Z', '#211b31');
    });

    // The body leans and yaws around its rear axle, leaving tire contact fixed.
    ctx.transform(1, turn * .014, -turn * .104, 1, turn * 31, braking ? -2 : 0);
    pair(() => {
      fill('M294 140 L317 112 L318 96 Q337 80 374 90 L379 96 L374 113 L332 121 L324 143Z',
        gradient(87, 116, c.sun, c.base, c.low, ink), ink, 4);
      fill('M324 102 Q348 96 375 99 L372 111 L327 116Z', '#1c142d');
      fill('M329 105 L373 100 L369 107 L355 106 L330 112Z', '#926085');
    });
    fill('M-394 282 L-384 208 Q-382 178 -357 155 L-315 127 L-245 34 Q-233 12 -194 9 Q0 -4 194 9 Q233 12 245 34 L315 127 L357 155 Q382 178 384 208 L394 282 L382 354 L348 370 L-348 370 L-382 354Z',
      gradient(4, 225, c.sun, c.base, c.mid, c.sky, c.low), ink, 5);
    fill('M-230 27 Q-219 14 -181 13 Q8 0 193 13 L217 23 Q0 9 -230 27Z', c.rim);
    fill('M-185 22 Q-44 14 160 20 L196 25 Q-29 20 -222 36Z', c.sky);
    pair(() => {
      fill('M237 39 L311 132 L355 159 L282 156Z', ink);
      fill('M253 66 L305 132 L286 131Z', '#623c66');
      fill('M211 30 L239 43 L281 133 L260 144Z', c.sky);
      fill('M222 34 L231 38 L274 137 L268 130Z', c.rim);
    });

    // Tinted rear glass, reflected sky and distant headrests.
    fill('M-261 141 L-217 44 Q-212 31 -189 30 Q0 21 189 30 Q212 31 217 44 L261 141 Q130 157 -261 141Z',
      gradient(27, 146, '#201834', '#684362', '#332344', '#16132d', ink), ink, 6);
    fill('M-204 39 Q-118 29 179 34 L203 39 L118 39 L38 47 L-81 48 L-114 54 L-211 54Z', '#ffbb9d94');
    fill('M-212 56 L-40 48 L-82 59 L62 51 L53 55 L213 44 L219 59 L58 66 L-83 69 L-224 80Z', '#ff8e853c');
    fill('M-225 83 L-31 75 L-152 84 L19 80 L171 66 L100 79 L229 74 L244 117 L-241 123Z', '#352644');
    pair(() => {
      fill('M56 136 L66 115 L88 108 L92 87 Q121 78 150 86 L157 107 L191 116 L202 137Z', '#0d0c20');
      fill('M90 88 Q126 79 149 87 L152 91 Q123 87 90 91Z', '#665174');
    });
    fill('M-253 134 Q0 143 253 134 L245 145 Q0 157 -245 145Z', '#08091b');

    // Arched quarter panels, short deck and the rolled metal trunk lip.
    fill('M-378 192 Q-363 151 -310 137 L-264 136 Q0 149 264 136 L310 137 Q363 151 378 192 L352 280 L-352 280Z',
      gradient(137, 215, c.mid, c.base, c.sky, c.base));
    pair(() => {
      fill('M189 153 L257 138 L317 132 L367 169 L379 201 L361 190 L302 174Z', c.mid);
      fill('M243 155 L295 135 L312 135 L357 159 L369 179 L340 157 L313 149Z', c.sun);
      fill('M272 148 L314 133 L331 141 L351 154 L319 141Z', c.rim);
      fill('M242 144 L258 148 L305 181 L285 177Z', c.low);
      fill('M341 175 L369 182 L380 203 L387 278 L356 262 L355 205Z', c.dark);
      fill('M361 183 L378 201 L384 264 L371 244Z', c.base);
      fill('M170 177 L302 179 L331 186 L316 196 L271 191Z', c.sun);
    });
    fill('M-329 187 Q0 171 329 187 L348 203 Q0 186 -348 203Z', c.base);
    fill('M-334 189 Q-30 170 334 189 L321 192 Q0 181 -321 192Z', c.sun);
    fill('M-348 199 Q0 184 348 199 L351 215 L-351 215Z', c.low);

    // Rear lamp panel.
    fill('M-355 203 Q0 191 355 203 L352 256 L325 277 L98 278 L84 269 H-84 L-98 278 L-325 277 L-352 256Z',
      gradient(196, 278, '#090716', '#291731', '#1c1027', '#0b0916'), ink, 5);
    fill('M-346 208 Q0 196 346 208 L335 212 Q0 204 -335 212Z', '#604057');
    fill('M-116 232 H116 L109 259 H-109Z', '#070714');
    fill('M-30 251 L-18 229 H-5 L-17 251Z M-11 251 L1 229 H14 L2 251Z M8 251 L20 229 H33 L21 251Z',
      gradient(229, 251, '#fff0c7', '#df98ac', '#806879'));

    // Bumper, side vents, black diffuser and polished tips.
    fill('M-387 250 L-348 269 L-319 278 L-109 278 L-88 269 H88 L109 278 H319 L348 269 L387 250 L396 275 L384 349 L344 369 L-344 369 L-384 349 L-396 275Z',
      gradient(268, 362, c.sky, c.base, c.mid, c.low, c.dark), ink, 4);
    fill('M-384 277 L-317 288 H-112 L-101 297 L-320 294Z M384 277 L317 288 H112 L101 297 L320 294Z', c.sun);
    fill('M-370 329 L-324 337 L-141 337 L-92 351 H92 L141 337 H324 L370 329 L359 364 L321 379 L-321 379 L-359 364Z', ink);
    fill('M-379 355 L-298 367 L-178 357 L-90 363 H90 L178 357 L298 367 L379 355 L368 374 L305 384 H-305 L-368 374Z', '#161124', ink, 4);
    pair(() => {
      fill('M388 266 L395 279 L382 347 L374 354 L372 319Z', c.dark);
      fill('M359 301 L380 290 L362 342 L343 347Z', ink);
      fill('M360 308 L373 301 L369 309Z M355 323 L367 317 L364 324Z', c.mid);
      fill('M122 315 L147 305 H312 L303 316 L158 323Z', c.low);
      fill('M161 308 L283 307 L268 312 L158 316Z', '#fe444d');
      fill('M116 286 L135 295 L299 295 L319 300 L137 301Z', c.base);
      fill('M34 356 L46 358 L50 388 H38Z M79 353 L91 355 L101 389 H87Z M129 345 L144 346 L160 387 H143Z', '#070714');
      fill('M48 360 L58 369 L59 382 L51 388Z M94 357 L103 366 L108 379 L101 389Z M147 349 L159 357 L168 374 L160 387Z', '#473853');
      fill('M168 368 L296 377 L367 366 L357 373 L299 382Z', '#654054');
      const chrome = gradient(331, 374, '#fff1bc', '#976e86', '#413559', '#aba8c5');
      for (const x of traffic ? [228] : [218, 264]) {
        oval(x, 351, 25, 23, ink);
        oval(x, 351, 22, 20, chrome);
        oval(x, 351, 17.5, 16, '#0a0816');
        oval(x, 352, 13, 12, boosting ? '#95fbff' : '#20142d');
      }
    });
    fill('M-112 276 H112 L101 329 L82 344 H-82 L-101 329Z', c.dark);
    fill('M-88 281 H88 L82 334 H-82Z', '#090b15', '#86708a', 3);
    if (!traffic) {
      const label = (String(plate ?? '').trim().toUpperCase() || 'KAGE').slice(0, 8);
      const size = label.length <= 4 ? 40 : label.length <= 6 ? 32 : 26;
      ctx.font = 'italic 900 ' + size + 'px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fff2ce';
      ctx.fillText(label, 0, 311, 146);
      pair(() => oval(72, 291, 3, 3, '#b198a4'));
    } else {
      fill('M-59 296 H59 V318 H-59Z', '#b4a6b2');
    }

    if (!traffic) {
      // Carbon rear wing and its two cast supports.
      pair(() => {
        fill('M139 164 L154 117 L152 104 L195 104 L180 112 L177 155 L202 167 H125Z', ink, '#180f26', 2);
        fill('M147 157 L163 119 H173 L160 153Z', '#50415a');
        fill('M177 159 L208 166 L192 168 L132 167Z', '#82516b');
      });
      fill('M-356 83 Q0 98 356 83 L361 107 Q0 128 -361 107Z',
        gradient(84, 114, '#604664', '#262038', '#0a0919', '#191326'), '#090817', 4);
      fill('M-353 85 Q0 98 353 85 L331 89 Q0 102 -331 89Z', '#ffc091');
      fill('M-352 103 Q0 117 352 103 L345 106 Q0 124 -345 106Z', '#4b374c');
      pair(() => {
        fill('M341 78 L373 72 L370 116 L349 123Z', ink, '#151026', 3);
        fill('M347 80 L369 74 L365 111 L354 116Z', '#37283f');
        fill('M345 78 L373 71 L370 76 L351 82Z', '#ffbc8d');
      });
    }

    // Fresnel lenses and red bloom, brighter when the brake is applied.
    pair(() => {
      if (traffic) {
        fill('M140 215 L343 211 L337 249 L300 263 H153Z', '#960d32', ink, 5);
        fill('M147 220 L335 216 L333 228 L150 232Z M153 239 L331 235 L297 254 L159 255Z',
          braking ? '#fff1bf' : '#ff4245');
        fill('M274 235 L330 234 L320 243 H274Z', '#ffceb3');
      } else {
        for (const [x, r] of [[188, 31], [281, 36]]) {
          const y = 239;
          oval(x, y, r + 5, r + 5, '#090816');
          oval(x, y, r + 2, r + 2, '#713149');
          oval(x, y, r, r, '#930521');
          oval(x, y, r - 3, r - 3, '#ff2633');
          oval(x, y, r - 7, r - 7, braking ? '#fffad5' : '#ffac78');
          oval(x, y, r - 12, r - 12, braking ? '#ff5939' : '#cf092a');
          oval(x, y, r - 16, r - 16, braking ? '#ffc082' : '#60142b');
          oval(x, y - r + 8, r * .41, 2, '#fff6d0');
        }
        fill('M113 228 H141 V238 H113Z', '#ffdbc4');
        fill('M113 243 H141 V251 H113Z', '#f36639');
      }
      halo(237, 239, braking ? 205 : 131, braking ? 118 : 58, braking ? '#ff182cab' : '#ff1c3d62');
      if (braking) fill('M124 237 L337 235 L378 238 L326 240Z', '#fff6d673');
    });
    if (braking) {
      fill('M-71 133 H71 V142 H-71Z', '#ffcf99', '#fc1037', 4);
      halo(0, 138, 123, 34, '#ff334aaf');
    }
    if (boosting) {
      const pulse = performance.now() * .042;
      pair(side => {
        halo(243, 375, 107, 84, '#00faffae');
        for (const x of [218, 264]) {
          ctx.save();
          ctx.translate(x, 351);
          ctx.scale(1, 1 + Math.sin(pulse + x + side) * .25);
          fill('M-16 0 Q0 -30 16 0 L25 68 L8 57 L0 130 L-22 73Z',
            gradient(0, 130, '#ffffff', '#24faff', '#5141ff96', '#fd42dc00'));
          fill('M-11 0 Q0 -19 11 0 L3 59Z', '#ecfffa');
          ctx.restore();
        }
      });
    }
    ctx.restore();
  };
})();

/*
  Behaviour for the site. Content lives in content.js; you should rarely need to edit this file.

  What it does:
    1. Sets up the colour combos and the picker.
    2. Builds the statement, partners sentence, images, and found objects from content.js.
    3. Lights up matching partners when a role word, a partner name, or an image is hovered.
    4. Runs the easter eggs.
    5. Makes the board draggable / scrollable in every direction (desktop only),
       and shifts the colour combo as you travel to each partner's corner.
*/
(function () {
  "use strict";

  var SITE = window.SITE;
  if (!SITE) return;

  var $ = function (id) { return document.getElementById(id); };

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function ratioOf(value) {
    if (typeof value === "number" && value > 0) return value;
    var parts = String(value || "4:3").split(":");
    var w = parseFloat(parts[0]) || 4;
    var h = parseFloat(parts[1]) || 3;
    return w / h;
  }

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  var board = window.matchMedia("(min-width: 821px)");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  var viewport = $("viewport");
  var canvas = $("canvas");
  var detail = $("detail");
  var hint = $("hint");
  var recenter = $("recenter");
  var eggCard = $("eggCard");

  var rows = [];      // { el, project }  the live partner names
  var pieces = [];    // { el, project }  (project is null for found objects)
  var roleWords = []; // { el, role }
  var projectById = {};
  var boxes = {};     // project id -> bounding box of its images on the board
  var lockedPieces = []; // { el, x, y, w, h }  images of partners marked `locked: true`

  var LOCK_SVG =
    '<svg viewBox="0 0 24 24" aria-hidden="true">' +
    '<rect x="4" y="11" width="16" height="10" rx="2"/>' +
    '<path d="M8 11V7a4 4 0 0 1 8 0v4"/>' +
    "</svg>";

  // The little car that drives under a word whose easter egg type is "drive".
  var CAR_SVG =
    '<svg class="car" viewBox="0 0 36 18" aria-hidden="true">' +
    '<rect x="15" y="0" width="6" height="3.5" rx="1.5"/>' +
    '<path d="M3 12c0-2 1-3 3-3l3-5c.5-.8 1.2-1 2-1h13c.9 0 1.6.3 2.1 1L30 9c2 0 3 1 3 3v1.5c0 .8-.7 1.5-1.5 1.5h-27C3.7 15 3 14.3 3 13.5z"/>' +
    '<circle class="wheel" cx="10" cy="14.5" r="3"/>' +
    '<circle class="wheel" cx="26" cy="14.5" r="3"/>' +
    "</svg>";

  // Furthest edges of everything on the board. Starts as the centre text block.
  var extent = { minX: -380, maxX: 380, minY: -340, maxY: 340 };

  /* ------------------------------------------------------------
     1. Colour combos
     ------------------------------------------------------------ */

  var themeById = {};
  var swatchById = {};
  var homeTheme = SITE.homeTheme || ((SITE.themes || [])[0] || {}).id;

  function setTheme(id) {
    var theme = themeById[id];
    if (!theme) return;
    var style = document.documentElement.style;
    style.setProperty("--paper", theme.paper);
    style.setProperty("--ink", theme.ink);
    style.setProperty("--accent", theme.accent);
    style.setProperty("--accent-ink", theme.accentInk);
    Object.keys(swatchById).forEach(function (key) {
      swatchById[key].classList.toggle("is-active", key === id);
      swatchById[key].setAttribute("aria-pressed", key === id ? "true" : "false");
    });
  }

  (SITE.themes || []).forEach(function (theme) {
    themeById[theme.id] = theme;
    var dot = el("button", "swatch");
    dot.type = "button";
    dot.title = theme.name || theme.id;
    dot.setAttribute("aria-label", "Colour combo: " + (theme.name || theme.id));
    dot.style.setProperty("--a", theme.paper);
    dot.style.setProperty("--b", theme.accent);
    dot.addEventListener("click", function () { setTheme(theme.id); });
    $("swatches").appendChild(dot);
    swatchById[theme.id] = dot;
  });

  setTheme(homeTheme);

  /* ------------------------------------------------------------
     2. Build the page
     ------------------------------------------------------------ */

  document.title = SITE.title || SITE.name || document.title;
  $("brand").textContent = SITE.name || "";

  (SITE.links || []).forEach(function (link) {
    var a = el("a", null, link.label);
    a.href = link.href;
    if (/^https?:/.test(link.href)) { a.target = "_blank"; a.rel = "noopener"; }
    $("links").appendChild(a);
  });

  buildStatement(SITE.statement || "", $("statement"));

  // Several images taking turns in one spot, like a GIF but built from ordinary image files
  // (so they stay sharp, stay small, and cutouts keep their clean edges).
  //   every: seconds each image stays up.   fade: false switches instantly instead of dissolving.
  function flipbook(frame, images, item) {
    frame.classList.add("flip");
    if (item.fade !== false) frame.classList.add("fade");
    images[0].classList.add("is-on");
    if (reduceMotion.matches) return;

    var current = 0;
    var every = Math.max(0.2, item.every || 2.8) * 1000;

    function next() {
      images.forEach(function (image) { image.classList.remove("was-on"); });
      images[current].classList.remove("is-on");
      images[current].classList.add("was-on"); // stays underneath while the next one arrives
      current = (current + 1) % images.length;
      images[current].classList.add("is-on");
    }

    // A random head start, so the pieces on the board do not all change on the same beat.
    setTimeout(function () { next(); setInterval(next, every); }, 600 + Math.random() * every);
  }

  // Adds one image or object to the board. `project` is null for found objects.
  function addPiece(item, project, opts) {
    var ratio = ratioOf(item.ratio);
    var w = item.w || 360;
    var h = w / ratio;
    var x = item.x || 0, y = item.y || 0;

    var fig = el("figure", "piece " + opts.className);
    fig.style.setProperty("--x", x);
    fig.style.setProperty("--y", y);
    fig.style.setProperty("--w", w);
    fig.style.setProperty("--ratio", String(ratio));
    if (item.tilt) fig.style.setProperty("--tilt", item.tilt);

    var frame = el("div", "frame");
    // `frames` is a list of images that take turns in the same spot; `src` is a single image.
    var sources = item.frames && item.frames.length ? item.frames : (item.src ? [item.src] : []);
    if (sources.length) {
      var images = sources.map(function (src, i) {
        var image = el("img");
        image.src = src;
        image.alt = i === 0 && !opts.locked ? (item.alt || opts.alt || "") : "";
        image.loading = "lazy";
        image.draggable = false;
        if (item.anchor) image.style.objectPosition = item.anchor;
        frame.appendChild(image);
        return image;
      });
      if (images.length > 1) flipbook(frame, images, item);
    } else {
      frame.appendChild(el("div", "ph", opts.locked ? "" : opts.placeholder));
    }

    // Work that is not public yet: a lock and a note sit over the image (which is blurred),
    // and on desktop the image slips away from the pointer. See "Locked pieces" further down.
    if (opts.locked) {
      fig.classList.add("locked");
      if (opts.lockedHide) fig.classList.add("hide"); // blur as well as wash
      var lock = el("div", "lock");
      lock.insertAdjacentHTML("beforeend", LOCK_SVG);
      lock.appendChild(el("span", null, opts.lockedNote || "Not public yet"));
      frame.appendChild(lock);
      lockedPieces.push({ el: fig, x: x, y: y, w: w, h: h });
      fig.addEventListener("pointerdown", function () {
        fig.classList.remove("is-nope");
        void fig.offsetWidth; // restarts the wiggle if it is already running
        fig.classList.add("is-nope");
      });
    }
    fig.appendChild(frame);

    var cap = el("figcaption");
    if (opts.captionLead) cap.appendChild(el("b", null, opts.captionLead + " "));
    cap.appendChild(document.createTextNode(opts.caption || ""));
    fig.appendChild(cap);

    $("pieces").appendChild(fig);
    pieces.push({ el: fig, project: project });

    extent.minX = Math.min(extent.minX, x);
    extent.maxX = Math.max(extent.maxX, x + w);
    extent.minY = Math.min(extent.minY, y);
    extent.maxY = Math.max(extent.maxY, y + h);

    if (project) {
      var box = boxes[project.id] || (boxes[project.id] = { minX: x, maxX: x + w, minY: y, maxY: y + h });
      box.minX = Math.min(box.minX, x);
      box.maxX = Math.max(box.maxX, x + w);
      box.minY = Math.min(box.minY, y);
      box.maxY = Math.max(box.maxY, y + h);

      // Locked pieces dodge the pointer, so hovering them is not a reliable signal. Skip it.
      if (!opts.locked) {
        fig.addEventListener("mouseenter", function () { focusOn({ project: project.id }); });
        fig.addEventListener("mouseleave", restoreFocus);
      }
    }
  }

  (SITE.projects || []).forEach(function (project) {
    projectById[project.id] = project;

    (project.images || []).forEach(function (img, i) {
      addPiece(img, project, {
        className: img.cutout ? "cutout work" : "photo work",
        locked: !!project.locked,
        lockedNote: project.lockedNote,
        lockedHide: !!project.lockedHide,
        placeholder: project.name + " / image " + (i + 1) + " / " + (img.ratio || "4:3"),
        alt: project.name + (img.caption ? ": " + img.caption : ""),
        captionLead: project.name + ".",
        caption: img.caption || project.line || ""
      });
    });
  });

  // Found objects: travel photos, desk things, fruit and fauna.
  (SITE.objects || []).forEach(function (obj) {
    addPiece(obj, null, {
      className: "object " + (obj.kind === "cutout" ? "cutout" : "photo"),
      placeholder: obj.label || "",
      alt: (obj.caption || obj.label || "").replace(/\n/g, ", "),
      caption: obj.caption || obj.label || ""
    });
  });

  // The partners sentence is built after the partners themselves, so its names can find them.
  buildStatement(SITE.partners || "", $("partners"));

  // Turns "[word](role:x)", "[word](egg:x)", and "[name](project:x)" into interactive words.
  function buildStatement(text, into) {
    var pattern = /\[([^\]]+)\]\((role|egg|project):([\w-]+)\)/g;
    var last = 0;
    var match;
    while ((match = pattern.exec(text))) {
      if (match.index > last) into.appendChild(document.createTextNode(text.slice(last, match.index)));
      var word = match[2] === "role" ? roleWord(match[1], match[3])
        : match[2] === "egg" ? eggWord(match[1], match[3])
        : projectWord(match[1], match[3]);
      into.appendChild(word);
      last = pattern.lastIndex;
    }
    if (last < text.length) into.appendChild(document.createTextNode(text.slice(last)));
  }

  // A partner name inside the partners sentence.
  function projectWord(label, id) {
    var project = projectById[id];
    if (!project) return document.createTextNode(label);

    var word = el("button", "word word-project", label);
    word.type = "button";
    rows.push({ el: word, project: project });

    word.addEventListener("mouseenter", function () { focusOn({ project: id }); });
    word.addEventListener("mouseleave", restoreFocus);
    word.addEventListener("focus", function () { focusOn({ project: id }); });
    word.addEventListener("blur", restoreFocus);
    word.addEventListener("click", function () { goToProject(id); });
    return word;
  }

  /* ------------------------------------------------------------
     3. Lighting things up
     ------------------------------------------------------------ */

  var pinnedRole = null; // a role word that was clicked stays on until clicked again

  function roleWord(label, role) {
    var word = el("button", "word word-role", label);
    word.type = "button";
    word.setAttribute("aria-pressed", "false");
    roleWords.push({ el: word, role: role });

    word.addEventListener("mouseenter", function () { focusOn({ role: role }); });
    word.addEventListener("mouseleave", restoreFocus);
    word.addEventListener("focus", function () { focusOn({ role: role }); });
    word.addEventListener("blur", restoreFocus);
    word.addEventListener("click", function () {
      pinnedRole = pinnedRole === role ? null : role;
      restoreFocus();
    });
    return word;
  }

  function restoreFocus() { focusOn({ role: pinnedRole }); }

  // focusOn({ role }) lights every partner tagged with that role.
  // focusOn({ project }) lights one partner. focusOn({}) clears everything.
  // Found objects step back whenever anything is lit.
  function focusOn(target) {
    var role = target.role || null;
    var projectId = target.project || null;
    var active = !!(role || projectId);

    function matches(project) {
      if (!project) return false;
      if (projectId) return project.id === projectId;
      if (role) return (project.tags || []).indexOf(role) !== -1;
      return false;
    }

    rows.concat(pieces).forEach(function (item) {
      var hit = matches(item.project);
      item.el.classList.toggle("is-lit", active && hit);
      item.el.classList.toggle("is-dim", active && !hit);
    });

    roleWords.forEach(function (item) {
      var on = (role && item.role === role) || (!role && pinnedRole === item.role);
      item.el.classList.toggle("is-active", !!on);
      item.el.setAttribute("aria-pressed", pinnedRole === item.role ? "true" : "false");
    });

    var text = "";
    var quote = null;
    if (projectId && projectById[projectId]) {
      text = projectById[projectId].line || "";
      quote = projectById[projectId].quote || null;
    } else if (role && SITE.roles) {
      text = SITE.roles[role] || "";
    }
    detail.textContent = text;

    // Something the partner said, under the line.
    if (quote && quote.text) {
      var block = el("span", "quote");
      block.appendChild(el("span", "quote-text", "\u201C" + quote.text + "\u201D"));
      if (quote.by) block.appendChild(el("span", "quote-by", quote.by));
      detail.appendChild(block);
    }
  }

  focusOn({});

  /* ------------------------------------------------------------
     4. Easter eggs
     ------------------------------------------------------------ */

  function eggWord(label, key) {
    var egg = (SITE.eggs || {})[key] || {};
    var word;
    if (egg.href) {
      // An egg with `href` is a real link (opens in a new tab) and still does its trick on hover.
      word = el("a", "word word-egg word-link", label);
      word.href = egg.href;
      word.target = "_blank";
      word.rel = "noopener";
      word.draggable = false;
    } else {
      word = el("span", "word word-egg", label);
      word.tabIndex = 0;
    }

    if (egg.type === "drive") {
      if (egg.image) {
        // A real picture of the car. Falls back to the little drawn one if no image is set.
        var car = el("span", "car car-photo");
        car.setAttribute("aria-hidden", "true");
        var carImage = el("img");
        carImage.src = egg.image;
        carImage.alt = "";
        carImage.draggable = false;
        car.appendChild(carImage);
        word.appendChild(car);
      } else {
        word.insertAdjacentHTML("beforeend", CAR_SVG);
      }
      return word;
    }

    // Default: a small card that follows the cursor.
    function show(x, y) {
      eggCard.textContent = "";
      if (egg.image) {
        var image = el("img");
        image.src = egg.image;
        image.alt = "";
        eggCard.appendChild(image);
      } else {
        eggCard.appendChild(el("div", "ph"));
      }
      if (egg.note && !egg.image) eggCard.appendChild(el("p", null, egg.note));
      if (egg.caption) eggCard.appendChild(el("p", null, egg.caption));
      place(x, y);
      eggCard.classList.add("is-on");
    }

    function place(x, y) {
      var cardW = 190, cardH = 300;
      var left = clamp(x + 18, 8, window.innerWidth - cardW - 8);
      var top = clamp(y + 22, 8, window.innerHeight - cardH - 8);
      eggCard.style.transform = "translate3d(" + left + "px," + top + "px,0) rotate(-2.5deg)";
    }

    function hide() { eggCard.classList.remove("is-on"); }

    word.addEventListener("mouseenter", function (e) { show(e.clientX, e.clientY); });
    word.addEventListener("mousemove", function (e) { place(e.clientX, e.clientY); });
    word.addEventListener("mouseleave", hide);
    word.addEventListener("focus", function () {
      var r = word.getBoundingClientRect();
      show(r.left, r.bottom);
    });
    word.addEventListener("blur", hide);
    return word;
  }

  /* ------------------------------------------------------------
     5. Moving around the board (desktop only)
     ------------------------------------------------------------ */

  var pos = { x: 0, y: 0, tx: 0, ty: 0 }; // x/y = where the board is, tx/ty = where it is heading
  var frame = 0;
  var MARGIN = 140;

  // Positions in content.js are drawn for a 1440px-wide window. On narrower windows the whole
  // board (text block included) shrinks by `scale`, so the nearest images still peek into view.
  var scale = 1;

  function setScale() {
    scale = clamp(window.innerWidth / 1440, 0.7, 1);
    canvas.style.setProperty("--k", scale.toFixed(4));
  }

  setScale();

  function limits() {
    var vw = window.innerWidth, vh = window.innerHeight;
    return {
      minX: Math.min(0, vw / 2 - (extent.maxX * scale + MARGIN)),
      maxX: Math.max(0, -vw / 2 - (extent.minX * scale - MARGIN)),
      minY: Math.min(0, vh / 2 - (extent.maxY * scale + MARGIN)),
      maxY: Math.max(0, -vh / 2 - (extent.minY * scale - MARGIN))
    };
  }

  function paint() {
    if (!board.matches) {
      canvas.style.transform = "";
      recenter.hidden = true;
      return;
    }
    canvas.style.transform = "translate3d(" + pos.x.toFixed(1) + "px," + pos.y.toFixed(1) + "px,0)";
    recenter.hidden = Math.abs(pos.tx) + Math.abs(pos.ty) < 60;
    dodge(); // the board may have slid a locked piece under a pointer that is standing still
  }

  /* Locked pieces: they slip out from under the pointer, so they can never quite be clicked.
     Each one is pushed directly away from the pointer, just far enough to clear it,
     and settles back once the pointer has gone. */
  var pointer = null; // last known mouse position, or null when it is off the page
  var DODGE_GAP = 26; // how close (px) the pointer gets before a piece moves

  function dodge() {
    if (!lockedPieces.length) return;
    var active = pointer && board.matches && !reduceMotion.matches && !(drag && drag.moved);
    var originX = window.innerWidth / 2 + pos.x;
    var originY = window.innerHeight / 2 + pos.y;

    lockedPieces.forEach(function (piece) {
      var dx = 0, dy = 0;
      if (active) {
        var reachX = piece.w * scale / 2 + DODGE_GAP;
        var reachY = piece.h * scale / 2 + DODGE_GAP;
        // From the pointer to the middle of the piece's resting place.
        var vx = originX + (piece.x + piece.w / 2) * scale - pointer.x;
        var vy = originY + (piece.y + piece.h / 2) * scale - pointer.y;
        if (Math.abs(vx) < reachX && Math.abs(vy) < reachY) {
          if (Math.abs(vx) < 1 && Math.abs(vy) < 1) vx = 1;
          var stretch = Math.min(reachX / Math.max(Math.abs(vx), 0.001), reachY / Math.max(Math.abs(vy), 0.001));
          dx = vx * (stretch - 1);
          dy = vy * (stretch - 1);
        }
      }
      piece.el.style.setProperty("--dx", dx.toFixed(1));
      piece.el.style.setProperty("--dy", dy.toFixed(1));
      piece.el.classList.toggle("is-dodging", dx !== 0 || dy !== 0);
    });
  }

  window.addEventListener("pointermove", function (e) {
    pointer = e.pointerType === "mouse" ? { x: e.clientX, y: e.clientY } : null;
    dodge();
  });

  document.documentElement.addEventListener("mouseleave", function () {
    pointer = null;
    dodge();
  });

  function tick() {
    frame = 0;
    pos.x += (pos.tx - pos.x) * 0.16;
    pos.y += (pos.ty - pos.y) * 0.16;
    if (Math.abs(pos.tx - pos.x) < 0.3 && Math.abs(pos.ty - pos.y) < 0.3) {
      pos.x = pos.tx;
      pos.y = pos.ty;
    } else {
      frame = requestAnimationFrame(tick);
    }
    paint();
  }

  function moveTo(x, y, instant) {
    if (!board.matches) return;
    var lim = limits();
    pos.tx = clamp(x, lim.minX, lim.maxX);
    pos.ty = clamp(y, lim.minY, lim.maxY);
    if (instant || reduceMotion.matches) {
      pos.x = pos.tx;
      pos.y = pos.ty;
      paint();
    } else if (!frame) {
      frame = requestAnimationFrame(tick);
    }
    if (Math.abs(pos.tx) + Math.abs(pos.ty) > 30) dismissHint(true);
    updateRegion();
  }

  // Which part of the board are we looking at? "home" is the centre text; otherwise the
  // partner whose images are nearest. Arriving somewhere new shifts the colour combo.
  var region = "home";

  function updateRegion() {
    var cx = -pos.tx / scale, cy = -pos.ty / scale;
    var distance = { home: Math.sqrt(cx * cx + cy * cy) };
    var nearest = "home";

    Object.keys(boxes).forEach(function (id) {
      var box = boxes[id];
      var dx = cx - (box.minX + box.maxX) / 2;
      var dy = cy - (box.minY + box.maxY) / 2;
      distance[id] = Math.sqrt(dx * dx + dy * dy);
      if (distance[id] < distance[nearest]) nearest = id;
    });

    // Only switch once we are clearly closer to the new place, so it does not flicker at borders.
    if (nearest === region || distance[nearest] + 90 > distance[region]) return;

    region = nearest;
    var project = projectById[region];
    setTheme((project && project.theme) || homeTheme);
  }

  // The swiping-hand cue. It leaves the moment the visitor moves the board,
  // or fades out by itself after a few swipes.
  var hintDone = false;

  function dismissHint(immediately) {
    if (hintDone) return;
    hintDone = true;
    if (immediately) { hint.hidden = true; return; }
    hint.classList.add("is-gone");
    setTimeout(function () { hint.hidden = true; }, 700);
  }

  setTimeout(function () { dismissHint(false); }, 9000);

  function goToProject(id) {
    var box = boxes[id];
    if (!box) return;
    if (board.matches) {
      moveTo(-scale * (box.minX + box.maxX) / 2, -scale * (box.minY + box.maxY) / 2);
      return;
    }
    // Phone: scroll down to the partner's first image.
    for (var i = 0; i < pieces.length; i++) {
      if (pieces[i].project && pieces[i].project.id === id) {
        pieces[i].el.scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth", block: "start" });
        break;
      }
    }
  }

  // Scroll wheel / trackpad: pans in both directions.
  viewport.addEventListener("wheel", function (e) {
    if (!board.matches || e.ctrlKey) return;
    e.preventDefault();
    var dx = e.deltaX, dy = e.deltaY;
    if (e.deltaMode === 1) { dx *= 16; dy *= 16; }
    if (e.shiftKey && !dx) { dx = dy; dy = 0; }
    moveTo(pos.tx - dx, pos.ty - dy);
  }, { passive: false });

  // Drag with mouse, pen, or finger.
  var drag = null;
  var suppressClick = false;

  viewport.addEventListener("pointerdown", function (e) {
    if (!board.matches || (e.pointerType === "mouse" && e.button !== 0)) return;
    drag = {
      id: e.pointerId, startX: e.clientX, startY: e.clientY,
      fromX: pos.tx, fromY: pos.ty, moved: false,
      lastX: e.clientX, lastY: e.clientY, lastT: e.timeStamp, vx: 0, vy: 0
    };
  });

  viewport.addEventListener("pointermove", function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var dx = e.clientX - drag.startX;
    var dy = e.clientY - drag.startY;

    if (!drag.moved) {
      if (Math.abs(dx) + Math.abs(dy) < 6) return;
      drag.moved = true;
      viewport.classList.add("is-dragging");
      try { viewport.setPointerCapture(e.pointerId); } catch (err) { /* older browsers */ }
      focusOn({ role: pinnedRole });
      eggCard.classList.remove("is-on");
    }

    var dt = Math.max(1, e.timeStamp - drag.lastT);
    drag.vx = 0.7 * ((e.clientX - drag.lastX) / dt) + 0.3 * drag.vx;
    drag.vy = 0.7 * ((e.clientY - drag.lastY) / dt) + 0.3 * drag.vy;
    drag.lastX = e.clientX;
    drag.lastY = e.clientY;
    drag.lastT = e.timeStamp;

    moveTo(drag.fromX + dx, drag.fromY + dy, true);
  });

  function endDrag(e) {
    if (!drag || e.pointerId !== drag.id) return;
    var finished = drag;
    drag = null;
    if (!finished.moved) return;

    viewport.classList.remove("is-dragging");
    suppressClick = true;
    setTimeout(function () { suppressClick = false; }, 0);

    // A little glide after letting go, unless the pointer had already stopped.
    if (e.type === "pointerup" && e.timeStamp - finished.lastT < 60) {
      moveTo(pos.tx + finished.vx * 220, pos.ty + finished.vy * 220);
    }
  }

  viewport.addEventListener("pointerup", endDrag);
  viewport.addEventListener("pointercancel", endDrag);

  // A drag that ends on a partner name should not count as a click on it.
  viewport.addEventListener("click", function (e) {
    if (suppressClick) { e.preventDefault(); e.stopPropagation(); }
  }, true);

  // Arrow keys.
  window.addEventListener("keydown", function (e) {
    if (!board.matches || e.metaKey || e.ctrlKey || e.altKey) return;
    var step = 140;
    if (e.key === "ArrowLeft") moveTo(pos.tx + step, pos.ty);
    else if (e.key === "ArrowRight") moveTo(pos.tx - step, pos.ty);
    else if (e.key === "ArrowUp") moveTo(pos.tx, pos.ty + step);
    else if (e.key === "ArrowDown") moveTo(pos.tx, pos.ty - step);
    else return;
    e.preventDefault();
  });

  recenter.addEventListener("click", function () { moveTo(0, 0); });

  window.addEventListener("resize", function () {
    setScale();
    if (board.matches) moveTo(pos.tx, pos.ty, true);
    else paint();
  });

  function onModeChange() {
    pos.x = pos.y = pos.tx = pos.ty = 0;
    region = "home";
    setTheme(homeTheme);
    paint();
  }
  if (board.addEventListener) board.addEventListener("change", onModeChange);
  else if (board.addListener) board.addListener(onModeChange);

  paint();
})();

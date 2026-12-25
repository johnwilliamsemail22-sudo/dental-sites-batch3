/* AUTO-SCROLLING + SWIPEABLE FAN CAROUSEL */
    let activeFan = (typeof window.INITIAL_FAN === "number" ? window.INITIAL_FAN : 2);
    let autoPlay = true;
    let isHoveringFan = false;
    let fanTimer = null;
    const fanStage = document.getElementById('fanStage');
    const fanDots = document.getElementById('fanDots');
    const autoToggle = document.getElementById('autoToggle');
    const autoLabel = document.getElementById('autoLabel');

    function renderFan() {
      const mobile = window.innerWidth <= 520;
      const spread = mobile ? 148 : 225;
      fanStage.innerHTML = TREATMENTS.map((t, i) => {
        let offset = i - activeFan;
        if (offset > 2) offset -= TREATMENTS.length;
        if (offset < -2) offset += TREATMENTS.length;
        const abs = Math.abs(offset);
        const tx = offset * spread;
        const ty = abs * (mobile ? 18 : 26);
        const rot = offset * (mobile ? 7 : 8.5);
        const scale = abs === 0 ? 1 : abs === 1 ? 0.88 : 0.76;
        const z = 10 - abs;
        const opacity = abs > 2 ? 0 : abs === 2 ? 0.58 : 1;
        return `
          <button type="button" class="fan-card ${abs === 0 ? 'active-card' : ''}" data-idx="${i}"
            style="transform: translate(${tx}px, ${ty}px) rotate(${rot}deg) scale(${scale}); z-index: ${z}; opacity: ${opacity};"
            aria-label="Explore ${t.title}">
            <img src="${t.img}" alt="${t.title}" />
            <div class="fan-card-top">
              <div>
                <div class="fan-card-title">${t.title}</div>
                <div class="fan-card-sub">${t.sub}</div>
              </div>
              <span class="fan-card-arrow" aria-hidden="true">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
              </span>
            </div>
            <div class="fan-card-bottom">
              <span class="fan-tag">${t.tag}</span>
              <span>${abs === 0 ? 'Tap for details' : 'Tap to center'}</span>
            </div>
          </button>`;
      }).join('');

      fanDots.innerHTML = TREATMENTS.map((t, i) =>
        `<button type="button" class="fan-dot ${i === activeFan ? 'active' : ''}" data-dot="${i}" aria-label="Show ${t.title}"></button>`
      ).join('');

      fanStage.querySelectorAll('.fan-card').forEach(card => {
        card.addEventListener('click', () => {
          if (dragMoved) return;
          const idx = Number(card.dataset.idx);
          if (idx === activeFan) openDetailModal(TREATMENTS[idx]);
          else { activeFan = idx; renderFan(); resetAuto(); }
        });
      });
      fanDots.querySelectorAll('.fan-dot').forEach(dot => {
        dot.addEventListener('click', () => { activeFan = Number(dot.dataset.dot); renderFan(); resetAuto(); });
      });
    }

    function startAuto() {
      clearInterval(fanTimer);
      fanStage.classList.toggle('paused', !autoPlay || isHoveringFan);
      if (!autoPlay) return;
      fanTimer = setInterval(() => {
        if (!isHoveringFan && !document.querySelector('.modal-backdrop.open')) {
          activeFan = (activeFan + 1) % TREATMENTS.length;
          renderFan();
        }
      }, 3400);
    }
    function resetAuto() { if (autoPlay) startAuto(); }

    autoToggle.addEventListener('click', () => {
      autoPlay = !autoPlay;
      autoLabel.textContent = autoPlay ? 'Auto-scroll: On' : 'Auto-scroll: Paused';
      autoToggle.setAttribute('aria-pressed', autoPlay ? 'false' : 'true');
      startAuto();
    });
    fanStage.addEventListener('mouseenter', () => { isHoveringFan = true; fanStage.classList.add('paused'); });
    fanStage.addEventListener('mouseleave', () => { isHoveringFan = false; if (autoPlay) fanStage.classList.remove('paused'); });

    /* Drag & Touch Swipe */
    let pointerStartX = null;
    let dragMoved = false;
    fanStage.addEventListener('pointerdown', e => {
      pointerStartX = e.clientX;
      dragMoved = false;
      isHoveringFan = true;
      fanStage.classList.add('paused');
    });
    window.addEventListener('pointerup', e => {
      if (pointerStartX === null) return;
      const dx = e.clientX - pointerStartX;
      if (Math.abs(dx) > 42) {
        dragMoved = true;
        activeFan = dx < 0
          ? (activeFan + 1) % TREATMENTS.length
          : (activeFan - 1 + TREATMENTS.length) % TREATMENTS.length;
        renderFan();
        resetAuto();
        setTimeout(() => { dragMoved = false; }, 60);
      }
      pointerStartX = null;
      isHoveringFan = false;
      if (autoPlay) fanStage.classList.remove('paused');
    });

    document.getElementById('fanPrev').addEventListener('click', () => {
      activeFan = (activeFan - 1 + TREATMENTS.length) % TREATMENTS.length;
      renderFan(); resetAuto();
    });
    document.getElementById('fanNext').addEventListener('click', () => {
      activeFan = (activeFan + 1) % TREATMENTS.length;
      renderFan(); resetAuto();
    });
    window.addEventListener('resize', () => renderFan());

    /* TECH NODES */
    let activeTech = TECH_NODES[0].id;
    function renderTech() {
      const makeNode = n => `
        <button type="button" class="tech-node ${n.id === activeTech ? 'active' : ''}" data-tech="${n.id}">
          <div class="tech-node-head"><span class="node-dot"></span><span>${n.title}</span></div>
          <p>${n.short}</p>
          <span class="more">Details <span>&rarr;</span></span>
        </button>`;
      document.getElementById('techColLeft').innerHTML = TECH_NODES.filter(n => n.side === 'left').map(makeNode).join('');
      document.getElementById('techColRight').innerHTML = TECH_NODES.filter(n => n.side === 'right').map(makeNode).join('');
      const cur = TECH_NODES.find(n => n.id === activeTech);
      const bar = document.getElementById('techDetailBar');
      document.getElementById('techDetailTitle').textContent = cur.title;
      document.getElementById('techDetailDesc').textContent = cur.desc;
      bar.classList.remove('flash'); void bar.offsetWidth; bar.classList.add('flash');
      document.querySelectorAll('[data-tech]').forEach(btn => {
        btn.addEventListener('click', () => { activeTech = btn.dataset.tech; renderTech(); });
      });
    }
    document.getElementById('techDetailBtn').addEventListener('click', () => {
      const cur = TECH_NODES.find(n => n.id === activeTech);
      openWizard(cur.title);
    });

    /* DETAIL MODAL */
    function openDetailModal(t) {
      document.getElementById('detailBody').innerHTML = `
        <span class="pill-tag"><span class="dot"></span>${t.tag}</span>
        <h3 class="modal-title" id="detailTitle" style="margin-top:10px;">${t.title}</h3>
        <img class="drawer-img" src="${t.img}" alt="${t.title}" />
        <p class="modal-sub" style="margin-top:14px; font-size:14px; color:var(--ink);">${t.summary}</p>
        <div class="drawer-specs">
          <div class="drawer-spec"><small>Typical path</small><strong>${t.steps}</strong></div>
          <div class="drawer-spec"><small>Best suited for</small><strong>${t.bestFor}</strong></div>
        </div>
        <button type="button" class="btn-lime" id="detailBookBtn" style="width:100%; margin-top:18px;">
          <span>Book ${t.title} consult</span>
          <span class="plus-icon">+</span>
        </button>`;
      document.getElementById('detailBookBtn').addEventListener('click', () => {
        closeModal('detailModal');
        openWizard(t.title);
      });
      openModal('detailModal');
    }

    /* FAQ */
    const faqList = document.getElementById('faqList');
    faqList.innerHTML = FAQS.map((item, i) => `
      <div class="faq-item ${i === 0 ? 'open' : ''}">
        <button type="button" class="faq-q" aria-expanded="${i === 0 ? 'true' : 'false'}">
          <span>${item.q}</span>
          <span class="faq-plus" aria-hidden="true">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>
          </span>
        </button>
        <div class="faq-a" style="max-height:${i === 0 ? '200px' : '0px'};">
          <div class="faq-a-inner">${item.a}</div>
        </div>
      </div>`).join('');
    faqList.querySelectorAll('.faq-q').forEach(btn => {
      btn.addEventListener('click', () => {
        const parent = btn.closest('.faq-item');
        const ans = parent.querySelector('.faq-a');
        const isOpen = parent.classList.contains('open');
        faqList.querySelectorAll('.faq-item').forEach(el => {
          el.classList.remove('open');
          el.querySelector('.faq-q').setAttribute('aria-expanded', 'false');
          el.querySelector('.faq-a').style.maxHeight = '0px';
        });
        if (!isOpen) {
          parent.classList.add('open');
          btn.setAttribute('aria-expanded', 'true');
          ans.style.maxHeight = ans.scrollHeight + 'px';
        }
      });
    });

    /* QUIZ */
    const QUIZ_STEPS = [
      { q: 'What is your main goal right now?', opts: ['Brighter, cleaner smile', 'Replace a missing tooth', 'Straighten crowded teeth', 'Fix pain or a chip'] },
      { q: 'How urgent does it feel?', opts: ['Soon — it bothers me', 'Within the next month', 'Just exploring options', 'Routine checkup'] },
      { q: 'What matters most in your visit?', opts: ['Gentle, calm pace', 'Fastest clear timeline', 'Natural cosmetic look', 'Long-term durability'] }
    ];
    let quizStep = 0; let quizAnswers = ['', '', ''];
    const quizBox = document.getElementById('quizBox');
    function getQuizRec() {
      const g = quizAnswers[0];
      if (g === 'Replace a missing tooth') return { title: 'Dental Implant Consultation', desc: 'A calm planning visit to check bone support, walk through titanium implant options, and map your timeline.' };
      if (g === 'Straighten crowded teeth') return { title: 'Clear Aligner Smile Preview', desc: 'A quick scan to see how removable clear aligners could straighten your smile comfortably.' };
      if (g === 'Fix pain or a chip') return { title: 'Urgent Comfort Exam', desc: 'Focused exam to find the cause quickly and lay out conservative, comfortable repair choices.' };
      return { title: 'Whitening & Smile Refresh', desc: 'A checkup plus tailored whitening or veneer options matched to your natural tooth shade.' };
    }
    function renderQuiz() {
      if (quizStep >= QUIZ_STEPS.length) {
        const rec = getQuizRec();
        quizBox.innerHTML = `
          <div class="quiz-result-card wiz-card">
            <span class="rec-tag">Recommended starting point</span>
            <h3>${rec.title}</h3>
            <p>${rec.desc}</p>
            <div style="margin-top:18px; display:flex; flex-wrap:wrap; gap:10px;">
              <button type="button" class="btn-lime" id="quizBookBtn"><span>Book this visit</span><span class="plus-icon">+</span></button>
              <button type="button" class="btn-outline" id="quizRestartBtn">Try again</button>
            </div>
          </div>`;
        document.getElementById('quizBookBtn').addEventListener('click', () => openWizard(rec.title));
        document.getElementById('quizRestartBtn').addEventListener('click', () => { quizStep = 0; quizAnswers = ['', '', '']; renderQuiz(); });
        return;
      }
      const cur = QUIZ_STEPS[quizStep];
      const pct = ((quizStep + 1) / QUIZ_STEPS.length) * 100;
      quizBox.innerHTML = `
        <div class="wiz-card">
          <div class="quiz-top">
            <span class="quiz-progress-label">Question ${quizStep + 1} of ${QUIZ_STEPS.length}</span>
            <div class="quiz-bar"><div class="quiz-bar-fill" style="width:${pct}%"></div></div>
          </div>
          <div class="quiz-question">${cur.q}</div>
          <div class="quiz-options">
            ${cur.opts.map(o => `<button type="button" class="quiz-opt ${quizAnswers[quizStep] === o ? 'selected' : ''}" data-qopt="${o}">${o}</button>`).join('')}
          </div>
        </div>
        <div class="quiz-nav">
          <button type="button" class="btn-outline" id="quizBack" ${quizStep === 0 ? 'style="visibility:hidden;"' : ''}>Back</button>
          <button type="button" class="btn-lime" id="quizNext" ${quizAnswers[quizStep] ? '' : 'style="opacity:0.6;"'}>
            <span>${quizStep === QUIZ_STEPS.length - 1 ? 'See match' : 'Next'}</span><span class="plus-icon">&rarr;</span>
          </button>
        </div>`;
      quizBox.querySelectorAll('[data-qopt]').forEach(btn => btn.addEventListener('click', () => { quizAnswers[quizStep] = btn.dataset.qopt; renderQuiz(); }));
      document.getElementById('quizBack').addEventListener('click', () => { if (quizStep > 0) { quizStep--; renderQuiz(); } });
      document.getElementById('quizNext').addEventListener('click', () => { if (!quizAnswers[quizStep]) quizAnswers[quizStep] = cur.opts[0]; quizStep++; renderQuiz(); });
    }
    document.getElementById('quizResetTop').addEventListener('click', () => { quizStep = 0; quizAnswers = ['', '', '']; renderQuiz(); });

    /* MODALS */
    function openModal(id) { document.getElementById(id).classList.add('open'); document.body.style.overflow = 'hidden'; }
    function closeModal(id) { document.getElementById(id).classList.remove('open'); document.body.style.overflow = ''; }
    document.querySelectorAll('[data-close-modal]').forEach(b => b.addEventListener('click', () => closeModal(b.dataset.closeModal)));
    document.querySelectorAll('.modal-backdrop').forEach(bd => bd.addEventListener('click', e => { if (e.target === bd) closeModal(bd.id); }));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') document.querySelectorAll('.modal-backdrop.open').forEach(m => closeModal(m.id)); });

    /* NEW PATIENT FORM */
    function bindNewPatientForm() {
      const form = document.getElementById('npForm');
      if (!form) return;
      form.addEventListener('submit', e => {
        e.preventDefault();
        const name = document.getElementById('npName').value.trim();
        const phone = document.getElementById('npPhone').value.trim();
        const email = document.getElementById('npEmail').value.trim();
        const reason = document.getElementById('npReason').value;
        const time = document.getElementById('npTime').value;
        let ok = true;
        const setErr = (id, bad) => { document.getElementById(id).classList.toggle('invalid', bad); if (bad) ok = false; };
        setErr('fieldName', name.length < 2);
        setErr('fieldPhone', phone.length > 0 && phone.replace(/\D/g, '').length < 7);
        setErr('fieldEmail', !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email));
        setErr('fieldReason', !reason);
        setErr('fieldTime', !time);
        if (!ok) return;
        document.getElementById('npContent').innerHTML = `
          <div class="success-box">
            <div class="check-circle" aria-hidden="true">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#111312" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path class="check-path" d="M20 6L9 17l-5-5"/></svg>
            </div>
            <h3 class="modal-title" style="padding:0;">Demo request ready, ${name.split(' ')[0]}!</h3>
            <p class="modal-sub" style="margin-top:8px;">Preview for <strong>${reason}</strong> (${time}). No data was sent externally.</p>
            <div class="demo-banner" style="margin-top:16px; text-align:left;">
              Email: ${email}${phone ? ' &middot; Phone: ' + phone : ' &middot; Phone: omitted (optional)'}<br/>
              ${PRACTICE_NAME} &middot; ${PRACTICE_PHONE}
            </div>
            <button type="button" class="btn-lime" id="npDoneBtn" style="margin-top:18px; width:100%;">Back to site</button>
          </div>`;
        document.getElementById('npDoneBtn').addEventListener('click', () => closeModal('newPatientModal'));
      });
    }
    document.querySelectorAll('[data-open-new-patient]').forEach(btn => btn.addEventListener('click', () => {
      document.getElementById('mobileMenu').classList.remove('open');
      openModal('newPatientModal');
    }));

    /* BOOKING WIZARD */
    let wizStep = 1;
    let wizData = { goal: '', vibe: '', time: '', name: '', email: '' };
    function openWizard(pre) {
      wizStep = 1; wizData = { goal: pre || '', vibe: '', time: '', name: '', email: '' };
      document.getElementById('mobileMenu').classList.remove('open');
      renderWizard(); openModal('wizardModal');
    }
    function renderWizard() {
      const body = document.getElementById('wizBody');
      const total = 4; const pct = (wizStep / total) * 100;
      if (wizStep === 5) {
        body.innerHTML = `
          <div class="success-box">
            <div class="check-circle" aria-hidden="true">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#111312" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path class="check-path" d="M20 6L9 17l-5-5"/></svg>
            </div>
            <h3 class="modal-title" style="padding:0;">You are all set, ${wizData.name || 'friend'}!</h3>
            <p class="modal-sub">Preview request logged for <strong>${wizData.goal}</strong> &mdash; ${wizData.time}.</p>
            <div class="demo-banner" style="margin-top:16px; text-align:left;">
              Style preference: ${wizData.vibe || 'Calm & unhurried'}<br/>
              Demo confirmation only &mdash; nothing was transmitted to ${PRACTICE_NAME}.
            </div>
            <button type="button" class="btn-lime" id="wizDoneBtn" style="margin-top:18px; width:100%;">Done</button>
          </div>`;
        document.getElementById('wizDoneBtn').addEventListener('click', () => closeModal('wizardModal'));
        return;
      }
      let content = '';
      if (wizStep === 1) {
        const opts = ['Checkup & cleaning', 'Dental implants', 'Clear aligners / veneers', 'Teeth whitening', 'Something hurts'];
        content = `<h3 class="modal-title" id="wizTitle">What brings you in?</h3><p class="modal-sub">Pick the closest match &mdash; you can tweak it later.</p><div class="wiz-choices">${opts.map(o => `<button type="button" class="wiz-choice ${wizData.goal === o ? 'selected' : ''}" data-wiz-goal="${o}"><span>${o}</span><span>&rarr;</span></button>`).join('')}</div>`;
      } else if (wizStep === 2) {
        const opts = ['Extra gentle & unhurried', 'Quick & straight to the point', 'Walk me through every detail'];
        content = `<h3 class="modal-title" id="wizTitle">What visit vibe do you prefer?</h3><p class="modal-sub">Helps the team make chair time feel effortless.</p><div class="wiz-choices">${opts.map(o => `<button type="button" class="wiz-choice ${wizData.vibe === o ? 'selected' : ''}" data-wiz-vibe="${o}"><span>${o}</span><span>&rarr;</span></button>`).join('')}</div>`;
      } else if (wizStep === 3) {
        const opts = ['Weekday morning', 'Weekday afternoon', 'First open slot', 'Just browsing for now'];
        content = `<h3 class="modal-title" id="wizTitle">When works best?</h3><p class="modal-sub">Choose a rough window &mdash; no pressure yet.</p><div class="wiz-choices">${opts.map(o => `<button type="button" class="wiz-choice ${wizData.time === o ? 'selected' : ''}" data-wiz-time="${o}"><span>${o}</span><span>&rarr;</span></button>`).join('')}</div>`;
      } else {
        content = `<h3 class="modal-title" id="wizTitle">Last step &mdash; where should we send it?</h3><p class="modal-sub">Demo preview only. Phone is not required.</p><div class="form-grid"><div class="field" id="wizNameField"><label for="wizNameInput">First name</label><input type="text" id="wizNameInput" value="${wizData.name}" placeholder="e.g. Alex" /><div class="field-error">Please enter your name.</div></div><div class="field" id="wizEmailField"><label for="wizEmailInput">Email address</label><input type="email" id="wizEmailInput" value="${wizData.email}" placeholder="alex@example.com" /><div class="field-error">Please enter a valid email.</div></div></div>`;
      }
      body.innerHTML = `<div class="wiz-progress"><span class="wiz-label">${wizStep} of ${total}</span><div class="quiz-bar"><div class="quiz-bar-fill" style="width:${pct}%"></div></div></div><div class="wiz-card">${content}</div><div class="wiz-footer"><button type="button" class="btn-outline" id="wizBackBtn" ${wizStep === 1 ? 'style="visibility:hidden;"' : ''}>Back</button><button type="button" class="btn-lime" id="wizNextBtn"><span>${wizStep === 4 ? 'Finish demo' : 'Next'}</span><span class="plus-icon">&rarr;</span></button></div>`;
      body.querySelectorAll('[data-wiz-goal]').forEach(b => b.addEventListener('click', () => { wizData.goal = b.dataset.wizGoal; wizStep = 2; renderWizard(); }));
      body.querySelectorAll('[data-wiz-vibe]').forEach(b => b.addEventListener('click', () => { wizData.vibe = b.dataset.wizVibe; wizStep = 3; renderWizard(); }));
      body.querySelectorAll('[data-wiz-time]').forEach(b => b.addEventListener('click', () => { wizData.time = b.dataset.wizTime; wizStep = 4; renderWizard(); }));
      document.getElementById('wizBackBtn').addEventListener('click', () => { if (wizStep > 1) { wizStep--; renderWizard(); } });
      document.getElementById('wizNextBtn').addEventListener('click', () => {
        if (wizStep === 1) { if (!wizData.goal) wizData.goal = 'Checkup & cleaning'; wizStep = 2; }
        else if (wizStep === 2) { if (!wizData.vibe) wizData.vibe = 'Extra gentle & unhurried'; wizStep = 3; }
        else if (wizStep === 3) { if (!wizData.time) wizData.time = 'Weekday morning'; wizStep = 4; }
        else {
          const n = document.getElementById('wizNameInput').value.trim();
          const em = document.getElementById('wizEmailInput').value.trim();
          const badN = n.length < 1;
          const badE = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em);
          document.getElementById('wizNameField').classList.toggle('invalid', badN);
          document.getElementById('wizEmailField').classList.toggle('invalid', badE);
          if (badN || badE) return;
          wizData.name = n; wizData.email = em; wizStep = 5;
        }
        renderWizard();
      });
    }
    document.querySelectorAll('[data-open-wizard]').forEach(btn => btn.addEventListener('click', () => openWizard('')));

    /* MOBILE MENU */
    const menuToggle = document.getElementById('menuToggle');
    const mobileMenu = document.getElementById('mobileMenu');
    menuToggle.addEventListener('click', () => {
      const open = mobileMenu.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => mobileMenu.classList.remove('open')));

    /* SCROLL EFFECTS: Progress bar, sticky pill, watermark drift */
    const stickyPill = document.getElementById('stickyPill');
    const scrollProgress = document.getElementById('scrollProgress');
    const wmWord = document.getElementById('watermarkWord');
    const onScroll = () => {
      const y = window.scrollY;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollProgress.style.width = ((y / max) * 100).toFixed(1) + '%';
      stickyPill.classList.toggle('visible', y > 240);
      if (wmWord) {
        const shift = ((y * 0.06) % 90) - 45;
        wmWord.style.transform = `translateX(calc(-50% + ${shift.toFixed(1)}px))`;
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    /* Subtle Hero Mouse Parallax */
    const heroCard = document.getElementById('heroCard');
    const heroPortrait = document.getElementById('heroPortrait');
    if (heroCard && heroPortrait && window.matchMedia('(pointer: fine)').matches) {
      heroCard.addEventListener('mousemove', e => {
        const r = heroCard.getBoundingClientRect();
        const x = ((e.clientX - r.left) / r.width - 0.5) * 10;
        const y = ((e.clientY - r.top) / r.height - 0.5) * 6;
        heroPortrait.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      });
      heroCard.addEventListener('mouseleave', () => { heroPortrait.style.transform = 'translate(0, 0)'; });
    }

    /* 3D Micro-Tilt on Cards */
    if (window.matchMedia('(pointer: fine)').matches) {
      document.querySelectorAll('.tilt-card').forEach(card => {
        card.addEventListener('mousemove', e => {
          const r = card.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width - 0.5;
          const py = (e.clientY - r.top) / r.height - 0.5;
          card.style.transform = `perspective(700px) rotateY(${(px * 5).toFixed(2)}deg) rotateX(${(-py * 5).toFixed(2)}deg) translateY(-3px)`;
        });
        card.addEventListener('mouseleave', () => { card.style.transform = ''; });
      });
    }

    /* SCROLL REVEAL */
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

    /* INIT */
    renderFan();
    startAuto();
    renderTech();
    renderQuiz();
    bindNewPatientForm();
    onScroll();
(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const header = document.querySelector('.site-header');
  const menuButton = document.querySelector('.menu-toggle');
  const mobileNav = document.querySelector('.mobile-nav');
  const cursor = document.querySelector('.cursor-dot');
  const form = document.querySelector('#contact-form');
  const feedback = document.querySelector('#form-feedback');
  const modal = document.querySelector('#project-modal');

  document.querySelector('#year').textContent = new Date().getFullYear();

  // Cinematic entry scene: one short intro per tab session, with keyboard and button skip.
  const intro = document.querySelector('#cinematic-intro');
  if (intro) {
    const enter = () => {
      if (intro.classList.contains('is-leaving')) return;
      intro.classList.add('is-entering');
      window.setTimeout(() => {
        intro.classList.add('is-leaving');
        window.setTimeout(() => intro.remove(), reducedMotion ? 0 : 1050);
        try { sessionStorage.setItem('akash-portfolio-intro-seen', '1'); } catch (_) { /* storage may be unavailable */ }
      }, reducedMotion ? 0 : 850);
    };
    let seen = false;
    try { seen = sessionStorage.getItem('akash-portfolio-intro-seen') === '1'; } catch (_) { /* storage may be unavailable */ }
    if (seen || reducedMotion) intro.remove();
    else {
      document.querySelector('#intro-enter')?.addEventListener('click', enter);
      document.querySelector('#intro-skip')?.addEventListener('click', enter);
      document.addEventListener('keydown', event => { if (event.key === 'Escape' && intro.isConnected) enter(); });
      window.setTimeout(enter, 4200);
    }
  }

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
  document.querySelectorAll('.reveal').forEach((element) => revealObserver.observe(element));

  const navLinks = [...document.querySelectorAll('.desktop-nav a')];
  const sections = [...document.querySelectorAll('main section[id]')];
  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) => link.classList.toggle('active', link.hash === `#${entry.target.id}`));
    });
  }, { rootMargin: '-35% 0px -55% 0px' });
  sections.forEach((section) => navObserver.observe(section));

  const updateHeader = () => header.classList.toggle('scrolled', window.scrollY > 24);
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  const closeMenu = () => {
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Open navigation');
    mobileNav.classList.remove('open');
    mobileNav.setAttribute('inert', '');
  };
  menuButton.addEventListener('click', () => {
    const opening = menuButton.getAttribute('aria-expanded') !== 'true';
    menuButton.setAttribute('aria-expanded', String(opening));
    menuButton.setAttribute('aria-label', opening ? 'Close navigation' : 'Open navigation');
    mobileNav.classList.toggle('open', opening);
    if (opening) mobileNav.removeAttribute('inert');
    else mobileNav.setAttribute('inert', '');
  });
  mobileNav.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeMenu(); });

  if (!reducedMotion && window.matchMedia('(pointer:fine)').matches) {
    window.addEventListener('pointermove', (event) => {
      cursor.style.left = `${event.clientX}px`;
      cursor.style.top = `${event.clientY}px`;
      cursor.classList.add('visible');
    }, { passive: true });
    document.addEventListener('pointerout', (event) => {
      if (!event.relatedTarget) cursor.classList.remove('visible');
    });
    document.querySelectorAll('a,button,.project-card,[role="button"]').forEach((target) => {
      target.addEventListener('pointerenter', () => cursor.classList.add('large'));
      target.addEventListener('pointerleave', () => cursor.classList.remove('large'));
    });
  }

  // Interactive stack explorer: keyboard-accessible node selection with a soft content transition.
  const stackProfiles = {
    python: { symbol:'Py', category:'PROGRAMMING / DATA ANALYSIS', title:'Python', description:'Use Python to clean, explore, and transform datasets, then turn the analysis into clear outputs.', capabilities:['Pandas','NumPy','Data cleaning','EDA','Data transformation'], related:'Customer Behaviour Analysis · Wine Quality Analyzer · Customer Churn Analysis' },
    sql: { symbol:'SQL', category:'DATABASES / QUERYING', title:'SQL', description:'Query structured data, combine relevant records, and prepare focused datasets for reporting and analysis.', capabilities:['MySQL','Data querying','Filtering & joins','Aggregation','Transformation'], related:'Customer Churn Analysis · MIS and reporting workflows' },
    excel: { symbol:'X', category:'REPORTING / SPREADSHEETS', title:'Advanced Excel', description:'Prepare dependable MIS reports, reconcile records, and summarize business information for regular review.', capabilities:['VLOOKUP · XLOOKUP','Pivot Tables','Macros','Conditional Formatting','Data Validation'], related:'Customer Behaviour Analysis Dashboard · MIS reporting experience' },
    powerbi: { symbol:'◧', category:'BUSINESS INTELLIGENCE / VISUALIZATION', title:'Power BI', description:'Translate reporting requirements into interactive dashboards that make KPIs, trends, and comparisons easier to explore.', capabilities:['KPI Cards','Trend Charts','Slicers','Drill-down','Dashboard Reporting'], related:'Customer Behaviour Analysis Dashboard · Internship reporting work' },
    ai: { symbol:'✳', category:'AI TOOLS / ASSISTED WORKFLOWS', title:'AI tools', description:'Use AI-assisted tools as a supporting layer for research, productivity, and building or explaining analytical workflows. AI supports the process; findings still need validation.', capabilities:['AI-assisted research','Prompting','Workflow support','Idea exploration','Output validation'], related:'InsightLens AI · EmotionAI · Generative AI mentoring' },
    analyst: { symbol:'⌁', category:'ANALYTICAL PRACTICE / BUSINESS CONTEXT', title:'Analyst toolkit', description:'Frame the business question, validate the underlying data, identify patterns, and communicate the implications clearly.', capabilities:['MIS preparation','EDA','Data modeling · ETL','Trend identification','Forecasting','Data storytelling'], related:'Customer Behaviour Analysis · Customer Churn Analysis · Semiconductor Yield Classification' }
  };
  const stackButtons = [...document.querySelectorAll('.stack-node')];
  const stackDetail = document.querySelector('.stack-detail');
  const stackCore = document.querySelector('#stack-core');
  const stackCategory = document.querySelector('#stack-category');
  const stackTitle = document.querySelector('#stack-title');
  const stackDescription = document.querySelector('#stack-description');
  const stackCapabilities = document.querySelector('#stack-capabilities');
  const stackRelated = document.querySelector('#stack-related');
  let stackSwitchTimer;
  const renderStackProfile = (profile) => {
    if (!stackDetail) return;
    stackCore.textContent = profile.symbol;
    stackCategory.textContent = profile.category;
    stackTitle.innerHTML = `${profile.title}<span>.</span>`;
    stackDescription.textContent = profile.description;
    stackCapabilities.replaceChildren(...profile.capabilities.map((capability, index) => {
      const tag = document.createElement('span');
      tag.textContent = capability;
      tag.style.animationDelay = `${index * 45}ms`;
      return tag;
    }));
    stackRelated.textContent = profile.related;
    const copy = stackDetail.querySelector('.stack-detail-copy');
    copy.style.animation = 'none'; void copy.offsetWidth; copy.style.animation = '';
  };
  const selectStack = (button) => {
    const profile = stackProfiles[button.dataset.stack];
    if (!profile) return;
    stackButtons.forEach((node) => {
      const active = node === button;
      node.classList.toggle('is-active', active);
      node.setAttribute('aria-pressed', String(active));
    });
    if (reducedMotion || !stackDetail) { renderStackProfile(profile); return; }
    stackDetail.classList.add('is-switching');
    window.clearTimeout(stackSwitchTimer);
    stackSwitchTimer = window.setTimeout(() => { renderStackProfile(profile); stackDetail.classList.remove('is-switching'); }, 150);
  };
  stackButtons.forEach((button) => {
    button.addEventListener('click', () => selectStack(button));
    button.addEventListener('keydown', (event) => {
      if (!['ArrowDown','ArrowUp','ArrowRight','ArrowLeft'].includes(event.key)) return;
      event.preventDefault();
      const direction = ['ArrowDown','ArrowRight'].includes(event.key) ? 1 : -1;
      const next = (stackButtons.indexOf(button) + direction + stackButtons.length) % stackButtons.length;
      stackButtons[next].focus(); selectStack(stackButtons[next]);
    });
  });

  // Project gallery filters: categories are supplied by each card's data-categories.
  document.querySelectorAll('.project-filter').forEach((chip) => chip.addEventListener('click', () => {
    const category = chip.dataset.projectFilter;
    document.querySelectorAll('.project-filter').forEach((item) => {
      const active = item === chip;
      item.classList.toggle('active', active);
      item.setAttribute('aria-pressed', String(active));
    });
    document.querySelectorAll('.project-card').forEach((card) => {
      const categories = (card.dataset.categories || '').split(/\s+/);
      const visible = category === 'all' || categories.includes(category);
      card.classList.toggle('project-filtered-out', !visible);
      card.setAttribute('aria-hidden', String(!visible));
      card.tabIndex = visible ? 0 : -1;
    });
  }));

  const projects = {
    customer: {
      kicker: 'DATA ANALYTICS · BUSINESS INTELLIGENCE', title: 'Customer Behaviour Analysis Dashboard',
      subtitle: 'A customer-segmentation-focused MIS dashboard built around purchasing patterns and customer signals.',
      body: '<h3>Business problem</h3><p>Customer, purchase, discount, review, and seasonal information can be difficult to interpret when viewed in isolation.</p><h3>Project objective</h3><p>Bring key customer signals into a single analytical view to support segmentation-focused reporting and exploration.</p><h3>Dataset &amp; understanding</h3><p>The project overview covers 3,000+ customer records, including purchasing signals, discounts, customer reviews, and seasonal patterns.</p><h3>Approach &amp; methodology</h3><p>Prepare and inspect the records, explore customer and purchasing patterns, compare relevant dimensions, and organize the findings in an MIS dashboard.</p><h3>Business relevance</h3><p>A consolidated customer view can help stakeholders frame segment-level questions, compare behaviour, and identify areas for deeper investigation. No quantified business impact is claimed.</p><h3>Project status</h3><p>Completed, as confirmed by the project owner. Dashboard artwork shown on this page is illustrative.</p>',
      tools: ['POWER BI', 'PYTHON', 'EXCEL']
    },
    insightlens: {
      kicker: 'AI / NLP · E-COMMERCE INTELLIGENCE', title: 'InsightLens AI',
      subtitle: 'A modular platform for turning e-commerce reviews into structured product and business signals.',
      body: '<h3>Business problem</h3><p>Large collections of customer reviews can contain recurring themes, changing sentiment, suspicious patterns, and product feedback that are hard to summarize manually.</p><h3>Project objective</h3><p>Organize review analytics into modular workflows for sentiment, topic, trend, suspicious-review analysis, reporting, and AI-assisted recommendations.</p><h3>Dataset &amp; understanding</h3><p>Designed for e-commerce review data with preprocessing and schema-aware workflows. No overall dataset size is stated here.</p><h3>Approach &amp; methodology</h3><p>Prepare review text, inspect available fields, analyze sentiment and topics, explore trends and suspicious signals, then assemble report-oriented summaries and recommendations.</p><h3>Business relevance</h3><p>The workflow can help teams structure customer feedback and prioritize themes for product or service investigation. No unverified model performance or business outcome is claimed.</p><h3>Project status</h3><p>Completed, as confirmed by the project owner.</p>',
      tools: ['PYTHON', 'STREAMLIT', 'PANDAS', 'SCIKIT-LEARN', 'NLP'], repo: 'https://github.com/ak-ds-ai/InsightLens-AI'
    },
    emotionai: {
      kicker: 'AI / NLP · MULTIMODAL APPLICATION', title: 'EmotionAI — Multimodal Emotion Detection',
      subtitle: 'A Python application combining facial emotion recognition and text emotion classification.',
      body: '<h3>Business problem</h3><p>Text and visual expressions provide different signals. Considering only one modality can leave useful context unexplored.</p><h3>Project objective</h3><p>Combine facial emotion recognition with text emotion classification in a multimodal application.</p><h3>Dataset &amp; data understanding</h3><p>The text workflow uses the GoEmotions RoBERTa model. Facial analysis is handled through DeepFace. No dataset size or evaluation score is asserted here.</p><h3>Approach &amp; methodology</h3><p>A Flask application coordinates the workflow, with DeepFace for facial emotion analysis and a Hugging Face GoEmotions RoBERTa model for text classification.</p><h3>Business relevance</h3><p>Demonstrates integration of computer-vision and NLP components in an application workflow. Predictions should be treated as model outputs, not definitive measures of a person’s internal state.</p><h3>Project status</h3><p>Completed, as confirmed by the project owner.</p>',
      tools: ['PYTHON', 'FLASK', 'DEEPFACE', 'HUGGING FACE', 'ROBERTA']
    },
    wine: {
      kicker: 'MACHINE LEARNING · CLASSIFICATION', title: 'Wine Quality Analyzer',
      subtitle: 'A classification workflow exploring how physicochemical properties relate to wine quality classes.',
      body: '<h3>Business problem</h3><p>Wine quality assessment can involve multiple physicochemical measurements that are not easy to compare at a glance.</p><h3>Project objective</h3><p>Build a machine learning workflow that uses physicochemical features to predict wine quality classes.</p><h3>Dataset &amp; data understanding</h3><p>The project works with physicochemical feature data. Exact row counts and class distribution are not stated here.</p><h3>Approach &amp; methodology</h3><p>Use Python data tools to inspect and prepare features, explore relationships, train a Random Forest classifier, and present the workflow through Streamlit.</p><h3>Business relevance</h3><p>Illustrates a reproducible classification workflow and feature-oriented analysis. No model accuracy or deployment outcome is claimed.</p><h3>Project status</h3><p>Completed, as confirmed by the project owner.</p>',
      tools: ['PYTHON', 'PANDAS', 'NUMPY', 'SCIKIT-LEARN', 'RANDOM FOREST', 'STREAMLIT']
    },
    semiconductor: {
      kicker: 'MACHINE LEARNING · MANUFACTURING ANALYTICS', title: 'Semiconductor Yield Classification',
      subtitle: 'A classification exploration of manufacturing data, yield patterns, and potential defect signals.',
      body: '<h3>Business problem</h3><p>Manufacturing datasets can contain complex patterns associated with yield variation and potential defect signals.</p><h3>Project objective</h3><p>Explore semiconductor manufacturing data and apply classification techniques to examine yield-related patterns.</p><h3>Dataset &amp; data understanding</h3><p>The project uses semiconductor manufacturing data. No sample count or confirmed operational outcome is stated here.</p><h3>Approach &amp; methodology</h3><p>Use Python and Pandas to inspect and prepare the data, explore patterns, and develop a Scikit-learn classification workflow.</p><h3>Business relevance</h3><p>Such analysis can help frame further investigation into process and defect signals. It is an analytical project, not a claim of factory deployment or yield improvement.</p><h3>Project status</h3><p>Completed, as confirmed by the project owner.</p>',
      tools: ['PYTHON', 'PANDAS', 'SCIKIT-LEARN', 'MACHINE LEARNING']
    },
    churn: {
      kicker: 'DATA ANALYTICS · CUSTOMER RETENTION', title: 'Customer Churn Analysis',
      subtitle: 'An analytical exploration of customer behaviour and patterns associated with customer attrition.',
      body: '<h3>Business problem</h3><p>Customer attrition can affect recurring business, and teams need a clearer view of the behaviours associated with customers leaving.</p><h3>Project objective</h3><p>Explore customer behaviour and identify patterns associated with churn that can inform retention analysis.</p><h3>Dataset &amp; data understanding</h3><p>The project uses customer data for analytical exploration. No exact dataset size or business outcome is claimed here.</p><h3>Approach &amp; methodology</h3><p>Use SQL and Python data workflows to inspect, prepare, and analyze customer records, then use visual analysis and machine learning methods to explore churn-related patterns.</p><h3>Business relevance</h3><p>Insights can help a business prioritize retention questions, investigate customer segments, and design follow-up analysis. No prevented churn or revenue impact is asserted.</p><h3>Project status</h3><p>Completed, as confirmed by the project owner.</p>',
      tools: ['PYTHON', 'SQL', 'PANDAS', 'DATA VISUALIZATION', 'MACHINE LEARNING']
    }
  };
  const openProject = (id) => {
    const project = projects[id];
    if (!project) return;
    document.querySelector('#modal-kicker').textContent = project.kicker;
    document.querySelector('#modal-title').textContent = project.title;
    document.querySelector('#modal-subtitle').textContent = project.subtitle;
    document.querySelector('#modal-body').innerHTML = project.body;
    const tools = document.querySelector('#modal-tools');
    tools.replaceChildren(...project.tools.map((name) => {
      const tag = document.createElement('span');
      tag.textContent = name;
      return tag;
    }));
    const repoLink = document.querySelector('#modal-repo-link');
    repoLink.hidden = !project.repo;
    if (project.repo) { repoLink.href = project.repo; repoLink.textContent = 'View project on GitHub ↗'; }
    modal.showModal();
  };
  document.querySelectorAll('.project-card').forEach((card) => {
    card.addEventListener('click', () => openProject(card.dataset.project));
    card.addEventListener('keydown', (event) => {
      if (event.target !== card) return;
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openProject(card.dataset.project);
      }
    });
  });
  document.querySelector('.modal-close').addEventListener('click', () => modal.close());
  modal.addEventListener('close', () => { const last = document.activeElement; if (last && last.matches('.project-card')) last.focus(); });
  modal.addEventListener('click', (event) => { if (event.target === modal) modal.close(); });

  const validation = {
    name: (value) => value.trim().length >= 2 ? '' : 'Please enter your name (at least 2 characters).',
    email: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? '' : 'Enter a valid email address.',
    subject: (value) => value.trim().length > 0 ? '' : 'Please add a subject.',
    message: (value) => value.trim().length >= 10 ? '' : 'Please add a message (at least 10 characters).'
  };
  Object.keys(validation).forEach((name) => {
    const field = form.elements.namedItem(name);
    field.addEventListener('blur', () => showFieldError(name));
    field.addEventListener('input', () => {
      if (field.classList.contains('invalid')) showFieldError(name);
    });
  });
  function showFieldError(name) {
    const field = form.elements.namedItem(name);
    const error = validation[name](field.value);
    field.classList.toggle('invalid', Boolean(error));
    field.setAttribute('aria-invalid', String(Boolean(error)));
    document.querySelector(`#${name}-error`).textContent = error;
    return !error;
  }
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const valid = Object.keys(validation).map(showFieldError).every(Boolean);
    if (!valid) {
      feedback.textContent = 'Please review the highlighted fields.';
      feedback.className = 'form-feedback error';
      form.querySelector('.invalid').focus();
      return;
    }
    const button = form.querySelector('.submit-button');
    const label = button.querySelector('.submit-label');
    button.disabled = true;
    label.textContent = 'Preparing email…';
    feedback.textContent = 'Opening your email app…';
    feedback.className = 'form-feedback';
    window.setTimeout(() => {
      const data = new FormData(form);
      const subject = encodeURIComponent(data.get('subject').trim());
      const body = encodeURIComponent(`Name: ${data.get('name').trim()}\nEmail: ${data.get('email').trim()}\n\n${data.get('message').trim()}`);
      window.location.href = `mailto:akashy9833@gmail.com?subject=${subject}&body=${body}`;
      label.textContent = 'Prepare email';
      button.disabled = false;
      feedback.textContent = 'Your email app should open with the message prepared. Send it there to complete delivery.';
      feedback.className = 'form-feedback success';
    }, 450);
  });


  // Interactive Decision Studio: demonstrates the thinking process, not fabricated outcomes.
  const scenarios = {
    sales: {
      kicker: 'SCENARIO 01 / SALES PERFORMANCE',
      title: 'What is driving the sales movement?',
      question: 'Before explaining a change in sales, I would check whether it is broad-based or concentrated in a product, channel, location, or time period.',
      one: 'Validate sales data and compare trends',
      two: 'Break down performance by product and period',
      three: 'Build a KPI view with clear movement drivers',
      tools: 'Excel · SQL · Power BI · Python'
    },
    reviews: {
      kicker: 'SCENARIO 02 / CUSTOMER VOICE',
      title: 'What are customers repeatedly telling us?',
      question: 'Mixed reviews can hide different experiences. I would organize feedback into sentiment, recurring topics, product context, and potential anomalies before suggesting action.',
      one: 'Clean review text and inspect data quality',
      two: 'Explore sentiment, themes, and suspicious patterns',
      three: 'Summarize recurring issues and product signals',
      tools: 'Python · Pandas · NLP · Streamlit'
    },
    operations: {
      kicker: 'SCENARIO 03 / REPORTING WORKFLOW',
      title: 'Which part of reporting should be simplified?',
      question: 'Slow reporting often starts with inconsistent inputs or repeated manual steps. I would map the current workflow before deciding what can be standardized or automated.',
      one: 'Map sources, owners, and recurring steps',
      two: 'Standardize fields and validate calculations',
      three: 'Create a repeatable MIS report and KPI dashboard',
      tools: 'Excel · Power Query · SQL · Power BI'
    }
  };
  const scenarioButtons = [...document.querySelectorAll('.scenario-button')];
  const scenarioFields = {
    kicker: document.querySelector('#scenario-kicker'),
    title: document.querySelector('#scenario-title'),
    question: document.querySelector('#scenario-question'),
    one: document.querySelector('#scenario-step-one'),
    two: document.querySelector('#scenario-step-two'),
    three: document.querySelector('#scenario-step-three'),
    tools: document.querySelector('#scenario-tools')
  };
  scenarioButtons.forEach((button) => button.addEventListener('click', () => {
    const item = scenarios[button.dataset.scenario];
    if (!item) return;
    scenarioButtons.forEach((candidate) => {
      const active = candidate === button;
      candidate.classList.toggle('active', active);
      candidate.setAttribute('aria-pressed', String(active));
    });
    Object.entries(scenarioFields).forEach(([key, node]) => {
      if (node) node.textContent = item[key];
    });
  }));

  // Small pointer parallax keeps the portrait composition responsive without a 3D runtime.
  const visual = document.querySelector('.hero-visual');
  if (!reducedMotion && window.matchMedia('(pointer:fine)').matches) {
    visual.addEventListener('pointermove', (event) => {
      const bounds = visual.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - .5;
      const y = (event.clientY - bounds.top) / bounds.height - .5;
      const frame = visual.querySelector('.portrait-frame');
      frame.style.setProperty('--tilt-x', `${-y * 2.2}deg`);
      frame.style.setProperty('--tilt-y', `${-7 + x * 3.2}deg`);
      frame.style.setProperty('--face-x', `${50 + x * 14}%`);
      frame.style.setProperty('--face-y', `${35 + y * 12}%`);
      frame.style.transform = `translate(-50%,-50%) rotateX(${-y * 2.2}deg) rotateY(${-7 + x * 3.2}deg)`;
      frame.classList.add('is-active');
    });
    visual.addEventListener('pointerleave', () => {
      const frame = visual.querySelector('.portrait-frame');
      frame.style.transform = '';
      frame.style.setProperty('--face-x', '50%');
      frame.style.setProperty('--face-y', '35%');
      frame.classList.remove('is-active');
    });
  }
})();

/* === Premium interaction layer === */
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer:fine)').matches;
  const progress = document.querySelector('.scroll-progress span');
  let scrollTick = false;
  const paintScroll = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? window.scrollY / max : 0;
    document.documentElement.style.setProperty('--scroll-progress', ratio.toFixed(4));
    if (progress) progress.style.transform = `scaleX(${ratio})`;
    scrollTick = false;
  };
  window.addEventListener('scroll', () => {
    if (!scrollTick) { requestAnimationFrame(paintScroll); scrollTick = true; }
  }, { passive: true });
  paintScroll();

  if (reduce) return;

  // Cursor-following ambient light. Uses CSS variables rather than layout changes.
  if (finePointer) {
    let pointerFrame = false;
    window.addEventListener('pointermove', event => {
      if (pointerFrame) return;
      pointerFrame = true;
      requestAnimationFrame(() => {
        document.documentElement.style.setProperty('--pointer-x', `${event.clientX}px`);
        document.documentElement.style.setProperty('--pointer-y', `${event.clientY}px`);
        pointerFrame = false;
      });
    }, { passive: true });

    // Subtle magnetic response for primary actions only.
    document.querySelectorAll('.button-primary,.nav-resume').forEach(button => {
      button.addEventListener('pointermove', event => {
        const r = button.getBoundingClientRect();
        const dx = (event.clientX - r.left - r.width / 2) / r.width;
        const dy = (event.clientY - r.top - r.height / 2) / r.height;
        button.style.transform = `translate(${dx * 5}px,${dy * 4}px)`;
      });
      button.addEventListener('pointerleave', () => { button.style.transform = ''; });
    });

    // Lightweight card tilt, disabled on touch devices and for keyboard interaction.
    document.querySelectorAll('.project-grid-premium .project-card,.experience-card,.skill-card').forEach(card => {
      card.addEventListener('pointermove', event => {
        const r = card.getBoundingClientRect();
        const x = (event.clientX - r.left) / r.width;
        const y = (event.clientY - r.top) / r.height;
        card.style.setProperty('--card-x', `${x * 100}%`);
        card.style.setProperty('--card-y', `${y * 100}%`);
        if (card.matches('.project-card')) {
          card.style.transform = `perspective(900px) rotateX(${(0.5-y)*3.5}deg) rotateY(${(x-0.5)*4}deg) translateY(-5px)`;
        }
      });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    });
  }

  // Fine-particle constellation in the hero; capped for predictable performance.
  const canvas = document.querySelector('.hero-particles');
  const hero = document.querySelector('.hero');
  if (!canvas || !hero || !canvas.getContext) return;
  const ctx = canvas.getContext('2d');
  let width = 0, height = 0, particles = [], raf = 0, visible = true;
  const pointer = { x: -1000, y: -1000 };
  const resize = () => {
    const rect = hero.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = rect.width; height = rect.height;
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`; canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(64, Math.max(24, Math.round(width / 20)));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width, y: Math.random() * height,
      vx: (Math.random() - .5) * .18, vy: (Math.random() - .5) * .18,
      r: Math.random() * 1.35 + .35
    }));
  };
  const draw = () => {
    if (!visible) return;
    ctx.clearRect(0, 0, width, height);
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > width) p.vx *= -1;
      if (p.y < 0 || p.y > height) p.vy *= -1;
      const dx = p.x - pointer.x, dy = p.y - pointer.y;
      const distance = Math.hypot(dx, dy);
      if (distance < 115 && distance > 0) { p.x += dx / distance * .18; p.y += dy / distance * .18; }
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(151,190,255,.58)'; ctx.fill();
      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j], d = Math.hypot(p.x - q.x, p.y - q.y);
        if (d < 105) {
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = `rgba(111,151,242,${(1 - d / 105) * .12})`;
          ctx.lineWidth = .7; ctx.stroke();
        }
      }
    }
    raf = requestAnimationFrame(draw);
  };
  if (finePointer) hero.addEventListener('pointermove', event => {
    const r = hero.getBoundingClientRect(); pointer.x = event.clientX - r.left; pointer.y = event.clientY - r.top;
  }, { passive: true });
  const visibilityObserver = new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    if (visible && !raf) draw();
    if (!visible && raf) { cancelAnimationFrame(raf); raf = 0; }
  }, { threshold: 0 });
  visibilityObserver.observe(hero);
  window.addEventListener('resize', resize, { passive: true });
  resize();
  if (visible) draw();
})();

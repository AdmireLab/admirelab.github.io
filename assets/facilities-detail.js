(() => {
  'use strict';
  const language = document.querySelector('[data-facility-language]');
  language?.addEventListener('change', () => window.AdmireI18n?.setLanguage(language.value, true));
  const root = document.getElementById('facility-detail-content');
  const dialog = document.querySelector('.facility-device-dialog');
  if (!root || !dialog) return;

  const body = dialog.querySelector('.facility-modal-body');
  const close = dialog.querySelector('.facility-modal-close');
  let opener = null;
  const text = element => element?.textContent?.trim() || '';

  function open(title, nodes = [], images = [], video = null, trigger = null) {
    opener = trigger;
    body.replaceChildren();
    const heading = document.createElement('h2');
    heading.id = 'facility-modal-title';
    heading.textContent = title;
    body.append(heading);
    if (images.length) {
      const gallery = document.createElement('div');
      gallery.className = 'facility-modal-gallery';
      images.forEach(image => {
        const copy = image.cloneNode(true);
        copy.removeAttribute('loading');
        gallery.append(copy);
      });
      body.append(gallery);
    }
    nodes.filter(Boolean).forEach(node => body.append(node));
    if (video) {
      const play = document.createElement('button');
      play.type = 'button';
      play.className = 'facility-modal-video';
      play.textContent = '▶ Play video';
      play.addEventListener('click', () => {
        if (body.querySelector('video')) return;
        const player = document.createElement('video');
        player.controls = true;
        player.playsInline = true;
        player.preload = 'none';
        if (video.poster) player.poster = video.poster;
        const source = document.createElement('source');
        source.src = video.src;
        source.type = 'video/mp4';
        player.append(source);
        play.replaceWith(player);
        player.load();
        player.play().catch(() => {});
      });
      body.append(play);
    }
    dialog.showModal();
  }

  function mediaSection(title, entries) {
    if (!entries.length) return null;
    const section = document.createElement('section');
    section.className = 'facility-media-showcase';
    const heading = document.createElement('h2');
    heading.textContent = title;
    section.append(heading);
    const grid = document.createElement('div');
    grid.className = 'facility-media-grid';
    entries.forEach(entry => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'facility-media-card';
      card.setAttribute('aria-haspopup', 'dialog');
      card.setAttribute('aria-label', `${entry.video ? 'Play' : 'View'}: ${entry.title}`);
      const cover = document.createElement('span');
      cover.className = 'facility-media-cover';
      const image = document.createElement('img');
      image.src = entry.poster;
      image.alt = '';
      image.loading = 'lazy';
      cover.append(image);
      const play = document.createElement('span');
      play.className = 'facility-media-play';
      play.setAttribute('aria-hidden', 'true');
      play.textContent = '▶';
      cover.append(play);
      card.append(cover);
      const name = document.createElement('strong');
      name.textContent = entry.title;
      card.append(name);
      if (entry.description) {
        const summary = document.createElement('small');
        summary.textContent = entry.description;
        card.append(summary);
      }
      card.addEventListener('click', () => {
        const description = document.createElement('p');
        description.textContent = entry.description || entry.title;
        if (entry.video) {
          const poster = document.createElement('img');
          poster.src = entry.poster;
          poster.alt = entry.title;
          open(entry.title, [description], [poster], { src: entry.video, poster: entry.poster }, card);
        } else {
          const fullImage = document.createElement('img');
          fullImage.src = entry.image || entry.poster;
          fullImage.alt = entry.title;
          open(entry.title, [description], [fullImage], null, card);
        }
      });
      grid.append(card);
    });
    section.append(grid);
    return section;
  }

  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    const player = body.querySelector('video');
    if (player) {
      player.pause();
      player.removeAttribute('src');
      player.load();
    }
    if (opener?.isConnected) opener.focus();
    opener = null;
  });

  if (document.body.classList.contains('facility-detail-equipment')) {
    const grid = root.querySelector('.facility-equipment-grid');
    const supplemental = root.querySelector('.facility-background');
    const articles = [...(supplemental?.querySelectorAll('.demo-grid > .demo-card') || [])];
    const media = articles.map(article => {
      const trigger = article.querySelector('button');
      const poster = trigger?.querySelector('img');
      const video = trigger?.dataset.demoSrc;
      return {
        title: trigger?.dataset.demoTitle || trigger?.dataset.title || text(article.querySelector('h5')),
        description: trigger?.dataset.demoDescription || trigger?.dataset.description || text(article.querySelector('p:last-child')),
        poster: poster?.getAttribute('src'),
        image: trigger?.dataset.src || poster?.getAttribute('src'),
        video
      };
    }).filter(entry => entry.title && entry.poster);
    const mediaGrid = mediaSection('Video & Motion Demonstrations', media);
    grid.after(mediaGrid);

    [...grid.querySelectorAll('.facility-equipment-card')].forEach(item => {
      const title = text(item.querySelector('.facility-equipment-details h4')) || text(item.querySelector('figcaption'));
      const heading = item.querySelector('.facility-equipment-details h4')?.cloneNode(true);
      const details = item.querySelector('.facility-equipment-body')?.cloneNode(true);
      const figure = item.querySelector('figure')?.cloneNode(true);
      const image = figure?.querySelector('img');
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'facility-equipment-card facility-equipment-tile';
      card.setAttribute('aria-haspopup', 'dialog');
      card.setAttribute('aria-label', `Details: ${title}`);
      if (image) {
        const preview = image.cloneNode(true);
        preview.removeAttribute('loading');
        card.append(preview);
      }
      const copy = document.createElement('div');
      copy.className = 'facility-equipment-tile-copy';
      if (heading) {
        heading.removeAttribute('id');
        heading.removeAttribute('tabindex');
        heading.removeAttribute('data-section-anchor');
        copy.append(heading);
      } else {
        const name = document.createElement('h4');
        name.textContent = title;
        copy.append(name);
      }
      const brief = details?.querySelector('p')?.cloneNode(true);
      if (brief) copy.append(brief);
      card.append(copy);
      card.addEventListener('click', () => {
        const expanded = document.createElement('div');
        expanded.className = 'facility-equipment-expanded';
        if (details) expanded.append(details);
        if (figure) expanded.append(figure);
        open(title, [expanded], [], null, card);
      });
      item.replaceWith(card);
    });
    if (supplemental) supplemental.hidden = true;
  }

  if (document.body.classList.contains('facility-detail-platforms')) {
    const section = root.querySelector('.facility-major--platforms') || root;
    const inventory = section.querySelector('.facility-inventory');
    const categoryHeads = [...inventory.querySelectorAll('.facility-category-title')];
    const grid = document.createElement('div');
    grid.className = 'facility-platform-grid';
    grid.setAttribute('aria-label', 'Robotic platform categories');
    const previewImages = [...section.querySelectorAll('.facility-application-photos img')];
    categoryHeads.forEach((head, index) => {
      const next = categoryHeads[index + 1];
      const nodes = [];
      for (let node = head.nextElementSibling; node && node !== next; node = node.nextElementSibling) nodes.push(node.cloneNode(true));
      const table = nodes.find(node => node.matches('.facility-table-wrap'))?.querySelector('table');
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'facility-platform-tile';
      card.setAttribute('aria-haspopup', 'dialog');
      card.setAttribute('aria-label', `Details: ${text(head)}`);
      const titleNode = head.cloneNode(true);
      titleNode.removeAttribute('id');
      titleNode.removeAttribute('tabindex');
      titleNode.removeAttribute('data-section-anchor');
      titleNode.className = 'facility-platform-title';
      card.append(titleNode);
      const primary = previewImages[index % previewImages.length];
      if (primary) {
        const image = primary.cloneNode(true);
        image.removeAttribute('loading');
        card.append(image);
      }
      const introduction = document.createElement('div');
      introduction.className = 'facility-platform-intro-list';
      table?.querySelectorAll('tbody tr').forEach(row => {
        const model = row.querySelector('th');
        const use = row.querySelector('td:nth-child(3)');
        if (!use) return;
        const item = document.createElement('p');
        if (model) {
          const label = document.createElement('strong');
          label.textContent = text(model);
          label.setAttribute('data-i18n-skip', '');
          item.append(label, document.createTextNode(' — '));
        }
        const description = document.createElement('span');
        const translation = use.getAttribute('data-i18n-source');
        if (translation) description.setAttribute('data-i18n-source', translation);
        description.textContent = text(use);
        item.append(description);
        introduction.append(item);
      });
      const brief = introduction.querySelector('p')?.cloneNode(true);
      if (brief) {
        brief.className = 'facility-platform-brief';
        card.append(brief);
      }
      const expanded = document.createElement('div');
      expanded.className = 'facility-platform-expanded';
      expanded.append(introduction);
      nodes.forEach(node => expanded.append(node));
      card.addEventListener('click', () => open(text(head), [expanded], [], null, card));
      grid.append(card);
    });

    const triggers = [...section.querySelectorAll('.demo-trigger')];
    const media = [];
    const roboticsDemos = [
      { title: 'Dual-arm manipulation: grasp and place', description: 'Tabletop object grasping, transfer and placement.', poster: '../assets/platforms/dual-arm-manipulation.webp', video: '../assets/videos/dual-arm-manipulation.mp4' },
      { title: 'Cooperative navigation: multi-robot path planning', description: 'Grid, Gazebo and real-robot validation.', poster: '../assets/platforms/robot-exploration.webp', video: '../assets/videos/multi-robot-navigation.mp4' },
      { title: 'Autonomous exploration: perception and mapping', description: 'Building exploration and mapping with indoor and outdoor comparisons.', poster: '../assets/platforms/robot-exploration.webp', video: '../assets/videos/robot-exploration.mp4' },
      { title: 'Quadruped locomotion: whole-body and disturbance control', description: 'Gait, posture changes, disturbances and uneven terrain.', poster: '../assets/platforms/quadruped-control.webp', video: '../assets/videos/quadruped-control.mp4?v=20261120-media' },
      { title: 'Robotic Arms in Chemistry · 1', description: 'Applications of robotic arms in chemistry.', poster: '../assets/platforms/dual-arm-manipulation.webp', video: '../assets/videos/robotic-arm-chemistry-1.mp4' },
      { title: 'Robotic Arms in Chemistry · 2', description: 'Applications of robotic arms in chemistry.', poster: '../assets/platforms/dual-arm-manipulation.webp', video: '../assets/videos/robotic-arm-chemistry-2.mp4' }
    ];
    triggers.forEach(trigger => {
      if (trigger.dataset.demoGroup === 'robotics') media.push(...roboticsDemos);
      else if (trigger.dataset.demoSrc) {
        const poster = trigger.querySelector('img')?.getAttribute('src');
        media.push({ title: trigger.dataset.demoTitle || text(trigger), description: trigger.dataset.demoDescription, poster, video: trigger.dataset.demoSrc });
      }
    });
    const mediaGrid = mediaSection('Video Demonstrations', media);
    section.querySelector('.facility-intro')?.after(grid);
    grid.after(mediaGrid);
    inventory.hidden = true;
  }

  root.querySelectorAll('.image-open').forEach(button => button.addEventListener('click', () => {
    const image = button.querySelector('img');
    if (image) open(button.dataset.title || image.alt, [], [image], null, button);
  }));
  body.addEventListener('click', event => {
    const button = event.target.closest('.demo-trigger[data-demo-src]');
    if (!button) return;
    event.preventDefault();
    const poster = button.querySelector('img');
    const player = document.createElement('video');
    player.controls = true;
    player.playsInline = true;
    player.preload = 'none';
    if (poster?.src) player.poster = poster.src;
    const source = document.createElement('source');
    source.src = button.dataset.demoSrc;
    source.type = 'video/mp4';
    player.append(source);
    button.replaceWith(player);
    player.load();
    player.play().catch(() => {});
  });
  root.querySelectorAll('.demo-trigger[data-demo-src]').forEach(button => button.addEventListener('click', () => {
    const poster = button.querySelector('img');
    open(button.dataset.demoTitle || poster?.alt || 'Video', [], poster ? [poster] : [], { src: button.dataset.demoSrc, poster: poster?.src }, button);
  }));
})();

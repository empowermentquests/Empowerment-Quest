const contributors = [
  ['♣', 'The Rooted Ones', 'Long-Term Residents', 'Live, contribute, and grow here through an ongoing commitment.'],
  ['⌂', 'The Homekeepers', 'Property Guardians', 'Own and steward properties, and may host or rent to others.'],
  ['▥', 'The Dwellers', 'Residential Haveners', 'Live here through long-term rental and shared community life.'],
  ['☀', 'The Wayfarers', 'Seasonal Residents', 'Stay for a season or life chapter while sharing your unique gifts.'],
  ['◈', 'The Explorers', 'Visitors', 'Experience, learn, contribute, and discover new possibilities.'],
  ['♟', 'The Contributors', 'Community Team', 'Dedicate time, skills, and energy to bringing the community to life.'],
  ['✺', 'The Allies', 'Extended Community', 'Support the community from near or far as a friend, specialist, or collaborator.'],
];
const quests = [
  ['▤', 'Curators of Wonder', 'Library · Books · Imagination', 'Share books, host games, or create opportunities to learn together.'],
  ['◉', 'Portal Ambassadors', 'Welcome · Access · Guidance', 'Welcome newcomers and help people find their way into community life.'],
  ['❧', 'Garden Guardians', 'Food · Seeds · Gardens', 'Tend shared gardens, care for seeds, and grow food together.'],
  ['⚒', 'Forge Masters', 'Tools · Maintenance · Building', 'Care for tools, make repairs, and build projects together.'],
  ['✿', 'Green Stewards', 'Cleaning · Supplies · Sustainability', 'Care for shared spaces and support sustainable practices.'],
  ['◇', 'eSynergy Exchange', 'Community Store · Local Creations', 'Share resources, local creations, and opportunities to trade.'],
  ['✶', 'Event Weavers', 'Gatherings · Culture · Celebration', 'Plan gatherings and celebrations that connect the community.'],
  ['⌖', 'Exploration Quests', 'Discovery · Learning · Community Play', 'Design treasure hunts and invite people to discover the community through play.'],
];
const guides = [
  ['✦', 'Empowerment Quest Advocate', 'Individual Reality', 'Support people as they clarify personal goals and choose how to participate.'],
  ['◎', 'Revision Zone Mediator', 'Shared Reality', 'Help people work through disagreements and find common ground.'],
  ['♧', 'Collective Current Guide', 'Collective Reality', 'Connect contributors and help the community coordinate shared work.'],
  ['∞', 'eSynergy Creator', 'Energetic Reality', 'Bring people, ideas, and resources together for new collaborations.'],
];
const participation = [
  ['♧', 'Join a Team', 'Choose a community quest that fits the role you want to take on.'],
  ['▦', 'Volunteer', 'Find a quest where you can give time as you are able.'],
  ['◇', 'Share a Gift', 'Explore quests that could use a skill or resource you can share.'],
  ['↗', 'Lead a Quest', 'Explore quest areas where you would like to organize a project.'],
  ['⌕', 'Review & Support', 'Find a quest where you can offer feedback, oversight, or guidance.'],
];

const dialog = document.querySelector('#details');
const title = document.querySelector('#dialog-title');
const content = document.querySelector('#dialog-content');
const status = document.querySelector('#status');
const storageKey = 'greatermint-dashboard-v1';
let messageTimer;
let saved = { quest: [], role: [], name: '' };
try {
  const previous = JSON.parse(localStorage.getItem(storageKey));
  if (previous && Array.isArray(previous.quest) && Array.isArray(previous.role)) saved = previous;
} catch {
  // The dashboard also works when storage is unavailable.
}

function element(tag, value, className) {
  const node = document.createElement(tag);
  node.textContent = value;
  if (className) node.className = className;
  return node;
}

function button(label, action, className) {
  const node = element('button', label, className);
  node.type = 'button';
  node.addEventListener('click', action);
  return node;
}

function openPanel(label, ...children) {
  title.textContent = label;
  content.replaceChildren(...children);
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  dialog.querySelector('form button').focus();
}

function updateCount() {
  document.querySelector('#quest-count').textContent = saved.quest.length;
}

function persist(message) {
  let feedback = message;
  try {
    localStorage.setItem(storageKey, JSON.stringify(saved));
  } catch {
    feedback += ' Changes are available for this session.';
  }
  updateCount();
  status.textContent = feedback;
  clearTimeout(messageTimer);
  messageTimer = setTimeout(() => { status.textContent = ''; }, 4500);
}

function card(item, kind) {
  const [icon, name, subtitle] = item;
  const control = button('', () => showItem(item, kind), 'card');
  const iconNode = element('span', icon, 'icon');
  const labels = document.createElement('span');
  labels.append(element('strong', name), element('small', subtitle));
  const arrow = element('span', '›', 'chevron');
  iconNode.setAttribute('aria-hidden', 'true');
  arrow.setAttribute('aria-hidden', 'true');
  control.append(iconNode, labels, arrow);
  return control;
}

function showItem(item, kind) {
  const [, name, subtitle, description] = item;
  const selected = saved[kind].includes(name);
  const action = button(selected ? 'Remove from My ' + (kind === 'quest' ? 'Quests' : 'Roles') : 'Save ' + kind, () => {
    saved[kind] = selected ? saved[kind].filter(value => value !== name) : [...saved[kind], name];
    persist(selected ? name + ' removed.' : name + ' saved.');
    showItem(item, kind);
  }, 'primary');
  openPanel(name, element('p', subtitle, 'subtitle'), element('p', description), action,
    button(kind === 'quest' ? 'View My Quests' : 'View My Roles', () => showView(kind === 'quest' ? 'My Quests' : 'My Roles')));
}

function showSaved(label, items, kind, empty) {
  const matches = items.filter(item => saved[kind].includes(item[1]));
  openPanel(label, ...(matches.length ? matches.map(item => card(item, kind)) : [element('p', empty)]));
}

function showSettings() {
  const label = element('label', 'Display name');
  const input = document.createElement('input');
  input.value = saved.name || '';
  input.maxLength = 60;
  label.append(input);
  const form = document.createElement('form');
  const submit = element('button', 'Save settings', 'primary');
  form.append(label, submit);
  form.addEventListener('submit', event => {
    event.preventDefault();
    saved.name = input.value.trim();
    persist('Settings saved.');
    dialog.close();
  });
  openPanel('Settings', form);
}

function showView(view) {
  switch (view) {
    case 'Home':
      openPanel('Welcome to the Greatermint', element('p', saved.name ? 'Welcome, ' + saved.name + '. Explore the ways you can contribute.' : 'Explore community roles, find quests, and choose how to participate.'), button('Open Greatermint', () => dialog.close(), 'primary'));
      break;
    case 'Greatermint':
      if (dialog.open) dialog.close();
      document.querySelector('#dashboard').scrollIntoView({ block: 'start' });
      break;
    case 'Community Quests':
      openPanel(view, ...quests.map(item => card(item, 'quest')));
      break;
    case 'Our Community':
      openPanel(view, ...contributors.map(item => card(item, 'role')));
      break;
    case 'My Roles':
      showSaved(view, [...contributors, ...guides], 'role', 'Open a contributor or guide card to save a role here.');
      break;
    case 'My Quests':
      showSaved(view, quests, 'quest', 'Explore Community Quests to save a quest here.');
      break;
    case 'Resources': {
      const link = element('a', 'Open the to-do list');
      link.href = 'tasks.html';
      openPanel(view, link);
      break;
    }
    case 'Impact':
      openPanel(view, element('p', 'Saved quests: ' + saved.quest.length), element('p', 'Saved roles: ' + saved.role.length));
      break;
    case 'Settings':
      showSettings();
      break;
  }
}

document.querySelector('#contributors').append(...contributors.map(item => card(item, 'role')));
document.querySelector('#quests').append(...quests.map(item => card(item, 'quest')));
document.querySelector('#guides').append(...guides.map(item => {
  const control = button('', () => showItem(item, 'role'));
  const icon = element('span', item[0]);
  icon.setAttribute('aria-hidden', 'true');
  control.append(icon, item[1]);
  return control;
}));
document.querySelector('#participation').append(...participation.map(([symbol, name, description]) => {
  const control = button('', () => openPanel(name, element('p', description),
    button('Browse Community Quests', () => showView('Community Quests'), 'primary')));
  const icon = element('span', symbol);
  icon.setAttribute('aria-hidden', 'true');
  control.append(icon, name);
  return control;
}));
document.querySelectorAll('[data-view]').forEach(control => {
  control.addEventListener('click', () => showView(control.dataset.view));
});
updateCount();

import {
  modules,
  vocabulary,
  fictionalStocks,
  scenarios,
  readingQuestions,
  clientPhrases,
  emailTasks
} from './content.js';

const $ = id => document.getElementById(id);

function escapeHtml(value) {
  return String(value)
    .replaceAll('&','&amp;')
    .replaceAll('<','&lt;')
    .replaceAll('>','&gt;')
    .replaceAll('"','&quot;')
    .replaceAll("'",'&#039;');
}

/* NAVIGATION */
function openView(viewId, { focusHeading = false } = {}) {
  const target = $(viewId);
  if (!target?.classList.contains('view')) return;

  document.querySelectorAll('.hub-nav button').forEach(button => {
    const active = button.dataset.view === viewId;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  document.querySelectorAll('.view').forEach(view => {
    view.hidden = view !== target;
  });

  if (focusHeading) {
    const heading = target.querySelector('h2');
    heading.setAttribute('tabindex', '-1');
    heading.focus({ preventScroll: true });
  }
  window.scrollTo({
    top: 0,
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
  });
}

document.querySelectorAll('.hub-nav button').forEach(button => {
  button.setAttribute('aria-controls', button.dataset.view);
  button.setAttribute('aria-pressed', String(button.classList.contains('active')));
  button.onclick = () => openView(button.dataset.view);
});

/* MODULES */
const moduleTargets = {
  'basics': 'vocabulary',
  'orders': 'trading',
  'client-discovery': 'clients',
  'portfolio': 'clients',
  'market-events': 'reading',
  'client-care': 'clients'
};

$('moduleGrid').innerHTML = modules.map(module => `
  <button type="button" class="card module-card"
    data-module-target="${moduleTargets[module.id]}"
    aria-controls="${moduleTargets[module.id]}"
    aria-label="Open ${escapeHtml(module.title)}">
    <span class="eyebrow">${escapeHtml(module.level)}</span>
    <span class="module-title">${escapeHtml(module.title)}</span>
    <span class="module-description">${escapeHtml(module.description)}</span>
    <span class="module-open">Open activity →</span>
  </button>
`).join('');

document.querySelectorAll('[data-module-target]').forEach(button => {
  button.onclick = () => openView(button.dataset.moduleTarget, { focusHeading: true });
});

/* VOCABULARY */
$('vocabGrid').innerHTML = vocabulary.map((item, index) => `
  <button class="vocab-card" data-vocab="${index}" aria-expanded="false">
    <span class="term">${escapeHtml(item.term)}</span>
    <span class="vocab-more">Tap to reveal</span>
    <span class="definition" hidden>
      <strong>Meaning:</strong> ${escapeHtml(item.meaning)}
      <br><br>
      <strong>Example:</strong> ${escapeHtml(item.example)}
    </span>
  </button>
`).join('');

document.querySelectorAll('[data-vocab]').forEach(card => {
  card.onclick = () => {
    const definition = card.querySelector('.definition');
    const more = card.querySelector('.vocab-more');
    const open = !definition.hidden;

    definition.hidden = open;
    more.hidden = !open;
    card.setAttribute('aria-expanded', String(!open));
  };
});

/* STOCK TABLE */
function renderStocks() {
  $('stockTable').innerHTML = `
    <div class="stock-row stock-head">
      <span>Ticker</span>
      <span>Company</span>
      <span>Sector</span>
      <span>Simulated price</span>
      <span>Today</span>
    </div>
    ${fictionalStocks.map(stock => `
      <div class="stock-row">
        <strong>${escapeHtml(stock.ticker)}</strong>
        <span>${escapeHtml(stock.company)}</span>
        <span>${escapeHtml(stock.sector)}</span>
        <span>$${stock.price.toFixed(2)}</span>
        <span class="${stock.change >= 0 ? 'up' : 'down'}">
          ${stock.change >= 0 ? '+' : ''}${stock.change.toFixed(1)}%
        </span>
      </div>
    `).join('')}
  `;
}

renderStocks();

fictionalStocks.forEach((stock, index) => {
  const option = document.createElement('option');
  option.value = String(index);
  option.textContent = `${stock.ticker} · ${stock.company}`;
  $('stockSelect').append(option);
});

$('orderType').onchange = () => {
  const isLimit = $('orderType').value === 'limit';
  $('limitWrap').hidden = !isLimit;

  if (isLimit) {
    const stock = fictionalStocks[Number($('stockSelect').value)];
    $('limitPrice').value = stock.price.toFixed(2);
  }
};

$('stockSelect').onchange = () => {
  if ($('orderType').value === 'limit') {
    const stock = fictionalStocks[Number($('stockSelect').value)];
    $('limitPrice').value = stock.price.toFixed(2);
  }
};

$('previewTrade').onclick = () => {
  const stock = fictionalStocks[Number($('stockSelect').value)];
  const shares = Math.max(1, Number.parseInt($('shareCount').value || '1', 10));
  const type = $('orderType').value;
  const result = $('tradeResult');

  let simulatedPrice = stock.price;
  let explanation = '';

  if (type === 'market') {
    const movement = ((Math.random() * .5) - .15);
    simulatedPrice = Math.max(.01, stock.price + movement);

    explanation =
      `A market order requests immediate execution at the best available simulated price. ` +
      `The displayed price was $${stock.price.toFixed(2)}, while this simulated execution occurred at $${simulatedPrice.toFixed(2)}.`;
  } else {
    const limit = Number($('limitPrice').value);

    if (!Number.isFinite(limit) || limit <= 0) {
      result.hidden = false;
      result.innerHTML = '<strong>Enter a valid limit price.</strong>';
      return;
    }

    simulatedPrice = Math.min(stock.price, limit);

    if (limit < stock.price) {
      result.hidden = false;
      result.innerHTML = `
        <strong>Simulated order pending</strong>
        <p>You entered a buy limit of $${limit.toFixed(2)}, below the current simulated market price of $${stock.price.toFixed(2)}.</p>
        <p>The order would wait unless a seller becomes available at your limit price or lower.</p>
      `;
      return;
    }

    explanation =
      `The limit order allows a purchase at $${limit.toFixed(2)} or lower. ` +
      `In this simulation, the order can execute at $${simulatedPrice.toFixed(2)}.`;
  }

  const total = shares * simulatedPrice;

  result.hidden = false;
  result.innerHTML = `
    <strong>Simulated trade preview</strong>
    <p><b>${shares}</b> shares of <b>${escapeHtml(stock.ticker)}</b> at approximately <b>$${simulatedPrice.toFixed(2)}</b> per share.</p>
    <p>Estimated transaction value: <b>$${total.toFixed(2)}</b></p>
    <p>${escapeHtml(explanation)}</p>
    <hr>
    <p><b>Client communication practice:</b></p>
    <p>Explain this transaction to the client using your own words. Confirm the ticker, number of shares, order type, and estimated execution price.</p>
  `;
};

/* CLIENT SCENARIOS */
scenarios.forEach((scenario, index) => {
  const option = document.createElement('option');
  option.value = String(index);
  option.textContent = `${scenario.title} · ${scenario.level}`;
  $('scenarioSelect').append(option);
});

function renderScenario() {
  const scenario = scenarios[Number($('scenarioSelect').value)];

  $('scenarioTitle').textContent = scenario.title;
  $('scenarioPrompt').textContent = scenario.prompt;

  $('scenarioGoals').innerHTML = scenario.goals.map(goal => `
    <label>
      <input type="checkbox">
      ${escapeHtml(goal)}
    </label>
  `).join('');

  $('phrasePanel').hidden = true;
}

$('scenarioSelect').onchange = renderScenario;

$('showModel').onclick = () => {
  const panel = $('phrasePanel');

  panel.hidden = false;
  panel.innerHTML = `
    <strong>Useful professional language</strong>
    <ul>
      ${clientPhrases.map(phrase => `<li>${escapeHtml(phrase)}</li>`).join('')}
    </ul>
  `;
};

$('clearScenario').onclick = () => {
  $('scenarioResponse').value = '';
  document.querySelectorAll('#scenarioGoals input').forEach(input => input.checked = false);
};

renderScenario();

/* READING */
function renderReading() {
  $('readingArea').innerHTML = readingQuestions.map((item, passageIndex) => `
    <article class="card reading-card">
      <h3>Situation ${passageIndex + 1}</h3>
      <p>${escapeHtml(item.passage)}</p>

      ${item.questions.map((question, questionIndex) => `
        <fieldset data-passage="${passageIndex}" data-question="${questionIndex}">
          <legend>${escapeHtml(question.q)}</legend>

          ${question.options.map((option, optionIndex) => `
            <label>
              <input
                type="radio"
                name="reading-${passageIndex}-${questionIndex}"
                value="${optionIndex}"
              >
              ${escapeHtml(option)}
            </label>
          `).join('')}

          <button
            type="button"
            class="check-reading"
            data-passage="${passageIndex}"
            data-question="${questionIndex}"
          >
            Check answer
          </button>

          <p class="reading-feedback" role="status"></p>
        </fieldset>
      `).join('')}
    </article>
  `).join('');

  document.querySelectorAll('.check-reading').forEach(button => {
    button.onclick = () => {
      const passageIndex = Number(button.dataset.passage);
      const questionIndex = Number(button.dataset.question);
      const question = readingQuestions[passageIndex].questions[questionIndex];

      const fieldset = button.closest('fieldset');
      const selected = fieldset.querySelector('input:checked');
      const feedback = fieldset.querySelector('.reading-feedback');

      if (!selected) {
        feedback.textContent = 'Choose an answer first.';
        return;
      }

      if (Number(selected.value) === question.answer) {
        feedback.textContent = 'Correct.';
        feedback.className = 'reading-feedback correct';
      } else {
        feedback.textContent = `Try again. Think about: ${question.options[question.answer]}`;
        feedback.className = 'reading-feedback try';
      }
    };
  });
}

renderReading();

/* EMAIL PRACTICE */
emailTasks.forEach((task, index) => {
  const option = document.createElement('option');
  option.value = String(index);
  option.textContent = task.title;
  $('emailSelect').append(option);
});

function renderEmailTask() {
  const task = emailTasks[Number($('emailSelect').value)];
  $('emailPrompt').textContent = task.prompt;
  $('emailHelp').hidden = true;
}

$('emailSelect').onchange = renderEmailTask;

$('emailChecklist').onclick = () => {
  $('emailHelp').hidden = false;
  $('emailHelp').innerHTML = `
    <strong>Professional client-email checklist</strong>
    <ul>
      <li>Use a clear subject and greeting.</li>
      <li>State the purpose of the email early.</li>
      <li>Use calm, factual language.</li>
      <li>Avoid guarantees about future market performance.</li>
      <li>Explain technical terms in simple English.</li>
      <li>Confirm any agreed next step.</li>
      <li>Invite the client to ask questions.</li>
      <li>Close professionally.</li>
    </ul>
  `;
};

$('clearEmail').onclick = () => {
  $('emailResponse').value = '';
};

renderEmailTask();

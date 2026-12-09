(function () {
  'use strict';

  var loginPanel = document.getElementById('login-panel');
  var dashboardPanel = document.getElementById('dashboard-panel');
  var loginForm = document.getElementById('login-form');
  var loginError = document.getElementById('login-error');
  var loginButton = document.getElementById('login-button');
  var logoutButton = document.getElementById('logout-button');
  var soundToggle = document.getElementById('sound-toggle');
  var soundState = document.getElementById('sound-state');
  var refreshButton = document.getElementById('refresh-button');
  var loadOlderButton = document.getElementById('load-older-button');
  var quoteList = document.getElementById('quote-list');
  var pageStatus = document.getElementById('page-status');
  var knownQuotes = new Map();
  var nextCursor = null;
  var lastSeenAt = null;
  var pollTimer = null;
  var audioContext = null;
  var soundEnabled = false;

  function request(url, options) {
    options = options || {};
    options.credentials = 'same-origin';
    options.headers = Object.assign({}, options.headers || {});
    return fetch(url, options).then(function (response) {
      if (response.status === 204) return {};
      return response.json().then(function (body) {
        if (!response.ok) {
          var error = new Error(body.error || 'The request could not be completed.');
          error.status = response.status;
          throw error;
        }
        return body;
      }, function () {
        throw new Error('The server returned an invalid response.');
      });
    });
  }

  function showLogin() {
    if (pollTimer) window.clearInterval(pollTimer);
    pollTimer = null;
    soundEnabled = false;
    if (audioContext) audioContext.suspend();
    soundToggle.setAttribute('aria-pressed', 'false');
    soundToggle.textContent = 'Enable sound';
    soundState.textContent = 'Sound is off';
    dashboardPanel.hidden = true;
    loginPanel.hidden = false;
    logoutButton.hidden = true;
    soundToggle.hidden = true;
    soundState.hidden = true;
  }

  function showDashboard(email) {
    loginPanel.hidden = true;
    dashboardPanel.hidden = false;
    logoutButton.hidden = false;
    soundToggle.hidden = false;
    soundState.hidden = false;
    document.getElementById('signed-in-as').textContent = 'Signed in as ' + email;
  }

  function showPageStatus(message) {
    pageStatus.textContent = message;
    pageStatus.hidden = !message;
  }

  function makeText(tagName, className, value) {
    var element = document.createElement(tagName);
    if (className) element.className = className;
    element.textContent = value == null ? '' : String(value);
    return element;
  }

  function formatDate(value) {
    var date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'Date unavailable';
    return date.toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });
  }

  function appendDetail(list, label, value, href) {
    if (!value) return;
    var item = document.createElement('div');
    item.appendChild(makeText('dt', '', label));
    var description = document.createElement('dd');
    if (href) {
      var link = makeText('a', '', value);
      link.href = href;
      description.appendChild(link);
    } else {
      description.textContent = value;
    }
    item.appendChild(description);
    list.appendChild(item);
  }

  function quoteCard(quote) {
    var card = document.createElement('article');
    card.className = 'quote-card';

    var top = document.createElement('div');
    top.className = 'quote-card-top';
    var identity = document.createElement('div');
    identity.appendChild(makeText('h3', '', quote.name));
    if (quote.company) identity.appendChild(makeText('p', 'quote-company', quote.company));
    top.appendChild(identity);
    top.appendChild(makeText('time', 'quote-date', formatDate(quote.createdAt)));
    card.appendChild(top);

    var tags = document.createElement('div');
    tags.className = 'quote-tags';
    tags.appendChild(makeText('span', 'quote-tag', quote.service));
    tags.appendChild(makeText('span', 'quote-tag status', quote.status));
    card.appendChild(tags);

    var details = document.createElement('dl');
    details.className = 'quote-details';
    appendDetail(details, 'Email', quote.email, 'mailto:' + quote.email);
    appendDetail(details, 'Phone', quote.phone);
    appendDetail(details, 'Collection', quote.collectionPostcode);
    appendDetail(details, 'Delivery', quote.deliveryPostcode);
    card.appendChild(details);
    card.appendChild(makeText('p', 'quote-message', quote.message));
    return card;
  }

  function renderQuotes() {
    var quotes = Array.from(knownQuotes.values());
    quotes.sort(function (a, b) {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
    quoteList.replaceChildren();
    if (!quotes.length) {
      quoteList.appendChild(makeText('p', 'empty-state', 'No quote enquiries have been received yet.'));
      return;
    }
    quotes.forEach(function (quote) {
      quoteList.appendChild(quoteCard(quote));
    });
  }

  function addQuotes(quotes) {
    var added = [];
    quotes.forEach(function (quote) {
      var id = String(quote._id);
      if (!knownQuotes.has(id)) {
        knownQuotes.set(id, quote);
        added.push(quote);
      }
    });
    renderQuotes();
    return added;
  }

  function updateStats(stats) {
    document.getElementById('total-count').textContent = String(stats.total);
    document.getElementById('new-count').textContent = String(stats.new);
  }

  function updateCursorButton() {
    loadOlderButton.hidden = !nextCursor;
  }

  function handleRequestError(error) {
    if (error.status === 401) {
      showLogin();
      return;
    }
    showPageStatus(error.message);
  }

  function loadInitialQuotes() {
    showPageStatus('');
    return request('/api/admin/quotes?limit=50')
      .then(function (result) {
        knownQuotes.clear();
        addQuotes(result.quotes);
        updateStats(result.stats);
        nextCursor = result.nextCursor;
        updateCursorButton();
        lastSeenAt = new Date().toISOString();
        if (pollTimer) window.clearInterval(pollTimer);
        pollTimer = window.setInterval(pollNewQuotes, 15000);
      })
      .catch(handleRequestError);
  }

  function pollNewQuotes() {
    if (!lastSeenAt) return;
    request('/api/admin/quotes?limit=100&since=' + encodeURIComponent(lastSeenAt))
      .then(function (result) {
        var added = addQuotes(result.quotes);
        updateStats(result.stats);
        added.forEach(function (quote) {
          var createdAt = new Date(quote.createdAt).getTime();
          if (!Number.isNaN(createdAt) && createdAt > new Date(lastSeenAt).getTime()) {
            lastSeenAt = new Date(createdAt).toISOString();
          }
        });
        if (added.length && soundEnabled) playNotificationSound();
      })
      .catch(handleRequestError);
  }

  function playNotificationSound() {
    if (!audioContext || !soundEnabled) return;
    audioContext.resume().then(function () {
      var start = audioContext.currentTime;
      [880, 1174].forEach(function (frequency, index) {
        var oscillator = audioContext.createOscillator();
        var gain = audioContext.createGain();
        var time = start + index * 0.13;
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(frequency, time);
        gain.gain.setValueAtTime(0.0001, time);
        gain.gain.exponentialRampToValueAtTime(0.16, time + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.32);
        oscillator.connect(gain);
        gain.connect(audioContext.destination);
        oscillator.start(time);
        oscillator.stop(time + 0.34);
      });
    }).catch(function (error) {
      showPageStatus('Sound could not be started. Use the sound button to enable it again.');
      soundEnabled = false;
      soundToggle.setAttribute('aria-pressed', 'false');
      soundToggle.textContent = 'Enable sound';
      soundState.textContent = 'Sound is off';
    });
  }

  loginForm.addEventListener('submit', function (event) {
    event.preventDefault();
    if (!loginForm.reportValidity()) return;

    loginError.hidden = true;
    loginButton.disabled = true;
    var fields = new FormData(loginForm);
    request('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: fields.get('email'),
        password: fields.get('password')
      })
    }).then(function (result) {
      loginForm.reset();
      showDashboard(result.email);
      return loadInitialQuotes();
    }).catch(function (error) {
      loginError.textContent = error.message;
      loginError.hidden = false;
    }).finally(function () {
      loginButton.disabled = false;
    });
  });

  logoutButton.addEventListener('click', function () {
    request('/api/auth/logout', { method: 'POST' })
      .then(showLogin)
      .catch(handleRequestError);
  });

  refreshButton.addEventListener('click', loadInitialQuotes);

  loadOlderButton.addEventListener('click', function () {
    if (!nextCursor) return;
    loadOlderButton.disabled = true;
    showPageStatus('');
    request('/api/admin/quotes?limit=50&cursor=' + encodeURIComponent(nextCursor))
      .then(function (result) {
        addQuotes(result.quotes);
        nextCursor = result.nextCursor;
        updateCursorButton();
      })
      .catch(handleRequestError)
      .finally(function () {
        loadOlderButton.disabled = false;
      });
  });

  soundToggle.addEventListener('click', function () {
    if (soundEnabled) {
      soundEnabled = false;
      if (audioContext) audioContext.suspend();
      soundToggle.setAttribute('aria-pressed', 'false');
      soundToggle.textContent = 'Enable sound';
      soundState.textContent = 'Sound is off';
      return;
    }

    var AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      showPageStatus('This browser does not support notification sound.');
      return;
    }
    audioContext = audioContext || new AudioContextClass();
    audioContext.resume().then(function () {
      soundEnabled = true;
      soundToggle.setAttribute('aria-pressed', 'true');
      soundToggle.textContent = 'Disable sound';
      soundState.textContent = 'Sound is on';
      showPageStatus('');
    }).catch(function () {
      showPageStatus('Sound could not be enabled. Please try again.');
    });
  });

  request('/api/auth/me').then(function (result) {
    showDashboard(result.email);
    return loadInitialQuotes();
  }).catch(function (error) {
    if (error.status !== 401) {
      loginError.textContent = error.message;
      loginError.hidden = false;
    }
  });
})();

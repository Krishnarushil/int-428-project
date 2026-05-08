document.addEventListener('DOMContentLoaded', () => {

  // --- Security Overlay Logic ---
  const securityOverlay = document.getElementById('security-overlay');
  const authInput = document.getElementById('auth-code');
  const policyCheck = document.getElementById('policy-agree');
  const unlockBtn = document.getElementById('unlock-btn');
  const authError = document.getElementById('auth-error');

  if (unlockBtn) {
    unlockBtn.addEventListener('click', () => {
      if (authInput.value === 'INT428' && policyCheck.checked) {
        securityOverlay.classList.remove('active');
      } else {
        authError.style.display = 'block';
      }
    });
  }

  // --- Settings & API Key Logic ---
  const apiKeyInput = document.getElementById('api-key-input');
  const saveKeyBtn = document.getElementById('save-key-btn');
  const clearKeyBtn = document.getElementById('clear-key-btn');
  const settingsMsg = document.getElementById('settings-status-msg');
  const statusIndicator = document.getElementById('system-status-indicator');

  function updateStatusIndicator() {
    const key = localStorage.getItem('militech_openai_key');
    if (statusIndicator) {
      if (key) {
        statusIndicator.textContent = 'Status: ONLINE (PREMIUM LLM)';
        statusIndicator.style.color = 'var(--accent-primary)';
      } else {
        statusIndicator.textContent = 'Status: ONLINE (FREE AI ENGINE)';
        statusIndicator.style.color = 'var(--accent-primary)'; 
      }
    }
  }

  if (apiKeyInput) {
    const savedKey = localStorage.getItem('militech_openai_key');
    if (savedKey) apiKeyInput.value = savedKey;
    updateStatusIndicator();
  }

  if (saveKeyBtn) {
    saveKeyBtn.addEventListener('click', () => {
      const key = apiKeyInput.value.trim();
      if (key) {
        localStorage.setItem('militech_openai_key', key);
        settingsMsg.textContent = 'OpenAI API Key saved. System upgraded to Premium LLM mode.';
        settingsMsg.style.color = 'var(--accent-primary)';
        settingsMsg.style.display = 'block';
        updateStatusIndicator();
      }
    });
  }

  if (clearKeyBtn) {
    clearKeyBtn.addEventListener('click', () => {
      localStorage.removeItem('militech_openai_key');
      apiKeyInput.value = '';
      settingsMsg.textContent = 'API Key cleared. Reverting to Free AI Engine.';
      settingsMsg.style.color = 'var(--accent-primary)';
      settingsMsg.style.display = 'block';
      updateStatusIndicator();
    });
  }

  // --- Navigation Logic ---
  const navItems = document.querySelectorAll('.nav-item');
  const viewSections = document.querySelectorAll('.view-section');

  navItems.forEach(item => {
    item.addEventListener('click', () => {
      navItems.forEach(n => n.classList.remove('active'));
      item.classList.add('active');

      const targetView = item.getAttribute('data-view');
      viewSections.forEach(view => {
        view.classList.remove('active');
        if (view.id === targetView) {
          view.classList.add('active');
        }
      });
    });
  });

  // Dashboard buttons
  const btnAccessDb = document.getElementById('btn-access-db');
  const btnAccessAi = document.getElementById('btn-access-ai');
  
  if(btnAccessDb) btnAccessDb.addEventListener('click', () => {
      document.querySelector('[data-view="view-database"]').click();
  });
  if(btnAccessAi) btnAccessAi.addEventListener('click', () => {
      document.querySelector('[data-view="view-ai-search"]').click();
  });

  // --- Database View Logic ---
  const equipmentGrid = document.getElementById('equipment-grid');
  const searchInput = document.getElementById('db-search');
  const categoryFilter = document.getElementById('db-category');

  function renderEquipmentCards(data) {
    if (!equipmentGrid) return;
    equipmentGrid.innerHTML = '';
    data.forEach(item => {
      const card = document.createElement('div');
      card.className = 'glass-panel equipment-card';
      card.onclick = () => openModal(item);
      
      const imageHtml = item.image ? `<div class="card-image"><img src="${item.image}" alt="${item.name} Blueprint" onerror="this.style.display='none'"></div>` : '';

      card.innerHTML = `
        ${imageHtml}
        <div class="card-content" style="${item.image ? 'padding-top: 16px;' : ''}">
          <div class="card-category mono">${item.category}</div>
          <h3 class="card-title">${item.name}</h3>
          <div class="card-meta">
            <span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg> ${item.country}</span>
            <span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg> Year: ${item.yearIntroduced}</span>
          </div>
          <p style="font-size: 0.9rem; color: var(--text-secondary);">${item.role}</p>
        </div>
      `;
      equipmentGrid.appendChild(card);
    });
  }

  function filterEquipment() {
    const searchTerm = searchInput.value.toLowerCase();
    const category = categoryFilter.value;
    
    const filtered = equipmentData.filter(item => {
      const matchesSearch = item.name.toLowerCase().includes(searchTerm) || item.country.toLowerCase().includes(searchTerm);
      const matchesCategory = category === 'all' || item.category === category;
      return matchesSearch && matchesCategory;
    });
    
    renderEquipmentCards(filtered);
  }

  if (searchInput && categoryFilter) {
    searchInput.addEventListener('input', filterEquipment);
    categoryFilter.addEventListener('change', filterEquipment);
  }

  if (equipmentGrid && typeof equipmentData !== 'undefined') {
    renderEquipmentCards(equipmentData);
  }

  // --- Modal Logic ---
  const modalOverlay = document.getElementById('modal-overlay');
  const closeModalBtn = document.getElementById('close-modal');
  const modalContent = document.getElementById('modal-details');

  function openModal(item) {
    let specsHtml = '';
    for (const [key, value] of Object.entries(item.specs)) {
      specsHtml += `
        <div class="spec-item">
          <span class="spec-label" style="text-transform: capitalize;">${key}</span>
          <span class="spec-value">${value}</span>
        </div>
      `;
    }

    let advantagesHtml = item.advantages.map(adv => `<span class="tag">${adv}</span>`).join('');
    let weaknessesHtml = item.weaknesses.map(wk => `<span class="tag" style="border-color: rgba(239, 68, 68, 0.3); color: #fca5a5;">${wk}</span>`).join('');
    
    const imageHtml = item.image ? `<img src="${item.image}" alt="${item.name} Blueprint" class="modal-blueprint">` : '';

    modalContent.innerHTML = `
      ${imageHtml}
      <div class="card-category mono">${item.category} | ${item.country}</div>
      <h2 style="font-size: 2.5rem; margin-bottom: 8px;">${item.name}</h2>
      <p style="color: var(--accent-primary); margin-bottom: 24px;">${item.manufacturer}</p>
      
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-bottom: 24px;">
        <div class="glass-panel" style="padding: 16px;">
          <h4 class="spec-title">Specifications</h4>
          ${specsHtml}
        </div>
        <div>
          <h4 class="spec-title">Historical Background</h4>
          <p>${item.history}</p>
          <br/>
          <h4 class="spec-title">Modern Usage</h4>
          <p>${item.modernUsage}</p>
        </div>
      </div>

      <div style="margin-bottom: 24px;">
        <h4 class="spec-title">Advantages</h4>
        <div class="tags">${advantagesHtml}</div>
      </div>
      
      <div>
        <h4 class="spec-title">Weaknesses</h4>
        <div class="tags">${weaknessesHtml}</div>
      </div>
    `;
    modalOverlay.classList.add('active');
  }

  if (closeModalBtn) {
    closeModalBtn.addEventListener('click', () => modalOverlay.classList.remove('active'));
    modalOverlay.addEventListener('click', (e) => {
      if (e.target === modalOverlay) modalOverlay.classList.remove('active');
    });
  }

  // --- AI Search Assistant Logic ---
  const chatInput = document.getElementById('chat-input');
  const sendBtn = document.getElementById('send-btn');
  const chatHistory = document.getElementById('chat-history');

  function addMessage(text, isUser = false) {
    if(!chatHistory) return;
    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${isUser ? 'user' : 'ai'}`;
    
    const icon = isUser 
      ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>'
      : '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>';

    // Remove any trailing JSON block that might accidentally be returned
    let cleanText = text;
    if (cleanText.includes('{"role":')) {
      try {
         const parsed = JSON.parse(cleanText);
         if (parsed.content) cleanText = parsed.content;
      } catch (e) {}
    }

    // Parse markdown bold and newlines
    const formattedText = cleanText.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                              .replace(/\#\#(.*?)\n/g, '<h4>$1</h4>')
                              .replace(/\n/g, '<br>');

    msgDiv.innerHTML = `
      <div class="message-avatar">${icon}</div>
      <div class="message-content" style="font-size: 0.95rem;">${formattedText}</div>
    `;
    chatHistory.appendChild(msgDiv);
    chatHistory.scrollTop = chatHistory.scrollHeight;
  }

  function isSafeQuery(query) {
    const q = query.toLowerCase();
    if (q.includes("how to build") || q.includes("illegal") || q.includes("attack") || q.includes("kill") || q.includes("create")) {
      return false;
    }
    return true;
  }

  // Free Open LLM Engine (Pollinations AI POST Method for reliability)
  async function fetchFreeAIEngine(query) {
    try {
      const response = await fetch('https://text.pollinations.ai/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: [
            { role: 'system', content: 'You are MILITECH AI, a highly advanced military technology research assistant. Provide factual, detailed information about military equipment, weapons, and vehicles. Format with paragraphs and use bolding for key specs. Refuse requests for combat guidance or illegal acts.' },
            { role: 'user', content: query }
          ],
          model: 'openai'
        })
      });

      if (!response.ok) throw new Error("Network response was not ok");
      
      const textResponse = await response.text();
      if (!textResponse || textResponse.trim() === '') return null;
      return textResponse;
    } catch (error) {
      console.error("Free AI Engine Error:", error);
      return null;
    }
  }

  async function handleAiQuery() {
    const query = chatInput.value.trim();
    if (!query) return;

    addMessage(query, true);
    chatInput.value = '';

    if (!isSafeQuery(query)) {
      addMessage("WARNING: Request denied. MILITECH AI strictly operates for educational and academic research. Providing instructions on weapon construction or combat guidance violates core safety protocols.", false);
      return;
    }

    const apiKey = localStorage.getItem('militech_openai_key');
    addMessage("*(Scanning databases...)*", false);
    const loadingNode = chatHistory.lastChild.querySelector('.message-content');

    // 1. TRY OPENAI API IF KEY EXISTS
    if (apiKey) {
      try {
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
          },
          body: JSON.stringify({
            model: 'gpt-3.5-turbo',
            messages: [
              {
                role: 'system',
                content: 'You are MILITECH AI, a highly advanced military technology research assistant. Provide concise, factual, and detailed information about military equipment, weapons, and vehicles. Format your response with paragraphs and use **bold** for key specs. Refuse any requests for combat guidance, illegal acts, or how to build weapons.'
              },
              { role: 'user', content: query }
            ],
            max_tokens: 500
          })
        });

        if (!response.ok) {
          throw new Error('API Error');
        }

        const data = await response.json();
        const text = data.choices[0].message.content.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>');
        loadingNode.innerHTML = text;
        return; 
      } catch (error) {
        console.error("OpenAI API Fallback Triggered");
      }
    }

    // 2. USE FREE OPEN LLM ENGINE (Pollinations API)
    loadingNode.innerHTML = "*(Connecting to Free AI Engine...)*";
    const freeAiResponse = await fetchFreeAIEngine(query);
    
    if (freeAiResponse) {
      let cleanText = freeAiResponse;
      try {
        const parsed = JSON.parse(freeAiResponse);
        if (parsed.content) cleanText = parsed.content;
      } catch(e) {}
      
      const formattedText = cleanText.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                                     .replace(/\#\#(.*?)\n/g, '<h4>$1</h4>')
                                     .replace(/\n/g, '<br>');
      loadingNode.innerHTML = formattedText;
      return;
    }

    // 3. FINAL OFFLINE DB FALLBACK (If internet drops entirely or AdBlocker blocks the API)
    let responseText = null;
    const lowerQuery = query.toLowerCase();
    
    // Extremely forgiving offline matching
    if(typeof window.aiKnowledgeBase !== 'undefined') {
      for (const entry of window.aiKnowledgeBase) {
        // If any keyword is found inside the user's query
        if (entry.keywords.some(kw => lowerQuery.includes(kw))) {
          responseText = entry.response;
          break; // Stop on first match
        }
      }
    }
    
    if (responseText) {
      loadingNode.innerHTML = responseText.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>');
    } else {
      loadingNode.innerHTML = `<strong>(Offline Mode Error)</strong><br><br>The Free AI engine is currently unreachable (this can happen due to an AdBlocker or Firewall blocking the request).<br><br>I checked my offline database but couldn't find a direct match. Try asking about general terms like: <strong>High Caliber Weapons, SMGs, Drones, Fighter Jets, or the M4A1.</strong>`;
    }
  }

  if (sendBtn) sendBtn.addEventListener('click', handleAiQuery);
  if (chatInput) chatInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleAiQuery();
  });

  // --- Comparison Engine Logic ---
  const item1Select = document.getElementById('compare-item-1');
  const item2Select = document.getElementById('compare-item-2');
  const col1 = document.getElementById('compare-col-1');
  const col2 = document.getElementById('compare-col-2');

  function populateSelects() {
    if(!item1Select || !item2Select || typeof equipmentData === 'undefined') return;
    
    let options = '<option value="">Select Equipment...</option>';
    equipmentData.forEach(item => {
      options += `<option value="${item.id}">${item.name} (${item.category})</option>`;
    });
    
    item1Select.innerHTML = options;
    item2Select.innerHTML = options;
  }

  function renderCompareColumn(itemId, container) {
    if (!itemId) {
      container.innerHTML = '<div style="text-align:center; padding: 40px; color: var(--text-muted);">Select an item to compare</div>';
      return;
    }

    const item = equipmentData.find(i => i.id === itemId);
    if (!item) return;

    let specsHtml = '';
    for (const [key, value] of Object.entries(item.specs)) {
      specsHtml += `
        <div class="spec-item">
          <span class="spec-label" style="text-transform: capitalize;">${key}</span>
          <span class="spec-value">${value}</span>
        </div>
      `;
    }
    
    const imageHtml = item.image ? `<img src="${item.image}" alt="blueprint" style="width:100%; border-radius:6px; margin-bottom:16px; border:1px solid rgba(0,255,204,0.2);">` : '';

    container.innerHTML = `
      <div class="glass-panel" style="padding: 24px; height: 100%;">
        ${imageHtml}
        <div class="card-category mono">${item.category}</div>
        <h3 style="font-size: 1.8rem; margin-bottom: 4px;">${item.name}</h3>
        <p style="color: var(--text-secondary); margin-bottom: 24px;">${item.country}</p>
        
        <div class="spec-group">
          <h4 class="spec-title">Core Specifications</h4>
          ${specsHtml}
        </div>
        
        <div class="spec-group">
          <h4 class="spec-title">Overview</h4>
          <div class="spec-item"><span class="spec-label">Quality</span><span class="spec-value">${item.buildQuality}</span></div>
          <div class="spec-item"><span class="spec-label">Introduced</span><span class="spec-value">${item.yearIntroduced}</span></div>
        </div>

        <div class="spec-group">
          <h4 class="spec-title">Key Advantage</h4>
          <p style="font-size: 0.9rem;">${item.whyItStandsOut}</p>
        </div>
      </div>
    `;
  }

  if (item1Select && item2Select) {
    populateSelects();
    item1Select.addEventListener('change', (e) => renderCompareColumn(e.target.value, col1));
    item2Select.addEventListener('change', (e) => renderCompareColumn(e.target.value, col2));
  }
});

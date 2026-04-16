(function () {
  const STORAGE_KEY = "apexforge-state-v1";
  const TOPICS = [
    "Algebra",
    "Calculus",
    "Combinatorics",
    "Number Theory",
    "Geometry",
    "Graphs",
    "DP",
    "Greedy",
    "Binary Search",
    "Data Structures"
  ];

  const MODES = {
    adaptive: {
      id: "adaptive",
      label: "Solo Training",
      description: "Infinite adaptive stream. Every next target sits near your edge.",
      timeMultiplier: 1.05,
      ratingOffset: 60
    },
    blitz: {
      id: "blitz",
      label: "Blitz Mode",
      description: "Pressure-first. Fast clocks. Punishes hesitation and rewards automaticity.",
      timeMultiplier: 0.72,
      ratingOffset: 20
    },
    exam: {
      id: "exam",
      label: "Exam Mode",
      description: "JEE-style pressure band with steadier pacing and tighter scoring penalties.",
      timeMultiplier: 0.92,
      ratingOffset: 80
    },
    grind: {
      id: "grind",
      label: "Grind Mode",
      description: "Repeat your worst conceptual cluster until the weakness stops breathing.",
      timeMultiplier: 1.12,
      ratingOffset: 35
    }
  };

  const CURATED_BANK = Array.isArray(window.APEXFORGE_CURATED_BANK) ? window.APEXFORGE_CURATED_BANK : [];
  const state = loadState();
  const ui = cacheDom();
  let currentProblem = null;
  let timerHandle = null;

  const generators = createProblemGenerators();
  initialize();

  function initialize() {
    bindEvents();
    renderModeGrid();
    hydrateInputs();
    nextProblem(true);
    renderAll();
  }

  function cacheDom() {
    return {
      userName: document.getElementById("userName"),
      hardcoreToggle: document.getElementById("hardcoreToggle"),
      weaknessToggle: document.getElementById("weaknessToggle"),
      modeGrid: document.getElementById("modeGrid"),
      sessionSignal: document.getElementById("sessionSignal"),
      activeModeChip: document.getElementById("activeModeChip"),
      ratingValue: document.getElementById("ratingValue"),
      growthZoneValue: document.getElementById("growthZoneValue"),
      streakValue: document.getElementById("streakValue"),
      pressureFitValue: document.getElementById("pressureFitValue"),
      leaderboardList: document.getElementById("leaderboardList"),
      problemHeadline: document.getElementById("problemHeadline"),
      problemSubline: document.getElementById("problemSubline"),
      timerValue: document.getElementById("timerValue"),
      timerFill: document.getElementById("timerFill"),
      problemTypeChip: document.getElementById("problemTypeChip"),
      problemRatingChip: document.getElementById("problemRatingChip"),
      problemTopicsChip: document.getElementById("problemTopicsChip"),
      problemSourceChip: document.getElementById("problemSourceChip"),
      problemQualityChip: document.getElementById("problemQualityChip"),
      riskChip: document.getElementById("riskChip"),
      problemTitle: document.getElementById("problemTitle"),
      problemStatement: document.getElementById("problemStatement"),
      problemSnippet: document.getElementById("problemSnippet"),
      optionsContainer: document.getElementById("optionsContainer"),
      integerAnswerWrap: document.getElementById("integerAnswerWrap"),
      integerAnswer: document.getElementById("integerAnswer"),
      submitBtn: document.getElementById("submitBtn"),
      hintOneBtn: document.getElementById("hintOneBtn"),
      hintTwoBtn: document.getElementById("hintTwoBtn"),
      solutionBtn: document.getElementById("solutionBtn"),
      nextBtn: document.getElementById("nextBtn"),
      feedbackBanner: document.getElementById("feedbackBanner"),
      hintOneText: document.getElementById("hintOneText"),
      hintTwoText: document.getElementById("hintTwoText"),
      solutionText: document.getElementById("solutionText"),
      altText: document.getElementById("altText"),
      weaknessList: document.getElementById("weaknessList"),
      errorMix: document.getElementById("errorMix"),
      patternTitle: document.getElementById("patternTitle"),
      patternDescription: document.getElementById("patternDescription"),
      attemptFeed: document.getElementById("attemptFeed")
    };
  }

  function loadState() {
    const base = {
      profileName: "Apex Candidate",
      selectedMode: "adaptive",
      hardcore: false,
      weaknessAttack: false,
      rating: 1620,
      bestStreak: 0,
      streak: 0,
      totalAttempted: 0,
      totalSolved: 0,
      totalTimeMs: 0,
      optionChangeCount: 0,
      revealState: {
        hintOne: false,
        hintTwo: false,
        solution: false
      },
      topicStats: {},
      errorStats: {
        conceptual: 0,
        calculation: 0,
        time: 0,
        impulsive: 0
      },
      recentAttempts: [],
      leaderboard: []
    };

    TOPICS.forEach((topic) => {
      base.topicStats[topic] = {
        attempted: 0,
        solved: 0,
        rating: 1600,
        avgTimeMs: 0
      };
    });

    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return base;
      }
      const saved = JSON.parse(raw);
      return mergeDeep(base, saved);
    } catch (error) {
      return base;
    }
  }

  function mergeDeep(base, saved) {
    const merged = { ...base, ...saved };
    merged.errorStats = { ...base.errorStats, ...(saved.errorStats || {}) };
    merged.revealState = { ...base.revealState, ...(saved.revealState || {}) };
    merged.topicStats = { ...base.topicStats };
    Object.keys(base.topicStats).forEach((topic) => {
      merged.topicStats[topic] = { ...base.topicStats[topic], ...((saved.topicStats || {})[topic] || {}) };
    });
    merged.recentAttempts = Array.isArray(saved.recentAttempts) ? saved.recentAttempts.slice(0, 20) : [];
    merged.leaderboard = Array.isArray(saved.leaderboard) ? saved.leaderboard.slice(0, 20) : [];
    return merged;
  }

  function persist() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function hydrateInputs() {
    ui.userName.value = state.profileName;
    ui.hardcoreToggle.checked = state.hardcore;
    ui.weaknessToggle.checked = state.weaknessAttack;
  }

  function bindEvents() {
    ui.userName.addEventListener("input", () => {
      state.profileName = ui.userName.value.trim() || "Apex Candidate";
      persist();
      renderLeaderboard();
    });

    ui.hardcoreToggle.addEventListener("change", () => {
      state.hardcore = ui.hardcoreToggle.checked;
      persist();
      if (currentProblem) {
        currentProblem.timeLimitMs = computeTimeLimit(currentProblem.templateMeta, currentProblem.problemMeta);
        currentProblem.startedAt = performance.now();
        startTimer();
      }
      renderAll();
    });

    ui.weaknessToggle.addEventListener("change", () => {
      state.weaknessAttack = ui.weaknessToggle.checked;
      persist();
      nextProblem(true);
    });

    ui.submitBtn.addEventListener("click", submitAttempt);
    ui.nextBtn.addEventListener("click", () => nextProblem(false));
    ui.hintOneBtn.addEventListener("click", () => revealLayer("hintOne"));
    ui.hintTwoBtn.addEventListener("click", () => revealLayer("hintTwo"));
    ui.solutionBtn.addEventListener("click", () => revealLayer("solution"));
    ui.integerAnswer.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        submitAttempt();
      }
    });
  }

  function renderModeGrid() {
    ui.modeGrid.innerHTML = "";
    Object.values(MODES).forEach((mode) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = `mode-card${state.selectedMode === mode.id ? " active" : ""}`;
      button.innerHTML = `
        <div class="mode-card-title">
          <strong>${mode.label}</strong>
          <span class="tag neutral">${mode.id.toUpperCase()}</span>
        </div>
        <p>${mode.description}</p>
      `;
      button.addEventListener("click", () => {
        state.selectedMode = mode.id;
        persist();
        renderModeGrid();
        nextProblem(true);
      });
      ui.modeGrid.appendChild(button);
    });
  }

  function renderAll() {
    renderTopSignals();
    renderProblem();
    renderStats();
    renderWeaknesses();
    renderErrorRadar();
    renderPattern();
    renderAttemptFeed();
    renderLeaderboard();
  }

  function renderTopSignals() {
    const mode = MODES[state.selectedMode];
    ui.sessionSignal.textContent = buildSignal();
    ui.activeModeChip.textContent = mode.label;
  }

  function buildSignal() {
    if (!state.totalAttempted) {
      return "Growth Zone Stable";
    }
    if (state.streak >= 4) {
      return "Confidence Rising";
    }
    const timeRatio = state.totalAttempted ? state.totalTimeMs / Math.max(1, state.totalAttempted) : 0;
    if (timeRatio > 80000) {
      return "Overthinking Spike";
    }
    if (state.errorStats.time > state.errorStats.conceptual + state.errorStats.calculation) {
      return "Time Pressure Dominant";
    }
    return "Adaptive Engine Locked";
  }

  function renderProblem() {
    if (!currentProblem) {
      return;
    }

    const mode = MODES[state.selectedMode];
    const problem = currentProblem.problem;
    const meta = currentProblem.problemMeta;
    ui.problemHeadline.textContent = problem.title;
    ui.problemSubline.textContent = `Selected in ${mode.label} because it matches your growth zone and pressure profile.`;
    ui.problemTypeChip.textContent = problem.typeLabel;
    ui.problemRatingChip.textContent = `Rating ${meta.rating}`;
    ui.problemTopicsChip.textContent = Object.keys(meta.topics).join(" / ");
    ui.problemSourceChip.textContent = meta.source || "Generated Drill";
    ui.problemQualityChip.textContent = meta.quality || "Generated";
    ui.riskChip.textContent = describeRisk(meta.rating);
    ui.problemTitle.textContent = problem.title;
    ui.problemStatement.textContent = problem.statement;
    ui.problemSnippet.textContent = problem.snippet || "";
    ui.problemSnippet.classList.toggle("hidden", !problem.snippet);
    ui.problemSubline.textContent = meta.trainingFocus
      ? `${meta.trainingFocus} Source: ${meta.source || "Generated Drill"}.`
      : `Selected in ${mode.label} because it matches your growth zone and pressure profile.`;

    const isInteger = problem.type === "integer";
    ui.integerAnswerWrap.classList.toggle("hidden", !isInteger);
    ui.optionsContainer.innerHTML = "";

    if (isInteger) {
      ui.integerAnswer.value = currentProblem.integerDraft || "";
    } else {
      renderOptions(problem);
    }

    ui.feedbackBanner.textContent = currentProblem.feedback || "Engage the engine. No tutorials. No mercy.";
    ui.feedbackBanner.className = `feedback-banner ${currentProblem.feedbackTone || "neutral"}`;

    ui.hintOneText.textContent = currentProblem.revealed.hintOne ? problem.hints[0] : "Locked.";
    ui.hintTwoText.textContent = currentProblem.revealed.hintTwo ? problem.hints[1] : "Locked.";
    ui.solutionText.textContent = currentProblem.revealed.solution
      ? problem.solution
      : "Locked until you commit.";
    ui.altText.textContent = currentProblem.revealed.solution
      ? problem.altMethod
      : "Alternate methods appear after solution reveal.";
  }

  function renderOptions(problem) {
    problem.options.forEach((option, index) => {
      const label = document.createElement("label");
      const selected = currentProblem.selectedOptions.includes(index);
      let classes = "option-card";
      if (selected) {
        classes += " selected";
      }
      if (currentProblem.locked) {
        if (isCorrectOption(problem, index)) {
          classes += " correct";
        } else if (selected) {
          classes += " incorrect";
        }
      }
      label.className = classes;

      const input = document.createElement("input");
      input.className = "option-control";
      input.type = problem.type === "multi" ? "checkbox" : "radio";
      input.name = "problem-option";
      input.checked = selected;
      input.disabled = currentProblem.locked;
      input.addEventListener("change", () => {
        if (currentProblem.locked) {
          return;
        }
        state.optionChangeCount += 1;
        currentProblem.optionChanges += 1;
        if (problem.type === "multi") {
          if (selected) {
            currentProblem.selectedOptions = currentProblem.selectedOptions.filter((value) => value !== index);
          } else {
            currentProblem.selectedOptions = currentProblem.selectedOptions.concat(index).sort((a, b) => a - b);
          }
        } else {
          currentProblem.selectedOptions = [index];
        }
        renderProblem();
      });

      const text = document.createElement("div");
      text.innerHTML = `<strong>${String.fromCharCode(65 + index)}.</strong> ${option}`;
      label.appendChild(input);
      label.appendChild(text);
      ui.optionsContainer.appendChild(label);
    });
  }

  function isCorrectOption(problem, index) {
    if (problem.type === "single") {
      return index === problem.answer;
    }
    return problem.answer.includes(index);
  }

  function describeRisk(rating) {
    const diff = rating - state.rating;
    if (diff > 160) {
      return "Very Dangerous";
    }
    if (diff > 60) {
      return "Slightly Uncomfortable";
    }
    if (diff < -80) {
      return "Consolidation";
    }
    return "Maximum Growth Zone";
  }

  function renderStats() {
    const avgAccuracy = state.totalAttempted ? Math.round((state.totalSolved / state.totalAttempted) * 100) : 0;
    const growthLow = Math.round(state.rating - 20);
    const growthHigh = Math.round(state.rating + MODES[state.selectedMode].ratingOffset + 80);
    ui.ratingValue.textContent = Math.round(state.rating);
    ui.growthZoneValue.textContent = `${growthLow} - ${growthHigh}`;
    ui.streakValue.textContent = `${state.streak} / best ${state.bestStreak}`;
    ui.pressureFitValue.textContent = `${avgAccuracy}% accurate`;
  }

  function renderWeaknesses() {
    const weaknessScores = TOPICS.map((topic) => {
      const stats = state.topicStats[topic];
      const accuracy = stats.attempted ? stats.solved / stats.attempted : 0.5;
      const weakness = (1 - accuracy) * 0.6 + Math.max(0, 1650 - stats.rating) / 800 + (stats.avgTimeMs > 0 ? Math.min(stats.avgTimeMs / 140000, 0.4) : 0.12);
      return { topic, weakness, accuracy, stats };
    }).sort((a, b) => b.weakness - a.weakness);

    ui.weaknessList.innerHTML = "";
    weaknessScores.slice(0, 4).forEach((entry) => {
      const item = document.createElement("div");
      item.className = "topic-item";
      item.innerHTML = `
        <div class="topic-head">
          <strong>${entry.topic}</strong>
          <span>${Math.round(entry.accuracy * 100)}% hit</span>
        </div>
        <div class="meter"><div class="meter-fill" style="width:${Math.min(entry.weakness * 100, 100)}%"></div></div>
      `;
      ui.weaknessList.appendChild(item);
    });
  }

  function renderErrorRadar() {
    const total = Object.values(state.errorStats).reduce((sum, value) => sum + value, 0) || 1;
    ui.errorMix.innerHTML = "";
    Object.entries(state.errorStats).forEach(([kind, value]) => {
      const row = document.createElement("div");
      row.className = "bar-row";
      row.innerHTML = `
        <div class="bar-head">
          <strong>${capitalize(kind)}</strong>
          <span>${value}</span>
        </div>
        <div class="meter"><div class="meter-fill" style="width:${(value / total) * 100}%"></div></div>
      `;
      ui.errorMix.appendChild(row);
    });
  }

  function renderPattern() {
    const attempts = state.recentAttempts.slice(0, 10);
    if (!attempts.length) {
      ui.patternTitle.textContent = "Calibrating...";
      ui.patternDescription.textContent = "We are still collecting enough pressure data to classify your decision behavior.";
      return;
    }

    const avgSpeedRatio = attempts.reduce((sum, item) => sum + item.timeRatio, 0) / attempts.length;
    const impulsive = state.errorStats.impulsive;
    const timeErrors = state.errorStats.time;
    const conceptual = state.errorStats.conceptual;
    const optionFlips = attempts.reduce((sum, item) => sum + (item.optionChanges || 0), 0);

    if (avgSpeedRatio < 0.35 && impulsive >= conceptual) {
      ui.patternTitle.textContent = "Impulsive Finisher";
      ui.patternDescription.textContent = "You commit fast, which creates speed upside, but your miss pattern suggests premature locking before full verification.";
      return;
    }
    if (avgSpeedRatio > 0.9 && timeErrors >= conceptual) {
      ui.patternTitle.textContent = "Pressure Drag";
      ui.patternDescription.textContent = "Your conceptual ceiling is decent, but under the clock you spend too long searching for certainty and get clipped by time.";
      return;
    }
    if (optionFlips >= 6) {
      ui.patternTitle.textContent = "Overthinking Loop";
      ui.patternDescription.textContent = "You revisit decisions too often. The signal suggests late-stage self-doubt rather than raw misunderstanding.";
      return;
    }
    ui.patternTitle.textContent = "Balanced Aggression";
    ui.patternDescription.textContent = "Your current pattern mixes solid speed with acceptable control. The next edge is topic-specific strengthening under stress.";
  }

  function renderAttemptFeed() {
    ui.attemptFeed.innerHTML = "";
    if (!state.recentAttempts.length) {
      const item = document.createElement("div");
      item.className = "attempt-item";
      item.textContent = "No attempts logged yet.";
      ui.attemptFeed.appendChild(item);
      return;
    }

    state.recentAttempts.slice(0, 6).forEach((attempt) => {
      const item = document.createElement("div");
      item.className = `attempt-item ${attempt.correct ? "good" : "bad"}`;
      item.innerHTML = `
        <div class="title">${attempt.title}</div>
        <div class="meta">${attempt.typeLabel} • ${attempt.topicText} • ${attempt.resultLabel}</div>
      `;
      ui.attemptFeed.appendChild(item);
    });
  }

  function renderLeaderboard() {
    ui.leaderboardList.innerHTML = "";
    const rows = [...state.leaderboard]
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);
    if (!rows.length) {
      const empty = document.createElement("div");
      empty.className = "leaderboard-item";
      empty.innerHTML = `<span class="rank">--</span><div><strong>No sessions yet</strong><div class="meta">Clear a challenge streak to seed the board</div></div><span>0</span>`;
      ui.leaderboardList.appendChild(empty);
      return;
    }

    rows.forEach((entry, index) => {
      const item = document.createElement("div");
      item.className = "leaderboard-item";
      item.innerHTML = `
        <span class="rank">#${index + 1}</span>
        <div>
          <strong>${entry.name}</strong>
          <div class="meta">${entry.mode} • ${entry.date}</div>
        </div>
        <strong>${entry.score}</strong>
      `;
      ui.leaderboardList.appendChild(item);
    });
  }

  function nextProblem(forceRefresh) {
    stopTimer();
    if (!forceRefresh && currentProblem && !currentProblem.locked) {
      currentProblem.feedback = "Current challenge still active. Either solve it or skip cleanly.";
      currentProblem.feedbackTone = "neutral";
      renderProblem();
      return;
    }

    const selected = selectProblem();
    currentProblem = {
      problem: selected.problem,
      problemMeta: selected.meta,
      templateMeta: selected.templateMeta,
      selectedOptions: [],
      integerDraft: "",
      locked: false,
      feedback: "Maximum growth zone engaged.",
      feedbackTone: "neutral",
      startedAt: performance.now(),
      timeLimitMs: computeTimeLimit(selected.templateMeta, selected.meta),
      revealed: {
        hintOne: false,
        hintTwo: false,
        solution: false
      },
      optionChanges: 0
    };

    ui.integerAnswer.value = "";
    startTimer();
    renderAll();
  }

  function selectProblem() {
    const candidates = [];
    const currentWeakness = weakestTopic();
    for (let i = 0; i < 18; i += 1) {
      const template = generators[Math.floor(Math.random() * generators.length)];
      const meta = template.meta();
      const problem = template.build();
      const target = state.rating + MODES[state.selectedMode].ratingOffset;
      let score = 1000 - Math.abs(meta.rating - target);
      Object.keys(meta.topics).forEach((topic) => {
        const stats = state.topicStats[topic];
        const topicWeakness = stats.attempted ? 1 - stats.solved / Math.max(1, stats.attempted) : 0.3;
        score += topicWeakness * 180 * meta.topics[topic];
        score += Math.max(0, 1660 - stats.rating) * 0.08 * meta.topics[topic];
      });
      if (state.weaknessAttack && Object.keys(meta.topics).includes(currentWeakness)) {
        score += 220;
      }
      if (meta.source === "Curated Core") {
        score += 280;
      }
      if (meta.quality && /Olympiad|Precision|Hybrid|Technique|Signal|Graph Theory|Concept/i.test(meta.quality)) {
        score += 70;
      }
      if (Array.isArray(meta.preferredModes) && meta.preferredModes.includes(state.selectedMode)) {
        score += 95;
      }
      if (state.selectedMode === "grind" && Object.keys(meta.topics).includes(currentWeakness)) {
        score += 180;
      }
      if (problem.type === "multi") {
        score -= 30;
      }
      if (problem.type === "integer" && state.errorStats.calculation > state.errorStats.conceptual) {
        score += 45;
      }
      candidates.push({ problem, meta, templateMeta: template.templateMeta, score });
    }

    candidates.sort((a, b) => b.score - a.score);
    return candidates[0];
  }

  function weakestTopic() {
    const entries = TOPICS.map((topic) => {
      const stats = state.topicStats[topic];
      const accuracy = stats.attempted ? stats.solved / stats.attempted : 0.5;
      const score = (1 - accuracy) * 0.7 + Math.max(0, 1650 - stats.rating) / 1000;
      return { topic, score };
    }).sort((a, b) => b.score - a.score);
    return entries[0].topic;
  }

  function computeTimeLimit(templateMeta, problemMeta) {
    const mode = MODES[state.selectedMode];
    const avgSpeed = state.totalAttempted ? state.totalTimeMs / state.totalAttempted : problemMeta.expectedTimeMs;
    const speedAdjustment = avgSpeed > problemMeta.expectedTimeMs ? 1.08 : 0.95;
    const hardcorePenalty = state.hardcore ? 0.78 : 1;
    const weaknessPenalty = state.weaknessAttack ? 0.94 : 1;
    return Math.max(
      25000,
      Math.round(problemMeta.expectedTimeMs * mode.timeMultiplier * speedAdjustment * hardcorePenalty * weaknessPenalty)
    );
  }

  function startTimer() {
    stopTimer();
    timerHandle = setInterval(() => {
      if (!currentProblem || currentProblem.locked) {
        return;
      }
      const elapsed = performance.now() - currentProblem.startedAt;
      const remaining = Math.max(0, currentProblem.timeLimitMs - elapsed);
      updateTimerDisplay(remaining, currentProblem.timeLimitMs);
      if (remaining <= 0) {
        stopTimer();
        lockProblem(false, "Time breach. Pressure won this round.", classifyError(true, null, 0));
      }
    }, 100);
  }

  function stopTimer() {
    if (timerHandle) {
      clearInterval(timerHandle);
      timerHandle = null;
    }
  }

  function updateTimerDisplay(remainingMs, totalMs) {
    const minutes = Math.floor(remainingMs / 60000);
    const seconds = Math.floor((remainingMs % 60000) / 1000);
    ui.timerValue.textContent = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
    const ratio = totalMs ? remainingMs / totalMs : 1;
    ui.timerFill.style.width = `${Math.max(ratio * 100, 0)}%`;
    if (ratio < 0.2) {
      ui.timerFill.style.background = "linear-gradient(90deg, #ff5c70, #ff7e3c)";
    } else if (ratio < 0.45) {
      ui.timerFill.style.background = "linear-gradient(90deg, #ffd057, #ff7e3c)";
    } else {
      ui.timerFill.style.background = "linear-gradient(90deg, #49f0a0, #00dcff, #ff7e3c)";
    }
  }

  function submitAttempt() {
    if (!currentProblem || currentProblem.locked) {
      return;
    }

    const problem = currentProblem.problem;
    const elapsed = performance.now() - currentProblem.startedAt;
    let isCorrect = false;
    let payload = null;

    if (problem.type === "integer") {
      const raw = ui.integerAnswer.value.trim();
      currentProblem.integerDraft = raw;
      payload = parseNumericAnswer(raw);
      if (payload === null) {
        currentProblem.feedback = "Integer answer required. Empty confidence is not a move.";
        currentProblem.feedbackTone = "neutral";
        renderProblem();
        return;
      }
      isCorrect = payload === problem.answer;
    } else if (problem.type === "single") {
      if (currentProblem.selectedOptions.length !== 1) {
        currentProblem.feedback = "Lock one option. Precision matters.";
        currentProblem.feedbackTone = "neutral";
        renderProblem();
        return;
      }
      payload = currentProblem.selectedOptions[0];
      isCorrect = payload === problem.answer;
    } else {
      if (!currentProblem.selectedOptions.length) {
        currentProblem.feedback = "Select all correct options. Passive observation does not count.";
        currentProblem.feedbackTone = "neutral";
        renderProblem();
        return;
      }
      payload = [...currentProblem.selectedOptions];
      isCorrect = sameSet(payload, problem.answer);
    }

    const errorKind = isCorrect ? null : classifyError(false, payload, elapsed);
    lockProblem(isCorrect, isCorrect ? buildSuccessMessage(elapsed) : buildFailureMessage(errorKind), errorKind);
  }

  function parseNumericAnswer(value) {
    if (!/^[-+]?\d+$/.test(value)) {
      return null;
    }
    return Number(value);
  }

  function sameSet(a, b) {
    if (a.length !== b.length) {
      return false;
    }
    return [...a].sort().every((value, index) => value === [...b].sort()[index]);
  }

  function classifyError(timedOut, payload, elapsed) {
    if (timedOut) {
      return "time";
    }
    const ratio = elapsed / currentProblem.timeLimitMs;
    if (ratio < 0.22) {
      return "impulsive";
    }
    if (currentProblem.problem.type === "integer") {
      return "calculation";
    }
    if (currentProblem.optionChanges >= 2) {
      return "conceptual";
    }
    if (ratio > 0.85) {
      return "time";
    }
    return "conceptual";
  }

  function buildSuccessMessage(elapsed) {
    const ratio = elapsed / currentProblem.timeLimitMs;
    if (ratio < 0.35) {
      return "Cold. Fast. Correct. Growth signal spiking.";
    }
    if (ratio < 0.72) {
      return "Cracked cleanly. Pressure handled.";
    }
    return "Correct, but the clock still leaned on you.";
  }

  function buildFailureMessage(errorKind) {
    if (errorKind === "impulsive") {
      return "Too fast. You guessed before the structure settled.";
    }
    if (errorKind === "calculation") {
      return "Idea may be close. Execution leaked points.";
    }
    if (errorKind === "time") {
      return "Concept not absent. Time discipline broke first.";
    }
    return "Conceptual miss. This topic is still unstable under pressure.";
  }

  function lockProblem(isCorrect, feedback, errorKind) {
    stopTimer();
    currentProblem.locked = true;
    currentProblem.feedback = feedback;
    currentProblem.feedbackTone = isCorrect ? "good" : "bad";
    currentProblem.revealed.solution = !isCorrect;
    if (!isCorrect) {
      currentProblem.revealed.hintOne = true;
    }
    updateAnalytics(isCorrect, errorKind);
    renderAll();
  }

  function updateAnalytics(isCorrect, errorKind) {
    const elapsed = performance.now() - currentProblem.startedAt;
    const meta = currentProblem.problemMeta;
    const expected = 1 / (1 + Math.pow(10, (meta.rating - state.rating) / 360));
    const outcome = isCorrect ? 1 : 0;
    const ratingDelta = Math.round(26 * (outcome - expected));
    state.rating += ratingDelta;
    state.totalAttempted += 1;
    state.totalSolved += isCorrect ? 1 : 0;
    state.totalTimeMs += elapsed;
    state.streak = isCorrect ? state.streak + 1 : 0;
    state.bestStreak = Math.max(state.bestStreak, state.streak);

    Object.entries(meta.topics).forEach(([topic, weight]) => {
      const stats = state.topicStats[topic];
      stats.attempted += 1;
      stats.solved += isCorrect ? 1 : 0;
      stats.rating += Math.round(ratingDelta * weight);
      stats.avgTimeMs = stats.avgTimeMs
        ? Math.round(stats.avgTimeMs * 0.72 + elapsed * 0.28)
        : Math.round(elapsed);
    });

    if (!isCorrect && errorKind) {
      state.errorStats[errorKind] += 1;
    }

    const attemptRecord = {
      title: currentProblem.problem.title,
      typeLabel: currentProblem.problem.typeLabel,
      topicText: Object.keys(meta.topics).join(" / "),
      resultLabel: isCorrect ? "Solved" : `Missed • ${capitalize(errorKind || "unknown")}`,
      correct: isCorrect,
      timeRatio: elapsed / currentProblem.timeLimitMs,
      optionChanges: currentProblem.optionChanges
    };
    state.recentAttempts.unshift(attemptRecord);
    state.recentAttempts = state.recentAttempts.slice(0, 12);

    const score = computeSessionScore();
    state.leaderboard.push({
      name: state.profileName,
      mode: MODES[state.selectedMode].label,
      score,
      date: new Date().toLocaleDateString()
    });
    state.leaderboard = state.leaderboard.sort((a, b) => b.score - a.score).slice(0, 12);
    persist();
  }

  function computeSessionScore() {
    const accuracy = state.totalAttempted ? state.totalSolved / state.totalAttempted : 0;
    const ratingImpact = Math.round(state.rating);
    return Math.round(ratingImpact * 0.35 + accuracy * 500 + state.bestStreak * 28);
  }

  function revealLayer(layer) {
    if (!currentProblem) {
      return;
    }
    if (layer === "hintTwo" && !currentProblem.revealed.hintOne) {
      currentProblem.revealed.hintOne = true;
    }
    if (layer === "solution") {
      currentProblem.revealed.hintOne = true;
      currentProblem.revealed.hintTwo = true;
      currentProblem.revealed.solution = true;
    } else {
      currentProblem.revealed[layer] = true;
    }
    renderProblem();
  }

  function createProblemGenerators() {
    return [...buildCuratedGenerators(), ...buildProceduralGenerators()];
  }

  function buildCuratedGenerators() {
    return CURATED_BANK.map((entry) => ({
      templateMeta: {
        id: entry.id,
        family: entry.type,
        curated: true
      },
      meta() {
        return {
          rating: entry.meta.rating,
          expectedTimeMs: entry.meta.expectedTimeMs,
          topics: entry.meta.topics,
          source: entry.meta.source,
          quality: entry.meta.quality,
          trainingFocus: entry.meta.trainingFocus,
          preferredModes: entry.meta.preferredModes || []
        };
      },
      build() {
        return {
          type: entry.type,
          typeLabel: entry.typeLabel,
          title: entry.title,
          statement: entry.statement,
          snippet: entry.snippet || "",
          options: entry.options ? [...entry.options] : undefined,
          answer: Array.isArray(entry.answer) ? [...entry.answer] : entry.answer,
          hints: [...entry.hints],
          solution: entry.solution,
          altMethod: entry.altMethod
        };
      }
    }));
  }

  function buildProceduralGenerators() {
    return [
      {
        templateMeta: { id: "algebra-symmetric", family: "integer" },
        meta() {
          return {
            rating: randInt(1480, 1740),
            expectedTimeMs: randInt(55000, 80000),
            topics: { Algebra: 0.85, "Number Theory": 0.15 },
            source: "Generator Lab",
            quality: "Variation Drill",
            trainingFocus: "Fast algebraic identity recall under moderate pressure.",
            preferredModes: ["adaptive", "blitz"]
          };
        },
        build() {
          const s = randPick([12, 14, 16, 18, 20]);
          const p = randPick([20, 24, 28, 30, 32]);
          return {
            type: "integer",
            typeLabel: "Integer Answer",
            title: "Symmetric Compression",
            statement:
              `If real numbers a and b satisfy a + b = ${s} and ab = ${p}, find a^2 + b^2.`,
            answer: s * s - 2 * p,
            hints: [
              "Avoid solving for a and b individually if a symmetric identity exists.",
              "Use a^2 + b^2 = (a + b)^2 - 2ab."
            ],
            solution:
              `Since a^2 + b^2 = (a + b)^2 - 2ab, the value is ${s}^2 - 2(${p}) = ${s * s - 2 * p}.`,
            altMethod:
              "You could form x^2 - sx + p = 0 and compute roots, but that wastes time under pressure."
          };
        }
      },
      {
        templateMeta: { id: "calculus-minimum", family: "integer" },
        meta() {
          return {
            rating: randInt(1580, 1820),
            expectedTimeMs: randInt(65000, 92000),
            topics: { Calculus: 0.72, Algebra: 0.28 },
            source: "Generator Lab",
            quality: "Variation Drill",
            trainingFocus: "Optimization reflex via AM-GM and derivative recognition.",
            preferredModes: ["adaptive", "blitz"]
          };
        },
        build() {
          const k = randPick([16, 25, 36, 49, 64, 81]);
          const root = Math.sqrt(k);
          return {
            type: "integer",
            typeLabel: "Integer Answer",
            title: "Optimization Under Pressure",
            statement:
              `For x > 0, find the minimum value of x + ${k}/x.`,
            answer: 2 * root,
            hints: [
              "Either differentiate or use AM-GM.",
              `x + ${k}/x >= 2sqrt(${k}) for x > 0.`
            ],
            solution:
              `By AM-GM, x + ${k}/x >= 2sqrt(${k}) = ${2 * root}, with equality at x = ${root}.`,
            altMethod:
              "Differentiating f(x) = x + k/x gives f'(x) = 1 - k/x^2, so x = sqrt(k) gives the same minimum."
          };
        }
      },
      {
        templateMeta: { id: "comb-nonadjacent", family: "integer" },
        meta() {
          return {
            rating: randInt(1500, 1760),
            expectedTimeMs: randInt(60000, 84000),
            topics: { Combinatorics: 0.9, DP: 0.1 },
            source: "Generator Lab",
            quality: "Variation Drill",
            trainingFocus: "Constraint counting with adjacency exclusion.",
            preferredModes: ["adaptive", "grind"]
          };
        },
        build() {
          const n = randPick([7, 8, 9, 10, 11]);
          const ans = ((n - 1) * (n - 2)) / 2;
          return {
            type: "integer",
            typeLabel: "Integer Answer",
            title: "Spacing Constraint",
            statement:
              `How many ways can you choose 2 seats from a row of ${n} seats so that the chosen seats are not adjacent?`,
            answer: ans,
            hints: [
              "Total pairs minus adjacent pairs is one route.",
              `Total pairs = C(${n}, 2), adjacent pairs = ${n - 1}.`
            ],
            solution:
              `Number of all pairs is C(${n}, 2) = ${(n * (n - 1)) / 2}. Adjacent pairs = ${n - 1}. So the answer is ${ans}.`,
            altMethod:
              "Compress adjacent exclusion by mapping chosen seats i < j with j >= i + 2 to a standard combination count C(n - 1, 2)."
          };
        }
      },
      {
        templateMeta: { id: "dp-no-consecutive", family: "integer" },
        meta() {
          return {
            rating: randInt(1620, 1880),
            expectedTimeMs: randInt(70000, 95000),
            topics: { DP: 0.75, Combinatorics: 0.25 },
            source: "Generator Lab",
            quality: "Variation Drill",
            trainingFocus: "State transition recognition in binary-constraint DP.",
            preferredModes: ["adaptive", "grind"]
          };
        },
        build() {
          const n = randPick([6, 7, 8, 9, 10]);
          const dp = [1, 2];
          for (let i = 2; i <= n; i += 1) {
            dp[i] = dp[i - 1] + dp[i - 2];
          }
          return {
            type: "integer",
            typeLabel: "Integer Answer",
            title: "Binary Constraint Count",
            statement:
              `How many binary strings of length ${n} contain no two consecutive 1s?`,
            answer: dp[n],
            hints: [
              "Separate strings ending in 0 and strings ending in 1.",
              "This recurrence collapses to Fibonacci-style growth."
            ],
            solution:
              `Let f(n) be the required count. Then f(n) = f(n - 1) + f(n - 2), with f(0) = 1 and f(1) = 2. So f(${n}) = ${dp[n]}.`,
            altMethod:
              "Model it as tiling a strip with monomers and dominoes where a 1 must be followed by a forced 0."
          };
        }
      },
      {
        templateMeta: { id: "graph-bfs", family: "integer" },
        meta() {
          return {
            rating: randInt(1680, 1950),
            expectedTimeMs: randInt(78000, 105000),
            topics: { Graphs: 0.72, DP: 0.18, Combinatorics: 0.1 },
            source: "Generator Lab",
            quality: "Variation Drill",
            trainingFocus: "Shortest-path counting through move-structure simplification.",
            preferredModes: ["adaptive", "exam"]
          };
        },
        build() {
          const n = randPick([5, 6, 7]);
          const paths = n - 1;
          return {
            type: "integer",
            typeLabel: "Integer Answer",
            title: "Grid Shortest Paths",
            statement:
              `On an ${(n - 1)} x 1 corridor grid, you move from (0,0) to (${n - 2},1) using only Right or Up moves. How many shortest paths exist?`,
            answer: paths,
            hints: [
              "A shortest path has a fixed total number of moves.",
              "Choose where the single Up move occurs among the shortest path steps."
            ],
            solution:
              `You need ${n - 2} Right moves and 1 Up move, for a total of ${n - 1} moves. Choose the position of the Up move, so the answer is ${n - 1}.`,
            altMethod:
              "This is the binomial count C((n - 2) + 1, 1)."
          };
        }
      },
      {
        templateMeta: { id: "single-complexity", family: "single" },
        meta() {
          return {
            rating: randInt(1520, 1780),
            expectedTimeMs: randInt(52000, 74000),
            topics: { "Binary Search": 0.28, "Data Structures": 0.32, Greedy: 0.1, DP: 0.3 },
            source: "Generator Lab",
            quality: "Concept Check",
            trainingFocus: "Precision on baseline data structure complexity facts.",
            preferredModes: ["adaptive", "blitz"]
          };
        },
        build() {
          return {
            type: "single",
            typeLabel: "MCQ Single",
            title: "Algorithmic Complexity Signal",
            statement:
              "A Fenwick Tree on an array of size n supports point update and prefix sum query in which asymptotic time per operation?",
            options: ["O(1)", "O(log n)", "O(sqrt n)", "O(n log n)"],
            answer: 1,
            hints: [
              "Think of how many binary jumps happen in one traversal.",
              "Each operation climbs or descends by least-significant-bit increments."
            ],
            solution:
              "Both update and prefix query move through indices by adding or subtracting the least significant set bit, so each takes O(log n).",
            altMethod:
              "The structure compresses prefix information hierarchically. You do not touch all elements, and the number of touched blocks is logarithmic."
          };
        }
      },
      {
        templateMeta: { id: "single-derivative", family: "single" },
        meta() {
          return {
            rating: randInt(1600, 1860),
            expectedTimeMs: randInt(60000, 90000),
            topics: { Calculus: 0.82, Algebra: 0.18 },
            source: "Generator Lab",
            quality: "Concept Check",
            trainingFocus: "Stationary point identification without wasted algebra.",
            preferredModes: ["adaptive", "exam"]
          };
        },
        build() {
          const a = randPick([2, 3, 4, 5]);
          const b = randPick([12, 18, 24, 30]);
          const critical = b / (2 * a);
          return {
            type: "single",
            typeLabel: "MCQ Single",
            title: "Stationary Point Detection",
            statement:
              `For f(x) = ${a}x^2 - ${b}x + 7, which option gives the x-coordinate of the stationary point?`,
            options: [String(critical - 1), String(critical), String(critical + 1), String(critical + 2)],
            answer: 1,
            hints: [
              "Differentiate and set the derivative to zero.",
              `f'(x) = ${2 * a}x - ${b}.`
            ],
            solution:
              `The derivative is ${2 * a}x - ${b}. Setting it to zero gives x = ${b}/${2 * a} = ${critical}.`,
            altMethod:
              "You can also read the axis of symmetry of a quadratic ax^2 + bx + c as -b/(2a)."
          };
        }
      },
      {
        templateMeta: { id: "single-geometry", family: "single" },
        meta() {
          return {
            rating: randInt(1580, 1840),
            expectedTimeMs: randInt(62000, 90000),
            topics: { Geometry: 0.85, Algebra: 0.15 },
            source: "Generator Lab",
            quality: "Concept Check",
            trainingFocus: "Coordinate geometry sign discipline.",
            preferredModes: ["adaptive", "blitz"]
          };
        },
        build() {
          const h = randPick([2, 3, 4, 5]);
          const k = randPick([1, 2, 3, 4]);
          const r = randPick([3, 4, 5, 6]);
          return {
            type: "single",
            typeLabel: "MCQ Single",
            title: "Circle Center Lock",
            statement:
              `The circle (x - ${h})^2 + (y + ${k})^2 = ${r * r} has center`,
            options: [
              `(${h}, ${k})`,
              `(${-h}, ${k})`,
              `(${h}, ${-k})`,
              `(${-h}, ${-k})`
            ],
            answer: 2,
            hints: [
              "Compare directly with (x - a)^2 + (y - b)^2 = r^2.",
              "The sign inside the bracket is opposite the coordinate outside."
            ],
            solution:
              `A standard circle is centered at (a, b) when written as (x - a)^2 + (y - b)^2 = r^2. Here y + ${k} = y - (${-k}), so the center is (${h}, ${-k}).`,
            altMethod:
              "If in doubt, plug in the point that makes both squared terms zero."
          };
        }
      },
      {
        templateMeta: { id: "multi-binary-search", family: "multi" },
        meta() {
          return {
            rating: randInt(1720, 1980),
            expectedTimeMs: randInt(80000, 112000),
            topics: { "Binary Search": 0.62, Greedy: 0.18, Graphs: 0.2 },
            source: "Generator Lab",
            quality: "Technique Check",
            trainingFocus: "Monotone feasibility recognition under option noise.",
            preferredModes: ["adaptive", "exam"]
          };
        },
        build() {
          return {
            type: "multi",
            typeLabel: "MCQ Multiple",
            title: "When Binary Search On Answer Works",
            statement:
              "Select all statements that are valid requirements or uses for binary search on answer.",
            options: [
              "The predicate should change monotonically from false to true or true to false.",
              "The search space must be pre-sorted as an explicit array.",
              "A feasibility check can replace directly computing the optimum.",
              "Binary search on answer is impossible for integer domains."
            ],
            answer: [0, 2],
            hints: [
              "The key is monotonic feasibility, not necessarily a sorted stored array.",
              "You often binary search an implicit numeric range."
            ],
            solution:
              "Correct statements are 1 and 3. Binary search on answer needs a monotone predicate and usually uses a feasibility check over an implicit range. It does not require an explicit sorted array, and it absolutely works on integers.",
            altMethod:
              "Think of classic problems like minimizing the maximum load or finding the smallest valid threshold."
          };
        }
      },
      {
        templateMeta: { id: "multi-kadane", family: "multi" },
        meta() {
          return {
            rating: randInt(1700, 1960),
            expectedTimeMs: randInt(82000, 108000),
            topics: { DP: 0.62, "Data Structures": 0.22, Greedy: 0.16 },
            source: "Generator Lab",
            quality: "Technique Check",
            trainingFocus: "Understanding of local-state DP and greedy reset logic.",
            preferredModes: ["adaptive", "exam"]
          };
        },
        build() {
          return {
            type: "multi",
            typeLabel: "MCQ Multiple",
            title: "Kadane Signal Check",
            statement:
              "Select all correct statements about Kadane's algorithm for maximum subarray sum.",
            options: [
              "It can be seen as a DP over best subarray ending at each index.",
              "It always requires a segment tree to work in linear time.",
              "It resets the running sum when carrying it forward becomes harmful.",
              "It cannot handle arrays with all negative values if implemented carefully."
            ],
            answer: [0, 2],
            hints: [
              "Kadane is linear and local. Ask what state it really keeps.",
              "A correct version can still return the largest negative element."
            ],
            solution:
              "Statements 1 and 3 are correct. Kadane is a DP-like linear scan that keeps the best subarray ending at the current position, and it drops negative baggage when extending would hurt. It does not need a segment tree and can handle all-negative arrays if initialized correctly.",
            altMethod:
              "The recurrence is bestEndingHere = max(a[i], a[i] + bestEndingHere)."
          };
        }
      },
      {
        templateMeta: { id: "hybrid-loop-output", family: "integer" },
        meta() {
          return {
            rating: randInt(1760, 2020),
            expectedTimeMs: randInt(86000, 118000),
            topics: { "Data Structures": 0.15, DP: 0.15, "Number Theory": 0.1, Greedy: 0.1, Algebra: 0.5 },
            source: "Generator Lab",
            quality: "Hybrid Drill",
            trainingFocus: "Code-to-formula compression without simulation.",
            preferredModes: ["adaptive", "exam", "grind"]
          };
        },
        build() {
          const n = randPick([5, 6, 7, 8]);
          const sum = (n * (n + 1) * (2 * n + 1)) / 6;
          return {
            type: "integer",
            typeLabel: "Hybrid Math -> Code",
            title: "Loop Compression",
            statement:
              `A program runs:\nfor i = 1 to ${n}\n  ans += i * i\nWhat is the final value of ans?`,
            snippet: `long long ans = 0;\nfor (int i = 1; i <= ${n}; ++i) {\n    ans += i * i;\n}`,
            answer: sum,
            hints: [
              "This is a classical formula, but direct evaluation is also fast for small n.",
              "Use 1^2 + 2^2 + ... + n^2 = n(n+1)(2n+1)/6."
            ],
            solution:
              `The sum of squares up to ${n} is ${n}(${n}+1)(2${n}+1)/6 = ${sum}.`,
            altMethod:
              "For an interview or contest, memorizing the sum-of-squares formula saves real time on loop-output questions."
          };
        }
      },
      {
        templateMeta: { id: "number-theory-remainder", family: "single" },
        meta() {
          return {
            rating: randInt(1650, 1910),
            expectedTimeMs: randInt(70000, 98000),
            topics: { "Number Theory": 0.82, Algebra: 0.18 },
            source: "Generator Lab",
            quality: "Concept Check",
            trainingFocus: "Modular arithmetic reduction under limited time.",
            preferredModes: ["adaptive", "blitz"]
          };
        },
        build() {
          const mod = randPick([7, 9, 11, 13]);
          const power = randPick([4, 5, 6]);
          const residue = Math.pow(2, power) % mod;
          const options = [residue, (residue + 2) % mod, (residue + 4) % mod, (residue + 6) % mod];
          return {
            type: "single",
            typeLabel: "MCQ Single",
            title: "Residue Tracking",
            statement:
              `What is the remainder when 2^${power} is divided by ${mod}?`,
            options: options.map(String),
            answer: 0,
            hints: [
              "Compute powers of 2 modulo the modulus instead of the raw number.",
              "Reduce after each multiplication."
            ],
            solution:
              `Compute modulo ${mod}: 2^${power} mod ${mod} = ${residue}.`,
            altMethod:
              "Spotting cycles in powers modulo m becomes important in harder modular arithmetic."
          };
        }
      }
    ];
  }

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function randPick(values) {
    return values[Math.floor(Math.random() * values.length)];
  }

  function capitalize(word) {
    return word ? word.charAt(0).toUpperCase() + word.slice(1) : "";
  }
})();

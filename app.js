(function () {
  "use strict";

  const STORAGE_KEY = "detail-reminder-box-v1";
  const APP_NAME = "小细节提醒箱";

  const DEFAULT_DATA = {
    version: 1,
    tags: [],
    studyRecords: [],
    tasks: [],
    weeklyReviews: {},
    dailyReminder: null
  };

  const TAG_WEIGHTS = { "低": 1, "中": 2, "高": 4 };
  const TEMPLATE_DATA = {
    logo: {
      title: "LOGO 需求模板",
      intro: "请尽量填写具体，参考图可以单独发。",
      fields: {
        "用途": "",
        "尺寸": "",
        "风格参考": "",
        "文字内容": "",
        "颜色要求": "",
        "是否商用": "",
        "截止时间": "",
        "预算": "",
        "交付格式": "PNG / JPG / SVG / AI / PSD",
        "备注": ""
      }
    },
    print: {
      title: "印花需求模板",
      intro: "适合服装、周边、包装等印花图案需求。",
      fields: {
        "用途": "",
        "尺寸": "",
        "风格参考": "",
        "文字内容": "",
        "颜色要求": "",
        "是否商用": "",
        "截止时间": "",
        "预算": "",
        "交付格式": "PNG 透明底 / PSD / AI",
        "备注": ""
      }
    },
    poster: {
      title: "海报需求模板",
      intro: "先确认尺寸、平台和必须出现的信息。",
      fields: {
        "用途": "",
        "尺寸": "",
        "风格参考": "",
        "文字内容": "",
        "颜色要求": "",
        "是否商用": "",
        "截止时间": "",
        "预算": "",
        "交付格式": "JPG / PNG / PSD",
        "备注": ""
      }
    },
    phone: {
      title: "手机壳需求模板",
      intro: "需要确认机型、开孔位置和印刷区域。",
      fields: {
        "用途": "",
        "尺寸": "手机型号 / 壳型 / 印刷区域",
        "风格参考": "",
        "文字内容": "",
        "颜色要求": "",
        "是否商用": "",
        "截止时间": "",
        "预算": "",
        "交付格式": "PNG / PSD / AI",
        "备注": ""
      }
    },
    pptui: {
      title: "PPT/UI 需求模板",
      intro: "适合页面设计、提案美化、界面视觉稿。",
      fields: {
        "用途": "",
        "尺寸": "PPT 比例 / 设备尺寸 / 页面数量",
        "风格参考": "",
        "文字内容": "",
        "颜色要求": "",
        "是否商用": "",
        "截止时间": "",
        "预算": "",
        "交付格式": "PPTX / Figma / PNG / PDF",
        "备注": ""
      }
    }
  };

  let data = loadData();
  let filters = {
    tagSearch: "",
    tagCategory: "全部",
    taskStatus: "全部",
    taskType: "全部"
  };

  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => Array.from(document.querySelectorAll(selector));

  const els = {
    todayLabel: $("#todayLabel"),
    todayDate: $("#todayDate"),
    navButtons: $$(".nav-btn"),
    views: $$(".view"),
    goViewButtons: $$("[data-go-view]"),

    dailyTagMeta: $("#dailyTagMeta"),
    dailyTagContent: $("#dailyTagContent"),
    ackDailyTagBtn: $("#ackDailyTagBtn"),
    dashboardTasksList: $("#dashboardTasksList"),
    openTodayStudyBtn: $("#openTodayStudyBtn"),
    todayStudyStatus: $("#todayStudyStatus"),
    dashWeekStudyDays: $("#dashWeekStudyDays"),
    dashWeekHours: $("#dashWeekHours"),
    dashStreak: $("#dashStreak"),
    dashMoodAvg: $("#dashMoodAvg"),
    dashEfficiencyAvg: $("#dashEfficiencyAvg"),

    tagForm: $("#tagForm"),
    tagId: $("#tagId"),
    tagFormTitle: $("#tagFormTitle"),
    tagContent: $("#tagContent"),
    tagCategory: $("#tagCategory"),
    tagImportance: $("#tagImportance"),
    tagStatus: $("#tagStatus"),
    resetTagFormBtn: $("#resetTagFormBtn"),
    cancelTagEditBtn: $("#cancelTagEditBtn"),
    tagSearch: $("#tagSearch"),
    tagCategoryFilter: $("#tagCategoryFilter"),
    tagsList: $("#tagsList"),

    studyForm: $("#studyForm"),
    studyDate: $("#studyDate"),
    studyHours: $("#studyHours"),
    studyHistory: $("#studyHistory"),
    studyEnglish: $("#studyEnglish"),
    studySketch: $("#studySketch"),
    studyPolitics: $("#studyPolitics"),
    studyMood: $("#studyMood"),
    studyEfficiency: $("#studyEfficiency"),
    studyIssue: $("#studyIssue"),
    studyTomorrow: $("#studyTomorrow"),
    studySummary: $("#studySummary"),
    loadTodayStudyBtn: $("#loadTodayStudyBtn"),
    studyHistoryDate: $("#studyHistoryDate"),
    studyRecordsList: $("#studyRecordsList"),

    taskForm: $("#taskForm"),
    taskId: $("#taskId"),
    taskFormTitle: $("#taskFormTitle"),
    taskContent: $("#taskContent"),
    taskType: $("#taskType"),
    taskDueDate: $("#taskDueDate"),
    taskPriority: $("#taskPriority"),
    taskStatus: $("#taskStatus"),
    taskNotes: $("#taskNotes"),
    resetTaskFormBtn: $("#resetTaskFormBtn"),
    cancelTaskEditBtn: $("#cancelTaskEditBtn"),
    taskStatusFilter: $("#taskStatusFilter"),
    taskTypeFilter: $("#taskTypeFilter"),
    tasksList: $("#tasksList"),

    weekStudyDays: $("#weekStudyDays"),
    weekHours: $("#weekHours"),
    weekMoodAvg: $("#weekMoodAvg"),
    weekEfficiencyAvg: $("#weekEfficiencyAvg"),
    weekDoneTasks: $("#weekDoneTasks"),
    weekOpenTasks: $("#weekOpenTasks"),
    weekNewTags: $("#weekNewTags"),
    weekKeywords: $("#weekKeywords"),
    weeklyReviewText: $("#weeklyReviewText"),
    saveWeeklyReviewBtn: $("#saveWeeklyReviewBtn"),
    weeklyReviewStatus: $("#weeklyReviewStatus"),

    templateSelect: $("#templateSelect"),
    templateOutput: $("#templateOutput"),
    copyTemplateBtn: $("#copyTemplateBtn"),
    templateMessage: $("#templateMessage"),

    countTags: $("#countTags"),
    countStudy: $("#countStudy"),
    countTasks: $("#countTasks"),
    exportDataBtn: $("#exportDataBtn"),
    importDataInput: $("#importDataInput"),
    clearDataBtn: $("#clearDataBtn"),
    backupMessage: $("#backupMessage")
  };

  function loadData() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      return normalizeData(saved || DEFAULT_DATA);
    } catch (error) {
      console.warn("读取本地数据失败，已使用空数据。", error);
      return cloneDefaultData();
    }
  }

  function cloneDefaultData() {
    return JSON.parse(JSON.stringify(DEFAULT_DATA));
  }

  function normalizeData(input) {
    const source = input && typeof input === "object" ? input : {};
    return {
      version: 1,
      tags: Array.isArray(source.tags) ? source.tags : [],
      studyRecords: Array.isArray(source.studyRecords) ? source.studyRecords : [],
      tasks: Array.isArray(source.tasks) ? source.tasks : [],
      weeklyReviews: source.weeklyReviews && typeof source.weeklyReviews === "object" ? source.weeklyReviews : {},
      dailyReminder: source.dailyReminder || null
    };
  }

  function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  function makeId(prefix) {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return `${prefix}_${window.crypto.randomUUID()}`;
    }
    return `${prefix}_${Date.now()}_${Math.random().toString(16).slice(2)}`;
  }

  function todayKey() {
    return dateKey(new Date());
  }

  function dateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function parseDateKey(value) {
    const [year, month, day] = String(value).split("-").map(Number);
    return new Date(year, month - 1, day);
  }

  function shiftDate(value, diff) {
    const date = parseDateKey(value);
    date.setDate(date.getDate() + diff);
    return dateKey(date);
  }

  function getWeekStart(value) {
    const date = typeof value === "string" ? parseDateKey(value) : new Date(value);
    const day = date.getDay() || 7;
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - day + 1);
    return dateKey(date);
  }

  function getWeekEnd(weekStart) {
    return shiftDate(weekStart, 6);
  }

  function isDateInCurrentWeek(value) {
    if (!value) return false;
    const key = value.includes("T") ? dateKey(new Date(value)) : value;
    const start = getWeekStart(todayKey());
    const end = getWeekEnd(start);
    return key >= start && key <= end;
  }

  function formatDate(value) {
    if (!value) return "未设置";
    const date = value.includes("T") ? new Date(value) : parseDateKey(value);
    return date.toLocaleDateString("zh-CN", {
      month: "2-digit",
      day: "2-digit",
      weekday: "short"
    });
  }

  function formatDateTime(value) {
    if (!value) return "未知";
    return new Date(value).toLocaleString("zh-CN", {
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  function escapeHTML(value) {
    return String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function setView(name) {
    els.views.forEach((view) => view.classList.toggle("is-active", view.id === `view-${name}`));
    els.navButtons.forEach((button) => button.classList.toggle("is-active", button.dataset.view === name));
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (name === "weekly") renderWeeklyReview();
    if (name === "templates") renderTemplate();
  }

  function getStudyRecord(date) {
    return data.studyRecords.find((record) => record.date === date);
  }

  function getCurrentWeekStudyRecords() {
    return data.studyRecords.filter((record) => isDateInCurrentWeek(record.date));
  }

  function getWeekStats() {
    const records = getCurrentWeekStudyRecords();
    const learningRecords = records.filter((record) => Number(record.hours) > 0);
    const totalHours = learningRecords.reduce((sum, record) => sum + Number(record.hours || 0), 0);
    const moodScores = records.map((record) => Number(record.mood)).filter(Boolean);
    const efficiencyScores = records.map((record) => Number(record.efficiency)).filter(Boolean);

    const doneTasks = data.tasks.filter((task) => {
      return task.status === "已完成" && task.completedAt && isDateInCurrentWeek(task.completedAt);
    });

    const openTasks = data.tasks.filter((task) => {
      return task.status !== "已完成" && task.dueDate && isDateInCurrentWeek(task.dueDate);
    });

    const newTags = data.tags.filter((tag) => tag.createdAt && isDateInCurrentWeek(tag.createdAt));

    return {
      studyDays: learningRecords.length,
      totalHours,
      moodAvg: average(moodScores),
      efficiencyAvg: average(efficiencyScores),
      doneTasks: doneTasks.length,
      openTasks: openTasks.length,
      newTags: newTags.length
    };
  }

  function average(values) {
    if (!values.length) return null;
    const total = values.reduce((sum, value) => sum + Number(value), 0);
    return total / values.length;
  }

  function formatHours(value) {
    const number = Number(value || 0);
    if (Number.isInteger(number)) return `${number}h`;
    return `${number.toFixed(1)}h`;
  }

  function formatAverage(value) {
    return value === null ? "--" : value.toFixed(1);
  }

  function getStudyStreak() {
    const dates = new Set(data.studyRecords.filter((record) => Number(record.hours) > 0).map((record) => record.date));
    if (!dates.size) return 0;

    let current = todayKey();
    if (!dates.has(current)) current = shiftDate(current, -1);

    let count = 0;
    while (dates.has(current)) {
      count += 1;
      current = shiftDate(current, -1);
    }
    return count;
  }

  function getDashboardTasks() {
    const today = todayKey();
    return data.tasks
      .filter((task) => task.status !== "已完成" && task.dueDate && task.dueDate <= today)
      .sort((a, b) => {
        if (a.dueDate !== b.dueDate) return a.dueDate.localeCompare(b.dueDate);
        const priority = { "高": 0, "中": 1, "低": 2 };
        return priority[a.priority] - priority[b.priority];
      });
  }

  function getDailyTag() {
    const activeTags = data.tags.filter((tag) => tag.status === "启用");
    const today = todayKey();
    if (!activeTags.length) return null;

    const savedTag = activeTags.find((tag) => data.dailyReminder && data.dailyReminder.date === today && data.dailyReminder.tagId === tag.id);
    if (savedTag) return savedTag;

    const picked = weightedPick(activeTags);
    data.dailyReminder = { date: today, tagId: picked.id };
    saveData();
    return picked;
  }

  function weightedPick(items) {
    const total = items.reduce((sum, item) => sum + (TAG_WEIGHTS[item.importance] || 1), 0);
    let marker = Math.random() * total;
    for (const item of items) {
      marker -= TAG_WEIGHTS[item.importance] || 1;
      if (marker <= 0) return item;
    }
    return items[0];
  }

  function renderDashboard() {
    const today = new Date();
    els.todayLabel.textContent = today.toLocaleDateString("zh-CN", { weekday: "long" });
    els.todayDate.textContent = today.toLocaleDateString("zh-CN", { month: "long", day: "numeric" });

    const dailyTag = getDailyTag();
    if (dailyTag) {
      els.dailyTagContent.textContent = dailyTag.content;
      els.dailyTagMeta.textContent = `${dailyTag.category} / ${dailyTag.importance}`;
      els.ackDailyTagBtn.disabled = false;
    } else {
      els.dailyTagContent.textContent = "还没有启用状态的小标签。先去“小标签提醒墙”新增一条。";
      els.dailyTagMeta.textContent = "暂无标签";
      els.ackDailyTagBtn.disabled = true;
    }

    const todayStudy = getStudyRecord(todayKey());
    els.todayStudyStatus.textContent = todayStudy ? `已记录 ${formatHours(todayStudy.hours)}` : "未打卡";
    els.todayStudyStatus.className = todayStudy ? "pill done" : "pill warning";

    const weekStats = getWeekStats();
    els.dashWeekStudyDays.textContent = weekStats.studyDays;
    els.dashWeekHours.textContent = formatHours(weekStats.totalHours);
    els.dashStreak.textContent = getStudyStreak();
    els.dashMoodAvg.textContent = formatAverage(weekStats.moodAvg);
    els.dashEfficiencyAvg.textContent = formatAverage(weekStats.efficiencyAvg);

    renderDashboardTasks();
  }

  function renderDashboardTasks() {
    const tasks = getDashboardTasks();
    if (!tasks.length) {
      els.dashboardTasksList.innerHTML = `<div class="empty">今天没有截止或过期未完成的琐事。</div>`;
      return;
    }

    els.dashboardTasksList.innerHTML = tasks.map((task) => renderTaskCard(task, { compact: true })).join("");
  }

  function renderTags() {
    const keyword = filters.tagSearch.trim().toLowerCase();
    const tags = data.tags
      .filter((tag) => filters.tagCategory === "全部" || tag.category === filters.tagCategory)
      .filter((tag) => !keyword || tag.content.toLowerCase().includes(keyword))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    if (!tags.length) {
      els.tagsList.innerHTML = `<div class="empty">还没有符合条件的提醒标签。</div>`;
      return;
    }

    els.tagsList.innerHTML = tags.map((tag) => {
      const importanceClass = tag.importance === "高" ? " high" : "";
      const statusClass = tag.status === "启用" ? " done" : tag.status === "暂停" ? " danger" : "";
      return `
        <article class="item-card">
          <div class="item-top">
            <div>
              <p class="item-title">${escapeHTML(tag.content)}</p>
              <div class="item-meta">
                <span class="tag">${escapeHTML(tag.category)}</span>
                <span class="tag${importanceClass}">重要度：${escapeHTML(tag.importance)}</span>
                <span class="tag${statusClass}">${escapeHTML(tag.status)}</span>
                <span class="tag">创建：${formatDate(tag.createdAt)}</span>
                <span class="tag">提醒：${Number(tag.remindedCount || 0)} 次</span>
                <span class="tag">最后：${tag.lastRemindedDate ? formatDate(tag.lastRemindedDate) : "未提醒"}</span>
              </div>
            </div>
            <div class="item-actions">
              <button class="small-btn" type="button" data-tag-action="edit" data-id="${tag.id}">编辑</button>
              <button class="small-btn" type="button" data-tag-action="remind" data-id="${tag.id}">提醒+1</button>
              <button class="small-btn danger" type="button" data-tag-action="delete" data-id="${tag.id}">删除</button>
            </div>
          </div>
        </article>
      `;
    }).join("");
  }

  function resetTagForm() {
    els.tagForm.reset();
    els.tagId.value = "";
    els.tagImportance.value = "中";
    els.tagStatus.value = "启用";
    els.tagFormTitle.textContent = "新增标签";
    els.cancelTagEditBtn.hidden = true;
  }

  function fillTagForm(tag) {
    els.tagId.value = tag.id;
    els.tagContent.value = tag.content;
    els.tagCategory.value = tag.category;
    els.tagImportance.value = tag.importance;
    els.tagStatus.value = tag.status;
    els.tagFormTitle.textContent = "编辑标签";
    els.cancelTagEditBtn.hidden = false;
    els.tagContent.focus();
  }

  function handleTagSubmit(event) {
    event.preventDefault();
    const now = new Date().toISOString();
    const payload = {
      content: els.tagContent.value.trim(),
      category: els.tagCategory.value,
      importance: els.tagImportance.value,
      status: els.tagStatus.value,
      updatedAt: now
    };

    if (!payload.content) {
      els.tagContent.focus();
      return;
    }

    if (els.tagId.value) {
      data.tags = data.tags.map((tag) => tag.id === els.tagId.value ? { ...tag, ...payload } : tag);
    } else {
      data.tags.unshift({
        id: makeId("tag"),
        ...payload,
        createdAt: todayKey(),
        remindedCount: 0,
        lastRemindedDate: ""
      });
    }

    saveData();
    resetTagForm();
    renderAll();
  }

  function handleTagAction(event) {
    const button = event.target.closest("[data-tag-action]");
    if (!button) return;
    const tag = data.tags.find((item) => item.id === button.dataset.id);
    if (!tag) return;

    if (button.dataset.tagAction === "edit") {
      fillTagForm(tag);
      return;
    }

    if (button.dataset.tagAction === "remind") {
      tag.remindedCount = Number(tag.remindedCount || 0) + 1;
      tag.lastRemindedDate = todayKey();
      saveData();
      renderAll();
      return;
    }

    if (button.dataset.tagAction === "delete") {
      if (!window.confirm("确定删除这条提醒标签吗？")) return;
      data.tags = data.tags.filter((item) => item.id !== tag.id);
      if (data.dailyReminder && data.dailyReminder.tagId === tag.id) data.dailyReminder = null;
      saveData();
      renderAll();
    }
  }

  function loadStudyForm(date) {
    const record = getStudyRecord(date);
    els.studyForm.reset();
    els.studyDate.value = date;
    if (!record) {
      els.studyMood.value = "";
      els.studyEfficiency.value = "";
      return;
    }

    els.studyHours.value = record.hours ?? "";
    els.studyHistory.value = record.history || "";
    els.studyEnglish.value = record.english || "";
    els.studySketch.value = record.sketch || "";
    els.studyPolitics.value = record.politics || "";
    els.studyMood.value = record.mood || "";
    els.studyEfficiency.value = record.efficiency || "";
    els.studyIssue.value = record.issue || "";
    els.studyTomorrow.value = record.tomorrow || "";
    els.studySummary.value = record.summary || "";
  }

  function handleStudySubmit(event) {
    event.preventDefault();
    const date = els.studyDate.value;
    if (!date) return;

    const now = new Date().toISOString();
    const existing = getStudyRecord(date);
    const payload = {
      date,
      hours: Number(els.studyHours.value || 0),
      history: els.studyHistory.value.trim(),
      english: els.studyEnglish.value.trim(),
      sketch: els.studySketch.value.trim(),
      politics: els.studyPolitics.value.trim(),
      mood: els.studyMood.value,
      efficiency: els.studyEfficiency.value,
      issue: els.studyIssue.value.trim(),
      tomorrow: els.studyTomorrow.value.trim(),
      summary: els.studySummary.value.trim(),
      updatedAt: now
    };

    if (existing) {
      data.studyRecords = data.studyRecords.map((record) => record.date === date ? { ...record, ...payload } : record);
    } else {
      data.studyRecords.push({ ...payload, createdAt: now });
    }

    saveData();
    renderAll();
    loadStudyForm(date);
  }

  function renderStudyRecords() {
    const selectedDate = els.studyHistoryDate.value;
    let records = [...data.studyRecords].sort((a, b) => b.date.localeCompare(a.date));
    if (selectedDate) records = records.filter((record) => record.date === selectedDate);
    else records = records.slice(0, 7);

    if (!records.length) {
      els.studyRecordsList.innerHTML = `<div class="empty">还没有对应日期的考研记录。</div>`;
      return;
    }

    els.studyRecordsList.innerHTML = records.map((record) => `
      <article class="item-card">
        <div class="item-top">
          <div>
            <p class="item-title">${formatDate(record.date)} · ${formatHours(record.hours || 0)}</p>
            <div class="item-meta">
              <span class="tag">心情：${record.mood || "未评"}</span>
              <span class="tag">效率：${record.efficiency || "未评"}</span>
              <span class="tag">更新：${formatDateTime(record.updatedAt || record.createdAt)}</span>
            </div>
          </div>
          <div class="item-actions">
            <button class="small-btn" type="button" data-study-action="edit" data-date="${record.date}">编辑</button>
            <button class="small-btn danger" type="button" data-study-action="delete" data-date="${record.date}">删除</button>
          </div>
        </div>
        ${renderStudyDetail("史论", record.history)}
        ${renderStudyDetail("英语", record.english)}
        ${renderStudyDetail("手绘/快题", record.sketch)}
        ${renderStudyDetail("政治", record.politics)}
        ${renderStudyDetail("最大问题", record.issue)}
        ${renderStudyDetail("明天最重要的一件事", record.tomorrow)}
        ${renderStudyDetail("一句总结", record.summary)}
      </article>
    `).join("");
  }

  function renderStudyDetail(label, value) {
    if (!value) return "";
    return `<p class="item-note"><strong>${label}：</strong>${escapeHTML(value)}</p>`;
  }

  function handleStudyAction(event) {
    const button = event.target.closest("[data-study-action]");
    if (!button) return;

    if (button.dataset.studyAction === "edit") {
      loadStudyForm(button.dataset.date);
      setView("study");
      return;
    }

    if (button.dataset.studyAction === "delete") {
      if (!window.confirm("确定删除这天的考研记录吗？")) return;
      data.studyRecords = data.studyRecords.filter((record) => record.date !== button.dataset.date);
      saveData();
      renderAll();
      loadStudyForm(todayKey());
    }
  }

  function resetTaskForm() {
    els.taskForm.reset();
    els.taskId.value = "";
    els.taskPriority.value = "中";
    els.taskStatus.value = "未开始";
    els.taskFormTitle.textContent = "新增事项";
    els.cancelTaskEditBtn.hidden = true;
  }

  function fillTaskForm(task) {
    els.taskId.value = task.id;
    els.taskContent.value = task.content;
    els.taskType.value = task.type;
    els.taskDueDate.value = task.dueDate;
    els.taskPriority.value = task.priority;
    els.taskStatus.value = task.status;
    els.taskNotes.value = task.notes || "";
    els.taskFormTitle.textContent = "编辑事项";
    els.cancelTaskEditBtn.hidden = false;
    els.taskContent.focus();
  }

  function handleTaskSubmit(event) {
    event.preventDefault();
    const now = new Date().toISOString();
    const existing = data.tasks.find((task) => task.id === els.taskId.value);
    const payload = {
      content: els.taskContent.value.trim(),
      type: els.taskType.value,
      dueDate: els.taskDueDate.value,
      priority: els.taskPriority.value,
      status: els.taskStatus.value,
      notes: els.taskNotes.value.trim(),
      updatedAt: now
    };

    if (!payload.content || !payload.dueDate) return;

    if (payload.status === "已完成" && (!existing || !existing.completedAt)) {
      payload.completedAt = now;
    }
    if (payload.status !== "已完成") {
      payload.completedAt = "";
    }

    if (existing) {
      data.tasks = data.tasks.map((task) => task.id === existing.id ? { ...task, ...payload } : task);
    } else {
      data.tasks.unshift({
        id: makeId("task"),
        ...payload,
        createdAt: now
      });
    }

    saveData();
    resetTaskForm();
    renderAll();
  }

  function renderTasks() {
    const tasks = data.tasks
      .filter((task) => filters.taskStatus === "全部" || task.status === filters.taskStatus)
      .filter((task) => filters.taskType === "全部" || task.type === filters.taskType)
      .sort(sortTasks);

    if (!tasks.length) {
      els.tasksList.innerHTML = `<div class="empty">还没有符合条件的琐事。</div>`;
      return;
    }

    els.tasksList.innerHTML = tasks.map((task) => renderTaskCard(task)).join("");
  }

  function sortTasks(a, b) {
    const statusOrder = { "未开始": 0, "进行中": 1, "暂缓": 2, "已完成": 3 };
    const priorityOrder = { "高": 0, "中": 1, "低": 2 };
    if (a.status !== b.status) return statusOrder[a.status] - statusOrder[b.status];
    if (a.dueDate !== b.dueDate) return a.dueDate.localeCompare(b.dueDate);
    return priorityOrder[a.priority] - priorityOrder[b.priority];
  }

  function renderTaskCard(task, options = {}) {
    const today = todayKey();
    const overdue = task.status !== "已完成" && task.dueDate < today;
    const dueToday = task.status !== "已完成" && task.dueDate === today;
    const priorityClass = task.priority === "高" ? " high" : "";
    const statusClass = task.status === "已完成" ? " done" : overdue ? " danger" : "";
    const compactClass = options.compact ? " compact" : "";

    return `
      <article class="item-card${overdue ? " is-overdue" : ""}${compactClass}">
        <div class="item-top">
          <div>
            <p class="item-title">${escapeHTML(task.content)}</p>
            ${task.notes && !options.compact ? `<p class="item-note">${escapeHTML(task.notes)}</p>` : ""}
            <div class="item-meta">
              <span class="tag">${escapeHTML(task.type)}</span>
              <span class="tag${priorityClass}">优先级：${escapeHTML(task.priority)}</span>
              <span class="tag${statusClass}">${escapeHTML(task.status)}</span>
              <span class="tag${overdue ? " danger" : dueToday ? " high" : ""}">截止：${formatDate(task.dueDate)}</span>
              ${overdue ? `<span class="tag danger">已过期</span>` : ""}
            </div>
          </div>
          <div class="item-actions">
            ${task.status !== "已完成" ? `<button class="small-btn" type="button" data-task-action="done" data-id="${task.id}">完成</button>` : ""}
            <button class="small-btn" type="button" data-task-action="edit" data-id="${task.id}">编辑</button>
            <button class="small-btn danger" type="button" data-task-action="delete" data-id="${task.id}">删除</button>
          </div>
        </div>
      </article>
    `;
  }

  function handleTaskAction(event) {
    const button = event.target.closest("[data-task-action]");
    if (!button) return;
    const task = data.tasks.find((item) => item.id === button.dataset.id);
    if (!task) return;

    if (button.dataset.taskAction === "edit") {
      fillTaskForm(task);
      setView("tasks");
      return;
    }

    if (button.dataset.taskAction === "done") {
      task.status = "已完成";
      task.completedAt = new Date().toISOString();
      task.updatedAt = task.completedAt;
      saveData();
      renderAll();
      return;
    }

    if (button.dataset.taskAction === "delete") {
      if (!window.confirm("确定删除这个事项吗？")) return;
      data.tasks = data.tasks.filter((item) => item.id !== task.id);
      saveData();
      renderAll();
    }
  }

  function renderWeekly() {
    const stats = getWeekStats();
    els.weekStudyDays.textContent = stats.studyDays;
    els.weekHours.textContent = formatHours(stats.totalHours);
    els.weekMoodAvg.textContent = formatAverage(stats.moodAvg);
    els.weekEfficiencyAvg.textContent = formatAverage(stats.efficiencyAvg);
    els.weekDoneTasks.textContent = stats.doneTasks;
    els.weekOpenTasks.textContent = stats.openTasks;
    els.weekNewTags.textContent = stats.newTags;
    renderKeywords();
  }

  function renderKeywords() {
    const issues = getCurrentWeekStudyRecords().map((record) => record.issue || "").join(" ");
    const keywords = getTopKeywords(issues);
    if (!keywords.length) {
      els.weekKeywords.textContent = "暂无数据";
      return;
    }

    els.weekKeywords.innerHTML = keywords.map((item) => {
      return `<span class="keyword">${escapeHTML(item.word)} × ${item.count}</span>`;
    }).join("");
  }

  function getTopKeywords(text) {
    const cleanText = text.trim();
    if (!cleanText) return [];

    const common = ["拖延", "专注", "注意力", "效率", "背诵", "复盘", "计划", "焦虑", "睡眠", "疲惫", "手机", "英语", "史论", "手绘", "政治", "时间"];
    const counts = new Map();
    common.forEach((word) => {
      const count = countOccurrences(cleanText, word);
      if (count > 0) counts.set(word, count);
    });

    const stopWords = new Set(["今天", "问题", "比较", "有点", "没有", "还是", "需要", "学习", "完成", "感觉", "因为", "但是"]);
    const tokens = cleanText.match(/[A-Za-z0-9]+|[\u4e00-\u9fa5]{2,8}/g) || [];
    tokens.forEach((token) => {
      if (stopWords.has(token)) return;
      counts.set(token, (counts.get(token) || 0) + 1);
    });

    return [...counts.entries()]
      .map(([word, count]) => ({ word, count }))
      .sort((a, b) => b.count - a.count || a.word.length - b.word.length)
      .slice(0, 6);
  }

  function countOccurrences(text, word) {
    let count = 0;
    let index = text.indexOf(word);
    while (index !== -1) {
      count += 1;
      index = text.indexOf(word, index + word.length);
    }
    return count;
  }

  function renderWeeklyReview() {
    const key = getWeekStart(todayKey());
    els.weeklyReviewText.value = data.weeklyReviews[key] || "";
    els.weeklyReviewStatus.textContent = data.weeklyReviews[key] ? "已保存" : "未保存";
  }

  function saveWeeklyReview() {
    const key = getWeekStart(todayKey());
    data.weeklyReviews[key] = els.weeklyReviewText.value.trim();
    saveData();
    els.weeklyReviewStatus.textContent = "已保存";
    els.backupMessage.textContent = "周总结已保存到本地。";
  }

  function renderTemplate() {
    const template = TEMPLATE_DATA[els.templateSelect.value];
    const lines = [
      `【${template.title}】`,
      template.intro,
      ""
    ];

    Object.entries(template.fields).forEach(([label, value]) => {
      lines.push(`${label}：${value}`);
    });

    els.templateOutput.value = lines.join("\n");
  }

  function copyTemplate() {
    els.templateOutput.focus();
    els.templateOutput.select();
    try {
      document.execCommand("copy");
      els.templateMessage.textContent = "模板已复制。";
    } catch {
      els.templateMessage.textContent = "复制失败，可以手动选中文本复制。";
    }
  }

  function renderSettings() {
    els.countTags.textContent = data.tags.length;
    els.countStudy.textContent = data.studyRecords.length;
    els.countTasks.textContent = data.tasks.length;
  }

  function exportData() {
    const backup = {
      app: APP_NAME,
      version: 1,
      exportedAt: new Date().toISOString(),
      data
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `小细节提醒箱-backup-${todayKey()}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    els.backupMessage.textContent = "JSON 备份已导出。";
  }

  function importData(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        const incoming = parsed.data || parsed;
        const normalized = normalizeData(incoming);
        const ok = window.confirm("导入会替换当前全部数据。确定继续吗？");
        if (!ok) return;
        data = normalized;
        saveData();
        resetTagForm();
        resetTaskForm();
        loadStudyForm(todayKey());
        renderAll();
        els.backupMessage.textContent = "JSON 备份已导入。";
      } catch (error) {
        console.error(error);
        els.backupMessage.textContent = "导入失败：文件不是可识别的 JSON 备份。";
      } finally {
        event.target.value = "";
      }
    };
    reader.readAsText(file);
  }

  function clearAllData() {
    const first = window.confirm("确定要清空全部数据吗？建议先导出 JSON 备份。");
    if (!first) return;
    const second = window.prompt("如需继续，请输入：清空");
    if (second !== "清空") return;
    data = cloneDefaultData();
    saveData();
    resetTagForm();
    resetTaskForm();
    loadStudyForm(todayKey());
    renderAll();
    els.backupMessage.textContent = "全部数据已清空。";
  }

  function renderAll() {
    renderDashboard();
    renderTags();
    renderStudyRecords();
    renderTasks();
    renderWeekly();
    renderWeeklyReview();
    renderTemplate();
    renderSettings();
  }

  function bindEvents() {
    els.navButtons.forEach((button) => {
      button.addEventListener("click", () => setView(button.dataset.view));
    });

    els.goViewButtons.forEach((button) => {
      button.addEventListener("click", () => setView(button.dataset.goView));
    });

    els.openTodayStudyBtn.addEventListener("click", () => {
      loadStudyForm(todayKey());
      setView("study");
    });

    els.ackDailyTagBtn.addEventListener("click", () => {
      const tag = getDailyTag();
      if (!tag) return;
      tag.remindedCount = Number(tag.remindedCount || 0) + 1;
      tag.lastRemindedDate = todayKey();
      saveData();
      renderAll();
    });

    els.tagForm.addEventListener("submit", handleTagSubmit);
    els.resetTagFormBtn.addEventListener("click", resetTagForm);
    els.cancelTagEditBtn.addEventListener("click", resetTagForm);
    els.tagsList.addEventListener("click", handleTagAction);
    els.tagSearch.addEventListener("input", (event) => {
      filters.tagSearch = event.target.value;
      renderTags();
    });
    els.tagCategoryFilter.addEventListener("change", (event) => {
      filters.tagCategory = event.target.value;
      renderTags();
    });

    els.studyForm.addEventListener("submit", handleStudySubmit);
    els.studyDate.addEventListener("change", () => loadStudyForm(els.studyDate.value));
    els.loadTodayStudyBtn.addEventListener("click", () => loadStudyForm(todayKey()));
    els.studyHistoryDate.addEventListener("change", renderStudyRecords);
    els.studyRecordsList.addEventListener("click", handleStudyAction);

    els.taskForm.addEventListener("submit", handleTaskSubmit);
    els.resetTaskFormBtn.addEventListener("click", resetTaskForm);
    els.cancelTaskEditBtn.addEventListener("click", resetTaskForm);
    els.tasksList.addEventListener("click", handleTaskAction);
    els.dashboardTasksList.addEventListener("click", handleTaskAction);
    els.taskStatusFilter.addEventListener("change", (event) => {
      filters.taskStatus = event.target.value;
      renderTasks();
    });
    els.taskTypeFilter.addEventListener("change", (event) => {
      filters.taskType = event.target.value;
      renderTasks();
    });

    els.saveWeeklyReviewBtn.addEventListener("click", saveWeeklyReview);
    els.templateSelect.addEventListener("change", renderTemplate);
    els.copyTemplateBtn.addEventListener("click", copyTemplate);
    els.exportDataBtn.addEventListener("click", exportData);
    els.importDataInput.addEventListener("change", importData);
    els.clearDataBtn.addEventListener("click", clearAllData);
  }

  function init() {
    bindEvents();
    resetTagForm();
    resetTaskForm();
    loadStudyForm(todayKey());
    renderAll();
  }

  init();
})();

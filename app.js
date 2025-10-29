// Homework 9 — Advanced Dynamic jQuery Interactivity
$(function () {
  // ===== Utility =====
  const year = new Date().getFullYear();
  $("#year").text(year);

  // ===== Dynamic Navigation Menu with Smooth Scrolling =====
  const sections = [
    { id: "skills", label: "Skills" },
    { id: "projects", label: "Projects" },
    { id: "education", label: "Education" },
  ];

  const $nav = $("#navItems");
  sections.forEach(s => {
    $("<li>", { class: "nav-item" })
      .append($("<a>", { class: "nav-link", "data-target": `#${s.id}`, text: s.label, href: `#${s.id}` }))
      .appendTo($nav);
  });

  // Smooth scroll
  $nav.on("click", "a.nav-link", function (e) {
    e.preventDefault();
    const target = $(this).attr("data-target");
    const $el = $(target);
    if ($el.length) {
      $("html, body").animate(
        { scrollTop: $el.offset().top - 70 },
        500
      );
    }
  });

  // ===== Skills Form with Validation and Array Management =====
  let skills = ["Java", "Python", "Attention to detail", "Outgoing and friendly", "Hard worker", "Competitive", "Energetic"];

  const $skillList = $("#skillList");
  const $skillInput = $("#skillInput");
  const $skillForm = $("#skillForm");
  const $skillMsg = $("#skillMsg");
  const $skillSearch = $("#skillSearch");

  // pass a callback that receives the pending value and the array
  function validateSkill(value, cb) {
    const trimmed = value.trim();
    if (!trimmed) return cb({ ok: false, msg: "Please enter a skill." });
    const exists = skills.some(s => s.toLowerCase() === trimmed.toLowerCase());
    if (exists) return cb({ ok: false, msg: "That skill already exists." });
    return cb({ ok: true, value: trimmed });
  }

  function renderSkills(list) {
    $skillList.empty();
    list.forEach((s, i) => {
      const $li = $(`
        <li class="list-group-item">
          <span class="skill-text" data-index="${i}" title="Click to edit">${s}</span>
          <span class="skill-actions">
            <button class="btn btn-sm btn-outline-primary edit-btn" data-index="${i}" title="Edit">Edit</button>
            <button class="btn btn-sm btn-outline-danger del-btn" data-index="${i}" title="Delete">&times;</button>
          </span>
        </li>
      `).hide();
      $skillList.append($li);
      $li.fadeIn(150);
    });
  }
  renderSkills(skills);

  // Add Skill
  $skillForm.on("submit", function (e) {
    e.preventDefault();
    const val = $skillInput.val();
    validateSkill(val, (res) => {
      if (!res.ok) {
        $skillMsg.text(res.msg);
        return;
      }
      skills.push(res.value);
      renderSkills(filteredSkills());
      $skillInput.val("").focus();
      $skillMsg.text("");
    });
  });

  // Delete Skill
  $skillList.on("click", ".del-btn", function () {
    const idx = Number($(this).data("index"));
    const $li = $(this).closest("li");
    $li.slideUp(150, () => {
      skills.splice(idx, 1);
      renderSkills(filteredSkills());
    });
  });

  // Edit Skill
  function startInlineEdit($el, idx) {
    const current = skills[idx];
    const $input = $(`<input type="text" class="form-control form-control-sm" value="${current}">`);
    $el.replaceWith($input);
    $input.trigger("focus").select();

    const commit = () => {
      const newVal = $input.val().trim();
      if (!newVal) { cancel(); return; }

      const exists = skills.some((s, i) => i !== idx && s.toLowerCase() === newVal.toLowerCase());
      if (exists) {
        $skillMsg.text("Another skill already uses that name.");
        return;
      }
      skills[idx] = newVal;
      $input.replaceWith(`<span class="skill-text" data-index="${idx}" title="Click to edit">${newVal}</span>`);
      $skillMsg.text("");
    };

    const cancel = () => {
      $input.replaceWith(`<span class="skill-text" data-index="${idx}" title="Click to edit">${current}</span>`);
      $skillMsg.text("");
    };

    $input.on("keydown", function (e) {
      if (e.key === "Enter") commit();
      if (e.key === "Escape") cancel();
    }).on("blur", commit);
  }

  $skillList.on("click", ".skill-text, .edit-btn", function (e) {
    const idx = Number($(this).data("index") ?? $(this).closest("li").find(".skill-text").data("index"));
    const $text = $(this).hasClass("skill-text") ? $(this) : $(this).closest("li").find(".skill-text");
    startInlineEdit($text, idx);
  });

  // ===== Keyboard events on the input =====
  $skillInput.on("keydown", function (e) {
    if (e.key === "Enter") {
      e.preventDefault();
      $skillForm.trigger("submit");
    }
    if (e.key === "Escape") {
      $skillForm.find("input[type='text']").val("");
      $skillMsg.text("");
    }
  });

  // ===== live search filter =====
  function filteredSkills() {
    const q = $skillSearch.val()?.toLowerCase() ?? "";
    if (!q) return skills.slice();
    return skills.filter(s => s.toLowerCase().includes(q));
  }

  $skillSearch.on("input", function () {
    renderSkills(filteredSkills());
  });

  // ===== Projects with sorting by deadline =====
  const projects = [
    {
      title: "Classroom Tech Helper",
      description: "Quick-start checklists and QR-coded guides for NAU classrooms.",
      deadline: new Date("2025-05-01"),
      imageURL: "https://picsum.photos/seed/classroom/640/360"
    },
    {
      title: "Portfolio Revamp",
      description: "Bootstrap + accessibility improvements and CI deploy.",
      deadline: new Date("2025-12-01"),
      imageURL: "https://picsum.photos/seed/portfolio/640/360"
    },
    {
      title: "Unity Creature Sandbox",
      description: "Grow plants to attract/tame animals; save/load progression.",
      deadline: new Date("2025-10-10"),
      imageURL: "https://picsum.photos/seed/unity/640/360"
    }
  ];

  const $cards = $("#projectCards");

  function renderProjects(arr) {
    $cards.empty();
    for (let i = 0; i < arr.length; i++) {
      const p = arr[i];
      const dateStr = p.deadline.toLocaleDateString();
      const $col = $(`
        <div class="col-md-4">
          <div class="card h-100 shadow-sm">
            <img class="card-img-top" alt="${p.title}" src="${p.imageURL}">
            <div class="card-body">
              <h5 class="card-title">${p.title}</h5>
              <p class="card-text">${p.description}</p>
              <p class="small text-muted mb-0"><strong>Deadline:</strong> ${dateStr}</p>
            </div>
          </div>
        </div>
      `).hide();
      $cards.append($col);
      $col.fadeIn(150);
    }
  }

  // comparator helpers
  const byDeadlineAsc = () => (a, b) => a.deadline - b.deadline;
  const byDeadlineDesc = () => (a, b) => b.deadline - a.deadline;

  // Initial render
  projects.sort(byDeadlineAsc());
  renderProjects(projects);

  $("#sortAsc").on("click", function () {
    projects.sort(byDeadlineAsc());
    renderProjects(projects);
    $(this).attr("aria-pressed", "true");
    $("#sortDesc").attr("aria-pressed", "false");
  });

  $("#sortDesc").on("click", function () {
    projects.sort(byDeadlineDesc());
    renderProjects(projects);
    $(this).attr("aria-pressed", "true");
    $("#sortAsc").attr("aria-pressed", "false");
  });
});

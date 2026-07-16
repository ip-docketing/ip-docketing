/* ip-docketing.com — interactive enhancements */
(function () {
  "use strict";

  // ----- Mobile nav toggle -----
  document.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-nav-toggle]");
    if (!btn) return;
    var nav = document.getElementById("primary-nav");
    if (!nav) return;
    var open = nav.classList.toggle("is-open");
    btn.setAttribute("aria-expanded", open ? "true" : "false");
  });

  // ----- Copy buttons on code blocks -----
  document.querySelectorAll(".code-block").forEach(function (block) {
    if (block.querySelector(".code-copy")) return;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "code-copy";
    btn.setAttribute("aria-label", "Copy code to clipboard");
    btn.textContent = "Copy";
    btn.addEventListener("click", function () {
      var codeEl = block.querySelector("pre code") || block.querySelector("pre");
      if (!codeEl) return;
      var text = codeEl.innerText;
      var done = function () {
        btn.textContent = "Copied";
        btn.classList.add("is-copied");
        setTimeout(function () {
          btn.textContent = "Copy";
          btn.classList.remove("is-copied");
        }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(function () {
          fallbackCopy(text);
          done();
        });
      } else {
        fallbackCopy(text);
        done();
      }
    });
    block.appendChild(btn);
  });

  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "absolute";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (_) {}
    document.body.removeChild(ta);
  }

  // ----- Task list checkboxes: toggleable + line-through state -----
  document.querySelectorAll("li.task-list-item").forEach(function (li) {
    var cb = li.querySelector('input[type="checkbox"]');
    if (!cb) return;
    cb.removeAttribute("disabled");
    if (cb.checked) li.classList.add("is-checked");
    cb.addEventListener("change", function () {
      li.classList.toggle("is-checked", cb.checked);
    });
  });

  // ----- FAQ accordions: convert "FAQ"/"Frequently Asked Questions" sections
  // whose Q&A is laid out as H3 questions followed by content into <details>. -----
  (function buildFaqAccordions() {
    var headings = document.querySelectorAll(".article h2");
    headings.forEach(function (h2) {
      var label = (h2.textContent || "").trim().toLowerCase();
      if (label.indexOf("faq") === -1 && label.indexOf("frequently asked") === -1) return;

      var node = h2.nextElementSibling;
      while (node && node.tagName && !/^H[12]$/i.test(node.tagName)) {
        var next = node.nextElementSibling;
        if (/^H[345]$/i.test(node.tagName)) {
          var details = document.createElement("details");
          var summary = document.createElement("summary");
          summary.textContent = node.textContent;
          details.appendChild(summary);
          var body = document.createElement("div");
          body.className = "details-body";
          var cursor = next;
          while (cursor && cursor.tagName && !/^H[1-5]$/i.test(cursor.tagName)) {
            var moveNext = cursor.nextElementSibling;
            body.appendChild(cursor);
            cursor = moveNext;
          }
          details.appendChild(body);
          h2.parentNode.insertBefore(details, node);
          node.parentNode.removeChild(node);
          node = cursor;
        } else {
          node = next;
        }
      }
    });
  })();
})();

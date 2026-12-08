document.addEventListener("DOMContentLoaded", () => {
  // Mobile drawer toggle
  const menuToggle = document.getElementById("menuToggle");
  const mobileDrawer = document.getElementById("mobileDrawer");
  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener("click", () => {
      const open = mobileDrawer.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(open));
    });
    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileDrawer.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Active rail link on scroll
  const railLinks = document.querySelectorAll(".rail-nav a");
  const sections = Array.from(railLinks)
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  if (sections.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            railLinks.forEach((link) => {
              link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
            });
          }
        });
      },
      { rootMargin: "-30% 0px -55% 0px" }
    );
    sections.forEach((sec) => observer.observe(sec));
  }

  // Code Terminal Tabs
  const codeDisplay = document.getElementById("codeDisplay");
  const codeButtons = document.querySelectorAll("[data-code]");

  const codeSnippets = {
    sql: `-- Olist KPI query: delivery lateness buckets vs. customer review score
SELECT
    delivery_bucket AS bucket,
    COUNT(*) AS orders,
    ROUND(AVG(review_score), 3) AS avg_score,
    ROUND(100.0 * AVG(review_score <= 2), 2) AS pct_1_or_2_stars
FROM fact_orders
WHERE delivery_valid = 1
  AND is_revenue_order = 1
  AND review_score IS NOT NULL
GROUP BY delivery_bucket
ORDER BY MIN(days_late);`,

    python: `# Online Retail: type enforcement, deduplication & monetary reconciliation
raw = pd.read_excel(RAW_PATH, sheet_name="Online Retail", dtype=object)
raw.insert(0, "RawRowID", np.arange(2, len(raw) + 2))

# Keep exact duplicates separate (5,268 rows / GBP 21,740.98)
dup_mask = df.duplicated(subset=BUSINESS_COLS, keep="first")
removed_duplicates = df[dup_mask].copy()
clean = df[~dup_mask].copy()

# Reconcile raw = clean + removed_duplicates to the penny
assert round(raw_total, 2) == round(clean_total + dup_total, 2)`,

    dax: `// Olist Power BI _Measures: blank scores excluded explicitly
% 1-2 Star =
DIVIDE (
    CALCULATE (
        COUNTROWS ( fact_orders ),
        fact_orders[is_revenue_order] = 1,
        fact_orders[review_score] >= 1,
        fact_orders[review_score] <= 2
    ),
    CALCULATE (
        COUNTROWS ( fact_orders ),
        fact_orders[is_revenue_order] = 1,
        fact_orders[review_score] >= 1
    )
)`,

    excel: `/* Cross-tool reconciliation & audit checks */

1. Olist Revenue Orders & Revenue (Olist_Excel_Prototype.xlsx):
   =COUNTIFS(fact_orders[is_revenue_order], 1)                         -> 98,199
   =SUMIFS(fact_orders[items_value], fact_orders[is_revenue_order], 1) -> R$ 13,494,400.74

2. Online Retail Financial Bridge (Online_Retail_Cleaning_Report.xlsx):
   Gross Product Sales (GBP 10,247,219.32) + Cancellations (-475,901.16)
   = Net Product Revenue (GBP 9,771,318.16)`,
  };

  function renderCode(key) {
    if (!codeDisplay || !codeSnippets[key]) return;
    codeDisplay.textContent = codeSnippets[key];
    codeButtons.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.code === key);
    });
  }

  codeButtons.forEach((btn) => {
    btn.addEventListener("click", () => renderCode(btn.dataset.code));
  });
  renderCode("sql");

  // Copy contact buttons
  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const value = btn.dataset.copy;
      if (!value) return;
      try {
        await navigator.clipboard.writeText(value);
        const orig = btn.textContent;
        btn.textContent = "Copied";
        setTimeout(() => {
          btn.textContent = orig;
        }, 1600);
      } catch {
        btn.textContent = value;
      }
    });
  });

  // Contact form -> mailto
  const contactForm = document.getElementById("contactForm");
  const formStatus = document.getElementById("formStatus");
  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("senderName").value.trim();
      const email = document.getElementById("senderEmail").value.trim();
      const message = document.getElementById("senderMessage").value.trim();

      const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
      const body = encodeURIComponent(`From: ${name} (${email})\n\n${message}`);
      window.location.href = `mailto:chidumebiodoh123@gmail.com?subject=${subject}&body=${body}`;
      if (formStatus) {
        formStatus.textContent = "Opening your email client to send to chidumebiodoh123@gmail.com...";
      }
    });
  }

  // Lightbox for project figures
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxTitle = document.getElementById("lightboxTitle");
  const lightboxDesc = document.getElementById("lightboxDesc");
  const lightboxClose = document.getElementById("lightboxClose");

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove("open");
    if (lightboxImg) lightboxImg.src = "";
  }

  document.querySelectorAll("[data-lightbox-src]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      if (!lightbox || !lightboxImg) return;
      lightboxImg.src = trigger.dataset.lightboxSrc || "";
      lightboxImg.alt = trigger.dataset.lightboxTitle || "";
      if (lightboxTitle) lightboxTitle.textContent = trigger.dataset.lightboxTitle || "";
      if (lightboxDesc) lightboxDesc.textContent = trigger.dataset.lightboxDesc || "";
      lightbox.classList.add("open");
    });
  });

  if (lightboxClose) {
    lightboxClose.addEventListener("click", closeLightbox);
  }
  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeLightbox();
      if (mobileDrawer && menuToggle) {
        mobileDrawer.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      }
    }
  });
});

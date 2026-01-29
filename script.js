let allProducts = [];

const state = {
  query: "",
  sortKey: null, // "title" | "price"
  sortDir: "asc", // "asc" | "desc"
  pageSize: 10,
  page: 1,
};

function getImageUrl(item) {
  return item?.images && item.images.length > 0 ? item.images[0] : "";
}

function normalizeText(s) {
  return (s ?? "").toString().trim().toLowerCase();
}

function formatVnd(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return `${value ?? ""}`;
  return `${n.toLocaleString("vi-VN")} ₫`;
}

function escapeHtml(s) {
  return (s ?? "")
    .toString()
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function applyFilterSort(products) {
  const q = normalizeText(state.query);

  let result = products;
  if (q) {
    result = result.filter((p) => normalizeText(p?.title).includes(q));
  }

  if (state.sortKey) {
    const dir = state.sortDir === "desc" ? -1 : 1;
    const key = state.sortKey;
    result = [...result].sort((a, b) => {
      if (key === "price") {
        const pa = Number(a?.price ?? 0);
        const pb = Number(b?.price ?? 0);
        return (pa - pb) * dir;
      }

      // title
      const ta = normalizeText(a?.title);
      const tb = normalizeText(b?.title);
      if (ta < tb) return -1 * dir;
      if (ta > tb) return 1 * dir;
      return 0;
    });
  }

  return result;
}

function clampPage(page, totalPages) {
  if (totalPages <= 0) return 1;
  return Math.min(Math.max(1, page), totalPages);
}

function renderPagination(totalItems) {
  const ul = document.getElementById("pagination");
  const pageInfo = document.getElementById("pageInfo");

  const totalPages = Math.max(1, Math.ceil(totalItems / state.pageSize));
  state.page = clampPage(state.page, totalPages);

  pageInfo.textContent = `Trang ${state.page}/${totalPages} • ${totalItems} sản phẩm`;

  const items = [];
  const addItem = (label, page, disabled = false, active = false) => {
    items.push({ label, page, disabled, active });
  };

  addItem("«", state.page - 1, state.page === 1);

  const windowSize = 5;
  let start = Math.max(1, state.page - Math.floor(windowSize / 2));
  let end = Math.min(totalPages, start + windowSize - 1);
  start = Math.max(1, end - windowSize + 1);

  if (start > 1) {
    addItem("1", 1, false, state.page === 1);
    if (start > 2) items.push({ label: "...", page: null, disabled: true, active: false });
  }

  for (let p = start; p <= end; p++) addItem(String(p), p, false, p === state.page);

  if (end < totalPages) {
    if (end < totalPages - 1) items.push({ label: "...", page: null, disabled: true, active: false });
    addItem(String(totalPages), totalPages, false, state.page === totalPages);
  }

  addItem("»", state.page + 1, state.page === totalPages);

  ul.innerHTML = items
    .map((it) => {
      const liClass = ["page-item", it.disabled ? "disabled" : "", it.active ? "active" : ""].filter(Boolean).join(" ");
      const href = it.page ? `href="#"` : `href="javascript:void(0)"`;
      const aria = it.active ? `aria-current="page"` : "";
      return `
        <li class="${liClass}">
          <a class="page-link" ${href} data-page="${it.page ?? ""}" ${aria}>${it.label}</a>
        </li>
      `;
    })
    .join("");

  ul.querySelectorAll("a.page-link").forEach((a) => {
    a.addEventListener("click", (e) => {
      e.preventDefault();
      const raw = a.getAttribute("data-page");
      if (!raw) return;
      state.page = Number(raw);
      render();
    });
  });
}

function renderTableRows(pageItems) {
  const tbody = document.getElementById("productList");

  const fallbackImg = "https://placehold.co/112x80?text=No+Image";

  tbody.innerHTML = pageItems
    .map((item) => {
      const img = getImageUrl(item);
      const category = item?.category?.name ?? "";
      const price = item?.price ?? "";
      return `
        <tr>
          <td>
            ${
              img
                ? `<img class="product-img" src="${img}" alt="product" loading="lazy" referrerpolicy="no-referrer" onerror="this.onerror=null;this.src='${fallbackImg}';">`
                : `<img class="product-img" src="${fallbackImg}" alt="no image" loading="lazy">`
            }
          </td>
          <td>
            <div class="fw-semibold">${escapeHtml(item?.title ?? "")}</div>
            <div class="small text-secondary">#${escapeHtml(item?.id ?? "")}</div>
          </td>
          <td class="fw-semibold text-nowrap">${escapeHtml(formatVnd(price))}</td>
          <td><span class="badge text-bg-secondary">${escapeHtml(category)}</span></td>
        </tr>
      `;
    })
    .join("");
}

function render() {
  const statsText = document.getElementById("statsText");

  const processed = applyFilterSort(allProducts);
  const total = processed.length;

  const totalPages = Math.max(1, Math.ceil(total / state.pageSize));
  state.page = clampPage(state.page, totalPages);

  const start = (state.page - 1) * state.pageSize;
  const end = start + state.pageSize;
  const pageItems = processed.slice(start, end);

  statsText.textContent = `Hiển thị ${pageItems.length}/${total} • Page size ${state.pageSize}`;

  renderTableRows(pageItems);
  renderPagination(total);
  updateSortButtons();
}

// Yêu cầu giảng viên: trigger tìm kiếm bằng hàm onChanged
window.onChanged = function onChanged(event) {
  state.query = event?.target?.value ?? "";
  state.page = 1;
  render();
};

function wireUi() {
  const clearBtn = document.getElementById("clearSearch");
  const searchInput = document.getElementById("searchInput");
  clearBtn.addEventListener("click", () => {
    searchInput.value = "";
    state.query = "";
    state.page = 1;
    render();
  });

  document.getElementById("sortNameAsc").addEventListener("click", () => {
    state.sortKey = "title";
    state.sortDir = "asc";
    state.page = 1;
    render();
  });
  document.getElementById("sortNameDesc").addEventListener("click", () => {
    state.sortKey = "title";
    state.sortDir = "desc";
    state.page = 1;
    render();
  });
  document.getElementById("sortPriceAsc").addEventListener("click", () => {
    state.sortKey = "price";
    state.sortDir = "asc";
    state.page = 1;
    render();
  });
  document.getElementById("sortPriceDesc").addEventListener("click", () => {
    state.sortKey = "price";
    state.sortDir = "desc";
    state.page = 1;
    render();
  });

  document.getElementById("pageSizeSelect").addEventListener("change", (e) => {
    const v = Number(e.target.value);
    state.pageSize = [5, 10, 15].includes(v) ? v : 10;
    state.page = 1;
    render();
  });
}

function updateSortButtons() {
  const setActive = (id, active) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.toggle("active", active);
    el.setAttribute("aria-pressed", active ? "true" : "false");
  };

  setActive("sortNameAsc", state.sortKey === "title" && state.sortDir === "asc");
  setActive("sortNameDesc", state.sortKey === "title" && state.sortDir === "desc");
  setActive("sortPriceAsc", state.sortKey === "price" && state.sortDir === "asc");
  setActive("sortPriceDesc", state.sortKey === "price" && state.sortDir === "desc");
}

fetch("db.json")
  .then((res) => res.json())
  .then((data) => {
    allProducts = Array.isArray(data) ? data : [];
    wireUi();
    render();
  })
  .catch((err) => console.log("Lỗi:", err));

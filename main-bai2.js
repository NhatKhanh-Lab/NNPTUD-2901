const STORAGE_KEY_POSTS = "bai2_posts";
const STORAGE_KEY_COMMENTS = "bai2_comments";

let posts = [];
let comments = [];
let currentCommentPostId = null;

function loadFromStorage() {
  try {
    posts = JSON.parse(localStorage.getItem(STORAGE_KEY_POSTS)) || [];
  } catch {
    posts = [];
  }
  try {
    comments = JSON.parse(localStorage.getItem(STORAGE_KEY_COMMENTS)) || [];
  } catch {
    comments = [];
  }
}

function saveToStorage() {
  localStorage.setItem(STORAGE_KEY_POSTS, JSON.stringify(posts));
  localStorage.setItem(STORAGE_KEY_COMMENTS, JSON.stringify(comments));
}

function nextId(list) {
  if (!Array.isArray(list) || list.length === 0) return "1";
  let max = 0;
  for (const it of list) {
    const n = Number.parseInt(it.id, 10);
    if (Number.isFinite(n) && n > max) max = n;
  }
  return String(max + 1);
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

// --------- RENDER POSTS ----------

function renderPosts() {
  const tbody = document.getElementById("postTableBody");
  const stats = document.getElementById("postStats");

  const total = posts.length;
  const deleted = posts.filter((p) => p.isDeleted).length;

  stats.textContent = `Tổng: ${total} • Đã xoá mềm: ${deleted}`;

  tbody.innerHTML = posts
    .map((p) => {
      const deletedBadge = p.isDeleted
        ? `<span class="badge text-bg-danger badge-soft">Đã xoá mềm</span>`
        : `<span class="badge text-bg-success badge-soft">Hoạt động</span>`;

      const rowClass = p.isDeleted ? "post-row-deleted" : "";

      return `
        <tr class="${rowClass}">
          <td>${escapeHtml(p.id)}</td>
          <td>${escapeHtml(p.title)}</td>
          <td>${deletedBadge}</td>
          <td class="text-end">
            <button class="btn btn-sm btn-outline-primary me-1" data-action="edit-post" data-id="${escapeHtml(
              p.id
            )}">
              <i class="bi bi-pencil-square"></i>
            </button>
            <button class="btn btn-sm btn-outline-${p.isDeleted ? "secondary" : "danger"} me-1" data-action="toggle-delete-post" data-id="${escapeHtml(
              p.id
            )}">
              ${p.isDeleted ? '<i class="bi bi-arrow-counterclockwise"></i>' : '<i class="bi bi-trash"></i>'}
            </button>
            <button class="btn btn-sm btn-outline-dark" data-action="manage-comments" data-id="${escapeHtml(p.id)}">
              <i class="bi bi-chat-dots"></i>
            </button>
          </td>
        </tr>
      `;
    })
    .join("");

  tbody.querySelectorAll("button[data-action]").forEach((btn) => {
    const id = btn.getAttribute("data-id");
    const action = btn.getAttribute("data-action");

    if (action === "edit-post") {
      btn.addEventListener("click", () => fillPostForm(id));
    } else if (action === "toggle-delete-post") {
      btn.addEventListener("click", () => toggleSoftDeletePost(id));
    } else if (action === "manage-comments") {
      btn.addEventListener("click", () => openCommentModal(id));
    }
  });
}

function fillPostForm(id) {
  const post = posts.find((p) => p.id === id);
  if (!post) return;

  document.getElementById("postIdInput").value = post.id;
  document.getElementById("postTitleInput").value = post.title;
  document.getElementById("postContentInput").value = post.content;
}

function resetPostForm() {
  document.getElementById("postIdInput").value = "";
  document.getElementById("postTitleInput").value = "";
  document.getElementById("postContentInput").value = "";
}

function toggleSoftDeletePost(id) {
  const idx = posts.findIndex((p) => p.id === id);
  if (idx === -1) return;
  posts[idx].isDeleted = !posts[idx].isDeleted;
  saveToStorage();
  renderPosts();
}

function upsertPostFromForm(event) {
  event.preventDefault();

  const idInput = document.getElementById("postIdInput").value.trim();
  const title = document.getElementById("postTitleInput").value.trim();
  const content = document.getElementById("postContentInput").value.trim();

  if (!title || !content) return;

  if (!idInput) {
    // create
    const newId = nextId(posts);
    posts.push({
      id: newId,
      title,
      content,
      isDeleted: false,
    });
  } else {
    const idx = posts.findIndex((p) => p.id === idInput);
    if (idx === -1) {
      posts.push({
        id: idInput,
        title,
        content,
        isDeleted: false,
      });
    } else {
      posts[idx].title = title;
      posts[idx].content = content;
    }
  }

  saveToStorage();
  resetPostForm();
  renderPosts();
}

// --------- COMMENTS ----------

function renderCommentsForCurrentPost() {
  const tbody = document.getElementById("commentTableBody");
  if (!currentCommentPostId) {
    tbody.innerHTML = "";
    return;
  }

  const list = comments.filter((c) => c.postId === currentCommentPostId);

  tbody.innerHTML =
    list
      .map(
        (c) => `
      <tr>
        <td>${escapeHtml(c.id)}</td>
        <td>${escapeHtml(c.author)}</td>
        <td>${escapeHtml(c.content)}</td>
        <td class="text-end">
          <button class="btn btn-sm btn-outline-primary me-1" data-action="edit-comment" data-id="${escapeHtml(
            c.id
          )}">
            <i class="bi bi-pencil"></i>
          </button>
          <button class="btn btn-sm btn-outline-danger" data-action="delete-comment" data-id="${escapeHtml(c.id)}">
            <i class="bi bi-trash"></i>
          </button>
        </td>
      </tr>
    `
      )
      .join("") || `<tr><td colspan="4" class="text-center text-secondary small">Chưa có comment</td></tr>`;

  tbody.querySelectorAll("button[data-action]").forEach((btn) => {
    const id = btn.getAttribute("data-id");
    const action = btn.getAttribute("data-action");
    if (action === "edit-comment") {
      btn.addEventListener("click", () => fillCommentForm(id));
    } else if (action === "delete-comment") {
      btn.addEventListener("click", () => deleteComment(id));
    }
  });
}

function openCommentModal(postId) {
  currentCommentPostId = postId;
  document.getElementById("commentModalPostId").textContent = `#${postId}`;
  document.getElementById("commentIdInput").value = "";
  document.getElementById("commentAuthorInput").value = "";
  document.getElementById("commentContentInput").value = "";
  renderCommentsForCurrentPost();

  const modalEl = document.getElementById("commentModal");
  const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
  modal.show();
}

function fillCommentForm(id) {
  const cmt = comments.find((c) => c.id === id);
  if (!cmt) return;
  document.getElementById("commentIdInput").value = cmt.id;
  document.getElementById("commentAuthorInput").value = cmt.author;
  document.getElementById("commentContentInput").value = cmt.content;
}

function upsertCommentFromForm(event) {
  event.preventDefault();
  if (!currentCommentPostId) return;

  const idInput = document.getElementById("commentIdInput").value.trim();
  const author = document.getElementById("commentAuthorInput").value.trim();
  const content = document.getElementById("commentContentInput").value.trim();

  if (!author || !content) return;

  if (!idInput) {
    const newId = nextId(comments);
    comments.push({
      id: newId,
      postId: currentCommentPostId,
      author,
      content,
      createdAt: new Date().toISOString(),
    });
  } else {
    const idx = comments.findIndex((c) => c.id === idInput);
    if (idx === -1) {
      comments.push({
        id: idInput,
        postId: currentCommentPostId,
        author,
        content,
        createdAt: new Date().toISOString(),
      });
    } else {
      comments[idx].author = author;
      comments[idx].content = content;
    }
  }

  saveToStorage();
  document.getElementById("commentIdInput").value = "";
  document.getElementById("commentAuthorInput").value = "";
  document.getElementById("commentContentInput").value = "";
  renderCommentsForCurrentPost();
}

function deleteComment(id) {
  const idx = comments.findIndex((c) => c.id === id);
  if (idx === -1) return;
  comments.splice(idx, 1);
  saveToStorage();
  renderCommentsForCurrentPost();
}

// --------- INIT ----------

function init() {
  loadFromStorage();
  renderPosts();

  document.getElementById("postForm").addEventListener("submit", upsertPostFromForm);
  document.getElementById("resetPostForm").addEventListener("click", () => {
    resetPostForm();
  });

  document.getElementById("commentForm").addEventListener("submit", upsertCommentFromForm);
}

document.addEventListener("DOMContentLoaded", init);


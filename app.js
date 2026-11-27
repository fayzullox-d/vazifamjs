/** @format */

import { users } from "./data.js";

const STORAGE_KEY = "crud_users_list_v1";

const userWrapperEl = document.querySelector(".users-container");
const openAddModalBtn = document.getElementById("openAddModalBtn");
const closeAddModalBtn = document.getElementById("closeAddModalBtn");
const cancelAddBtn = document.getElementById("cancelAddBtn");
const addUserModal = document.getElementById("addUserModal");
const addUserForm = document.getElementById("addUserForm");

const nameInput = document.getElementById("nameInput");
const emailInput = document.getElementById("emailInput");
const roleSelect = document.getElementById("roleSelect");
const statusSelect = document.getElementById("statusSelect");

const savedUsers = localStorage.getItem(STORAGE_KEY);
let usersList = (savedUsers ? JSON.parse(savedUsers) : [...users]).map(
  (u, idx) => ({
    ...u,
    createdAt: u.createdAt ?? idx + 1,
  }),
);

function getRoleRank(role) {
  const r = String(role).toLowerCase();
  if (r === "admin" || r === "moderator") return 1;
  return 2;
}

function getSortedUsers(arr) {
  return [...arr].sort((a, b) => {
    const rankDiff = getRoleRank(a.role) - getRoleRank(b.role);
    if (rankDiff !== 0) return rankDiff;
    return a.createdAt - b.createdAt;
  });
}

function saveAndRender() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(usersList));
  updateUi(usersList);
}

function updateUi(arr) {
  const sorted = getSortedUsers(arr);
  userWrapperEl.innerHTML = "";

  sorted.forEach((item) => {
    const { id, name, email, role, isActive } = item;
    const statusClass = isActive
      ? "user-card__status--active"
      : "user-card__status--inactive";
    const statusLabel = isActive ? "Faol" : "No faol";

    userWrapperEl.innerHTML += `
      <div class="user-card" data-id="${id}">
        <button
          type="button"
          class="user-card__delete"
          data-delete-id="${id}"
          title="O'chirish"
          aria-label="O'chirish"
        >&times;</button>

        <div class="user-card__header">
          <div class="user-card__avatar">AB</div>
          <div class="user-card__info">
            <h3 class="user-card__name">${name}</h3>
            <p class="user-card__email">${email}</p>
          </div>
        </div>

        <div class="user-card__footer">
          <span class="user-card__role">${role}</span>
          <span class="user-card__status ${statusClass}">${statusLabel}</span>
        </div>
      </div>
    `;
  });
}

window.deleteUser = function (id) {
  usersList = usersList.filter((item) => String(item.id) !== String(id));
  saveAndRender();
};

userWrapperEl.addEventListener("click", (e) => {
  const deleteBtn = e.target.closest("[data-delete-id]");
  if (!deleteBtn) return;
  window.deleteUser(deleteBtn.dataset.deleteId);
});

function openModal() {
  addUserModal.classList.add("active");
  nameInput.focus();
}

function closeModal() {
  addUserModal.classList.remove("active");
  addUserForm.reset();
}

openAddModalBtn.addEventListener("click", openModal);
closeAddModalBtn.addEventListener("click", closeModal);
cancelAddBtn.addEventListener("click", closeModal);

addUserModal.addEventListener("click", (e) => {
  if (e.target === addUserModal) closeModal();
});

addUserForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const name = nameInput.value.trim();
  const email = emailInput.value.trim();
  if (!name || !email) return;

  const newUser = {
    id: Date.now(),
    name,
    email,
    role: roleSelect.value,
    isActive: statusSelect.value === "true",
    createdAt: Date.now(),
  };

  usersList.push(newUser);
  saveAndRender();
  closeModal();
});

updateUi(usersList);

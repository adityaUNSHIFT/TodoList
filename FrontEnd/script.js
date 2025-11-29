const username = decodeURIComponent(window.location.pathname.split("/").pop());
document.getElementById("userName").textContent = username;
const addbtn = document.getElementById("addbtn")

addbtn.addEventListener("click", () => {
  console.log("button clicked")
  addTask()
})
document.addEventListener("keydown", (event) => {
  if (event.key == "Enter") {
    console.log("enter clicked")
    addTask()
  }
})

async function addTask() {
  const task = document.getElementById("todoInput").value.trim();
  console.log(task)
  if (!task) return;

  const res = await fetch("/showList", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ task: task, name: username })
  });

  renderTask(task);
  document.getElementById("todoInput").value = "";
  const msg = await res.json()
  console.log(msg)
}

function renderTask(taskText) {
  const li = document.createElement("li");
  li.textContent = taskText;
  const delBtn = document.createElement("button");
  delBtn.textContent = "❌";
  delBtn.onclick = () => deleteTask(taskText, li);
  li.appendChild(delBtn);
  document.getElementById("todoList").appendChild(li);
}

async function deleteTask(taskText, element) {
  const res = await fetch("/showList", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ task: taskText, name: username })
  });
  const msg = await res.json()
  console.log(msg)
  element.remove();
}

async function loadTasks() {
  const res = await fetch(`/tasks/${username}`);
  const tasks = await res.json();
  tasks.forEach(taskObj => {
    renderTask(taskObj.task);
  })
}
loadTasks()

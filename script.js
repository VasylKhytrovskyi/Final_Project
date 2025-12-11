let lists = JSON.parse(localStorage.getItem("todoLists")) || [];

function displayTaskList() {
    const container = document.getElementById("lists-container");
    container.innerHTML = "";

    lists.forEach((list, listIndex) => {
        const block = document.createElement("div");
        block.className = "list";
        block.innerHTML = `
            <div class="list-header">
                <h2>${list.name}</h2>
                <button class="close-btn" onclick="deleteList(${listIndex})">❌</button> 
            </div>

            <div class="add-task">
                <input type="text" placeholder="New task" id="task-input-${listIndex}">
                <button onclick="addTask(${listIndex})">Add</button>
            </div>

            <div class="tasks" id="tasks-${listIndex}"></div>
        `;
        container.appendChild(block);
        displayTasks(listIndex);
    });
}

function displayTasks(listIndex) {
    const tasksContainer = document.getElementById(`tasks-${listIndex}`);
    tasksContainer.innerHTML = "";

    const statusIcons = {
        "in-progress": "🟦",
        /*        "in-progress": "🟡",*/
        "done": "✅"
    };

    lists[listIndex].tasks.forEach((task, taskIndex) => {
        const row = document.createElement("div");
        row.className = "todo";
        row.draggable = true;
        row.dataset.status = task.status;
        row.dataset.index = taskIndex;
        row.addEventListener("dragstart", () => row.classList.add("dragging"));
        row.addEventListener("dragend", () => {
            row.classList.remove("dragging");
            reorderTasks(listIndex);
        });

        row.innerHTML = `
            <span class="status-icon" onclick="changeStatus(${listIndex}, ${taskIndex})">
                ${statusIcons[task.status]}
            </span>

            <span class="todo-text" ondblclick="editTask(${listIndex}, ${taskIndex}, this)">
                ${task.text}
            </span>

            <button class="delete-btn" onclick="deleteTask(${listIndex}, ${taskIndex})">🗑</button>
        `;

        tasksContainer.appendChild(row);
    });

    tasksContainer.addEventListener("dragover", e => {
        e.preventDefault();
        const after = getDragAfter(tasksContainer, e.clientY);
        const dragging = tasksContainer.querySelector(".dragging");
        if (!dragging) return;

        if (!after) tasksContainer.appendChild(dragging);
        else tasksContainer.insertBefore(dragging, after);
    });
}

function getDragAfter(container, y) {
    const items = [...container.querySelectorAll(".todo:not(.dragging)")];

    return items.reduce(
        (closest, child) => {
            const box = child.getBoundingClientRect();
            const offset = y - box.top - box.height / 2;
            if (offset < 0 && offset > closest.offset) {
                return {
                    offset,
                    element: child
                };
            } else {
                return closest;
            }
        }, {
            offset: Number.NEGATIVE_INFINITY,
            element: null
        }
    ).element;
}

function reorderTasks(listIndex) {
    const container = document.getElementById(`tasks-${listIndex}`);
    const items = [...container.querySelectorAll(".todo")];

    const oldTasks = lists[listIndex].tasks.slice();
    lists[listIndex].tasks = items.map(item => {
        const i = item.dataset.index;
        return oldTasks[i];
    });

    saveToStorage();
    displayTaskList();
}

document.getElementById("add-list-btn").onclick = () => {
    const input = document.getElementById("list-input");
    const name = input.value.trim();
    if (!name) return;

    lists.push({
        name,
        tasks: []
    });
    input.value = "";
    saveToStorage();
    displayTaskList();
};

function deleteList(index) {
    lists.splice(index, 1);
    saveToStorage();
    displayTaskList();
}

function addTask(listIndex) {
    const input = document.getElementById(`task-input-${listIndex}`);
    const text = input.value.trim();
    if (!text) return;

    lists[listIndex].tasks.push({
        text,
        status: "in-progress"
    });

    input.value = "";
    saveToStorage();
    displayTaskList();
}

function deleteTask(listIndex, taskIndex) {
    lists[listIndex].tasks.splice(taskIndex, 1);
    saveToStorage();
    displayTaskList();
}

function changeStatus(listIndex, taskIndex) {
    const task = lists[listIndex].tasks[taskIndex];
    task.status = task.status === "in-progress" ? "done" : "in-progress";
    saveToStorage();
    displayTaskList();
}

function editTask(listIndex, taskIndex, label) {
    const oldText = label.textContent.trim();
    const input = document.createElement("input");
    input.className = "todo-edit";
    input.value = oldText;

    label.replaceWith(input);
    input.focus();

    input.onkeydown = e => {
        if (e.key === "Enter") submitChanges();
        if (e.key === "Escape") discardChanges();
    };

    input.onblur = submitChanges;

    function submitChanges() {
        const newText = input.value.trim();
        lists[listIndex].tasks[taskIndex].text = newText || oldText;
        saveToStorage();
        displayTaskList();
    }

    function discardChanges() {
        displayTaskList();
    }
}

function saveToStorage() {
    localStorage.setItem("todoLists", JSON.stringify(lists));
}
displayTaskList();
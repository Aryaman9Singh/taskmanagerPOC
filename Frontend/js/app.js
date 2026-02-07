var allTasks = [];
var searchDebounceTimer;

function loadBoard() {
    fetchTasks().done(function (tasks) {
        allTasks = tasks;
        applySearchFilter();
    });
}

function clearAllColumns() {
    $(".task-list").empty();
}

function applySearchFilter() {
    clearAllColumns();
    var term = $(".task-search-input:visible").val().trim().toLowerCase();
    function matchesSearch(t) {
        if (!term) return true;
        var titleMatch = t.title && t.title.toLowerCase().indexOf(term) !== -1;
        var descMatch = t.description && t.description.toLowerCase().indexOf(term) !== -1;
        return titleMatch || descMatch;
    }
    var filtered;
    if (currentUser.role === "manager") {
        filtered = allTasks.filter(matchesSearch);
    } else {
        filtered = allTasks.filter(function (t) { return t.assignedTo === currentUser.id; }).filter(matchesSearch);
    }
    renderTasks(filtered);
    if (term && filtered.length === 0) {
        $("#managerSearchNoResults, #developerSearchNoResults").hide();
        if (currentUser.role === "manager") $("#managerSearchNoResults").show();
        else $("#developerSearchNoResults").show();
    } else {
        $("#managerSearchNoResults, #developerSearchNoResults").hide();
    }
}



function renderTasks(tasks) {
    if (currentUser.role === "manager") {
        renderManagerView(tasks);
    } else {
        renderDeveloperView(tasks);
    }
}


function renderManagerView(tasks) {
    const unassignedTasks = tasks.filter(task => !task.assignedTo);
    const assignedTasks = tasks.filter(task => task.assignedTo);

    unassignedTasks.forEach(task => {
        const taskCard = createTaskCard(task);
        $("#unassignedTasks").append(taskCard);
    });

    if (assignedTasks.length > 0) {
        fetchUsers().done(function(users) {
            assignedTasks.forEach(task => {
                const taskCard = createTaskCard(task);
                const dev = users.find(u => u.id === task.assignedTo);
                if (dev) {
                    const devNameLower = dev.name.toLowerCase();
                    let foundColumn = false;
                    
                    $(".developer-column").each(function() {
                        const columnDevName = $(this).attr("data-dev") || $(this).data("dev");
                        if (columnDevName && columnDevName.toLowerCase() === devNameLower) {
                            const taskList = $(this).find(".task-list");
                            if (taskList.length > 0) {
                                taskList.append(taskCard);
                                foundColumn = true;
                                return false;
                            }
                        }
                    });
                    
                    if (!foundColumn) {
                        console.warn("Developer column not found for:", dev.name);
                        $("#unassignedTasks").append(taskCard);
                    }
                } else {
                    console.warn("Developer not found for task ID:", task.id);
                    $("#unassignedTasks").append(taskCard);
                }
            });
            
            setTimeout(function() {
                initDragAndDrop();
            }, 150);
        }).fail(function() {
            console.error("Failed to fetch users, showing assigned tasks as unassigned");
            assignedTasks.forEach(task => {
                const taskCard = createTaskCard(task);
                $("#unassignedTasks").append(taskCard);
            });
            setTimeout(function() {
                initDragAndDrop();
            }, 100);
        });
    } else {
        setTimeout(function() {
            initDragAndDrop();
        }, 100);
    }
}


function renderDeveloperView(tasks) {
    tasks.forEach(task => {
        if (task.assignedTo !== currentUser.id) return;

        const taskCard = createTaskCard(task);

        if (task.status === "todo") {
            $("#todoTasks").append(taskCard);
        } else if (task.status === "inprogress") {
            $("#inprogressTasks").append(taskCard);
        } else if (task.status === "done") {
            $("#doneTasks").append(taskCard);
        }
    });
    
    setTimeout(function() {
        initDragAndDrop();
    }, 100);
}



function createTaskCard(task) {
    const editBtn = currentUser.role === "manager"
        ? `<button class="edit-task-btn" type="button" data-id="${task.id}">Edit</button>`
        : "";
    const card = $(`
        <div class="task-card" data-id="${task.id}">
            <h4>${task.title}</h4>
            <p>${task.description}</p>
            <div class="task-card-actions">
                ${editBtn}
                <button class="delete-task-btn" type="button" data-id="${task.id}">Delete</button>
            </div>
        </div>
    `);

    return card;
}


$(document).on("click", ".edit-task-btn", function (e) {
    e.stopPropagation();
    const card = $(this).closest(".task-card");
    const taskId = parseInt(card.attr("data-id"), 10);
    const title = card.find("h4").text() || "";
    const desc = card.find("p").text() || "";
    if (!taskId || isNaN(taskId)) return;
    $("#editTaskId").val(taskId);
    $("#editTaskTitle").val(title);
    $("#editTaskDesc").val(desc);
    $("#editTaskModal").show();
});

$("#editTaskCancelBtn").on("click", function () {
    $("#editTaskModal").hide();
});

$("#editTaskSaveBtn").on("click", function () {
    const taskId = parseInt($("#editTaskId").val(), 10);
    const title = $("#editTaskTitle").val().trim();
    const desc = $("#editTaskDesc").val().trim();
    if (!taskId || isNaN(taskId)) return;
    if (!title || !desc) {
        alert("Please fill in both title and description");
        return;
    }
    updateTask(taskId, title, desc).done(function () {
        $("#editTaskModal").hide();
        loadBoard();
    }).fail(function () {
        console.error("Task update failed");
    });
});

$(document).on("click", ".delete-task-btn",
    
    async function (e) {
    e.stopPropagation();
    const card = $(this).closest(".task-card");
    const taskId = parseInt(card.attr("data-id"), 10);
    if (!taskId || isNaN(taskId)) {
        console.error("check id");
        return; 
    }
    if (!confirm("task delete")) return;

    try {
        await deleteTask(taskId);
        loadBoard();
    } catch (err) {
        console.error("Task delete failed", err);
        alert("Failed to delete task: " + (err.message || err));
    }
});



$(document).on("input", ".task-search-input", function () {
    clearTimeout(searchDebounceTimer);
    searchDebounceTimer = setTimeout(applySearchFilter, 200);
});

$(document).on("click", "#createTaskBtn", function () {
    const title = $("#taskTitle").val().trim();
    const desc = $("#taskDesc").val().trim();

    if (!title || !desc) {
        alert("Please fill in both fields");
        return;
    }

    createTask(title, desc).done(function (task) {
        $("#taskTitle").val("");
        $("#taskDesc").val("");
        loadBoard();
    }).fail(function() {
        console.error("Task creation failed");
    });
});

function initDragAndDrop() {
    $(".task-card").each(function() {
        if ($(this).data("ui-draggable")) {
            $(this).draggable("destroy");
        }
    });

    $(".developer-column").each(function() {
        if ($(this).data("ui-droppable")) {
            $(this).droppable("destroy");
        }
    });

    $(".column").each(function() {
        if ($(this).data("ui-droppable")) {
            $(this).droppable("destroy");
        }
    });

    $(".task-card").draggable({
        revert: "invalid",
        helper: "clone",
        cursor: "move",
        start: function () {
            $(this).addClass("dragging");
        },
        stop: function () {
            $(this).removeClass("dragging");
        }
    });

    if (currentUser && currentUser.role === "manager") {
        $(".developer-column").droppable({
            accept: ".task-card",
            hoverClass: "column-hover",
            tolerance: "pointer",
            drop: function (event, ui) {
                const taskId = parseInt(ui.draggable.data("id"));
                const devName = $(this).data("dev");

                if (!taskId || !devName) {
                    console.error("Missing taskId or devName", taskId, devName);
                    return;
                }

                fetchUsers().done(function (users) {
                    const dev = users.find(u => u.name.toLowerCase() === devName.toLowerCase());
                    if (!dev) {
                        console.error("Developer not found:", devName);
                        alert("Developer not found: " + devName);
                        return;
                    }

                    assignTask(taskId, dev.id).done(function () {
                        loadBoard();
                    }).fail(function() {
                        alert("Failed to assign task");
                    });
                }).fail(function() {
                    alert("Failed to fetch users");
                });
            }
        });
    }

    if (currentUser && currentUser.role === "developer") {
        $(".column[data-status]").droppable({
            accept: ".task-card",
            hoverClass: "column-hover",
            tolerance: "pointer",
            drop: function (event, ui) {
                const taskId = parseInt(ui.draggable.data("id"));
                const newStatus = $(this).data("status");

                if (!taskId || !newStatus) {
                    console.error("Missing taskId or status", taskId, newStatus);
                    return;
                }

                updateTaskStatus(taskId, newStatus).done(function () {
                    loadBoard();
                }).fail(function() {
                    alert("Failed to update task status");
                });
            }
        });
    }
}

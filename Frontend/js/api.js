const BASE_URL = "http://localhost:5034/api";





function fetchUsers() {
    return $.ajax({
        url: `${BASE_URL}/users`,
        method: "GET",
        error: function(xhr, status, error) {
            console.error("Error fetching users:", error);
            alert("Failed to fetch users. Please check if the backend is running.");
        }
    });
}




function fetchTasks() {
    return $.ajax({
        url: `${BASE_URL}/tasks`,
        method: "GET",
        error: function(xhr, status, error) {
            console.error("Error fetching tasks:", error);
            alert("Failed to fetch tasks. Please check if the backend is running.");
        }
    });
}


function createTask(title, description) {
    return $.ajax({
        url: `${BASE_URL}/tasks`,
        method: "POST",
        contentType: "application/json",
        data: JSON.stringify({
            title: title,
            description: description,
            assignedTo: null,
            status: "todo"
        }),
        error: function(xhr, status, error) {
            console.error("Error creating task:", error);
            console.error("Response:", xhr.responseText);
            alert("Failed to create task: " + (xhr.responseJSON?.message || error));
        }
    });
}


function assignTask(taskId, developerId) {
    return $.ajax({
        url: `${BASE_URL}/tasks/assign`,
        method: "PUT",
        contentType: "application/json",
        data: JSON.stringify({
            taskId: taskId,
            developerId: developerId
        }),
        error: function(xhr, status, error) {
            console.error("Error assigning task:", error);
            console.error("Response:", xhr.responseText);
            alert("Failed to assign task: " + (xhr.responseJSON?.message || error));
        }
    });
}


function updateTask(taskId, title, description) {
    return $.ajax({
        url: `${BASE_URL}/tasks/${taskId}`,
        method: "PUT",
        contentType: "application/json",
        data: JSON.stringify({
            title: title,
            description: description
        }),
        error: function(xhr, status, error) {
            console.error("Error updating task:", error);
            console.error("Response:", xhr.responseText);
            alert("Failed to update task: " + (xhr.responseJSON?.message || error));
        }
    });
}


function updateTaskStatus(taskId, status) {
    return $.ajax({
        url: `${BASE_URL}/tasks/status`,
        method: "PUT",
        contentType: "application/json",
        data: JSON.stringify({
            taskId: taskId,
            status: status
        }),
        error: function(xhr, status, error) {
            console.error("Error updating task status:", error);
            console.error("Response:", xhr.responseText);
            alert("Failed to update task status: " + (xhr.responseJSON?.message || error));
        }
    }); 
}


function deleteTask(taskId) {
    return fetch(`${BASE_URL}/tasks/${taskId}`, { method: "DELETE" })
        .then(function (response) {
            if (!response.ok) {
                return response.text().then(function (text) {
                    throw new Error(text || response.statusText || "delete failed");
                });
            }
        });
}

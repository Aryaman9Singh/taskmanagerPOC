# TasksController – flow, frontend calls, and database interaction

## 1. Controller overview

**File:** `Backend/Controllers/TasksController.cs`

The controller is registered under the route **`api/[controller]`**, so the base path is **`/api/tasks`**. It receives HTTP requests, calls `IDataService` (implemented by `DataService`), and returns HTTP responses. It does not run SQL directly; all database work is in `DataService` via stored procedures.

**Dependencies:** `IDataService _data`, `ILogger _logger` (injected in constructor).

---

## 2. Endpoints and how the frontend calls them

| Controller action      | Route / method        | Frontend (api.js)        | Used in (JS files)                          |
|------------------------|------------------------|---------------------------|---------------------------------------------|
| GetTasks               | GET /api/tasks         | fetchTasks()              | app.js (loadBoard), auth.js (developer login) |
| GetTask                | GET /api/tasks/{id}    | (none in current UI)      | –                                           |
| CreateTask             | POST /api/tasks        | createTask(title, desc)   | app.js (#createTaskBtn)                     |
| UpdateTask             | PUT /api/tasks/{id}    | updateTask(id, title, desc)| app.js (edit modal Save)                    |
| AssignTask             | PUT /api/tasks/assign  | assignTask(taskId, devId) | dragdrop.js (manager drop on dev column)    |
| UpdateStatus           | PUT /api/tasks/status  | updateTaskStatus(taskId, status) | dragdrop.js (developer drop on status column) |
| DeleteTask             | DELETE /api/tasks/{id} | deleteTask(taskId)        | app.js (.delete-task-btn, async/await)      |

**Base URL in frontend:** `api.js` sets `BASE_URL = "http://localhost:5034/api"`, so all task URLs are `http://localhost:5034/api/tasks/...`.

---

## 3. Request → controller → data service → database

Each task operation follows the same pattern:

1. **Frontend** – Calls a function in `api.js` (e.g. `fetchTasks()`, `createTask(...)`, `deleteTask(taskId)`).
2. **HTTP** – Browser sends a request to the matching URL and method (GET/POST/PUT/DELETE).
3. **Controller** – ASP.NET Core routes to the right action; the action calls `_data.SomeMethodAsync(...)`.
4. **DataService** – Opens a SQL connection, runs a stored procedure with `SqlCommand`, maps results to models.
5. **Database** – TaskBoardDB executes the stored procedure (e.g. `dbo.GetTasks`, `dbo.CreateTask`).
6. **Response** – DataService returns data (or bool for delete); controller returns Ok(list), Ok(task), NoContent(), or NotFound()/StatusCode(500).

---

## 4. Per-endpoint detail

### GET /api/tasks → GetTasks()

- **Controller:** `GetTasks()` → `await _data.GetTasksAsync()` → `return Ok(list)`.
- **DataService:** `GetTasksAsync()` runs stored procedure **`dbo.GetTasks`**, reads result set into `List<TaskItem>` (Id, Title, Description, AssignedTo, Status).
- **Frontend:** `fetchTasks()` in api.js (GET with no body). Used in app.js inside `loadBoard()` to fill the board, and in auth.js when validating developer login (to get users first; tasks are loaded after login via loadBoard).

### GET /api/tasks/{id} → GetTask(int id)

- **Controller:** `GetTask(id)` → `await _data.GetTaskByIdAsync(id)` → `Ok(task)` or `NotFound()`.
- **DataService:** `GetTaskByIdAsync(taskId)` runs **`dbo.GetTaskById`** with `@TaskId`, returns one `TaskItem` or null.
- **Frontend:** No direct call in the current UI; available for debugging or future use.

### POST /api/tasks → CreateTask([FromBody] TaskItem task)

- **Controller:** Reads `task` from body (Title, Description, AssignedTo, Status). Calls `_data.CreateTaskAsync(task.Title ?? "", task.Description ?? "", task.AssignedTo, task.Status ?? "todo")`. Returns `Ok(created)` or 500.
- **DataService:** `CreateTaskAsync(...)` runs **`dbo.CreateTask`** with @Title, @Description, @AssignedTo, @Status; procedure INSERTs and returns the new row; DataService maps it to `TaskItem`.
- **Frontend:** `createTask(title, description)` in api.js sends POST with JSON `{ title, description, assignedTo: null, status: "todo" }`. Called from app.js when user clicks **Add Task** (#createTaskBtn).

### PUT /api/tasks/{id} → UpdateTask([FromRoute] int id, [FromBody] UpdateTaskDto dto)

- **Controller:** Reads `id` from URL and `dto` (Title, Description) from body. Calls `_data.UpdateTaskAsync(id, dto.Title ?? "", dto.Description ?? "")`. Returns `Ok(task)` or `NotFound()`.
- **DataService:** `UpdateTaskAsync(taskId, title, description)` runs **`dbo.UpdateTask`** with @TaskId, @Title, @Description; procedure UPDATEs and returns the row; DataService maps it to `TaskItem`.
- **Frontend:** `updateTask(taskId, title, description)` in api.js sends PUT to `/api/tasks/${taskId}` with body `{ title, description }`. Called from app.js when user clicks **Save** in the edit task modal (#editTaskSaveBtn).

### PUT /api/tasks/assign → AssignTask([FromBody] AssignDto dto)

- **Controller:** Reads `dto.TaskId`, `dto.DeveloperId` from body. Calls `_data.AssignTaskAsync(dto.TaskId, dto.DeveloperId)`. Returns `Ok(task)` or `NotFound()`.
- **DataService:** `AssignTaskAsync(taskId, developerId)` runs **`dbo.AssignTask`** with @TaskId, @DeveloperId; procedure UPDATEs AssignedTo and Status and returns the row.
- **Frontend:** `assignTask(taskId, developerId)` in api.js sends PUT to `/api/tasks/assign` with body `{ taskId, developerId }`. Called from dragdrop.js when the manager drops a task card onto a developer column (e.g. aryaman1, aryaman2).

### PUT /api/tasks/status → UpdateStatus([FromBody] StatusDto dto)

- **Controller:** Reads `dto.TaskId`, `dto.Status` from body. Calls `_data.UpdateTaskStatusAsync(dto.TaskId, dto.Status ?? "todo")`. Returns `Ok(task)` or `NotFound()`.
- **DataService:** `UpdateTaskStatusAsync(taskId, status)` runs **`dbo.UpdateTaskStatus`** with @TaskId, @Status; procedure UPDATEs Status and returns the row.
- **Frontend:** `updateTaskStatus(taskId, status)` in api.js sends PUT to `/api/tasks/status` with body `{ taskId, status }`. Called from dragdrop.js when the developer drops a task onto a status column (todo, inprogress, done).

### DELETE /api/tasks/{id} → DeleteTask([FromRoute] int id)

- **Controller:** Reads `id` from URL. Calls `_data.DeleteTaskAsync(id)`. If result is false returns `NotFound()`; otherwise returns `NoContent()` (204). Also logs request and result.
- **DataService:** `DeleteTaskAsync(taskId)` runs **`dbo.DeleteTask`** with @TaskId (StoredProcedure), then `ExecuteNonQueryAsync()`; returns `true` (no row count check).
- **Frontend:** `deleteTask(taskId)` in api.js uses **fetch()** (native Promise): `DELETE` to `/api/tasks/${taskId}`. Called from app.js when user clicks **Delete** on a task card (async click handler with await deleteTask then loadBoard).

---

## 5. Controller → database summary

- **No Entity Framework.** The controller never touches `DbContext` or entities.
- **No raw SQL in the controller.** All persistence is in `DataService`.
- **DataService** uses **Microsoft.Data.SqlClient**: `SqlConnection`, `SqlCommand` with `CommandType.StoredProcedure`, and parameters. Read operations use `ExecuteReaderAsync()` and map columns by ordinal to `TaskItem`/`User`; delete uses `ExecuteNonQueryAsync()`.
- **Stored procedures** in TaskBoardDB: `dbo.GetTasks`, `dbo.GetTaskById`, `dbo.CreateTask`, `dbo.UpdateTask`, `dbo.AssignTask`, `dbo.UpdateTaskStatus`, `dbo.DeleteTask`. The controller does not know their names; it only calls methods on `IDataService`.

---

## 6. Frontend → backend flow (one example: delete)

1. User clicks **Delete** on a task card → app.js handler runs (async).
2. Handler gets `taskId` from the card’s `data-id`, confirms, then `await deleteTask(taskId)`.
3. api.js `deleteTask(taskId)` does `fetch(BASE_URL + "/tasks/" + taskId, { method: "DELETE" })` → request to `http://localhost:5034/api/tasks/12` (example).
4. ASP.NET Core routes **DELETE /api/tasks/12** to `TasksController.DeleteTask` with `id = 12`.
5. Controller calls `await _data.DeleteTaskAsync(12)`.
6. DataService runs `dbo.DeleteTask` with `@TaskId = 12` on TaskBoardDB; procedure deletes the row.
7. DataService returns `true`; controller returns 204 No Content.
8. fetch Promise resolves; app.js runs `loadBoard()` (which calls `fetchTasks()` → GET /api/tasks → GetTasks → dbo.GetTasks), and the UI refreshes without the deleted task.

Same pattern applies for create (POST), edit (PUT by id), assign (PUT assign), and status (PUT status): frontend api.js function → HTTP → matching controller action → DataService method → one stored procedure → database.

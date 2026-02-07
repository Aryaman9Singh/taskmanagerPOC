USE TaskBoardDB;
GO

IF OBJECT_ID('dbo.GetUsers', 'P') IS NOT NULL
    DROP PROCEDURE dbo.GetUsers;
GO
CREATE PROCEDURE dbo.GetUsers
AS
BEGIN
    SET NOCOUNT ON;
    SELECT Id, Name, Role FROM dbo.Users;
END
GO

IF OBJECT_ID('dbo.GetTasks', 'P') IS NOT NULL
    DROP PROCEDURE dbo.GetTasks;
GO
CREATE PROCEDURE dbo.GetTasks
AS
BEGIN
    SET NOCOUNT ON;
    SELECT Id, Title, Description, AssignedTo, Status FROM dbo.Tasks;
END
GO

IF OBJECT_ID('dbo.GetTaskById', 'P') IS NOT NULL
    DROP PROCEDURE dbo.GetTaskById;
GO
CREATE PROCEDURE dbo.GetTaskById
    @TaskId INT
AS
BEGIN
    SET NOCOUNT ON;
    SELECT Id, Title, Description, AssignedTo, Status
    FROM dbo.Tasks
    WHERE Id = @TaskId;
END
GO

IF OBJECT_ID('dbo.CreateTask', 'P') IS NOT NULL
    DROP PROCEDURE dbo.CreateTask;
GO
CREATE PROCEDURE dbo.CreateTask
    @Title NVARCHAR(MAX),
    @Description NVARCHAR(MAX),
    @AssignedTo INT = NULL,
    @Status NVARCHAR(50) = 'todo'
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @NewId INT;

    INSERT INTO dbo.Tasks (Title, Description, AssignedTo, Status)
    VALUES (@Title, @Description, @AssignedTo, @Status);

    SET @NewId = SCOPE_IDENTITY();

    SELECT Id, Title, Description, AssignedTo, Status
    FROM dbo.Tasks
    WHERE Id = @NewId;
END
GO

IF OBJECT_ID('dbo.AssignTask', 'P') IS NOT NULL
    DROP PROCEDURE dbo.AssignTask;
GO
CREATE PROCEDURE dbo.AssignTask
    @TaskId INT,
    @DeveloperId INT
AS
BEGIN
    SET NOCOUNT ON;

    UPDATE dbo.Tasks
    SET AssignedTo = @DeveloperId, Status = 'todo'
    WHERE Id = @TaskId;

    IF @@ROWCOUNT = 0
        RETURN;

    SELECT Id, Title, Description, AssignedTo, Status
    FROM dbo.Tasks
    WHERE Id = @TaskId;
END
GO

IF OBJECT_ID('dbo.UpdateTask', 'P') IS NOT NULL
    DROP PROCEDURE dbo.UpdateTask;
GO
CREATE PROCEDURE dbo.UpdateTask
    @TaskId INT,
    @Title NVARCHAR(MAX),
    @Description NVARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;

    UPDATE dbo.Tasks
    SET Title = @Title, Description = @Description
    WHERE Id = @TaskId;

    IF @@ROWCOUNT = 0
        RETURN;

    SELECT Id, Title, Description, AssignedTo, Status
    FROM dbo.Tasks
    WHERE Id = @TaskId;
END
GO

IF OBJECT_ID('dbo.UpdateTaskStatus', 'P') IS NOT NULL
    DROP PROCEDURE dbo.UpdateTaskStatus;
GO
CREATE PROCEDURE dbo.UpdateTaskStatus
    @TaskId INT,
    @Status NVARCHAR(50)
AS
BEGIN
    SET NOCOUNT ON;

    UPDATE dbo.Tasks
    SET Status = @Status
    WHERE Id = @TaskId;

    IF @@ROWCOUNT = 0
        RETURN;

    SELECT Id, Title, Description, AssignedTo, Status
    FROM dbo.Tasks
    WHERE Id = @TaskId;
END
GO

IF OBJECT_ID('dbo.DeleteTask', 'P') IS NOT NULL
    DROP PROCEDURE dbo.DeleteTask;
GO
CREATE PROCEDURE dbo.DeleteTask
    @TaskId INT
AS
BEGIN
    SET NOCOUNT ON;
    DELETE FROM dbo.Tasks WHERE Id = @TaskId;
END
GO

USE TaskBoardDB;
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

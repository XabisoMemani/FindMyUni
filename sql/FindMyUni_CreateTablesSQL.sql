-- Stores university details including name, website, and prospectus link
CREATE TABLE [dbo].[University] (
    [Id] INT PRIMARY KEY IDENTITY (1, 1) NOT NULL,
    [Name] NVARCHAR (100) NOT NULL,
    [WebsiteURL] NVARCHAR (255) NULL,
    [ProspectusURL] NVARCHAR (255) NULL
);

-- Stores individual courses offered by universities, with APS requirements and career info
CREATE TABLE [dbo].[Course] (
    [Id] INT NOT NULL PRIMARY KEY IDENTITY(1,1),
    [UniversityId] INT FOREIGN KEY REFERENCES [dbo].[University] ([Id]) NOT NULL,
    [Name] NVARCHAR(100) NOT NULL,
    [Duration] NVARCHAR(20),
    [MinAPS] INT NOT NULL,
    [Careers] NVARCHAR(MAX)
);

-- Defines subject-level requirements for each course (e.g., minimum level for Maths)
CREATE TABLE [dbo].[Requirement] (
    [Id] INT NOT NULL PRIMARY KEY IDENTITY(1,1),
    [CourseID] INT FOREIGN KEY REFERENCES [dbo].[Course]([Id]) NOT NULL,
    [SubjectName] NVARCHAR(100) NOT NULL,
    [MinimumLevel] INT NOT NULL,
    [Year] INT DEFAULT 2026
);

-- Stores registered users with hashed passwords and basic profile info
CREATE TABLE [dbo].[User] (
    [Id] INT PRIMARY KEY IDENTITY(1,1),
    [Name] NVARCHAR(100) NOT NULL,
    [Surname] NVARCHAR(100) NOT NULL,
    [Email] NVARCHAR(255) UNIQUE NOT NULL,
    [PasswordHash] NVARCHAR(MAX) NOT NULL,
    [CreatedAt] DATETIME DEFAULT GETDATE()
);

-- Stores subject marks submitted by users for APS calculation and course matching
CREATE TABLE [dbo].[UserSubjectMark] (
    [Id] INT NOT NULL PRIMARY KEY IDENTITY(1,1),
    [UserID] INT FOREIGN KEY REFERENCES [dbo].[User]([Id]),
    [SubjectName] NVARCHAR(100) NOT NULL,
    [LevelAchieved] INT NOT NULL
);

-- Stores password reset tokens with expiry and usage status
CREATE TABLE ResetTokens (
  [Id] INT PRIMARY KEY IDENTITY,
  [UserId] INT FOREIGN KEY REFERENCES [dbo].[User](Id),
  [Token] NVARCHAR(255) NOT NULL,
  [Expiry] DATETIME NOT NULL,
  [IsUsed] BIT DEFAULT 0,
  [CreatedAt] DATETIME DEFAULT GETDATE()
);

-- Stores courses that users have saved for later viewing
CREATE TABLE SavedCourses (
  [Id] INT PRIMARY KEY IDENTITY,
  [UserId] INT FOREIGN KEY REFERENCES [dbo].[User](Id),
  [CourseId] INT FOREIGN KEY REFERENCES [dbo].[Course](Id),
  [SavedAt] DATETIME DEFAULT GETDATE(),
  [CreatedAt] DATETIME DEFAULT GETDATE()
);
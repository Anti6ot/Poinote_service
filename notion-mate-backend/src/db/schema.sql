IF DB_ID('poinote') IS NULL
BEGIN
    CREATE DATABASE poinote;
END;

USE poinote;

-- USERS
IF OBJECT_ID('users', 'U') IS NULL
BEGIN
    CREATE TABLE users (
        id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        user_name NVARCHAR(255),
        email NVARCHAR(255) UNIQUE NOT NULL,
        password_hash NVARCHAR(255) NULL,
        oauth_provider NVARCHAR(50) NULL,
        oauth_id NVARCHAR(255) NULL,
        created_at DATETIME2 DEFAULT GETDATE()
    );
END;

-- WORKSPACES
IF OBJECT_ID('workspaces', 'U') IS NULL
BEGIN
    CREATE TABLE workspaces (
        id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        name NVARCHAR(255) NOT NULL,
        owner_id UNIQUEIDENTIFIER NOT NULL,
        created_at DATETIME2 DEFAULT GETDATE(),

        CONSTRAINT FK_Workspace_Owner
            FOREIGN KEY (owner_id) REFERENCES users(id)
            ON DELETE CASCADE
    );
END;

-- WORKSPACE MEMBERS
IF OBJECT_ID('workspace_members', 'U') IS NULL
BEGIN
    CREATE TABLE workspace_members (
        id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        workspace_id UNIQUEIDENTIFIER NOT NULL,
        user_id UNIQUEIDENTIFIER NOT NULL,
        role NVARCHAR(50) NOT NULL,

        CONSTRAINT FK_WorkspaceMembers_Workspace
            FOREIGN KEY (workspace_id) REFERENCES workspaces(id)
            ON DELETE CASCADE,

        CONSTRAINT FK_WorkspaceMembers_User
            FOREIGN KEY (user_id) REFERENCES users(id)
            ON DELETE CASCADE
    );
END;

-- NOTES
IF OBJECT_ID('notes', 'U') IS NULL
BEGIN
    CREATE TABLE notes (
        id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        workspace_id UNIQUEIDENTIFIER NOT NULL,
        title NVARCHAR(255),
        content NVARCHAR(MAX),
        created_by UNIQUEIDENTIFIER,
        created_at DATETIME2 DEFAULT GETDATE(),
        updated_at DATETIME2 DEFAULT GETDATE(),

        CONSTRAINT FK_Notes_Workspace
            FOREIGN KEY (workspace_id) REFERENCES workspaces(id)
            ON DELETE CASCADE,

        CONSTRAINT FK_Notes_User
            FOREIGN KEY (created_by) REFERENCES users(id)
    );
END;

-- ATTACHMENTS
IF OBJECT_ID('attachments', 'U') IS NULL
BEGIN
    CREATE TABLE attachments (
        id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        note_id UNIQUEIDENTIFIER NOT NULL,
        file_name NVARCHAR(255),
        file_path NVARCHAR(500),
        file_size INT,
        uploaded_by UNIQUEIDENTIFIER,
        uploaded_at DATETIME2 DEFAULT GETDATE(),

        CONSTRAINT FK_Attachments_Note
            FOREIGN KEY (note_id) REFERENCES notes(id)
            ON DELETE CASCADE,

        CONSTRAINT FK_Attachments_User
            FOREIGN KEY (uploaded_by) REFERENCES users(id)
    );
END;
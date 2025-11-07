# Database Schema

Comprehensive relational database design for the FindMyUni university course matching system.

## Overview

The database is designed to support complex course matching algorithms while maintaining data integrity and performance. It follows South African education standards for university admissions.

## Core Tables

### University

Stores university information including contact details and online resources.

```sql
Id INT PRIMARY KEY
Name NVARCHAR(100) NOT NULL
WebsiteURL NVARCHAR(255)
ProspectusURL NVARCHAR(255)
```

### Course

Contains course details, requirements, and career information.

```sql
Id INT PRIMARY KEY
UniversityId INT FOREIGN KEY REFERENCES University(Id)
Name NVARCHAR(100) NOT NULL
Duration NVARCHAR(20)
MinAPS INT NOT NULL
Careers NVARCHAR(MAX)
```

### Requirement

Defines subject requirements for each course with minimum achievement levels.

```sql
Id INT PRIMARY KEY
CourseID INT FOREIGN KEY REFERENCES Course(Id)
SubjectName NVARCHAR(100) NOT NULL
MinimumLevel INT NOT NULL
Year INT DEFAULT 2026
```

### User

Manages user accounts and authentication

```sql
Id INT PRIMARY KEY
Name NVARCHAR(100) NOT NULL
Surname NVARCHAR(100) NOT NULL
Email NVARCHAR(255) UNIQUE NOT NULL
PasswordHash NVARCHAR(MAX) NOT NULL
CreatedAt DATETIME DEFAULT GETDATE()
```

## Supporting Tables

### UserSubjectMark

Stores user's subject marks for personalized recommendations.

```sql
Id INT PRIMARY KEY
UserID INT FOREIGN KEY REFERENCES User(Id)
SubjectName NVARCHAR(100) NOT NULL
LevelAchieved INT NOT NULL
```

### SavedCourses

Tracks user's saved courses for comparison and follow-up.

```sql
Id INT PRIMARY KEY
UserId INT FOREIGN KEY REFERENCES User(Id)
CourseId INT FOREIGN KEY REFERENCES Course(Id)
SavedAt DATETIME
```

### ResetTokens

Manages password reset functionality.

```sql
Id INT PRIMARY KEY
UserId INT FOREIGN KEY REFERENCES User(Id)
Token NVARCHAR(255) NOT NULL
Expiry DATETIME NOT NULL
IsUsed BIT
```

## Key Relationships

- **University → Course:** One-to-Many (One university offers many courses)

- **Course → Requirement:** One-to-Many (One course has multiple subject requirements)

- **User → SavedCourses:** One-to-Many (One user can save multiple courses)

- **Course → SavedCourses:** One-to-Many (One course can be saved by multiple users)

## Implementation Notes

The database uses SQL Server with LocalDB for development. The LINQ to SQL data context _(FindMyUni_DataClasses.dbml)_ provides type-safe data access with automatic relationship management.

All tables include proper indexing and foreign key constraints to maintain data integrity and optimize query performance for the course matching algorithms.

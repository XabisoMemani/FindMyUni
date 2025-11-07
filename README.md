# FindMyUni - South African University Course Finder

Back in Grade 12, I found it frustrating to figure out which university courses I actually qualified for. There was no tool that let me input my marks and instantly see my options. I had to manually check prospectuses, calculate APS scores, and cross-reference requirements. That frustration led me to built FindMyUni to solve that problem for others learners trying to find their path to university.

## Project Overview

FindMyUni is a full-stack web app that helps students discover university programs based on their subject marks and APS. It combines a custom WCF backend, structured database logic, and a responsive frontend with clean, accessible UX.
The project reflects my skills in backend architecture, database design, and modern UI — all brought together to solve a real-world problem with clarity and precision.

## Key Features

- **Course Matching**: Matches student marks with university requirements using custom logic
- **APS Calculation**: Automatically calculates Admission Point Scores based on SA standards
- **User Authentication**: Includes registration, login, and password reset
- **University Integration**: Direct links to university websites and prospectuses
- **Responsive Design**: Works smoothly across phones, tablets, and desktops
- **Custom UX Animations**: Typing effects, shooting stars, and smooth transitions

## Technology Stack

### Frontend

- 100% custom-built UI with HTML5, CSS3, and vanilla JavaScript
- Responsive layout with smooth animations and dynamic interactions
- Designed for accessibility and a clean, modern user experience
- UI prototyping and asset design done using Figma, Framer & Adobe Photoshop

### Backend

- **WCF SOAP service** built with .NET Framework 4.7.2
- Business logic written in C#, including APS calculations and course matching
- **LINQ to SQL** used for efficient database access
- Secure user management with SHA1 password hashing

### Database

- **SQL Server (LocalDB)** with normalized relational tables
- Includes entities for Users, Universities, Courses, Requirements, and SavedCourses

### Communication

- SOAP-based requests and responses (XML format)
- Custom **CORS** configuration to handle cross-origin communication between frontend and backend

### Storage

- **sessionStorage** for client-side data management

---

## Project Structure

```
FindMyUni/
├── FindMyUni_Service/ # WCF backend service
├── FindMyUni_Website/ # HTML/CSS/JS frontend
├── screenshots/ # UI screenshots and animations
├── sql/ # Database schema and notes
├── .gitignore # Git ignore rules
└── README.md # This file
```

## Quick Start

### Prerequisites

- Visual Studio 2019 or later
- .NET Framework 4.7.2
- SQL Server LocalDB

### Running the Application

1. **Start the Backend Service**

   - Open `FindMyUni_Service/FindMyUni_Service.sln` in Visual Studio
   - Press **F5** to run the WCF service
   - Service will start on `http://localhost:59877`
   - Click on **Service1.svc**. This will take you to `http://localhost:59877/Service1.svc`

2. **Launch the Frontend**

   - Open the `FindMyUni_Website` folder in your preferred code editor
   - Use the **Live Server** extension (or any local web server) to serve the files

   **Alternatively:**

   - Just double-click `index.html` to open it directly in your browser

3. **Database Setup**
   - The SQL Server (.mdf) database file is included in `FindMyUni_Service/App_Data/`
   - LocalDB will automatically attach the database when the service runs

## Application Flow

1. Add subject marks in the #AddYourMarks section
2. System calculates APS and matches courses
3. Results show qualifying programs and details
4. Click any course for detailed information
5. Registered users can save results for later

## Screenshots

### Homepage with Typing Animation

![Homepage](screenshots/2.Homepage.png)

### Adding Subject-Marks Section

![AddMarks](screenshots/3.AddYourMarks.png)

### Course Results Page

![Results](screenshots/4.Results.png)

### Course Details Modal

![CourseDetails](screenshots/5.CourseDetails.png)

## Deployment Options

### Local Development

- IIS Express with Visual Studio
- SQL Server LocalDB

### Production Deployment

- IIS on Windows Server
- SQL Server Express or full SQL Server
- Any static web hosting for frontend files

## Collaboration?

This project is part of my professional portfolio, built to showcase full-stack development, thoughtful UX design, and my approach to solving real-world problems.  
I’m always open to feedback — especially from developers working in education, UX, or enterprise systems.

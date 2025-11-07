# WCF Service Backend

This is the core service layer behind FindMyUni, handling all the business logic, data access, and SOAP-based communication. It powers the course matching engine and connects the frontend to a structured database of universities, courses, and subject requirements.

## Architecture

- **WCF Service Application**: SOAP-based web services
- **LINQ to SQL**: Efficient ORM for querying and managing relational data
- **Custom CORS Handling**: Enables secure cross-origin requests from the frontend
- **Modular Design**: Separated concerns with DTOs and business logic

## Key Features

- **User Management**: Registration, authentication, and profile management
- **Course Matching**: Matches student marks to course requirements using custom logic
- **APS Calculation**: Automatically calculates Admission Point Scores based on SA standards
- **University Data**: Stores and serves university info, websites, and prospectuses
- **Requirement Validation**: Checks subject-level requirements and handles grouped conditions

## Service Endpoints

### User Services

- `RegisterUser`: Create new user accounts
- `Login`: Authenticate users and return user ID

### Course Services

- `GetQualifyingCourses`: Main course matching algorithm
  - Input: 7 subjects with achievement levels
  - Output: List of matching courses with university information

## Business Logic

### APS Calculation

- Calculates Admission Point Score from best 6 subjects
- Excludes Life Orientation as per South African standards

### Course Matching Algorithm

1. **APS Filtering**: Filters out courses below the user’s APS
2. **Subject Requirement Checking**: Validates subject-level requirements
3. **Requirement Grouping**: Supports OR conditions (e.g., Maths 50% OR Math Lit 60%)
4. **University Integration**: Includes website and prospectus URLs

### Requirement Groups

- **English**: Standard English language requirements
- **Mathematics**: Mathematics, Mathematical Literacy, or Technical Mathematics
- **Specific Subjects**: Individual subject requirements (AND conditions)

## Database Integration

Uses LINQ to SQL for type-safe database operations with the following main entities:

- `User`: User accounts and authentication
- `University`: University information with URLs
- `Course`: Course details and requirements
- `Requirement`: Subject requirements for courses

## Configuration

### Web.config Settings

- Connection strings for LocalDB
- CORS module setup
- WCF service behaviors and endpoints
- Request size limits for large data sets

### CORS Configuration

Custom module allows SOAP requests from the frontend with proper headers — essential for local development and production deployment.

## Security

- **Password Hashing**: SHA1 hashing for user passwords
- **Input Validation**: XML encoding to prevent injection attack
- **Error Handling**: Efficient exception handling with debugging

## Development

The service is built with .NET Framework 4.7.2 and can be developed using Visual Studio. The solution file (`FindMyUni_Service.sln`) contains all project configuration.

### Debugging

- Detailed error messages in development mode
- XML response inspection for service calls
- Database query debugging with LINQ

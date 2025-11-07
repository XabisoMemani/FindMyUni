using HashPass;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Runtime.Serialization;
using System.ServiceModel;
using System.ServiceModel.Web;
using System.Text;
using FindMyUni_Service.DTOs;



namespace FindMyUni_Service
{

    // Main WCF service implementation
    /// NOTE: You can use the "Rename" command on the "Refactor" menu to change the class name "Service1" in code, svc and config file together.
    /// NOTE: In order to launch WCF Test Client for testing this service, please select Service1.svc or Service1.svc.cs at the Solution Explorer and start debugging.

    public class Service1 : IService1
    {
        // Database context using LINQ to SQL for data access
        FindMyUni_DataClassesDataContext db = new FindMyUni_DataClassesDataContext(
            System.Configuration.ConfigurationManager.ConnectionStrings["FindMyUni_databaseConnectionString"].ConnectionString);

        // Registers a new user in the system
        /// Returns: 0 = Success, 1 = User Exists, -1 = Error
        public int RegisterUser(string Name, string Surname, string Email, string Password)
        { 
            //Hash the users password
            var hashedPassword = Secrecy.HashPassword(Password);

            //Check if user already exists
            var tempUser = (from u in db.Users
                            where u.Email.Equals(Email) &&
                            u.PasswordHash.Equals(hashedPassword)
                            select u).FirstOrDefault();

            if (tempUser == null)
            {
                //User does not exist, so register this new user
                var newUser = new User
                {
                    Name = Name,
                    Surname = Surname,
                    Email = Email,
                    PasswordHash = hashedPassword,
                    CreatedAt = DateTime.Now
                };

                //Now insert newUser to table
                db.Users.InsertOnSubmit(newUser);
                try
                {
                    db.SubmitChanges();
                    return 0; //User Successfully added.... Return 0
                }
                catch (Exception ex)
                {
                    System.Diagnostics.Debug.WriteLine($"RegisterUser Error: {ex.GetBaseException().Message}");
                    return -1;
                }
            }
            else
            {
                return 1;//User Already Exists.... Return 1
            }
        }
        // Logs in a user by verifying email and password
        /// Returns: UserID if successful, -1 if user does not exist
        public int Login(string Email, string Password)
        {
            //Hash the password
            var hashedPassword = Secrecy.HashPassword(Password);

            //Check if user exists in database
            var tempUser = (from u in db.Users
                            where u.Email.Equals(Email) && u.PasswordHash.Equals(hashedPassword)
                            select u).FirstOrDefault();

            if (tempUser == null)
            {
                //The user does not exist
                return -1;
            }
            else
            {
                //return UserID
                return tempUser.Id;
            }
        }

        // Main method to get qualifying courses based on user's subjects and levels
        /// Returns a list of CourseDto objects representing qualifying courses
        public List<CourseDto> GetQualifyingCourses(string subject1, int level1, string subject2, int level2, string subject3, int level3, string subject4, int level4, string subject5, int level5, string subject6, int level6, string subject7, int level7)
        {
            try
            {
                // TODO: Update the year in 2027
                int currentYear = 2026;

                // Create a list of subject-mark objects
                var subjectMarks = new List<SubjectMarkDto>
                {
                    new SubjectMarkDto { SubjectName = subject1, LevelAchieved = level1 },
                    new SubjectMarkDto { SubjectName = subject2, LevelAchieved = level2 },
                    new SubjectMarkDto { SubjectName = subject3, LevelAchieved = level3 },
                    new SubjectMarkDto { SubjectName = subject4, LevelAchieved = level4 },
                    new SubjectMarkDto { SubjectName = subject5, LevelAchieved = level5 },
                    new SubjectMarkDto { SubjectName = subject6, LevelAchieved = level6 },
                    new SubjectMarkDto { SubjectName = subject7, LevelAchieved = level7 }
                };

                // Remove empty subjects
                subjectMarks = subjectMarks.Where(sm => !string.IsNullOrEmpty(sm.SubjectName)).ToList();

                // DEBUG output of received subjects
                System.Diagnostics.Debug.WriteLine("*** COURSE MATCHING STARTED ***");
                System.Diagnostics.Debug.WriteLine($"Received {subjectMarks.Count} subjects:");
                foreach (var mark in subjectMarks)
                {
                    System.Diagnostics.Debug.WriteLine($"  - {mark.SubjectName}: Level {mark.LevelAchieved}");
                }

                // Calculate APS (best 6 subjects excluding Life Orientation)
                var filteredMarks = subjectMarks
                                    .Where(sm => !sm.SubjectName.Equals("Life Orientation", StringComparison.OrdinalIgnoreCase))
                                    .OrderByDescending(sm => sm.LevelAchieved)
                                    .Take(6)
                                    .ToList();


                int userAPS = filteredMarks.Sum(m => m.LevelAchieved);
                System.Diagnostics.Debug.WriteLine($"User APS: {userAPS}");

                // Start filtering courses where user meets minimum APS requirement
                var qualifyingCourses = db.Courses.Where(c => c.MinAPS <= userAPS).ToList();

                // DEBUG output of qualifying courses based on APS
                System.Diagnostics.Debug.WriteLine($"Courses meeting APS ({userAPS}): {qualifyingCourses.Count}");

                var matchedCourses = new List<CourseDto>();

                // Loop through each qualifying course to check subject requirements
                foreach (var course in qualifyingCourses)
                {
                    // Get the university details including URLs
                    var university = db.Universities.FirstOrDefault(u => u.Id == course.UniversityId);

                    // Get requirements for this course for current year
                    var requirements = db.Requirements
                                       .Where(r => r.CourseID == course.Id && 
                                       r.Year == currentYear)
                                       .ToList();

                    System.Diagnostics.Debug.WriteLine($"Checking course: {course.Name} (ID: {course.Id})");
                    System.Diagnostics.Debug.WriteLine($"  Requirements: {requirements.Count}");

                    // Group requirements by subject type
                    var requirementGroups = GroupRequirementsBySubjectType(requirements);

                    bool meetsAllRequirementGroups = true;

                    foreach (var requirementGroup in requirementGroups)
                    {
                        bool groupSatisfied = CheckRequirementGroup(subjectMarks, requirementGroup);

                        if (!groupSatisfied)
                        {
                            meetsAllRequirementGroups = false;
                            break;
                        }
                    }

                    if (meetsAllRequirementGroups)
                    {
                        System.Diagnostics.Debug.WriteLine($"  ✅ QUALIFIES: {course.Name}");
                        matchedCourses.Add(new CourseDto
                        {
                            Id = course.Id,
                            Name = course.Name,
                            Duration = course.Duration,
                            MinAPS = course.MinAPS,
                            Careers = course.Careers,
                            UniversityName = university?.Name ?? "Unknown University",
                            WebsiteURL = university?.WebsiteURL ?? "", 
                            ProspectusURL = university?.ProspectusURL ?? "" 
                        });
                    }
                    else
                    {
                        System.Diagnostics.Debug.WriteLine($"  ❌ DOES NOT QUALIFY: {course.Name}");
                    }
                }

                System.Diagnostics.Debug.WriteLine($"Total matched courses: {matchedCourses.Count}");
                return matchedCourses;
            }
            catch (Exception ex)
            {
                System.Diagnostics.Debug.WriteLine($"ERROR: {ex.Message}");
                System.Diagnostics.Debug.WriteLine($"STACK TRACE: {ex.StackTrace}");
                return new List<CourseDto>();
            }
        }

        // Helper function to groups requirements by subject type.
        /// Requirements in the same group are OR conditions.
        private List<List<Requirement>> GroupRequirementsBySubjectType(List<Requirement> requirements)
        {
            var groups = new List<List<Requirement>>();

            // Define subject groups - requirements in same group are OR conditions
            var subjectGroups = new Dictionary<string, List<string>>
{
    { "english", new List<string> { "english" } },
    { "mathematics", new List<string> { "mathematics", "mathematical literacy", "technical mathematics" } },
    { "other", new List<string>() } // Catch-all for subjects that don't have equivalents
};

            var remainingRequirements = new List<Requirement>(requirements);

            // Group English requirements
            var englishGroup = remainingRequirements
                .Where(r => subjectGroups["english"].Contains(r.SubjectName.ToLower()))
                .ToList();
            if (englishGroup.Any())
            {
                groups.Add(englishGroup);
                remainingRequirements = remainingRequirements.Except(englishGroup).ToList();
            }

            // Group Mathematics requirements  
            var mathGroup = remainingRequirements
                .Where(r => subjectGroups["mathematics"].Contains(r.SubjectName.ToLower()))
                .ToList();
            if (mathGroup.Any())
            {
                groups.Add(mathGroup);
                remainingRequirements = remainingRequirements.Except(mathGroup).ToList();
            }

            // Add remaining requirements as individual groups (AND conditions)
            foreach (var req in remainingRequirements)
            {
                groups.Add(new List<Requirement> { req });
            }

            return groups; 
        }

        // Checks if a requirement group is satisfied.
        /// For a group with multiple requirements, only ONE needs to be satisfied (OR condition).
        private bool CheckRequirementGroup(List<SubjectMarkDto> subjectMarks, List<Requirement> requirementGroup)
        {
            // If there's only one requirement in the group, it's a simple check
            if (requirementGroup.Count == 1)
            {
                var req = requirementGroup[0];
                var userMark = subjectMarks.FirstOrDefault(sm =>
                    sm.SubjectName.ToLower().Trim() == req.SubjectName.ToLower().Trim() &&
                    sm.LevelAchieved >= req.MinimumLevel);

                System.Diagnostics.Debug.WriteLine($"    Single requirement: {req.SubjectName} Level {req.MinimumLevel} -> Met: {(userMark != null)}");
                return userMark != null; // Requirement satisfied if matching subject found with sufficient level
            }

            // For multiple requirements in a group (OR condition), check if ANY requirement is satisfied
            System.Diagnostics.Debug.WriteLine($"    OR Group requirements:");
            foreach (var req in requirementGroup)
            {
                var userMark = subjectMarks.FirstOrDefault(sm =>
                    sm.SubjectName.ToLower().Trim() == req.SubjectName.ToLower().Trim() &&
                    sm.LevelAchieved >= req.MinimumLevel);

                bool requirementMet = (userMark != null);
                System.Diagnostics.Debug.WriteLine($"      - {req.SubjectName} Level {req.MinimumLevel} -> Met: {requirementMet}");

                if (requirementMet)
                {
                    System.Diagnostics.Debug.WriteLine($"    ✅ OR Group satisfied by: {req.SubjectName}");
                    return true; // Group satisfied if any requirement is satisfied
                }
            }

            System.Diagnostics.Debug.WriteLine($"    ❌ OR Group not satisfied");
            return false;  // No requirements in the group were satisfied
        }
    }

}

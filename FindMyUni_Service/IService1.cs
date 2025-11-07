using FindMyUni_Service.DTOs;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Runtime.Serialization;
using System.ServiceModel;
using System.ServiceModel.Web;
using System.Text;

namespace FindMyUni_Service
{
    // Main service interface defining available operations
    /// NOTE: You can use the "Rename" command on the "Refactor" menu to change the interface name "IService1" in both code and config file together.
    [ServiceContract]
    public interface IService1
    {
        [OperationContract]
        int RegisterUser(string Name, string Surname, string Email, string Password);
        [OperationContract]
        int Login(string Email, string Password);

        [OperationContract]
        List<CourseDto> GetQualifyingCourses(
        string subject1, int level1,
        string subject2, int level2,
        string subject3, int level3,
        string subject4, int level4,
        string subject5, int level5,
        string subject6, int level6,
        string subject7, int level7);   
        }
}

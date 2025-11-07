using System;
using System.Collections.Generic;
using System.Linq;
using System.Runtime.Serialization;
using System.Web;

namespace FindMyUni_Service.DTOs
{
    [DataContract]
    public class CourseDto
    {
        [DataMember]
        public int Id { get; set; }
        [DataMember]
        public string Name { get; set; }
        [DataMember]
        public string Duration { get; set; }
        [DataMember]
        public int MinAPS { get; set; }
        [DataMember]
        public string Careers { get; set; }
        [DataMember]
        public string UniversityName { get; set; }
        [DataMember]
        public string WebsiteURL { get; set; }
        [DataMember]
        public string ProspectusURL { get; set; }

    }
    
}
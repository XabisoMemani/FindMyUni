using System;
using System.Collections.Generic;
using System.Linq;
using System.Runtime.Serialization;
using System.Web;

namespace FindMyUni_Service.DTOs
{
    [DataContract]
    public class SubjectMarkDto
    {
        [DataMember]
        public string SubjectName { get; set; }

        [DataMember]
        public int LevelAchieved { get; set; }
    }
}
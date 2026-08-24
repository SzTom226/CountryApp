using System.ComponentModel.DataAnnotations;
namespace CountryAPI.Models
{
    public class Region
    {
        [Key]
        public int regid { get; set; }

        [Required]
        [MaxLength(50)]
        public string regname { get; set; } = string.Empty;

        public List<Country> Countries { get; set; } = new();
    }
}

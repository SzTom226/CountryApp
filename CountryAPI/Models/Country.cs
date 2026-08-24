using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
namespace CountryAPI.Models
{
    public class Country
    {
        [Key]
        [Required]
        [StringLength(2, MinimumLength = 2)]
        public string ctyid { get; set; } = string.Empty;

        [Required]
        [MaxLength(50)]
        public string ctyname { get; set; } = string.Empty;

        [MaxLength(50)]
        public string? ctycapital { get; set; }

        [Required]
        public int ctyregion { get; set; }

        [ForeignKey("ctyregion")]
        public Region Region { get; set; } = null!;
    }
}

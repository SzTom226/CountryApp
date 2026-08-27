using System.ComponentModel.DataAnnotations;

namespace CountryAPI.Models.DTOs
{
    public class CountryCreateDto
    {
        [Required]
        [StringLength(2, MinimumLength = 2)]
        public string ctyid { get; set; } = string.Empty;

        [Required]
        [MaxLength(50)]
        [RegularExpression(@"^[\p{L}\p{M}\s\-']+$", ErrorMessage = "A név csak betűket, szóközt, kötőjelet tartalmazhat.")]
        public string ctyname { get; set; } = string.Empty;

        [Required]
        [Range(1, int.MaxValue)]
        public int ctyregion { get; set; }
    }
}

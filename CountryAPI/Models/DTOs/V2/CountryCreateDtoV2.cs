using System.ComponentModel.DataAnnotations;
namespace CountryAPI.Models.DTOs.V2
{
    public class CountryCreateDtoV2
    {
        [Required, StringLength(2, MinimumLength = 2)]
        public string ctyid { get; set; } = string.Empty;

        [Required, MaxLength(50)]
        [RegularExpression(@"^[\p{L}\p{M}\s\-']+$", ErrorMessage = "A név csak betűket, szóközt, kötőjelet tartalmazhat.")]
        public string ctyname { get; set; } = string.Empty;

        [MaxLength(50)]
        [RegularExpression(@"^[\p{L}\p{M}\s\-']*$", ErrorMessage = "A főváros neve csak betűket, szóközt, kötőjelet tartalmazhat.")]
        public string? ctycapital { get; set; }

        [Required]
        public int ctyregion { get; set; }
    }
}

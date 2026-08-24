using System.ComponentModel.DataAnnotations;

namespace CountryAPI.Models.DTOs.V2
{
    public class CountryUpdateDtoV2
    {
        [MaxLength(50)]
        [RegularExpression(@"^[\p{L}\p{M}\s\-']+$", ErrorMessage = "A név csak betűket, szóközt, kötőjelet tartalmazhat.")]
        public string ctyname { get; set; } = string.Empty;

        [MaxLength(50)]
        [RegularExpression(@"^[\p{L}\p{M}\s\-']*$", ErrorMessage = "A főváros neve csak betűket, szóközt, kötőjelet tartalmazhat.")]
        public string? ctycapital { get; set; }
        public int ctyregion { get; set; }
    }
}

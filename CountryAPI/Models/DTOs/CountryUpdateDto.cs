using System.ComponentModel.DataAnnotations;
namespace CountryAPI.Models.DTOs
{
    public class CountryUpdateDto
    {
        [MaxLength(50)]
        [RegularExpression(@"^[\p{L}\p{M}\s\-']+$", ErrorMessage = "A név csak betűket, szóközt, kötőjelet tartalmazhat.")]
        public string ctyname { get; set; } = string.Empty;
        public int ctyregion { get; set; }
    }
}

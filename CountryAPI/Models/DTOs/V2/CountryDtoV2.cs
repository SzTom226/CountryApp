namespace CountryAPI.Models.DTOs.V2
{
    public class CountryDtoV2
    {
        public string ctyid { get; set; } = string.Empty;
        public string ctyname { get; set; } = string.Empty;
        public string? ctycapital { get; set; }
        public int ctyregion { get; set; }
    }
}

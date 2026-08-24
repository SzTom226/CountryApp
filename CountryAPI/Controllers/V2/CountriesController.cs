using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Asp.Versioning;
using CountryAPI.Data;
using CountryAPI.Models;
using CountryAPI.Models.DTOs.V2;
namespace CountryAPI.Controllers.V2
{
    [ApiController]
    [ApiVersion("2.0")]
    [Route("api/v{version:apiVersion}/[controller]")]
    public class CountriesController : ControllerBase
    {
        private readonly AppDbContext _context;
        public CountriesController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var countries = await _context.Countries.Include(c => c.Region).ToListAsync();
            var result = countries.Select(c => new CountryDtoV2
            {
                ctyid = c.ctyid,
                ctyname = c.ctyname,
                ctycapital = c.ctycapital,
                ctyregion = c.ctyregion
            });
            return Ok(result);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(string id)
        {
            var country = await _context.Countries.Include(c => c.Region).FirstOrDefaultAsync(c => c.ctyid == id);
            if (country == null) return NotFound();

            return Ok(new CountryDtoV2
            {
                ctyid = country.ctyid,
                ctyname = country.ctyname,
                ctycapital = country.ctycapital,
                ctyregion = country.ctyregion
            });
        }

        [HttpPost]
        public async Task<IActionResult> Create(CountryCreateDtoV2 dto)
        {
            var country = new Country
            {
                ctyid = dto.ctyid,
                ctyname = dto.ctyname,
                ctycapital = dto.ctycapital,
                ctyregion = dto.ctyregion
            };
            _context.Countries.Add(country);
            await _context.SaveChangesAsync();
            return Ok(country);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> PutCountry(string id, CountryUpdateDtoV2 dto)
        {
            var country = await _context.Countries.FindAsync(id);
            if (country == null) return NotFound();

            country.ctyname = dto.ctyname;
            country.ctycapital = dto.ctycapital;
            country.ctyregion = dto.ctyregion;
            await _context.SaveChangesAsync();
            return Ok(country);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(string id)
        {
            var country = await _context.Countries.FindAsync(id);
            if (country == null) return NotFound();

            _context.Countries.Remove(country);
            await _context.SaveChangesAsync();
            return NoContent();
        }
    }
}

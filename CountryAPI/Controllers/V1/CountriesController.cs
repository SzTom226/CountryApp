using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using Asp.Versioning;
using CountryAPI.Data;
using CountryAPI.Models;
using CountryAPI.Models.DTOs;
using CountryAPI.Hubs;

namespace CountryAPI.Controllers.V1
{
    [ApiController]
    [ApiVersion("1.0")]
    [Route("api/v{version:apiVersion}/[controller]")]
    public class CountriesController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IHubContext<CountriesHub> _hub;

        public CountriesController(AppDbContext context, IHubContext<CountriesHub> hub)
        {
            _context = context;
            _hub = hub;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var countries = await _context.Countries.Include(c => c.Region).ToListAsync();
            var result = countries.Select(c => new CountryDto
            {
                ctyid = c.ctyid,
                ctyname = c.ctyname,
                ctyregion = c.ctyregion
            });
            return Ok(result);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(string id)
        {
            var country = await _context.Countries.Include(c => c.Region).FirstOrDefaultAsync(c => c.ctyid == id);
            if (country == null) return NotFound();
            var dto = new CountryDto { ctyid = country.ctyid, ctyname = country.ctyname, ctyregion = country.ctyregion };
            return Ok(dto);
        }

        [HttpPost]
        public async Task<IActionResult> Create(CountryCreateDto dto)
        {
            var country = new Country { ctyid = dto.ctyid, ctyname = dto.ctyname, ctyregion = dto.ctyregion };
            _context.Countries.Add(country);
            await _context.SaveChangesAsync();

            await _hub.Clients.All.SendAsync("countriesChanged");

            return Ok(country);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> PutCountry(string id, CountryUpdateDto dto)
        {
            var country = await _context.Countries.FindAsync(id);
            if (country == null) return NotFound();

            country.ctyname = dto.ctyname;
            country.ctyregion = dto.ctyregion;
            await _context.SaveChangesAsync();

            await _hub.Clients.All.SendAsync("countriesChanged");

            return Ok(country);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(string id)
        {
            var country = await _context.Countries.FindAsync(id);
            if (country == null) return NotFound();

            _context.Countries.Remove(country);
            await _context.SaveChangesAsync();

            await _hub.Clients.All.SendAsync("countriesChanged");

            return NoContent();
        }
    }
}
using Microsoft.AspNetCore.Mvc;
using Asp.Versioning;
using Microsoft.EntityFrameworkCore;
using CountryAPI.Data;
using CountryAPI.Models;

namespace CountryAPI.Controllers.V1
{
    [ApiController]
    [ApiVersion("1.0")]
    [Route("api/v{version:apiVersion}/[controller]")]
    public class RegionsController : ControllerBase
    {
        private readonly AppDbContext _context;

        public RegionsController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            return Ok(await _context.Regions.ToListAsync());
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var region = await _context.Regions.FindAsync(id);
            if (region == null) return NotFound();
            return Ok(region);
        }

        [HttpPost]
        public async Task<IActionResult> Create(Region region)
        {
            _context.Regions.Add(region);
            if (region.regid < 0) return BadRequest("A régió azonosítója csak pozitív szám lehet!");
            await _context.SaveChangesAsync();
            return Ok(region);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, Region region)
        {
            var existing = await _context.Regions.FindAsync(id);
            if (existing == null) return NotFound();

            existing.regname = region.regname;
            await _context.SaveChangesAsync();
            return Ok(existing);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var region = await _context.Regions.Include(r => r.Countries).FirstOrDefaultAsync(r => r.regid == id);
            if (region == null) return NotFound();

            if (region.Countries.Any())
            {
                return BadRequest($"A régió nem törölhető, mert {region.Countries.Count} ország tartozik hozzá.");
            }

            _context.Regions.Remove(region);
            await _context.SaveChangesAsync();
            return NoContent();
        }
    }
}

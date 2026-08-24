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

        [HttpPost]
        public async Task<IActionResult> Create(Region region)
        {
            _context.Regions.Add(region);
            await _context.SaveChangesAsync();
            return Ok(region);
        }
    }
}

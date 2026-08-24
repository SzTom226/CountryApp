using System.ComponentModel;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.SignalR;
using ModelContextProtocol.Server;
using CountryAPI.Data;
using CountryAPI.Models;
using CountryAPI.Hubs;

namespace CountryAPI.Mcp
{
    [McpServerToolType]
    public class CountryMcpTools
    {
        private readonly AppDbContext _context;
        private readonly IHubContext<CountriesHub> _hub;

        public CountryMcpTools(AppDbContext context, IHubContext<CountriesHub> hub)
        {
            _context = context;
            _hub = hub;
        }

        [McpServerTool, Description("Lists all countries with their region name.")]
        public async Task<List<object>> GetCountries()
        {
            var countries = await _context.Countries.Include(c => c.Region).ToListAsync();
            return countries.Select(c => new { c.ctyid, c.ctyname, c.ctyregion, RegionName = c.Region.regname })
                .Cast<object>().ToList();
        }

        [McpServerTool, Description("Gets a single country by its 2-letter id.")]
        public async Task<object> GetCountry([Description("2-letter country id")] string ctyid)
        {
            var country = await _context.Countries.Include(c => c.Region).FirstOrDefaultAsync(c => c.ctyid == ctyid);
            if (country == null) return $"No country found with id '{ctyid}'.";
            return new { country.ctyid, country.ctyname, country.ctyregion, RegionName = country.Region.regname };
        }

        [McpServerTool, Description("Adds a new country.")]
        public async Task<string> AddCountry(
            [Description("2-letter country id")] string ctyid,
            [Description("Full country name")] string ctyname,
            [Description("Existing region id")] int ctyregion)
        {
            if (string.IsNullOrWhiteSpace(ctyid) || ctyid.Length != 2)
                return "Error: ctyid must be exactly 2 characters.";

            if (await _context.Countries.AnyAsync(c => c.ctyid == ctyid))
                return $"Error: a country with id '{ctyid}' already exists.";

            if (!await _context.Regions.AnyAsync(r => r.regid == ctyregion))
                return $"Error: no region found with id {ctyregion}.";

            var country = new Country { ctyid = ctyid, ctyname = ctyname, ctyregion = ctyregion };
            _context.Countries.Add(country);
            await _context.SaveChangesAsync();

            await _hub.Clients.All.SendAsync("countriesChanged");

            return $"Country '{ctyname}' ({ctyid}) added successfully.";
        }

        [McpServerTool, Description("Updates the name and/or region of an existing country.")]
        public async Task<string> UpdateCountry(
            [Description("2-letter id of the country to update")] string ctyid,
            [Description("New full country name")] string ctyname,
            [Description("New region id")] int ctyregion)
        {
            var country = await _context.Countries.FindAsync(ctyid);
            if (country == null) return $"Error: no country found with id '{ctyid}'.";
            if (!await _context.Regions.AnyAsync(r => r.regid == ctyregion))
                return $"Error: no region found with id {ctyregion}.";

            country.ctyname = ctyname;
            country.ctyregion = ctyregion;
            await _context.SaveChangesAsync();

            await _hub.Clients.All.SendAsync("countriesChanged");

            return $"Country '{ctyid}' updated successfully.";
        }

        [McpServerTool, Description("Deletes a country by its 2-letter id.")]
        public async Task<string> DeleteCountry([Description("2-letter id of the country to delete")] string ctyid)
        {
            var country = await _context.Countries.FindAsync(ctyid);
            if (country == null) return $"Error: no country found with id '{ctyid}'.";

            _context.Countries.Remove(country);
            await _context.SaveChangesAsync();

            await _hub.Clients.All.SendAsync("countriesChanged");

            return $"Country '{ctyid}' deleted successfully.";
        }

        [McpServerTool, Description("Lists all available regions.")]
        public async Task<List<object>> GetRegions()
        {
            var regions = await _context.Regions.ToListAsync();
            return regions.Select(r => new { r.regid, r.regname }).Cast<object>().ToList();
        }
    }
}
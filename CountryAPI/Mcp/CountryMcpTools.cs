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

        [McpServerTool, Description("Adds a new region.")]
        public async Task<string> AddRegion([Description("Name of the new region")] string regname)
        {
            if (string.IsNullOrWhiteSpace(regname)) return "Error: regname cannot be empty.";

            var region = new Region { regname = regname };
            _context.Regions.Add(region);
            await _context.SaveChangesAsync();
            await _hub.Clients.All.SendAsync("countriesChanged");
            return $"Region '{regname}' added successfully with id {region.regid}.";
        }

        [McpServerTool, Description("Updates the name of an existing region.")]
        public async Task<string> UpdateRegion([Description("Id of the region to update")] int regid, [Description("New name for the region")] string regname)
        {
            var region = await _context.Regions.FindAsync(regid);
            if (region == null) return $"Error: no region found with id {regid}.";
            if (string.IsNullOrWhiteSpace(regname)) return "Error: regname cannot be empty.";

            region.regname = regname;
            await _context.SaveChangesAsync();
            await _hub.Clients.All.SendAsync("countriesChanged");
            return $"Region {regid} renamed to '{regname}' successfully.";
        }

        [McpServerTool, Description("Deletes a region by its id. Fails if any ocuntries are still assigned to this region.")]
        public async Task<string> DeleteRegion([Description("Id of the region to delete")] int regid)
        {
            var region = await _context.Regions.Include(r => r.Countries).FirstOrDefaultAsync(r => r.regid == regid);

            if (region == null) return $"Error: no region found with id {regid}";
            if (region.Countries.Any()) return $"Error: cannot delete region {regid} ('{region.regname}') because {region.Countries.Count} countries are still assigned to it. Reassign or delete those countries first.";

            _context.Regions.Remove(region);
            await _context.SaveChangesAsync();
            await _hub.Clients.All.SendAsync("countriesChanged");
            return $"Region {regid} deleted successfully.";
        }
    }
}
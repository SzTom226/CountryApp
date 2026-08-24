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
    public class CountryMcpToolsV2
    {
        private readonly AppDbContext _context;
        private readonly IHubContext<CountriesHub> _hub;

        public CountryMcpToolsV2(AppDbContext context, IHubContext<CountriesHub> hub)
        {
            _context = context;
            _hub = hub;
        }

        [McpServerTool(Name = "get_countries_v2"), Description("Lists all countries including their capital city and region name.")]
        public async Task<List<object>> GetCountries()
        {
            var countries = await _context.Countries.Include(c => c.Region).ToListAsync();
            return countries.Select(c => new
            {
                c.ctyid,
                c.ctyname,
                c.ctycapital,
                c.ctyregion,
                RegionName = c.Region.regname
            }).Cast<object>().ToList();
        }

        [McpServerTool(Name = "get_country_v2"), Description("Gets a single country by its 2-letter id, including capital.")]
        public async Task<object> GetCountry(string ctyid)
        {
            var country = await _context.Countries.Include(c => c.Region).FirstOrDefaultAsync(c => c.ctyid == ctyid);
            if (country == null) return $"No country found with id '{ctyid}'.";
            return new { country.ctyid, country.ctyname, country.ctycapital, country.ctyregion, RegionName = country.Region.regname };
        }

        [McpServerTool(Name = "add_country_v2"), Description("Adds a new country including its capital city.")]
        public async Task<string> AddCountry(string ctyid, string ctyname, string? ctycapital, int ctyregion)
        {
            if (string.IsNullOrWhiteSpace(ctyid) || ctyid.Length != 2)
                return "Error: ctyid must be exactly 2 characters.";

            if (await _context.Countries.AnyAsync(c => c.ctyid == ctyid))
                return $"Error: a country with id '{ctyid}' already exists.";

            if (!await _context.Regions.AnyAsync(r => r.regid == ctyregion))
                return $"Error: no region found with id {ctyregion}.";

            var country = new Country { ctyid = ctyid, ctyname = ctyname, ctycapital = ctycapital, ctyregion = ctyregion };
            _context.Countries.Add(country);
            await _context.SaveChangesAsync();

            await _hub.Clients.All.SendAsync("countriesChanged");
            return $"Country '{ctyname}' ({ctyid}) with capital '{ctycapital}' added successfully.";
        }

        [McpServerTool(Name = "update_country_v2"), Description("Updates a country's name, capital, and/or region.")]
        public async Task<string> UpdateCountry(string ctyid, string ctyname, string? ctycapital, int ctyregion = -1)
        {
            var country = await _context.Countries.FindAsync(ctyid);
            if (country == null) return $"Error: no country found with id '{ctyid}'.";

            if (ctyregion != -1)
            {
                if (!await _context.Regions.AnyAsync(r => r.regid == ctyregion))
                    return $"Error: no region found with id {ctyregion}.";
                country.ctyregion = ctyregion;
            }

            country.ctyname = ctyname;
            country.ctycapital = ctycapital;
            await _context.SaveChangesAsync();

            await _hub.Clients.All.SendAsync("countriesChanged");
            return $"Country '{ctyid}' updated successfully.";
        }

        [McpServerTool(Name = "delete_country_v2"), Description("Deletes a country by its 2-letter id.")]
        public async Task<string> DeleteCountry(string ctyid)
        {
            var country = await _context.Countries.FindAsync(ctyid);
            if (country == null) return $"Error: no country found with id '{ctyid}'.";

            _context.Countries.Remove(country);
            await _context.SaveChangesAsync();

            await _hub.Clients.All.SendAsync("countriesChanged");
            return $"Country '{ctyid}' deleted successfully.";
        }

        [McpServerTool(Name = "get_regions_v2"), Description("Lists all available regions.")]
        public async Task<List<object>> GetRegions()
        {
            var regions = await _context.Regions.ToListAsync();
            return regions.Select(r => new { r.regid, r.regname }).Cast<object>().ToList();
        }
    }
}

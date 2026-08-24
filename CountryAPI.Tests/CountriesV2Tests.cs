using System.Net;
using System.Net.Http.Json;
using FluentAssertions;
using CountryAPI.Models.DTOs;
using CountryAPI.Models.DTOs.V2;

namespace CountryAPI.Tests
{
    public class CountriesV2Tests : IClassFixture<CustomWebApplicationFactory>
    {
        private readonly HttpClient _client;

        public CountriesV2Tests(CustomWebApplicationFactory factory)
        {
            factory.ResetAndSeedDatabase();
            _client = factory.CreateClient();
        }

        // --- alap CRUD, most a fővárossal ---

        [Fact]
        public async Task GetAll_ReturnsCountriesWithCapitalField()
        {
            var response = await _client.GetAsync("/api/v2/countries");
            response.StatusCode.Should().Be(HttpStatusCode.OK);
            var countries = await response.Content.ReadFromJsonAsync<List<CountryDtoV2>>();
            countries.Should().NotBeNull();
            countries!.Should().Contain(c => c.ctyid == "DE" && c.ctycapital == "Berlin");
        }

        [Fact]
        public async Task GetById_CountryWithoutCapital_ReturnsNullCapital()
        {
            var response = await _client.GetAsync("/api/v2/countries/HU");
            response.StatusCode.Should().Be(HttpStatusCode.OK);
            var country = await response.Content.ReadFromJsonAsync<CountryDtoV2>();
            country!.ctycapital.Should().BeNull();
        }

        [Fact]
        public async Task Create_WithCapital_PersistsCorrectly()
        {
            var dto = new CountryCreateDtoV2
            {
                ctyid = "FR",
                ctyname = "Franciaország",
                ctycapital = "Párizs",
                ctyregion = 1
            };

            var response = await _client.PostAsJsonAsync("/api/v2/countries", dto);
            response.StatusCode.Should().Be(HttpStatusCode.OK);
            var getResponse = await _client.GetAsync("/api/v2/countries/FR");
            var country = await getResponse.Content.ReadFromJsonAsync<CountryDtoV2>();
            country!.ctycapital.Should().Be("Párizs");
        }

        [Fact]
        public async Task Create_WithoutCapital_SucceedsAndCapitalIsNull()
        {
            var dto = new CountryCreateDtoV2
            {
                ctyid = "CH",
                ctyname = "Svájc",
                ctycapital = null,  
                ctyregion = 1
            };

            var response = await _client.PostAsJsonAsync("/api/v2/countries", dto);
            response.StatusCode.Should().Be(HttpStatusCode.OK);
            var getResponse = await _client.GetAsync("/api/v2/countries/CH");
            var country = await getResponse.Content.ReadFromJsonAsync<CountryDtoV2>();
            country!.ctycapital.Should().BeNull();
        }

        [Fact]
        public async Task Create_WithEmptyStringCapital_SucceedsAndStoresEmptyOrNull()
        {
            var dto = new CountryCreateDtoV2
            {
                ctyid = "AT",
                ctyname = "Ausztria",
                ctycapital = "",
                ctyregion = 1
            };

            var response = await _client.PostAsJsonAsync("/api/v2/countries", dto);
            response.StatusCode.Should().Be(HttpStatusCode.OK);
        }

        // --- főváros hossz-határértékek ---

        [Fact]
        public async Task Create_CapitalExactly50Characters_Succeeds()
        {
            var capital50 = new string('K', 50);
            var dto = new CountryCreateDtoV2
            {
                ctyid = "B1",
                ctyname = "Teszt ország",
                ctycapital = capital50,
                ctyregion = 1
            };

            var response = await _client.PostAsJsonAsync("/api/v2/countries", dto);
            response.StatusCode.Should().Be(HttpStatusCode.OK);
        }

        [Fact]
        public async Task Create_Capital51Characters_ReturnsBadRequest()
        {
            var capital51 = new string('K', 51);
            var dto = new CountryCreateDtoV2
            {
                ctyid = "B2",
                ctyname = "Teszt ország",
                ctycapital = capital51,
                ctyregion = 1
            };

            var response = await _client.PostAsJsonAsync("/api/v2/countries", dto);
            response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        }

        [Fact]
        public async Task Create_CapitalWithUnicodeCharacters_Succeeds()
        {
            var dto = new CountryCreateDtoV2
            {
                ctyid = "B3",
                ctyname = "Teszt ország",
                ctycapital = "Székesfővárös",
                ctyregion = 1
            };

            var response = await _client.PostAsJsonAsync("/api/v2/countries", dto);
            response.StatusCode.Should().Be(HttpStatusCode.OK);
        }

        [Fact]
        public async Task Create_CapitalWithSqlInjectionLikeString_IsRejectedByValidation()
        {
            var maliciousCapital = "Capital'; DROP TABLE Countries; --";
            var dto = new CountryCreateDtoV2
            {
                ctyid = "B4",
                ctyname = "Teszt ország",
                ctycapital = maliciousCapital,
                ctyregion = 1
            };

            var response = await _client.PostAsJsonAsync("/api/v2/countries", dto);
            response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        }

        // --- Update szélsőértékek fővárossal ---

        [Fact]
        public async Task Update_AddCapitalToExistingCountryWithoutOne_Succeeds()
        {
            var dto = new CountryUpdateDtoV2
            {
                ctyname = "Magyarország",
                ctycapital = "Budapest",
                ctyregion = 1
            };

            var response = await _client.PutAsJsonAsync("/api/v2/countries/HU", dto);
            response.StatusCode.Should().Be(HttpStatusCode.OK);
            var getResponse = await _client.GetAsync("/api/v2/countries/HU");
            var country = await getResponse.Content.ReadFromJsonAsync<CountryDtoV2>();
            country!.ctycapital.Should().Be("Budapest");
        }

        [Fact]
        public async Task Update_RemoveCapitalFromExistingCountry_SetsCapitalToNull()
        {
            var dto = new CountryUpdateDtoV2
            {
                ctyname = "Németország",
                ctycapital = null,
                ctyregion = 1
            };

            var response = await _client.PutAsJsonAsync("/api/v2/countries/DE", dto);
            response.StatusCode.Should().Be(HttpStatusCode.OK);
            var getResponse = await _client.GetAsync("/api/v2/countries/DE");
            var country = await getResponse.Content.ReadFromJsonAsync<CountryDtoV2>();
            country!.ctycapital.Should().BeNull();
        }

        [Fact]
        public async Task Update_CapitalTooLong_ReturnsBadRequest()
        {
            var dto = new CountryUpdateDtoV2
            {
                ctyname = "Magyarország",
                ctycapital = new string('X', 51),
                ctyregion = 1
            };

            var response = await _client.PutAsJsonAsync("/api/v2/countries/HU", dto);
            response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        }

        // --- v1/v2 konzisztencia-ellenőrzés ---

        [Fact]
        public async Task V1AndV2_ReturnSameCountryCountForSameData()
        {
            var v1Response = await _client.GetAsync("/api/v1/countries");
            var v2Response = await _client.GetAsync("/api/v2/countries");
            var v1Countries = await v1Response.Content.ReadFromJsonAsync<List<CountryDto>>();
            var v2Countries = await v2Response.Content.ReadFromJsonAsync<List<CountryDtoV2>>();
            v1Countries!.Count.Should().Be(v2Countries!.Count);
        }

        [Fact]
        public async Task CreateViaV2_IsVisibleViaV1WithoutCapitalField()
        {
            var dto = new CountryCreateDtoV2
            {
                ctyid = "B5",
                ctyname = "Kereszt-verzió teszt",
                ctycapital = "Teszt Főváros",
                ctyregion = 1
            };

            await _client.PostAsJsonAsync("/api/v2/countries", dto);
            var v1GetResponse = await _client.GetAsync("/api/v1/countries/B5");
            v1GetResponse.StatusCode.Should().Be(HttpStatusCode.OK);
            var v1Country = await v1GetResponse.Content.ReadFromJsonAsync<CountryDto>();
            v1Country!.ctyname.Should().Be("Kereszt-verzió teszt");
        }
    }
}
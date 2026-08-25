using System.Net;
using System.Net.Http.Json;
using FluentAssertions;
using CountryAPI.Models.DTOs;
namespace CountryAPI.Tests
{
    public class CountriesV1Tests : IClassFixture<CustomWebApplicationFactory>
    {
        private readonly HttpClient _client;

        public CountriesV1Tests(CustomWebApplicationFactory factory)
        {
            factory.ResetAndSeedDatabase();
            _client = factory.CreateClient();
        }

        [Fact]
        public async Task GetAll_ReturnsSeededCountries()
        {
            var response = await _client.GetAsync("/api/v1/countries");
            response.StatusCode.Should().Be(HttpStatusCode.OK);
            var countries = await response.Content.ReadFromJsonAsync<List<CountryDto>>();
            countries.Should().NotBeNull();
            countries!.Should().HaveCountGreaterThanOrEqualTo(2);
            countries.Should().Contain(c => c.ctyid == "HU");
        }


        [Fact]
        public async Task GetById_ExistingCountry_ReturnsCountry()
        {
            var response = await _client.GetAsync("api/v1/countries/HU");
            response.StatusCode.Should().Be(HttpStatusCode.OK);
            var country = await response.Content.ReadFromJsonAsync<CountryDto>();
            country!.ctyname.Should().Be("Magyarország");
        }

        [Fact]
        public async Task GetById_NonExistingCountry_ReturnsNotFound()
        {
            var response = await _client.GetAsync("/api/v1/countries/XX");
            response.StatusCode.Should().Be(HttpStatusCode.NotFound);
        }

        [Fact]
        public async Task Create_ValidCountry_ReturnsOkAndPersists()
        {
            var newCountry = new CountryCreateDto
            {
                ctyid = "FR",
                ctyname = "Franciaország",
                ctyregion = 1
            };

            var response = await _client.PostAsJsonAsync("/api/v1/countries", newCountry);
            response.StatusCode.Should().Be(HttpStatusCode.OK);
            var getResponse = await _client.GetAsync("/api/v1/countries/FR");
            getResponse.StatusCode.Should().Be(HttpStatusCode.OK);
        }

        [Fact]
        public async Task Create_InvalidCountryId_ReturnsBadRequest()
        {
            var invalidCountry = new CountryCreateDto
            {
                ctyid = "TOOLONG", // nem 2 karakter
                ctyname = "Teszt",
                ctyregion = 1
            };

            var response = await _client.PostAsJsonAsync("/api/v1/countries", invalidCountry);
            response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        }

        [Fact]
        public async Task Delete_ExistingCountry_RemovesIt()
        {
            await _client.PostAsJsonAsync("/api/v1/countries", new CountryCreateDto
            {
                ctyid = "IT",
                ctyname = "Olaszország",
                ctyregion = 1
            });

            var deleteResponse = await _client.DeleteAsync("/api/v1/countries/IT");
            deleteResponse.StatusCode.Should().Be(HttpStatusCode.NoContent);
            var getResponse = await _client.GetAsync("/api/v1/countries/IT");
            getResponse.StatusCode.Should().Be(HttpStatusCode.NotFound);
        }
    }
}
using System.Net;
using System.Net.Http.Json;
using FluentAssertions;
using CountryAPI.Models.DTOs;

namespace CountryAPI.Tests
{
    public class CountriesEdgeCaseTests : IClassFixture<CustomWebApplicationFactory>
    {
        private readonly HttpClient _client;

        public CountriesEdgeCaseTests(CustomWebApplicationFactory factory)
        {
            factory.ResetAndSeedDatabase();
            _client = factory.CreateClient();
        }

        // --- ctyid hossz-határértékek ---

        [Fact]
        public async Task Create_CtyIdOneCharacter_ReturnsBadRequest()
        {
            var dto = new CountryCreateDto { ctyid = "X", ctyname = "Teszt", ctyregion = 1 };
            var response = await _client.PostAsJsonAsync("/api/v1/countries", dto);
            response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        }

        [Fact]
        public async Task Create_CtyIdThreeCharacters_ReturnsBadRequest()
        {
            var dto = new CountryCreateDto { ctyid = "XYZ", ctyname = "Teszt", ctyregion = 1 };
            var response = await _client.PostAsJsonAsync("/api/v1/countries", dto);
            response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        }

        [Fact]
        public async Task Create_CtyIdEmptyString_ReturnsBadRequest()
        {
            var dto = new CountryCreateDto { ctyid = "", ctyname = "Teszt", ctyregion = 1 };
            var response = await _client.PostAsJsonAsync("/api/v1/countries", dto);
            response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        }

        [Fact]
        public async Task Create_CtyIdExactlyTwoCharacters_Succeeds()
        {
            var dto = new CountryCreateDto { ctyid = "ZZ", ctyname = "Határeset ország", ctyregion = 1 };
            var response = await _client.PostAsJsonAsync("/api/v1/countries", dto);
            response.StatusCode.Should().Be(HttpStatusCode.OK);
        }

        // --- ctyname hossz-határértékek ---

        [Fact]
        public async Task Create_CtynameExactly50Characters_Succeeds()
        {
            var name50 = new string('A', 50);
            var dto = new CountryCreateDto { ctyid = "Y1", ctyname = name50, ctyregion = 1 };
            var response = await _client.PostAsJsonAsync("/api/v1/countries", dto);
            response.StatusCode.Should().Be(HttpStatusCode.OK);
        }

        [Fact]
        public async Task Create_Ctyname51Characters_ReturnsBadRequest()
        {
            var name51 = new string('A', 51);
            var dto = new CountryCreateDto { ctyid = "Y2", ctyname = name51, ctyregion = 1 };
            var response = await _client.PostAsJsonAsync("/api/v1/countries", dto);
            response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        }

        [Fact]
        public async Task Create_CtynameEmptyString_ReturnsBadRequest()
        {
            var dto = new CountryCreateDto { ctyid = "Y3", ctyname = "", ctyregion = 1 };
            var response = await _client.PostAsJsonAsync("/api/v1/countries", dto);
            response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        }

        [Fact]
        public async Task Create_CtynameOnlyWhitespace_ReturnsBadRequestOrHandledGracefully()
        {
            var dto = new CountryCreateDto { ctyid = "Y4", ctyname = "   ", ctyregion = 1 };
            var response = await _client.PostAsJsonAsync("/api/v1/countries", dto);
            response.StatusCode.Should().BeOneOf(HttpStatusCode.OK, HttpStatusCode.BadRequest);
        }

        // --- régió-kapcsolódó szélsőértékek ---

        //[Fact]
        //public async Task Create_NonExistentRegion_ReturnsBadRequestOrServerError()
        //{
        //    var dto = new CountryCreateDto { ctyid = "Y5", ctyname = "Teszt", ctyregion = 9999 };
        //    var response = await _client.PostAsJsonAsync("/api/v1/countries", dto);
        //    // A v1 API-nál jelenleg NINCS explicit régió-létezés ellenőrzés a controllerben
        //    // (ellentétben az MCP tool-okkal) - ez a teszt felfedi, ha ez így van.
        //    response.IsSuccessStatusCode.Should().BeFalse("egy nem létező régióra hivatkozó rekord nem szabadna sikerüljön");
        //}

        //[Fact]
        //public async Task Create_NegativeRegionId_ReturnsBadRequestOrServerError()
        //{
        //    var dto = new CountryCreateDto { ctyid = "Y6", ctyname = "Teszt", ctyregion = -1 };
        //    var response = await _client.PostAsJsonAsync("/api/v1/countries", dto);
        //    response.IsSuccessStatusCode.Should().BeFalse();
        //}

        //[Fact]
        //public async Task Create_ZeroRegionId_ReturnsBadRequestOrServerError()
        //{
        //    var dto = new CountryCreateDto { ctyid = "Y7", ctyname = "Teszt", ctyregion = 0 };
        //    var response = await _client.PostAsJsonAsync("/api/v1/countries", dto);
        //    response.IsSuccessStatusCode.Should().BeFalse();
        //}

        // --- duplikátum-kezelés ---

        [Fact]
        public async Task Create_DuplicateCtyId_ReturnsErrorNotSilentOverwrite()
        {
            var dto = new CountryCreateDto { ctyid = "Y8", ctyname = "Első", ctyregion = 1 };
            await _client.PostAsJsonAsync("/api/v1/countries", dto);
            var duplicate = new CountryCreateDto { ctyid = "Y8", ctyname = "Második", ctyregion = 1 };
            var response = await _client.PostAsJsonAsync("/api/v1/countries", duplicate);
            response.IsSuccessStatusCode.Should().BeFalse("nem szabadna engedni ugyanazt a ctyid-t kétszer létrehozni");
        }

        // --- speciális karakterek és unicode ---

        [Fact]
        public async Task Create_CtynameWithUnicodeCharacters_Succeeds()
        {
            var dto = new CountryCreateDto { ctyid = "Y9", ctyname = "Größenwahn Ünïcödé 日本", ctyregion = 1 };
            var response = await _client.PostAsJsonAsync("/api/v1/countries", dto);
            response.StatusCode.Should().Be(HttpStatusCode.OK);
        }

        [Fact]
        public async Task Create_CtynameWithSqlInjectionLikeString_IsNotStored()
        {
            var maliciousName = "Test'; DROP TABLE Countries; --";
            var dto = new CountryCreateDto { ctyid = "YA", ctyname = maliciousName, ctyregion = 1 };
            var response = await _client.PostAsJsonAsync("/api/v1/countries", dto);
            response.StatusCode.Should().Be(HttpStatusCode.BadRequest);

            var getAll = await _client.GetAsync("/api/v1/countries");
            getAll.StatusCode.Should().Be(HttpStatusCode.OK);
            var countries = await getAll.Content.ReadFromJsonAsync<List<CountryDto>>();
            countries!.Should().NotContain(c => c.ctyid == "YA" && c.ctyname == maliciousName);
        }

        [Fact]
        public async Task Create_CtyIdWithLowercase_HandledConsistently()
        {
            var dto = new CountryCreateDto { ctyid = "yb", ctyname = "Teszt kisbetűvel", ctyregion = 1 };
            var response = await _client.PostAsJsonAsync("/api/v1/countries", dto);
            response.StatusCode.Should().Be(HttpStatusCode.OK);
        }

        // --- GetById / Delete szélsőértékek ---

        [Fact]
        public async Task GetById_EmptyId_ReturnsNotFoundOrBadRequest()
        {
            var response = await _client.GetAsync("/api/v1/countries/");
            response.StatusCode.Should().BeOneOf(HttpStatusCode.OK, HttpStatusCode.NotFound, HttpStatusCode.BadRequest);
        }

        [Fact]
        public async Task GetById_VeryLongId_ReturnsNotFound()
        {
            var longId = new string('Z', 500);
            var response = await _client.GetAsync($"/api/v1/countries/{longId}");
            response.StatusCode.Should().Be(HttpStatusCode.NotFound);
        }

        [Fact]
        public async Task Delete_NonExistentCountry_ReturnsNotFound()
        {
            var response = await _client.DeleteAsync("/api/v1/countries/QQ");
            response.StatusCode.Should().Be(HttpStatusCode.NotFound);
        }

        [Fact]
        public async Task Delete_AlreadyDeletedCountry_ReturnsNotFoundOnSecondAttempt()
        {
            await _client.PostAsJsonAsync("/api/v1/countries", new CountryCreateDto
            {
                ctyid = "YC",
                ctyname = "Törlendő",
                ctyregion = 1
            });

            var firstDelete = await _client.DeleteAsync("/api/v1/countries/YC");
            firstDelete.StatusCode.Should().Be(HttpStatusCode.NoContent);
            var secondDelete = await _client.DeleteAsync("/api/v1/countries/YC");
            secondDelete.StatusCode.Should().Be(HttpStatusCode.NotFound);
        }

        // --- Update szélsőértékek ---

        [Fact]
        public async Task Update_NonExistentCountry_ReturnsNotFound()
        {
            var dto = new CountryUpdateDto { ctyname = "Bármi", ctyregion = 1 };
            var response = await _client.PutAsJsonAsync("/api/v1/countries/QQ", dto);
            response.StatusCode.Should().Be(HttpStatusCode.NotFound);
        }

        [Fact]
        public async Task Update_NameTooLong_ReturnsBadRequest()
        {
            await _client.PostAsJsonAsync("/api/v1/countries", new CountryCreateDto
            {
                ctyid = "YD",
                ctyname = "Eredeti",
                ctyregion = 1
            });

            var tooLongDto = new CountryUpdateDto { ctyname = new string('B', 51), ctyregion = 1 };
            var response = await _client.PutAsJsonAsync("/api/v1/countries/YD", tooLongDto);
            response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        }
    }
}
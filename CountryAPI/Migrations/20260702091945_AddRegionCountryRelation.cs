using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CountryAPI.Migrations
{
    /// <inheritdoc />
    public partial class AddRegionCountryRelation : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Countries_Regions_ctyregion",
                table: "Countries");

            migrationBuilder.AddForeignKey(
                name: "FK_Countries_Regions_ctyregion",
                table: "Countries",
                column: "ctyregion",
                principalTable: "Regions",
                principalColumn: "regid",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Countries_Regions_ctyregion",
                table: "Countries");

            migrationBuilder.AddForeignKey(
                name: "FK_Countries_Regions_ctyregion",
                table: "Countries",
                column: "ctyregion",
                principalTable: "Regions",
                principalColumn: "regid",
                onDelete: ReferentialAction.Cascade);
        }
    }
}

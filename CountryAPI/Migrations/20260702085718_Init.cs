using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CountryAPI.Migrations
{
    /// <inheritdoc />
    public partial class Init : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Regions",
                columns: table => new
                {
                    regid = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    regname = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Regions", x => x.regid);
                });

            migrationBuilder.CreateTable(
                name: "Countries",
                columns: table => new
                {
                    ctyid = table.Column<string>(type: "nvarchar(2)", maxLength: 2, nullable: false),
                    ctyname = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    ctyregion = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Countries", x => x.ctyid);
                    table.CheckConstraint("CK_Country_CtyId_Length", "LEN(ctyid) = 2");
                    table.ForeignKey(
                        name: "FK_Countries_Regions_ctyregion",
                        column: x => x.ctyregion,
                        principalTable: "Regions",
                        principalColumn: "regid",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_Countries_ctyregion",
                table: "Countries",
                column: "ctyregion");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "Countries");

            migrationBuilder.DropTable(
                name: "Regions");
        }
    }
}

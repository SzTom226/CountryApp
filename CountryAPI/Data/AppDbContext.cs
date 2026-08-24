using Microsoft.EntityFrameworkCore;
using CountryAPI.Models;

namespace CountryAPI.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
        {

        }

        public DbSet<Region> Regions { get; set; }
        public DbSet<Country> Countries { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<Country>().Property(c => c.ctyid).HasMaxLength(2).IsRequired();
            modelBuilder.Entity<Country>().Property(c => c.ctyname).HasMaxLength(50).IsRequired();
            modelBuilder.Entity<Region>().Property(r => r.regname).HasMaxLength(50).IsRequired();
            modelBuilder.Entity<Country>().ToTable(t => t.HasCheckConstraint("CK_Country_CtyId_Length","LEN(ctyid) = 2"));
            modelBuilder.Entity<Country>().HasOne(c => c.Region).WithMany(r => r.Countries).HasForeignKey(c => c.ctyregion).OnDelete(DeleteBehavior.Restrict);
        }
    }
}
